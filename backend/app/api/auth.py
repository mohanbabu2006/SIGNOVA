from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import check_password, current_user, hash_password, make_token, throttle
from app.database.db import get_db
from app.models.tables import User, UserPreferences
from app.schemas.api import Credentials, Preferences

router = APIRouter(prefix="/api/auth", tags=["authentication"])


@router.post("/register", status_code=201)
def register(body: Credentials, request: Request, db: Session = Depends(get_db)):
    throttle(f"reg:{request.client.host}")
    if len(body.password.encode()) > 72:
        raise HTTPException(422, "Password is too long.")
    user = User(username=body.username.lower(), password_hash=hash_password(body.password))
    try:
        db.add(user)
        db.flush()
        db.add(UserPreferences(user_id=user.id))
        db.commit()
    except IntegrityError:
        raise HTTPException(409, "That username is taken.")
    return {"token": make_token(user), "username": user.username}


@router.post("/login")
def login(body: Credentials, request: Request, db: Session = Depends(get_db)):
    throttle(f"login:{request.client.host}:{body.username.lower()}")
    user = db.scalar(select(User).where(User.username == body.username.lower()))
    if not user or len(body.password.encode()) > 72 or not check_password(body.password, user.password_hash):
        raise HTTPException(401, "Wrong username or password.")
    return {"token": make_token(user), "username": user.username}


@router.post("/logout", status_code=204)
def logout(user: User = Depends(current_user), db: Session = Depends(get_db)):
    user = db.get(User, user.id)
    user.token_version += 1  # invalidates every token issued so far
    db.commit()


@router.get("/me")
def me(user: User = Depends(current_user), db: Session = Depends(get_db)):
    p = db.get(UserPreferences, user.id)
    return {"username": user.username,
            "preferences": Preferences.model_validate(p, from_attributes=True).model_dump()}


@router.put("/preferences")
def preferences(body: Preferences, user: User = Depends(current_user), db: Session = Depends(get_db)):
    p = db.get(UserPreferences, user.id)
    for k, v in body.model_dump().items():
        setattr(p, k, v)
    db.commit()
    return body


@router.delete("/me", status_code=204)
def delete_account(user: User = Depends(current_user), db: Session = Depends(get_db)):
    db.delete(db.get(User, user.id))
    db.commit()
