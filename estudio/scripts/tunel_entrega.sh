#!/usr/bin/env bash
# Monta as entregas do Short tunel-santos-guaruja a partir dos renders intermediários (crf 6, bt709); crf 18 (env CRF) e o stem de áudio.
# uso: bash scripts/tunel_entrega.sh <pasta-de-trabalho>   (com yt.mp4, tt-a.mp4 [0-198], tt-b.mp4 [4740-4829] e os wavs)
set -euo pipefail
T="$1"; E=entregas/tunel-santos-guaruja; N=tunel-santos-guaruja
mkdir -p "$E"
# zones: mais bits nas duas pontas, para a compressão não abrir diferença na emenda do loop (quadro 4829 -> 0)
CV=(-c:v libx264 -preset slow -crf "${CRF:-18}" -x264-params "zones=0,29,b=4/4770,4829,b=4" -pix_fmt yuv420p -r 60 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart)
ffmpeg -v error -y -i "$T/stem.wav" -c:a aac -b:a 256k -ar 48000 "$T/stem.m4a"
ffmpeg -v error -y -i "$T/yt.mp4" -i "$T/stem.m4a" -map 0:v:0 -map 1:a:0 "${CV[@]}" -c:a copy "$E/$N-stem.mp4" & A=$!
ffmpeg -v error -y -i "$T/tt-a.mp4" -i "$T/yt.mp4" -i "$T/tt-b.mp4" -i "$T/stem.m4a" -filter_complex \
  "[0:v]setpts=PTS-STARTPTS[a];[1:v]trim=start_frame=199:end_frame=4740,setpts=PTS-STARTPTS[b];[2:v]setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0,fps=60[v]" \
  -map "[v]" -map 3:a:0 "${CV[@]}" -c:a copy "$E/$N-tiktok-stem.mp4" & B=$!
wait $A; wait $B
cp "$T/$N-musica.wav" "$T/$N-sfx.wav" "$T/niveis.txt" "$T/sfx-usados.txt" "$E/"
ls -la "$E"
