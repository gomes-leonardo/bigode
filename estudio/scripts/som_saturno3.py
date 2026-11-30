# Trilha de fundo do Saturno v3 (skill edicao-shorts-dark, passo 6; pedido do Studio: trilha baixa, sem copyright, por
# volta de -20 dB sob a voz e sem silêncio absoluto). Sintetizada aqui, nota por nota (sem amostras de terceiros).
# Mesmo clima da v2 (Mi menor, Em - C - G - D, 16 compassos que fecham com o vídeo e emendam no começo), mas com o
# corpo nos médios (pad em 260-1000 Hz, arpejo em 520-1300 Hz, chimbal suave): a trilha da v2 era quase toda grave e
# sumia no alto-falante de celular, deixando as pausas mudas. Passa-alta em 110 Hz; normalizada em -14 LUFS (o vídeo
# toca a 0,10 sob a fala = -20 dB da voz, e a 0,16 nas pausas).
# uso: python som_saturno3.py <pasta_public> [duração do vídeo em s, padrão 976/30]
import os, re, subprocess, sys, wave
import numpy as np
from scipy import signal

SR = 48000
pub = sys.argv[1]
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 976 / 30
rr = np.random.default_rng(31)
def grava(arq, x):
    with wave.open(arq, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def lufs(arq, filtro=None):
    af = (filtro + ",") if filtro else ""
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", arq, "-af", af + "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, btype="low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, btype="high", fs=SR, output="sos"), x)
def tt(d): return np.arange(int(d * SR)) / SR
def fade(x, a=0.004, b=0.004):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb)
    return x

COMP = 16
BPM = COMP * 4 * 60 / DUR
beat = 60 / BPM; dur = COMP * 4 * beat
n = int(round(dur * SR)); mus = np.zeros(n)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def soma(x, t0, ganho):
    i = int(round(t0 * SR)); m = min(len(x), n - i)
    if m > 0: mus[i:i + m] += ganho * x[:m]
def serra(f, d):
    t = tt(d); return 2 * ((f * t) % 1) - 1
def env(d, a, r):
    t = tt(d); return np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
ACORDES = [(52, 55, 59), (48, 52, 55), (55, 59, 62), (50, 54, 57)]  # Em C G D (MIDI)
for c in range(COMP):
    raiz, terca, quinta = ACORDES[c % 4]
    t0 = c * 4 * beat
    # pad nos médios (oitava 4-5), duas serras levemente desafinadas por nota, filtrado em 2,4 kHz
    pad = np.zeros(int(4 * beat * SR))
    for m in (raiz + 12, terca + 12, quinta + 12, raiz + 24):
        pad += serra(hz(m) * 1.003, 4 * beat) + serra(hz(m) * 0.997, 4 * beat)
    pad = lp(pad, 2400) * env(4 * beat, 0.35, 0.3)
    soma(pad, t0, 0.05)
    # arpejo dedilhado (seno + 2º harmônico, ataque curto), colcheias, em todos os compassos
    seq = [raiz + 24, quinta + 24, terca + 24, quinta + 24, raiz + 36, quinta + 24, terca + 24, quinta + 12]
    for k in range(8):
        t = tt(beat / 2 * 1.6); f0 = hz(seq[k])
        nota = (np.sin(2 * np.pi * f0 * t) + 0.35 * np.sin(4 * np.pi * f0 * t)) * np.exp(-t / 0.16) * np.minimum(1, t / 0.004)
        soma(nota, t0 + k * beat / 2, 0.11 if k % 2 == 0 else 0.08)
    # baixo leve com harmônicos (audível também no celular), semínimas
    for k in range(4):
        b = lp(serra(hz(raiz - 12), beat * 0.9), 900) * env(beat * 0.9, 0.01, 0.08)
        soma(b, t0 + k * beat, 0.09)
    # bumbo suave nos tempos 1 e 3, chimbal leve nos contratempos
    for k in range(4):
        if k in (0, 2):
            tb = tt(0.2); kick = np.sin(2 * np.pi * (50 + 60 * np.exp(-tb / 0.03)) * tb) * np.exp(-tb / 0.09)
            soma(kick, t0 + k * beat, 0.22)
        th = tt(0.05); hat = hp(rr.standard_normal(len(th)), 6500) * np.exp(-th / 0.014)
        soma(hat, t0 + k * beat + beat / 2, 0.05)
mus = hp(mus, 110, 2)
mus = np.tanh(1.1 * mus) / np.tanh(1.1)
os.makedirs(f"{pub}/musica", exist_ok=True)
arq = f"{pub}/musica/saturno3-trilha.wav"
grava(arq, fade(mus))
I, _ = lufs(arq)
mus *= 10 ** ((-14 - I) / 20)
mus = np.clip(mus, -10 ** (-1.5 / 20), 10 ** (-1.5 / 20))
grava(arq, fade(mus))
cheio = lufs(arq)
cel = lufs(arq, "highpass=f=300:poles=2,highpass=f=300:poles=2")
print(f"música: {dur:.3f} s · {BPM:.2f} BPM · {cheio} · só acima de 300 Hz (celular): {cel[0]} LUFS")
