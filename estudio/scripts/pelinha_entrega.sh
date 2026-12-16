#!/bin/bash
# Stills de entrega do Short "pele pendurada": quadros 0/1499 (YouTube), 0/60/1499 (TikTok), capas, stills 3D e storyboard.
# uso: bash scripts/pelinha_entrega.sh <tmp>
set -e
T=$1; E=entregas/pele-pendurada; mkdir -p $T/s $T/q $T/tt $T/c $E/stills-3d
MEIO="66 181 280 381 513 684 871 1059 1242 1418"
npx tsx scripts/pelinha_stills.mts $T/s Pelinha 0 1499 $MEIO 2>&1 | grep -E "ERRO" || true
npx tsx scripts/pelinha_stills.mts $T/tt Pelinha 0 60 1499 --tiktok 2>&1 | grep -E "ERRO" || true
npx tsx scripts/pelinha_stills.mts $T/q PelinhaQuadro 181 280 513 684 871 1242 2>&1 | grep -E "ERRO" || true
for i in 1 2 3; do npx tsx scripts/pelinha_stills.mts $T/c PelinhaCapa$i 0 2>&1 | grep -E "ERRO" || true; done
cp $T/s/Pelinha-0000.png $E/frame-0000.png; cp $T/s/Pelinha-1499.png $E/frame-1499.png
for q in 0000 0060 1499; do cp $T/tt/tt-Pelinha-$q.png $E/tiktok-frame-$q.png; done
python3 - "$T" "$E" <<'PY'
import sys; from PIL import Image, ImageDraw, ImageFont
T, E = sys.argv[1:3]
for i in (1, 2, 3): Image.open(f"{T}/c/PelinhaCapa{i}-0000.png").convert("RGB").save(f"{E}/pele-pendurada-capa-{i}.jpg", quality=92)
nomes = {181: "S02", 280: "S03", 513: "S05", 684: "S06", 871: "S07", 1242: "S09"}
for q, n in nomes.items(): Image.open(f"{T}/q/PelinhaQuadro-{q:04d}.png").save(f"{E}/stills-3d/{n}-q{q:04d}.png")
MEIO = [66, 181, 280, 381, 513, 684, 871, 1059, 1242, 1418]
W, H = 360, 640; im = Image.new("RGB", (W * 5, (H + 44) * 2), "#0E1630"); d = ImageDraw.Draw(im)
try: fnt = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
except Exception: fnt = ImageFont.load_default()
for k, q in enumerate(MEIO):
    a = Image.open(f"{T}/s/Pelinha-{q:04d}.png").convert("RGB").resize((W, H)); x, y = (k % 5) * W, (k // 5) * (H + 44)
    im.paste(a, (x, y + 44)); d.text((x + 10, y + 10), f"S{k + 1:02d} · quadro {q} · {q / 60:.2f} s", fill="#FFD45C", font=fnt)
im.save(f"{E}/storyboard.png")
PY
echo "entrega de stills ok"
