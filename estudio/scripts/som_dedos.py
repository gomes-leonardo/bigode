#!/usr/bin/env python3
"""Stem de TRILHA + AMBIÊNCIA + SFX do Short "dedos", montado SÓ com arquivos gravados de estudio/sfx (nenhum som
sintetizado: aqui só há ganho, corte, laço, fade, filtro e limitador; nenhum footstep-*). Camadas: (1) ambiência baixa o
vídeo inteiro (ambience-wind-hum, no mesmo nível do primeiro ao último quadro); (2) um efeito por ação; (3) whoosh
começando 3 quadros antes de cada corte (whoosh-tunnel no zoom-out e no corte largo). Trilha calma e aberta: pad
(ambience-space-drone em laço) + pulso lento (heartbeat-single a cada 1,6 s); a cada passo do zoom entra uma camada
(grave, motor abafado, ar, brilho do pad, pulso dobrado); na linha 11 ela quase some, fica quase inaudível na linha 12,
segue abafada e à metade até a revelação e volta CHEIA, de uma vez, com o hit mais alto (impact-trailer) no "E" da
linha 16; na última linha as camadas saem e sobra o nível do começo, sem silêncio, até o último quadro (o loop emenda).
Ducking sob cada fala (rampa de 5 quadros). Fim: ganho para ~−18 LUFS e limitador (pico real ≤ −1 dBTP).
uso: python3 -I som_dedos.py <timeline.json> <pasta_sfx> <saida.wav> <copia.wav> <lista.txt>"""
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
duck = 1 - 0.6 * fala
T15 = I["revela"]        # primeira palavra da revelação ("E")
T16 = I["loop"]          # corte para a última linha (loop)
T11, T12, T13 = L[11]["t0"], I["some"], L[13]["t0"]
def passa(x, f, tipo): return signal.sosfilt(signal.butter(2, f, btype=tipo, fs=SR, output="sos"), x, axis=0)
def norm(x, k=6): return x / (rms(x) * k)
# ---------- (1) ambiência baixa o vídeo inteiro, no mesmo nível ----------
tom = norm(laco(carrega("ambience-wind-hum"), N))
amb = tom * 0.2 * (duck * 0.4 + 0.6)[:, None]
usados += [(0, "ambience-wind-hum", "ambiência: tom de sala baixo, de 0 s até o último quadro, no mesmo nível")]
# ---------- (0) trilha: pad + pulso lento; uma camada a cada passo do zoom ----------
drone = norm(laco(carrega("ambience-space-drone"), N))
grave = norm(laco(carrega("rumble-bass"), N, 1.0))
motor = norm(passa(laco(carrega("ambience-space-engine"), N), 320, "low"))
ar = norm(passa(laco(carrega("ambience-wind"), N), 1800, "high"))
brilho = norm(passa(drone, 900, "high"))
bat = carrega("heartbeat-single"); bat = passa(bat, 260, "low"); bat /= np.abs(bat).max() + 1e-9
pulso = np.zeros((N, 2)); dobro = np.zeros((N, 2))
for k in range(int(DUR / 1.6) + 1):
    for alvo, em, g in ((pulso, 0.02 + k * 1.6, 1.0), (dobro, 0.82 + k * 1.6, 0.7)):
        i = int(em * SR); x = bat[: max(0, N - i)]; alvo[i:i + len(x)] += x * g
C = I["camadas"]
volta = np.clip((t - T16) / max(0.4, (DUR - T16) * 0.55), 0, 1)             # na última linha as camadas saem: sobra o nível do começo
def entra(c): return np.clip((t - c) / 0.6, 0, 1) * (1 - volta)
trilha = drone * 0.5 + pulso * 0.55
trilha += grave * (0.34 * entra(C[0]))[:, None] + motor * (0.3 * entra(C[1]))[:, None] + ar * (0.2 * entra(C[2]))[:, None]
trilha += brilho * (0.26 * entra(C[3]))[:, None] + drone * (0.22 * entra(C[4]))[:, None] + dobro * (0.5 * entra(C[5]))[:, None]
niv = np.ones(N)
niv = np.where(t >= T11, 1 - 0.85 * np.clip((t - T11) / max(0.5, T12 - T11), 0, 1), niv)   # linha 11: quase some
niv = np.where(t >= T13 - 0.2, 0.15 + 0.35 * np.clip((t - (T13 - 0.2)) / max(1.0, T15 - T13), 0, 1), niv)  # linhas 13–15: volta só até a metade
niv = np.where(t >= T15, 1.0, niv)                                           # revelação: volta cheia, de uma vez
ab = (t >= T12) & (t < T15)
trilha[ab] = passa(trilha, 420, "low")[ab]                                   # abafada do quase-silêncio até o payoff
trilha *= (niv * duck)[:, None]
mix += trilha * 0.9 + amb                                                   # trilha e ambiência seguem até o último quadro (o loop não corta)
usados += [(0, "ambience-space-drone", f"trilha: pad calmo em laço de 0 s até o último quadro; quase some em {T11:.2f}–{T12:.2f} s, quase inaudível na linha 12, abafada e à metade até {T15:.2f} s, volta cheia no payoff e fica no nível do começo na última linha"),
           (0.02, "heartbeat-single", "trilha: pulso lento, uma batida abafada a cada 1,6 s, de 0 s até o último quadro"),
           (C[0], "rumble-bass", "trilha: camada 1 (grave), entra com o zoom na pele"), (C[1], "ambience-space-engine", "trilha: camada 2 (motor abafado), entra nas células"),
           (C[2], "ambience-wind", "trilha: camada 3 (ar, só agudos), entra nas moléculas"), (C[3], "ambience-space-drone", "trilha: camada 4 (brilho do pad), entra no átomo"),
           (C[4], "ambience-space-drone", "trilha: camada 5 (pad dobrado), entra na nuvem"), (C[5], "heartbeat-single", "trilha: camada 6 (pulso dobrado), entra nas duas nuvens")]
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
    f.write(f"SFX e sons usados no stem do Short dedos (só arquivos gravados de estudio/sfx; nada sintetizado)\nstem: {DUR:.3f} s · {i1:.1f} LUFS integrado · pico real {tp:.1f} dBTP · trilha quase inaudível de {ts(T12)} a {ts(T13)} e à metade até {ts(T15)}, hit da revelação em {ts(T15)}, trilha e ambiência até o último quadro\n\n")
    for em, nome, nota in sorted(usados): f.write(f"{nome} @ {ts(max(0, em))} — {nota}\n")
y = wavfile.read(sys.argv[3])[1].astype(np.float64) / 32768
def pk(a, b): return np.abs(y[int(a * SR):int(b * SR)]).max()
def rm(a, b): return 20 * np.log10(np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
print(f"stem {len(y) / SR:.3f} s · {i1:.1f} LUFS · pico real {tp:.1f} dBTP · pico na revelação {pk(T15, T15 + 0.6):.3f} × resto {max(pk(0, T15), pk(T15 + 0.6, DUR)):.3f} · {len(usados)} entradas")
print(f"RMS: começo 0,3–1,3 s {rm(0.3, 1.3):.1f} dB · antes da queda {rm(T11 - 1.2, T11 - 0.1):.1f} dB · linha 12 {rm(T12 + 0.3, T13 - 0.3):.1f} dB · antes do payoff {rm(T15 - 1.0, T15 - 0.05):.1f} dB · payoff {rm(T15, T15 + 1.0):.1f} dB · fim (último 1 s) {rm(DUR - 1.0, DUR):.1f} dB · últimos 0,2 s {rm(DUR - 0.2, DUR):.1f} dB")
