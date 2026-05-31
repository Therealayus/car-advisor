#!/usr/bin/env sh
# CarAdvisor — one-command startup (macOS / Linux)
# Requires: Docker Desktop or Docker Engine + Docker Compose v2

set -e

cd "$(dirname "$0")/.."

if ! command -v docker >/dev/null 2>&1; then
  echo "Error: Docker is not installed. Install from https://docs.docker.com/get-docker/"
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo "Error: Docker daemon is not running. Start Docker Desktop and try again."
  exit 1
fi

if [ ! -f .env ]; then
  echo "Creating .env from .env.example..."
  cp .env.example .env
  echo "Add your OPENAI_API_KEY to .env for AI features (optional)."
fi

echo "Starting CarAdvisor (app + PostgreSQL)..."
echo "Open http://localhost:3000 when ready."
docker compose up --build
