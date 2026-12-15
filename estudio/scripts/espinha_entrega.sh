#!/bin/bash
# Stills de entrega do Short "espinha": quadros 0/1559 (YouTube e TikTok), capas, stills 3D e storyboard.
# uso: bash scripts/espinha_entrega.sh <tmp>
set -e
T=$1; E=entregas/espinha; mkdir -p $T/s $T/q $T/tt $T/c $E/stills-3d
MEIO="66 201 355 495 597 693 789 885 981 1120 1261 1369 1494"
npx tsx scripts/espinha_stills.mts $T/s Espinha 0 1559 $MEIO 2>&1 | grep -E "png|ERRO"
npx tsx scripts/espinha_stills.mts $T/tt Espinha 0 60 1559 --tiktok 2>&1 | grep -E "png|ERRO"
npx tsx scripts/espinha_stills.mts $T/q EspinhaQuadro 201 355 597 693 789 981 1261 2>&1 | grep -E "png|ERRO"
for i in 1 2 3; do npx tsx scripts/espinha_stills.mts $T/c EspinhaCapa$i 0 2>&1 | grep -E "png|ERRO"; done
cp $T/s/Espinha-0000.png $E/frame-0000.png; cp $T/s/Espinha-1559.png $E/frame-1559.png
for q in 0000 0060 1559; do cp $T/tt/tt-Espinha-$q.png $E/tiktok-frame-$q.png; done
python3 - "$T" "$E" <<'PY'
import sys; from PIL import Image, ImageDraw, ImageFont
T, E = sys.argv[1:3]
for i in (1, 2, 3): Image.open(f"{T}/c/EspinhaCapa{i}-0000.png").convert("RGB").save(f"{E}/espinha-capa-{i}.jpg", quality=92)
nomes = {201: "S02", 355: "S03", 597: "S05", 693: "S06", 789: "S07", 981: "S09", 1261: "S11"}
for q, n in nomes.items(): Image.open(f"{T}/q/EspinhaQuadro-{q:04d}.png").save(f"{E}/stills-3d/{n}-q{q:04d}.png")
MEIO = [66, 201, 355, 495, 597, 693, 789, 885, 981, 1120, 1261, 1369, 1494]
W, H = 360, 640; im = Image.new("RGB", (W * 7, (H + 44) * 2), "#0E1630"); d = ImageDraw.Draw(im)
try: fnt = ImageFont.truetype("public/fonts/inter-latin-600-normal.woff2", 26)
except Exception: fnt = ImageFont.load_default()
for k, q in enumerate(MEIO):
    a = Image.open(f"{T}/s/Espinha-{q:04d}.png").convert("RGB").resize((W, H)); x, y = (k % 7) * W, (k // 7) * (H + 44)
    im.paste(a, (x, y + 44)); d.text((x + 10, y + 8), f"S{k + 1:02d} · quadro {q} · {q / 60:.2f} s", fill="#FFD45C", font=fnt)
im.save(f"{E}/storyboard.png")
PY
echo "entrega de stills ok"
