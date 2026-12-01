# Trilha e SFX do Short "E se você cavasse um buraco até o OUTRO LADO da Terra?" (sintetizados aqui, nota por nota,
# sem amostras de terceiros). Pulso constante (bumbo em todo tempo) em Mi menor (Em - C - G - D); no loop (t0 da última
# fala) a harmonia volta ao acorde da abertura (Em), que emenda com o frame 0. Normalizada em -14 LUFS (o vídeo toca a
# 0,07 sob a fala ≈ -23 dB da voz, e 0,12 nas pausas).
# uso: python som_buraco.py <pasta_public> <duração do vídeo em s> <t0 do loop em s>
import os, re, subprocess, sys, wave
import numpy as np
from scipy import signal

SR = 48000
pub, DUR, T_LOOP = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
rr = np.random.default_rng(97)
def grava(arq, x):
    with wave.open(arq, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def lufs(arq):
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", arq, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, btype="low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, btype="high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], btype="band", fs=SR, output="sos"), x)
def tt(d): return np.arange(int(d * SR)) / SR
def norm(x, pico=0.9): return x * (pico / (np.abs(x).max() + 1e-12))
def fade(x, a=0.003, b=0.02):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def serra(f, d):
    t = tt(d); return 2 * ((f * t) % 1) - 1
def env(d, a, r):
    t = tt(d); return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)

n = int(round(DUR * SR)); mus = np.zeros(n)
def soma(x, t0, g):
    i = int(round(t0 * SR)); m = min(len(x), n - i)
    if m > 0: mus[i:i + m] += g * x[:m]
ACORDES = [(40, 43, 47), (36, 40, 43), (43, 47, 50), (38, 42, 45)]  # Em C G D
BPM = 112.0; beat = 60 / BPM; compasso = 4 * beat
# compassos da parte principal (0 → loop) e do loop (recomeça em Em no t0 da última fala)
secoes = [(0.0, T_LOOP), (T_LOOP, DUR)]
for s0, s1 in secoes:
    c, t0 = 0, s0
    while t0 < s1 - 0.05:
        d = min(compasso, s1 - t0)
        raiz, terca, quinta = ACORDES[c % 4]
        pad = sum(serra(hz(m) * 1.003, d) + serra(hz(m) * 0.997, d) for m in (raiz + 12, terca + 12, quinta + 12, raiz + 24))
        soma(lp(pad, 2200) * env(d, 0.25, 0.2), t0, 0.045)
        for k in range(int(round(d / beat))):
            tb = tt(0.22); kick = np.sin(2 * np.pi * (48 + 70 * np.exp(-tb / 0.03)) * tb) * np.exp(-tb / 0.1)
            soma(kick, t0 + k * beat, 0.24)  # pulso constante: bumbo em todo tempo
            th = tt(0.05); soma(hp(rr.standard_normal(len(th)), 6500) * np.exp(-th / 0.012), t0 + k * beat + beat / 2, 0.05)
            b = lp(serra(hz(raiz - 12), beat * 0.45), 800) * env(beat * 0.45, 0.01, 0.06)
            soma(b, t0 + k * beat + beat / 2, 0.08)
            nota = [raiz + 24, quinta + 24, terca + 36, quinta + 24][k % 4]
            tn = tt(beat * 0.9); f0 = hz(nota)
            soma((np.sin(2 * np.pi * f0 * tn) + 0.3 * np.sin(4 * np.pi * f0 * tn)) * np.exp(-tn / 0.18) * np.minimum(1, tn / 0.004), t0 + k * beat, 0.07)
        c += 1; t0 += compasso
mus = hp(mus, 100, 2); mus = np.tanh(1.1 * mus) / np.tanh(1.1)
os.makedirs(f"{pub}/musica", exist_ok=True)
arq = f"{pub}/musica/buraco-trilha.wav"
grava(arq, fade(mus, 0.004, 0.05)); I, _ = lufs(arq)
mus *= 10 ** ((-14 - I) / 20); mus = np.clip(mus, -10 ** (-1.5 / 20), 10 ** (-1.5 / 20))
grava(arq, fade(mus, 0.004, 0.05))
print(f"música: {DUR:.3f} s · {BPM} BPM · volta a Em em {T_LOOP:.2f} s · {lufs(arq)}")

