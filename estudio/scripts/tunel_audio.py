#!/usr/bin/env python3
"""Stems de áudio do Short tunel-santos-guaruja (sem voz): música (trilha CC0 Aureolus_Omicron) + SFX (biblioteca Mixkit em
estudio/sfx/, sem ambience). Nada é sintetizado: só arquivos gravados, cortados, reamostrados, filtrados e com ganho.

Saída (48 kHz, estéreo, exatamente 80,500 s = 3.864.000 amostras):
  <saida>/tunel-santos-guaruja-musica.wav, <saida>/tunel-santos-guaruja-sfx.wav, <saida>/stem.wav (= música + SFX, limiter no fim)
  <saida>/sfx-usados.txt e <saida>/niveis.txt
uso: python3 scripts/tunel_audio.py <pasta-de-saida>
"""
import json
import math
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfiltfilt

SR = 48000
DUR = 80.5
N = int(DUR * SR)
FPS = 60
RAIZ = Path(__file__).resolve().parent.parent
SFX = RAIZ / "sfx"
MUS = SFX / "musica"
VOZ_RMS = -14.1  # dBFS RMS da voz nas janelas de fala (referência do pedido)

saida = Path(sys.argv[1] if len(sys.argv) > 1 else "out/tunel-audio")
saida.mkdir(parents=True, exist_ok=True)

_cache = {}


def le(p: Path) -> np.ndarray:
    if p not in _cache:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        _cache[p] = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    return _cache[p]


def db(x: float) -> float:
    return 20 * math.log10(max(x, 1e-12))


def reamostra(x: np.ndarray, r: float) -> np.ndarray:
    """toca x com velocidade r (r > 1 = mais rápido e mais agudo), como fita"""
    if abs(r - 1) < 1e-9:
        return x.copy()
    fr = Fraction(r).limit_denominator(200)
    return resample_poly(x, fr.denominator, fr.numerator, axis=0)


def lpf(x: np.ndarray, fc: float) -> np.ndarray:
    sos = butter(2, fc, "low", fs=SR, output="sos")
    return sosfiltfilt(sos, x, axis=0)  # fase zero: dá para cruzar versões com cortes diferentes sem pente


def rampa(n: int, a: float, b: float, i0: int, i1: int) -> np.ndarray:
    """curva 0..n: vale a antes de i0, b depois de i1, cosseno entre os dois"""
    t = np.clip((np.arange(n) - i0) / max(1, i1 - i0), 0, 1)
    return a + (b - a) * (0.5 - 0.5 * np.cos(np.pi * t))


def s2i(t: float) -> int:
    return int(round(t * SR))


# ------------------------------------------------------------------ música
# A = spooky_waltz (frases a cada 6,667 s), D = sad_tune, E = happy_polka
A = le(MUS / "musicbox1_spooky_waltz.ogg")
D = le(MUS / "musicbox3_sad_tune.ogg")
E = le(MUS / "musicbox4_happy_polka.ogg")
O1 = 23.333  # posição da trilha A no quadro 0; o último trecho (A 1,00x) termina exatamente aqui (loop)
XF = 0.2
T_D1, T_E, T_D2, T_A2, T_QUEDA, T_PAY, T_A4 = 664 / FPS, 1300 / FPS, 2705 / FPS, 4321 / FPS, 71.66, 72.46, 4693 / FPS
OD1, OE = 10.12, 13.714
OD2 = OD1 + (T_E - T_D1) * 0.94  # a D volta de onde parou
OA2 = 30.0 - (T_PAY - T_A2) * 1.06  # começo de frase da A (30,0 s) cai no payoff

PRE = 1.0
NT = N + s2i(PRE)
tt = np.arange(NT) / SR - PRE


def trecho(src, t0, t1, ofs, vel):
    y = np.zeros((NT, 2))
    i0 = max(0, s2i(t0 + PRE))
    i1 = min(NT, s2i(t1 + PRE))
    s0 = ofs + (tt[i0] - t0) * vel
    s1 = ofs + (tt[i1 - 1] - t0) * vel + 0.5
    a = src[max(0, s2i(s0) - 2): s2i(s1) + 2]
    a = reamostra(a, vel)
    y[i0:i1] = a[: i1 - i0]
    return y


A100_6k = lpf(A[s2i(10.0): s2i(41.0)], 6000)


def a100(t0, t1, fonte):
    y = np.zeros((NT, 2))
    i0 = max(0, s2i(t0 + PRE))
    i1 = min(NT, s2i(t1 + PRE))
    tv = tt[i0:i1]
    st = np.where(tv >= T_A4 - XF - 0.01, O1 + (tv - DUR), O1 + tv)
    y[i0:i1] = fonte[np.round((st - 10.0) * SR).astype(int)]
    return y


m_A1 = a100(-PRE, T_D1 + XF / 2, A100_6k)
m_A4 = a100(T_A4 - XF / 2, DUR, A100_6k)
m_D1 = lpf(trecho(D, T_D1 - XF / 2, T_E + XF / 2, OD1 - XF / 2 * 0.94, 0.94), 4000)
m_E = lpf(trecho(E, T_E - XF / 2, T_D2 + XF / 2, OE - XF / 2 * 0.96, 0.96), 5000)
D2 = trecho(D, T_D2 - XF / 2, T_A2 + XF / 2, OD2 - XF / 2 * 0.94, 0.94)
m_D2, m_D12 = lpf(D2, 4000), lpf(D2, 1200)
A106 = trecho(A, T_A2 - XF / 2, T_A4 + XF / 2, OA2 - XF / 2 * 1.06, 1.06)
m_A12 = lpf(A106, 1200)

