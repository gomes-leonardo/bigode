# Som do Short "Você pula em Saturno" v2 (skill edicao-shorts-dark, passo 6), tudo sintetizado (sem licença de terceiros):
# - música de fundo sem letra, Mi menor (Em - C - G - D), 16 compassos que ocupam o vídeo inteiro (33,07 s = 116 BPM) e
#   emendam no começo (loop); clima de queda: pad grave, baixo pulsando, arpejo agudo descendo a partir do compasso 3;
#   normalizada em -14 LUFS para que o volume 0,3 do ducking caia em ~-24 LUFS (faixa -22/-26 da skill) e 0,12 sob a fala;
# - SFX separados: boom (frame 0), whoosh (cortes), queda (assobio descendo), tick (números), vento (rajada), grave
#   (pressão), esmaga (estalo seco), derrete (chiado curto), vapor (sopro que sobe), respingo e hit (banheira), boing
#   (trampolim).
# uso: python som_saturno2.py <pasta_public> [duração do vídeo em s, padrão 992/30]
import os, re, subprocess, sys, wave
import numpy as np
from scipy import signal

SR = 48000
pub = sys.argv[1]
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 992 / 30
rr = np.random.default_rng(23)
def grava(arq, x):
    with wave.open(arq, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def lufs(arq):
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", arq, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], btype="band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, btype="low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, btype="high", fs=SR, output="sos"), x)
def norm(x, pico=0.9): return x * (pico / (np.abs(x).max() + 1e-12))
def fade(x, a=0.003, b=0.02):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def tt(d): return np.arange(int(d * SR)) / SR

# ---------- música ----------
COMP = 16
BPM = COMP * 4 * 60 / DUR
beat = 60 / BPM; dur = COMP * 4 * beat
n = int(round(dur * SR)); mus = np.zeros(n)
def nota(f, d, forma="saw", ataque=0.01, sol=0.25):
    t = tt(d); fase = 2 * np.pi * f * t
    w = (2 * ((f * t) % 1) - 1) if forma == "saw" else np.sin(fase) if forma == "sin" else np.sign(np.sin(fase))
    env = np.minimum(1, t / ataque) * np.exp(-t / sol)
    return w * env
ACORDES = [(52, 55, 59), (48, 52, 55), (55, 59, 62), (50, 54, 57)]  # Em C G D (MIDI)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
for c in range(COMP):
    raiz, terca, quinta = ACORDES[c % 4]
    t0 = c * 4 * beat
    for k in range(8):  # baixo em colcheias
        i = int((t0 + k * beat / 2) * SR); x = nota(hz(raiz - 24 if raiz >= 55 else raiz - 12), beat / 2, "saw", 0.005, 0.11)
        mus[i:i + len(x)] += 0.30 * lp(x, 260)[: n - i]
    pad = sum(nota(hz(m), 4 * beat, "saw", 0.5, 3.0) for m in (raiz + 12, terca + 12, quinta + 12))
    i = int(t0 * SR); mus[i:i + len(pad)] += 0.085 * lp(pad, 1200)[: n - i]
    if c >= 2:  # arpejo agudo (sensação de queda): desce pelo acorde
        seq = [quinta + 24, terca + 24, raiz + 24, quinta + 12]
        for k in range(16):
            i = int((t0 + k * beat / 4) * SR); x = nota(hz(seq[k % 4]), beat / 4, "sq", 0.003, 0.05)
            mus[i:i + len(x)] += 0.04 * lp(x, 2600)[: n - i]
    for k in range(4):  # bumbo nos tempos 1 e 3, chimbal nos contratempos
        if k in (0, 2):
            tb = tt(0.24); kick = np.sin(2 * np.pi * (42 + 70 * np.exp(-tb / 0.03)) * tb) * np.exp(-tb / 0.1)
            i = int((t0 + k * beat) * SR); mus[i:i + len(kick)] += 0.5 * kick[: n - i]
        th = tt(0.05); hat = hp(rr.standard_normal(len(th)), 7000) * np.exp(-th / 0.012)
        i = int((t0 + k * beat + beat / 2) * SR); mus[i:i + len(hat)] += 0.05 * hat[: n - i]
mus = np.tanh(1.2 * mus) / np.tanh(1.2)
os.makedirs(f"{pub}/musica", exist_ok=True)
arq = f"{pub}/musica/saturno2-trilha.wav"
grava(arq, fade(mus, 0.004, 0.004))
I, tp = lufs(arq)
mus *= 10 ** ((-14 - I) / 20)
mus = np.clip(mus, -10 ** (-1.5 / 20), 10 ** (-1.5 / 20))
grava(arq, fade(mus, 0.004, 0.004))
print("música:", round(dur, 3), "s ·", round(BPM, 2), "BPM ·", lufs(arq))

# ---------- SFX ----------
d = f"{pub}/sfx/saturno2"; os.makedirs(d, exist_ok=True)
t = tt(1.2)
boom = np.sin(2 * np.pi * (36 + 90 * np.exp(-t / 0.06)) * t) * np.exp(-t / 0.35) + 0.6 * lp(rr.standard_normal(len(t)), 900) * np.exp(-t / 0.12)
grava(f"{d}/boom.wav", fade(norm(np.tanh(1.6 * boom)), 0.001, 0.15))
t = tt(0.32); x = rr.standard_normal(len(t)); y = np.zeros(len(t)); b = 16
for k in range(b):
    a, c = k * len(t) // b, (k + 1) * len(t) // b; fc = 500 * (4200 / 500) ** ((k + 0.5) / b)
    y[a:c] = bp(x[a:c], fc * 0.7, min(fc * 1.4, 20000))
grava(f"{d}/whoosh.wav", fade(norm(y * np.clip(np.sin(np.pi * t / t[-1]), 0, None) ** 1.6, 0.7), 0.002, 0.03))
t = tt(0.07)
grava(f"{d}/tick.wav", fade(norm(np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.012) + 0.4 * hp(rr.standard_normal(len(t)), 4000) * np.exp(-t / 0.004), 0.7), 0.0005, 0.01))
t = tt(0.8)
hit = np.sin(2 * np.pi * (48 + 120 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.22) + 0.5 * bp(rr.standard_normal(len(t)), 1500, 6000) * np.exp(-t / 0.03)
grava(f"{d}/hit.wav", fade(norm(np.tanh(1.4 * hit)), 0.001, 0.1))
# respingo: estouro de ruído grave filtrado + gotas (bolhas curtas com o tom subindo)
t = tt(0.7)
resp = 0.8 * lp(rr.standard_normal(len(t)), 1800) * np.exp(-t / 0.09)
for k in range(7):
    t0 = 0.05 + 0.07 * k + 0.03 * rr.random(); f0 = 600 + 900 * rr.random(); tg = tt(0.05)
    g = np.sin(2 * np.pi * (f0 + 3000 * tg) * tg) * np.exp(-tg / 0.012); i = int(t0 * SR)
    resp[i:i + len(tg)] += 0.35 * g[: len(resp) - i]
grava(f"{d}/respingo.wav", fade(norm(resp, 0.8), 0.001, 0.08))
# queda: ruído de vento com filtro descendo (assobio que cai)
t = tt(1.3); x = rr.standard_normal(len(t)); y = np.zeros(len(t)); b = 24
for k in range(b):
    a, c = k * len(t) // b, (k + 1) * len(t) // b; fc = 2600 * (380 / 2600) ** ((k + 0.5) / b)
    y[a:c] = bp(x[a:c], fc * 0.8, fc * 1.25, 3)
grava(f"{d}/queda.wav", fade(norm(y * np.clip(np.sin(np.pi * t / t[-1]), 0, None) ** 0.8, 0.7), 0.01, 0.1))
# vento: rajada larga (ruído passa-banda com amplitude ondulando)
t = tt(1.6); x = bp(rr.standard_normal(len(t)), 250, 2200, 2)
env = np.clip(np.sin(np.pi * t / t[-1]), 0, None) ** 0.7 * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * t))
grava(f"{d}/vento.wav", fade(norm(x * env, 0.7), 0.02, 0.15))
# grave: ronco de pressão (senoide grave com batimento + ruído grave), cresce e some
t = tt(2.2)
gr = (np.sin(2 * np.pi * 41 * t) + 0.7 * np.sin(2 * np.pi * 43.5 * t)) * 0.6 + 0.5 * lp(rr.standard_normal(len(t)), 180, 4)
env = np.clip(t / 1.2, 0, 1) ** 1.5 * np.clip((2.2 - t) / 0.5, 0, 1)
grava(f"{d}/grave.wav", fade(norm(np.tanh(1.3 * gr * env), 0.85), 0.01, 0.1))
# esmaga: estalo seco (batida grave curta + estalos agudos)
t = tt(0.45)
es = np.sin(2 * np.pi * (60 + 140 * np.exp(-t / 0.015)) * t) * np.exp(-t / 0.09) + 0.7 * bp(rr.standard_normal(len(t)), 900, 5000) * np.exp(-t / 0.02)
for k in range(5):
    i = int((0.01 + 0.025 * k) * SR); tg = tt(0.012); es[i:i + len(tg)] += 0.5 * hp(rr.standard_normal(len(tg)), 3000) * np.exp(-tg / 0.003)
