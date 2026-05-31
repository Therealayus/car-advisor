#!/bin/sh
set -e

echo "Waiting for database..."
until pnpm exec prisma db push --accept-data-loss --skip-generate 2>/dev/null; do
  echo "Database not ready yet, retrying in 2s..."
  sleep 2
done

echo "Database schema is up to date."
pnpm exec tsx prisma/seed.ts

echo "Starting CarAdvisor on port ${PORT:-3000}..."
exec "$@"
