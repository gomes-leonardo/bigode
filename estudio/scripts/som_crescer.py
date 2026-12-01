#!/usr/bin/env python3
"""Stem de MÚSICA + SFX do Short "crescer" (a voz do Adriano entra por cima no mux). Curiosa e leve, em Dó maior, com
pulso desde o segundo 0 e subindo com a escala (uma camada e um degrau de altura a cada plano até o Everest); CORTA
SECO na L7 e volta grave e esparsa (Lá menor) até o fim. Ducking pelos intervalos de fala do voice.json
(−22/−26 dB sob a fala, rampa de 5 quadros).
uso: python3 som_crescer.py <timeline.json exportada do tempo.ts> <saida.wav> [copia.wav]"""
import json, shutil, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
from som_qi import SR, Mix, bumbo, chiado, midi, hz

tl = json.load(open(sys.argv[1])); DUR = tl["dur"]; P = tl["planos"]; rs = np.random.RandomState(31)
mx = Mix(DUR); n = mx.n; t = np.arange(n) / SR
def filtro(x, f, tipo="low", o=2): return signal.sosfilt(signal.butter(o, f, btype=tipo, fs=SR, output="sos"), x)
def pizz(m, vel=0.4, dur=0.3):
    tt = np.arange(int(SR * dur)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(4 * np.pi * f * tt) + 0.2 * np.sin(6 * np.pi * f * tt)) * np.exp(-tt * 16) * vel * np.minimum(1, tt / 0.003)
def baixo(m, dur, vel=0.5):
    tt = np.arange(int(SR * dur)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 8) * vel * np.minimum(1, tt / 0.004)

