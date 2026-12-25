```python
"""Fill vocabulary and model tables from the available real model files."""

from sqlalchemy import select

from app.models.tables import ModelVersion, SignCategory, SignVocabulary
from app.services.recognizer import get_engine

ORIGINS = {
    "include262": (
        "Pretrained by github.com/aJoshiG/isl-recognition (MIT), "
        "trained on INCLUDE + Google ISLR"
    ),
    "greetings9": (
        "Trained by SIGNOVA (ai/training/train.py) "
        "on INCLUDE greeting recordings"
    ),
}


def seed(db):
    # Main 262-sign recognition model
    engine = get_engine("include262")

    if not db.scalar(select(SignVocabulary.id).limit(1)):
        categories = {
            name: SignCategory(name=name)
            for name in sorted(set(engine.categories))
        }

        db.add_all(categories.values())
        db.flush()

        # Greetings-9 is optional during deployment.
        # Do not require its dataset to start the backend.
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

    # Register only the main model.
    # Greetings-9 is skipped until its dataset availability
    # and redistribution permissions are resolved.
    key = "include262"
    origin = ORIGINS[key]

    engine = get_engine(key)

    if not db.scalar(
        select(ModelVersion.id).where(
            ModelVersion.sha256 == engine.sha256
        )
    ):
        db.add(
            ModelVersion(
                key=key,
                sha256=engine.sha256,
                num_classes=len(engine.labels),
                origin=origin,
            )
        )

    db.commit()
```