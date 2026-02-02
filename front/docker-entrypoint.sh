#!/bin/sh
set -e

echo "Waiting for backend..."
until wget -q --spider http://back:8000/api/docs-json; do
  sleep 2
done

# echo "Generating API types..."
# pnpm api:generate

echo "Starting frontend..."
exec "$@"
