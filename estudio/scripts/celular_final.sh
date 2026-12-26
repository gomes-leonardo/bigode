#!/usr/bin/env bash
# Tudo que vem depois dos renders: montagem, quadros, capas, storyboard, textos e QA.
# uso: bash scripts/celular_final.sh <pasta-de-trabalho>  (yt.mp4, tt-a.mp4, tt-b.mp4, wavs e capas/ com os PNG das capas)
set -euo pipefail
T="$1"; E=entregas/celular-travesseiro; N=celular-travesseiro
bash scripts/celular_entrega.sh "$T"
mkdir -p "$E/stills-3d"
q() { ffmpeg -v error -y -i "$1" -vf "select=eq(n\\,$2)" -frames:v 1 "$3"; }
q "$E/$N-stem.mp4" 0 "$E/frame-0000.png" & q "$E/$N-stem.mp4" 1679 "$E/frame-1679.png" & q "$E/$N-tiktok-stem.mp4" 0 "$E/tiktok-frame-0000.png" & wait
q "$E/$N-tiktok-stem.mp4" 60 "$E/tiktok-frame-0060.png" & q "$E/$N-tiktok-stem.mp4" 1679 "$E/tiktok-frame-1679.png" & wait
C=(0 132 307 475 598 713 892 1047 1155 1290 1500 1680); NM=(S01 S01B S02 S03 S04 S05 S06 S07 S07B S08 S09); P=()
for i in 1 2 3 4 5 6 7 8 9 10 11; do m=$(( (C[i-1] + C[i] - 1) / 2 )); cp "$T/cena/CelularTravesseiroCena-$(printf %04d "$m").png" "$E/stills-3d/${NM[i-1]}-quadro-$(printf %04d "$m").png" & P+=($!); if [ ${#P[@]} -ge 4 ]; then wait; P=(); fi; done; wait
ffmpeg -v error -y -i "$T/capas/CelularTravesseiroCapa-0000.png" -q:v 2 "$E/$N-capa-1.jpg"
ffmpeg -v error -y -i "$T/capas/CelularTravesseiroCapa-1015.png" -q:v 2 "$E/$N-capa-2.jpg"
ffmpeg -v error -y -i "$T/capas/CelularTravesseiroCapa-1420.png" -q:v 2 "$E/$N-capa-3.jpg"
python3 scripts/celular_folhas.py "$E/$N-stem.mp4" "$E/storyboard.png"
python3 scripts/celular_qa.py "$E/$N-stem.mp4" "$E/$N-tiktok-stem.mp4" "$E"
python3 scripts/celular_textos_entrega.py "$E" > /dev/null
{ echo "== NA TIMELINE DO CÓDIGO =="; cat "$E/eventos-codigo.txt"; echo "== MEDIDO NO STEM ENTREGUE =="; cat "$E/eventos-por-janela.txt"; } > "$T/ev.txt"; mv "$T/ev.txt" "$E/eventos-por-janela.txt"; rm "$E/eventos-codigo.txt"
