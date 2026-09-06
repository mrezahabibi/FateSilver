#!/bin/sh

rm -rf node_modules/bcrypt
npm install bcrypt@5.1.1 --no-save --include=optional --no-audit --no-fund

npm install @rollup/rollup-linux-x64-gnu@4.63.1 @esbuild/linux-x64@0.21.5 --no-save --include=optional --no-audit --no-fund

chmod +x node_modules/.bin/*
chmod +x frontend/node_modules/.bin/* 2>/dev/null || true