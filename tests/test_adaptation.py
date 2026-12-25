import numpy as np
from test_backend import _clip, _frames


def _user(client, name):
    r = client.post("/api/auth/register", json={"username": name, "password": "correct-horse-1"})
    return {"Authorization": "Bearer " + r.json()["token"]}, r.json()["token"]


def _enroll(client, token, label, raw_frames, expect_ok=True):
    got = []
    with client.websocket_connect("/ws/recognize") as ws:
        ws.send_json({"type": "start", "model": "include262", "width": 1920, "height": 1080, "token": token})
        ws.receive_json()
        for _ in range(3):
            ws.send_json({"type": "enroll_start", "label": label})
            for i, f in enumerate(raw_frames):
                ws.send_json({"type": "frame", "t": i * 0.04, "v": f})
            ws.send_json({"type": "enroll_stop"})
            got.append(ws.receive_json())
        got.append(ws.receive_json())
    return got


def test_adaptation_requires_consent_and_stays_per_user(client):
    raw, _ = _clip(40); frames = _frames(raw, client)
    ha, ta = _user(client, "adapt_a"); hb, tb = _user(client, "adapt_b")
    # no consent -> refused, nothing stored
    with client.websocket_connect("/ws/recognize") as ws:
        ws.send_json({"type": "start", "model": "include262", "width": 1920, "height": 1080, "token": ta}); ws.receive_json()
        ws.send_json({"type": "enroll_start", "label": "namaste"})
        for i, f in enumerate(frames): ws.send_json({"type": "frame", "t": i * 0.04, "v": f})
        ws.send_json({"type": "enroll_stop"})
        msgs = [ws.receive_json() for _ in range(1)]
    assert client.get("/api/adaptation", headers=ha).json() == []
    # consent -> three examples create a prototype for A only
    client.put("/api/auth/preferences", json={"speech_language": "en-IN", "history_consent": False, "adaptation_consent": True}, headers=ha)
    got = _enroll(client, ta, "namaste", frames)
    assert [m["type"] for m in got] == ["enrolled_example", "enrolled_example", "enrolled_example", "enrolled"] or got[-1]["type"] == "enrolled"
    prof = client.get("/api/adaptation", headers=ha).json()
    assert len(prof) == 1 and prof[0]["label"] == "namaste" and prof[0]["examples"] == 3
    assert client.get("/api/adaptation", headers=hb).json() == []          # B unaffected
    # B cannot delete A's profile; A can
    assert client.delete(f"/api/adaptation/{prof[0]['id']}", headers=hb).status_code == 404
    assert client.delete(f"/api/adaptation/{prof[0]['id']}", headers=ha).status_code == 204
    # the stored value is a unit-length embedding, not landmarks or video
    from sqlalchemy import select
    from app.database.db import SessionLocal
    from app.models.tables import AdaptationProfile
    _enroll(client, ta, "namaste2", frames)
    with SessionLocal() as db:
        row = db.scalar(select(AdaptationProfile).where(AdaptationProfile.label == "namaste2"))
        assert len(row.prototype) == 192 and abs(np.linalg.norm(row.prototype) - 1) < 1e-4


def test_base_model_output_identical_with_or_without_other_users_profiles(client):
    """Adapting for one account must not change what the shared model says for anyone else."""
    raw, _ = _clip(70); frames = _frames(raw, client)
    body = {"model": "include262", "width": 1920, "height": 1080, "fps": 12.5, "frames": frames}
    before = client.post("/api/recognition/predict", json=body).json()
    ha, ta = _user(client, "adapt_c")
    client.put("/api/auth/preferences", json={"speech_language": "en-IN", "history_consent": False, "adaptation_consent": True}, headers=ha)
    _enroll(client, ta, "other", _frames(_clip(100)[0], client))
    assert client.post("/api/recognition/predict", json=body).json() == before
