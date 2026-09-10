#!/bin/sh

echo "=== FATESILVER PRE-BUILD ==="
echo "Node: $(node -v)"
echo "NPM: $(npm -v)"

echo "=== REPAIR FRONTEND DEPENDENCIES ==="
npm install --workspace frontend --include=dev --no-audit --no-fund

echo "=== TYPESCRIPT CHECK ==="
npm ls typescript --all || true

echo "ROOT TSC:"
ls -la node_modules/.bin/tsc 2>/dev/null || true

echo "FRONTEND TSC:"
ls -la frontend/node_modules/.bin/tsc 2>/dev/null || true

echo "=== PRE-BUILD DONE ==="
exit 0
