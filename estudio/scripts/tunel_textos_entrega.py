#!/usr/bin/env python3
"""transicoes.txt e a parte "timeline do código" de eventos-por-janela.txt do Short tunel-santos-guaruja, lidas de
src/video/tunel-santos-guaruja/linha.ts (CORTES, TRANS, BATIDAS). uso: python3 scripts/tunel_textos_entrega.py <pasta>"""
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
src = (RAIZ / "src/video/tunel-santos-guaruja/linha.ts").read_text(encoding="utf-8")
pasta = Path(sys.argv[1])
FPS, N = 60, 4830
cortes = [int(x) for x in re.search(r"export const CORTES = \[([^\]]*)\]", src).group(1).split(",")]
trans = re.findall(r'id:\s*"(T\d+B?)",\s*ini:\s*(\d+),\s*fim:\s*(\d+),\s*desc:\s*"([^"]*)"', src)
bat = [(round(float(f) * 60), o) for f, o in re.findall(r'B\(([\d.]+), "([^"]*)"\)', src)]
tc = lambda q: f"{int(q / FPS // 60)}:{q / FPS % 60:06.3f}"

lin = ["Transições de câmera contínuas T1-T31 + T1B (quadros reais no código, src/video/tunel-santos-guaruja/linha.ts; 60 fps).",
       "Curva cubic-bezier(0.45, 0, 0.15, 1); giro da câmera <= 90 graus/s (máx. calculado no código: 85,3, na T3).",
       "Deslocamento no quarto (S01, S01B, S04, S08, S09, S10; 1 unidade = ~6 cm): máx. 1,94 m/s, na T7 (limite 3 m/s). Nos macros a escala é a do fio.", ""]
for t, a, b, d in trans:
    a, b = int(a), int(b)
    lin.append(f"{t}  {a:4d}-{b:4d}  ({tc(a)}-{tc(b)}, {b - a} quadros)  {d}")
(pasta / "transicoes.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")

ev = sorted([(c, "corte") for c in cortes] + [(f, o) for f, o in bat])
ts = sorted({f / FPS for f, _ in ev})
lin = ["Eventos por janela de 10 s na timeline do código (cortes + batidas de src/video/tunel-santos-guaruja/linha.ts; com a volta do",
       f"loop depois de 80,5 s). Total: {len(cortes)} cortes + {len(bat)} batidas = {len(ts)} instantes distintos.", ""]
for s0 in range(81):
    rel = sorted(((t - s0) % (N / FPS)) for t in ts)
    dentro = [r for r in rel if r < 10]
    g = max(b - a for a, b in zip([0.0] + dentro, dentro + [10.0]))
    lin.append(f"{s0:2d} s a {s0 + 10:2d} s: {len(dentro):2d} cortes+batidas; maior intervalo {g:.2f} s")
lin.append("")
print("\n".join(lin))
(pasta / "eventos-codigo.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")
