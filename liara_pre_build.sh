#!/bin/sh

echo "=== FATESILVER PRE-BUILD ==="
echo "Node: $(node -v)"
echo "NPM: $(npm -v)"

echo "=== NPM CONFIG ==="
npm config get production
npm config get omit
npm config get workspaces

echo "=== RUN NPM CI ==="
npm ci --include=dev

echo "=== AFTER NPM CI ==="
npm ls typescript --all || true

echo "ROOT TSC:"
ls -la node_modules/.bin/tsc 2>/dev/null || true

echo "FRONTEND TSC:"
ls -la frontend/node_modules/.bin/tsc 2>/dev/null || true

exit 0
