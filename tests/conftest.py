import os, sys, tempfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ROOT), str(ROOT / "backend")]
_tmp = tempfile.mkdtemp()
os.environ.setdefault("SIGNOVA_DATABASE_URL", f"sqlite:///{_tmp}/test.db")
os.environ["SIGNOVA_SECRET_KEY"] = "test-secret-key-test-secret-key-1234"
import pytest
from fastapi.testclient import TestClient

@pytest.fixture(scope="session")
def client():
    from app.main import app
    with TestClient(app) as c:
        yield c

@pytest.fixture
def auth(client):
    import uuid
    name = "u" + uuid.uuid4().hex[:10]
    r = client.post("/api/auth/register", json={"username": name, "password": "correct-horse-1"})
    assert r.status_code == 201
    return {"Authorization": "Bearer " + r.json()["token"]}, name