CORTE, VOLTA = P["p07"], P["p08"]; ordem = ["p01", "p02", "p03", "p04", "p05", "p06"]
b = 60 / 126; k = 0; tb = 0.0
prog = [("C3", "E3", "G3"), ("A2", "C3", "E3"), ("F2", "A2", "C3"), ("G2", "B2", "D3")]
while tb < CORTE:
    nivel = sum(1 for id in ordem if tb >= P[id]); passo = k % 8; ac = prog[(k // 8) % 4]; sobe = 12 * (nivel >= 5) + (2 if nivel >= 3 else 0)
    if passo % 2 == 0: mx.poe(baixo(midi(ac[0]) - 12, b * 0.5, 0.42), tb)
    mx.poe(pizz(midi(ac[(passo * 2) % 3]) + 12 + sobe, 0.3 + 0.03 * nivel), tb, 0.3 if passo % 2 else -0.3)
    if nivel >= 2 and passo in (2, 6): mx.poe(chiado(0.03, 5000), tb, 0.2, 0.05)
    if nivel >= 3 and passo % 4 == 0: mx.poe(bumbo(0.12), tb, 0, 0.36)
    if nivel >= 4 and passo in (0, 3, 5): mx.nota(midi(ac[2]) + 12, tb, b * 0.5, 0.36, g=0.8)
    if nivel >= 5 and passo == 0: mx.nota(midi(ac[1]) + 24, tb, b * 2, 0.4, g=0.8)
    tb += b / 2; k += 1
mx.sala(0.14, 1.2)
g = 1 - np.clip((t - (CORTE - 0.004)) / 0.004, 0, 1); mx.L *= g; mx.R *= g  # corta seco na L7
volta = Mix(DUR); bb = 60 / 60; tb = VOLTA + 0.05; i = 0
grave = [("A1", "E2", "A2"), ("F1", "C2", "F2"), ("D2", "A2", "D3"), ("E1", "B1", "E2")]
while tb < DUR - 2.2:
    ac = grave[(i // 2) % 4]
    volta.nota(ac[0], tb, bb * 1.8, 0.5, g=1.3)
    if i % 2: volta.nota(ac[2], tb + bb * 0.5, bb * 1.2, 0.34)
    if i % 4 == 3: volta.nota(midi(ac[2]) + 12, tb + bb * 0.75, bb, 0.3, g=0.8)
    tb += bb; i += 1
for nn in ("A1", "E2", "A2", "C3", "E3"): volta.nota(nn, P["p16"] + 0.05, 2.2, 0.5)
dr = (0.5 * np.sin(2 * np.pi * 55 * t) + 0.3 * np.sin(2 * np.pi * 82.4 * t)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.17 * t)) * np.clip((t - VOLTA) / 0.6, 0, 1) * 0.12
volta.L += dr; volta.R += np.roll(dr, 127); volta.sala(0.22, 2.2)
mx.L += volta.L; mx.R += volta.R
mus = np.stack([mx.L, mx.R], 1)[: int(round(DUR * SR))]
j = int(SR * 0.4); alto = np.sqrt(np.max([np.mean(mus[i:i + j] ** 2) for i in range(0, len(mus) - j, j)]) + 1e-12); mus *= 10 ** (-19 / 20) / alto
tt = np.arange(len(mus)) / SR; fala = np.zeros(len(mus)); R = 5 / 30
for l in tl["linhas"]: fala = np.maximum(fala, np.clip((tt - (l["t0"] - R)) / R, 0, 1) * np.clip((l["t1"] + 0.1 + R - tt) / R, 0, 1))
mus *= (0.45 + (0.2 - 0.45) * fala)[:, None]
fx = Mix(DUR)
def som(nome):
    if nome == "hit0": x = np.arange(int(SR * 1.1)) / SR; return np.sin(2 * np.pi * (46 * x + 20 * (1 - np.exp(-x * 20)) / 20)) * np.exp(-x * 4)
    if nome in ("whoosh", "rasga"):
        m = int(SR * (0.22 if nome == "whoosh" else 0.5)); x = np.arange(m) / SR; r = rs.randn(m); y = np.zeros(m)
        for i in range(0, m, 480): fc = 400 + 2400 * ((i / m) if nome == "whoosh" else 1 - i / m) ** 1.5; y[i:i + 480] = signal.sosfilt(signal.butter(2, [fc * 0.7, fc * 1.4], btype="band", fs=SR, output="sos"), r)[i:i + 480]
        return y * np.sin(np.pi * x / x[-1]) ** 2
    if nome == "tick": x = np.arange(int(SR * 0.05)) / SR; return (np.sin(2 * np.pi * 1900 * x) + 0.5 * np.sin(2 * np.pi * 2900 * x)) * np.exp(-x * 120)
    if nome == "baque": x = np.arange(int(SR * 0.5)) / SR; y = np.sin(2 * np.pi * (60 * x + 30 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 10); y[: int(SR * 0.03)] += filtro(rs.randn(int(SR * 0.03)), 700) * 0.5; return y
    if nome == "pop": x = np.arange(int(SR * 0.07)) / SR; return np.sin(2 * np.pi * (620 + 2600 * x) * x) * np.exp(-x * 50)
    if nome == "estalo": m = int(SR * 0.1); x = np.arange(m) / SR; return signal.sosfilt(signal.butter(2, [900, 5200], btype="band", fs=SR, output="sos"), rs.randn(m)) * np.exp(-x * 80) * 1.3 + np.sin(2 * np.pi * 300 * x) * np.exp(-x * 55) * 0.5
    raise ValueError(nome)
for s in tl["sfx"]:
    y = som(s["som"]); y = y / (np.abs(y).max() + 1e-9) * s["vol"]; fx.poe(y, s["t"] - (0.18 if s["som"] == "whoosh" else 0))
out = mus + np.stack([fx.L, fx.R], 1)[: len(mus)]
out *= min(1.0, 0.84 / np.abs(out).max())
wavfile.write(sys.argv[2], SR, (np.clip(out, -1, 1) * 32767).astype(np.int16))
if len(sys.argv) > 3: shutil.copy(sys.argv[2], sys.argv[3])
i0, i1 = int((CORTE + 0.02) * SR), int((VOLTA - 0.02) * SR)
print(f"stem {len(out) / SR:.3f} s · pico {20 * np.log10(np.abs(out).max()):.1f} dBFS · música no corte da L7 (pico): {np.abs(mus[i0:i1]).max():.5f}")
