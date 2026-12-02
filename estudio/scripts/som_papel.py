#!/usr/bin/env python3
"""Stem de TRILHA + AMBIÊNCIA + SFX do Short "papel", montado SÓ com arquivos gravados de estudio/sfx (nenhum som
sintetizado: aqui só há ganho, corte, laço, fade, filtro de abafar e limitador; nenhum footstep-*). Camadas: (1)
ambiência baixa o vídeo inteiro (ar de sala na mesa, vento na torre, drone no espaço); (2) um efeito por ação; (3)
whoosh começando 3 quadros antes de cada corte. Trilha: grave contínuo e baixo, sem percussão (rumble-bass +
ambience-space-drone em laço), de 0 s até o ÚLTIMO quadro; sobe um degrau a cada marco de dobras e ganha a camada
espacial na L9; pouco antes da revelação cai à METADE e abafa (não some) e volta inteira, de uma vez, com o hit mais
alto (impact-trailer) em "Mas"; na L16 desce ao nível do começo, sem silêncio, para o loop emendar sem corte de som.
Ducking sob cada fala (rampa de 5 quadros). Fim: ganho para ~−18 LUFS e limitador (pico real ≤ −1 dBTP).
uso: python3 -I som_papel.py <timeline.json> <pasta_sfx> <saida.wav> <copia.wav> <lista.txt>"""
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
duck = 1 - 0.6 * fala
T9, T16 = L[9]["t0"], P["p16"]
def faixa(a, b, r=0.4): return rampa(a, b, r)
# ---------- (1) ambiência baixa ----------
sala = laco(carrega("ambience-wind-hum"), N); sala /= rms(sala) * 6
vento = laco(carrega("ambience-wind"), N); vento /= rms(vento) * 6
drone = laco(carrega("ambience-space-drone"), N); drone /= rms(drone) * 6
amb = sala * 0.2 * (faixa(-1, P["p06"]) + faixa(T15 - 0.3, DUR + 1, 0.3))[:, None] + vento * 0.22 * faixa(P["p06"], T9 + 1.0)[:, None] + drone * 0.2 * faixa(T9, T15, 0.3)[:, None]
amb *= (duck * 0.5 + 0.5)[:, None]
usados += [(0, "ambience-wind-hum", f"ambiência: ar de sala (mesa) de 0 s até {P['p06']:.2f} s e de {T15 - 0.3:.2f} s até o último quadro, no mesmo nível"), (P["p06"], "ambience-wind", f"ambiência: vento (torre e céu) até {T9 + 1.0:.2f} s"), (T9, "ambience-space-drone", f"ambiência: espaço até {T15:.2f} s")]
# ---------- (0) trilha: grave contínuo, sem percussão, sobe a cada degrau de dobras ----------
grave = laco(carrega("rumble-bass"), N, 1.0); grave /= rms(grave) * 6
BASE = 0.42
niv = np.full(N, BASE)
for d in I["degraus"]: niv += 0.085 * np.clip((t - d) / 0.5, 0, 1)
volta = np.clip((t - T16) / max(0.4, DUR - 0.3 - T16), 0, 1)                 # na linha 16 a trilha desce de volta ao nível do começo
niv = niv + (BASE - niv) * volta
niv *= 1 - 0.5 * np.clip((t - (T15 - 1.2)) / 0.2, 0, 1) * (t < T15)         # pouco antes da revelação: cai à METADE (não some)
espaco = 0.5 + 0.5 * np.clip((t - T9) / 0.8, 0, 1) * (1 - volta)
trilha = (grave * 1.0 + drone * 0.55 * espaco[:, None]) * (niv * duck)[:, None]
ab = (t >= T15 - 1.2) & (t < T15)                                           # e fica abafada até o payoff
sos = signal.butter(2, 420, btype="low", fs=SR, output="sos"); abaf = signal.sosfilt(sos, trilha, axis=0); trilha[ab] = abaf[ab]
mix += trilha * 0.9 + amb                                                   # trilha e ambiência seguem até o último quadro (o loop não corta)
usados += [(0, "rumble-bass", f"trilha: grave contínuo em laço de 0 s até o último quadro; sobe a cada degrau de dobras, cai à metade e abafa de {T15 - 1.2:.2f} s até {T15:.2f} s, volta inteira no payoff e desce ao nível do começo na linha 16"), (0, "ambience-space-drone", f"trilha: camada de pad de 0 s até o último quadro; dobra de volume na virada ({T9:.2f} s) e volta ao nível do começo na linha 16")]
# ---------- (2) efeitos e (3) transições ----------
cache = {}
for s in tl["sfx"]:
    x = cache.setdefault(s["som"], carrega(s["som"]))
    poe(x, s["t"], s["vol"] * 0.5, s["nota"], s["som"], s.get("dur"))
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
    f.write(f"SFX e sons usados no stem do Short papel (só arquivos gravados de estudio/sfx; nada sintetizado)\nstem: {DUR:.3f} s · {i1:.1f} LUFS integrado · pico real {tp:.1f} dBTP · trilha à metade de {ts(T15 - 1.2)} a {ts(T15)}, hit da revelação em {ts(T15)}, trilha e ambiência até o último quadro\n\n")
    for em, nome, nota in sorted(usados): f.write(f"{nome} @ {ts(max(0, em))} — {nota}\n")
y = wavfile.read(sys.argv[3])[1].astype(np.float64) / 32768
def pk(a, b): return np.abs(y[int(a * SR):int(b * SR)]).max()
def rm(a, b): return 20 * np.log10(np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
print(f"stem {len(y) / SR:.3f} s · {i1:.1f} LUFS · pico real {tp:.1f} dBTP · pico na revelação {pk(T15, T15 + 0.6):.3f} × resto {max(pk(0, T15), pk(T15 + 0.6, DUR)):.3f} · {len(usados)} entradas")
print(f"RMS: começo 0,3–1,3 s {rm(0.3, 1.3):.1f} dB · antes da queda {rm(T15 - 2.4, T15 - 1.3):.1f} dB · queda {rm(T15 - 0.9, T15 - 0.05):.1f} dB · fim (último 1 s) {rm(DUR - 1.0, DUR):.1f} dB · últimos 0,2 s {rm(DUR - 0.2, DUR):.1f} dB")
