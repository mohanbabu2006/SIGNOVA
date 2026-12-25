import json

from fastapi import APIRouter, HTTPException
from sqlalchemy import select, text

from ai.datasets import greetings as ds
from app.database.db import SessionLocal
from app.models.tables import ModelVersion
from app.schemas.api import SignSequence, TextIn
from app.services import signlib
from app.services.recognizer import SAVED, get_engine
from app.services.translator import translate

router = APIRouter(prefix="/api")


def names():
    e = get_engine("include262")
    return dict(zip(e.labels, e.names))


@router.post("/translate/sign-to-text", tags=["translation"])
def sign_to_text(body: SignSequence):
    return translate([t.model_dump() for t in body.tokens], body.language, body.score_type)


@router.post("/translate/text-to-sign", tags=["translation"])
def text_to_sign(body: TextIn):
    return signlib.text_to_sign(body.text, names())


@router.get("/signs", tags=["vocabulary"])
def signs():
    e = get_engine("include262")
    refs = set(signlib.references())
    return [{"label": l, "name": n, "category": c, "has_reference": l in refs}
            for l, n, c in zip(e.labels, e.names, e.categories)]


@router.get("/models", tags=["models"])
def models():
    with SessionLocal() as db:
        rows = {r.sha256: r for r in db.scalars(select(ModelVersion))}
    out = []
    for key in ("include262", "greetings9"):
        e = get_engine(key)
        out.append({"key": key, "signs": len(e.labels), "sha256": e.sha256,
                    "origin": rows[e.sha256].origin, "threshold": e.threshold, "score_type": e.score_name})
    return out


@router.get("/models/{key}/evaluation", tags=["models"])
def evaluation(key: str):
    if key == "greetings9":
        report = json.loads((SAVED / "greetings9" / "evaluation.json").read_text())
        return {"reproduced_by_signova": True, "report": report}
    if key == "include262":
        return {"reproduced_by_signova": False,
                "report": json.loads((SAVED / "include262" / "reported_results.json").read_text())}
    raise HTTPException(404, "Unknown model.")


@router.get("/health", tags=["health"])
def health():
    with SessionLocal() as db:
        db.execute(text("SELECT 1"))
    return {"status": "ok", "models": {k: get_engine(k).sha256[:12] for k in ("include262", "greetings9")},
            "reference_signs": len(signlib.references()), "training_clips": int(len(ds.load()["y"]))}
