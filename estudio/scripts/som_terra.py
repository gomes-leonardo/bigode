#!/usr/bin/env python3
"""Stem de MÚSICA + SFX do Short "terra" (a voz do Adriano entra por cima no mux). Ampla e atmosférica, SEM percussão:
colchão em Ré com um pulso suave desde o segundo 0 (arpejo em colcheias), que ganha uma camada a cada camada de clima
(vento, correntes, gelo/calor, chuva) e se abre em maior perto do fim. Ducking pelos intervalos de fala do voice.json
(−22/−26 dB sob a fala, rampa de 5 quadros).
uso: python3 som_terra.py <timeline.json exportada do tempo.ts> <saida.wav> [copia.wav]"""
import json, shutil, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
from som_qi import SR, Mix, midi, hz

tl = json.load(open(sys.argv[1])); DUR = tl["dur"]; P = tl["planos"]; rs = np.random.RandomState(47)
mx = Mix(DUR); n = mx.n; t = np.arange(n) / SR
def filtro(x, f, tipo="low", o=2): return signal.sosfilt(signal.butter(o, f, btype=tipo, fs=SR, output="sos"), x)
def suave(m, dur, vel=0.3):
    tt = np.arange(int(SR * dur)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 5) * vel * np.minimum(1, tt / 0.02)
def colchao(notas, a, b, vel):
    y = np.zeros(n); env = np.clip((t - a) / 1.2, 0, 1) * np.clip((b - t) / 1.2, 0, 1)
    for nome in notas:
        f = hz(midi(nome)); y += (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t + 1) + 0.2 * np.sin(4 * np.pi * f * t)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.13 * t + f))
    return y * env * vel / len(notas)
abre = P["p12"]
camadas = [(["D2", "A2", "D3"], 0, abre + 1, 0.3), (["F3", "A3"], P["p06"], abre + 1, 0.16), (["C4", "E4"], P["p09"], abre + 1, 0.1), (["D2", "A2", "F#3", "A3", "D4"], abre, DUR + 2, 0.34), (["F#4", "A4"], P["p14"], DUR + 2, 0.1)]
for notas, a, b, vel in camadas:
    y = colchao(notas, a, b, vel); mx.L += y; mx.R += np.roll(y, 211)
ar = filtro(rs.randn(n), 900) * 0.03 * np.clip((t - P["p06"]) / 2, 0, 1); mx.L += ar; mx.R += np.roll(ar, 317)
b = 60 / 104; k = 0; tb = 0.05
while tb < DUR - 1.4:
    menor = tb < abre; arp = (["D4", "F4", "A4", "D5"] if menor else ["D4", "F#4", "A4", "D5"]); nivel = sum(1 for id in ("p06", "p09", "p11", "p12") if tb >= P[id])
    mx.poe(suave(midi(arp[k % 4]) + (12 if nivel >= 3 and k % 8 == 7 else 0), b * 0.9, 0.2 + 0.03 * nivel), tb, 0.35 if k % 2 else -0.35)
    if nivel >= 1 and k % 4 == 2: mx.poe(suave(midi(arp[(k + 2) % 4]) + 12, b, 0.12), tb + b / 4, 0.1)
    if nivel >= 2 and k % 8 == 0: mx.nota("D2" if menor else "D2", tb, b * 4, 0.34, g=0.9)
    if nivel >= 4 and k % 8 == 4: mx.nota("A4", tb, b * 2, 0.34, g=0.7)
    tb += b / 2; k += 1
