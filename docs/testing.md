# Testing
`scripts\test.bat` or: `python -m pytest tests -q` and `cd frontend && npm test`.
PostgreSQL: set `SIGNOVA_DATABASE_URL=postgresql+psycopg://…` before pytest (tests use a temp SQLite file otherwise).
Covered: dataset loading/validation/signer-split leakage, normalisation invariance, features, augmentation, metrics + WER, evaluation-report consistency, model prediction on real clips, REST + WebSocket streaming, auth (incl. logout revocation, validation), history consent and privacy between users, adaptation consent and per-user isolation, translator rules, text-to-sign supported/partial/unsupported, API client and landmark conversion, render of all pages.
Not covered (manual): real webcam/MediaPipe in a browser, speech APIs, Docker, Windows scripts.
