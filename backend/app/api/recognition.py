"""REST clip prediction and the real-time WebSocket."""
import json
import logging

from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect

from app.core.security import user_from_token
from app.database.db import SessionLocal
from app.schemas.api import Clip
from app.services import adaptation
from app.services.recognizer import LAYOUT, expand, get_engine, hands_raised
from app.services.stream import GRID_FPS, RecognitionStream

router = APIRouter()
log = logging.getLogger("signova.recognition")
MAX_MESSAGE = 20_000
MAX_ENROLL_FRAMES = 150
ENROLL_EXAMPLES = 3


@router.get("/api/recognition/config", tags=["recognition"])
def config():
    return {"layout_indices": LAYOUT.tolist()}


@router.post("/api/recognition/predict", tags=["recognition"])
def predict(body: Clip):
    """Classify one recorded clip of landmarks."""
    try:
        raw = expand(body.frames)
    except ValueError as e:
        raise HTTPException(422, str(e))
    engine = get_engine(body.model)
    if not hands_raised(raw, body.width, body.height):
        return {"label": None, "name": None, "reason": "no raised hand detected", "top": []}
    r = engine.predict(raw, body.width, body.height, body.fps)
    r.pop("embedding")
    return r


@router.websocket("/ws/recognize")
async def recognize(ws: WebSocket):
    """Protocol (JSON): start {model,width,height,token?} -> ready; frame {t,v}; reset;
    enroll_start / enroll_stop {label} ; enroll_save ; correct {id,label}."""
    origin, host = ws.headers.get("origin"), ws.headers.get("host")
    allowed = not origin or origin.split("//")[-1] == host or origin.split("//")[-1] in (
        "localhost:5173", "127.0.0.1:5173")
    if not allowed:
        await ws.close(code=1008)
        return
    await ws.accept()
    stream = engine = user_id = None
    detections: dict[int, dict] = {}
    recording, record_label, examples = None, None, []

    async def error(msg):
        await ws.send_json({"type": "error", "message": msg})

    try:
        while True:
            text = await ws.receive_text()
            if len(text) > MAX_MESSAGE:
                await error("Message too large.")
                continue
            try:
                m = json.loads(text)
                kind = m["type"]
                if kind == "start":
                    engine = get_engine(m["model"])
                    w, h = int(m["width"]), int(m["height"])
                    if not (0 < w <= 8000 and 0 < h <= 8000):
                        raise ValueError("bad video size")
                    with SessionLocal() as db:
                        user = user_from_token(m.get("token"), db)
                        user_id = user.id if user else None
                        custom = adaptation.load(db, user_id, engine.sha256) if user_id else {}
                    stream = RecognitionStream(engine, w, h, custom)
                    await ws.send_json({"type": "ready", "threshold": engine.threshold,
                                        "score_type": engine.score_name, "custom_signs": sorted(custom)})
                elif stream is None:
                    await error("Send 'start' first.")
                elif kind == "frame":
                    if recording is not None:
                        if len(recording) < MAX_ENROLL_FRAMES:
                            recording.append(m["v"])
                        continue
                    for ev in stream.push(float(m["t"]), m["v"]):
                        if ev["type"] == "sign":
                            emb = ev.pop("_embedding")
                            detections[ev["id"]] = {**ev, "embedding": emb}
                            if len(detections) > 50:
                                detections.pop(next(iter(detections)))
                        await ws.send_json(ev)
                elif kind == "reset":
                    stream.reset()
                    detections.clear()
                elif kind == "enroll_start":
                    label = str(m["label"]).strip()[:80]
                    if engine.key != "include262" or not user_id or not label:
                        await error("Teaching a sign needs sign-in, the 262-sign model and a name.")
                        continue
                    if label != record_label:
                        examples = []
                    record_label, recording = label, []
                elif kind == "enroll_stop" and recording is not None:
                    frames, recording = recording, None
                    stream.reset()
                    if len(frames) < 10:
                        await error("Recording too short. Is the camera running?")
                        continue
                    raw = expand(frames)
                    if not hands_raised(raw, stream.width, stream.height):
                        await error("No raised hand seen in that recording; please repeat it.")
                        continue
                    r = engine.predict(raw, stream.width, stream.height, GRID_FPS)
                    examples.append(r["embedding"])
                    await ws.send_json({"type": "enrolled_example", "count": len(examples),
                                        "needed": ENROLL_EXAMPLES})
                    if len(examples) >= ENROLL_EXAMPLES:
                        with SessionLocal() as db:
                            adaptation.add_examples(db, user_id, engine.sha256, record_label, examples)
                            stream.custom = adaptation.load(db, user_id, engine.sha256)
                        await ws.send_json({"type": "enrolled", "label": record_label,
                                            "custom_signs": sorted(stream.custom)})
                        examples = []
                elif kind == "correct":
                    d = detections.get(int(m["id"]))
                    label = str(m["label"]).strip()[:80]
                    if not d or not user_id or not label or d["embedding"] is None:
                        await error("This correction cannot be learned from.")
                        continue
                    with SessionLocal() as db:
                        adaptation.add_examples(db, user_id, engine.sha256, label, [d["embedding"]])
                        stream.custom = adaptation.load(db, user_id, engine.sha256)
                    await ws.send_json({"type": "learned", "label": label})
                else:
                    await error("Unknown message type.")
            except PermissionError as e:
                recording, examples = None, []
                await error(str(e))
            except (KeyError, ValueError, TypeError) as e:
                log.warning("bad websocket message: %s", type(e).__name__)
                await error("Invalid message.")
    except WebSocketDisconnect:
        pass
