FROM node:22-slim AS web
WORKDIR /w
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY ai ai
COPY backend backend
COPY --from=web /w/dist frontend/dist
RUN useradd -m signova && mkdir data && chown signova data
USER signova
EXPOSE 8000
CMD ["sh", "-c", "python -m uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port ${PORT:-8000}"]0", "--port", "8000"]
