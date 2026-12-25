#!/usr/bin/env bash
# Folha de conferência: bash scripts/molhado_grade.sh <pasta> <Id> <colunas> <quadro>...   (env ESCALA)
P="$1"; I="$2"; C="$3"; shift 3; rm -rf "$P"; mkdir -p "$P"; REMOTION_GL=angle ESCALA="${ESCALA:-0.4}" node scripts/molhado_quadros.mjs "$P" $(for q in "$@"; do echo "$I@$q"; done) && ffmpeg -v error -y -pattern_type glob -i "$P/$I-*.png" -vf "tile=${C}x$(( ($#+C-1)/C )):padding=6" -frames:v 1 "$P/folha.png"
