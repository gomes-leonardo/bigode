# Trilha de fundo e SFX do Short "E se o SOL explodisse?" (skill edicao-shorts-dark, passo 6; pedido do Studio: trilha baixa, sem copyright, por
# volta de -20 dB sob a voz e sem silêncio absoluto). Sintetizada aqui, nota por nota (sem amostras de terceiros).
# Lá menor (Am - F - C - E), mais grave e tenso, 16 compassos que fecham com o vídeo e emendam no começo, com o
# corpo nos médios (pad em 260-1000 Hz, arpejo em 520-1300 Hz, chimbal suave), para não sumir no alto-falante de
# celular. Passa-alta em 110 Hz; normalizada em -14 LUFS (o vídeo
# toca a 0,07 sob a fala = -23 dB da voz, e a 0,12 nas pausas).
# uso: python som_mandela.py <pasta_public> [duração do vídeo em s, padrão 1003/30]
import os, re, subprocess, sys, wave
import numpy as np
from scipy import signal

SR = 48000
pub = sys.argv[1]
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 975 / 30
rr = np.random.default_rng(81)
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

COMP = 14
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
ACORDES = [(45, 48, 52), (41, 45, 48), (48, 52, 55), (40, 44, 47)]  # Am F C E (MIDI)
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
arq = f"{pub}/musica/sol-trilha.wav"
grava(arq, fade(mus))
I, _ = lufs(arq)
mus *= 10 ** ((-14 - I) / 20)
mus = np.clip(mus, -10 ** (-1.5 / 20), 10 ** (-1.5 / 20))
grava(arq, fade(mus))
cheio = lufs(arq)
cel = lufs(arq, "highpass=f=300:poles=2,highpass=f=300:poles=2")
print(f"música: {dur:.3f} s · {BPM:.2f} BPM · {cheio} · só acima de 300 Hz (celular): {cel[0]} LUFS")

# ---------- SFX (sintetizados aqui) ----------
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], btype="band", fs=SR, output="sos"), x)
def norm(x, pico=0.9): return x * (pico / (np.abs(x).max() + 1e-12))
def fade2(x, a=0.003, b=0.02):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def varre(d, f0, f1, curva=1.6):
    t = tt(d); x = rr.standard_normal(len(t)); y = np.zeros(len(t)); b = 18
    for k in range(b):
        a0, c0 = k * len(t) // b, (k + 1) * len(t) // b; fc = f0 * (f1 / f0) ** ((k + 0.5) / b)
        y[a0:c0] = bp(x[a0:c0], fc * 0.7, min(fc * 1.4, 20000))
    return y * np.clip(np.sin(np.pi * t / t[-1]), 0, None) ** curva
d = f"{pub}/sfx/sol"; os.makedirs(d, exist_ok=True)
t = tt(0.07)
grava(f"{d}/tick.wav", fade2(norm(np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.012) + 0.4 * hp(rr.standard_normal(len(t)), 4000) * np.exp(-t / 0.004), 0.7), 0.0005, 0.01))
grava(f"{d}/whoosh.wav", fade2(norm(varre(0.3, 500, 4200), 0.7), 0.002, 0.03))
# boom do frame 0: o Sol estourando (grave + chiado de fogo)
t = tt(1.4)
boom = np.sin(2 * np.pi * (38 + 90 * np.exp(-t / 0.06)) * t) * np.exp(-t / 0.4) + 0.5 * lp(rr.standard_normal(len(t)), 1400) * np.exp(-t / 0.25)
grava(f"{d}/boom.wav", fade2(norm(np.tanh(1.4 * boom)), 0.001, 0.15))
# estouro curto (ondas de choque do Sol)
t = tt(0.5)
es = lp(rr.standard_normal(len(t)), 2500) * np.exp(-t / 0.07) + 0.6 * np.sin(2 * np.pi * (60 + 60 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.12)
grava(f"{d}/estouro.wav", fade2(norm(np.tanh(1.3 * es), 0.7), 0.001, 0.05))
# hit da revelação (o mais forte do vídeo)
t = tt(1.4)
hit = np.sin(2 * np.pi * (42 + 150 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.35) + 0.6 * bp(rr.standard_normal(len(t)), 1200, 7000) * np.exp(-t / 0.04)
grava(f"{d}/hit.wav", fade2(norm(np.tanh(1.6 * hit), 0.95), 0.001, 0.15))
# luz viajando: brilho que sobe
t = tt(1.6)
lz = sum(a * np.sin(2 * np.pi * fq * (1 + 0.25 * t) * t) * np.exp(-t / dc) for fq, a, dc in [(880, 1, 0.9), (1320, 0.5, 0.7), (1760, 0.3, 0.5)])
grava(f"{d}/luz.wav", fade2(norm(lz * np.minimum(1, t / 0.05), 0.55), 0.004, 0.2))
# pim (algo chega / acende)
t = tt(0.6)
grava(f"{d}/pim.wav", fade2(norm(np.sin(2 * np.pi * 1320 * t) * np.exp(-t / 0.15) + 0.4 * np.sin(2 * np.pi * 1980 * t) * np.exp(-t / 0.1), 0.55), 0.002, 0.06))
# apagão: tudo desligando (grave descendo + estalo elétrico)
t = tt(1.3)
ap = np.sin(2 * np.pi * (160 * np.exp(-t / 0.5) + 30) * t) * np.exp(-t / 0.5) + 0.5 * hp(rr.standard_normal(len(t)), 3000) * np.exp(-t / 0.02)
grava(f"{d}/apaga.wav", fade2(norm(np.tanh(1.3 * ap), 0.75), 0.001, 0.15))
# rebobinar: fita voltando (ruído com trinado subindo)
t = tt(0.9)
rb = varre(0.9, 900, 6000, 0.6) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * (14 + 30 * t) * t)))
grava(f"{d}/rebobina.wav", fade2(norm(rb, 0.6), 0.01, 0.06))
# toc: Sol caindo no prato da balança
t = tt(0.25)
grava(f"{d}/toc.wav", fade2(norm(np.sin(2 * np.pi * (300 + 200 * np.exp(-t / 0.01)) * t) * np.exp(-t / 0.05) + 0.3 * hp(rr.standard_normal(len(t)), 2500) * np.exp(-t / 0.005), 0.6), 0.0005, 0.03))
# rangido: a balança pendendo
t = tt(0.8)
rg = np.sin(2 * np.pi * (180 + 60 * np.sin(2 * np.pi * 7 * t)) * t) * np.exp(-t / 0.4) * (1 + 0.5 * np.sin(2 * np.pi * 31 * t))
grava(f"{d}/range.wav", fade2(norm(lp(rg, 2500), 0.5), 0.01, 0.1))
# engolir: grave que incha
t = tt(0.9)
en = np.sin(2 * np.pi * (70 + 40 * t) * t) * np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 0.3) / 0.25) + 0.4 * lp(rr.standard_normal(len(t)), 600) * np.sin(np.pi * t / t[-1])
grava(f"{d}/engole.wav", fade2(norm(np.tanh(1.2 * en), 0.7), 0.01, 0.1))
# encolher: brilho que desce até um ponto
t = tt(1.0)
ec = np.sin(2 * np.pi * (2400 * np.exp(-t / 0.4) + 600) * t) * np.exp(-t / 0.6)
grava(f"{d}/encolhe.wav", fade2(norm(ec, 0.5), 0.004, 0.1))
print("sfx: tick, whoosh, boom, estouro, hit, luz, pim, apaga, rebobina, toc, range, engole, encolhe")
