# Stem de MÚSICA + SFX do Short "buraco v3" (a voz do Adriano entra por cima: no render, se o mp3 estiver no clone, ou no mux).
# Música da mesma família do Sol/buraco (sintetizada aqui, sem amostras de terceiros): Mi menor (Em-C-G-D), pulso
# grave constante desde o segundo 0, uma camada de instrumento a mais a cada camada da Terra (crosta: chimbal; manto:
# arpejo; ferro líquido: pad; núcleo: arpejo agudo), SOME POR COMPLETO do plano do Sol (L11) até a subida (L14) e fecha
# no acorde da abertura (L17). Ducking pelos intervalos de fala do voice.json: −23 dB sob a fala, −18 dB nos respiros,
# rampa de 5 quadros. Um único pico de SFX: a virada da gravidade.
# uso: python som_buraco_v2.py <timeline.json exportada do tempo.ts> <saida.wav> [copia.wav]
import json, re, subprocess, sys, wave
import numpy as np
from scipy import signal

SR = 48000
tl = json.load(open(sys.argv[1])); DUR = tl["dur"]; N = int(round(DUR * SR)); P = tl["planos"]
rr = np.random.default_rng(131)
def grava(arq, x, canais=1):
    y = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    if canais == 2: y = np.repeat(y[:, None], 2, axis=1)
    with wave.open(arq, "wb") as w:
        w.setnchannels(canais); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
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

# ---------- música em camadas ----------
def soma(buf, x, t0, g):
    i = int(round(t0 * SR)); m = min(len(x), len(buf) - i)
    if i >= 0 and m > 0: buf[i:i + m] += g * x[:m]
camada = {k: np.zeros(N) for k in ("pulso", "chimbal", "arpejo", "pad", "agudo")}
ACORDES = [(40, 43, 47), (36, 40, 43), (43, 47, 50), (38, 42, 45)]  # Em C G D
BPM = 112.0; beat = 60 / BPM; compasso = 4 * beat
for s0, s1 in [(0.0, P["p17"]), (P["p17"], DUR)]:  # no L17 a harmonia recomeça em Em (o acorde da abertura)
    c, t0 = 0, s0
    while t0 < s1 - 0.05:
        d = min(compasso, s1 - t0); raiz, terca, quinta = ACORDES[c % 4]
        pad = sum(serra(hz(m) * 1.003, d) + serra(hz(m) * 0.997, d) for m in (raiz + 12, terca + 12, quinta + 12, raiz + 24))
        soma(camada["pad"], lp(pad, 2200) * env(d, 0.25, 0.2), t0, 0.05)
        for k in range(int(round(d / beat))):
            tb = tt(0.22); soma(camada["pulso"], np.sin(2 * np.pi * (48 + 70 * np.exp(-tb / 0.03)) * tb) * np.exp(-tb / 0.1), t0 + k * beat, 0.26)
            soma(camada["pulso"], lp(serra(hz(raiz - 12), beat * 0.45), 800) * env(beat * 0.45, 0.01, 0.06), t0 + k * beat + beat / 2, 0.09)
            th = tt(0.05); soma(camada["chimbal"], hp(rr.standard_normal(len(th)), 6500) * np.exp(-th / 0.012), t0 + k * beat + beat / 2, 0.06)
            tn = tt(beat * 0.9); f0 = hz([raiz + 24, quinta + 24, terca + 36, quinta + 24][k % 4])
            soma(camada["arpejo"], (np.sin(2 * np.pi * f0 * tn) + 0.3 * np.sin(4 * np.pi * f0 * tn)) * np.exp(-tn / 0.18) * np.minimum(1, tn / 0.004), t0 + k * beat, 0.08)
            for h in (0, 1):
                tg = tt(beat * 0.45); fa = hz([terca + 48, raiz + 48][h] if k % 2 else [quinta + 36, terca + 48][h])
                soma(camada["agudo"], np.sin(2 * np.pi * fa * tg) * np.exp(-tg / 0.09) * np.minimum(1, tg / 0.003), t0 + k * beat + h * beat / 2, 0.05)
        c += 1; t0 += compasso
t = np.arange(N) / SR
entra = lambda t0, r=0.4: np.clip((t - t0) / r, 0, 1)  # cada camada da Terra acrescenta um instrumento
mus = camada["pulso"] + camada["chimbal"] * entra(P["p03"]) + camada["arpejo"] * entra(P["p04"]) + camada["pad"] * entra(P["p07"]) + camada["agudo"] * entra(P["p10"])
mus = hp(mus, 100, 2); mus = np.tanh(1.1 * mus) / np.tanh(1.1)
tmp = sys.argv[2] + ".mus.wav"; grava(tmp, mus); I, _ = lufs(tmp)
mus *= 10 ** ((-14 - I) / 20)  # referência: −14 LUFS (o nível da voz)

