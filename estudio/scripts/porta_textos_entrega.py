#!/usr/bin/env python3
"""transicoes.txt e a parte "timeline do código" de eventos-por-janela.txt do Short dormir-porta-fechada, lidas de
src/video/dormir-porta-fechada/linha.ts (CORTES, TRANS, BATIDAS). uso: python3 scripts/porta_textos_entrega.py <pasta>"""
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
src = (RAIZ / "src/video/dormir-porta-fechada/linha.ts").read_text(encoding="utf-8")
pasta = Path(sys.argv[1])
FPS, N = 60, 1530
cortes = [int(x) for x in re.search(r"export const CORTES = \[([^\]]*)\]", src).group(1).split(",")]
trans = re.findall(r'id:\s*"(T\d+B?)",\s*ini:\s*(\d+),\s*fim:\s*(\d+),\s*desc:\s*"([^"]*)"', src)
bat = [(int(f), o) for f, o in re.findall(r'\{\s*f:\s*(\d+),\s*o:\s*"([^"]*)"', src)]
tc = lambda q: f"{int(q / FPS // 60)}:{q / FPS % 60:06.3f}"

lin = ["Transições de câmera contínuas T1-T7 (quadros reais no código, src/video/dormir-porta-fechada/linha.ts; 60 fps).",
       "Curva cubic-bezier(0.45, 0, 0.15, 1); T2 é um push-in com órbita que assenta na maquete em 525.",
       "Limites do pedido: giro <= 90 graus/s e deslocamento <= 3 m/s. Máximos calculados quadro a quadro (scripts/porta_camera.mjs; o quarto é uma maquete em miniatura, 1 un = 10 cm):"]
import subprocess
lin += ["  " + x for x in subprocess.run(["node", str(RAIZ / "scripts/porta_camera.mjs")], capture_output=True, text=True, check=True).stdout.splitlines()] + [""]
for t, a, b, d in trans:
    a, b = int(a), int(b)
    lin.append(f"{t}  {a:4d}-{b:4d}  ({tc(a)}-{tc(b)}, {b - a} quadros)  {d}")
(pasta / "transicoes.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")

ev = sorted([(c, "corte") for c in cortes] + [(f, o) for f, o in bat])
ts = sorted({f / FPS for f, _ in ev})
lin = ["Eventos por janela de 10 s na timeline do código (cortes + batidas de src/video/dormir-porta-fechada/linha.ts; com a volta do",
       f"loop depois de 25,5 s). Total: {len(cortes)} cortes + {len(bat)} batidas = {len(ts)} instantes distintos.", ""]
for s0 in range(26):
    rel = sorted(((t - s0) % (N / FPS)) for t in ts)
    dentro = [r for r in rel if r < 10]
    g = max(b - a for a, b in zip([0.0] + dentro, dentro + [10.0]))
    lin.append(f"{s0:2d} s a {s0 + 10:2d} s: {len(dentro):2d} cortes+batidas; maior intervalo {g:.2f} s")
lin.append("")
print("\n".join(lin))
(pasta / "eventos-codigo.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")