dB = lambda g: 10 ** (g / 20)
i = lambda t: s2i(t + PRE)
sobe = lambda t, w=XF: rampa(NT, 0, 1, i(t - w / 2), i(t + w / 2))
desce = lambda t, w=XF: rampa(NT, 1, 0, i(t - w / 2), i(t + w / 2))
env_A1 = desce(T_D1)
env_D1 = sobe(T_D1) * desce(T_E)
env_E = sobe(T_E) * desce(T_D2)
env_D2 = sobe(T_D2) * desce(T_A2)
env_A = sobe(T_A2) * desce(T_A4)
env_A4 = sobe(T_A4)
q12 = rampa(NT, 0, 1, i(T_QUEDA - 0.05), i(T_QUEDA + 0.05))  # 71,66: cai à metade (-6 dB) e abafa em 1200 Hz
volta = rampa(NT, 0, 1, i(T_PAY - 0.012), i(T_PAY + 0.004))  # 72,46: tudo volta junto, sem filtro, +2 dB
camadas = lambda gm1, gq, gv: (
    m_A1 * env_A1[:, None]
    + (m_D1 * env_D1[:, None] + m_E * env_E[:, None] + m_D2 * (env_D2 * (1 - q12))[:, None]) * gm1
    + m_D12 * (env_D2 * q12)[:, None] * gq
    + (m_A12 * ((1 - volta) * gq)[:, None] + A106 * (volta * gv)[:, None]) * env_A[:, None]
    + m_A4 * env_A4[:, None]
)
base = camadas(1.0, 1.0, 1.0)
from scipy.ndimage import uniform_filter1d

_p = (base[s2i(PRE):] ** 2).mean(axis=1)
_env = 10 * np.log10(uniform_filter1d(_p, size=s2i(0.35), mode="wrap") + 1e-14)
_alvo = float(np.median(_env))
_gdb = uniform_filter1d(np.clip((_alvo - _env) * 0.7, -2.0, 5.0), size=s2i(0.15), mode="wrap")
_gnv = 10 ** (_gdb / 20)
NIVELADOR = np.concatenate([_gnv[len(_gnv) - s2i(PRE):], _gnv])
musica_crua = NIVELADOR[:, None] * camadas(dB(-1), dB(-6), dB(2))

# ------------------------------------------------------------------ SFX (tempos do pedido, linha "Som" de cada cena)
Q = lambda f: f / FPS


def vel(k):
    return float(np.round(0.88 + 0.30 * ((k * 0.6180339887) % 1.0), 3))


EV = []


def ev(t, arq, ref, dur, pico, nota, fi=0.004, fo=None, al="ref", r=None, k=None):
    EV.append(dict(t=t, arq=arq, ref=ref, dur=dur, fi=fi, fo=fo if fo is not None else min(0.5 * dur, 0.25), pico=pico, nota=nota, al=al, r=r if r is not None else vel(len(EV) + 1 if k is None else k)))


def pico_em(arq, a=0.0, b=99.0):
    x = np.abs(le(SFX / f"{arq}.wav")[s2i(a): s2i(b)]).max(axis=1)
    return a + int(x.argmax()) / SR


