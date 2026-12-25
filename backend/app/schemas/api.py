from typing import Literal

from pydantic import BaseModel, Field

Name = Field(min_length=3, max_length=40, pattern=r"^[A-Za-z0-9_.-]+$")


class Credentials(BaseModel):
    username: str = Name
    password: str = Field(min_length=8, max_length=72)


class Preferences(BaseModel):
    speech_language: Literal["en-IN", "hi-IN", "mr-IN"] = "en-IN"
    history_consent: bool = False
    adaptation_consent: bool = False


class Token(BaseModel):
    label: str = Field(max_length=80)
    name: str = Field(max_length=80)
    score: float | None = Field(default=None, ge=-1, le=1)


class SignSequence(BaseModel):
    tokens: list[Token] = Field(max_length=100)
    language: Literal["en", "hi", "mr"] = "en"
    score_type: Literal["similarity", "probability"] = "similarity"


class TextIn(BaseModel):
    text: str = Field(min_length=1, max_length=500)


class Clip(BaseModel):
    model: Literal["include262", "greetings9"] = "include262"
    width: int = Field(gt=0, le=8000)
    height: int = Field(gt=0, le=8000)
    fps: float = Field(default=25, gt=1, le=120)
    frames: list[list[float | None]] = Field(min_length=8, max_length=300)


class HistoryIn(BaseModel):
    direction: Literal["sign-to-text", "speech-to-sign", "text-to-sign"]
    source: str = Field(max_length=2000)
    result: str = Field(max_length=2000)
    uncertain: bool = False


class FeedbackIn(BaseModel):
    model: Literal["include262", "greetings9"]
    predicted: str = Field(max_length=80)
    corrected: str = Field(min_length=1, max_length=80)
    confidence: float = Field(ge=-1, le=1)
