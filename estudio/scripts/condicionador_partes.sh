#!/usr/bin/env bash
# Um render dividido em 4 processos (cada um com o seu navegador, para usar os 4 núcleos) e emendado sem recodificar.
# uso: bash scripts/condicionador_partes.sh <Id> <saida.mp4>   (env: CRF ESCALA PASSO CONC)
set -euo pipefail
mkdir -p "$(dirname "$2")"; ID="$1"; O="$2"; L="${O%.mp4}"; : > "$L.lista"; : > "$L.quedas"; P=()
for r in ${FAIXAS:-0:404 405:809 810:1214 1215:1619}; do a=${r%:*}; b=${r#*:}; [ "${PASSO:-1}" = 2 ] && a=$((a + a % 2))
  ( for t in 1 2 3; do node scripts/condicionador_render.mjs "$ID" "$L-$a.mp4" "$a" "$b" > "$L-$a.log" 2>&1 && exit 0; echo "parte $a: tentativa $t caiu" >> "$L.quedas"; done; exit 1 ) & P+=($!); sleep 3; echo "file '$(realpath -m "$L-$a.mp4")'" >> "$L.lista"; done
for p in "${P[@]}"; do wait "$p"; done
ffmpeg -v error -y -f concat -safe 0 -i "$L.lista" -c copy "$O"
grep -h FIM "$L"-*.log
