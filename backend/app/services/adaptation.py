"""Per-user prototypes. They are only ever read for their owner, so other users are unaffected."""
import numpy as np
from sqlalchemy import select

from app.models.tables import AdaptationProfile, UserPreferences


def load(db, user_id: int, sha: str) -> dict[str, np.ndarray]:
    rows = db.scalars(select(AdaptationProfile).where(AdaptationProfile.user_id == user_id,
                                                      AdaptationProfile.model_sha256 == sha))
    return {r.label: np.array(r.prototype, np.float32) for r in rows}


def add_examples(db, user_id: int, sha: str, label: str, embeddings: list[np.ndarray]) -> int:
    if not db.get(UserPreferences, user_id).adaptation_consent:
        raise PermissionError("Turn on 'Personal sign adaptation' in Settings first.")
    row = db.scalar(select(AdaptationProfile).where(AdaptationProfile.user_id == user_id,
                    AdaptationProfile.label == label, AdaptationProfile.model_sha256 == sha))
    total = np.sum(embeddings, axis=0)
    n = len(embeddings)
    if row:
        total = total + np.array(row.prototype, np.float32) * row.n_examples
        n += row.n_examples
    proto = (total / np.linalg.norm(total)).tolist()
    if row:
        row.prototype, row.n_examples = proto, n
    else:
        db.add(AdaptationProfile(user_id=user_id, label=label, model_sha256=sha, prototype=proto, n_examples=n))
    db.commit()
    return n