PICO_W = {"whoosh-air": 0.715, "whoosh-transition": 0.712, "whoosh-arrow": 0.298, "whoosh-swoosh": 0.816, "whoosh-fast": 1.065, "whoosh-windy": 1.06, "whoosh-tunnel": pico_em("whoosh-tunnel")}
# (cena, segundo, arquivo, duração do recorte ou 0, volume pedido, o quê): linhas "Som" do pedido
SOM = [
    ('S01', 0.0, 'water-splash', 0.4, 'baixo', 'água do canal'),
    ('S01', 0.9, 'rumble-bass', 0.4, 'muito baixo', 'navio avançando'),
    ('S01', 1.81, 'shimmer-touch', 0.0, 'baixo', 'ponte fantasma se desenhando'),
    ('S02', 3.36, 'whoosh-transition', 0.0, 'baixo', 'subida da câmera'),
    ('S02', 4.3, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S02B', 5.14, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S02B', 5.55, 'whoosh-windy', 0.4, 'baixo', 'avião passando'),
    ('S02B', 6.0, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S02B', 6.51, 'shimmer-touch', 0.0, 'muito baixo', 'linha de risco'),
    ('S03', 7.07, 'whoosh-transition', 0.0, 'baixo', 'órbita'),
    ('S03', 7.93, 'rumble-bass', 0.4, 'muito baixo', 'navio passando'),
    ('S03', 7.93, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S04', 8.95, 'whoosh-air', 0.4, 'baixo', 'descida'),
    ('S04', 9.35, 'shimmer-touch', 0.0, 'muito baixo', 'ponte sumindo'),
    ('S04', 9.8, 'whoosh-arrow', 0.3, 'baixo', 'linha descendo'),
    ('S04', 9.8, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S04', 10.76, 'whoosh-arrow', 0.3, 'muito baixo', 'linha subindo'),
    ('S05', 11.11, 'whoosh-tunnel', 0.8, 'baixo', 'descida'),
    ('S05', 12.09, 'rumble-bass', 0.4, 'baixo', 'tuneladora'),
    ('S05', 12.71, 'liquid-bubble', 0.3, 'bem baixo', 'argila escorrendo'),
    ('S05', 12.71, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S05', 13.33, 'rumble-bass', 0.4, 'muito baixo', 'argila desabando'),
    ('S06', 14.39, 'whoosh-air', 0.4, 'baixo', 'recuo'),
    ('S06', 14.99, 'whoosh-swoosh', 0.4, 'baixo', 'tuneladora saindo'),
    ('S06', 14.99, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S06', 15.69, 'shimmer-touch', 0.0, 'baixo', 'linha brilhando'),
    ('S07', 16.04, 'whoosh-transition', 0.0, 'baixo', 'órbita'),
    ('S07', 17.21, 'impact-movie', 0.3, 'baixo', 'bloco aparecendo'),
    ('S07', 17.21, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S07', 18.45, 'water-splash', 0.4, 'bem baixo', 'prévia do bloco descendo'),
    ('S07', 18.45, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S08', 19.22, 'whoosh-tunnel', 0.8, 'baixo', 'descida'),
    ('S08', 20.14, 'whoosh-air', 0.3, 'muito baixo', 'caçamba descendo'),
    ('S08', 20.6, 'rumble-bass', 0.4, 'baixo', 'escavação'),
    ('S08', 20.6, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S08', 21.11, 'liquid-bubble', 0.3, 'bem baixo', 'lama assentando'),
    ('S09', 21.71, 'whoosh-transition', 0.0, 'baixo', 'órbita'),
    ('S09', 22.42, 'whoosh-air', 0.4, 'baixo', 'descida para a doca'),
    ('S09', 22.42, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S09', 22.8, 'impact-movie', 0.3, 'muito baixo', 'portão'),
    ('S10', 23.67, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S10', 24.5, 'impact-movie', 0.3, 'muito baixo', 'blocos aparecendo'),
    ('S10', 24.5, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S10', 24.99, 'impact-movie', 0.3, 'muito baixo', 'sexto bloco'),
    ('S11', 25.83, 'whoosh-swoosh', 0.4, 'baixo', 'push-in'),
    ('S11', 26.71, 'whoosh-arrow', 0.3, 'muito baixo', 'cota se desenhando'),
    ('S11', 27.15, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S12', 28.22, 'whoosh-air', 0.4, 'baixo', 'recuo'),
    ('S12', 29.2, 'rumble-bass', 0.4, 'baixo', 'cabos esticados'),
    ('S12', 29.2, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S12', 29.71, 'rumble-bass', 0.3, 'muito baixo', 'esforço'),
    ('S13', 31.0, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S13', 31.97, 'impact-movie', 0.3, 'baixo', 'tampa fechando'),
    ('S13', 31.97, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S13', 32.59, 'filling-sink', 0.4, 'baixo', 'água entrando'),
    ('S13', 33.2, 'filling-sink', 0.4, 'bem baixo', 'nível subindo'),
    ('S13', 33.2, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S14', 34.22, 'whoosh-transition', 0.0, 'baixo', 'órbita'),
    ('S14', 35.18, 'water-splash', 0.4, 'baixo', 'bloco boiando'),
    ('S14', 35.18, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S14', 35.79, 'shower-door-slide', 0.4, 'muito baixo', 'portão abrindo'),
    ('S14', 36.4, 'rumble-bass', 0.4, 'muito baixo', 'rebocadores puxando'),
    ('S14', 36.4, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S15', 37.62, 'whoosh-tunnel', 0.8, 'baixo', 'descida'),
    ('S15', 38.6, 'whoosh-arrow', 0.3, 'muito baixo', 'linhas de prumo'),
    ('S15', 38.6, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S15', 39.12, 'whoosh-arrow', 0.3, 'muito baixo', 'seta'),
    ('S16', 40.2, 'whoosh-swoosh', 0.4, 'baixo', 'push-in'),
    ('S16', 41.16, 'filling-sink', 0.4, 'baixo', 'água entrando'),
    ('S16', 41.16, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S16', 41.77, 'filling-sink', 0.4, 'bem baixo', 'nível subindo'),
    ('S17', 42.88, 'whoosh-tunnel', 0.8, 'baixo', 'descida'),
    ('S17', 43.75, 'rumble-bass', 0.4, 'muito baixo', 'bloco descendo'),
    ('S17', 43.75, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S17', 44.27, 'water-bubble', 0.3, 'bem baixo', 'bolhas'),
    ('S17', 44.73, 'impact-movie', 0.3, 'baixo', 'bloco pousando'),
    ('S18', 45.14, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S18', 46.12, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S18', 46.74, 'liquid-bubble', 0.3, 'bem baixo', 'água empurrando'),
    ('S18', 47.26, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S19', 47.88, 'whoosh-air', 0.4, 'baixo', 'recuo'),
    ('S19', 48.86, 'rumble-bass', 0.4, 'baixo', 'guinchos'),
    ('S19', 48.86, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S19', 49.89, 'impact-movie', 0.3, 'muito baixo', 'blocos quase encostando'),
    ('S20', 50.44, 'whoosh-swoosh', 0.4, 'baixo', 'push-in'),
    ('S20', 51.2, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S20', 51.69, 'liquid-bubble', 0.3, 'muito baixo', 'água'),
    ('S21', 52.31, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S21', 53.25, 'whoosh-arrow', 0.3, 'baixo', 'setas'),
    ('S21', 53.25, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S21', 54.36, 'rumble-bass', 0.3, 'muito baixo', 'bloco andando'),
    ('S22', 54.8, 'whoosh-swoosh', 0.4, 'baixo', 'push-in'),
    ('S22', 55.69, 'impact-movie', 0.3, 'baixo', 'borracha comprimida'),
    ('S22', 55.69, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S23', 56.74, 'whoosh-air', 0.4, 'baixo', 'recuo'),
    ('S23', 57.72, 'whoosh-arrow', 0.3, 'muito baixo', 'setas crescendo'),
    ('S23', 57.72, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S23', 58.95, 'shimmer-touch', 0.0, 'baixo', 'brilho de vedação'),
    ('S24', 59.77, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S24', 60.66, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S24', 61.65, 'liquid-bubble', 0.3, 'muito baixo', 'espaço vazio'),
    ('S25', 62.06, 'whoosh-swoosh', 0.4, 'baixo', 'push-in'),
    ('S25', 62.88, 'impact-movie', 0.3, 'muito baixo', 'pinos'),
    ('S25', 62.88, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S25', 63.36, 'camera-click', 0.0, 'muito baixo', 'bloco nivelado'),
    ('S26', 63.84, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S26', 64.66, 'filling-sink', 0.4, 'muito baixo', 'areia entrando'),
    ('S26', 64.66, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S26', 65.25, 'liquid-bubble', 0.3, 'muito baixo', 'areia assentando'),
    ('S27', 65.78, 'whoosh-air', 0.4, 'baixo', 'subida'),
    ('S27', 66.65, 'rumble-bass', 0.4, 'muito baixo', 'pedras caindo'),
    ('S27', 66.65, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S27', 67.36, 'impact-movie', 0.3, 'muito baixo', 'pedras assentando'),
    ('S28', 67.92, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S28', 68.69, 'impact-movie', 0.3, 'baixo', 'âncora parando'),
    ('S28', 68.69, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S28', 69.15, 'impact-movie', 0.3, 'muito baixo', 'contêiner'),
    ('S29', 69.61, 'whoosh-tunnel', 0.8, 'baixo', 'subida'),
    ('S29', 70.58, 'water-splash', 0.4, 'bem baixo', 'balsa'),
    ('S29', 70.58, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S29', 71.19, 'camera-click', 0.0, 'muito baixo', 'relógio'),
    ('S29', 71.19, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S30', 72.06, 'whoosh-tunnel', 0.8, 'baixo', 'descida'),
    ('S30', 72.53, 'shimmer-whoosh', 0.0, 'baixo', 'no retorno da música (payoff), o SFX mais alto do vídeo'),
    ('S30', 73.04, 'whoosh-fast', 0.4, 'baixo', 'carros passando'),
    ('S30', 73.04, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S30', 73.66, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S31', 74.79, 'whoosh-air', 0.4, 'baixo', 'recuo'),
    ('S31', 75.75, 'impact-movie', 0.3, 'baixo', 'PARABÉNS'),
    ('S31', 75.75, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S31', 76.96, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S31', 77.56, 'whoosh-fast', 0.3, 'muito baixo', 'carros'),
    ('S32', 78.27, 'whoosh-air', 0.4, 'baixo', 'subida'),
    ('S32', 79.15, 'shimmer-touch', 0.0, 'muito baixo', 'ponte fantasma'),
]
# whoosh de cada corte (quadro do corte, arquivo): nome na linha "Som" da cena que entra
WCORTE = [
    (199, 'whoosh-air'),
    (305, 'whoosh-transition'),
    (421, 'whoosh-arrow'),
    (534, 'whoosh-swoosh'),
    (664, 'whoosh-fast'),
    (862, 'whoosh-windy'),
    (958, 'whoosh-air'),
    (1150, 'whoosh-transition'),
    (1300, 'whoosh-arrow'),
    (1417, 'whoosh-swoosh'),
    (1547, 'whoosh-fast'),
    (1690, 'whoosh-windy'),
    (1857, 'whoosh-air'),
    (2050, 'whoosh-transition'),
    (2254, 'whoosh-arrow'),
    (2409, 'whoosh-swoosh'),
    (2570, 'whoosh-fast'),
    (2705, 'whoosh-windy'),
    (2870, 'whoosh-air'),
    (3024, 'whoosh-transition'),
    (3135, 'whoosh-arrow'),
    (3285, 'whoosh-swoosh'),
    (3401, 'whoosh-fast'),
    (3583, 'whoosh-windy'),
    (3721, 'whoosh-air'),
    (3827, 'whoosh-transition'),
    (3944, 'whoosh-arrow'),
    (4072, 'whoosh-swoosh'),
    (4174, 'whoosh-fast'),
    (4321, 'whoosh-windy'),
    (4484, 'whoosh-air'),
    (4693, 'whoosh-transition'),
]
for k, (c, nome) in enumerate(WCORTE):
    pk = -29.0 - 0.5 * ((k * 3) % 4)
    ev(Q(c), nome, PICO_W[nome], 0.34 + 0.02 * (k % 4), pk, f"whoosh de corte (começa em {c - 6}, corte em {c})", fi=0.06, fo=0.15)
    EV[-1]["pre"] = 0.1


def whoosh(t, nome, dur, pk, nota, pre=0.13):
    ev(t + pre, nome, PICO_W[nome], dur, pk, nota, fi=min(0.06, pre * 0.6), fo=dur * 0.45)
    EV[-1]["pre"] = pre


GH = lambda t, nota, pk=-26.0: ev(t, "glass-hit", 0.041, 0.45, pk, nota)
ST = lambda t, nota, pk=-29.5: ev(t, "shimmer-touch", 0.259, 0.50, pk, nota, fi=0.002, fo=0.28)




# impacto do texto: 1 quadro depois da batida na imagem (regra 3 da seção 9)
def curto(t, nome, ref, dur, pk, nota, fi=0.03, fo=None):
    ev(t, nome, ref, dur, pk, nota, fi=fi, fo=fo if fo is not None else dur * 0.45)
    EV[-1]["pre"] = min(0.06, dur * 0.2)


Q1 = 1 / FPS
AG = lambda t, arq, dur, nota, pk=-28.0: curto(t, arq, pico_em(arq, 0.0, 2.2), dur, pk, nota, fi=0.02)
CC = lambda t, nota, pk=-31.0: ev(t, "camera-click", pico_em("camera-click"), 0.12, pk, nota, fi=0.003, fo=0.06)
IM = lambda t, nota, pk: ev(t, "impact-movie", pico_em("impact-movie", 0.0, 1.0), 0.30, pk, nota, fi=0.003, fo=0.18)
NW = {"baixo": -31.5, "bem baixo": -33.0, "muito baixo": -34.0}
for k, (cena, t, arq, dur, nv, oque) in enumerate(SOM):
    nota = f"{cena} {oque} ({nv})"
    if arq == "shimmer-whoosh":
        # o pedido dá 72,46 s (seção 9) e 72,53 s (linha da cena): vale o retorno da música, 72,46 s
        ev(T_PAY, "shimmer-whoosh", 0.457, 0.90, -19.4, f"{cena} retorno da música (payoff): o mais alto", fi=0.02, fo=0.35, r=1.0)
        EV[-1]["pre"] = 0.457 - 0.10
    elif arq == "whoosh-tunnel":
        whoosh(t, arq, 0.80, -32.0, nota, pre=0.35)
        EV[-1]["t"] = t + 0.35
    elif arq.startswith("whoosh"):
        whoosh(t, arq, dur or 0.36, NW[nv], nota, pre=0.03 if nv == "baixo" else 0.10)
    elif arq == "glass-hit":
        GH(t + Q1, nota, pk=-26.5 if "troca" in oque else -26.0)
    elif arq == "shimmer-touch":
        ST(t, nota, pk=-29.5 if nv == "baixo" else -32.0)
    elif arq == "camera-click":
        CC(t, nota)
    elif arq == "impact-movie":
        IM(t + Q1, nota, -27.0 if nv == "baixo" else -33.0)
    elif arq == "rumble-bass":
        curto(t + Q1, arq, 0.20 + 0.11 * ((k * 0.618) % 1), dur, -28.5 if nv == "baixo" else -31.0, nota, fi=0.04)
    else:
        # água, bolhas e portão: recortes curtos, cada um com começo diferente
        ref = pico_em(arq, 0.0, 2.2) if arq in ("water-splash", "liquid-bubble", "water-bubble") else 0.45 + 0.9 * ((k * 0.618) % 1)
        curto(t if t > 0 else 0.03, arq, ref, dur, -28.2 if nv == "baixo" else -30.5 if nv == "bem baixo" else -32.0, nota, fi=0.02)

IMPACTOS = {"glass-hit", "impact-movie"}
GANHO_TEX = float(__import__("os").environ.get("GANHO_TEX", "7.5"))

sfx = np.zeros((N, 2))
linhas_ev = []
for k, e in enumerate(EV):
    x = le(SFX / f"{e['arq']}.wav")
    r = e["r"]
    pre = e.get("pre", 0.0)
    if e["al"] == "fim":
        s_ini = e["ref"] - e["dur"] * r  # tempo da fonte no começo do corte
        t_ini = e["t"] - e["dur"]
    else:
        # ref_fonte cai em t; o corte começa 'pre' antes (em tempo de saída) ou ~10 ms antes nos impactos
        lead = pre if pre > 0 else 0.010
        s_ini = e["ref"] - lead * r
        t_ini = e["t"] - lead
    s_ini = max(0.0, s_ini)
    seg = x[s2i(s_ini): s2i(s_ini + e["dur"] * r + 0.05)]
    seg = reamostra(seg, r)[: s2i(e["dur"])]
    n = len(seg)
    env = np.ones(n)
    nfi = max(1, s2i(e["fi"]))
    nfo = max(1, s2i(e["fo"]))
    env[:nfi] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(nfi) / nfi)
    env[n - nfo:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(nfo) / nfo)
    seg = seg * env[:, None]
    # impactos e texturas +2,5 dB (impact-movie +1, impact-heartbeat +1,5) para o stem ficar perto de -32 LUFS;
    # whooshes, clique e o payoff (shimmer-whoosh, sempre o mais alto) não mudam
    if not (e["arq"].startswith("whoosh") or e["arq"] in ("camera-click", "shimmer-whoosh", "impact-movie")):
        e["pico"] += GANHO_TEX
    # regra b da seção 9: recorte curto de efeito (água, bolhas, gotas) com pico <= -28 dBFS; só os toques de texto e brilhos passam
    if e["arq"] in ("impact-heartbeat", "water-bubble", "liquid-bubble", "water-drop-cave", "filling-sink", "water-splash", "bathroom-drip", "shower-door-slide", "rumble-bass"):
        e["pico"] = min(e["pico"], -32.0 if "muito baixo" in e["nota"] else -30.5 if "bem baixo" in e["nota"] else -28.2)
    seg *= dB(e["pico"]) / np.abs(seg).max()
    e.update(t_ini=t_ini, n=n, seg=seg, i0=s2i(t_ini), red=0.0)

# ------------------------------------------------------------------ teto do barramento de SFX
# Eventos do mesmo quadro (impacto + camada de apoio) somam o pico. Nenhum outro momento pode passar do shimmer-whoosh
# (o som mais alto do vídeo): fora da janela dele, pico do barramento <= -20,5 dBFS e RMS de 400 ms pelo menos 0,5 dB
# abaixo do maior RMS de 400 ms da janela dele. Quem soma acima disso desce por igual (ganho por evento, sem limiter:
# o transiente fica intacto).
TETO_PK = -20.5
SW = next(e for e in EV if e["arq"] == "shimmer-whoosh" and e["t"] == T_PAY)
sw_a, sw_b = SW["i0"], SW["i0"] + SW["n"]


def monta():
    bus = np.zeros((N, 2))
    for e in EV:
        a_, b_ = max(0, e["i0"]), min(N, e["i0"] + e["n"])
        bus[a_:b_] += e["seg"][a_ - e["i0"]: b_ - e["i0"]] * dB(-e["red"])
    return bus


BL, JN, PS = s2i(0.005), s2i(0.4), s2i(0.05)
for _ in range(60):
    sfx = monta()
    pk = np.abs(sfx).max(axis=1)
    piores = []
    for j in range(0, N - BL + 1, BL):
        if j + BL <= sw_a or j >= sw_b:
            v = db(pk[j: j + BL].max())
            if v > TETO_PK:
                piores.append((v - TETO_PK, j, j + BL))
    e2 = (sfx**2).mean(axis=1)
    cs = np.concatenate([[0.0], np.cumsum(e2)])
    rms_j = {j: db(np.sqrt((cs[j + JN] - cs[j]) / JN)) for j in range(0, N - JN + 1, PS)}
    ref_sw = max(v for j, v in rms_j.items() if j < sw_b and j + JN > sw_a)
    for j, v in rms_j.items():
        if (j + JN <= sw_a or j >= sw_b) and v > ref_sw - 0.5:
            piores.append((v - (ref_sw - 0.5), j, j + JN))
    pk_sw = db(pk[sw_a:sw_b].max())
    if pk_sw > -18.3:  # na janela do shimmer-whoosh o barramento inteiro fica <= -18 dBFS: descem os outros
        piores.append((pk_sw + 18.3, sw_a, sw_b))
    if not piores:
        break
    exc, j0, j1 = max(piores)
    for e in EV:
        if e is not SW and e["i0"] < j1 and e["i0"] + e["n"] > j0:
            e["red"] += exc + 0.05
sfx = monta()
for e in EV:
    seg = e["seg"] * dB(-e["red"])
    e.update(rms=db(np.sqrt((seg**2).mean())), pk_real=db(np.abs(seg).max()))

# ------------------------------------------------------------------ ducking da música: -3 dB com rampa de 10 quadros antes de cada impacto
duck = np.ones(NT)
for e in EV:
    if e["arq"] in IMPACTOS and "muito baixo" not in e["nota"]:
        t = e["t"]
        a1 = rampa(NT, 1, dB(-3), i(t - 10 / FPS), i(t))
        a2 = rampa(NT, dB(-3), 1, i(t + 0.30), i(t + 0.30 + 15 / FPS))
        curva = np.where(tt < t, a1, a2)
        duck = np.minimum(duck, curva)


def limiter(x: np.ndarray, teto_db: float, look=0.002, rel=0.08) -> np.ndarray:
    """limiter de pico com antecipação: o ganho desce suave ANTES do pico (mínimo móvel + média curta) e volta com
    soltura exponencial; nunca deixa amostra acima do teto"""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d

    teto = dB(teto_db)
    pk = np.abs(x).max(axis=1)
    g_alvo = np.minimum(1.0, teto / np.maximum(pk, 1e-12))
    la = max(1, s2i(look))
    g_min = minimum_filter1d(g_alvo, size=2 * la + 1)
    g_sm = np.minimum(uniform_filter1d(g_min, size=la + 1), g_alvo)
    a = math.exp(-1 / (rel * SR))
    g = np.empty_like(g_sm)
    atual = 1.0
    for n in range(len(g_sm)):
        alvo = g_sm[n]
        atual = alvo if alvo < atual else min(alvo, 1.0 - (1.0 - atual) * a)
        g[n] = atual
    return x * g[:, None], g


meter = pyln.Meter(SR)

# ganho da música: ~-38 LUFS com picos <= -30,5 dBFS (limiter só na música, com 1 s de pré-rolagem igual ao fim)
mus_d = musica_crua * duck[:, None]
# secante em dB: acha o ganho que dá -37,2 LUFS DEPOIS do limiter
def loud_g(gdb):
    return meter.integrated_loudness(limiter(mus_d * dB(gdb), -30.6, look=0.003, rel=0.12)[0][s2i(PRE):])


g0, g1 = -20.0, -14.0
L0, L1 = loud_g(g0), loud_g(g1)
for _ in range(8):
    if abs(L1 + 36.5) < 0.05:
        break
    g2 = g1 + (-36.5 - L1) * (g1 - g0) / (L1 - L0)
    g0, L0, g1, L1 = g1, L1, g2, loud_g(g2)
g = dB(g1)
musica, g_lim = limiter(mus_d * g, -30.6, look=0.003, rel=0.12)
musica = musica[s2i(PRE):]
g_lim = g_lim[s2i(PRE):]
assert len(musica) == N

# ------------------------------------------------------------------ stem = música + SFX, limiter de true peak no fim (-3,2 dBTP)


def true_peak_db(x):
    up = resample_poly(x, 4, 1, axis=0)
    return db(np.abs(up).max())


stem_soma = musica + sfx
tp_soma = true_peak_db(stem_soma)
stem = limiter(stem_soma, -3.6, look=0.002, rel=0.06)[0]  # limiter de pico sempre no fim (só age acima de -3,6 dBFS)

# ------------------------------------------------------------------ medições
voz = json.load(open(RAIZ / "src/video/tunel-santos-guaruja/tempo/voice.json"))
janelas = [(l["t0"], l["t1"]) for l in voz]
mask = np.zeros(N, bool)
for a, b in janelas:
    mask[s2i(a): s2i(b)] = True
rms = lambda x: db(np.sqrt((x**2).mean())) if len(x) else -120
mus_fala = rms(musica[mask])
# pior decil: janelas de 400 ms dentro da fala
jan = []
for a, b in janelas:
    t = a
    while t + 0.4 <= b + 1e-9:
        jan.append(rms(musica[s2i(t): s2i(t + 0.4)]))
        t += 0.2
pior_decil = float(np.percentile(jan, 90))
L_mus = meter.integrated_loudness(musica)
L_sfx = meter.integrated_loudness(sfx)
L_stem = meter.integrated_loudness(stem)
pk_mus = db(np.abs(musica).max())
tp_stem = true_peak_db(stem)
ev_rms = [e["rms"] for e in EV]
med_sfx = float(np.median(ev_rms))
whoosh_clicks = [e for e in EV if e["arq"].startswith("whoosh") or e["arq"] in ("camera-click", "impact-heartbeat", "water-bubble", "liquid-bubble", "water-drop-cave", "filling-sink", "water-splash", "bathroom-drip", "shower-door-slide", "rumble-bass")]
max_wc = max(e["pk_real"] for e in whoosh_clicks)
sw = SW
pk_bus = np.abs(sfx).max(axis=1)
pk_sw_bus = db(pk_bus[sw_a:sw_b].max())
fora = np.ones(N, bool)
fora[sw_a:sw_b] = False
outros = db(pk_bus[fora].max())
t_outros = int(np.argmax(np.where(fora, pk_bus, 0))) / SR
cs = np.concatenate([[0.0], np.cumsum((sfx**2).mean(axis=1))])
rms_j = {j: db(np.sqrt((cs[j + JN] - cs[j]) / JN)) for j in range(0, N - JN + 1, PS)}
rms_sw = max(v for j, v in rms_j.items() if j < sw_b and j + JN > sw_a)
rms_fora = max(v for j, v in rms_j.items() if j + JN <= sw_a or j >= sw_b)
reduzidos = [e for e in EV if e["red"] > 0]
loop_mus = float(np.abs(musica[-1] - musica[0]).max())

# grava (PCM 24 bits)
sf.write(saida / "tunel-santos-guaruja-musica.wav", musica, SR, subtype="PCM_24")
sf.write(saida / "tunel-santos-guaruja-sfx.wav", sfx, SR, subtype="PCM_24")
sf.write(saida / "stem.wav", stem, SR, subtype="PCM_24")
m24, _ = sf.read(saida / "tunel-santos-guaruja-musica.wav")
s24, _ = sf.read(saida / "tunel-santos-guaruja-sfx.wav")
st24, _ = sf.read(saida / "stem.wav")
resid = db(np.abs(st24 - (m24 + s24)).max())

ok = lambda c: "OK" if c else "FALHOU"
niv = [
    "NÍVEIS DO STEM SEM VOZ (48 kHz, estéreo, 80,500 s = %d amostras)" % N,
    f"Referência da voz: {VOZ_RMS:.1f} dBFS RMS nas janelas de fala (voice.json do vídeo); a voz entra depois no mux.",
    "",
    f"Música sozinha: {L_mus:.1f} LUFS integrado (alvo ~-38, faixa -40..-36) {ok(-40 <= L_mus <= -36)}",
    f"Pico da música: {pk_mus:.1f} dBFS (teto -30) {ok(pk_mus <= -30)}",
    f"Música nas janelas de fala: {mus_fala:.1f} dBFS RMS -> {VOZ_RMS - mus_fala:.1f} dB abaixo da voz (mínimo 22) {ok(VOZ_RMS - mus_fala >= 22)}",
    f"Pior decil (janelas de 400 ms na fala, percentil 90): {pior_decil:.1f} dBFS -> {VOZ_RMS - pior_decil:.1f} dB abaixo (mínimo 18) {ok(VOZ_RMS - pior_decil >= 18)}",
    f"Loop da música: diferença entre a última e a primeira amostra {db(loop_mus):.1f} dBFS (emenda contínua: o fim toca a trilha até o ponto do quadro 0)",
    "",
    f"SFX sozinho: {L_sfx:.1f} LUFS integrado; {len(EV)} eventos",
    f"Mediana do RMS dos eventos de SFX: {med_sfx:.1f} dBFS -> {VOZ_RMS - med_sfx:.1f} dB abaixo da voz (mínimo 14) {ok(VOZ_RMS - med_sfx >= 14)}",
    f"Pico máximo de whooshes, cliques e recortes curtos (água, bolhas, gotas): {max_wc:.1f} dBFS (teto -28) {ok(max_wc <= -28)}",
    f"shimmer-whoosh em {sw['t']:.3f} s: pico do evento {sw['pk_real']:.1f} dBFS, pico do barramento de SFX na janela dele {pk_sw_bus:.1f} dBFS (teto -18) {ok(pk_sw_bus <= -18)}",
    f"O mais alto do vídeo: fora da janela do shimmer-whoosh o maior pico do barramento é {outros:.1f} dBFS (em {t_outros:.2f} s) e o maior RMS de 400 ms é {rms_fora:.1f} dBFS, contra {rms_sw:.1f} dBFS na janela dele {ok(pk_sw_bus > outros and rms_sw > rms_fora)}",
    f"Eventos do mesmo quadro que somavam acima disso e desceram por igual: {len(reduzidos)} ("
    + ", ".join(f"{e['arq']} {round(e['t'] * FPS)} -{e['red']:.1f} dB" for e in reduzidos) + ")",
    "",
    f"Stem (música + SFX): {L_stem:.1f} LUFS integrado (alvo ~-32; sem normalizar para -18), true peak {tp_stem:.1f} dBTP (teto -3) {ok(tp_stem <= -3)}",
    f"Limiter final em -3,6 dBFS no fim do stem: {'sem redução (true peak da soma ' + format(tp_soma, '.1f') + ' dBTP)' if tp_soma <= -3.6 else 'atuou'}; stem - (música + SFX) = {resid:.1f} dBFS (stem = soma)",
    "Ducking: -3 dB com rampa de 10 quadros antes de cada impacto (glass-hit nos textos), volta em 15 quadros; a música não cai entre as falas.",
]
(saida / "niveis.txt").write_text("\n".join(niv) + "\n", encoding="utf-8")

lin = ["SFX USADOS (biblioteca estudio/sfx/, Mixkit Sound Effects Free License; não republicar os arquivos isolados). Sem ambience, nada sintetizado.",
       "corte no vídeo (s) | quadro do pico/impacto | arquivo | velocidade | corte (s) | pico (dBFS) | RMS (dBFS) | o quê", ""]
for e in sorted(EV, key=lambda e: e["t_ini"]):
    lin.append(f"{e['t_ini']:6.3f}-{e['t_ini'] + e['n'] / SR:6.3f} | {round(e['t'] * FPS):4d} | {e['arq']:18s} | {e['r']:.3f}x | {e['n'] / SR:.2f} | {e['pk_real']:6.1f} | {e['rms']:6.1f} | {e['nota']}"
               + (f" (-{e['red']:.1f} dB: soma com o evento do mesmo quadro)" if e["red"] > 0 else ""))
soma = sum(e["n"] for e in EV) / SR
lin += ["", f"Soma das durações dos cortes: {soma:.2f} s em {len(EV)} eventos (maior corte {max(e['n'] for e in EV) / SR:.2f} s).", "",
        "MÚSICA (Aureolus_Omicron, CC0): segmentos (nível-base ~-38 LUFS; nivelador lento circular)",
        f" 0,00-11,07 s   A spooky_waltz 1,00x, trilha {O1:.3f}-{O1 + T_D1:.3f} s, LPF 6000 Hz, 0 dB",
        f" 11,07-21,67 s  D sad_tune 0,94x, trilha desde {OD1:.2f} s, LPF 4000 Hz, -1 dB, crossfade 0,2 s no corte",
        f" 21,67-45,08 s  E happy_polka 0,96x, trilha desde {OE:.2f} s, LPF 5000 Hz, -1 dB, crossfade 0,2 s no corte",
        f" 45,08-71,66 s  D sad_tune 0,94x, trilha desde {OD2:.2f} s, LPF 4000 Hz, -1 dB, crossfade 0,2 s no corte",
        " 71,66-72,02 s  D (continua) cai à metade: -6 dB, LPF 1200 Hz",
        f" 72,02-72,46 s  A spooky_waltz 1,06x, trilha desde {OA2:.2f} s, ainda na queda (-6 dB, LPF 1200 Hz), crossfade 0,2 s no corte",
        " 72,46-78,22 s  A (continua) 1,06x, tudo volta: sem filtro, +2 dB",
        f" 78,22-80,50 s  A spooky_waltz 1,00x, LPF 6000 Hz, 0 dB, crossfade 0,2 s, termina em {O1:.3f} s da trilha = ponto do quadro 0 (loop)",
        f" Ganho final da música {db(g):.1f} dB sobre a trilha e limiter de pico em -30,6 dBFS (pré-rolagem de 1 s igual ao fim)."]
(saida / "sfx-usados.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")
print("\n".join(niv))
print(f"redução do limiter na música: média {db(np.mean(g_lim)):.2f} dB, mínima {db(g_lim.min()):.1f} dB, >3 dB em {100*np.mean(g_lim < dB(-3)):.1f}% do tempo")
