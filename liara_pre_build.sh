#!/bin/sh

echo "=== INSTALLING DEV DEPENDENCIES ==="

npm ci --include=dev --no-audit --no-fund

echo "=== CHECK TYPESCRIPT ==="
if [ -f frontend/node_modules/typescript/bin/tsc ]; then
  echo "TypeScript EXISTS"
  frontend/node_modules/typescript/bin/tsc --version
else
  echo "TypeScript NOT FOUND"
fi

echo "=== CHECK VITE ==="
if [ -f frontend/node_modules/vite/bin/vite.js ]; then
  echo "Vite EXISTS"
else
  echo "Vite NOT FOUND"
fi

chmod +x node_modules/.bin/* 2>/dev/null || true
chmod +x frontend/node_modules/.bin/* 2>/dev/null || true

exit 0