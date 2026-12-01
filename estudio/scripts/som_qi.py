#!/usr/bin/env python3
"""Trilha do vídeo longo "QI dobrando": por capítulo, um stem de MÚSICA (sem ducking — quem abaixa é o <Trilha>,
pelas tabelas de tempo) e um stem de SFX (tique nas trocas de número, sopro nos cortes fortes, grave no frame 0).
cap 1 = TEMA em piano solto e otimista · cap 2 = piano + base rítmica · cap 3 = grave contínuo.
uso: python3 som_qi.py <timeline.json> <pasta_saida> [cap ...]      (também grava o grão de papel em public/qi)"""
import json, os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
rs = np.random.RandomState(11)
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
NOTA = {n: i for i, n in enumerate(["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"])}
def midi(s): return 12 * (int(s[-1]) + 1) + NOTA[s[:-1]]

def piano(m, dur, vel=0.6):
    f = hz(m); n = int(SR * min(dur + 1.6, 5.0)); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(1, 9):
        fk = k * f * np.sqrt(1 + 0.0004 * k * k)
        if fk > 9000: break
        y += np.sin(2 * np.pi * fk * t + rs.rand() * 6.28) * (vel ** (0.6 + 0.25 * k)) / k ** 1.25 * np.exp(-t * (0.9 + 0.45 * k) * (1 + f / 900))
    y *= np.minimum(1, t / 0.004)
    solta = np.clip((dur + 0.25 - t) / 0.35, 0, 1) * 0.75 + 0.25  # abafador
    b, a = signal.butter(2, 900 / (SR / 2)); bat = signal.lfilter(b, a, rs.randn(int(SR * 0.03))) * np.hanning(int(SR * 0.03)) * 0.5 * vel
    y[: len(bat)] += bat
    return y * solta * vel

class Mix:
    def __init__(self, dur): self.n = int(SR * dur) + SR * 6; self.L = np.zeros(self.n); self.R = np.zeros(self.n)
    def poe(self, y, t, pan=0.0, g=1.0):
        i = int(max(0, t) * SR); y = y[: max(0, self.n - i)]
        self.L[i:i + len(y)] += y * g * (1 - max(0, pan)); self.R[i:i + len(y)] += y * g * (1 + min(0, pan))
    def nota(self, nome, t, dur, vel=0.6, g=1.0):
        m = midi(nome) if isinstance(nome, str) else nome
        self.poe(piano(m, dur, vel * (0.9 + 0.2 * rs.rand())), t + rs.randn() * 0.012, pan=(m - 62) / 60, g=g)
    def sala(self, wet=0.2, cauda=1.8):
        n = int(SR * cauda); ir = rs.randn(n) * np.exp(-np.arange(n) / SR * 3.2); b, a = signal.butter(2, 3500 / (SR / 2)); ir = signal.lfilter(b, a, ir); ir /= np.sqrt((ir ** 2).sum())
        for c in ("L", "R"):
            x = getattr(self, c); setattr(self, c, x + signal.fftconvolve(x, np.roll(ir, 37 if c == "R" else 0), mode="full")[: self.n] * wet)
    def grava(self, arq, dur, rms_db=-20.0, pico=0.7):
        x = np.stack([self.L, self.R], 1)[: int(SR * dur)]
        j = int(SR * 0.4); alto = np.sqrt(np.max([np.mean(x[i:i + j] ** 2) for i in range(0, len(x) - j, j)]) + 1e-12)
        x *= min(10 ** (rms_db / 20) / alto, pico / (np.abs(x).max() + 1e-9))
        wavfile.write(arq, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))

# ---------------- TEMA (Fá maior, 8 compassos) ----------------
ACORDES = [("F2", "C3", "A3"), ("E2", "C3", "G3"), ("D2", "A2", "F3"), ("Bb1", "F2", "D3"), ("F2", "C3", "A3"), ("A2", "E3", "C4"), ("Bb1", "F2", "D3"), ("C2", "G2", "E3")]
MELODIA = [[("A4", 0, 1), ("C5", 1, 1), ("F5", 2, 2)], [("E5", 0, 1.5), ("D5", 1.5, 0.5), ("C5", 2, 2)], [("D5", 0, 1), ("F5", 1, 1), ("A5", 2, 2)], [("G5", 0, 1), ("F5", 1, 1), ("D5", 2, 2)],
           [("A4", 0, 1), ("C5", 1, 1), ("F5", 2, 2)], [("E5", 0, 1), ("G5", 1, 1), ("C6", 2, 2)], [("D6", 0, 1.5), ("C6", 1.5, 0.5), ("Bb5", 2, 2)], [("A5", 0, 1), ("G5", 1, 1), ("E5", 2, 2)]]