def varre(d, f0, f1, curva=1.6):
    t = tt(d); x = rr.standard_normal(len(t)); y = np.zeros(len(t)); b = 18
    for k in range(b):
        a0, c0 = k * len(t) // b, (k + 1) * len(t) // b; fc = f0 * (f1 / f0) ** ((k + 0.5) / b)
        y[a0:c0] = bp(x[a0:c0], fc * 0.7, min(fc * 1.4, 20000))
    return y * np.clip(np.sin(np.pi * t / t[-1]), 0, None) ** curva
d = f"{pub}/sfx/buraco"; os.makedirs(d, exist_ok=True)
t = tt(0.07)
grava(f"{d}/tick.wav", fade(norm(np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.012) + 0.4 * hp(rr.standard_normal(len(t)), 4000) * np.exp(-t / 0.004), 0.7), 0.0005, 0.01))
grava(f"{d}/whoosh.wav", fade(norm(varre(0.3, 500, 4200), 0.7), 0.002, 0.03))
grava(f"{d}/sobe.wav", fade(norm(varre(0.45, 400, 6000, 1.0), 0.6), 0.002, 0.04))
t = tt(1.0)  # impacto do frame 0: pá batendo na terra + grave
boom = np.sin(2 * np.pi * (42 + 80 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.3) + 0.5 * lp(rr.standard_normal(len(t)), 1800) * np.exp(-t / 0.06)
grava(f"{d}/boom.wav", fade(norm(np.tanh(1.4 * boom)), 0.001, 0.12))
t = tt(0.35)  # torrões de terra
te = sum(lp(rr.standard_normal(len(t)), 1500) * np.exp(-np.maximum(0, t - o) / 0.02) * (t >= o) for o in (0, 0.07, 0.15, 0.22))
grava(f"{d}/terra.wav", fade(norm(te, 0.55), 0.001, 0.03))
t = tt(1.4)  # queda: vento subindo
grava(f"{d}/queda.wav", fade(norm(varre(1.4, 200, 2500, 0.8), 0.6), 0.05, 0.1))
t = tt(1.4)
hit = np.sin(2 * np.pi * (42 + 150 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.35) + 0.6 * bp(rr.standard_normal(len(t)), 1200, 7000) * np.exp(-t / 0.04)
grava(f"{d}/hit.wav", fade(norm(np.tanh(1.6 * hit), 0.95), 0.001, 0.15))
t = tt(0.6)
grava(f"{d}/pim.wav", fade(norm(np.sin(2 * np.pi * 1320 * t) * np.exp(-t / 0.15) + 0.4 * np.sin(2 * np.pi * 1980 * t) * np.exp(-t / 0.1), 0.55), 0.002, 0.06))
t = tt(0.5)  # descartado (China): "bop" grave descendo
grava(f"{d}/nao.wav", fade(norm(np.sin(2 * np.pi * (330 * np.exp(-t / 0.25) + 110) * t) * np.exp(-t / 0.2), 0.6), 0.002, 0.05))
t = tt(1.0)  # túnel acendendo
ac = sum(a * np.sin(2 * np.pi * f * (1 + 0.4 * t) * t) for f, a in [(440, 1), (660, 0.5), (880, 0.3)]) * np.minimum(1, t / 0.6) * np.exp(-np.maximum(0, t - 0.6) / 0.15)
grava(f"{d}/acende.wav", fade(norm(ac, 0.5), 0.01, 0.06))
t = tt(0.9)  # relógio corrigindo (rolagem de números)
rl = sum(np.sin(2 * np.pi * 2200 * (t - o)) * np.exp(-np.maximum(0, t - o) / 0.01) * (t >= o) for o in np.arange(0, 0.8, 0.05))
grava(f"{d}/rola.wav", fade(norm(rl, 0.5), 0.001, 0.04))
t = tt(0.8)  # gravidade invertendo: "vuum" que vira
iv = np.sin(2 * np.pi * (90 + 260 * np.abs(np.cos(np.pi * t / 0.8))) * t) * np.sin(np.pi * t / 0.8)
grava(f"{d}/inverte.wav", fade(norm(iv, 0.65), 0.01, 0.06))
t = tt(1.0)  # freio: vento descendo
grava(f"{d}/freia.wav", fade(norm(varre(1.0, 3000, 250, 1.0), 0.55), 0.01, 0.1))
t = tt(0.9)  # mar
grava(f"{d}/mar.wav", fade(norm(lp(rr.standard_normal(len(t)), 1200) * np.sin(np.pi * t / 0.9) ** 2, 0.5), 0.05, 0.1))
print("sfx: tick, whoosh, sobe, boom, terra, queda, hit, pim, nao, acende, rola, inverte, freia, mar")
