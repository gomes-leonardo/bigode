#!/bin/bash
# Stills de entrega do Short "espasmo antes de dormir": quadros 0/1649 (YouTube e TikTok), capas, stills 3D e storyboard.
# uso: bash scripts/espasmo_entrega.sh <tmp>
set -e
T=$1; E=entregas/espasmo-dormir; mkdir -p $T/s $T/q $T/tt $T/c $E/stills-3d
MEIO="66 205 373 519 627 732 840 985 1164 1312 1440 1581"
npx tsx scripts/espasmo_stills.mts $T/s Espasmo 0 1649 $MEIO 2>&1 | grep -E "png|ERRO"
npx tsx scripts/espasmo_stills.mts $T/tt Espasmo 0 60 1649 --tiktok 2>&1 | grep -E "png|ERRO"
npx tsx scripts/espasmo_stills.mts $T/q EspasmoQuadro 66 373 519 627 840 1060 1164 2>&1 | grep -E "png|ERRO"
for i in 1 2 3; do npx tsx scripts/espasmo_stills.mts $T/c EspasmoCapa$i 0 2>&1 | grep -E "png|ERRO"; done
cp $T/s/Espasmo-0000.png $E/frame-0000.png; cp $T/s/Espasmo-1649.png $E/frame-1649.png
for q in 0000 0060 1649; do cp $T/tt/tt-Espasmo-$q.png $E/tiktok-frame-$q.png; done
python3 - "$T" "$E" <<'PY'
import sys; from PIL import Image, ImageDraw, ImageFont
T, E = sys.argv[1:3]
for i in (1, 2, 3): Image.open(f"{T}/c/EspasmoCapa{i}-0000.png").convert("RGB").save(f"{E}/espasmo-dormir-capa-{i}.jpg", quality=92)
nomes = {66: "S01", 373: "S03", 519: "S04", 627: "S05", 840: "S07", 1060: "S08", 1164: "S09"}
for q, n in nomes.items(): Image.open(f"{T}/q/EspasmoQuadro-{q:04d}.png").save(f"{E}/stills-3d/{n}-q{q:04d}.png")
MEIO = [66, 205, 373, 519, 627, 732, 840, 985, 1164, 1312, 1440, 1581]
W, H = 360, 640; im = Image.new("RGB", (W * 6, (H + 44) * 2), "#0E1630"); d = ImageDraw.Draw(im)
try: fnt = ImageFont.truetype("public/fonts/inter-latin-600-normal.woff2", 26)
except Exception: fnt = ImageFont.load_default()
for k, q in enumerate(MEIO):
    a = Image.open(f"{T}/s/Espasmo-{q:04d}.png").convert("RGB").resize((W, H)); x, y = (k % 6) * W, (k // 6) * (H + 44)
    im.paste(a, (x, y + 44)); d.text((x + 10, y + 8), f"S{k + 1:02d} · quadro {q} · {q / 60:.2f} s", fill="#FFD45C", font=fnt)
im.save(f"{E}/storyboard.png")
PY
echo "entrega de stills ok"
