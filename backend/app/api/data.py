from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.security import current_user
from app.database.db import get_db
from app.models.tables import (AdaptationProfile, RecognitionFeedback, TranslationHistory, User,
                               UserPreferences)
from app.schemas.api import FeedbackIn, HistoryIn

router = APIRouter(prefix="/api")


@router.get("/history", tags=["history"])
def history(limit: int = Query(100, ge=1, le=500), user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(TranslationHistory).where(TranslationHistory.user_id == user.id)
                      .order_by(TranslationHistory.id.desc()).limit(limit))
    return [{"id": r.id, "direction": r.direction, "source": r.source, "result": r.result,
             "uncertain": r.uncertain, "created_at": r.created_at} for r in rows]


@router.post("/history", status_code=201, tags=["history"])
def save(body: HistoryIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if not db.get(UserPreferences, user.id).history_consent:
        raise HTTPException(403, "Turn on 'Save translation history' in Settings first.")
    row = TranslationHistory(user_id=user.id, **body.model_dump())
    db.add(row)
    db.commit()
    return {"id": row.id}


@router.delete("/history/{item_id}", status_code=204, tags=["history"])
def remove(item_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = db.get(TranslationHistory, item_id)
    if not row or row.user_id != user.id:
        raise HTTPException(404, "Not found.")
    db.delete(row)
    db.commit()


@router.delete("/history", status_code=204, tags=["history"])
def clear(user: User = Depends(current_user), db: Session = Depends(get_db)):
    db.execute(delete(TranslationHistory).where(TranslationHistory.user_id == user.id))
    db.commit()


@router.post("/feedback", status_code=201, tags=["recognition"])
def feedback(body: FeedbackIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    d = body.model_dump()
    d["model_key"] = d.pop("model")
    db.add(RecognitionFeedback(user_id=user.id, **d))
    db.commit()
    return {"saved": True}


@router.get("/adaptation", tags=["personalisation"])
def profiles(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(AdaptationProfile).where(AdaptationProfile.user_id == user.id))
    return [{"id": r.id, "label": r.label, "examples": r.n_examples, "updated_at": r.updated_at} for r in rows]


@router.delete("/adaptation/{item_id}", status_code=204, tags=["personalisation"])
def remove_profile(item_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = db.get(AdaptationProfile, item_id)
    if not row or row.user_id != user.id:
        raise HTTPException(404, "Not found.")
    db.delete(row)
    db.commit()
