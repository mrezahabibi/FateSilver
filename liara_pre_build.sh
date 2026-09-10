#!/bin/sh

echo "=== FATESILVER PRE-BUILD ==="
echo "Node: $(node -v)"
echo "NPM: $(npm -v)"

echo "=== TYPESCRIPT CHECK ==="
npm ls typescript --all || true
echo "TS BIN:"
ls -la node_modules/.bin/tsc 2>/dev/null || true
echo "FRONTEND TS BIN:"
ls -la frontend/node_modules/.bin/tsc 2>/dev/null || true

exit 0
