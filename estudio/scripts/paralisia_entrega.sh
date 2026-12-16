#!/bin/bash
# Stills de entrega do Short "paralisia do sono": quadros 0/1559 (YouTube), 0/60/1559 (TikTok), capas, stills 3D e storyboard.
# uso: bash scripts/paralisia_entrega.sh <tmp>
set -e
T=$1; E=entregas/paralisia-sono; mkdir -p $T/s $T/q $T/tt $T/c $E/stills-3d
MEIO="66 250 370 470 600 760 900 1120 1270 1400 1500"
export REMOTION_SEM_TRILHA=1
npx tsx scripts/paralisia_stills.mts $T/s Paralisia 0 1559 $MEIO 2>&1 | grep -E "ERRO" || true
npx tsx scripts/paralisia_stills.mts $T/tt Paralisia 0 60 1559 --tiktok 2>&1 | grep -E "ERRO" || true
npx tsx scripts/paralisia_stills.mts $T/q ParalisiaQuadro 250 470 600 760 900 1120 2>&1 | grep -E "ERRO" || true
for i in 1 2 3; do npx tsx scripts/paralisia_stills.mts $T/c ParalisiaCapa$i 0 2>&1 | grep -E "ERRO" || true; done
cp $T/s/Paralisia-0000.png $E/frame-0000.png; cp $T/s/Paralisia-1559.png $E/frame-1559.png
for q in 0000 0060 1559; do cp $T/tt/tt-Paralisia-$q.png $E/tiktok-frame-$q.png; done
python3 - "$T" "$E" <<'PY'
import sys; from PIL import Image, ImageDraw, ImageFont
T, E = sys.argv[1:3]
for i in (1, 2, 3): Image.open(f"{T}/c/ParalisiaCapa{i}-0000.png").convert("RGB").save(f"{E}/capa-{i}.jpg", quality=92)
nomes = {250: "S02", 470: "S04", 600: "S05", 760: "S06", 900: "S07", 1120: "S08"}
for q, n in nomes.items(): Image.open(f"{T}/q/ParalisiaQuadro-{q:04d}.png").save(f"{E}/stills-3d/{n}-q{q:04d}.png")
MEIO = [66, 250, 370, 470, 600, 760, 900, 1120, 1270, 1400, 1500]
W, H = 360, 640; im = Image.new("RGB", (W * 6, (H + 44) * 2), "#0E1630"); d = ImageDraw.Draw(im)
try: fnt = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
except Exception: fnt = ImageFont.load_default()
for k, q in enumerate(MEIO):
    a = Image.open(f"{T}/s/Paralisia-{q:04d}.png").convert("RGB").resize((W, H)); x, y = (k % 6) * W, (k // 6) * (H + 44)
    im.paste(a, (x, y + 44)); d.text((x + 10, y + 10), f"S{k + 1:02d} · quadro {q} · {q / 60:.2f} s", fill="#FFD45C", font=fnt)
im.save(f"{E}/storyboard.png")
PY
echo "entrega de stills ok"
