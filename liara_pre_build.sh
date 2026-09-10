#!/bin/sh

set -e

echo "=== FATESILVER V34 PRE-BUILD ==="

echo "=== NODE / NPM ==="
node -v
npm -v

echo "=== CLEAN NODE_MODULES ==="
rm -rf /app/node_modules

echo "=== INSTALL BACKEND DEPENDENCIES ==="
npm install --workspace backend --include=prod --ignore-scripts

echo "=== VERIFY EXPRESS ==="
node -e "console.log(require.resolve('express'))"

echo "=== VERIFY BACKEND ==="
cd /app/backend
node -e "console.log(require.resolve('express'))"

echo "=== V34 PRE-BUILD OK ==="
