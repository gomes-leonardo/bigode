#!/usr/bin/env python3
"""Stem de MÚSICA + SFX do Short "planetas" (a voz do Adriano entra por cima: no render, se o mp3 estiver no clone,
ou no mux). Mi menor, pulso desde o segundo 0; a textura muda a cada mundo (Lua fria e seca, Marte aberta, Vênus
opressiva, Júpiter grave e larga), SOME POR COMPLETO na L16 e volta na L17 no acorde da abertura. Ducking pelos
intervalos de fala do voice.json (−22/−26 dB sob a fala, rampa de 5 quadros). Um único pico de SFX: "sempre".
uso: python3 som_planetas.py <timeline.json exportada do tempo.ts> <saida.wav> [copia.wav]"""
import json, shutil, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
from som_qi import SR, Mix, bumbo, chiado, piano, midi, hz

tl = json.load(open(sys.argv[1])); DUR = tl["dur"]; P = tl["planos"]; rs = np.random.RandomState(23)
mx = Mix(DUR); n = mx.n; t = np.arange(n) / SR
def filtro(x, f, tipo="low", o=2): return signal.sosfilt(signal.butter(o, f, btype=tipo, fs=SR, output="sos"), x)
def janela(a, b, r=0.04): return np.clip((t - a) / r, 0, 1) * np.clip((b - t) / r, 0, 1)
def baixo(m, dur, vel=0.5):
    tt = np.arange(int(SR * dur)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 9) * vel * np.minimum(1, tt / 0.004)
def sino(m, dur=0.9, vel=0.2):
    tt = np.arange(int(SR * dur)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 6) * vel

