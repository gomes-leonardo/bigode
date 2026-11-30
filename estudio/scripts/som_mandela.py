# Trilha de fundo do Short "E se a sua MEMÓRIA estivesse mentindo pra você?" (Efeito Mandela) (skill edicao-shorts-dark, passo 6; pedido do Studio: trilha baixa, sem copyright, por
# volta de -20 dB sob a voz e sem silêncio absoluto). Sintetizada aqui, nota por nota (sem amostras de terceiros).
# Ré menor (Dm - Bb - Gm - A), 16 compassos que fecham com o vídeo e emendam no começo, com o
# corpo nos médios (pad em 260-1000 Hz, arpejo em 520-1300 Hz, chimbal suave), para não sumir no alto-falante de
# celular. Passa-alta em 110 Hz; normalizada em -14 LUFS (o vídeo
# toca a 0,07 sob a fala = -23 dB da voz, e a 0,12 nas pausas).
# uso: python som_mandela.py <pasta_public> [duração do vídeo em s, padrão 1003/30]
import os, re, subprocess, sys, wave
import numpy as np
from scipy import signal

SR = 48000
pub = sys.argv[1]
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 1003 / 30
rr = np.random.default_rng(53)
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
ACORDES = [(50, 53, 57), (46, 50, 53), (43, 46, 50), (45, 49, 52)]  # Dm Bb Gm A (MIDI)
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
arq = f"{pub}/musica/mandela-trilha.wav"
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
d = f"{pub}/sfx/mandela"; os.makedirs(d, exist_ok=True)
# tick (contador de dias): estalo curto e agudo
t = tt(0.07)
grava(f"{d}/tick.wav", fade2(norm(np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.012) + 0.4 * hp(rr.standard_normal(len(t)), 4000) * np.exp(-t / 0.004), 0.7), 0.0005, 0.01))
# whoosh curto (troca de estado)
t = tt(0.3); x = rr.standard_normal(len(t)); y = np.zeros(len(t)); b = 16
for k in range(b):
    a0, c0 = k * len(t) // b, (k + 1) * len(t) // b; fc = 500 * (4200 / 500) ** ((k + 0.5) / b)
    y[a0:c0] = bp(x[a0:c0], fc * 0.7, min(fc * 1.4, 20000))
grava(f"{d}/whoosh.wav", fade2(norm(y * np.clip(np.sin(np.pi * t / t[-1]), 0, None) ** 1.6, 0.7), 0.002, 0.03))
# boom suave (frame 0)
t = tt(1.0)
boom = np.sin(2 * np.pi * (40 + 80 * np.exp(-t / 0.06)) * t) * np.exp(-t / 0.3) + 0.4 * lp(rr.standard_normal(len(t)), 900) * np.exp(-t / 0.1)
grava(f"{d}/boom.wav", fade2(norm(np.tanh(1.4 * boom)), 0.001, 0.12))
# hit da revelação (o mais forte do vídeo): batida grave + estalo + cauda
t = tt(1.2)
hit = np.sin(2 * np.pi * (45 + 140 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.3) + 0.6 * bp(rr.standard_normal(len(t)), 1200, 7000) * np.exp(-t / 0.04)
grava(f"{d}/hit.wav", fade2(norm(np.tanh(1.6 * hit), 0.95), 0.001, 0.15))
# moedas: tilintar curto de fichas caindo (senos agudos com decaimento rápido, em sequência)
t = tt(1.2); mo = np.zeros(len(t))
for k in range(9):
    i = int((0.05 + 0.12 * k + 0.03 * rr.random()) * SR); tg = tt(0.18); f0 = 2600 + 1800 * rr.random()
    g = (np.sin(2 * np.pi * f0 * tg) + 0.5 * np.sin(2 * np.pi * f0 * 1.51 * tg)) * np.exp(-tg / 0.04)
    mo[i:i + len(tg)] += (0.4 + 0.4 * rr.random()) * g[: len(mo) - i]
grava(f"{d}/moedas.wav", fade2(norm(mo, 0.6), 0.002, 0.08))
# brilho: o monóculo acendendo (sino suave)
t = tt(0.9)
br = sum(a * np.sin(2 * np.pi * fq * t) * np.exp(-t / dc) for fq, a, dc in [(1318, 1, 0.5), (1976, 0.5, 0.35), (2637, 0.3, 0.25)])
grava(f"{d}/brilho.wav", fade2(norm(br, 0.6), 0.004, 0.1))
# fumaça: sopro que sobe e some (ruído com filtro subindo)
t = tt(1.1); x = rr.standard_normal(len(t)); y = np.zeros(len(t)); b = 18
for k in range(b):
    a0, c0 = k * len(t) // b, (k + 1) * len(t) // b; fc = 400 * (3500 / 400) ** ((k + 0.5) / b)
    y[a0:c0] = bp(x[a0:c0], fc * 0.7, min(fc * 1.4, 20000))
grava(f"{d}/fumaca.wav", fade2(norm(y * np.clip(np.sin(np.pi * t / t[-1]), 0, None) ** 1.2, 0.6), 0.01, 0.1))
# grade: as 40 molduras aparecendo (cascata de cliques suaves)
t = tt(0.9); gr = np.zeros(len(t))
for k in range(40):
    i = int((0.02 * k) * SR); tg = tt(0.03); g = np.sin(2 * np.pi * (1200 + 25 * k) * tg) * np.exp(-tg / 0.006)
    gr[i:i + len(tg)] += 0.5 * g[: len(gr) - i]
grava(f"{d}/grade.wav", fade2(norm(gr, 0.55), 0.002, 0.05))
# marca: as marcas vermelhas acendendo juntas (um "pim" grave e firme)
t = tt(0.6)
ma = np.sin(2 * np.pi * 660 * t) * np.exp(-t / 0.15) + 0.5 * np.sin(2 * np.pi * 330 * t) * np.exp(-t / 0.2)
grava(f"{d}/marca.wav", fade2(norm(ma, 0.6), 0.002, 0.06))
# estalo: peça da imagem se encaixando (clique seco)
t = tt(0.12)
es = hp(rr.standard_normal(len(t)), 2000) * np.exp(-t / 0.008) + 0.6 * np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.02)
grava(f"{d}/estalo.wav", fade2(norm(es, 0.6), 0.0005, 0.02))
print("sfx: tick, whoosh, boom, hit, moedas, brilho, fumaca, grade, marca, estalo")
