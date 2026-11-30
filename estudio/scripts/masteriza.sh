#!/usr/bin/env bash
# Mix final (estudio/CLAUDE.md, Regras de produção v2, regra 10): loudnorm em 2 passadas no áudio inteiro até -14 LUFS
# integrado e pico real <= -1,5 dBTP, remontando o mp4 com o vídeo copiado (sem re-render).
# uso: scripts/masteriza.sh <entrada.mp4> <saida.mp4>
set -euo pipefail
IN="$1"; OUT="$2"
M=$(ffmpeg -nostats -hide_banner -i "$IN" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$M" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$IN" -map 0:v -map 0:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true" \
  -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "masterizado: $OUT (medido antes: I $(v input_i) LUFS, TP $(v input_tp) dBTP)"
