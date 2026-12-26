#!/usr/bin/env bash
# Tudo que vem depois dos renders: montagem, quadros, capas, storyboard, textos e QA.
# uso: bash scripts/tsunami_final.sh <pasta-de-trabalho>  (yt.mp4, tt-a.mp4, tt-b.mp4, wavs e capas/ com os PNG das capas)
set -euo pipefail
T="$1"; E=entregas/tsunami-alternativas; N=tsunami-alternativas
bash scripts/tsunami_entrega.sh "$T"
mkdir -p "$E/stills-3d"
q() { ffmpeg -v error -y -i "$1" -vf "select=eq(n\\,$2)" -frames:v 1 "$3"; }
q "$E/$N-stem.mp4" 0 "$E/frame-0000.png" & q "$E/$N-stem.mp4" 3989 "$E/frame-3989.png" & q "$E/$N-tiktok-stem.mp4" 0 "$E/tiktok-frame-0000.png" & wait
q "$E/$N-tiktok-stem.mp4" 60 "$E/tiktok-frame-0060.png" & q "$E/$N-tiktok-stem.mp4" 3989 "$E/tiktok-frame-3989.png" & wait
C=(0 193 362 542 652 778 886 1017 1124 1313 1470 1585 1694 1792 1901 2097 2197 2353 2474 2573 2698 2800 2916 3045 3152 3328 3525 3667 3772 3880 3990); NM=(S01 S02 S03 S05 S06 S07 S08 S09 S10 S11 S12 S13 S14 S15 S16 S17 S18 S19 S20 S20B S21 S22 S23 S24 S25 S26 S27 S28 S29 S30); P=()
for i in $(seq 0 29); do case " S01 S02 S03 S06 S08 S10 S11 S13 S14 S16 S18 S19 S20 S22 S25 S26 S28 S29 S30 " in *" ${NM[i]} "*) ;; *) continue;; esac; m=$(( (C[i] + C[i+1] - 1) / 2 )); q "$T/yt.mp4" "$m" "$E/stills-3d/${NM[i]}-quadro-$(printf %04d "$m").png" & P+=($!); if [ ${#P[@]} -ge 4 ]; then wait; P=(); fi; done; wait
ffmpeg -v error -y -i "$T/capas/TsunamiAlternativasCapa-0000.png" -q:v 2 "$E/$N-capa-1.jpg"
ffmpeg -v error -y -i "$T/capas/TsunamiAlternativasCapa-2230.png" -q:v 2 "$E/$N-capa-2.jpg"
ffmpeg -v error -y -i "$T/capas/TsunamiAlternativasCapa-4660.png" -q:v 2 "$E/$N-capa-3.jpg"
python3 scripts/tsunami_folhas.py "$E/$N-stem.mp4" "$E/storyboard.png"
python3 scripts/tsunami_qa.py "$E/$N-stem.mp4" "$E/$N-tiktok-stem.mp4" "$E"
python3 scripts/tsunami_textos_entrega.py "$E" > /dev/null
{ echo "== NA TIMELINE DO CÓDIGO =="; cat "$E/eventos-codigo.txt"; echo "== MEDIDO NO STEM ENTREGUE =="; cat "$E/eventos-por-janela.txt"; } > "$T/ev.txt"; mv "$T/ev.txt" "$E/eventos-por-janela.txt"; rm "$E/eventos-codigo.txt"
