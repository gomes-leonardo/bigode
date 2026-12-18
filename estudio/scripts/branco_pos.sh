#!/bin/bash
# Pós-render do Short "cabelo branco (arrancar)": variante TikTok (só quadros 0–167 e 1380–1469 renderizados), montagem num
# reencode (H.264 crf 18, yuv420p, 60 fps, 1080×1920, áudio copiado do stem do YouTube).
# uso: bash scripts/branco_pos.sh <stem_youtube.mp4> <tmp> [--so-montagem]  (as duas janelas do Remotion saem yuvj420p: faixa full→limitada na montagem)
set -e
YT=$1; T=$2; E=entregas/cabelo-branco; BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
R="npx remotion render src/entrada-branco.tsx Branco --gl=angle --codec=h264 --crf=16 --pixel-format=yuv420p --muted --browser-executable=$BR --props={\"variant\":\"tiktok\"}"
[ "$3" = "--so-montagem" ] || { $R $T/tt-a.mp4 --frames=0-167 2>&1 | tail -1; $R $T/tt-b.mp4 --frames=1380-1469 2>&1 | tail -1; }
ffmpeg -v error -y -i $T/tt-a.mp4 -i $YT -i $T/tt-b.mp4 -filter_complex "[1:v]trim=start_frame=168:end_frame=1380,setpts=PTS-STARTPTS[m];[0:v]scale=in_range=full:out_range=limited,format=yuv420p,setpts=PTS-STARTPTS[a];[2:v]scale=in_range=full:out_range=limited,format=yuv420p,setpts=PTS-STARTPTS[b];[a][m][b]concat=n=3:v=1:a=0,fps=60[v]" -map "[v]" -map 1:a -c:v libx264 -crf 18 -pix_fmt yuv420p -r 60 -c:a copy -movflags +faststart $E/cabelo-branco-tiktok-stem.mp4
echo "montagem TikTok ok"
