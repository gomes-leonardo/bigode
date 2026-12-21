#!/bin/sh
# compila e roda as medidas da linha do tempo (sem render)
cd "$(dirname "$0")/.." && npx esbuild scripts/propaganda_medir.ts --bundle --platform=node --format=esm --outfile=/tmp/propaganda_medir.mjs --log-level=error --loader:.json=json && node /tmp/propaganda_medir.mjs "$@"
