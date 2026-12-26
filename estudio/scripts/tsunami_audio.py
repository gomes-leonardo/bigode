#!/usr/bin/env python3
"""Stems de áudio do Short tsunami-alternativas (sem voz): música (trilha CC0 Aureolus_Omicron) + SFX (biblioteca Mixkit em
estudio/sfx/, sem ambience). Nada é sintetizado: só arquivos gravados, cortados, reamostrados, filtrados e com ganho.

Saída (48 kHz, estéreo, exatamente 66,500 s = 3.192.000 amostras):
  <saida>/tsunami-alternativas-musica.wav, <saida>/tsunami-alternativas-sfx.wav, <saida>/stem.wav (= música + SFX, limiter no fim)
  <saida>/sfx-usados.txt e <saida>/niveis.txt
uso: python3 scripts/tsunami_audio.py <pasta-de-saida>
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
DUR = 66.5
N = int(DUR * SR)
FPS = 60
RAIZ = Path(__file__).resolve().parent.parent
SFX = RAIZ / "sfx"
MUS = SFX / "musica"
VOZ_RMS = -14.7  # dBFS RMS da voz nas janelas de fala (referência do pedido)

saida = Path(sys.argv[1] if len(sys.argv) > 1 else "out/tsunami-audio")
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
T_D1, T_AM, T_D2, T_E, T_D3, T_A2, T_QUEDA, T_PAY, T_A4 = 193 / FPS, 778 / FPS, 1017 / FPS, 1313 / FPS, 1901 / FPS, 3667 / FPS, 60.75, 61.56, 3880 / FPS
OD1, OE = 10.12, 13.714
OD2 = OD1 + (T_AM - T_D1) * 0.94  # a D volta de onde parou, nas duas vezes
OD3 = OD2 + (T_E - T_D2) * 0.94
OAM = O1 + T_D1  # a A do meio continua de onde a do gancho parou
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
h = XF / 2
m_D1 = lpf(trecho(D, T_D1 - h, T_AM + h, OD1 - h * 0.94, 0.94), 4000)
m_AM = trecho(A100_6k, T_AM - h, T_D2 + h, OAM - 10.0 - h, 1.0)
m_D2 = lpf(trecho(D, T_D2 - h, T_E + h, OD2 - h * 0.94, 0.94), 4000)
m_E = lpf(trecho(E, T_E - h, T_D3 + h, OE - h * 0.96, 0.96), 5000)
D3 = trecho(D, T_D3 - h, T_A2 + h, OD3 - h * 0.94, 0.94)
m_D3, m_D12 = lpf(D3, 4000), lpf(D3, 1200)
A106 = trecho(A, T_A2 - h, T_A4 + h, OA2 - h * 1.06, 1.06)
m_A12 = lpf(A106, 1200)

dB = lambda g: 10 ** (g / 20)
i = lambda t: s2i(t + PRE)
sobe = lambda t, w=XF: rampa(NT, 0, 1, i(t - w / 2), i(t + w / 2))
desce = lambda t, w=XF: rampa(NT, 1, 0, i(t - w / 2), i(t + w / 2))
env_A1 = desce(T_D1)
env_D1 = sobe(T_D1) * desce(T_AM)
env_AM = sobe(T_AM) * desce(T_D2)
env_D2 = sobe(T_D2) * desce(T_E)
env_E = sobe(T_E) * desce(T_D3)
env_D3 = sobe(T_D3) * desce(T_A2)
env_A = sobe(T_A2) * desce(T_A4)
env_A4 = sobe(T_A4)
q12 = rampa(NT, 0, 1, i(T_QUEDA - 0.05), i(T_QUEDA + 0.05))  # 60,75: cai à metade (-6 dB) e abafa em 1200 Hz
volta = rampa(NT, 0, 1, i(T_PAY - 0.012), i(T_PAY + 0.004))  # 61,56: tudo volta junto, sem filtro, +2 dB
camadas = lambda gm1, gq, gv: (
    m_A1 * env_A1[:, None]
    + (m_D1 * env_D1[:, None] + m_AM * env_AM[:, None] + m_D2 * env_D2[:, None] + m_E * env_E[:, None] + m_D3 * (env_D3 * (1 - q12))[:, None]) * gm1
    + m_D12 * (env_D3 * q12)[:, None] * gq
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
    ('S01', 0.0, 'water-splash', 0.4, 'baixo', 'mar recuando'),
    ('S01', 0.9, 'rumble-bass', 0.4, 'muito baixo', 'onda do horizonte'),
    ('S01', 1.81, 'shimmer-touch', 0.0, 'baixo', 'areia molhada brilhando'),
    ('S02', 3.26, 'whoosh-transition', 0.0, 'baixo', 'subida da câmera'),
    ('S02', 4.22, 'whoosh-fast', 0.3, 'muito baixo', 'carros entrando'),
    ('S02', 4.22, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S02', 5.33, 'impact-movie', 0.3, 'muito baixo', 'carro parado'),
    ('S02', 5.33, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S03', 6.08, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S03', 6.93, 'whoosh-arrow', 0.3, 'baixo', 'trilha se desenhando'),
    ('S03', 6.93, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S03', 7.94, 'whoosh-swoosh', 0.4, 'muito baixo', 'chegada ao topo'),
    ('S03', 7.94, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S03', 8.44, 'shimmer-touch', 0.0, 'muito baixo', 'círculo seguro'),
    ('S05', 9.09, 'whoosh-transition', 0.0, 'baixo', 'órbita'),
    ('S05', 9.93, 'shimmer-touch', 0.0, 'muito baixo', 'linha coral'),
    ('S05', 9.93, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S06', 10.92, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S06', 11.79, 'camera-click', 0.0, 'muito baixo', 'relógio'),
    ('S06', 11.79, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S06', 12.3, 'rumble-bass', 0.4, 'baixo', 'onda avançando'),
    ('S07', 13.02, 'whoosh-transition', 0.0, 'baixo', 'subida'),
    ('S07', 13.87, 'whoosh-arrow', 0.3, 'baixo', 'setas'),
    ('S07', 13.87, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S07', 14.37, 'shimmer-touch', 0.0, 'muito baixo', 'contorno da torre'),
    ('S08', 14.82, 'whoosh-swoosh', 0.4, 'baixo', 'push-in'),
    ('S08', 15.68, 'shimmer-touch', 0.0, 'baixo', 'seta brilhando'),
    ('S08', 15.68, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S08', 16.19, 'impact-movie', 0.3, 'muito baixo', 'torre ficando sólida'),
    ('S09', 17.0, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S09', 17.84, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S10', 18.78, 'whoosh-swoosh', 0.4, 'baixo', 'push-in'),
    ('S10', 19.75, 'water-splash', 0.4, 'baixo', 'água entrando'),
    ('S10', 19.75, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S10', 20.36, 'impact-movie', 0.3, 'baixo', 'carro batendo'),
    ('S10', 20.86, 'impact-trailer', 0.3, 'baixo', 'tronco batendo'),
    ('S10', 20.86, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S10', 21.37, 'rumble-bass', 0.4, 'muito baixo', 'casa cedendo'),
    ('S11', 21.93, 'whoosh-transition', 0.0, 'baixo', 'subida'),
    ('S11', 22.89, 'impact-movie', 0.3, 'baixo', 'colunas subindo'),
    ('S11', 22.89, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S11', 23.49, 'shimmer-touch', 0.0, 'muito baixo', 'ferragens'),
    ('S12', 24.55, 'whoosh-air', 0.4, 'baixo', 'órbita'),
    ('S12', 24.95, 'rumble-bass', 0.4, 'baixo', 'tremor'),
    ('S12', 25.41, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S12', 25.91, 'water-splash', 0.4, 'muito baixo', 'onda'),
    ('S13', 26.47, 'whoosh-tunnel', 0.8, 'baixo', 'descida'),
    ('S13', 27.3, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S14', 28.28, 'whoosh-air', 0.4, 'baixo', 'travelling'),
    ('S14', 29.05, 'water-splash', 0.4, 'baixo', 'água passando'),
    ('S14', 29.05, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S15', 29.92, 'whoosh-swoosh', 0.4, 'baixo', 'recuo'),
    ('S15', 30.75, 'impact-movie', 0.3, 'muito baixo', 'água batendo'),
    ('S15', 30.75, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S15', 31.24, 'water-bubble', 0.3, 'muito baixo', 'água passando livre'),
    ('S16', 31.73, 'whoosh-transition', 0.0, 'baixo', 'subida'),
    ('S16', 32.18, 'rumble-bass', 0.4, 'baixo', 'onda'),
    ('S16', 32.69, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S16', 33.29, 'water-splash', 0.4, 'muito baixo', 'tronco'),
    ('S16', 33.79, 'whoosh-fast', 0.3, 'muito baixo', 'pedaço de casa'),
    ('S17', 35.0, 'whoosh-swoosh', 0.4, 'baixo', 'push-in'),
    ('S17', 35.81, 'shimmer-touch', 0.0, 'muito baixo', 'ferragens'),
    ('S17', 35.81, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S18', 36.66, 'whoosh-air', 0.4, 'baixo', 'recuo'),
    ('S18', 37.48, 'water-splash', 0.4, 'muito baixo', 'água chegando'),
    ('S18', 37.91, 'glass-break', 0.3, 'baixo', 'painéis quebrando'),
    ('S18', 37.91, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S18', 38.86, 'impact-movie', 0.3, 'muito baixo', 'torre firme'),
    ('S18', 38.86, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S19', 39.26, 'whoosh-transition', 0.0, 'baixo', 'recuo'),
    ('S19', 39.67, 'rumble-bass', 0.4, 'baixo', 'tremor'),
    ('S19', 40.12, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S19', 40.63, 'rumble-rocket', 0.4, 'muito baixo', 'tremor continuando'),
    ('S20', 41.26, 'whoosh-swoosh', 0.4, 'baixo', 'push-in'),
    ('S20', 41.69, 'shimmer-touch', 0.0, 'muito baixo', 'ferragens'),
    ('S20', 41.69, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S20', 41.95, 'rumble-bass', 0.4, 'muito baixo', 'torre flexionando'),
    ('S20', 42.67, 'impact-movie', 0.3, 'muito baixo', 'torre firme'),
    ('S20', 42.67, 'glass-hit', 0.0, 'baixo', 'troca de texto'),
    ('S20B', 42.94, 'whoosh-air', 0.4, 'baixo', 'recuo'),
    ('S20B', 43.35, 'rumble-bass', 0.4, 'muito baixo', 'torre flexionando'),
    ('S20B', 43.8, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S20B', 44.72, 'impact-movie', 0.3, 'muito baixo', 'torre firme'),
    ('S21', 45.02, 'whoosh-transition', 0.0, 'baixo', 'órbita'),
    ('S21', 45.81, 'whoosh-arrow', 0.3, 'baixo', 'escada aparecendo'),
    ('S21', 45.81, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S22', 46.7, 'whoosh-swoosh', 0.4, 'baixo', 'subida'),
    ('S22', 47.06, 'footsteps-stones', 0.4, 'muito baixo', 'subida'),
    ('S22', 47.47, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S22', 47.87, 'shimmer-touch', 0.0, 'muito baixo', 'plataforma'),
    ('S23', 48.65, 'whoosh-air', 0.4, 'baixo', 'descida'),
    ('S23', 49.06, 'water-splash', 0.4, 'baixo', 'primeira onda'),
    ('S23', 49.52, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S23', 50.14, 'rumble-bass', 0.4, 'muito baixo', 'segunda onda'),
    ('S24', 50.8, 'whoosh-transition', 0.0, 'baixo', 'travelling'),
    ('S24', 51.19, 'water-splash', 0.4, 'muito baixo', 'ondas'),
    ('S24', 51.62, 'camera-click', 0.0, 'muito baixo', 'relógio'),
    ('S24', 51.62, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S25', 52.59, 'whoosh-swoosh', 0.4, 'baixo', 'subida'),
    ('S25', 53.55, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S25', 54.15, 'water-bubble', 0.3, 'muito baixo', 'água baixando'),
    ('S25', 54.65, 'liquid-bubble', 0.3, 'muito baixo', 'rua reaparecendo'),
    ('S26', 55.51, 'whoosh-transition', 0.0, 'baixo', 'subida'),
    ('S26', 56.44, 'whoosh-arrow', 0.3, 'baixo', 'trilha'),
    ('S26', 57.03, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S26', 57.62, 'shimmer-touch', 0.0, 'muito baixo', 'círculo seguro'),
    ('S27', 58.8, 'whoosh-air', 0.4, 'baixo', 'órbita'),
    ('S27', 59.62, 'whoosh-arrow', 0.3, 'baixo', 'seta'),
    ('S27', 59.62, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S27', 60.19, 'shimmer-touch', 0.0, 'muito baixo', 'plataforma'),
    ('S28', 61.16, 'whoosh-swoosh', 0.4, 'baixo', 'descida'),
    ('S28', 62.01, 'shimmer-whoosh', 0.0, 'baixo', 'retorno da música'),
    ('S28', 62.01, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S29', 62.91, 'whoosh-transition', 0.0, 'baixo', 'órbita'),
    ('S29', 63.76, 'water-splash', 0.4, 'baixo', 'onda passando'),
    ('S29', 63.76, 'glass-hit', 0.0, 'baixo', 'texto'),
    ('S30', 64.71, 'whoosh-air', 0.4, 'baixo', 'movimento'),
    ('S30', 65.56, 'shimmer-touch', 0.0, 'muito baixo', 'areia molhada'),
]
# whoosh de cada corte (quadro do corte, arquivo): nome na linha "Som" da cena que entra
WCORTE = [
    (193, 'whoosh-air'),
    (362, 'whoosh-transition'),
    (542, 'whoosh-arrow'),
    (652, 'whoosh-swoosh'),
    (778, 'whoosh-fast'),
    (886, 'whoosh-windy'),
    (1017, 'whoosh-air'),
    (1124, 'whoosh-transition'),
    (1313, 'whoosh-arrow'),
    (1470, 'whoosh-swoosh'),
    (1585, 'whoosh-fast'),
    (1694, 'whoosh-windy'),
    (1792, 'whoosh-air'),
    (1901, 'whoosh-transition'),
    (2097, 'whoosh-arrow'),
    (2197, 'whoosh-swoosh'),
    (2353, 'whoosh-fast'),
    (2474, 'whoosh-windy'),
    (2573, 'whoosh-air'),
    (2698, 'whoosh-transition'),
    (2800, 'whoosh-arrow'),
    (2916, 'whoosh-swoosh'),
    (3045, 'whoosh-fast'),
    (3152, 'whoosh-windy'),
    (3328, 'whoosh-air'),
    (3525, 'whoosh-transition'),
    (3667, 'whoosh-arrow'),
    (3772, 'whoosh-swoosh'),
    (3880, 'whoosh-fast'),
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
IM = lambda t, nota, pk, arq="impact-movie": ev(t, arq, pico_em(arq, 0.0, 0.25 if arq == "glass-break" else 1.0), 0.30, pk, nota, fi=0.003, fo=0.18)
NW = {"baixo": -31.5, "bem baixo": -33.0, "muito baixo": -34.0}
for k, (cena, t, arq, dur, nv, oque) in enumerate(SOM):
    nota = f"{cena} {oque} ({nv})"
    if arq == "shimmer-whoosh":
        # o pedido dá 61,56 s (seção 9) e 62,01 s (linha da cena): vale o retorno da música, 61,56 s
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
    elif arq in ("impact-movie", "impact-trailer", "glass-break"):
        IM(t + Q1, nota, -28.1 if nv == "baixo" else -33.0, arq)
    elif arq.startswith("rumble"):
        curto(t + Q1, arq, 0.20 + 0.11 * ((k * 0.618) % 1), dur, -28.5 if nv == "baixo" else -31.0, nota, fi=0.04)
    else:
        # água, bolhas e portão: recortes curtos, cada um com começo diferente
        ref = pico_em(arq, 0.0, 2.2) if arq in ("water-splash", "liquid-bubble", "water-bubble") else 0.45 + 0.9 * ((k * 0.618) % 1)
        curto(t if t > 0 else 0.03, arq, ref, dur, -28.2 if nv == "baixo" else -30.5 if nv == "bem baixo" else -32.0, nota, fi=0.02)

IMPACTOS = {"glass-hit", "impact-movie", "impact-trailer", "glass-break"}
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
    if not (e["arq"].startswith("whoosh") or e["arq"] in ("camera-click", "shimmer-whoosh", "impact-movie", "impact-trailer", "glass-break", "footsteps-stones")):
        e["pico"] += GANHO_TEX
    # regra b da seção 9: recorte curto de efeito (água, bolhas, gotas) com pico <= -28 dBFS; só os toques de texto e brilhos passam
    if e["arq"] in ("impact-heartbeat", "water-bubble", "liquid-bubble", "water-drop-cave", "filling-sink", "water-splash", "bathroom-drip", "shower-door-slide", "rumble-bass", "rumble-rocket", "impact-movie", "impact-trailer", "glass-break", "footsteps-stones"):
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
voz = json.load(open(RAIZ / "src/video/tsunami-alternativas/tempo/voice.json"))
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
whoosh_clicks = [e for e in EV if e["arq"].startswith("whoosh") or e["arq"] in ("camera-click", "impact-heartbeat", "water-bubble", "liquid-bubble", "water-drop-cave", "filling-sink", "water-splash", "bathroom-drip", "shower-door-slide", "rumble-bass", "rumble-rocket", "impact-movie", "impact-trailer", "glass-break", "footsteps-stones")]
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
sf.write(saida / "tsunami-alternativas-musica.wav", musica, SR, subtype="PCM_24")
sf.write(saida / "tsunami-alternativas-sfx.wav", sfx, SR, subtype="PCM_24")
sf.write(saida / "stem.wav", stem, SR, subtype="PCM_24")
m24, _ = sf.read(saida / "tsunami-alternativas-musica.wav")
s24, _ = sf.read(saida / "tsunami-alternativas-sfx.wav")
st24, _ = sf.read(saida / "stem.wav")
resid = db(np.abs(st24 - (m24 + s24)).max())

ok = lambda c: "OK" if c else "FALHOU"
niv = [
    "NÍVEIS DO STEM SEM VOZ (48 kHz, estéreo, 66,500 s = %d amostras)" % N,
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
        f"  0,00- 3,21 s  A spooky_waltz 1,00x, trilha {O1:.3f}-{O1 + T_D1:.3f} s, LPF 6000 Hz, 0 dB",
        f"  3,21-12,97 s  D sad_tune 0,94x, trilha desde {OD1:.2f} s, LPF 4000 Hz, -1 dB, crossfade 0,2 s no corte",
        f" 12,97-16,95 s  A spooky_waltz 1,00x, trilha desde {OAM:.2f} s, LPF 6000 Hz, -1 dB, crossfade 0,2 s no corte",
        f" 16,95-21,88 s  D sad_tune 0,94x, trilha desde {OD2:.2f} s, LPF 4000 Hz, -1 dB, crossfade 0,2 s no corte",
        f" 21,88-31,68 s  E happy_polka 0,96x, trilha desde {OE:.2f} s, LPF 5000 Hz, -1 dB, crossfade 0,2 s no corte",
        f" 31,68-60,75 s  D sad_tune 0,94x, trilha desde {OD3:.2f} s, LPF 4000 Hz, -1 dB, crossfade 0,2 s no corte",
        " 60,75-61,11 s  D (continua) cai à metade: -6 dB, LPF 1200 Hz",
        f" 61,11-61,56 s  A spooky_waltz 1,06x, trilha desde {OA2:.2f} s, ainda na queda (-6 dB, LPF 1200 Hz), crossfade 0,2 s no corte",
        " 61,56-64,66 s  A (continua) 1,06x, tudo volta: sem filtro, +2 dB",
        f" 64,66-66,50 s  A spooky_waltz 1,00x, LPF 6000 Hz, 0 dB, crossfade 0,2 s, termina em {O1:.3f} s da trilha = ponto do quadro 0 (loop)",
        f" Ganho final da música {db(g):.1f} dB sobre a trilha e limiter de pico em -30,6 dBFS (pré-rolagem de 1 s igual ao fim)."]
(saida / "sfx-usados.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")
print("\n".join(niv))
print(f"redução do limiter na música: média {db(np.mean(g_lim)):.2f} dB, mínima {db(g_lim.min()):.1f} dB, >3 dB em {100*np.mean(g_lim < dB(-3)):.1f}% do tempo")