grava(f"{d}/esmaga.wav", fade(norm(np.tanh(1.5 * es), 0.85), 0.0005, 0.06))
# derrete: chiado curto (ruído agudo crepitando)
t = tt(0.8)
ch = hp(rr.standard_normal(len(t)), 3500) * (0.4 + 0.6 * (rr.random(len(t)) > 0.985)) * np.clip(np.sin(np.pi * t / t[-1]), 0, None)
grava(f"{d}/derrete.wav", fade(norm(lp(ch, 9000), 0.6), 0.01, 0.1))
# vapor: sopro que sobe (ruído com filtro subindo) + estalo no começo
t = tt(0.9); x = rr.standard_normal(len(t)); y = np.zeros(len(t)); b = 18
for k in range(b):
    a, c = k * len(t) // b, (k + 1) * len(t) // b; fc = 700 * (6000 / 700) ** ((k + 0.5) / b)
    y[a:c] = bp(x[a:c], fc * 0.7, min(fc * 1.4, 20000))
y *= np.exp(-t / 0.35)
y[: int(0.03 * SR)] += 0.8 * np.sin(2 * np.pi * 900 * tt(0.03)) * np.exp(-tt(0.03) / 0.008)
grava(f"{d}/vapor.wav", fade(norm(y, 0.75), 0.001, 0.12))
# boing: a prancha do trampolim vibrando (tom grave que oscila e cai)
t = tt(0.6)
fb = 150 + 60 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.2)
bo = np.sin(2 * np.pi * np.cumsum(fb) / SR) * np.exp(-t / 0.18)
grava(f"{d}/boing.wav", fade(norm(bo, 0.8), 0.002, 0.05))
print("sfx: boom, whoosh, tick, hit, respingo, queda, vento, grave, esmaga, derrete, vapor, boing")
