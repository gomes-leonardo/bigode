#!/usr/bin/env python3
"""QA pós-render do Short "unha do pé (unha encravada)" (imagem): emenda do loop (MAE 1469×0 vs mediana), cortes detectados vs lista
(±6 quadros; dentro das janelas T não conta), intervalo entre cortes ≥ 1,6 s, densidade de eventos (picos locais de
movimento numa grade 6×10; ≥ 13 por janela de 10 s; nenhum buraco > 1,6 s), flash (salto de luma ≥ 25 que volta em
≤ 8 quadros), quase-branco > 18 quadros. uso: python3 -I qa_unhape.py <video.mp4> <tempo.json> <saida_dir>"""
import json, subprocess, sys
import numpy as np
from scipy.signal import find_peaks
V, TJ, OUT = sys.argv[1:4]
tj = json.load(open(TJ)); CORTES = tj["cortes"]; TRANS = tj["trans"]; FPS = 60
W, H = 108, 190
r = subprocess.run(["ffmpeg", "-v", "error", "-i", V, "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True)
Y = np.frombuffer(r.stdout, np.uint8).reshape(-1, H, W).astype(np.float32); N = len(Y)
d = np.abs(np.diff(Y, axis=0)).mean(axis=(1, 2))           # d[i] = MAE entre i e i+1
med = float(np.median(d)); mae_loop = float(np.abs(Y[-1] - Y[0]).mean())
# cortes: salto isolado (≥ 4× a mediana local de ±15 quadros e ≥ 6 níveis)
cortes = []
for i in range(len(d)):
    loc = np.median(np.r_[d[max(0, i - 15):i], d[i + 1:i + 16]])
    viz = max(d[i - 1] if i else 0, d[i + 1] if i + 1 < len(d) else 0)
    if d[i] >= max(6.0, 4 * loc) and d[i] >= 2 * viz: cortes.append(i + 1)   # salto ISOLADO (movimento rápido contínuo não é corte)
dentroT = lambda q: any(a <= q <= b for a, b in TRANS)
naLista = lambda q: any(abs(q - c) <= 6 for c in CORTES)
extras = [q for q in cortes if not naLista(q) and not dentroT(q)]
faltam = [c for c in CORTES if not any(abs(q - c) <= 6 for q in cortes)]
inter = np.diff(sorted(set(cortes))) if len(cortes) > 1 else np.array([999])
# densidade: grade 6×10; por célula, MAE quadro a quadro; evento = pico local (proeminência) em qualquer célula, fundidos a 6 quadros
g = np.abs(np.diff(Y, axis=0)).reshape(N - 1, 10, H // 10, 6, W // 6).mean(axis=(2, 4)).reshape(N - 1, 60)
picos = set()
for k in range(60):
    s = g[:, k]; p, _ = find_peaks(s, prominence=max(1.5, 0.5 * np.median(s) + 1.0), distance=6); picos.update((p + 1).tolist())
ev = []
for q in sorted(picos):
    if not ev or q - ev[-1] >= 6: ev.append(q)
ev = np.array(ev)
jan = [(a, int(((ev >= a * FPS) & (ev < (a + 10) * FPS)).sum())) for a in np.arange(0, N / FPS - 10 + 1e-9, 1.0)]
# GRANDES eventos (régua da caixa): fração da área com |Δluma| > 12 entre o quadro i e o i+6; pico local ≥ 15%, fundidos a 6 quadros
area = np.array([(np.abs(Y[i + 6] - Y[i]) > 12).mean() for i in range(N - 6)])
pg, _ = find_peaks(area, height=0.15, distance=6)
evg = []
for q in pg.tolist():
    if not evg or q - evg[-1] >= 6: evg.append(q)
evg = np.array(evg)
jang = [(a, int(((evg >= a * FPS) & (evg < (a + 10) * FPS)).sum())) for a in np.arange(0, N / FPS - 10 + 1e-9, 1.0)]
burg = float(np.max(np.diff(np.r_[0, evg, N - 1])) / FPS)
buraco = float(np.max(np.diff(np.r_[0, ev, N - 1])) / FPS)
# flash e quase-branco
luma = Y.mean(axis=(1, 2)); flash = []
for i in range(1, N):
    if luma[i] - luma[i - 1] >= 25 and any(luma[j] <= luma[i - 1] + 5 for j in range(i + 1, min(N, i + 9))): flash.append(i)
branco = (luma > 235); maxb = 0; run = 0
for b in branco: run = run + 1 if b else 0; maxb = max(maxb, run)
ok = lambda c: "OK" if c else "REPROVA"
with open(f"{OUT}/cortes.txt", "w") as f:
    f.write(f"Cortes detectados no render (MAE luma 108×190, salto isolado: ≥ 4× a mediana local, ≥ 6 e ≥ 2× os vizinhos): {len(cortes)}\n")
    f.write(f"lista pedida ({len(CORTES)}): " + ", ".join(map(str, CORTES)) + "\n")
    for q in cortes: f.write(f"  q{q} ({q / FPS:.3f} s) MAE {d[q - 1]:.1f} — " + ("na lista" if naLista(q) else "dentro de janela T" if dentroT(q) else "FORA DA LISTA") + "\n")
    f.write(f"faltando da lista: {faltam or 'nenhum'} · fora da lista e fora das janelas T: {extras or 'nenhum'} · menor intervalo {inter.min() / FPS:.2f} s → {ok(not extras and not faltam and inter.min() >= 96)}\n")
with open(f"{OUT}/eventos-por-janela.txt", "a") as f:
    f.write(f"\nCONFERÊNCIA NO RENDER — eventos visuais medidos no render: picos locais de movimento numa grade 6×10 (cada célula ≈ 180×192 px), fundidos a 6 quadros → {len(ev)} eventos em {N / FPS:.1f} s\n")
    f.write(f"menor contagem numa janela de 10 s (passo 1 s): {min(c for _, c in jan)} (exigido ≥ 13) → {ok(min(c for _, c in jan) >= 13)} · maior buraco {buraco:.2f} s (limite 1,6) → {ok(buraco <= 1.6)}\n")
    for a, c in jan: f.write(f"  {a:5.1f}–{a + 10:5.1f} s: {c}\n")
    f.write(f"\nGRANDES eventos (régua da caixa: ≥ 15% da área com |Δluma| > 12 entre i e i+6, pico local, fundidos a 6 quadros) → {len(evg)} em {N / FPS:.1f} s\n")
    f.write(f"menor contagem numa janela de 10 s: {min(c for _, c in jang)} (exigido ≥ 15) → {ok(min(c for _, c in jang) >= 15)} · maior buraco {burg:.2f} s (limite 1,2) → {ok(burg <= 1.2)}\n")
    for a, c in jang: f.write(f"  {a:5.1f}–{a + 10:5.1f} s: {c}\n")
sc = subprocess.run(["ffmpeg", "-v", "info", "-i", V, "-vf", "scdet=threshold=10", "-map", "0:v", "-f", "null", "-"], capture_output=True, text=True).stderr
import re
scd = [round(float(x) * FPS) for x in re.findall(r"lavfi.scd.time: ([\d.]+)", sc)]
with open(f"{OUT}/cortes.txt", "a") as f:
    f.write(f"\nconferência com o ffmpeg scdet (threshold 10): {len(scd)} cortes → " + ", ".join(f"q{q}" + ("" if naLista(q) else " (FORA)") for q in scd) + "\n")
fz = subprocess.run(["ffmpeg", "-v", "info", "-i", V, "-vf", "freezedetect=n=-60dB:d=0.5", "-map", "0:v", "-f", "null", "-"], capture_output=True, text=True).stderr
freezes = re.findall(r"freeze_start: ([\d.]+)", fz)
# movimento por segundo (qa-v3-motion.csv): MAE médio, eventos visuais e cortes em cada segundo
with open(f"{OUT}/qa-v3-motion.csv", "w") as f:
    f.write("segundo,mae_medio,eventos_visuais,grandes_eventos,area_max_6q,cortes\n")
    for sgd in range(int(np.ceil(N / FPS))):
        a, b = sgd * FPS, min(N - 1, (sgd + 1) * FPS)
        f.write(f"{sgd},{d[a:b].mean():.3f},{int(((ev >= a) & (ev < b)).sum())},{int(((evg >= a) & (evg < b)).sum())},{area[a:min(b, len(area))].max():.3f},{sum(1 for q in cortes if a <= q < b)}\n")
viz = np.median(np.r_[d[:5], d[-5:]])
res = {"mae_loop": mae_loop, "mediana": med, "loop_ok": mae_loop <= med, "cortes": cortes, "extras": extras, "faltam": faltam, "min_jan": min(c for _, c in jan), "buraco": buraco, "flash": flash, "branco_max": maxb, "quadros": N, "freezes": freezes, "mae_vizinhos_emenda": float(viz), "grandes": len(evg), "min_jan_grandes": min(c for _, c in jang), "buraco_grandes": burg}
json.dump(res, open(f"{OUT}/qa.json", "w"), indent=1)
print(f"loop: MAE 1469×0 = {mae_loop:.3f} · mediana quadro a quadro {med:.3f} → {ok(mae_loop <= med)}")
print(f"cortes: {len(cortes)} detectados · extras {extras} · faltam {faltam} · menor intervalo {inter.min() / FPS:.2f} s")
print(f"densidade: mín {min(c for _, c in jan)} por 10 s · buraco {buraco:.2f} s · GRANDES (≥15% área/6 q): {len(evg)} total, mín {min(c for _, c in jang)} por 10 s, buraco {burg:.2f} s")
print(f"freezedetect n=-60dB d=0,5: {freezes or 'nenhum'} · mediana MAE dos vizinhos da emenda {viz:.3f}")
print(f"flash: {flash or 'nenhum'} · quase-branco máx {maxb} quadros seguidos")
