#!/usr/bin/env python3
"""Stem de TRILHA + AMBIÊNCIA + SFX do Short "galio", montado SÓ com arquivos gravados de estudio/sfx (nenhum som
sintetizado: aqui só há ganho, corte, laço, fade, filtro de abafar e limitador). Camadas: (1) ambiência baixa o vídeo
inteiro; (2) um efeito por ação; (3) whoosh começando 3 quadros antes de cada corte. Trilha: até a L9, "caixinha" leve
(mecanismo = camera-click em colcheias, brilho = shimmer-touch num desenho de 8 tempos); na L10 vira tensa e baixa
(ambience-space-drone + rumble-bass + heartbeat-single lento) e fica assim até o fim; antes da revelação cai à metade
e abafa, some 0,3 s e volta com o hit mais alto (impact-trailer) em "A"; na L16 a caixinha do começo volta por cima.
Ducking sob cada fala (rampa de 5 quadros). Fim: ganho para ~−18 LUFS e limitador (pico real ≤ −1 dBTP).
uso: python3 -I som_galio.py <timeline.json> <pasta_sfx> <saida.wav> <copia.wav> <lista.txt>"""
import json, re, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
tl = json.load(open(sys.argv[1])); PASTA = sys.argv[2]; DUR = tl["dur"]; N = int(round(DUR * SR)); P = tl["planos"]; L = {l["id"]: l for l in tl["linhas"]}; I = tl["trilha"]
t = np.arange(N) / SR
def carrega(nome):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{PASTA}/{nome}.wav", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64); return x / (np.abs(x).max() + 1e-9)
def laco(x, n, xf=0.6):
    k = int(xf * SR); out = x.copy()
    while len(out) < n:
        a = np.linspace(0, 1, k)[:, None]; out = np.concatenate([out[:-k], out[-k:] * (1 - a) + x[:k] * a, x[k:]])
    return out[:n]
def rampa(a, b, r=5 / 30): return np.clip((t - a) / r, 0, 1) * np.clip((b - t) / r, 0, 1)
def rms(x): return np.sqrt((x ** 2).mean() + 1e-12)
mix = np.zeros((N, 2)); usados = []
def poe(x, em, g, nota, nome, dur=None):
    if dur: n = int(dur * SR); x = x[:n].copy(); f = min(int(0.2 * SR), len(x)); x[-f:] *= np.linspace(1, 0, f)[:, None]
    i = int(max(0, em) * SR); x = x[: max(0, N - i)]; mix[i:i + len(x)] += x * g; usados.append((em, nome, nota))

fala = np.zeros(N)
for l in tl["linhas"]: fala = np.maximum(fala, rampa(l["t0"] - 5 / 30, l["t1"] + 0.1 + 5 / 30))
T15 = L[15]["t0"]
duck = 1 - 0.55 * fala
# ---------- (1) ambiência baixa o vídeo inteiro ----------
amb = laco(carrega("ambience-wind-hum"), N); amb /= rms(amb) * 6
mix += amb * 0.22 * (duck * 0.5 + 0.5)[:, None]; usados.append((0, "ambience-wind-hum", "ambiência: ar de sala, baixo, o vídeo inteiro"))
# ---------- (0) trilha: caixinha leve (L1–L9 e L16) e tensão baixa (L10 em diante) ----------
trilha = np.zeros((N, 2)); tique = carrega("camera-click"); brilho = carrega("shimmer-touch"); bat = carrega("heartbeat-single")
passo = 60 / 126 / 2; DESENHO = [1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0]
def caixinha(a, b, g):
    n = 0; x = a
    while x < b:
        i = int(x * SR); c = tique[: max(0, N - i)]; trilha[i:i + len(c)] += c * (0.2 if n % 2 else 0.34) * g
        if DESENHO[n % 16]: s = brilho[: max(0, N - i)]; trilha[i:i + len(s)] += s * (0.5 if n % 16 == 0 else 0.3) * g
        n += 1; x += passo
caixinha(0, I["tensa"] - 0.15, 1.0); caixinha(I["volta"], DUR - 0.2, 0.7)
pad = laco(carrega("ambience-space-drone"), N); pad /= rms(pad) * 6; grave = laco(carrega("rumble-bass"), N, 1.0); grave /= rms(grave) * 6
tensa = np.clip((t - I["tensa"]) / 0.5, 0, 1)
trilha += (pad * 1.0 + grave * 0.5) * tensa[:, None]
x = I["tensa"]
while x < DUR - 0.5:
    i = int(x * SR); b = bat[: max(0, N - i)]; trilha[i:i + len(b)] += b * 0.5; x += 60 / 63
