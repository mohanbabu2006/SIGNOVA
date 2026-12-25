"""Text -> sign playback using real recordings (pose landmarks) of the verified vocabulary only."""
import re
import unicodedata
from functools import lru_cache

import numpy as np

from ai.datasets import greetings as ds
from ai.preprocessing.greetings import normalise, split_points

ALIASES = {
    "hello": ["hello", "hi", "namaste", "नमस्ते", "नमस्कार"],
    "howareyou": ["how are you", "आप कैसे हैं", "आप कैसे हो", "तुम कैसे हो", "तुम्ही कसे आहात", "कसे आहात", "कशी आहेस", "कसा आहेस"],
    "thankyou": ["thank you", "thanks", "धन्यवाद", "शुक्रिया"],
    "goodmorning": ["good morning", "सुप्रभात", "शुभ प्रभात", "शुभ सकाळ"],
    "goodafternoon": ["good afternoon", "शुभ दोपहर", "शुभ दुपार"],
    "goodevening": ["good evening", "शुभ संध्या", "शुभ संध्याकाळ"],
    "goodnight": ["good night", "शुभ रात्रि", "शुभ रात्री"],
    "alright": ["alright", "all right", "ok", "okay", "ठीक है", "ठीक आहे"],
    "pleased": ["pleased"],
}


def _words(text: str) -> list[str]:
    text = unicodedata.normalize("NFC", text).lower()
    return [w for w in re.split(r"[\s.,!?;:।\"'()\-]+", text) if w]


@lru_cache
def references() -> dict[str, dict]:
    """One real clip per sign: the medoid (most typical recording) of that class."""
    try:
        data = ds.load()
    except FileNotFoundError:
        return {}
    out = {}
    for k, label in enumerate(data["labels"]):
        idx = np.flatnonzero(data["y"] == k)
        flat = np.stack([np.nan_to_num(normalise(split_points(data["x"][i]))).ravel() for i in idx])
        best = idx[np.linalg.norm(flat[:, None] - flat[None], axis=2).sum(1).argmin()]
        pts = normalise(split_points(data["x"][best]))
        real = np.flatnonzero(~np.isnan(pts).all(axis=(1, 2)))
        pts = pts[: real[-1] + 1]
        frames = [[None if np.isnan(p).any() else [round(float(p[0]), 3), round(float(p[1]), 3)] for p in f]
                  for f in pts]
        out[str(label)] = {"frames": frames, "fps": 12.5, "signer": str(data["signer"][best]),
                           "source": str(data["name"][best])}
    return out


def text_to_sign(text: str, names: dict[str, str]) -> dict:
    words = _words(text)
    table = sorted(((_words(a), label) for label, al in ALIASES.items() for a in al), key=lambda x: -len(x[0]))
    items, unsupported, i = [], [], 0
    while i < len(words):
        for alias, label in table:
            if words[i : i + len(alias)] == alias and label in references():
                items.append({"label": label, "name": names.get(label, label), "matched": " ".join(alias),
                              **references()[label]})
                i += len(alias)
                break
        else:
            unsupported.append(words[i])
            i += 1
    status = "unsupported" if not items else ("partial" if unsupported else "supported")
    notice = {"supported": "Every word matched a recorded sign. Signs are shown one after another; this is not full ISL grammar.",
              "partial": "Only part of this text is supported. The message below is INCOMPLETE; do not rely on it.",
              "unsupported": "This text is not supported. No sign is shown rather than guessing."}[status]
    return {"status": status, "items": items, "unsupported": unsupported, "notice": notice}
