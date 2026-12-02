#!/usr/bin/env python3
"""Stem de CHUVA + INSTRUMENTO + SFX do Short "chuva", montado SÓ com arquivos gravados de estudio/sfx (nenhum som
sintetizado: aqui só há ganho, corte, laço, fade, filtro de abafar e limitador). Camadas: (1) a chuva (ambience-rain)
é a base o vídeo inteiro e segue a força da chuva na imagem (afina na L4, quase some na L5, volta no máximo na L6);
(2) um efeito por ação; (3) whoosh começando 3 quadros antes de cada corte. O "instrumento" (pad ambience-space-drone +
pulso heartbeat-single + sino shimmer-touch) entra no fim da L8, está cheio na L9 e cresce até a L14; antes da
revelação cai à metade e abafa, some 0,3 s e a revelação entra com o hit mais alto (impact-trailer) em "No"; dali em
diante fica só a chuva. Ducking sob cada fala (rampa de 5 quadros). Fim: ganho para ~−18 LUFS e limitador (≤ −1 dBTP).
uso: python3 -I som_chuva.py <timeline.json> <pasta_sfx> <saida.wav> <copia.wav> <lista.txt>"""
import json, re, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
tl = json.load(open(sys.argv[1])); PASTA = sys.argv[2]; DUR = tl["dur"]; N = int(round(DUR * SR)); P = tl["planos"]; L = {l["id"]: l for l in tl["linhas"]}; I = tl["instrumento"]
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
# ---------- (1) a chuva: base rítmica o vídeo inteiro ----------
forca = np.interp(t, np.arange(len(tl["chuva"])) / 20, tl["chuva"])
k = int(0.25 * SR); forca = np.convolve(forca, np.ones(k) / k, mode="same")
chuva = laco(carrega("ambience-rain"), N); chuva /= rms(chuva) * 6
mix += chuva * ((0.07 + 0.93 * forca) * (1 - 0.3 * fala) * np.where(t >= T15, 1.25, 1.0))[:, None]
usados.append((0, "ambience-rain", "base: chuva em laço o vídeo inteiro; afina na L4, quase some na L5, volta no máximo na L6; depois da revelação fica só ela"))
# ---------- (0) o instrumento: entra no fim da L8, cheio na L9, cresce até a L14 ----------
niv = np.interp(t, [0, I["entra"], I["cheio"], I["pico"], T15 - 1.2], [0, 0, 0.4, 1.0, 1.0])
niv *= 1 - 0.5 * np.clip((t - (T15 - 1.2)) / 0.2, 0, 1)            # antes da revelação: cai à metade
niv *= 1 - np.clip((t - (T15 - 0.3)) / 0.03, 0, 1)                 # some 0,3 s antes e não volta (só chuva)
duck = 1 - 0.55 * fala
pad = laco(carrega("ambience-space-drone"), N); pad /= rms(pad) * 6
inst = pad * 0.9
bat = carrega("heartbeat-single"); sino = carrega("shimmer-touch"); passo = 60 / 84; n = 0; x = I["entra"]
while x < T15 - 0.35:
    i = int(x * SR); g = np.interp(x, [I["entra"], I["pico"]], [0.35, 1.0])
    b = bat[: max(0, N - i)]; inst[i:i + len(b)] += b * 0.5 * g
    if n % 4 == 0: s = sino[: max(0, N - i)]; inst[i:i + len(s)] += s * 0.22 * g
    n += 1; x += passo
inst *= (niv * duck)[:, None]
ab = (t >= T15 - 1.2) & (t < T15)                                  # abafado antes do payoff
sos = signal.butter(2, 420, btype="low", fs=SR, output="sos"); abaf = signal.sosfilt(sos, inst, axis=0); inst[ab] = abaf[ab]
mix += inst * 0.9
usados += [(I["entra"], "ambience-space-drone", f"instrumento: pad em laço, entra aqui, cheio em {I['cheio']:.2f} s, pico em {I['pico']:.2f} s, some em {T15 - 0.3:.2f} s"), (I["entra"], "heartbeat-single", "instrumento: pulso a 84 bpm, crescendo até a L14"), (I["entra"], "shimmer-touch", "instrumento: sino a cada 4 pulsos")]
# ---------- (2) efeitos e (3) transições ----------
cache = {}
for s in tl["sfx"]:
    x = cache.setdefault(s["som"], carrega(s["som"]))
    poe(x, s["t"], s["vol"] * 0.5, s["nota"], s["som"], s.get("dur"))
# 0,3 s antes da revelação: tudo que não é chuva cala (caudas de SFX inclusive) — a chuva segue
sem = mix - chuva * ((0.07 + 0.93 * forca) * (1 - 0.3 * fala) * np.where(t >= T15, 1.25, 1.0))[:, None]
corta = 1 - rampa(T15 - 0.3, T15 - 0.005, 0.03)
mix = mix - sem * (1 - corta)[:, None]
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
    f.write(f"SFX e sons usados no stem do Short chuva (só arquivos gravados de estudio/sfx; nada sintetizado)\nstem: {DUR:.3f} s · {i1:.1f} LUFS integrado · pico real {tp:.1f} dBTP · instrumento some em {ts(T15 - 0.3)}, hit da revelação em {ts(T15)}\n\n")
    for em, nome, nota in sorted(usados): f.write(f"{nome} @ {ts(max(0, em))} — {nota}\n")
y = wavfile.read(sys.argv[3])[1].astype(np.float64) / 32768
def pk(a, b): return np.abs(y[int(a * SR):int(b * SR)]).max()
print(f"stem {len(y) / SR:.3f} s · {i1:.1f} LUFS · pico real {tp:.1f} dBTP · pico na revelação {pk(T15, T15 + 0.6):.3f} × resto {max(pk(0, T15), pk(T15 + 0.6, DUR)):.3f} · {len(usados)} entradas")