# ducking: 1 sob a fala, 0 nos respiros, com rampa de 5 quadros; depois −23 dB / −18 dB
R = 5 / 30; fala = np.zeros(N)
for a, b in tl["falas"]:
    fala = np.maximum(fala, np.clip(np.minimum((t - (a - R)) / R, ((b + R) - t) / R), 0, 1))
ganho = 10 ** (-18 / 20) + (10 ** (-23 / 20) - 10 ** (-18 / 20)) * fala
# drop TOTAL: a música some no plano do Sol (L11, rampa de 2 quadros) e só volta na subida (L14)
mudo = np.clip(1 - (t - P["p11"]) / (2 / 30), 0, 1); mudo[t >= P["p14"]] = 1
musica = mus * ganho * mudo

# ---------- SFX ----------
def varre(d, f0, f1, curva=1.6):
    tv = tt(d); x = rr.standard_normal(len(tv)); y = np.zeros(len(tv)); b = 18
    for k in range(b):
        a0, c0 = k * len(tv) // b, (k + 1) * len(tv) // b; fc = f0 * (f1 / f0) ** ((k + 0.5) / b)
        y[a0:c0] = bp(x[a0:c0], fc * 0.7, min(fc * 1.4, 20000))
    return y * np.clip(np.sin(np.pi * tv / tv[-1]), 0, None) ** curva
