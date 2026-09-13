#!/bin/sh
set -e

echo "=== FATESILVER V37 PRE-BUILD ==="
echo "=== NODE / NPM ==="
node -v
npm -v

echo "=== FORCE CLEAN & INSTALL ==="
rm -rf node_modules backend/node_modules frontend/node_modules
rm -f package-lock.json

echo "=== RUNNING npm install ==="
npm install --prefer-offline --no-audit --no-fund

echo "=== CHECK EXPRESS ==="
if [ -f node_modules/express/package.json ]; then
  echo "ROOT EXPRESS: FOUND"
else
  echo "ROOT EXPRESS: MISSING"
fi

if [ -f backend/node_modules/express/package.json ] || [ -f node_modules/express/package.json ]; then
  echo "EXPRESS AVAILABLE"
else
  echo "EXPRESS STILL MISSING"
  ls -la node_modules | head -20
  exit 1
fi

echo "=== V37 PRE-BUILD DONE ==="
