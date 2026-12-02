#!/usr/bin/env python3
"""Stem de TRILHA + AMBIÊNCIA + SFX do Short "oxigenio", montado SÓ com arquivos gravados de estudio/sfx (nenhum som
sintetizado: aqui só há ganho, corte, laço, fade, filtro de abafar e limitador). Três camadas: (1) ambiência baixa o
vídeo inteiro; (2) um efeito por ação; (3) whoosh começando 3 quadros antes de cada corte. Trilha = grave contínuo
(ambience-space-drone + rumble-bass em laço), sem percussão, que sobe a cada "Segundo N"; SILÊNCIO TOTAL na linha 16;
antes da revelação cai à metade e abafa, some 0,3 s e volta com o hit mais alto (impact-trailer) em "Os".
Ducking sob cada fala (rampa de 5 quadros). Fim: ganho para ~−18 LUFS e limitador (pico real ≤ −1 dBTP).
uso: python3 -I som_oxigenio.py <timeline.json> <pasta_sfx> <saida.wav> <copia.wav> <lista.txt>"""
import json, re, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
tl = json.load(open(sys.argv[1])); PASTA = sys.argv[2]; DUR = tl["dur"]; N = int(round(DUR * SR)); P = tl["planos"]; L = {l["id"]: l for l in tl["linhas"]}
t = np.arange(N) / SR
def carrega(nome):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{PASTA}/{nome}.wav", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64); return x / (np.abs(x).max() + 1e-9)
def laco(x, n, xf=0.4):
    k = int(xf * SR); out = x.copy()
    while len(out) < n:
        a = np.linspace(0, 1, k)[:, None]; out = np.concatenate([out[:-k], out[-k:] * (1 - a) + x[:k] * a, x[k:]])
    return out[:n]
def rampa(a, b, r=5 / 30): return np.clip((t - a) / r, 0, 1) * np.clip((b - t) / r, 0, 1)
mix = np.zeros((N, 2)); usados = []
def poe(x, em, g, nota, nome, dur=None):
    if dur: n = int(dur * SR); x = x[:n].copy(); f = int(0.25 * SR); x[-f:] *= np.linspace(1, 0, min(f, len(x)))[:, None][-len(x[-f:]):]
    i = int(max(0, em) * SR); x = x[: max(0, N - i)]; mix[i:i + len(x)] += x * g; usados.append((em, nome, nota))

# ---------- (0) trilha: grave contínuo, sobe a cada "Segundo" ----------
degraus = [L[i]["t0"] for i in (2, 4, 8, 13)]; nivel = np.full(N, 0.5)
for d in degraus: nivel += 0.14 * np.clip((t - d) / 0.4, 0, 1)
T16, T17, T18, T19 = P["p16"], P["p17"], L[18]["t0"], L[19]["t0"]
nivel = np.where(t >= T17, 0.62, nivel)                                   # a trilha volta mais baixa
nivel *= 1 - 0.5 * np.clip((t - (T18 - 1.2)) / 0.2, 0, 1) * (t < T18)     # antes da revelação: cai à metade
nivel *= 1 - np.clip((t - (T18 - 0.3)) / 0.03, 0, 1) * (t < T18)          # some 0,3 s
nivel = np.where(t >= T18, 0.95, nivel); nivel = np.where(t >= T19, 0.7, nivel)
fala = np.zeros(N)
for l in tl["linhas"]: fala = np.maximum(fala, rampa(l["t0"] - 5 / 30, l["t1"] + 0.1 + 5 / 30))
duck = 1 - 0.6 * fala
drone = laco(carrega("ambience-space-drone"), N); grave = laco(carrega("rumble-bass"), N, 1.0)
trilha = (drone * 0.75 + grave * 0.45) * (nivel * duck)[:, None]
ab = (t >= T18 - 1.2) & (t < T18)                                         # abafada antes do payoff
sos = signal.butter(2, 420, btype="low", fs=SR, output="sos"); abaf = signal.sosfilt(sos, trilha, axis=0); trilha[ab] = abaf[ab]
mix += trilha * 0.5
usados += [(0, "ambience-space-drone", "trilha: grave contínuo em laço, o vídeo inteiro (sobe em cada 'Segundo')"), (0, "rumble-bass", "trilha: camada grave em laço, o vídeo inteiro")]
# ---------- (1) ambiência baixa ----------
mix += laco(carrega("ambience-wind-hum"), N) * 0.11 * (duck * 0.5 + 0.5)[:, None]; usados.append((0, "ambience-wind-hum", "ambiência: vento baixo, o vídeo inteiro"))
cid = laco(carrega("ambience-city"), N)
for a, b in ((P["p09"], P["p11"]), (P["p14"], P["p16"])):
    mix += cid * 0.07 * rampa(a, b, 0.3)[:, None]; usados.append((a, "ambience-city", f"ambiência: cidade ao fundo até {b:.2f} s"))
# ---------- (2) efeitos e (3) transições ----------
cache = {}
for s in tl["sfx"]:
    x = cache.setdefault(s["som"], carrega(s["som"]))
    poe(x, s["t"], s["vol"] * 0.5, s["nota"], s["som"], s.get("dur"))
# silêncio total na linha 16 (tudo: trilha, ambiência e caudas de SFX)
mix *= (1 - rampa(T16, T17, 0.04))[:, None]
# o hit da revelação é o pico mais alto do vídeo
jan = (t >= T18) & (t < T18 + 0.6); fora = np.abs(mix[~jan]).max(); dentro = np.abs(mix[jan]).max()
if fora > dentro * 0.9: mix[~jan] *= dentro * 0.9 / fora
tmp = sys.argv[3] + ".tmp.wav"; wavfile.write(tmp, SR, (np.clip(mix / (np.abs(mix).max() + 1e-9) * 0.5, -1, 1) * 32767).astype(np.int16))
def lufs(arq):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", arq, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
i0, _ = lufs(tmp); g = 10 ** ((-18.0 - i0) / 20)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={g:.5f},alimiter=limit=0.84:attack=3:release=60:level=disabled", "-ar", str(SR), "-c:a", "pcm_s16le", sys.argv[3]], check=True)
subprocess.run(["rm", "-f", tmp]); subprocess.run(["cp", sys.argv[3], sys.argv[4]])
i1, tp = lufs(sys.argv[3])
def ts(x): return f"{int(x // 60)}:{x % 60:05.2f}"
with open(sys.argv[5], "w") as f:
    f.write(f"SFX e sons usados no stem do Short oxigenio (só arquivos gravados de estudio/sfx; nada sintetizado)\nstem: {DUR:.3f} s · {i1:.1f} LUFS integrado · pico real {tp:.1f} dBTP · silêncio total {ts(T16)}–{ts(T17)}\n\n")
    for em, nome, nota in sorted(usados): f.write(f"{nome} @ {ts(max(0, em))} — {nota}\n")
y = wavfile.read(sys.argv[3])[1].astype(np.float64) / 32768; a, b = int((T16 + 0.06) * SR), int((T17 - 0.06) * SR)
print(f"stem {len(y) / SR:.3f} s · {i1:.1f} LUFS · pico real {tp:.1f} dBTP · pico no silêncio da L16: {np.abs(y[a:b]).max():.5f} · {len(usados)} entradas")
