"""Seed the database using the main INCLUDE 262-sign model."""

from sqlalchemy import select

from app.models.tables import ModelVersion, SignCategory, SignVocabulary
from app.services.recognizer import get_engine


def seed(db):
    engine = get_engine("include262")

    if not db.scalar(select(SignVocabulary.id).limit(1)):
        categories = {
            name: SignCategory(name=name)
            for name in sorted(set(engine.categories))
        }

        db.add_all(categories.values())
        db.flush()

        db.add_all(
            SignVocabulary(
                label=label,
                display_name=name,
                category_id=categories[category].id,
                has_reference=False,
            )
            for label, name, category in zip(
                engine.labels,
                engine.names,
                engine.categories,
            )
        )

    if not db.scalar(
        select(ModelVersion.id).where(
            ModelVersion.sha256 == engine.sha256
        )
    ):
        db.add(
            ModelVersion(
                key="include262",
                sha256=engine.sha256,
                num_classes=len(engine.labels),
                origin="Pretrained by github.com/aJoshiG/isl-recognition (MIT), trained on INCLUDE + Google ISLR",
            )
        )

    db.commit()
