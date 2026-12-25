# Literature and project review (what was actually read for this build)

Only sources opened during development are listed. Nothing else is cited; the field is larger than this list, and a proper review should add the sources below the line.

- **INCLUDE** — Sridhar, Ganesan, Kumar, Khapra. *INCLUDE: A Large Scale Dataset for Indian Sign Language Recognition.* ACM Multimedia 2020, doi:10.1145/3394171.3413528. Isolated-sign benchmark (263 word classes, ~4.3k videos). Data: zenodo.org/records/4010759 (CC BY 4.0).
- **iSign** — *iSign: A Benchmark for Indian Sign Language Processing*, arXiv:2407.05404. 118,228 ISL–English video–sentence/phrase pairs; tasks include ISL→English translation. https://exploration-lab.github.io/iSign/
- **ISLTranslate** — Joshi, Agrawal, Modi. *ISLTranslate: Dataset for Translating Indian Sign Language.* https://github.com/Exploration-Lab/ISLTranslate (sentence-level translation resource; details not verified in this build).
- **CISLR** — Joshi et al., 2022 (as tabulated in the iSign paper): 4,765 words, 7,050 videos, 71 signers.
- **aJoshiG/isl-recognition** (MIT): MediaPipe-Holistic landmarks → Transformer/BiGRU on INCLUDE; signer-grouped evaluation; ASL pretraining study; open-set "no sign" class; few-shot prototypes; in-browser ONNX demo. Most complete public project found, and the source of SIGNOVA's 262-sign model.
- **Other GitHub projects seen** (landmark + LSTM on small ISL subsets, fingerspelling classifiers): aju22/Real-Time-ISL-Translation, Kathir-Kalidass/Continuous-Indian-Sign-Language-Recognition (6 signs), kartheekvineela-alt/ISL, Rani553/indian-sign-language-video-recognition, Cl0ud-9/Sign-Language-Recognition. Their reported accuracies were not checked and many are on small sets or known-signer splits.

## State of the field (as supported by the above)
- Public ISL data is mostly isolated words recorded from few signers; INCLUDE's own official split shares signers between train and test, so reported 95%+ numbers overstate real-world performance. Signer-independent results are ~75–80% on the full vocabulary.
- Sentence-level ISL has recent datasets (iSign, ISLTranslate) but no mature open recogniser; this build did not access their videos.
- Many student projects use a handful of signs, static fingerspelling, or a single signer.

## Not reviewed (needed for a real literature review)
Sign language translation architectures (e.g. gloss-free SLT), continuous-recognition CTC work, non-manual feature studies, ISL linguistics (ISLRTC), FDMSE-ISL (name from the brief; nothing verified here).
