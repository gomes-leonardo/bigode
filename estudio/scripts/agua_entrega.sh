#!/bin/bash
# Stills de entrega do Short "água no ouvido": quadros 0/1679 (YouTube), 0/60/1679 (TikTok), capas, stills 3D e storyboard.
# uso: bash scripts/agua_entrega.sh <tmp>
set -e
T=$1; E=entregas/agua-ouvido; mkdir -p $T/s $T/q $T/tt $T/c $E/stills-3d
MEIO="77 247 418 561 726 897 1024 1179 1350 1469 1599"
npx tsx scripts/agua_stills.mts $T/s Agua 0 1679 $MEIO 2>&1 | grep -E "ERRO" || true
npx tsx scripts/agua_stills.mts $T/tt Agua 0 60 1679 --tiktok 2>&1 | grep -E "ERRO" || true
npx tsx scripts/agua_stills.mts $T/q AguaQuadro 247 418 561 726 897 1179 2>&1 | grep -E "ERRO" || true
for i in 1 2 3; do npx tsx scripts/agua_stills.mts $T/c AguaCapa$i 0 2>&1 | grep -E "ERRO" || true; done
cp $T/s/Agua-0000.png $E/frame-0000.png; cp $T/s/Agua-1679.png $E/frame-1679.png
for q in 0000 0060 1679; do cp $T/tt/tt-Agua-$q.png $E/tiktok-frame-$q.png; done
python3 - "$T" "$E" <<'PY'
import sys; from PIL import Image, ImageDraw, ImageFont
T, E = sys.argv[1:3]
for i in (1, 2, 3): Image.open(f"{T}/c/AguaCapa{i}-0000.png").convert("RGB").save(f"{E}/agua-ouvido-capa-{i}.jpg", quality=92)
nomes = {247: "S02", 418: "S03", 561: "S04", 726: "S05", 897: "S06", 1179: "S08"}
for q, n in nomes.items(): Image.open(f"{T}/q/AguaQuadro-{q:04d}.png").save(f"{E}/stills-3d/{n}-q{q:04d}.png")
MEIO = [77, 247, 418, 561, 726, 897, 1024, 1179, 1350, 1469, 1599]
W, H = 360, 640; im = Image.new("RGB", (W * 6, (H + 44) * 2), "#0E1630"); d = ImageDraw.Draw(im)
try: fnt = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
except Exception: fnt = ImageFont.load_default()
for k, q in enumerate(MEIO):
    a = Image.open(f"{T}/s/Agua-{q:04d}.png").convert("RGB").resize((W, H)); x, y = (k % 6) * W, (k // 6) * (H + 44)
    im.paste(a, (x, y + 44)); d.text((x + 10, y + 10), f"S{k + 1:02d} · quadro {q} · {q / 60:.2f} s", fill="#FFD45C", font=fnt)
im.save(f"{E}/storyboard.png")
PY
echo "entrega de stills ok"
