#!/usr/bin/env python3
"""transicoes.txt e a parte "timeline do código" de eventos-por-janela.txt do Short do shampoo duas vezes, lidas de
src/video/shampoo/linha.ts (CORTES, TRANS, BATIDAS). uso: python3 scripts/shampoo_textos_entrega.py <pasta>"""
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
src = (RAIZ / "src/video/shampoo/linha.ts").read_text(encoding="utf-8")
pasta = Path(sys.argv[1])
FPS, N = 60, 1560
cortes = [int(x) for x in re.search(r"export const CORTES = \[([^\]]*)\]", src).group(1).split(",")]
trans = re.findall(r'\{ id: "(T\d+)", ini: (\d+), fim: (\d+), desc: "([^"]*)" \}', src)
bat = [(int(f), o) for f, o in re.findall(r'\{ f: (\d+), o: "([^"]*)" \}', src)]
tc = lambda q: f"{int(q / FPS // 60)}:{q / FPS % 60:06.3f}"

lin = ["Transições de câmera contínuas T1-T10 (quadros reais no código, src/video/shampoo/linha.ts; 60 fps).",
       "Curva cubic-bezier(0.45, 0, 0.15, 1); órbita <= 90 graus/s, deslocamento <= 3 m/s na escala da cena.", ""]
for t, a, b, d in trans:
    a, b = int(a), int(b)
    lin.append(f"{t}  {a:4d}-{b:4d}  ({tc(a)}-{tc(b)}, {b - a} quadros)  {d}")
(pasta / "transicoes.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")

ev = sorted([(c, "corte") for c in cortes] + [(f, o) for f, o in bat])
ts = sorted({f / FPS for f, _ in ev})
lin = ["Eventos por janela de 10 s na timeline do código (cortes + batidas de src/video/shampoo/linha.ts; com a volta do",
       f"loop depois de 26,0 s). Total: {len(cortes)} cortes + {len(bat)} batidas = {len(ts)} instantes distintos.", ""]
for s0 in range(26):
    rel = sorted(((t - s0) % (N / FPS)) for t in ts)
    dentro = [r for r in rel if r < 10]
    g = max(b - a for a, b in zip([0.0] + dentro, dentro + [10.0]))
    lin.append(f"{s0:2d} s a {s0 + 10:2d} s: {len(dentro):2d} cortes+batidas; maior intervalo {g:.2f} s")
lin.append("")
print("\n".join(lin))
(pasta / "eventos-codigo.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")
