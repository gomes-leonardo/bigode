#!/usr/bin/env python3
"""Stems de áudio do Short arrancar-pelo-nariz (sem voz): música (trilha CC0 Aureolus_Omicron) + SFX (biblioteca Mixkit em
estudio/sfx/, sem ambience). Nada é sintetizado: só arquivos gravados, cortados, reamostrados, filtrados e com ganho.

Saída (48 kHz, estéreo, exatamente 28,500 s = 1.368.000 amostras):
  <saida>/arrancar-pelo-nariz-musica.wav, <saida>/arrancar-pelo-nariz-sfx.wav, <saida>/stem.wav (= música + SFX, limiter no fim)
  <saida>/sfx-usados.txt e <saida>/niveis.txt
uso: python3 scripts/nariz_audio.py <pasta-de-saida>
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
DUR = 28.5
N = int(DUR * SR)
FPS = 60
RAIZ = Path(__file__).resolve().parent.parent
SFX = RAIZ / "sfx"
MUS = SFX / "musica"
VOZ_RMS = -14.0  # dBFS RMS da voz nas janelas de fala (referência do pedido)

saida = Path(sys.argv[1] if len(sys.argv) > 1 else "out/nariz-audio")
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
# A = spooky_waltz (frases a cada 6,667 s), D = sad_tune
A = le(MUS / "musicbox1_spooky_waltz.ogg")
D = le(MUS / "musicbox3_sad_tune.ogg")
O1 = 23.333  # posição da trilha A no quadro 0; o último trecho (A 1,00x) termina exatamente aqui (loop)
OD1 = 10.12  # D no corte 582
XF = 0.2
T_D1, T_A2, T_QUEDA, T_PAY, T_A4 = 582 / FPS, 1397 / FPS, 22.66, 1421 / FPS, 1600 / FPS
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
D094 = trecho(D, T_D1 - XF / 2, T_A2 + XF / 2, OD1 - XF / 2 * 0.94, 0.94)
m_D1, m_D12 = lpf(D094, 4000), lpf(D094, 1200)
A106 = trecho(A, T_A2 - XF / 2, T_A4 + XF / 2, OA2 - XF / 2 * 1.06, 1.06)
m_A12, m_A45 = lpf(A106, 1200), lpf(A106, 4500)
# depois do ataque do payoff o trecho assenta: sem filtro/+2 dB -> LPF 4500/-1 dB entre 1,2 e 2,0 s depois da volta

dB = lambda g: 10 ** (g / 20)
i = lambda t: s2i(t + PRE)
sobe = lambda t, w=XF: rampa(NT, 0, 1, i(t - w / 2), i(t + w / 2))
desce = lambda t, w=XF: rampa(NT, 1, 0, i(t - w / 2), i(t + w / 2))
env_A1 = desce(T_D1)
env_D1 = sobe(T_D1) * desce(T_A2)
env_A = sobe(T_A2) * desce(T_A4)
env_A4 = sobe(T_A4)
q12 = rampa(NT, 0, 1, i(T_QUEDA - 0.05), i(T_QUEDA + 0.05))  # 22,66: cai à metade (-6 dB) e abafa em 1200 Hz
volta = rampa(NT, 0, 1, i(T_PAY - 0.012), i(T_PAY + 0.004))  # 23,68: tudo volta junto, sem filtro, +2 dB
ass = rampa(NT, 0, 1, i(T_PAY + 1.2), i(T_PAY + 2.0))
camadas = lambda gm1, gq, gv: (
    m_A1 * env_A1[:, None]
    + m_D1 * (env_D1 * (1 - q12))[:, None] * gm1
    + m_D12 * (env_D1 * q12)[:, None] * gq
    + (m_A12 * ((1 - volta) * gq)[:, None] + (A106 * ((1 - ass) * gv)[:, None] + m_A45 * (ass * gm1)[:, None]) * volta[:, None]) * env_A[:, None]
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
# whoosh de corte: começa 6 quadros antes do corte (nome da cena que entra)
for c, nome, pk in [(155, "whoosh-air", -29.0), (350, "whoosh-transition", -29.5), (465, "whoosh-arrow", -29.0), (582, "whoosh-swoosh", -28.6), (760, "whoosh-fast", -29.0),
                    (962, "whoosh-windy", -29.5), (1074, "whoosh-air", -29.0), (1198, "whoosh-transition", -29.5), (1397, "whoosh-arrow", -29.0), (1600, "whoosh-swoosh", -29.0)]:
    ev(Q(c), nome, PICO_W[nome], 0.34, pk, f"whoosh de corte (começa em {c - 6}, corte em {c})", fi=0.06, fo=0.15)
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
RB = lambda t, dur, nota, pk=-32.0: curto(t, "rumble-bass", pico_em("rumble-bass", 0.0, 2.5), dur, pk, nota, fi=0.05, fo=dur * 0.5)
CC = lambda t, nota, pk=-31.0: ev(t, "camera-click", pico_em("camera-click"), 0.12, pk, nota, fi=0.003, fo=0.06)
IM = lambda t, nota, pk: ev(t, "impact-movie", pico_em("impact-movie", 0.0, 1.0), 0.30, pk, nota, fi=0.003, fo=0.18)
HB = lambda t, nota, pk: ev(t, "heartbeat-single", pico_em("heartbeat-single"), 0.40, pk, nota, fi=0.02, fo=0.22)
GB = lambda t, nota, pk: ev(t, "glass-break", pico_em("glass-break", 0.0, 0.30), 0.35, pk, nota, fi=0.003, fo=0.20)
DR = lambda t, nota, pk: ev(t, "water-drop-cave", pico_em("water-drop-cave"), 0.30, pk, nota, fi=0.004, fo=0.18)
LB = lambda t, nota, pk: curto(t, "liquid-bubble", pico_em("liquid-bubble"), 0.30, pk, nota, fi=0.02, fo=0.15)
RS = lambda t, nota, pk: ev(t, "riser-short", pico_em("riser-short"), 0.40, pk, nota, fi=0.12, fo=0.08, al="fim")
# S01
CC(0.012, "S01 aperto metálico da pinça (muito baixo)", pk=-30.5)
GH(Q(69) + Q1, "S01 pulso do anel âmbar (muito baixo)", pk=-31.0)
whoosh(1.85, "whoosh-air", 0.35, -30.5, "S01 avanço da câmera (muito baixo)", pre=0.13)
# S02
whoosh(2.63, "whoosh-transition", 0.35, -30.5, "S02 T1 mergulho no canal", pre=0.03)
ST(Q(233) + Q1, "S02 fios prendendo as partículas (muito baixo)", pk=-30.0)
GH(5.18, "S02 brilho limpo dos pulmões (muito baixo)", pk=-29.5)
# S03
whoosh(5.89, "whoosh-arrow", 0.35, -30.5, "S03 T2 órbita até o folículo", pre=0.03)
IM(Q(416) + Q1, "S03 desprendimento da raiz (baixo)", -28.2)
EV[-1]["dur"] = 0.25
GH(Q(416) + Q1, "S03 PUXADO PELA RAIZ (muito baixo)", pk=-28.0)
# S04
whoosh(7.80, "whoosh-swoosh", 0.35, -30.5, "S04 corte para a microferida", pre=0.03)
RB(Q(498) + Q1, 0.35, "S04 pulso da microferida (muito baixo)")
# S05
whoosh(9.75, "whoosh-fast", 0.35, -30.5, "S05 T3 recuo até o busto", pre=0.03)
RS(Q(660) + Q1, "S05 acendimento do triângulo (baixo)", -28.5)
GH(Q(705) + Q1, "S05 pulso do contorno (muito baixo)", pk=-28.0)
# S06
whoosh(12.72, "whoosh-windy", 0.35, -30.5, "S06 T4 órbita para o perfil", pre=0.03)
HB(Q(847) + Q1, "S06 pulso da rede de vasos (muito baixo)", -31.0)
LB(Q(896) + Q1, "S06 fluxo venoso (muito baixo)", -30.0)
# S07
whoosh(16.09, "whoosh-air", 0.35, -30.5, "S07 corte para o poro aberto", pre=0.03)
LB(Q(998) + 3 * Q1, "S07 bactérias entrando (muito baixo)", -29.0)
# S08
whoosh(17.95, "whoosh-transition", 0.35, -30.5, "S08 T5 subida pela veia", pre=0.03)
RB(Q(1110) + 3 * Q1, 0.40, "S08 alerta perto do cérebro (baixo)", pk=-29.5)
# S09
whoosh(20.01, "whoosh-arrow", 0.35, -30.5, "S09 T6 mergulho no vaso", pre=0.03)
IM(Q(1285) + Q1, "S09 travamento do coágulo (baixo)", -28.2)
EV[-1]["dur"] = 0.25
HB(Q(1324) + Q1, "S09 anéis de pressão (muito baixo)", -31.0)
# S10 (retorno da música: o som mais alto)
whoosh(23.34, "whoosh-swoosh", 0.35, -30.5, "S10 T7 saída para o corte do nariz", pre=0.03)
ev(T_PAY, "shimmer-whoosh", 0.457, 0.90, -18.9, "S10 retorno da música: a pinça recua e o aparador entra (23,69 s): o mais alto", fi=0.02, fo=0.35, r=1.0)
EV[-1]["pre"] = 0.457 - 0.10
curto(T_PAY + Q1, "impact-movie", pico_em("impact-movie", 0.0, 1.0), 0.25, -28.2, "S10 impacto do payoff (baixo)", fi=0.003, fo=0.15)
CC(Q(1466) + Q1, "S10 corte limpo da ponta do fio (muito baixo)", pk=-29.5)
ST(Q(1520) + Q1, "S10 escudo azul-menta na raiz (muito baixo)", pk=-30.0)
# S11
whoosh(26.71, "whoosh-fast", 0.35, -30.5, "S11 T8 órbita de volta", pre=0.03)
GH(27.76, "S11 chegada ao enquadramento do quadro 0 (muito baixo)", pk=-29.5)

IMPACTOS = {"glass-hit", "impact-movie", "glass-break", "heartbeat-single"}
CURTOS = ("camera-click", "rumble-bass", "impact-movie", "glass-break", "water-drop-cave", "liquid-bubble", "riser-short")  # recortes curtos: pico <= -28 dBFS
GANHO_TEX = float(__import__("os").environ.get("GANHO_TEX", "11"))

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
    if not (e["arq"].startswith("whoosh") or e["arq"] in (*CURTOS, "shimmer-whoosh")):
        e["pico"] += GANHO_TEX
    # regra b da seção 9: recorte curto de efeito (água, bolhas, gotas) com pico <= -28 dBFS; só os toques de texto e brilhos passam
    if e["arq"] in ("rumble-bass",):
        e["pico"] = min(e["pico"], -32.0 if "muito baixo" in e["nota"] else -30.5 if "bem baixo" in e["nota"] else -28.2)
    seg *= dB(e["pico"]) / np.abs(seg).max()
    e.update(t_ini=t_ini, n=n, seg=seg, i0=s2i(t_ini), red=0.0)

# ------------------------------------------------------------------ teto do barramento de SFX
# Eventos do mesmo quadro (impacto + camada de apoio) somam o pico. Nenhum outro momento pode passar do shimmer-whoosh
# (o som mais alto do vídeo): fora da janela dele, pico do barramento <= -20 dBFS e RMS de 400 ms pelo menos 0,5 dB
# abaixo do maior RMS de 400 ms da janela dele. Quem soma acima disso desce por igual (ganho por evento, sem limiter:
# o transiente fica intacto).
TETO_PK = -20.0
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
    if pk_sw > -18.25:  # na janela do shimmer-whoosh o barramento inteiro fica <= -18 dBFS: descem os outros
        piores.append((pk_sw + 18.25, sw_a, sw_b))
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
    if e["arq"] in IMPACTOS:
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
    if abs(L1 + 36.7) < 0.05:
        break
    g2 = g1 + (-36.7 - L1) * (g1 - g0) / (L1 - L0)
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
voz = json.load(open(RAIZ / "src/video/arrancar-pelo-nariz/tempo/voice.json"))
janelas = [(l["t0"], l["t1"]) for l in voz]
mask = np.zeros(N, bool)
for a, b in janelas:
    mask[s2i(a): s2i(b)] = True
rms = lambda x: db(np.sqrt((x**2).mean())) if len(x) else -120
mus_fala = rms(musica[mask])
# pior decil: janelas de 250 ms dentro da fala
jan = []
for a, b in janelas:
    t = a
    while t + 0.25 <= b + 1e-9:
        jan.append(rms(musica[s2i(t): s2i(t + 0.25)]))
        t += 0.125
pior_decil = float(np.percentile(jan, 90))
L_mus = meter.integrated_loudness(musica)
L_sfx = meter.integrated_loudness(sfx)
L_stem = meter.integrated_loudness(stem)
pk_mus = db(np.abs(musica).max())
tp_stem = true_peak_db(stem)
ev_rms = [e["rms"] for e in EV]
med_sfx = float(np.median(ev_rms))
whoosh_clicks = [e for e in EV if e["arq"].startswith("whoosh") or e["arq"] in CURTOS]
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
sf.write(saida / "arrancar-pelo-nariz-musica.wav", musica, SR, subtype="PCM_24")
sf.write(saida / "arrancar-pelo-nariz-sfx.wav", sfx, SR, subtype="PCM_24")
sf.write(saida / "stem.wav", stem, SR, subtype="PCM_24")
m24, _ = sf.read(saida / "arrancar-pelo-nariz-musica.wav")
s24, _ = sf.read(saida / "arrancar-pelo-nariz-sfx.wav")
st24, _ = sf.read(saida / "stem.wav")
resid = db(np.abs(st24 - (m24 + s24)).max())

ok = lambda c: "OK" if c else "FALHOU"
niv = [
    "NÍVEIS DO STEM SEM VOZ (48 kHz, estéreo, 28,500 s = %d amostras)" % N,
    f"Referência da voz: {VOZ_RMS:.1f} dBFS RMS nas janelas de fala (voice.json do vídeo); a voz entra depois no mux.",
    "",
    f"Música sozinha: {L_mus:.1f} LUFS integrado (alvo ~-38, faixa -40..-36) {ok(-40 <= L_mus <= -36)}",
    f"Pico da música: {pk_mus:.1f} dBFS (teto -30) {ok(pk_mus <= -30)}",
    f"Música nas janelas de fala: {mus_fala:.1f} dBFS RMS -> {VOZ_RMS - mus_fala:.1f} dB abaixo da voz (mínimo 22) {ok(VOZ_RMS - mus_fala >= 22)}",
    f"Pior decil (janelas de 250 ms na fala, percentil 90): {pior_decil:.1f} dBFS -> {VOZ_RMS - pior_decil:.1f} dB abaixo (mínimo 18) {ok(VOZ_RMS - pior_decil >= 18)}",
    f"Loop da música: diferença entre a última e a primeira amostra {db(loop_mus):.1f} dBFS (emenda contínua: o fim toca a trilha até o ponto do quadro 0)",
    "",
    f"SFX sozinho: {L_sfx:.1f} LUFS integrado; {len(EV)} eventos",
    f"Mediana do RMS dos eventos de SFX: {med_sfx:.1f} dBFS -> {VOZ_RMS - med_sfx:.1f} dB abaixo da voz (mínimo 14) {ok(VOZ_RMS - med_sfx >= 14)}",
    f"Pico máximo de whooshes, cliques e recortes curtos (rumble, impact, gota, bolhas, vidro quebrando): {max_wc:.1f} dBFS (teto -28) {ok(max_wc <= -28)}",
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
        f" 0,00-9,70 s   A spooky_waltz 1,00x, trilha {O1:.3f}-{O1 + T_D1:.3f} s, LPF 6000 Hz, 0 dB",
        f" 9,70-22,66 s  D sad_tune 0,94x, trilha desde {OD1:.2f} s, LPF 4000 Hz, -1 dB, crossfade 0,2 s no corte",
        " 22,66-23,28 s D (continua) cai à metade: -6 dB, LPF 1200 Hz",
        f" 23,28-23,69 s A spooky_waltz 1,06x, trilha desde {OA2:.2f} s, ainda na queda (-6 dB, LPF 1200 Hz), crossfade 0,2 s no corte",
        " 23,69-26,66 s A (continua) 1,06x, volta cheia: +2 dB no ataque, sem filtro, assentando em -1 dB com LPF 4500 Hz até o fim do trecho",
        f" 26,66-28,50 s A spooky_waltz 1,00x, LPF 6000 Hz, 0 dB, crossfade 0,2 s, termina em {O1:.3f} s da trilha = ponto do quadro 0 (loop)",
        f" Ganho final da música {db(g):.1f} dB sobre a trilha e limiter de pico em -30,6 dBFS (pré-rolagem de 1 s igual ao fim)."]
(saida / "sfx-usados.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")
print("\n".join(niv))
print(f"redução do limiter na música: média {db(np.mean(g_lim)):.2f} dB, mínima {db(g_lim.min()):.1f} dB, >3 dB em {100*np.mean(g_lim < dB(-3)):.1f}% do tempo")
