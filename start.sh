#!/bin/sh
set -e

# Move into the Vite frontend package
cd "$(dirname "$0")/app/syncflow"

# Install deps and build
npm ci
npm run build

# Serve the built app; Railway provides $PORT
npm run preview -- --host 0.0.0.0 --port "${PORT:-3000}"
