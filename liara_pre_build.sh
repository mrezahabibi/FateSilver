#!/bin/sh

set -e

echo "=== FATESILVER V35 PRE-BUILD ==="

echo "=== NODE / NPM ==="
node -v
npm -v

echo "=== CLEAN ROOT NODE_MODULES ==="
rm -rf /app/node_modules

echo "=== CLEAN BACKEND NODE_MODULES ==="
rm -rf /app/backend/node_modules

echo "=== INSTALL BACKEND FROM ITS OWN PACKAGE ==="
cd /app/backend
npm ci --omit=dev --ignore-scripts

echo "=== VERIFY EXPRESS ==="
node -e "console.log(require.resolve('express'))"

echo "=== V35 PRE-BUILD OK ==="