niv = np.ones(N) * 0.8
niv *= 1 - 0.5 * np.clip((t - (T15 - 1.2)) / 0.2, 0, 1) * (t < T15)         # antes da revelação: cai à metade
niv *= 1 - np.clip((t - (T15 - 0.3)) / 0.03, 0, 1) * (t < T15)              # some 0,3 s
trilha *= (niv * duck)[:, None]
ab = (t >= T15 - 1.2) & (t < T15)                                           # abafada antes do payoff
sos = signal.butter(2, 420, btype="low", fs=SR, output="sos"); abaf = signal.sosfilt(sos, trilha, axis=0); trilha[ab] = abaf[ab]
mix += trilha * 0.8
usados += [(0, "camera-click", f"trilha: mecanismo da caixinha (colcheias a 126 bpm) até {I['tensa']:.2f} s e de novo a partir de {I['volta']:.2f} s"), (0, "shimmer-touch", "trilha: brilho da caixinha (desenho de 8 tempos), mesmos trechos"),
           (I["tensa"], "ambience-space-drone", "trilha tensa: pad baixo em laço, até o fim"), (I["tensa"], "rumble-bass", "trilha tensa: grave em laço, até o fim"), (I["tensa"], "heartbeat-single", "trilha tensa: pulso lento a 63 bpm, até o fim")]
# ---------- (2) efeitos e (3) transições ----------
cache = {}
for s in tl["sfx"]:
    x = cache.setdefault(s["som"], carrega(s["som"]))
    poe(x, s["t"], s["vol"] * 0.5, s["nota"], s["som"], s.get("dur"))
# 0,3 s antes da revelação: tudo cala (caudas de SFX inclusive)
mix *= (1 - rampa(T15 - 0.3, T15 - 0.005, 0.03))[:, None]
# o hit da revelação é o pico mais alto do vídeo
jan = (t >= T15) & (t < T15 + 0.6); fora = np.abs(mix[~jan]).max(); dentro = np.abs(mix[jan]).max()
if fora > dentro * 0.62: mix[~jan] = np.tanh(mix[~jan] / (dentro * 0.62)) * dentro * 0.62   # joelho suave só nos picos fora da revelação (compressão, não síntese)
tmp = sys.argv[3] + ".tmp.wav"; wavfile.write(tmp, SR, (np.clip(mix / (np.abs(mix).max() + 1e-9) * 0.5, -1, 1) * 32767).astype(np.int16))
def lufs(arq):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", arq, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
g = 1.0
for _ in range(4):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={g:.5f},aresample=192000,alimiter=limit=0.80:attack=2:release=50:level=disabled,aresample={SR}", "-c:a", "pcm_s16le", sys.argv[3]], check=True)
    i0, _ = lufs(sys.argv[3]); g *= 10 ** ((-18.0 - i0) / 20)
subprocess.run(["rm", "-f", tmp]); subprocess.run(["cp", sys.argv[3], sys.argv[4]])
i1, tp = lufs(sys.argv[3])
def ts(x): return f"{int(x // 60)}:{x % 60:05.2f}"
with open(sys.argv[5], "w") as f:
    f.write(f"SFX e sons usados no stem do Short galio (só arquivos gravados de estudio/sfx; nada sintetizado)\nstem: {DUR:.3f} s · {i1:.1f} LUFS integrado · pico real {tp:.1f} dBTP · trilha some em {ts(T15 - 0.3)}, hit da revelação em {ts(T15)}\n\n")
    for em, nome, nota in sorted(usados): f.write(f"{nome} @ {ts(max(0, em))} — {nota}\n")
y = wavfile.read(sys.argv[3])[1].astype(np.float64) / 32768
def pk(a, b): return np.abs(y[int(a * SR):int(b * SR)]).max()
print(f"stem {len(y) / SR:.3f} s · {i1:.1f} LUFS · pico real {tp:.1f} dBTP · pico na revelação {pk(T15, T15 + 0.6):.3f} × resto {max(pk(0, T15), pk(T15 + 0.6, DUR)):.3f} · {len(usados)} entradas")
