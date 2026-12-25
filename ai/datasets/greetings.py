"""Greetings-9: real ISL landmark clips derived from INCLUDE (Sridhar et al., 2020, CC BY 4.0).

build():  turns a local checkout of github.com/aju22/Real-Time-ISL-Translation (keypoints) plus the
          signer IDs from github.com/aJoshiG/isl-recognition into greetings9.npz.
load():   loads and validates that file.
Each clip is [30 frames, 150] = 33 pose, 21 left-hand, 21 right-hand points as (x, y) image coords.
"""
from __future__ import annotations

import argparse, csv
from collections import Counter
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent / "greetings"
NPZ = HERE / "greetings9.npz"
LABELS = ["alright", "goodafternoon", "goodevening", "goodmorning", "goodnight",
          "hello", "howareyou", "pleased", "thankyou"]
FRAMES, DIMS = 30, 150


def build(keypoint_dir: Path, signer_csv: Path, out: Path = NPZ) -> None:
    signer_of: dict[tuple[str, str], str] = {}
    with open(signer_csv, newline="") as f:
        for row in csv.reader(f):
            if row and row[0].startswith("Greetings"):
                signer_of[(row[1], Path(row[0]).stem)] = row[2]
    xs, ys, signers, names = [], [], [], []
    for folder in sorted(p for p in keypoint_dir.iterdir() if p.is_dir()):
        label = folder.name.replace(" ", "")
        for file in sorted(folder.glob("*.npy")):
            clip = np.load(file, allow_pickle=False)
            validate_clip(clip)
            video = file.stem.split("_skip")[0]
            xs.append(clip.astype(np.float32)); ys.append(LABELS.index(label))
            signers.append(signer_of[(label, video)]); names.append(f"{label}/{video}")
    out.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(out, x=np.stack(xs), y=np.array(ys), signer=np.array(signers),
                        name=np.array(names), labels=np.array(LABELS))


def validate_clip(clip: np.ndarray) -> None:
    if clip.shape != (FRAMES, DIMS):
        raise ValueError(f"clip shape {clip.shape}, expected {(FRAMES, DIMS)}")
    if not np.isfinite(clip).all():
        raise ValueError("clip has NaN or infinite values")
    if not np.any(clip):
        raise ValueError("clip has no landmarks at all")


def load(path: Path = NPZ) -> dict[str, np.ndarray]:
    if not path.exists():
        raise FileNotFoundError(f"{path} missing. Run scripts/fetch_greetings.py")
    with np.load(path, allow_pickle=False) as d:
        data = {k: d[k] for k in d.files}
    for clip in data["x"]:
        validate_clip(clip)
    if not (len(data["x"]) == len(data["y"]) == len(data["signer"])):
        raise ValueError("array lengths differ")
    return data


def signer_folds(signers: np.ndarray):
    """Leave-one-signer-out: yields (held_out_signer, train_idx, test_idx)."""
    for s in sorted(set(signers.tolist())):
        yield s, np.flatnonzero(signers != s), np.flatnonzero(signers == s)


def class_distribution(data) -> dict:
    return {"per_class": {str(data["labels"][k]): v for k, v in sorted(Counter(data["y"].tolist()).items())},
            "per_signer": dict(sorted(Counter(data["signer"].tolist()).items()))}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("keypoint_dir", type=Path); ap.add_argument("signer_csv", type=Path)
    a = ap.parse_args()
    build(a.keypoint_dir, a.signer_csv)
    print(class_distribution(load()))
