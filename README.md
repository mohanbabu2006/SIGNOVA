# SIGNOVA

Indian Sign Language (ISL) ↔ text/speech research prototype: a React + FastAPI web app that recognises **isolated ISL signs** from a webcam, builds a cautious sentence, speaks it, and shows recorded signs for a small verified vocabulary in the other direction.

> **Read this first.** SIGNOVA is not an ISL translator. ISL grammar and facial expressions are not understood; signs are recognised one at a time; the reverse direction covers 9 greeting signs only; nothing has been validated by fluent ISL users. See [docs/limitations.md](docs/limitations.md).

## What is real, what is borrowed, what is missing

| Component | Status |
|---|---|
| 262-sign recogniser (Transformer, ONNX) | **Third-party pretrained model** by aJoshiG (MIT), trained on INCLUDE + Google ASL data. Used unmodified. SIGNOVA did **not** re-train or re-evaluate it (INCLUDE videos were not reachable from the build environment). Author-reported unseen-signer accuracy ≈ 79.5%. |
| 9-greeting recogniser (TCN, ONNX) | **Trained by this project** on 190 real INCLUDE clips, compared with BiGRU, Transformer and logistic regression, leave-one-signer-out over 6 signers: TCN **95.8%** (see [docs/results.md](docs/results.md)). |
| Continuous recognition | Sliding window + rejection + 3-window smoothing + de-duplication + pause detection. Verified end-to-end on real clips (pipeline test, not an accuracy measurement). |
| Sentence building | Rule-based, never adds a sign, flags uncertainty. No language model is used (nothing here would make one safe; see docs). |
| Speech/Text → sign | 9 greetings, replayed from real recordings as landmark animation (one recording per sign). Everything else reported "unsupported". |
| Personalisation | Per-account prototype matching (taught signs, learning from corrections). Its isolation from other users is tested; its effect on accuracy is **not measured**. |
| Hindi / Marathi | Fixed greeting phrases only. |
| Not done | Sentence-level ISL, facial-expression modelling, 3D avatar, lighting/camera-angle evaluation, fluent-user validation, cloud deployment. |

## Run on Windows

Requires Python 3.10–3.13 and Node.js 18+.

```bat
scripts\setup.bat      :: once: venv, dependencies, builds the UI
scripts\run.bat        :: then open http://localhost:8000
```

First camera start downloads Google's MediaPipe model (~15 MB) from the internet. Use Chrome or Edge (speech-to-text needs them). The camera works on `localhost` without https.

Development with hot reload: `scripts\dev.bat` (UI on :5173). Tests: `scripts\test.bat`. Re-train the 9-greeting models: `scripts\train.bat` (about 7 min, CPU).

Linux/macOS: `sh scripts/setup.sh`. Docker + PostgreSQL: copy `.env.example` to `.env`, set `POSTGRES_PASSWORD`, `docker compose up --build` (not tested in the build environment).

Database: SQLite by default (zero setup, `data/signova.db`); PostgreSQL/MySQL via `SIGNOVA_DATABASE_URL`. Migrations run automatically at start (Alembic).
API docs: http://localhost:8000/docs

## Layout

`frontend/` React+TS+Tailwind · `backend/app/` FastAPI (api, core, models, schemas, services, database) · `ai/` datasets, preprocessing, architectures, training, evaluation, saved models · `research/` literature, datasets, innovation, model comparison · `docs/` · `tests/` · `database/schema.sql`

## Tests actually run (23 Dec 2026, build environment)

- Python: 20 tests pass on SQLite **and** on PostgreSQL 16 (`python -m pytest tests`).
- Frontend: 15 tests pass (`npm test`), production build and TypeScript check pass.
- **Not tested:** the real webcam + MediaPipe path in a browser (no browser could run in the build environment), Docker build, Windows scripts, speech APIs, MySQL. Expect to fix small issues on first run; please report them.

Licences: see [NOTICE.md](NOTICE.md).
