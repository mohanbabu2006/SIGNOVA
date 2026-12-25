"""Model loading and clip-level inference. Input is always [T, 543, 3] MediaPipe Holistic (NaN = missing)."""
import hashlib
import json
from functools import lru_cache

import numpy as np
import onnxruntime as ort

from ai.preprocessing.greetings import features, normalise
from ai.preprocessing.holistic import Preprocessor, active_segment, normalize
from app.core.config import ROOT

SAVED = ROOT / "ai" / "saved_models"
CFG = json.loads((SAVED / "include262" / "model_config.json").read_text())
LAYOUT = np.array(CFG["layout_indices"])
PRE = Preprocessor(CFG["preprocessing"])


def expand(frames: list) -> np.ndarray:
    """Client frames (len(LAYOUT)*3 numbers, null = missing) -> [T, 543, 3]."""
    n = len(LAYOUT)
    arr = np.array([[np.nan if v is None else v for v in f] for f in frames], dtype=np.float32)
    if arr.ndim != 2 or arr.shape[1] != n * 3:
        raise ValueError(f"each frame needs {n * 3} values")
    if np.isinf(arr).any() or (np.abs(np.nan_to_num(arr)) > 20).any():
        raise ValueError("landmark values out of range")
    full = np.full((len(arr), 543, 3), np.nan, np.float32)
    full[:, LAYOUT] = arr.reshape(len(arr), n, 3)
    return full


def hands_raised(raw: np.ndarray, width: int, height: int) -> bool:
    """True if a wrist is raised to signing height in any frame and a hand was detected."""
    hands = raw[:, np.r_[468:489, 522:543], 0]
    if np.isnan(hands).all():
        return False
    pts = normalize(PRE.select(raw), PRE.layout, width, height)
    return active_segment(pts, PRE.layout, float(PRE.trim["threshold"])) is not None


def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()


class Include262:
    key = "include262"
    window_frames = CFG["stream"]["window_frames"]
    stride_frames = CFG["stream"]["stride_frames"]
    threshold = CFG["rejection"]["threshold"]
    score_name = "similarity"

    def __init__(self):
        path = SAVED / "include262" / "isl_transformer.onnx"
        self.sha256 = hashlib.sha256(path.read_bytes()).hexdigest()
        if self.sha256 != CFG["files"]["onnx_sha256"]:
            raise RuntimeError("include262 model file does not match its recorded checksum")
        self.session = ort.InferenceSession(str(path), providers=["CPUExecutionProvider"])
        self.no_sign = CFG["no_sign_index"]
        self.labels = CFG["labels"][: self.no_sign]
        self.names = CFG["display_names"][: self.no_sign]
        self.categories = CFG["categories"][: self.no_sign]
        c = np.fromfile(SAVED / "include262" / "centroids.bin", dtype="<f4").reshape(self.no_sign, -1)
        self.centroids = c / np.linalg.norm(c, axis=1, keepdims=True)

    def predict(self, raw, width, height, fps, custom: dict[str, np.ndarray] | None = None) -> dict:
        x, mask = PRE(raw, width, height, fps)
        logits, emb = self.session.run(["logits", "embedding"], {"x": x[None], "mask": mask[None].astype(np.float32)})
        probs, emb = softmax(logits[0]), emb[0] / np.linalg.norm(emb[0])
        sims = self.centroids @ emb
        order = np.argsort(probs[: self.no_sign])[::-1][:3]
        top = [{"label": self.labels[i], "name": self.names[i], "probability": float(probs[i]),
                "similarity": float(sims[i])} for i in order]
        result = {"label": None, "name": None, "score": float(sims.max()), "top": top,
                  "custom": False, "embedding": emb}
        if int(probs.argmax()) == self.no_sign:
            return result
        best = int(order[0])
        if custom:
            name, sim = max(((k, float(v @ emb)) for k, v in custom.items()), key=lambda kv: kv[1])
            if sim >= self.threshold and sim > sims.max():
                display = self.names[self.labels.index(name)] if name in self.labels else name
                return {**result, "label": name, "name": display, "score": sim, "custom": True}
        score = float(sims[best])
        if score >= self.threshold:
            result.update(label=self.labels[best], name=self.names[best], score=score)
        return result


class Greetings9:
    """SIGNOVA's own model, trained on 9 greeting signs (no 'no sign' class)."""
    key = "greetings9"
    window_frames = 60  # 2.4 s at 25 fps; the model takes every 2nd frame (30 steps)
    stride_frames = 4
    threshold = 0.7
    score_name = "probability"

    def __init__(self):
        path = SAVED / "greetings9" / "model.onnx"
        self.sha256 = hashlib.sha256(path.read_bytes()).hexdigest()
        self.session = ort.InferenceSession(str(path), providers=["CPUExecutionProvider"])
        names = dict(zip(CFG["labels"][:-1], CFG["display_names"][:-1]))
        self.labels = json.loads((SAVED / "greetings9" / "evaluation.json").read_text())["dataset"]["per_class"].keys()
        self.labels = sorted(self.labels)
        self.names = [names[l] for l in self.labels]
        self.categories = ["Greetings"] * len(self.labels)

    @staticmethod
    def points(raw: np.ndarray) -> np.ndarray:
        """[T,543,3] -> [30,49,2] in the training layout."""
        idx = [489 + i for i in (0, 11, 12, 13, 14, 15, 16)] + list(range(468, 489)) + list(range(522, 543))
        p = raw[:, idx, :2]
        pos = np.linspace(0, len(p) - 1, 30).round().astype(int)
        return p[pos]

    def predict(self, raw, width, height, fps, custom=None) -> dict:
        x = features(normalise(self.points(raw), width / height))[None]
        probs = softmax(self.session.run(["logits"], {"x": x})[0][0])
        order = np.argsort(probs)[::-1][:3]
        top = [{"label": self.labels[i], "name": self.names[i], "probability": float(probs[i]),
                "similarity": None} for i in order]
        best, score = int(order[0]), float(probs[order[0]])
        ok = score >= self.threshold
        return {"label": self.labels[best] if ok else None, "name": self.names[best] if ok else None,
                "score": score, "top": top, "custom": False, "embedding": None}


@lru_cache
def get_engine(key: str):
    engines = {"include262": Include262, "greetings9": Greetings9}
    if key not in engines:
        raise ValueError("unknown model")
    return engines[key]()
