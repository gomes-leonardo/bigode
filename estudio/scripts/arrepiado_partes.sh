#!/usr/bin/env bash
# Um render dividido em 4 processos (cada um com o seu navegador, para usar os 4 núcleos) e emendado sem recodificar.
# uso: bash scripts/arrepiado_partes.sh <Id> <saida.mp4>   (env: CRF ESCALA PASSO CONC)
set -euo pipefail
mkdir -p "$(dirname "$2")"; ID="$1"; O="$2"; L="${O%.mp4}"; : > "$L.lista"; P=()
for r in ${FAIXAS:-0:397 398:795 796:1192 1193:1589}; do a=${r%:*}; b=${r#*:}; [ "${PASSO:-1}" = 2 ] && a=$((a + a % 2))
  node scripts/arrepiado_render.mjs "$ID" "$L-$a.mp4" "$a" "$b" > "$L-$a.log" 2>&1 & P+=($!); echo "file '$(realpath -m "$L-$a.mp4")'" >> "$L.lista"; done
for p in "${P[@]}"; do wait "$p"; done
ffmpeg -v error -y -f concat -safe 0 -i "$L.lista" -c copy "$O"
grep -h FIM "$L"-*.log
