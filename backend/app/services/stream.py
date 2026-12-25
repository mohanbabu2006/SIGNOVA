"""Continuous recognition: sliding window over landmark frames, rejection, smoothing, de-duplication."""
import math
from collections import deque

import numpy as np

from app.services.recognizer import expand, hands_raised

GRID_FPS = 25.0
SMOOTHING = 3         # same answer in this many windows in a row before it is shown
RELEASE = 3           # windows without that answer before the same sign may be shown again
PAUSE_SECONDS = 1.5   # hands down this long ends the sentence


class RecognitionStream:
    def __init__(self, engine, width: int, height: int, custom=None):
        self.engine, self.width, self.height = engine, width, height
        self.custom = custom or {}
        self.reset()

    def reset(self):
        self.buffer: deque = deque(maxlen=self.engine.window_frames)
        self.next_t = None
        self.since_eval = 0
        self.history: deque = deque(maxlen=SMOOTHING)
        self.last_emitted, self.miss = None, 0
        self.down_since, self.in_sentence, self.counter = None, False, 0

    def push(self, t: float, frame: list) -> list[dict]:
        """Add one client frame captured at time t (seconds). Returns events to send back."""
        if not math.isfinite(t):
            raise ValueError("bad timestamp")
        raw = expand([frame])[0]
        if self.next_t is None or t - self.next_t > 1.0 or t < self.next_t - 1.0:
            self.buffer.clear()
            self.next_t = t
        events = []
        while self.next_t <= t:  # resample the camera rate onto a steady 25 fps grid
            self.buffer.append(raw)
            self.next_t += 1 / GRID_FPS
            self.since_eval += 1
        if self.since_eval >= self.engine.stride_frames and len(self.buffer) >= self.engine.window_frames // 2:
            self.since_eval = 0
            events += self._evaluate(t)
        return events

    def _evaluate(self, t: float) -> list[dict]:
        window = np.stack(self.buffer)
        recent = window[-12:]
        if hands_raised(recent, self.width, self.height):
            self.down_since = None
        elif self.down_since is None:
            self.down_since = t
        events = []
        result = None
        if hands_raised(window, self.width, self.height):
            result = self.engine.predict(window, self.width, self.height, GRID_FPS, self.custom)
        label = result["label"] if result else None
        self.history.append(label)
        status = "no_hands" if result is None else ("uncertain" if label is None else "signing")
        events.append({"type": "status", "status": status,
                       "top": result["top"] if result else [], "score": result["score"] if result else 0})
        if label and len(self.history) == SMOOTHING and len(set(self.history)) == 1 and label != self.last_emitted:
            self.counter += 1
            self.last_emitted, self.miss, self.in_sentence = label, 0, True
            events.append({"type": "sign", "id": self.counter, "label": label, "name": result["name"],
                           "score": result["score"], "custom": result["custom"], "top": result["top"],
                           "_embedding": result["embedding"]})
        elif label != self.last_emitted:
            self.miss += 1
            if self.miss >= RELEASE:
                self.last_emitted = None
        else:
            self.miss = 0
        if self.in_sentence and self.down_since is not None and t - self.down_since >= PAUSE_SECONDS:
            self.in_sentence, self.last_emitted = False, None
            events.append({"type": "pause"})
        return events
