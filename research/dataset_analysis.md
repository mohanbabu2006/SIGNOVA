# Dataset analysis

| Dataset | Classes | Size | Signers | Format | Licence / access | Use here |
|---|---|---|---|---|---|---|
| INCLUDE | 263 (262 usable) | 4,287 videos in paper; 4,292 in later repo; 4,284 used by aJoshiG | 7 per iSign's table; aJoshiG recovered ~27 anonymous signers by clothing/face clustering (no official IDs) | RGB video, word level, 15 categories | CC BY 4.0, Zenodo 4010759 | **Zenodo blocked in the build environment.** Used indirectly: shipped third-party model + 190 greeting landmark clips |
| iSign | sentences/phrases | 118,228 video–text pairs | not verified | video + pose | see project page | not used (access not available/needed for isolated signs) |
| ISLTranslate | sentences | not verified | not verified | video + text | see repo | not used |
| CISLR | 4,765 words | 7,050 videos | 71 | RGB | per paper | not used |
| ISL-CSLRT | 186 | 700 videos | 7 | RGB | not verified | not used |
| FDMSE-ISL | – | – | – | – | **not verified** | not used |
| ISLRTC dictionary (data.gov.in) | ~13.6k signs (per a third-party listing) | citation-form videos | – | video | licence unclear; permission likely required | not used |

**Greetings-9 (used for training):** 9 classes, 190 clips (21–22 each), 6 signers (S1:37, S13:36, S30:36, S2:27, S3:27, S4:27). Clips: 30 frames × (33 pose + 21 + 21 hand points) × (x, y), every second frame, face omitted. Signer IDs come from outfit clustering by a third party, so identical people under different outfits could leak across folds; with only 6 signers this is a real caveat.
Limitations: one school, one recording setup, repetitions recorded back-to-back, only 2D coordinates, short clips (30 sampled frames may truncate long signs).
Implemented: loading with validation (shape, NaN, empty), signer folds (leak-tested), class/signer distribution, augmentation (rotation, scale, shift, speed, noise, hand dropout), label encoding. Video preprocessing / frame extraction / landmark extraction run in the browser (MediaPipe) for live use; the offline video extractor was **not** written because no videos were accessible.
