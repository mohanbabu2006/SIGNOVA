# Third-party material

- **ai/saved_models/include262/** and **ai/preprocessing/holistic.py**: from github.com/aJoshiG/isl-recognition (commit fe5f45e), MIT licence (copy in `ai/saved_models/include262/LICENSE`). The weights were trained on INCLUDE (CC BY 4.0) and Google "Isolated Sign Language Recognition" (CC BY 4.0). Not written by SIGNOVA.
- **ai/datasets/greetings/greetings9.npz**: MediaPipe landmark sequences (no video or faces) of 190 INCLUDE clips, extracted by github.com/aju22/Real-Time-ISL-Translation (that repository carries no licence file; the underlying data is INCLUDE, CC BY 4.0), with signer IDs from aJoshiG/isl-recognition. INCLUDE: Sridhar, Ganesan, Kumar, Khapra, *INCLUDE: A Large Scale Dataset for Indian Sign Language Recognition*, ACM Multimedia 2020, doi:10.1145/3394171.3413528, https://zenodo.org/records/4010759. Changes: reduced to landmarks. If you redistribute, keep this attribution.
- **MediaPipe** (Apache-2.0), loaded by the browser from Google's CDN.
- SIGNOVA's own code has no licence assigned yet; the owner should choose one.
