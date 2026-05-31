# CarAdvisor — one-command startup (Windows PowerShell)
# Requires: Docker Desktop

$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  Write-Error "Docker is not installed. Install Docker Desktop from https://docs.docker.com/get-docker/"
}

try {
  docker info 2>$null | Out-Null
} catch {
  Write-Error "Docker daemon is not running. Start Docker Desktop and try again."
}

if (-not (Test-Path ".env")) {
  Write-Host "Creating .env from .env.example..."
  Copy-Item ".env.example" ".env"
  Write-Host "Add your OPENAI_API_KEY to .env for AI features (optional)."
}

Write-Host "Starting CarAdvisor (app + PostgreSQL)..."
Write-Host "Open http://localhost:3000 when ready."
docker compose up --build
