import logging
import sys
from contextlib import asynccontextmanager
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [p for p in (str(ROOT), str(ROOT / "backend")) if p not in sys.path]

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi import FastAPI  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402
from fastapi.responses import FileResponse, JSONResponse  # noqa: E402
from sqlalchemy import select  # noqa: E402

from app.api import auth, catalog, data, recognition  # noqa: E402
from app.core.config import get_settings  # noqa: E402
from app.database.db import SessionLocal  # noqa: E402
from app.database.seed import seed  # noqa: E402

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("signova")


def migrate():
    cfg = Config()
    cfg.set_main_option("script_location", str(ROOT / "backend" / "migrations"))
    command.upgrade(cfg, "head")


@asynccontextmanager
async def lifespan(_: FastAPI):
    get_settings().key()
    migrate()
    with SessionLocal() as db:
        seed(db)
    log.info("SIGNOVA ready")
    yield


app = FastAPI(title="SIGNOVA API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=get_settings().cors_origins.split(","),
                   allow_methods=["*"], allow_headers=["Authorization", "Content-Type"])


@app.middleware("http")
async def security_headers(request, call_next):
    length = request.headers.get("content-length", "0")
    if not length.isdigit() or int(length) > 3_000_000:
        return JSONResponse({"detail": "Request too large."}, 413)
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["X-Frame-Options"] = "DENY"
    return response


for r in (auth.router, data.router, recognition.router, catalog.router):
    app.include_router(r)

DIST = ROOT / "frontend" / "dist"


@app.get("/{path:path}", include_in_schema=False)
def spa(path: str):
    if path.startswith("api/") or not DIST.exists():
        return JSONResponse({"detail": "Not found. (Is the frontend built?)"}, 404)
    file = (DIST / path).resolve()
    if path and file.is_file() and file.is_relative_to(DIST.resolve()):
        types = {".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css"}
        return FileResponse(file, media_type=types.get(file.suffix))
    return FileResponse(DIST / "index.html")