LUA, MARTE, VENUS, JUP, PARA, FIM = P["p02"], P["p06"], P["p09"], P["p12"], P["p16"], P["p17"]
b = 60 / 120; k = 0; tb = 0.0
while tb < PARA:
    passo = k % 8; mundo = "abre" if tb < LUA else "lua" if tb < MARTE else "marte" if tb < VENUS else "venus" if tb < JUP else "jup"
    raiz = {"abre": "E2", "lua": "E2", "marte": ("G2", "D2", "E2", "C2")[(k // 8) % 4], "venus": "E2", "jup": "E1"}[mundo]
    if mundo != "lua" or passo % 2 == 0: mx.poe(baixo(midi(raiz), b * 0.5, 0.5 if passo == 0 else 0.34), tb, 0, 1.0)
    if mundo == "abre" and passo % 4 == 0: mx.poe(bumbo(0.14), tb, 0, 0.4)
    if mundo == "lua" and passo in (2, 7): mx.poe(sino(midi(("B5", "E6", "G5", "B5")[(k // 8) % 4]), 0.5, 0.16), tb, 0.3 if passo == 2 else -0.3)
    if mundo == "marte":
        ac = (("G3", "B3", "D4"), ("D3", "F#3", "A3"), ("E3", "G3", "B3"), ("C3", "E3", "G3"))[(k // 8) % 4]
        mx.nota(ac[passo % 3], tb, b * 0.9, 0.34, g=0.9)
        if passo == 0: mx.nota(("D5", "A4", "B4", "G4")[(k // 8) % 4], tb, b * 3, 0.42, g=0.8)
    if mundo == "venus":
        mx.poe(bumbo(0.16), tb, 0, 0.5 if passo % 2 == 0 else 0.26); mx.poe(np.tanh(baixo(midi("F2"), b * 0.4, 0.9) * 3) * 0.12, tb + b / 4, 0)
    if mundo == "jup":
        if passo % 4 == 0: mx.poe(bumbo(0.3), tb, 0, 0.6)
        if passo == 0: mx.nota(("E2", "B1", "C2", "B1")[(k // 8) % 4], tb, b * 4, 0.55, g=1.2)
        mx.poe(chiado(0.03, 3000), tb, 0.4 if passo % 2 else -0.4, 0.03)
    tb += b / 2; k += 1
# camadas contínuas por mundo
ven = (0.5 * np.sin(2 * np.pi * 41.2 * t) + 0.42 * np.sin(2 * np.pi * 43.65 * t) + 0.2 * np.sin(2 * np.pi * 82.4 * t)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.9 * t)) * janela(VENUS, JUP, 0.3) * 0.22
jup = (0.6 * np.sin(2 * np.pi * 41.2 * t) + 0.4 * np.sin(2 * np.pi * 61.74 * t) + 0.25 * np.sin(2 * np.pi * 30.87 * t) + filtro(rs.randn(n), 160) * 1.2) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.21 * t)) * janela(JUP, PARA, 0.4) * 0.24
frio = filtro(rs.randn(n), 5000, "high") * 0.012 * janela(LUA, MARTE, 0.2)
for y in (ven, jup, frio): mx.L += y; mx.R += np.roll(y, 131)
mx.sala(0.14, 1.4)
# a trilha some por completo na L16 e volta na L17 no acorde da abertura
g = 1 - np.clip((t - (PARA - 0.03)) / 0.03, 0, 1) * np.clip((FIM - t) / 0.02, 0, 1); mx.L *= g; mx.R *= g
volta = Mix(DUR)
for nn in ("E2", "B2", "E3", "G3", "B3", "E4"): volta.nota(nn, FIM + 0.02, 2.5, 0.55)
volta.poe(baixo(midi("E2"), 0.4, 0.5), FIM + 0.02); volta.poe(baixo(midi("E2"), 0.25, 0.4), FIM + 0.27); volta.poe(baixo(midi("E2"), 0.25, 0.4), FIM + 0.52)
mx.L += volta.L; mx.R += volta.R
mus = np.stack([mx.L, mx.R], 1)[: int(round(DUR * SR))]
j = int(SR * 0.4); alto = np.sqrt(np.max([np.mean(mus[i:i + j] ** 2) for i in range(0, len(mus) - j, j)]) + 1e-12); mus *= 10 ** (-19 / 20) / alto
# ducking pelas falas: −14 dB sob a fala (música a ~−33 dBFS RMS, uns 24 dB abaixo da voz), −7 dB nos respiros
tt = np.arange(len(mus)) / SR; fala = np.zeros(len(mus)); R = 5 / 30
for l in tl["linhas"]: fala = np.maximum(fala, np.clip((tt - (l["t0"] - R)) / R, 0, 1) * np.clip((l["t1"] + 0.1 + R - tt) / R, 0, 1))
mus *= (0.45 + (0.2 - 0.45) * fala)[:, None]
# ---------- SFX ----------
fx = Mix(DUR)
def som(nome):
    if nome == "hit0": x = np.arange(int(SR * 1.1)) / SR; return np.sin(2 * np.pi * (46 * x + 20 * (1 - np.exp(-x * 20)) / 20)) * np.exp(-x * 4)
    if nome == "hitMaior":
        x = np.arange(int(SR * 2.0)) / SR; y = np.sin(2 * np.pi * (38 * x + 30 * (1 - np.exp(-x * 16)) / 16)) * np.exp(-x * 2.2) + 0.35 * np.sin(2 * np.pi * 76 * x) * np.exp(-x * 5); y[: int(SR * 0.04)] += filtro(rs.randn(int(SR * 0.04)), 1200) * 0.6; return y
    if nome == "whoosh":
        m = int(SR * 0.22); x = np.arange(m) / SR; r = rs.randn(m); y = np.zeros(m)
        for i in range(0, m, 480): fc = 400 + 2400 * (i / m) ** 1.5; y[i:i + 480] = signal.sosfilt(signal.butter(2, [fc * 0.7, fc * 1.4], btype="band", fs=SR, output="sos"), r)[i:i + 480]
        return y * np.sin(np.pi * x / x[-1]) ** 2
    if nome == "capacete": x = np.arange(int(SR * 0.42)) / SR; y = filtro(rs.randn(len(x)), 3500, "high") * np.exp(-x * 9) * 0.7; y[: int(SR * 0.012)] += np.sin(2 * np.pi * 900 * x[: int(SR * 0.012)]) * 1.2; return y
    if nome == "tick": x = np.arange(int(SR * 0.05)) / SR; return (np.sin(2 * np.pi * 1900 * x) + 0.5 * np.sin(2 * np.pi * 2900 * x)) * np.exp(-x * 120)
    if nome == "bolhas":
        y = np.zeros(int(SR * 0.9))
        for i in range(12): a = int(rs.rand() * SR * 0.7); x = np.arange(int(SR * 0.05)) / SR; y[a:a + len(x)] += np.sin(2 * np.pi * (700 + rs.rand() * 900) * x * (1 + x * 6)) * np.exp(-x * 60) * 0.6
        return y
    if nome == "baque": x = np.arange(int(SR * 0.5)) / SR; y = np.sin(2 * np.pi * (60 * x + 30 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 10); y[: int(SR * 0.03)] += filtro(rs.randn(int(SR * 0.03)), 700) * 0.5; return y
    if nome == "pop": x = np.arange(int(SR * 0.07)) / SR; return np.sin(2 * np.pi * (620 + 2600 * x) * x) * np.exp(-x * 50)
    if nome == "poca": x = np.arange(int(SR * 1.2)) / SR; return filtro(filtro(rs.randn(len(x)), 2500, "high"), 9000) * np.exp(-x * 2.2) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * x)) * 0.7 + np.sin(2 * np.pi * (90 - 30 * x) * x) * np.exp(-x * 5) * 0.5
    if nome == "amassa":
        x = np.arange(int(SR * 0.7)) / SR; env = np.zeros(len(x))
        for i in range(9): a = int(rs.rand() * SR * 0.5); env[a:a + int(SR * 0.05)] += np.hanning(int(SR * 0.05)) * (0.5 + rs.rand())
        return signal.sosfilt(signal.butter(2, [350, 2600], btype="band", fs=SR, output="sos"), rs.randn(len(x))) * env + np.sin(2 * np.pi * 70 * x) * np.exp(-x * 6) * 0.6
    raise ValueError(nome)
for s in tl["sfx"]:
    y = som(s["som"]); y = y / (np.abs(y).max() + 1e-9) * s["vol"]; fx.poe(y, s["t"] - (0.18 if s["som"] == "whoosh" else 0))
out = mus + np.stack([fx.L, fx.R], 1)[: len(mus)]
pico = np.abs(out).max(); out *= min(1.0, 0.84 / pico)
wavfile.write(sys.argv[2], SR, (np.clip(out, -1, 1) * 32767).astype(np.int16))
if len(sys.argv) > 3: shutil.copy(sys.argv[2], sys.argv[3])
a, bq = tl["silencio"]; i0, i1 = int((a + 0.02) * SR), int((bq - 0.03) * SR)
print(f"stem {len(out) / SR:.3f} s · pico {20 * np.log10(np.abs(out).max()):.1f} dBFS · música no silêncio da L16 (pico): {np.abs(mus[i0:i1]).max():.5f}")
