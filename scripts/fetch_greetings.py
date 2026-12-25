"""Rebuild ai/datasets/greetings/greetings9.npz from its public sources (the file already ships with SIGNOVA).

Needs git and internet access to github.com:
  keypoints: github.com/aju22/Real-Time-ISL-Translation   (landmarks extracted from INCLUDE greetings)
  signer ids: github.com/aJoshiG/isl-recognition           (MIT; signer IDs recovered by its author)
"""
import subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from ai.datasets import greetings  # noqa: E402

with tempfile.TemporaryDirectory() as tmp:
    for repo in ("aju22/Real-Time-ISL-Translation", "aJoshiG/isl-recognition"):
        subprocess.run(["git", "clone", "--depth", "1", f"https://github.com/{repo}", str(Path(tmp) / repo.split("/")[1])], check=True)
    greetings.build(Path(tmp) / "Real-Time-ISL-Translation" / "keypoint_data",
                    Path(tmp) / "isl-recognition" / "experiments" / "signer_folds_include.csv")
print(greetings.class_distribution(greetings.load()))
