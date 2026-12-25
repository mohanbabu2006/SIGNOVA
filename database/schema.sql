-- Reference schema (PostgreSQL syntax). The application creates this itself via Alembic
-- (backend/migrations/versions/0001_initial_schema.py); this file is for reading and review.
CREATE TABLE users (id SERIAL PRIMARY KEY, username VARCHAR(40) NOT NULL UNIQUE, password_hash VARCHAR(100) NOT NULL,
  token_version INT NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL);
CREATE TABLE user_preferences (user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, speech_language VARCHAR(10) NOT NULL,
  history_consent BOOLEAN NOT NULL, adaptation_consent BOOLEAN NOT NULL);
CREATE TABLE translation_history (id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  direction VARCHAR(20) NOT NULL, source TEXT NOT NULL, result TEXT NOT NULL, uncertain BOOLEAN NOT NULL, created_at TIMESTAMPTZ NOT NULL);
CREATE TABLE sign_categories (id SERIAL PRIMARY KEY, name VARCHAR(60) NOT NULL UNIQUE);
CREATE TABLE sign_vocabulary (id SERIAL PRIMARY KEY, label VARCHAR(60) NOT NULL UNIQUE, display_name VARCHAR(80) NOT NULL,
  category_id INT NOT NULL REFERENCES sign_categories(id), has_reference BOOLEAN NOT NULL);
CREATE TABLE model_versions (id SERIAL PRIMARY KEY, key VARCHAR(30) NOT NULL, sha256 VARCHAR(64) NOT NULL UNIQUE,
  num_classes INT NOT NULL, origin VARCHAR(200) NOT NULL, registered_at TIMESTAMPTZ NOT NULL);
CREATE TABLE recognition_feedback (id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  model_key VARCHAR(30) NOT NULL, predicted VARCHAR(80) NOT NULL, corrected VARCHAR(80) NOT NULL, confidence DOUBLE PRECISION NOT NULL, created_at TIMESTAMPTZ NOT NULL);
CREATE TABLE user_adaptation_profiles (id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label VARCHAR(80) NOT NULL, model_sha256 VARCHAR(64) NOT NULL, prototype JSON NOT NULL, n_examples INT NOT NULL, updated_at TIMESTAMPTZ NOT NULL,
  UNIQUE (user_id, label, model_sha256));
-- No table stores video, images or landmarks. sign_vocabulary / model_versions are filled from the real model files at startup; there are no sample records.
