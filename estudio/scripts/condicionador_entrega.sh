#!/usr/bin/env bash
# Monta as entregas do Short condicionador-raiz a partir dos renders intermediários (crf 6, bt709); crf 19 (env CRF; 18 passa de 60 MB) e o stem de áudio.
# uso: bash scripts/condicionador_entrega.sh <pasta-de-trabalho>   (com yt.mp4, tt-a.mp4 [0-151], tt-b.mp4 [1530-1619] e os wavs)
set -euo pipefail
T="$1"; E=entregas/condicionador-raiz; N=condicionador-raiz
mkdir -p "$E"
CV=(-c:v libx264 -preset slow -crf "${CRF:-19}" -pix_fmt yuv420p -r 60 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart)
ffmpeg -v error -y -i "$T/stem.wav" -c:a aac -b:a 256k -ar 48000 "$T/stem.m4a"
ffmpeg -v error -y -i "$T/yt.mp4" -i "$T/stem.m4a" -map 0:v:0 -map 1:a:0 "${CV[@]}" -c:a copy "$E/$N-stem.mp4" & A=$!
ffmpeg -v error -y -i "$T/tt-a.mp4" -i "$T/yt.mp4" -i "$T/tt-b.mp4" -i "$T/stem.m4a" -filter_complex \
  "[0:v]setpts=PTS-STARTPTS[a];[1:v]trim=start_frame=152:end_frame=1530,setpts=PTS-STARTPTS[b];[2:v]setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0,fps=60[v]" \
  -map "[v]" -map 3:a:0 "${CV[@]}" -c:a copy "$E/$N-tiktok-stem.mp4" & B=$!
wait $A; wait $B
cp "$T/$N-musica.wav" "$T/$N-sfx.wav" "$T/niveis.txt" "$T/sfx-usados.txt" "$E/"
ls -la "$E"