for nn in ("D2", "A2", "D3", "F#3", "A3", "D4"): mx.nota(nn, P["p15"] + 0.05, 2.0, 0.45)
mx.sala(0.3, 2.6)
mus = np.stack([mx.L, mx.R], 1)[: int(round(DUR * SR))]
j = int(SR * 0.4); alto = np.sqrt(np.max([np.mean(mus[i:i + j] ** 2) for i in range(0, len(mus) - j, j)]) + 1e-12); mus *= 10 ** (-19 / 20) / alto
tt = np.arange(len(mus)) / SR; fala = np.zeros(len(mus)); R = 5 / 30
for l in tl["linhas"]: fala = np.maximum(fala, np.clip((tt - (l["t0"] - R)) / R, 0, 1) * np.clip((l["t1"] + 0.1 + R - tt) / R, 0, 1))
mus *= (0.45 + (0.2 - 0.45) * fala)[:, None]
mus *= np.clip((DUR - tt) / 0.25, 0, 1)[:, None]
fx = Mix(DUR)
def ruido_faixa(dur, lo, hi): m = int(SR * dur); return signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), rs.randn(m)), np.arange(m) / SR
def som(nome):
    if nome == "hit0": x = np.arange(int(SR * 1.1)) / SR; return np.sin(2 * np.pi * (46 * x + 20 * (1 - np.exp(-x * 20)) / 20)) * np.exp(-x * 4)
    if nome == "whoosh":
        m = int(SR * 0.22); x = np.arange(m) / SR; r = rs.randn(m); y = np.zeros(m)
        for i in range(0, m, 480): fc = 400 + 2400 * (i / m) ** 1.5; y[i:i + 480] = signal.sosfilt(signal.butter(2, [fc * 0.7, fc * 1.4], btype="band", fs=SR, output="sos"), r)[i:i + 480]
        return y * np.sin(np.pi * x / x[-1]) ** 2
    if nome == "freio": x = np.arange(int(SR * 0.55)) / SR; return np.sin(2 * np.pi * (220 * x - 150 * x * x)) * np.exp(-x * 3) * 0.6 + ruido_faixa(0.55, 300, 1500)[0] * np.exp(-x * 5) * 0.5
    if nome == "baque": x = np.arange(int(SR * 0.5)) / SR; y = np.sin(2 * np.pi * (60 * x + 30 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 10); y[: int(SR * 0.03)] += filtro(rs.randn(int(SR * 0.03)), 700) * 0.5; return y
    if nome == "pop": x = np.arange(int(SR * 0.07)) / SR; return np.sin(2 * np.pi * (620 + 2600 * x) * x) * np.exp(-x * 50)
    if nome == "tick": x = np.arange(int(SR * 0.05)) / SR; return (np.sin(2 * np.pi * 1900 * x) + 0.5 * np.sin(2 * np.pi * 2900 * x)) * np.exp(-x * 120)
    if nome == "vento": y, x = ruido_faixa(1.1, 250, 1400); return y * np.sin(np.pi * x / x[-1]) ** 1.5
    if nome == "gelo": y, x = ruido_faixa(0.5, 3500, 9000); return y * np.exp(-x * 7) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 37 * x))) + np.sin(2 * np.pi * 2400 * x) * np.exp(-x * 30) * 0.4
    if nome == "chuva": y, x = ruido_faixa(1.4, 1800, 8000); return y * np.clip(x / 0.25, 0, 1) * np.clip((1.4 - x) / 0.5, 0, 1) * (0.7 + 0.3 * rs.rand(len(x)))
    raise ValueError(nome)
for s in tl["sfx"]:
    y = som(s["som"]); y = y / (np.abs(y).max() + 1e-9) * s["vol"]; fx.poe(y, s["t"] - (0.18 if s["som"] == "whoosh" else 0))
out = mus + np.stack([fx.L, fx.R], 1)[: len(mus)]
out *= min(1.0, 0.84 / np.abs(out).max())
wavfile.write(sys.argv[2], SR, (np.clip(out, -1, 1) * 32767).astype(np.int16))
if len(sys.argv) > 3: shutil.copy(sys.argv[2], sys.argv[3])
print(f"stem {len(out) / SR:.3f} s · pico {20 * np.log10(np.abs(out).max()):.1f} dBFS")