def tema(mx, t0, bpm, voltas, fim, mel=1.0, mao=1.0, oitava=0, ralo=()):
    b = 60 / bpm; t = t0; v = 0
    while t + 4 * b < fim and v < voltas * 8:
        c = v % 8; volta = v // 8
        if mao:
            for k, passo in enumerate((0, 1, 2, 1, 0, 1, 2, 1) if volta % 2 == 0 else (0, 2, 1, 2, 0, 1, 2, 1)):
                if volta in ralo and k % 2: continue
                mx.nota(ACORDES[c][passo], t + k * b / 2, b * 0.9, 0.34 + 0.08 * (k == 0), g=mao)
        if mel:
            for nome, quando, dur in MELODIA[c]:
                if volta in ralo and quando % 1: continue
                mx.nota(midi(nome) + (12 if (volta == 1 and oitava) else 0), t + quando * b + (0.03 if quando else 0), dur * b, 0.55, g=mel)
        t += 4 * b; v += 1
    return t

def cap1(C, arq):
    dur = C["frames"] / 30; mx = Mix(dur); ult = C["linhas"][-1]["t1"]
    fim = tema(mx, 0.25, 88, 3, ult - 1.0, ralo=(2,))
    for k, n in enumerate(("F2", "C3", "A3", "F4", "A4", "C5", "F5")): mx.nota(n, ult + 0.5 + k * 0.16, 3.2, 0.5)  # respiro: resolve em Fá
    mx.sala(0.22); mx.grava(arq, dur)

def bumbo(dur=0.16):
    t = np.arange(int(SR * dur)) / SR; return np.sin(2 * np.pi * (48 * t + 30 * (1 - np.exp(-t * 40)) / 40)) * np.exp(-t * 22)
def chiado(dur=0.05, corte=6000):
    n = int(SR * dur); b, a = signal.butter(2, corte / (SR / 2), "high"); return signal.lfilter(b, a, rs.randn(n)) * np.exp(-np.arange(n) / SR * 70)
