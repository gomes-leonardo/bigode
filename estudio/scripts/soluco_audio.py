#!/usr/bin/env python3
"""Stems de áudio do Short soluco (sem voz): música (trilha CC0 Aureolus_Omicron) + SFX (biblioteca Mixkit em
estudio/sfx/, sem ambience). Nada é sintetizado: só arquivos gravados, cortados, reamostrados, filtrados e com ganho.

Saída (48 kHz, estéreo, exatamente 27,500 s = 1.320.000 amostras):
  <saida>/soluco-musica.wav, <saida>/soluco-sfx.wav, <saida>/stem.wav (= música + SFX, limiter no fim)
  <saida>/sfx-usados.txt e <saida>/niveis.txt
uso: python3 scripts/soluco_audio.py <pasta-de-saida>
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
DUR = 27.5
N = int(DUR * SR)
FPS = 60
RAIZ = Path(__file__).resolve().parent.parent
SFX = RAIZ / "sfx"
MUS = SFX / "musica"
VOZ_RMS = -14.3  # dBFS RMS da voz nas janelas de fala (referência do pedido)

saida = Path(sys.argv[1] if len(sys.argv) > 1 else "out/soluco-audio")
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
OD1 = 10.12  # D no corte 665
XF = 0.2
T_B, T_D1, T_A2, T_QUEDA, T_PAY, T_A4 = 325 / FPS, 665 / FPS, 1115 / FPS, 17.62, 19.03, 1389 / FPS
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
A100_5k = lpf(A[s2i(10.0): s2i(41.0)], 5000)


def a100(t0, t1, fonte):
    y = np.zeros((NT, 2))
    i0 = max(0, s2i(t0 + PRE))
    i1 = min(NT, s2i(t1 + PRE))
    tv = tt[i0:i1]
    st = np.where(tv >= T_A4 - XF - 0.01, O1 + (tv - DUR), O1 + tv)
    y[i0:i1] = fonte[np.round((st - 10.0) * SR).astype(int)]
    return y


m_A1 = a100(-PRE, T_B + XF / 2, A100_6k)
m_B = a100(T_B - XF / 2, T_D1 + XF / 2, A100_5k)  # a mesma trilha, sem emenda, só com o filtro mais fechado
m_A4 = a100(T_A4 - XF / 2, DUR, A100_6k)
D094 = trecho(D, T_D1 - XF / 2, T_A2 + XF / 2, OD1 - XF / 2 * 0.94, 0.94)
m_D1, m_D12 = lpf(D094, 4000), lpf(D094, 1200)
A106 = trecho(A, T_A2 - XF / 2, T_A4 + XF / 2, OA2 - XF / 2 * 1.06, 1.06)
m_A12 = lpf(A106, 1200)

dB = lambda g: 10 ** (g / 20)
i = lambda t: s2i(t + PRE)
sobe = lambda t, w=XF: rampa(NT, 0, 1, i(t - w / 2), i(t + w / 2))
desce = lambda t, w=XF: rampa(NT, 1, 0, i(t - w / 2), i(t + w / 2))
env_A1 = desce(T_B)
env_B = sobe(T_B) * desce(T_D1)
env_D1 = sobe(T_D1) * desce(T_A2)
env_A = sobe(T_A2) * desce(T_A4)
env_A4 = sobe(T_A4)
q12 = rampa(NT, 0, 1, i(T_QUEDA - 0.05), i(T_QUEDA + 0.05))  # 17,62: cai à metade (-6 dB) e abafa em 1200 Hz
volta = rampa(NT, 0, 1, i(T_PAY - 0.012), i(T_PAY + 0.004))  # 19,03: tudo volta junto, sem filtro, +2 dB
camadas = lambda gm1, gq, gv: (
    m_A1 * env_A1[:, None]
    + m_B * env_B[:, None] * gm1
    + m_D1 * (env_D1 * (1 - q12))[:, None] * gm1
    + m_D12 * (env_D1 * q12)[:, None] * gq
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
# whoosh de corte: começa 6 quadros antes do corte (nome da cena que entra)
for c, nome, pk in [(202, "whoosh-air", -29.5), (325, "whoosh-transition", -30.0), (513, "whoosh-arrow", -29.0), (665, "whoosh-swoosh", -30.5), (824, "whoosh-fast", -29.5),
                    (997, "whoosh-windy", -30.0), (1115, "whoosh-air", -30.5), (1248, "whoosh-transition", -29.0), (1389, "whoosh-arrow", -30.0), (1530, "whoosh-swoosh", -30.0)]:
    ev(Q(c), nome, PICO_W[nome], 0.34, pk, f"whoosh de corte (começa em {c - 6}, corte em {c})", fi=0.06, fo=0.15)
    EV[-1]["pre"] = 0.1


def whoosh(t, nome, dur, pk, nota, pre=0.13):
    ev(t + pre, nome, PICO_W[nome], dur, pk, nota, fi=min(0.06, pre * 0.6), fo=dur * 0.45)
    EV[-1]["pre"] = pre


GH = lambda t, nota, pk=-26.0: ev(t, "glass-hit", 0.041, 0.45, pk, nota)
ST = lambda t, nota, pk=-29.5: ev(t, "shimmer-touch", 0.259, 0.50, pk, nota, fi=0.002, fo=0.28)


IH = pico_em("impact-heartbeat")


# impacto do texto: 1 quadro depois da batida na imagem (regra 3 da seção 9)
def curto(t, nome, ref, dur, pk, nota, fi=0.03, fo=None):
    ev(t, nome, ref, dur, pk, nota, fi=fi, fo=fo if fo is not None else dur * 0.45)
    EV[-1]["pre"] = min(0.06, dur * 0.2)


Q1 = 1 / FPS
HB = lambda t, nota, pk=-29.0: curto(t + Q1, "impact-heartbeat", IH, 0.30, pk, nota, fi=0.008)
AG = lambda t, arq, dur, nota, pk=-28.0: curto(t, arq, pico_em(arq, 0.0, 2.2), dur, pk, nota, fi=0.02)
# S01
ev(0.0, "impact-heartbeat", IH, 0.30, -28.0, "S01 solavanco do diafragma no quadro 0 (baixo)", fi=0.002)
EV[-1]["pre"] = 0.0001
GH(0.35 + Q1, "S01 a glote fecha de estalo (muito baixo)", pk=-30.5)
HB(1.25, "S01 novo solavanco")
whoosh(2.50, "whoosh-swoosh", 0.40, -31.0, "S01 descida da câmera", pre=0.12)
# S02
whoosh(3.42, "whoosh-transition", 0.32, -31.5, "S02 T1 órbita", pre=0.03)
GH(3.82 + Q1, "S02 O SOLUÇO VOLTA")
ev(3.86, "camera-click", pico_em("camera-click"), 0.12, -33.0, "S02 ponteiro do relógio (muito baixo)", fi=0.002)
HB(4.27, "S02 solavanco", pk=-30.0)
HB(4.77, "S02 novo solavanco, o ponteiro salta", pk=-29.5)
HB(5.17, "S02 terceiro solavanco", pk=-30.0)
# S03
whoosh(5.47, "whoosh-transition", 0.34, -31.5, "S03 T2 órbita até o copo", pre=0.03)
AG(5.97, "water-bubble", 0.38, "S03 água ondulando", pk=-30.0)
ST(6.47, "S03 contorno menta na borda oposta")
GH(6.47 + Q1, "S03 O OUTRO LADO DO COPO")
GH(7.02 + Q1, "S03 o copo inclina (muito baixo)", pk=-31.0)
AG(7.52, "filling-sink", 0.40, "S03 a água escorre pela borda oposta", pk=-30.0)
# S04
whoosh(8.60, "whoosh-air", 0.40, -31.5, "S04 T3 recuo", pre=0.03)
whoosh(9.55, "whoosh-swoosh", 0.40, -31.5, "S04 o corpo se curva", pre=0.10)
GH(9.55 + Q1, "S04 DE CABEÇA BAIXA")
AG(10.55, "water-bubble", 0.38, "S04 a água chega à boca")
# S05
whoosh(11.13, "whoosh-swoosh", 0.40, -31.5, "S05 T4 dolly", pre=0.03)
HB(11.58, "S05 a barriga aperta", pk=-31.0)
GH(11.58 + Q1, "S05 A BARRIGA APERTA")
AG(12.58, "water-drop-cave", 0.30, "S05 o gole desce")
GH(12.58 + Q1, "S05 ENGOLE CONCENTRADO (troca)", pk=-28.0)
AG(13.18, "liquid-bubble", 0.40, "S05 o gole chega ao estômago")
# S06
whoosh(13.78, "whoosh-tunnel", 0.80, -31.0, "S06 T5 travessia", pre=0.20)
ST(14.78, "S06 nervo vago destacado")
GH(14.78 + Q1, "S06 NERVO VAGO")
AG(15.28, "water-drop-cave", 0.30, "S06 um gole desce pelo esôfago", pk=-28.5)
ST(15.78, "S06 pulsos no nervo")
GH(15.78 + Q1, "S06 LIGADO AO SOLUÇO (troca)")
HB(16.23, "S06 solavanco menor", pk=-31.0)
# S07
whoosh(16.67, "whoosh-air", 0.40, -31.5, "S07 T6 subida", pre=0.03)
ST(17.07, "S07 cérebro (muito baixo)", pk=-32.0)
ST(17.52, "S07 copo em miniatura")
GH(17.52 + Q1, "S07 DISTRAI O CÉREBRO")
ev(18.02, "shimmer-whoosh", 0.457, 0.40, -32.5, "S07 o ícone do soluço apaga (recorte bem baixo)", fi=0.05, fo=0.18)
EV[-1]["pre"] = 0.12
# S08 (payoff: o som mais alto)
whoosh(18.63, "whoosh-transition", 0.34, -31.5, "S08 T7 órbita e mergulho", pre=0.03)
ev(T_PAY, "shimmer-whoosh", 0.457, 0.90, -19.4, "S08 retorno da música, o bebê aparece (19,03 s): o mais alto", fi=0.02, fo=0.35, r=1.0)
EV[-1]["pre"] = 0.457 - 0.10
GH(19.04 + Q1, "S08 ANTES DE NASCER")
HB(19.46, "S08 primeiro soluço do bebê", pk=-31.5)
HB(20.34, "S08 segundo soluço do bebê", pk=-31.0)
# S09
whoosh(20.85, "whoosh-swoosh", 0.40, -31.5, "S09 T8 push-in", pre=0.03)
GH(21.25 + Q1, "S09 AR ENGOLIDO")
HB(21.70, "S09 o diafragma desce", pk=-31.0)
AG(22.16, "water-bubble", 0.38, "S09 a bolha é puxada para cima")
AG(22.70, "liquid-bubble", 0.40, "S09 a bolha pelo esôfago", pk=-28.5)
# S10
whoosh(23.20, "whoosh-air", 0.40, -31.5, "S10 T9 recuo", pre=0.03)
AG(23.63, "water-bubble", 0.36, "S10 a bolha sai")
GH(24.16 + Q1, "S10 MAIS ESPAÇO PRO LEITE")
AG(24.75, "filling-sink", 0.40, "S10 o leite sobe", pk=-29.5)
# S11
whoosh(25.54, "whoosh-air", 0.40, -31.5, "S11 T10 recuo", pre=0.03)
HB(26.21, "S11 solavanco", pk=-30.0)

IMPACTOS = {"glass-hit"}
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
    if not (e["arq"].startswith("whoosh") or e["arq"] in ("camera-click", "shimmer-whoosh")):
        e["pico"] += GANHO_TEX
    # regra b da seção 9: recorte curto de efeito (batida, água, gole) com pico <= -28 dBFS; só os toques de texto e brilhos passam
    if e["arq"] in ("impact-heartbeat", "water-bubble", "liquid-bubble", "water-drop-cave", "filling-sink"):
        e["pico"] = min(e["pico"], -28.2 if "(baixo)" in e["nota"] or e["arq"] != "impact-heartbeat" else -28.6)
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
    if e["arq"] in IMPACTOS and not e["nota"].endswith("(muito baixo)"):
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
    if abs(L1 + 37.2) < 0.05:
        break
    g2 = g1 + (-37.2 - L1) * (g1 - g0) / (L1 - L0)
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
voz = json.load(open(RAIZ / "src/video/soluco/tempo/voice.json"))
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
whoosh_clicks = [e for e in EV if e["arq"].startswith("whoosh") or e["arq"] in ("camera-click", "impact-heartbeat", "water-bubble", "liquid-bubble", "water-drop-cave", "filling-sink")]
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
sf.write(saida / "soluco-musica.wav", musica, SR, subtype="PCM_24")
sf.write(saida / "soluco-sfx.wav", sfx, SR, subtype="PCM_24")
sf.write(saida / "stem.wav", stem, SR, subtype="PCM_24")
m24, _ = sf.read(saida / "soluco-musica.wav")
s24, _ = sf.read(saida / "soluco-sfx.wav")
st24, _ = sf.read(saida / "stem.wav")
resid = db(np.abs(st24 - (m24 + s24)).max())

ok = lambda c: "OK" if c else "FALHOU"
niv = [
    "NÍVEIS DO STEM SEM VOZ (48 kHz, estéreo, 27,500 s = %d amostras)" % N,
    f"Referência da voz: {VOZ_RMS:.1f} dBFS RMS nas janelas de fala (L01-L10 do voice.json); a voz entra depois no mux.",
    "",
    f"Música sozinha: {L_mus:.1f} LUFS integrado (alvo ~-38, faixa -40..-36) {ok(-40 <= L_mus <= -36)}",
    f"Pico da música: {pk_mus:.1f} dBFS (teto -30) {ok(pk_mus <= -30)}",
    f"Música nas janelas de fala: {mus_fala:.1f} dBFS RMS -> {VOZ_RMS - mus_fala:.1f} dB abaixo da voz (mínimo 22) {ok(VOZ_RMS - mus_fala >= 22)}",
    f"Pior decil (janelas de 400 ms na fala, percentil 90): {pior_decil:.1f} dBFS -> {VOZ_RMS - pior_decil:.1f} dB abaixo (mínimo 18) {ok(VOZ_RMS - pior_decil >= 18)}",
    f"Loop da música: diferença entre a última e a primeira amostra {db(loop_mus):.1f} dBFS (emenda contínua: o fim toca a trilha até o ponto do quadro 0)",
    "",
    f"SFX sozinho: {L_sfx:.1f} LUFS integrado; {len(EV)} eventos",
    f"Mediana do RMS dos eventos de SFX: {med_sfx:.1f} dBFS -> {VOZ_RMS - med_sfx:.1f} dB abaixo da voz (mínimo 14) {ok(VOZ_RMS - med_sfx >= 14)}",
    f"Pico máximo de whooshes, cliques e recortes curtos (batida, água, gole): {max_wc:.1f} dBFS (teto -28) {ok(max_wc <= -28)}",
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
        f" 0,00-5,42 s   A spooky_waltz 1,00x, trilha {O1:.3f}-{O1 + T_B:.3f} s, LPF 6000 Hz, 0 dB",
        f" 5,42-11,08 s  A (continua, sem emenda) 1,00x, LPF 5000 Hz, -1 dB, crossfade 0,2 s no corte",
        f" 11,08-17,62 s D sad_tune 0,94x, trilha desde {OD1:.2f} s, LPF 4000 Hz, -1 dB, crossfade 0,2 s no corte",
        " 17,62-18,58 s D (continua) cai à metade: -6 dB, LPF 1200 Hz",
        f" 18,58-19,03 s A spooky_waltz 1,06x, trilha desde {OA2:.2f} s, ainda na queda (-6 dB, LPF 1200 Hz), crossfade 0,2 s no corte",
        " 19,03-23,15 s A (continua) 1,06x, tudo volta: sem filtro, +2 dB",
        f" 23,15-27,50 s A spooky_waltz 1,00x, LPF 6000 Hz, 0 dB, crossfade 0,2 s, termina em {O1:.3f} s da trilha = ponto do quadro 0 (loop)",
        f" Ganho final da música {db(g):.1f} dB sobre a trilha e limiter de pico em -30,6 dBFS (pré-rolagem de 1 s igual ao fim)."]
(saida / "sfx-usados.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")
print("\n".join(niv))
print(f"redução do limiter na música: média {db(np.mean(g_lim)):.2f} dB, mínima {db(g_lim.min()):.1f} dB, >3 dB em {100*np.mean(g_lim < dB(-3)):.1f}% do tempo")
