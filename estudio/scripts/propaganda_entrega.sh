#!/bin/sh
# Monta a entrega do anúncio da fábrica a partir do render único (vídeo mudo) e do áudio (música + SFX).
# uso: sh scripts/propaganda_entrega.sh <video-mudo.mp4> <pasta-de-trabalho>
set -e
cd "$(dirname "$0")/.."
V="$1"; T="$2"; E=entregas/propaganda-fabrica-ia
mkdir -p "$E/stills-3d" "$T/aud"
python3 scripts/propaganda_audio.py "$T/aud"
cp "$T/aud/propaganda-fabrica-ia-musica.wav" "$T/aud/propaganda-fabrica-ia-sfx.wav" "$T/aud/niveis.txt" "$T/aud/sfx-usados.txt" "$E/"
# mux: vídeo de faixa cheia (yuvj420p do renderer) convertido para yuv420p faixa limitada + stem AAC 48 kHz
ffmpeg -v error -y -i "$V" -i "$T/aud/stem.wav" -map 0:v:0 -map 1:a:0 -vf "scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset slow -crf 17 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$E/propaganda-fabrica-ia-stem.mp4"
python3 scripts/propaganda_qa.py "$E/propaganda-fabrica-ia-stem.mp4" - "$T"
cp "$T/cortes.txt" "$T/eventos-por-janela.txt" "$E/"
python3 scripts/propaganda_folhas.py "$E/propaganda-fabrica-ia-stem.mp4" "$E/storyboard.png"
npx esbuild scripts/propaganda_transicoes.ts --bundle --platform=node --format=esm --outfile="$T/tr.mjs" --log-level=error --loader:.json=json
node "$T/tr.mjs" "$E/transicoes.txt" > /dev/null
