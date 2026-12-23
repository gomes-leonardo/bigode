#!/usr/bin/env bash
# Monta as entregas do Short arrepiado a partir dos renders intermediários (crf 6, bt709); crf 18 (env CRF) e o stem de áudio.
# remendo.mp4 = quadros 965-1095 refeitos (sombra do nervo) e emendados aqui
# uso: bash scripts/arrepiado_entrega.sh <pasta-de-trabalho>   (com yt.mp4, tt-a.mp4 [0-176], tt-b.mp4 [1500-1589] e os wavs)
set -euo pipefail
T="$1"; E=entregas/arrepiado; N=arrepiado
mkdir -p "$E"
CV=(-c:v libx264 -preset slow -crf "${CRF:-18}" -pix_fmt yuv420p -r 60 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart)
ffmpeg -v error -y -i "$T/stem.wav" -c:a aac -b:a 256k -ar 48000 "$T/stem.m4a"
ffmpeg -v error -y -i "$T/yt.mp4" -i "$T/stem.m4a" -i "$T/remendo.mp4" -filter_complex \
  "[0:v]split[p][q];[p]trim=end_frame=965,setpts=PTS-STARTPTS[a];[2:v]setpts=PTS-STARTPTS[b];[q]trim=start_frame=1096,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0,fps=60[v]" \
  -map "[v]" -map 1:a:0 "${CV[@]}" -c:a copy "$E/$N-stem.mp4" &
ffmpeg -v error -y -i "$T/tt-a.mp4" -i "$T/yt.mp4" -i "$T/tt-b.mp4" -i "$T/stem.m4a" -i "$T/remendo.mp4" -filter_complex \
  "[0:v]setpts=PTS-STARTPTS[a];[1:v]split[p][q];[p]trim=start_frame=177:end_frame=965,setpts=PTS-STARTPTS[b];[4:v]setpts=PTS-STARTPTS[r];[q]trim=start_frame=1096:end_frame=1500,setpts=PTS-STARTPTS[d];[2:v]setpts=PTS-STARTPTS[c];[a][b][r][d][c]concat=n=5:v=1:a=0,fps=60[v]" \
  -map "[v]" -map 3:a:0 "${CV[@]}" -c:a copy "$E/$N-tiktok-stem.mp4" &
wait
cp "$T/$N-musica.wav" "$T/$N-sfx.wav" "$T/niveis.txt" "$T/sfx-usados.txt" "$E/"
ls -la "$E"
