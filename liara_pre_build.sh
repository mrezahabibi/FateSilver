#!/bin/sh

echo "=== LIARA BUILD DEBUG ==="
echo "NODE_ENV=$NODE_ENV"
echo "NPM_CONFIG_PRODUCTION=$NPM_CONFIG_PRODUCTION"
echo "NPM_CONFIG_OMIT=$NPM_CONFIG_OMIT"

echo "=== ROOT BIN ==="
ls -la node_modules/.bin 2>/dev/null || true

echo "=== FRONTEND BIN ==="
ls -la frontend/node_modules/.bin 2>/dev/null || true

echo "=== TYPESCRIPT ==="
if [ -f frontend/node_modules/typescript/bin/tsc ]; then
  echo "TypeScript EXISTS"
  frontend/node_modules/typescript/bin/tsc --version || true
else
  echo "TypeScript NOT FOUND"
fi

echo "=== VITE ==="
if [ -f frontend/node_modules/vite/bin/vite.js ]; then
  echo "Vite EXISTS"
else
  echo "Vite NOT FOUND"
fi

echo "=== END DEBUG ==="

exit 0