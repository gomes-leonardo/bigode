#!/bin/bash
# Stills de entrega do Short "unha do pé (unha encravada)": quadros 0/1469 (YouTube), 0/60/1469 (TikTok), capas, stills 3D e storyboard.
# uso: bash scripts/unhape_entrega.sh <tmp>
set -e
T=$1; E=entregas/unha-pe; mkdir -p $T/s $T/q $T/tt $T/c $E/stills-3d
MEIO="67 245 363 545 696 870 1060 1230 1318 1419"
npx tsx scripts/unhape_stills.mts $T/s UnhaPe 0 1469 $MEIO 2>&1 | grep -E "ERRO" || true
npx tsx scripts/unhape_stills.mts $T/tt UnhaPe 0 60 1469 --tiktok 2>&1 | grep -E "ERRO" || true
npx tsx scripts/unhape_stills.mts $T/q UnhaPeQuadro 245 363 545 696 1060 1230 2>&1 | grep -E "ERRO" || true
for i in 1 2 3; do npx tsx scripts/unhape_stills.mts $T/c UnhaPeCapa$i 0 2>&1 | grep -E "ERRO" || true; done
cp $T/s/UnhaPe-0000.png $E/frame-0000.png; cp $T/s/UnhaPe-1469.png $E/frame-1469.png
for q in 0000 0060 1469; do cp $T/tt/tt-UnhaPe-$q.png $E/tiktok-frame-$q.png; done
python3 - "$T" "$E" <<'PY'
import sys; from PIL import Image, ImageDraw, ImageFont
T, E = sys.argv[1:3]
for i in (1, 2, 3): Image.open(f"{T}/c/UnhaPeCapa{i}-0000.png").convert("RGB").save(f"{E}/unha-pe-capa-{i}.jpg", quality=92)
nomes = {245: "S02", 363: "S03", 545: "S04", 696: "S05", 1060: "S07", 1230: "S08"}
for q, n in nomes.items(): Image.open(f"{T}/q/UnhaPeQuadro-{q:04d}.png").save(f"{E}/stills-3d/{n}-q{q:04d}.png")
MEIO = [67, 245, 363, 545, 696, 870, 1060, 1230, 1318, 1419]
W, H = 360, 640; im = Image.new("RGB", (W * 5, (H + 44) * 2), "#0E1630"); d = ImageDraw.Draw(im)
try: fnt = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
except Exception: fnt = ImageFont.load_default()
for k, q in enumerate(MEIO):
    a = Image.open(f"{T}/s/UnhaPe-{q:04d}.png").convert("RGB").resize((W, H)); x, y = (k % 5) * W, (k // 5) * (H + 44)
    im.paste(a, (x, y + 44)); d.text((x + 10, y + 10), f"S{k + 1:02d} · quadro {q} · {q / 60:.2f} s", fill="#FFD45C", font=fnt)
im.save(f"{E}/storyboard.png")
PY
echo "entrega de stills ok"
