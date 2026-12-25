import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.database.db import get_db
from app.models.tables import User

bearer = HTTPBearer(auto_error=False)
_attempts: dict[str, deque] = defaultdict(deque)


def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def check_password(p: str, h: str) -> bool:
    return bcrypt.checkpw(p.encode(), h.encode())


def throttle(key: str, limit: int = 8, window: int = 60) -> None:
    q, t = _attempts[key], time.monotonic()
    while q and t - q[0] > window:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(429, "Too many attempts. Wait a minute and try again.")
    q.append(t)


def make_token(user: User) -> str:
    exp = datetime.now(timezone.utc) + timedelta(minutes=get_settings().token_minutes)
    return jwt.encode({"sub": str(user.id), "ver": user.token_version, "exp": exp}, get_settings().key(), "HS256")


def user_from_token(token: str | None, db: Session) -> User | None:
    if not token:
        return None
    try:
        data = jwt.decode(token, get_settings().key(), algorithms=["HS256"])
        user = db.get(User, int(data["sub"]))
    except (jwt.PyJWTError, KeyError, ValueError):
        return None
    return user if user and user.token_version == data.get("ver") else None


def current_user(cred: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)) -> User:
    user = user_from_token(cred.credentials if cred else None, db)
    if not user:
        raise HTTPException(401, "Please sign in.")
    return user
