# Som do Short da Lua (roteiro novo do Studio; skill edicao-shorts-dark, passo 6), tudo sintetizado (sem licença de
# terceiros):
# - música de fundo sem letra, Dó menor (Cm - Ab - Eb - Bb), 16 compassos que ocupam o vídeo inteiro (36,8 s =
#   104,35 BPM) e emendam no começo (loop); clima de ameaça: pad grave, baixo pulsando, arpejo a partir do compasso 3;
#   normalizada em -14 LUFS para que o volume 0,3 do ducking caia em ~-24 LUFS (faixa -22/-26 da skill) e 0,12 sob a fala;
# - SFX separados: boom (frame 0), whoosh (cortes), tick (números),
#   grave (baixo crescente, a Lua enorme), hit (revelação), onda (o mar subindo), racha (estalo + rumor da crosta e da
#   Lua), tremor (terremoto), estilhaco (a Lua despedaçando), anel (brilho do anel) e bolhas (debaixo d'água).
# uso: python som_lua.py <pasta_public> [duração do vídeo em s, padrão 1104/30]
import os, re, subprocess, sys, wave
import numpy as np
from scipy import signal

SR = 48000
pub = sys.argv[1]
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 1104 / 30
rr = np.random.default_rng(11)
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
ACORDES = [(48, 51, 55), (44, 48, 51), (51, 55, 58), (46, 50, 53)]  # Cm Ab Eb Bb (MIDI)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
for c in range(COMP):
    raiz, terca, quinta = ACORDES[c % 4]
    t0 = c * 4 * beat
    for k in range(8):  # baixo em colcheias
        i = int((t0 + k * beat / 2) * SR); x = nota(hz(raiz - 12), beat / 2, "saw", 0.005, 0.11)
        mus[i:i + len(x)] += 0.30 * lp(x, 260)[: n - i]
    pad = sum(nota(hz(m), 4 * beat, "saw", 0.5, 3.0) for m in (raiz + 12, terca + 12, quinta + 12))
    i = int(t0 * SR); mus[i:i + len(pad)] += 0.09 * lp(pad, 1200)[: n - i]
    if c >= 2:  # arpejo agudo (sensação de queda): desce pelo acorde
        seq = [quinta + 24, terca + 24, raiz + 24, quinta + 12]
        for k in range(16):
            i = int((t0 + k * beat / 4) * SR); x = nota(hz(seq[k % 4]), beat / 4, "sq", 0.003, 0.05)
            mus[i:i + len(x)] += 0.045 * lp(x, 2800)[: n - i]
    for k in range(4):  # bumbo nos tempos 1 e 3, chimbal nos contratempos
        if k in (0, 2):
            tb = tt(0.24); kick = np.sin(2 * np.pi * (42 + 70 * np.exp(-tb / 0.03)) * tb) * np.exp(-tb / 0.1)
            i = int((t0 + k * beat) * SR); mus[i:i + len(kick)] += 0.5 * kick[: n - i]
        th = tt(0.05); hat = hp(rr.standard_normal(len(th)), 7000) * np.exp(-th / 0.012)
        i = int((t0 + k * beat + beat / 2) * SR); mus[i:i + len(hat)] += 0.05 * hat[: n - i]
mus = np.tanh(1.2 * mus) / np.tanh(1.2)
os.makedirs(f"{pub}/musica", exist_ok=True)
arq = f"{pub}/musica/lua-trilha.wav"
grava(arq, fade(mus, 0.004, 0.004))
I, tp = lufs(arq)
mus *= 10 ** ((-14 - I) / 20)
mus = np.clip(mus, -10 ** (-1.5 / 20), 10 ** (-1.5 / 20))
grava(arq, fade(mus, 0.004, 0.004))
print("música:", round(dur, 2), "s ·", round(BPM, 2), "BPM ·", lufs(arq))

