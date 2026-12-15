#!/bin/bash
# Stills de entrega do Short "descarga": quadros 0/1649 (YouTube), 0/60/1649 (TikTok), capas, stills 3D e storyboard.
# uso: bash scripts/descarga_entrega.sh <tmp>
set -e
T=$1; E=entregas/descarga; mkdir -p $T/s $T/q $T/tt $T/c $E/stills-3d
MEIO="66 204 330 448 582 733 873 1002 1125 1251 1416 1578"
export REMOTION_SEM_TRILHA=1
npx tsx scripts/descarga_stills.mts $T/s Descarga 0 1649 $MEIO 2>&1 | grep -E "ERRO" || true
npx tsx scripts/descarga_stills.mts $T/tt Descarga 0 60 1649 --tiktok 2>&1 | grep -E "ERRO" || true
npx tsx scripts/descarga_stills.mts $T/q DescargaQuadro 204 330 448 733 1002 1251 2>&1 | grep -E "ERRO" || true
for i in 1 2 3; do npx tsx scripts/descarga_stills.mts $T/c DescargaCapa$i 0 2>&1 | grep -E "ERRO" || true; done
cp $T/s/Descarga-0000.png $E/frame-0000.png; cp $T/s/Descarga-1649.png $E/frame-1649.png
for q in 0000 0060 1649; do cp $T/tt/tt-Descarga-$q.png $E/tiktok-frame-$q.png; done
python3 - "$T" "$E" <<'PY'
import sys; from PIL import Image, ImageDraw, ImageFont
T, E = sys.argv[1:3]
for i in (1, 2, 3): Image.open(f"{T}/c/DescargaCapa{i}-0000.png").convert("RGB").save(f"{E}/descarga-capa-{i}.jpg", quality=92)
nomes = {204: "S02", 330: "S03", 448: "S04", 733: "S06", 1002: "S08", 1251: "S10"}
for q, n in nomes.items(): Image.open(f"{T}/q/DescargaQuadro-{q:04d}.png").save(f"{E}/stills-3d/{n}-q{q:04d}.png")
MEIO = [66, 204, 330, 448, 582, 733, 873, 1002, 1125, 1251, 1416, 1578]
W, H = 360, 640; im = Image.new("RGB", (W * 6, (H + 44) * 2), "#0E1630"); d = ImageDraw.Draw(im)
try: fnt = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
except Exception: fnt = ImageFont.load_default()
for k, q in enumerate(MEIO):
    a = Image.open(f"{T}/s/Descarga-{q:04d}.png").convert("RGB").resize((W, H)); x, y = (k % 6) * W, (k // 6) * (H + 44)
    im.paste(a, (x, y + 44)); d.text((x + 10, y + 8), f"S{k + 1:02d} · quadro {q} · {q / 60:.2f} s", fill="#FFD45C", font=fnt)
im.save(f"{E}/storyboard.png")
PY
echo "entrega de stills ok"
