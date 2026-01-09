#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT=/opt/legalcraft
BACKEND_DIR=$PROJECT_ROOT/Backend
VENV_DIR=$BACKEND_DIR/.venv
SERVICE_NAME=legalcraft-api

set -euo pipefail

echo "[deploy] Creating venv if missing"
python3 -m venv "$VENV_DIR"
source "$VENV_DIR/bin/activate"

echo "[deploy] Installing requirements"
pip install --upgrade pip
pip install -r "$BACKEND_DIR/requirements.txt"

echo "[deploy] Running migrations"
cd "$BACKEND_DIR"
alembic upgrade head

echo "[deploy] Restarting service $SERVICE_NAME"
sudo systemctl restart "$SERVICE_NAME"
sudo systemctl status "$SERVICE_NAME" --no-pager

echo "[deploy] Done"