# ---------- SFX ----------
d = f"{pub}/sfx/lua"; os.makedirs(d, exist_ok=True)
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
# grave: baixo crescente (a Lua engordando no céu): senoide grave subindo de tom e de volume
t = tt(2.2)
fq = 38 + 30 * (t / t[-1]) ** 2
grave = np.sin(2 * np.pi * np.cumsum(fq) / SR) * (t / t[-1]) ** 1.5 + 0.25 * lp(rr.standard_normal(len(t)), 200) * (t / t[-1])
grava(f"{d}/grave.wav", fade(norm(np.tanh(1.3 * grave), 0.8), 0.05, 0.25))
# onda: estrondo largo de água (ruído grave filtrado, com corpo e cauda)
t = tt(2.0)
onda = lp(rr.standard_normal(len(t)), 900, 3) * np.clip(np.sin(np.pi * np.minimum(1, t / 0.5) / 2), 0, None) * np.exp(-np.maximum(0, t - 0.5) / 0.7)
onda += 0.5 * np.sin(2 * np.pi * 42 * t) * np.exp(-t / 0.8)
grava(f"{d}/onda.wav", fade(norm(onda, 0.8), 0.01, 0.2))
# racha: estalo seco + rumor grave (a crosta rachando)
t = tt(1.3)
estalo = hp(rr.standard_normal(len(t)), 1500) * np.exp(-t / 0.015)
rumor = lp(rr.standard_normal(len(t)), 160, 3) * np.exp(-t / 0.5) + 0.6 * np.sin(2 * np.pi * (60 - 20 * t) * t) * np.exp(-t / 0.4)
grava(f"{d}/racha.wav", fade(norm(np.tanh(1.5 * (0.6 * estalo + rumor)), 0.85), 0.001, 0.15))
# tremor: terremoto (ronco grave irregular, com batidas surdas)
t = tt(1.6)
tr = lp(rr.standard_normal(len(t)), 90, 4) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t) ** 2)
for k in range(6):
    i = int((0.05 + 0.22 * k + 0.05 * rr.random()) * SR); tb = tt(0.2)
    tr[i:i + len(tb)] += 0.8 * np.sin(2 * np.pi * (45 + 30 * np.exp(-tb / 0.03)) * tb) * np.exp(-tb / 0.07)
env = np.clip(t / 0.15, 0, 1) * np.clip((1.6 - t) / 0.6, 0, 1)
grava(f"{d}/tremor.wav", fade(norm(np.tanh(1.4 * tr * env), 0.85), 0.01, 0.1))
# estilhaco: a Lua despedaçando (estalo grande + muitos estalinhos de pedra + rumor)
t = tt(1.4)
es = 0.9 * hp(rr.standard_normal(len(t)), 800) * np.exp(-t / 0.03) + 0.7 * lp(rr.standard_normal(len(t)), 200, 3) * np.exp(-t / 0.45)
for k in range(28):
    i = int((0.02 + 0.9 * rr.random() ** 1.6) * SR); tg = tt(0.025)
    es[i:i + len(tg)] += (0.15 + 0.35 * rr.random()) * bp(rr.standard_normal(len(tg)), 1500, 7000) * np.exp(-tg / 0.006)
grava(f"{d}/estilhaco.wav", fade(norm(np.tanh(1.3 * es), 0.85), 0.001, 0.15))
# anel: brilho (sino suave: parciais inarmônicas que decaem)
t = tt(1.6)
an = sum(a * np.sin(2 * np.pi * fq * t) * np.exp(-t / dcy) for fq, a, dcy in [(880, 1, 0.9), (1320, 0.6, 0.7), (2217, 0.35, 0.5), (2960, 0.2, 0.35)])
grava(f"{d}/anel.wav", fade(norm(an, 0.7), 0.005, 0.2))
# bolhas: bolhas subindo (tons curtos que sobem) sobre um ruído grave de água
t = tt(1.5)
bo = 0.25 * lp(rr.standard_normal(len(t)), 400, 2) * np.clip(np.sin(np.pi * t / t[-1]), 0, None)
for k in range(14):
    i = int((0.03 + 1.3 * rr.random()) * SR); tg = tt(0.06); f0 = 300 + 700 * rr.random()
    g = np.sin(2 * np.pi * (f0 * tg + 0.5 * 4000 * tg ** 2)) * np.exp(-tg / 0.02)
    bo[i:i + len(tg)] += (0.3 + 0.4 * rr.random()) * g[: len(bo) - i]
grava(f"{d}/bolhas.wav", fade(norm(bo, 0.7), 0.01, 0.1))
print("sfx: boom, whoosh, tick, hit, grave, onda, racha, tremor, estilhaco, anel, bolhas")