S = {}
x = tt(0.07); S["tick"] = fade(norm(np.sin(2 * np.pi * 1900 * x) * np.exp(-x / 0.012) + 0.4 * hp(rr.standard_normal(len(x)), 4000) * np.exp(-x / 0.004), 0.7), 0.0005, 0.01)
S["whoosh"] = fade(norm(varre(0.26, 500, 4200), 0.7), 0.002, 0.03)
S["sobe"] = fade(norm(varre(0.45, 400, 6000, 1.0), 0.6), 0.002, 0.04)
x = tt(1.1); S["hit0"] = fade(norm(np.tanh(1.4 * (np.sin(2 * np.pi * (40 + 80 * np.exp(-x / 0.05)) * x) * np.exp(-x / 0.32) + 0.4 * lp(rr.standard_normal(len(x)), 1500) * np.exp(-x / 0.06)))), 0.001, 0.12)
x = tt(1.5); S["hit"] = fade(norm(np.tanh(1.6 * (np.sin(2 * np.pi * (42 + 150 * np.exp(-x / 0.02)) * x) * np.exp(-x / 0.38) + 0.6 * bp(rr.standard_normal(len(x)), 1200, 7000) * np.exp(-x / 0.04))), 0.95), 0.001, 0.15)
x = tt(0.35); S["terra"] = fade(norm(sum(lp(rr.standard_normal(len(x)), 1500) * np.exp(-np.maximum(0, x - o) / 0.02) * (x >= o) for o in (0, 0.07, 0.15, 0.22)), 0.55), 0.001, 0.03)
x = tt(0.16); S["toque"] = fade(norm(np.sin(2 * np.pi * (220 + 180 * np.exp(-x / 0.008)) * x) * np.exp(-x / 0.03) + 0.5 * hp(rr.standard_normal(len(x)), 2500) * np.exp(-x / 0.006), 0.7), 0.0005, 0.02)
x = tt(0.7); S["splash"] = fade(norm(bp(rr.standard_normal(len(x)), 700, 6000) * np.exp(-x / 0.14) * np.minimum(1, x / 0.01) + 0.4 * np.sin(2 * np.pi * (300 * np.exp(-x / 0.1) + 90) * x) * np.exp(-x / 0.1), 0.6), 0.002, 0.08)
x = tt(1.4); S["vento"] = fade(norm(bp(rr.standard_normal(len(x)), 300, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * x)) * np.sin(np.pi * x / 1.4) ** 1.2, 0.5), 0.1, 0.2)
x = tt(0.6); S["pim"] = fade(norm(np.sin(2 * np.pi * 1320 * x) * np.exp(-x / 0.15) + 0.4 * np.sin(2 * np.pi * 1980 * x) * np.exp(-x / 0.1), 0.55), 0.002, 0.06)
x = tt(0.4); S["pa"] = fade(norm(np.sin(2 * np.pi * 1450 * x) * np.exp(-x / 0.05) * 0.5 + bp(rr.standard_normal(len(x)), 400, 2500) * np.exp(-x / 0.03) + 0.6 * np.sin(2 * np.pi * 180 * x) * np.exp(-x / 0.06), 0.65), 0.0005, 0.05)
S["queda"] = fade(norm(varre(1.2, 200, 2500, 0.8), 0.6), 0.05, 0.1)
x = tt(2.9); S["acelera"] = fade(norm(bp(rr.standard_normal(len(x)), 250, 3000) * (x / 2.9) ** 1.5 * (0.8 + 0.2 * np.sin(2 * np.pi * (3 + 4 * x) * x)), 0.6), 0.1, 0.12)
x = tt(0.8); S["grave"] = fade(norm(np.sin(2 * np.pi * (58 + 30 * np.exp(-x / 0.1)) * x) * np.exp(-x / 0.3), 0.7), 0.004, 0.1)
x = tt(0.8); S["inverte"] = fade(norm(np.sin(2 * np.pi * (80 + 240 * np.abs(np.cos(np.pi * x / 0.8))) * x) * np.sin(np.pi * x / 0.8), 0.65), 0.01, 0.06)
S["freia"] = fade(norm(varre(1.0, 3000, 250, 1.0), 0.55), 0.01, 0.1)
x = tt(0.06); S["tique"] = fade(norm(np.sin(2 * np.pi * 2400 * x) * np.exp(-x / 0.006), 0.55), 0.0003, 0.01)
S["taque"] = fade(norm(np.sin(2 * np.pi * 1700 * x) * np.exp(-x / 0.008), 0.55), 0.0003, 0.01)
x = tt(0.3); S["racha"] = fade(norm(sum(hp(rr.standard_normal(len(x)), 1800) * np.exp(-np.maximum(0, x - o) / 0.006) * (x >= o) for o in (0, 0.03, 0.05, 0.11, 0.16)) + 0.3 * np.sin(2 * np.pi * 900 * x) * np.exp(-x / 0.03), 0.6), 0.0003, 0.03)
x = tt(0.09); S["clique"] = fade(norm(np.sin(2 * np.pi * 900 * x) * np.exp(-x / 0.012) + 0.6 * hp(rr.standard_normal(len(x)), 3000) * np.exp(-x / 0.005), 0.6), 0.0005, 0.01)
x = tt(1.6); S["piche"] = fade(norm(lp(rr.standard_normal(len(x)), 260) * np.sin(np.pi * x / 1.6) ** 1.5 * (1 + 0.5 * np.sin(2 * np.pi * 2.2 * x)) + 0.5 * np.sin(2 * np.pi * (70 - 14 * x) * x) * np.sin(np.pi * x / 1.6), 0.6), 0.1, 0.2)
x = tt(1.2); S["metal"] = fade(norm(sum(a * np.sin(2 * np.pi * f * x) * np.exp(-x / dc) for f, a, dc in [(523, 1, 0.5), (1245, 0.6, 0.35), (2093, 0.4, 0.25), (3322, 0.25, 0.18)]) + 0.3 * bp(rr.standard_normal(len(x)), 2000, 8000) * np.exp(-x / 0.05), 0.6), 0.002, 0.15)
sfx = np.zeros(N)
for e in tl["sfx"]:
    soma(sfx, S[e["som"]], max(0.0, e["t"]), e["vol"])

# ---------- stem ----------
stem = 0.708 * (musica + sfx)
pico = np.abs(stem).max(); teto = 10 ** (-1.5 / 20)
if pico > teto: stem = np.tanh(stem / pico * 1.2) / np.tanh(1.2) * teto  # limitador suave só se precisar
grava(sys.argv[2], stem, 2)
import os; os.remove(tmp)
for extra in sys.argv[3:]: grava(extra, stem, 2)
i0, i1 = int(8.0 * SR), int(8.4 * SR); j0, j1 = int(27.2 * SR), int(28.8 * SR)
db = lambda v: 20 * np.log10(np.sqrt(np.mean(v ** 2)) + 1e-9)
print(f"stem: {len(stem) / SR:.3f} s · pico {20 * np.log10(np.abs(stem).max()):.1f} dBFS · LUFS {lufs(sys.argv[2])[0]} · música sob a fala {db(musica[i0:i1] * .708):.1f} dBFS · música no plano do Sol (L11) {db(musica[j0:j1]):.0f} dB · L12–L13 {db(musica[int(30 * SR):int(34 * SR)]):.0f} dB")
