#!/bin/bash
# Stills de entrega do Short "úvula": quadros 0/1619 (YouTube), 0/60/1619 (TikTok), capas, stills 3D e storyboard.
# uso: bash scripts/uvula_entrega.sh <tmp>
set -e
T=$1; E=entregas/uvula; mkdir -p $T/s $T/q $T/tt $T/c $E/stills-3d
MEIO="66 228 392 557 747 888 987 1140 1305 1419 1546"
export REMOTION_SEM_TRILHA=1
npx tsx scripts/uvula_stills.mts $T/s Uvula 0 1619 $MEIO 2>&1 | grep -E "ERRO" || true
npx tsx scripts/uvula_stills.mts $T/tt Uvula 0 60 1619 --tiktok 2>&1 | grep -E "ERRO" || true
npx tsx scripts/uvula_stills.mts $T/q UvulaQuadro 228 392 747 1140 1305 2>&1 | grep -E "ERRO" || true
for i in 1 2 3; do npx tsx scripts/uvula_stills.mts $T/c UvulaCapa$i 0 2>&1 | grep -E "ERRO" || true; done
cp $T/s/Uvula-0000.png $E/frame-0000.png; cp $T/s/Uvula-1619.png $E/frame-1619.png
for q in 0000 0060 1619; do cp $T/tt/tt-Uvula-$q.png $E/tiktok-frame-$q.png; done
python3 - "$T" "$E" <<'PY'
import sys; from PIL import Image, ImageDraw, ImageFont
T, E = sys.argv[1:3]
for i in (1, 2, 3): Image.open(f"{T}/c/UvulaCapa{i}-0000.png").convert("RGB").save(f"{E}/uvula-capa-{i}.jpg", quality=92)
nomes = {228: "S02", 392: "S03", 747: "S05", 1140: "S08", 1305: "S09"}
for q, n in nomes.items(): Image.open(f"{T}/q/UvulaQuadro-{q:04d}.png").save(f"{E}/stills-3d/{n}-q{q:04d}.png")
MEIO = [66, 228, 392, 557, 747, 888, 987, 1140, 1305, 1419, 1546]
W, H = 360, 640; im = Image.new("RGB", (W * 6, (H + 44) * 2), "#0E1630"); d = ImageDraw.Draw(im)
try: fnt = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
except Exception: fnt = ImageFont.load_default()
for k, q in enumerate(MEIO):
    a = Image.open(f"{T}/s/Uvula-{q:04d}.png").convert("RGB").resize((W, H)); x, y = (k % 6) * W, (k // 6) * (H + 44)
    im.paste(a, (x, y + 44)); d.text((x + 10, y + 10), f"S{k + 1:02d} · quadro {q} · {q / 60:.2f} s", fill="#FFD45C", font=fnt)
im.save(f"{E}/storyboard.png")
PY
echo "entrega de stills ok"
