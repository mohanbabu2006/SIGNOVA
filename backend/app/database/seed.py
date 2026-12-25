"""Fill vocabulary and model tables from the real model files (no sample/fake records)."""
from sqlalchemy import select

from app.models.tables import ModelVersion, SignCategory, SignVocabulary
from app.services import signlib
from app.services.recognizer import get_engine

ORIGINS = {"include262": "Pretrained by github.com/aJoshiG/isl-recognition (MIT), trained on INCLUDE + Google ISLR",
           "greetings9": "Trained by SIGNOVA (ai/training/train.py) on INCLUDE greeting recordings"}


def seed(db):
    e = get_engine("include262")
    if not db.scalar(select(SignVocabulary.id).limit(1)):
        cats = {name: SignCategory(name=name) for name in sorted(set(e.categories))}
        db.add_all(cats.values())
        db.flush()
        refs = set(signlib.references())
        db.add_all(SignVocabulary(label=l, display_name=n, category_id=cats[c].id, has_reference=l in refs)
                   for l, n, c in zip(e.labels, e.names, e.categories))
    for key, origin in ORIGINS.items():
        eng = get_engine(key)
        if not db.scalar(select(ModelVersion.id).where(ModelVersion.sha256 == eng.sha256)):
            db.add(ModelVersion(key=key, sha256=eng.sha256, num_classes=len(eng.labels), origin=origin))
    db.commit()
