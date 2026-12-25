from datetime import datetime, timezone

from sqlalchemy import (JSON, Boolean, DateTime, Float, ForeignKey, Integer, String, Text,
                        UniqueConstraint)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.db import Base


def now():
    return datetime.now(timezone.utc)


def user_fk(**kw):
    return mapped_column(ForeignKey("users.id", ondelete="CASCADE"), **kw)


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(100))
    token_version: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class UserPreferences(Base):
    __tablename__ = "user_preferences"
    user_id: Mapped[int] = user_fk(primary_key=True)
    speech_language: Mapped[str] = mapped_column(String(10), default="en-IN")
    history_consent: Mapped[bool] = mapped_column(Boolean, default=False)
    adaptation_consent: Mapped[bool] = mapped_column(Boolean, default=False)


class TranslationHistory(Base):
    __tablename__ = "translation_history"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = user_fk(index=True)
    direction: Mapped[str] = mapped_column(String(20))
    source: Mapped[str] = mapped_column(Text)
    result: Mapped[str] = mapped_column(Text)
    uncertain: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class SignCategory(Base):
    __tablename__ = "sign_categories"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(60), unique=True)


class SignVocabulary(Base):
    __tablename__ = "sign_vocabulary"
    id: Mapped[int] = mapped_column(primary_key=True)
    label: Mapped[str] = mapped_column(String(60), unique=True)
    display_name: Mapped[str] = mapped_column(String(80))
    category_id: Mapped[int] = mapped_column(ForeignKey("sign_categories.id"))
    has_reference: Mapped[bool] = mapped_column(Boolean, default=False)


class ModelVersion(Base):
    __tablename__ = "model_versions"
    id: Mapped[int] = mapped_column(primary_key=True)
    key: Mapped[str] = mapped_column(String(30))
    sha256: Mapped[str] = mapped_column(String(64), unique=True)
    num_classes: Mapped[int] = mapped_column(Integer)
    origin: Mapped[str] = mapped_column(String(200))
    registered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class RecognitionFeedback(Base):
    __tablename__ = "recognition_feedback"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = user_fk(index=True)
    model_key: Mapped[str] = mapped_column(String(30))
    predicted: Mapped[str] = mapped_column(String(80))
    corrected: Mapped[str] = mapped_column(String(80))
    confidence: Mapped[float] = mapped_column(Float)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class AdaptationProfile(Base):
    """A user's own sign prototypes: mean model embeddings only, never video or landmarks."""
    __tablename__ = "user_adaptation_profiles"
    __table_args__ = (UniqueConstraint("user_id", "label", "model_sha256"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = user_fk(index=True)
    label: Mapped[str] = mapped_column(String(80))
    model_sha256: Mapped[str] = mapped_column(String(64))
    prototype: Mapped[list] = mapped_column(JSON)
    n_examples: Mapped[int] = mapped_column(Integer)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now, onupdate=now)
