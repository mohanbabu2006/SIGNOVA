# Architecture

```
 Browser (React)                                   Server (FastAPI)
 ┌──────────────────────────────┐   landmarks    ┌───────────────────────────────────────┐
 │ camera → MediaPipe Holistic  │ ── WebSocket ─▶│ resample to 25 fps window buffer       │
 │ (video stays here)           │  JSON, ~4 KB/  │ raised-hand gate → ONNX model (CPU)    │
 │ overlay, UI, TTS, STT        │  frame         │ rejection → 3-window smoothing → dedupe│
 └──────────────────────────────┘ ◀── events ────│ pause detection                        │
        │ REST                                     └───────────────┬───────────────────────┘
        ▼                                     rules translator · text→sign library · auth · history
   /api/*  ─────────────────────────────────────▶ SQLAlchemy → SQLite | PostgreSQL | MySQL (Alembic)
 Training (offline): ai/training/train.py → ai/saved_models/greetings9/{model.onnx,model.pt,evaluation.json}
```
- **Separation of training and inference:** the server only loads ONNX files (`onnxruntime`); PyTorch is needed only to retrain (`requirements-dev.txt`).
- **Two engines** share one interface (`backend/app/services/recognizer.py`): `include262` (landmark features from the third-party pipeline; score = cosine similarity to class centroids, 0.418) and `greetings9` (score = softmax probability, 0.70).
- **Adding signs later:** per account via prototypes (Teach a new sign); globally by training a new model file and registering it in `get_engine`.
- **Why no language model:** the sentence layer has nothing it could legitimately add; an LLM would invent grammar for signs it never saw. The translator is rules only and marks anything uncertain. A model could be added later behind the same function, constrained to the recognised tokens.
- **Why landmarks, not video, to the server:** privacy and bandwidth; also what both models were trained on.

## API (full interactive docs at /docs)
Auth: POST `/api/auth/register|login|logout`, GET `/api/auth/me`, PUT `/api/auth/preferences`, DELETE `/api/auth/me` · Recognition: GET `/api/recognition/config`, POST `/api/recognition/predict` (clip), WS `/ws/recognize` (stream, teach, correct) · Translation: POST `/api/translate/sign-to-text`, `/api/translate/text-to-sign` (text-to-speech and speech-to-text run in the browser, not the API) · History: GET/POST `/api/history`, DELETE `/api/history[/id]` · Personalisation: POST `/api/feedback`, GET/DELETE `/api/adaptation` · Models: GET `/api/models`, `/api/models/{key}/evaluation`, `/api/signs`, `/api/health`.

## Database
See `database/schema.sql`. 8 tables as specified + alembic_version. `sign_vocabulary` and `model_versions` are seeded from the real model files; there are no sample users or records.
