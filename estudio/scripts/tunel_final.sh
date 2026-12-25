#!/usr/bin/env bash
# Tudo que vem depois dos renders: montagem, quadros, capas, storyboard, textos e QA.
# uso: bash scripts/tunel_final.sh <pasta-de-trabalho>  (yt.mp4, tt-a.mp4, tt-b.mp4, wavs e capas/ com os PNG das capas)
set -euo pipefail
T="$1"; E=entregas/tunel-santos-guaruja; N=tunel-santos-guaruja
bash scripts/tunel_entrega.sh "$T"
mkdir -p "$E/stills-3d"
q() { ffmpeg -v error -y -i "$1" -vf "select=eq(n\\,$2)" -frames:v 1 "$3"; }
q "$E/$N-stem.mp4" 0 "$E/frame-0000.png" & q "$E/$N-stem.mp4" 4829 "$E/frame-4829.png" & q "$E/$N-tiktok-stem.mp4" 0 "$E/tiktok-frame-0000.png" & wait
q "$E/$N-tiktok-stem.mp4" 60 "$E/tiktok-frame-0060.png" & q "$E/$N-tiktok-stem.mp4" 4829 "$E/tiktok-frame-4829.png" & wait
C=(0 199 305 421 534 664 862 958 1150 1300 1417 1547 1690 1857 2050 2254 2409 2570 2705 2870 3024 3135 3285 3401 3583 3721 3827 3944 4072 4174 4321 4484 4693 4830); NM=(S01 S02 S02B $(seq -f "S%02g" 3 32)); P=()
for i in $(seq 0 32); do case " S01 S02 S04 S05 S07 S09 S11 S13 S14 S16 S17 S20 S22 S25 S27 S29 S30 S31 S32 " in *" ${NM[i]} "*) ;; *) continue;; esac; m=$(( (C[i] + C[i+1] - 1) / 2 )); q "$T/yt.mp4" "$m" "$E/stills-3d/${NM[i]}-quadro-$(printf %04d "$m").png" & P+=($!); if [ ${#P[@]} -ge 4 ]; then wait; P=(); fi; done; wait
ffmpeg -v error -y -i "$T/capas/TunelSantosGuarujaCapa-0000.png" -q:v 2 "$E/$N-capa-1.jpg"
ffmpeg -v error -y -i "$T/capas/TunelSantosGuarujaCapa-2230.png" -q:v 2 "$E/$N-capa-2.jpg"
ffmpeg -v error -y -i "$T/capas/TunelSantosGuarujaCapa-4660.png" -q:v 2 "$E/$N-capa-3.jpg"
python3 scripts/tunel_folhas.py "$E/$N-stem.mp4" "$E/storyboard.png"
python3 scripts/tunel_qa.py "$E/$N-stem.mp4" "$E/$N-tiktok-stem.mp4" "$E"
python3 scripts/tunel_textos_entrega.py "$E" > /dev/null
{ echo "== NA TIMELINE DO CÓDIGO =="; cat "$E/eventos-codigo.txt"; echo "== MEDIDO NO STEM ENTREGUE =="; cat "$E/eventos-por-janela.txt"; } > "$T/ev.txt"; mv "$T/ev.txt" "$E/eventos-por-janela.txt"; rm "$E/eventos-codigo.txt"
