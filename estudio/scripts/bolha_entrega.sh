#!/bin/bash
# Stills de entrega do Short "bolha": quadros 0/1529 (YouTube), 0/60/1529 (TikTok), capas, stills 3D e storyboard.
# uso: bash scripts/bolha_entrega.sh <tmp>
set -e
T=$1; E=entregas/bolha; mkdir -p $T/s $T/q $T/tt $T/c $E/stills-3d
MEIO="66 227 405 566 721 901 1083 1264 1449"
export REMOTION_SEM_TRILHA=1
npx tsx scripts/bolha_stills.mts $T/s Bolha 0 1529 $MEIO 2>&1 | grep -E "ERRO" || true
npx tsx scripts/bolha_stills.mts $T/tt Bolha 0 60 1529 --tiktok 2>&1 | grep -E "ERRO" || true
npx tsx scripts/bolha_stills.mts $T/q BolhaQuadro 227 405 721 901 1264 2>&1 | grep -E "ERRO" || true
for i in 1 2 3; do npx tsx scripts/bolha_stills.mts $T/c BolhaCapa$i 0 2>&1 | grep -E "ERRO" || true; done
cp $T/s/Bolha-0000.png $E/frame-0000.png; cp $T/s/Bolha-1529.png $E/frame-1529.png
for q in 0000 0060 1529; do cp $T/tt/tt-Bolha-$q.png $E/tiktok-frame-$q.png; done
python3 - "$T" "$E" <<'PY'
import sys; from PIL import Image, ImageDraw, ImageFont
T, E = sys.argv[1:3]
for i in (1, 2, 3): Image.open(f"{T}/c/BolhaCapa{i}-0000.png").convert("RGB").save(f"{E}/bolha-capa-{i}.jpg", quality=92)
nomes = {227: "S02", 405: "S03", 721: "S05", 901: "S06", 1264: "S08"}
for q, n in nomes.items(): Image.open(f"{T}/q/BolhaQuadro-{q:04d}.png").save(f"{E}/stills-3d/{n}-q{q:04d}.png")
MEIO = [66, 227, 405, 566, 721, 901, 1083, 1264, 1449]
W, H = 360, 640; im = Image.new("RGB", (W * 5, (H + 44) * 2), "#0E1630"); d = ImageDraw.Draw(im)
try: fnt = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
except Exception: fnt = ImageFont.load_default()
for k, q in enumerate(MEIO):
    a = Image.open(f"{T}/s/Bolha-{q:04d}.png").convert("RGB").resize((W, H)); x, y = (k % 5) * W, (k // 5) * (H + 44)
    im.paste(a, (x, y + 44)); d.text((x + 10, y + 10), f"S{k + 1:02d} · quadro {q} · {q / 60:.2f} s", fill="#FFD45C", font=fnt)
im.save(f"{E}/storyboard.png")
PY
echo "entrega de stills ok"
