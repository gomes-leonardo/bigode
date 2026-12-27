#!/usr/bin/env python3
"""transicoes.txt e a parte "timeline do código" de eventos-por-janela.txt do Short ranger-dentes, lidas de
src/video/ranger-dentes/linha.ts (CORTES, TRANS, BATIDAS). uso: python3 scripts/ranger_textos_entrega.py <pasta>"""
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
src = (RAIZ / "src/video/ranger-dentes/linha.ts").read_text(encoding="utf-8")
pasta = Path(sys.argv[1])
FPS, N = 60, 1680
cortes = [int(x) for x in re.search(r"export const CORTES = \[([^\]]*)\]", src).group(1).split(",")]
trans = re.findall(r'id:\s*"(T\d+B?)",\s*ini:\s*(\d+),\s*fim:\s*(\d+),\s*desc:\s*"([^"]*)"', src)
bat = [(int(f), o) for f, o in re.findall(r'\{\s*f:\s*(\d+),\s*o:\s*"([^"]*)"', src)]
tc = lambda q: f"{int(q / FPS // 60)}:{q / FPS % 60:06.3f}"

lin = ["Transições de câmera contínuas T1-T8 + T7B (quadros reais no código, src/video/ranger-dentes/linha.ts; 60 fps).",
       "Curva cubic-bezier(0.45, 0, 0.15, 1); giro da direção da câmera <= 90 graus/s (máx. calculado no código: 89,0, na T8).",
       "Deslocamento máx.: no quarto 33,5 un/s = 2,7 m/s (miniatura, 1 un = ~8 cm); nos dentes 87,6 un/s = 0,44 m/s (1 un = ~5 mm). Limite 3 m/s.",
       "Além delas, o S07 tem uma abertura de câmera dentro do plano, 1120-1224 (articulação -> cabeça -> quarto), máx. 30,4 graus/s.", ""]
for t, a, b, d in trans:
    a, b = int(a), int(b)
    lin.append(f"{t}  {a:4d}-{b:4d}  ({tc(a)}-{tc(b)}, {b - a} quadros)  {d}")
(pasta / "transicoes.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")

ev = sorted([(c, "corte") for c in cortes] + [(f, o) for f, o in bat])
ts = sorted({f / FPS for f, _ in ev})
lin = ["Eventos por janela de 10 s na timeline do código (cortes + batidas de src/video/ranger-dentes/linha.ts; com a volta do",
       f"loop depois de 28,0 s). Total: {len(cortes)} cortes + {len(bat)} batidas = {len(ts)} instantes distintos.", ""]
for s0 in range(28):
    rel = sorted(((t - s0) % (N / FPS)) for t in ts)
    dentro = [r for r in rel if r < 10]
    g = max(b - a for a, b in zip([0.0] + dentro, dentro + [10.0]))
    lin.append(f"{s0:2d} s a {s0 + 10:2d} s: {len(dentro):2d} cortes+batidas; maior intervalo {g:.2f} s")
lin.append("")
print("\n".join(lin))
(pasta / "eventos-codigo.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")