def cap2(C, arq):
    dur = C["frames"] / 30; mx = Mix(dur); L = {l["id"]: l for l in C["linhas"]}; ruim = L["L09"]["t0"]; ult = C["linhas"][-1]["t1"]
    bpm = 96; b = 60 / bpm
    prog = [("D2", "A2", "F3", "A3"), ("Bb1", "F2", "D3", "F3"), ("F2", "C3", "A3", "C4"), ("C2", "G2", "E3", "G3")]
    t = 0.2; k = 0
    while t < ruim - 0.2:
        a = prog[(k // 8) % 4]; passo = k % 8
        if passo in (0, 4): mx.poe(bumbo(), t, 0, 0.5); mx.nota(a[0], t, b * 0.8, 0.42)
        mx.poe(chiado(), t, 0.3 if passo % 2 else -0.3, 0.05 if passo % 2 else 0.09)
        if passo in (1, 3, 6):
            for n in a[2:]: mx.nota(n, t, b * 0.22, 0.4, g=0.8)
        if passo == 0 and (k // 8) % 2 == 0:
            for nome, quando, d in MELODIA[(k // 16) % 8]: mx.nota(nome, t + quando * b, d * b, 0.42, g=0.7)
        t += b / 2; k += 1
    t = ruim + 0.3  # depois da "primeira coisa ruim": a base some, sobra piano grave e espaçado
    for i, n in enumerate(("D2", "A2", "F3", "D2", "Bb1", "F3", "D2", "A2", "E3", "D2", "Bb1", "D3", "D2", "A2", "F3", "D2")):
        if t > ult - 0.5: break
        mx.nota(n, t, 2.2, 0.36 if i % 3 else 0.46); t += b * (2 if i % 3 else 3)
    for n in ("D2", "A2", "D3", "F3"): mx.nota(n, ult + 0.5, 3.4, 0.5)
    mx.sala(0.24, 2.2); mx.grava(arq, dur)

def cap3(C, arq):
    dur = C["frames"] / 30; mx = Mix(dur); n = mx.n; t = np.arange(n) / SR; L = {l["id"]: l for l in C["linhas"]}; ult = C["linhas"][-1]["t1"]
    y = np.zeros(n)
    for f, a, bat in ((36.71, 0.5, 0.07), (73.42, 0.42, 0.11), (110.0, 0.2, 0.05), (146.83, 0.1, 0.13)):
        y += a * np.sin(2 * np.pi * f * t) * (0.75 + 0.25 * np.sin(2 * np.pi * bat * t + f)) + a * 0.5 * np.sin(2 * np.pi * f * 1.004 * t)
    b, a = signal.butter(2, 180 / (SR / 2)); y += signal.lfilter(b, a, rs.randn(n)) * 1.6 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.05 * t))
    env = np.minimum(1, t / 2.5) * (0.8 + 0.2 * np.clip((t - L["L04"]["t0"]) / 6, 0, 1))
    lamp0, pull = L["L08"]["t0"], L["L11"]["t0"]  # a lâmpada: um fio agudo e fraco que incha no pull-out
    fio = 0.05 * np.sin(2 * np.pi * 880 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 5.5 * t)) * np.clip((t - lamp0) / 1.5, 0, 1) * np.clip((L["L12"]["t0"] - t) / 0.8, 0, 1) * (1 + 1.5 * np.clip((t - pull) / 1.2, 0, 1))
    y = y * env + fio
    y *= 1 - 0.85 * np.clip((t - L["L17"]["t0"]) / 0.4, 0, 1) * np.clip((ult + 0.4 - t) / 0.4, 0, 1)  # "não é o corpo": o grave recua
    mx.L += y; mx.R += np.roll(y, 211)
    for i, tt in enumerate(np.arange(4.0, ult, 7.5)): mx.nota("D2" if i % 2 == 0 else "A1", tt, 4, 0.5, g=1.4)
    for nn in ("D2", "A2", "D3"): mx.nota(nn, ult + 0.6, 4, 0.55, g=1.5)
    mx.sala(0.2, 2.4); mx.grava(arq, dur, rms_db=-21)

def zera(mx, a, b, r=0.02):
    """silêncio planejado de verdade no stem: zera [a, b] com rampa curta"""
    t = np.arange(mx.n) / SR; g = 1 - np.clip((t - a) / r, 0, 1) * np.clip((b - t) / r, 0, 1); mx.L *= g; mx.R *= g

def cap4(C, arq):
    """nota sustentada, quase silêncio"""
    dur = C["frames"] / 30; mx = Mix(dur); n = mx.n; t = np.arange(n) / SR; ult = C["linhas"][-1]["t1"]; y = np.zeros(n)
    for f, a, bat in ((220.0, 0.5, 0.06), (220.6, 0.4, 0.09), (110.0, 0.28, 0.04), (329.63, 0.1, 0.11), (440.0, 0.07, 0.07)):
        y += a * np.sin(2 * np.pi * f * t) * (0.7 + 0.3 * np.sin(2 * np.pi * bat * t + f))
    y *= np.minimum(1, t / 3.0)
    mx.L += y; mx.R += np.roll(y, 173)
    for nome, tt in (("A2", 18.2), ("E3", 33.0), ("A2", 39.2)): mx.nota(nome, tt, 5, 0.4, g=1.3)
    for nn in ("A2", "E3", "A3", "C4"): mx.nota(nn, ult + 0.5, 4, 0.5, g=1.5)
    mx.sala(0.25, 2.6); mx.grava(arq, dur, rms_db=-23)

def cap5(C, arq):
    """pulso rápido que PARA no muro (L08)"""
    dur = C["frames"] / 30; mx = Mix(dur); L = {l["id"]: l for l in C["linhas"]}; muro = L["L08"]["t0"]; b = 60 / 132
    t = 0.15; k = 0
    while t < muro - 0.05:
        passo = k % 8; grau = ("D3", "D3", "A3", "D3", "F3", "D3", "A3", "C4")[passo]
        mx.nota(grau, t, b * 0.22, 0.42 + 0.1 * (passo == 0), g=0.9)
        if passo % 2 == 0: mx.poe(bumbo(0.12), t, 0, 0.32)
        mx.poe(chiado(0.03), t, 0.3 if passo % 2 else -0.3, 0.05)
        if passo == 0 and (k // 8) % 2 == 1: mx.nota(("D2", "Bb1", "F2", "C2")[(k // 16) % 4], t, b * 3, 0.5)
        t += b / 2; k += 1
    mx.sala(0.15, 1.2); zera(mx, muro - 0.01, dur + 5); mx.grava(arq, dur)

def cap6(C, arq):
    """10 s de nada; depois piano lento e espaçado"""
    dur = C["frames"] / 30; mx = Mix(dur); ult = C["linhas"][-1]["t1"]; b = 60 / 54
    prog = [("D2", "A2", "F3"), ("Bb1", "F2", "D3"), ("F2", "C3", "A3"), ("C2", "G2", "E3")]
    t = 10.6; k = 0
    while t < ult - 1:
        a = prog[(k // 4) % 4]; mx.nota(a[k % 3], t, b * 2.4, 0.4 if k % 4 else 0.5)
        if k % 4 == 2: mx.nota(("A4", "F4", "C5", "G4")[(k // 4) % 4], t + b * 0.5, b * 2, 0.36, g=0.8)
        t += b; k += 1
    for nn in ("D2", "A2", "F3", "A3", "D4"): mx.nota(nn, ult + 0.6, 4.5, 0.5)
    mx.sala(0.26, 2.6); zera(mx, -1, 9.97); mx.grava(arq, dur)

MENOR = {"A": "Ab", "E": "Eb", "D": "C#"}
def cap7(C, arq):
    """tema do cap 1 em tom menor; 8 s de silêncio antes da pergunta; depois o tema volta em maior, de manhã"""
    global ACORDES, MELODIA
    dur = C["frames"] / 30; mx = Mix(dur); L = {l["id"]: l for l in C["linhas"]}; ult = C["linhas"][-1]["t1"]
    A0, M0 = ACORDES, MELODIA; men = lambda nome: MENOR.get(nome[:-1], nome[:-1]) + nome[-1]
    ACORDES = [tuple(men(x) for x in a) for a in A0]; MELODIA = [[(men(nome), q, d) for nome, q, d in c] for c in M0]
    tema(mx, 0.3, 70, 2, L["L18"]["t1"] - 2.0, ralo=(1,))
    for nn in ("F2", "C3", "Ab3", "C4"): mx.nota(nn, L["L18"]["t0"] + 0.2, 3, 0.45)
    ACORDES, MELODIA = A0, M0
    mx.sala(0.24, 2.2); zera(mx, L["L18"]["t1"] + 0.12, L["L19"]["t0"] - 0.06)
    volta = Mix(dur); tema(volta, L["L19"]["t0"] + 0.1, 80, 1, ult - 2.0, mao=0.8)
    for k, n in enumerate(("F2", "C3", "A3", "F4", "A4", "C5", "F5")): volta.nota(n, ult - 3.0 + k * 0.16, 4.2, 0.5)
    volta.sala(0.22); mx.L += volta.L; mx.R += volta.R
    mx.grava(arq, dur)

def efeitos(C, arq):
    dur = C["frames"] / 30; mx = Mix(dur)
    for s in C["sfx"]:
        if s["tipo"] == "tique":
            t = np.arange(int(SR * 0.05)) / SR; mx.poe((np.sin(2 * np.pi * 2200 * t) + 0.6 * np.sin(2 * np.pi * 3300 * t)) * np.exp(-t * 130) * 0.11, s["t"])
        elif s["tipo"] == "sopro":
            n = int(SR * 0.26); t = np.arange(n) / SR; r = rs.randn(n); y = np.zeros(n)
            for i in range(0, n, 480):
                fc = 350 + 2600 * (i / n) ** 1.5; b, a = signal.butter(2, [fc * 0.7 / (SR / 2), fc * 1.4 / (SR / 2)], "band"); y[i:i + 480] = signal.lfilter(b, a, r)[i:i + 480]
            mx.poe(y * np.sin(np.pi * t / t[-1]) ** 2 * 0.16, s["t"] - 0.2, 0.0)
        elif s["tipo"] == "estalo":  # estalo seco (a régua parte): clique + madeira curta
            n = int(SR * 0.09); t = np.arange(n) / SR; b, a = signal.butter(2, [900 / (SR / 2), 5200 / (SR / 2)], "band")
            mx.poe((signal.lfilter(b, a, rs.randn(n)) * np.exp(-t * 90) * 1.3 + np.sin(2 * np.pi * 310 * t) * np.exp(-t * 60) * 0.5) * 0.5, s["t"])
        elif s["tipo"] == "baque":  # o muro cai: baque grave e curto
            t = np.arange(int(SR * 0.7)) / SR; b, a = signal.butter(2, 400 / (SR / 2))
            y = np.sin(2 * np.pi * (52 * t + 34 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 7) * 0.6; y[: int(SR * 0.05)] += signal.lfilter(b, a, rs.randn(int(SR * 0.05))) * 0.5
            mx.poe(y, s["t"])
        else:
            t = np.arange(int(SR * 1.2)) / SR; mx.poe(np.sin(2 * np.pi * (44 * t + 18 * (1 - np.exp(-t * 18)) / 18)) * np.exp(-t * 3.6) * 0.55 + chiado(0.03, 800)[0] * 0, s["t"])
    x = np.stack([mx.L, mx.R], 1)[: int(SR * dur)]
    wavfile.write(arq, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))

def grao(pasta):
    from PIL import Image, ImageDraw, ImageFilter
    w, h = 2160, 1260; r = np.random.RandomState(5)
    fino = r.randn(h, w) * 3.0
    mancha = np.asarray(Image.fromarray((r.rand(h // 12, w // 12) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(14)), np.float32) / 255 - 0.5
    fib = Image.new("L", (w, h), 0); d = ImageDraw.Draw(fib)
    for _ in range(900):
        x, y, a, l = r.rand() * w, r.rand() * h, r.rand() * 6.28, 6 + r.rand() * 22
        d.line([x, y, x + np.cos(a) * l, y + np.sin(a) * l], fill=int(60 + r.rand() * 120), width=1)
    fib = np.asarray(fib.filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255
    claro = 247 - np.abs(fino) * 1.3 + mancha * 16 - fib * 16
    Image.fromarray(np.clip(np.stack([claro, claro - 1.5, claro - 5], 2), 0, 255).astype(np.uint8)).save(os.path.join(pasta, "grao-claro.jpg"), quality=88)
    escuro = np.abs(fino) * 1.5 + (mancha + 0.5) * 11 + fib * 20
    Image.fromarray(np.clip(np.stack([escuro * 1.05, escuro * 0.95, escuro * 0.8], 2), 0, 255).astype(np.uint8)).save(os.path.join(pasta, "grao-escuro.jpg"), quality=88)
    yy, xx = np.mgrid[0:1080, 0:1920]; dd = np.hypot((xx - 960) / 960, (yy - 540) / 540) / np.sqrt(2)
    v = 1 - 0.2 * np.clip((dd - 0.5) / 0.5, 0, 1) ** 1.6
    Image.fromarray(np.clip(np.stack([255 * v, 250 * v + 5 * v * v, 238 * v + 10 * v * v], 2), 0, 255).astype(np.uint8)).save(os.path.join(pasta, "vinheta.png"))

if __name__ == "__main__":
    caps = json.load(open(sys.argv[1])); pasta = sys.argv[2]; os.makedirs(pasta, exist_ok=True)
    quais = sys.argv[3:] or [c["id"] for c in caps]
    if not os.path.exists(os.path.join(pasta, "..", "grao-claro.jpg")): grao(os.path.join(pasta, ".."))
    for C in caps:
        if C["id"] not in quais: continue
        {"cap1": cap1, "cap2": cap2, "cap3": cap3, "cap4": cap4, "cap5": cap5, "cap6": cap6, "cap7": cap7}[C["id"]](C, os.path.join(pasta, C["id"] + "-musica.wav"))
        efeitos(C, os.path.join(pasta, C["id"] + "-sfx.wav"))
        for k in ("musica", "sfx"):  # mp3 192k no repositório (o wav é só intermediário)
            a = os.path.join(pasta, f"{C['id']}-{k}.wav"); os.system(f'ffmpeg -v error -y -i "{a}" -c:a libmp3lame -b:a 192k "{a[:-4]}.mp3"'); os.remove(a)
        print(C["id"], "ok", round(C["frames"] / 30, 3), "s")
