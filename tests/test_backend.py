import numpy as np
from app.services.translator import translate
from app.services import signlib

def tok(l, n, s=0.9): return {"label": l, "name": n, "score": s}

def test_health_and_models(client):
    r = client.get("/api/health"); assert r.status_code == 200 and r.json()["training_clips"] == 190
    assert {m["key"] for m in client.get("/api/models").json()} == {"include262", "greetings9"}
    ev = client.get("/api/models/include262/evaluation").json(); assert ev["reproduced_by_signova"] is False
    assert client.get("/api/models/greetings9/evaluation").json()["reproduced_by_signova"] is True

def test_signs_vocab_seeded(client):
    s = client.get("/api/signs").json(); assert len(s) == 262 and sum(x["has_reference"] for x in s) == 9

def test_auth_flow(client, auth):
    h, name = auth
    assert client.get("/api/auth/me", headers=h).json()["username"] == name
    assert client.post("/api/auth/register", json={"username": name, "password": "correct-horse-1"}).status_code == 409
    assert client.post("/api/auth/login", json={"username": name, "password": "wrong-password"}).status_code == 401
    assert client.post("/api/auth/login", json={"username": name, "password": "correct-horse-1"}).status_code == 200
    assert client.get("/api/auth/me").status_code == 401
    assert client.post("/api/auth/logout", headers=h).status_code == 204
    assert client.get("/api/auth/me", headers=h).status_code == 401   # token revoked

def test_validation(client):
    assert client.post("/api/auth/register", json={"username": "a b", "password": "short"}).status_code == 422

def test_history_requires_consent_and_is_private(client, auth):
    h, _ = auth
    body = {"direction": "sign-to-text", "source": "Hello", "result": "Hello.", "uncertain": False}
    assert client.post("/api/history", json=body, headers=h).status_code == 403
    client.put("/api/auth/preferences", json={"speech_language": "en-IN", "history_consent": True, "adaptation_consent": False}, headers=h)
    item = client.post("/api/history", json=body, headers=h).json()["id"]
    assert len(client.get("/api/history", headers=h).json()) == 1
    h2, _ = (lambda r: ({"Authorization": "Bearer " + r.json()["token"]}, 0))(client.post("/api/auth/register", json={"username": "other" + str(item), "password": "correct-horse-1"}))
    assert client.delete(f"/api/history/{item}", headers=h2).status_code == 404
    assert client.delete("/api/history", headers=h).status_code == 204
    assert client.get("/api/history", headers=h).json() == []

def test_translation_rules():
    r = translate([tok("hello", "Hello"), tok("howareyou", "How are you")], "en", "similarity")
    assert r["text"] == "Hello. How are you?" and r["complete"]
    r = translate([tok("hello", "Hello")], "hi"); assert r["text"] == "नमस्ते।"
    r = translate([tok("i", "I"), tok("happy", "Happy")]); assert r["text"] == "I am happy." and r["uncertain"]
    r = translate([tok("dog", "Dog")]); assert r["text"] == "[Dog]" and not r["complete"] and r["uncertain"]
    r = translate([tok("hello", "Hello", 0.2)]); assert r["uncertain"]
    r = translate([tok("hello", "Hello"), tok("hello", "Hello")]); assert r["text"] == "Hello."

def test_text_to_sign_supported_partial_unsupported(client):
    r = client.post("/api/translate/text-to-sign", json={"text": "Hello, how are you?"}).json()
    assert r["status"] == "supported" and [i["label"] for i in r["items"]] == ["hello", "howareyou"]
    r = client.post("/api/translate/text-to-sign", json={"text": "hello my dog"}).json()
    assert r["status"] == "partial" and r["unsupported"] == ["my", "dog"]
    r = client.post("/api/translate/text-to-sign", json={"text": "where is the bank"}).json()
    assert r["status"] == "unsupported" and r["items"] == []
    r = client.post("/api/translate/text-to-sign", json={"text": "धन्यवाद"}).json(); assert r["items"][0]["label"] == "thankyou"

def _clip(i):
    from ai.datasets import greetings as ds
    d = ds.load(); x = d["x"][i].reshape(30, 75, 2).copy(); x[(x == 0).all(-1)] = np.nan
    raw = np.full((30, 543, 3), np.nan, np.float32)
    raw[:, 489:522, :2] = x[:, :33]; raw[:, 468:489, :2] = x[:, 33:54]; raw[:, 522:543, :2] = x[:, 54:]
    raw[..., 2] = np.where(np.isnan(raw[..., 0]), np.nan, 0)
    return raw, str(d["labels"][d["y"][i]])

def _frames(raw, client):
    idx = client.get("/api/recognition/config").json()["layout_indices"]
    return [[None if np.isnan(v) else float(v) for v in f[idx].ravel()] for f in raw]

def test_predict_endpoint_real_clip(client):
    raw, label = _clip(3)
    r = client.post("/api/recognition/predict", json={"model": "greetings9", "width": 1920, "height": 1080, "fps": 12.5, "frames": _frames(raw, client)}).json()
    assert len(r["top"]) == 3 and r["top"][0]["label"] == label

def test_predict_rejects_bad_input(client):
    assert client.post("/api/recognition/predict", json={"width": 10, "height": 10, "frames": [[0.0]] * 9}).status_code == 422
    raw, _ = _clip(0); f = _frames(raw, client); f[0][0] = 1e9
    assert client.post("/api/recognition/predict", json={"width": 1920, "height": 1080, "frames": f}).status_code == 422

def test_no_hands_gives_no_sign(client):
    raw, _ = _clip(0); raw[:, 468:489] = np.nan; raw[:, 522:543] = np.nan
    r = client.post("/api/recognition/predict", json={"model": "include262", "width": 1920, "height": 1080, "frames": _frames(raw, client)}).json()
    assert r["label"] is None

def test_websocket_stream_and_unauthenticated_enroll(client):
    raw, label = _clip(10)
    frames = _frames(raw, client)
    with client.websocket_connect("/ws/recognize") as ws:
        ws.send_json({"type": "start", "model": "greetings9", "width": 1920, "height": 1080})
        assert ws.receive_json()["type"] == "ready"
        ws.send_json({"type": "enroll_start", "label": "x"}); assert ws.receive_json()["type"] == "error"
        ws.send_json({"type": "frame", "t": 0}); assert ws.receive_json()["type"] == "error"  # malformed
        got = set()
        t = 0.0
        for _ in range(8):  # loop the real clip so the window fills
            for f in frames:
                ws.send_json({"type": "frame", "t": t, "v": f}); t += 0.08
        ws.send_json({"type": "reset"}); ws.send_json({"type": "frame", "t": 99, "v": frames[0]})
