#!/bin/bash
# Montagem das entregas do Short do frango cru depois do render único (sem re-render do YouTube).
# uso: bash scripts/frango_entrega.sh   (precisa de out/frango/stem-mudo.mp4)
set -euo pipefail
cd "$(dirname "$0")/.."
E=entregas/frango-cru; O=out/frango
mkdir -p $E/stills-3d $O/aud $O/q
# 1) áudio (música + SFX gravados, 48 kHz, 1.272.000 amostras) e mux no stem
python3 scripts/frango_audio.py $O/aud
cp $O/aud/frango-cru-musica.wav $O/aud/frango-cru-sfx.wav $O/aud/niveis.txt $O/aud/sfx-usados.txt $E/
ffmpeg -v error -y -i $O/stem-mudo.mp4 -i $O/aud/stem.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart $E/frango-cru-stem.mp4
# 2) TikTok: só 0-187 e 1500-1589 da variante, emendados com 188-1499 do stem numa recodificação
CONC=4 node scripts/frango_render.mjs FrangoTikTok $O/tt-a.mov 0 187 prores
CONC=4 node scripts/frango_render.mjs FrangoTikTok $O/tt-b.mov 1500 1589 prores
ffmpeg -v error -y -i $O/tt-a.mov -i $E/frango-cru-stem.mp4 -i $O/tt-b.mov -filter_complex \
 "[0:v]format=yuv420p,setsar=1[a];[1:v]trim=start_frame=188:end_frame=1500,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[m];[2:v]format=yuv420p,setsar=1[b];[a][m][b]concat=n=3:v=1:a=0,fps=60[v]" \
 -map "[v]" -map 1:a:0 -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -r 60 -c:a copy -movflags +faststart $E/frango-cru-tiktok-stem.mp4
# 3) quadros exatos, capas e stills 3D (stills não são render)
node scripts/frango_quadros.mjs $O/q Frango@0 Frango@1589 Frango@640 Frango@880 FrangoTikTok@0 FrangoTikTok@60 FrangoTikTok@1589 \
 FrangoCena@94 FrangoCena@266 FrangoCena@424 FrangoCena@601 FrangoCena@799 FrangoCena@1000 FrangoCena@1171 FrangoCena@1495
cp $O/q/Frango-0000.png $E/frame-0000.png; cp $O/q/Frango-1589.png $E/frame-1589.png
cp $O/q/FrangoTikTok-0000.png $E/tiktok-frame-0000.png; cp $O/q/FrangoTikTok-0060.png $E/tiktok-frame-0060.png; cp $O/q/FrangoTikTok-1589.png $E/tiktok-frame-1589.png
ffmpeg -v error -y -i $O/q/Frango-0000.png -q:v 2 $E/frango-cru-capa-1.jpg
ffmpeg -v error -y -i $O/q/Frango-0640.png -q:v 2 $E/frango-cru-capa-2.jpg
ffmpeg -v error -y -i $O/q/Frango-0880.png -q:v 2 $E/frango-cru-capa-3.jpg
i=0; for p in S01:0094 S02:0266 S03:0424 S04:0601 S05:0799 S06:1000 S07:1171 S09:1495; do
  cp $O/q/FrangoCena-${p#*:}.png $E/stills-3d/${p%%:*}-quadro-${p#*:}.png; done
python3 scripts/frango_folhas.py $E/frango-cru-stem.mp4 $E/storyboard.png
# 4) QA no arquivo entregue
python3 scripts/frango_qa.py $E/frango-cru-stem.mp4 $E/frango-cru-tiktok-stem.mp4 $E
