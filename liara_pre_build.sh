#!/bin/sh

echo "=== FATESILVER PRE-BUILD ==="
echo "Node: $(node -v)"
echo "NPM: $(npm -v)"

echo "=== NPM CONFIG ==="
npm config list

echo "=== NPMRC FILES ==="
echo "--- /app/.npmrc ---"
cat /app/.npmrc 2>/dev/null || true

echo "--- /root/.npmrc ---"
cat /root/.npmrc 2>/dev/null || true

echo "=== PACKAGE CHECK ==="
echo "--- frontend/package.json ---"
cat frontend/package.json

echo "=== NODE_MODULES ==="
ls -la node_modules 2>/dev/null | head -40 || true
ls -la frontend/node_modules 2>/dev/null | head -40 || true

echo "=== BIN CHECK ==="
ls -la node_modules/.bin 2>/dev/null | head -40 || true
ls -la frontend/node_modules/.bin 2>/dev/null | head -40 || true

echo "=== PRE-BUILD DONE ==="
exit 0
