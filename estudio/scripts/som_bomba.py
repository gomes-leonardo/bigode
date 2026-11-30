# Som do Short "bomba nuclear no Sol" (skill edicao-shorts-dark, passo 6), tudo sintetizado (sem licença de terceiros):
# - música de fundo sem letra, 16 compassos que ocupam o vídeo inteiro (32,0 s = 120 BPM; 32,2 s = 119,25 BPM) e
#   emendam no começo (loop);
#   normalizada em -14 LUFS para que o volume 0,3 do ducking caia em ~-24 LUFS (faixa -22/-26 da skill) e 0,12 sob a fala;
# - SFX separados: boom (impacto grave do frame 0), whoosh curto (cortes), tick (números) e hit (ênfase/revelação).
# uso: python som_bomba.py <pasta_public> [duração do vídeo em s, padrão 32.0]
import re, subprocess, sys, wave
import numpy as np
from scipy import signal

SR = 48000
pub = sys.argv[1]
rr = np.random.default_rng(7)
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

# ---------- música: Lá menor (Am - F - C - G), 16 compassos do tamanho exato do vídeo ----------
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 32.0
COMP = 16
BPM = COMP * 4 * 60 / DUR
beat = 60 / BPM; dur = COMP * 4 * beat
n = int(round(dur * SR)); mus = np.zeros(n)
def nota(f, d, forma="saw", ataque=0.01, sol=0.25):
    t = tt(d); fase = 2 * np.pi * f * t
    w = (2 * ((f * t) % 1) - 1) if forma == "saw" else np.sin(fase) if forma == "sin" else np.sign(np.sin(fase))
    env = np.minimum(1, t / ataque) * np.exp(-t / sol)
    return w * env
ACORDES = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]  # Am F C G (MIDI)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
for c in range(COMP):
    raiz, terca, quinta = ACORDES[c % 4]
    t0 = c * 4 * beat
    # baixo pulsando em colcheias
    for k in range(8):
        i = int((t0 + k * beat / 2) * SR); x = nota(hz(raiz - 24), beat / 2, "saw", 0.005, 0.12)
        mus[i:i + len(x)] += 0.32 * lp(x, 300)[: n - i]
    # pad (acorde sustentado, filtrado)
    pad = sum(nota(hz(m), 4 * beat, "saw", 0.4, 3.0) for m in (raiz, terca, quinta))
    i = int(t0 * SR); mus[i:i + len(pad)] += 0.10 * lp(pad, 1400)[: n - i]
    # arpejo em semicolcheias a partir do compasso 3 (entra a tensão), uma oitava acima
    if c >= 2:
        seq = [raiz, terca, quinta, terca + 12]
        for k in range(16):
            i = int((t0 + k * beat / 4) * SR); x = nota(hz(seq[k % 4] + 12), beat / 4, "sq", 0.003, 0.06)
            mus[i:i + len(x)] += 0.05 * lp(x, 2600)[: n - i]
    # bumbo nos tempos e chimbal nos contratempos
    for k in range(4):
        tb = tt(0.22); kick = np.sin(2 * np.pi * (45 + 70 * np.exp(-tb / 0.03)) * tb) * np.exp(-tb / 0.09)
        i = int((t0 + k * beat) * SR); mus[i:i + len(kick)] += 0.5 * kick[: n - i]
        th = tt(0.05); hat = hp(rr.standard_normal(len(th)), 7000) * np.exp(-th / 0.012)
        i = int((t0 + k * beat + beat / 2) * SR); mus[i:i + len(hat)] += 0.06 * hat[: n - i]
# cauda da reverberação do fim cai no começo (emenda do loop): soma o rabo que passaria de 32 s
mus = np.tanh(1.2 * mus) / np.tanh(1.2)
grava(f"{pub}/musica/bomba-trilha.wav", fade(mus, 0.004, 0.004))
I, tp = lufs(f"{pub}/musica/bomba-trilha.wav")
mus *= 10 ** ((-14 - I) / 20)
mus = np.clip(mus, -10 ** (-1.5 / 20), 10 ** (-1.5 / 20))
grava(f"{pub}/musica/bomba-trilha.wav", fade(mus, 0.004, 0.004))
print("música:", round(dur, 2), "s ·", lufs(f"{pub}/musica/bomba-trilha.wav"))

# ---------- SFX ----------
t = tt(1.2)
boom = np.sin(2 * np.pi * (38 + 90 * np.exp(-t / 0.06)) * t) * np.exp(-t / 0.35) + 0.6 * lp(rr.standard_normal(len(t)), 900) * np.exp(-t / 0.12)
grava(f"{pub}/sfx/bomba/boom.wav", fade(norm(np.tanh(1.6 * boom)), 0.001, 0.15))
t = tt(0.32); x = rr.standard_normal(len(t)); y = np.zeros(len(t)); b = 16
for k in range(b):
    a, c = k * len(t) // b, (k + 1) * len(t) // b; fc = 500 * (4200 / 500) ** ((k + 0.5) / b)
    y[a:c] = bp(x[a:c], fc * 0.7, min(fc * 1.4, 20000))
grava(f"{pub}/sfx/bomba/whoosh.wav", fade(norm(y * np.sin(np.pi * t / t[-1]) ** 1.6, 0.7), 0.002, 0.03))
t = tt(0.07)
grava(f"{pub}/sfx/bomba/tick.wav", fade(norm(np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.012) + 0.4 * hp(rr.standard_normal(len(t)), 4000) * np.exp(-t / 0.004), 0.7), 0.0005, 0.01))
t = tt(0.7)
hit = np.sin(2 * np.pi * (55 + 120 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.18) + 0.5 * bp(rr.standard_normal(len(t)), 1500, 6000) * np.exp(-t / 0.03)
grava(f"{pub}/sfx/bomba/hit.wav", fade(norm(np.tanh(1.4 * hit)), 0.001, 0.1))
print("sfx: boom, whoosh, tick, hit")
