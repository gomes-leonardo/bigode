#!/usr/bin/env python3
"""Stems de áudio do Short do óleo na pia (sem voz): música (trilha CC0 Aureolus_Omicron) + SFX (biblioteca Mixkit em
estudio/sfx/, sem ambience). Nada é sintetizado: só arquivos gravados, cortados, reamostrados, filtrados e com ganho.

Saída (48 kHz, estéreo, exatamente 25,000 s = 1.200.000 amostras):
  <saida>/oleo-pia-musica.wav, <saida>/oleo-pia-sfx.wav, <saida>/stem.wav (= música + SFX, limiter no fim)
  <saida>/sfx-usados.txt e <saida>/niveis.txt
uso: python3 scripts/oleo_audio.py <pasta-de-saida>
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
DUR = 25.0
N = int(DUR * SR)
FPS = 60
RAIZ = Path(__file__).resolve().parent.parent
SFX = RAIZ / "sfx"
MUS = SFX / "musica"
VOZ_RMS = -13.8  # dBFS RMS da voz nas janelas de fala (referência do pedido)

saida = Path(sys.argv[1] if len(sys.argv) > 1 else "out/oleo-audio")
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
OA3 = 30.0  # começo de frase da A que cai no 6,80 s (o payoff)
OD1 = 10.12  # D no 2,20 s
OD2 = 40.0  # D no 15,48 s
OE = 8.0  # E no 20,76 s
XF = 0.2
T_AD, T_QUEDA, T_PAY, T_D2, T_E, T_A4 = 2.20, 6.20, 6.80, 15.48, 20.76, 23.30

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


A100_6k = lpf(A[s2i(17.0): s2i(29.0)], 6000)


def a100(t0, t1):
    y = np.zeros((NT, 2))
    i0 = max(0, s2i(t0 + PRE))
    i1 = min(NT, s2i(t1 + PRE))
    tv = tt[i0:i1]
    st = np.where(tv >= T_A4 - XF - 0.01, O1 + (tv - DUR), O1 + tv)
    y[i0:i1] = A100_6k[np.round((st - 17.0) * SR).astype(int)]
    return y


m_A1 = a100(-PRE, T_AD + XF / 2)
m_A4 = a100(T_A4 - XF / 2, DUR)
D1 = trecho(D, T_AD - XF / 2, T_PAY + 0.02, OD1 - XF / 2 * 0.94, 0.94)
m_D1_4k, m_D1_12 = lpf(D1, 4000), lpf(D1, 1200)
A106 = trecho(A, T_PAY - 0.004, T_D2 + XF / 2, OA3 - 0.004 * 1.06, 1.06)
m_A3_45 = lpf(A106, 4500)
m_D2 = lpf(trecho(D, T_D2 - XF / 2, T_E + XF / 2, OD2, 0.94), 4000)
m_E = lpf(trecho(E, T_E - XF / 2, T_A4 + XF / 2, OE, 1.0), 5000)

dB = lambda g: 10 ** (g / 20)
i = lambda t: s2i(t + PRE)
sobe = lambda t, w=XF: rampa(NT, 0, 1, i(t - w / 2), i(t + w / 2))
desce = lambda t, w=XF: rampa(NT, 1, 0, i(t - w / 2), i(t + w / 2))
env_A1 = desce(T_AD)
env_D1 = sobe(T_AD) * rampa(NT, 1, 0, i(T_PAY - 0.012), i(T_PAY + 0.004))
k12 = rampa(NT, 0, 1, i(T_QUEDA - 0.05), i(T_QUEDA + 0.05))  # 6,20: cai à metade (-6 dB) e abafa em 1200 Hz
g_D1 = dB(-1) * (1 - k12) + dB(-6) * k12
env_A3 = rampa(NT, 0, 1, i(T_PAY - 0.004), i(T_PAY + 0.004)) * desce(T_D2)
kA3 = rampa(NT, 0, 1, i(T_PAY), i(T_PAY + 0.6))  # payoff: +2 dB sem filtro -> LPF 4500 e -1 dB em 0,6 s
g_A3 = dB(2) * (1 - kA3) + dB(-1) * kA3
env_D2 = sobe(T_D2) * desce(T_E)
env_E = sobe(T_E) * desce(T_A4)
env_A4 = sobe(T_A4)
camadas = lambda gD1, gA3, gD2, gE: (
    m_A1 * env_A1[:, None]
    + (m_D1_4k * (1 - k12)[:, None] + m_D1_12 * k12[:, None]) * (env_D1 * gD1)[:, None]
    + (A106 * (1 - kA3)[:, None] + m_A3_45 * kA3[:, None]) * (env_A3 * gA3)[:, None]
    + m_D2 * (env_D2 * gD2)[:, None]
    + m_E * (env_E * gE)[:, None]
    + m_A4 * env_A4[:, None]
)
base = camadas(1.0, 1.0, 1.0, 1.0)
from scipy.ndimage import uniform_filter1d

_p = (base[s2i(PRE):] ** 2).mean(axis=1)
_env = 10 * np.log10(uniform_filter1d(_p, size=s2i(0.35), mode="wrap") + 1e-14)
_alvo = float(np.median(_env))
_gdb = uniform_filter1d(np.clip((_alvo - _env) * 0.7, -2.0, 5.0), size=s2i(0.15), mode="wrap")
_gnv = 10 ** (_gdb / 20)
NIVELADOR = np.concatenate([_gnv[len(_gnv) - s2i(PRE):], _gnv])
musica_crua = NIVELADOR[:, None] * camadas(g_D1, g_A3, dB(-1), dB(-1))

# ------------------------------------------------------------------ SFX (tempos do pedido, seção "Som" de cada cena)
Q = lambda f: f / FPS


def vel(k):
    return float(np.round(0.85 + 0.40 * ((k * 0.6180339887) % 1.0), 3))


EV = []


def ev(t, arq, ref, dur, pico, nota, fi=0.004, fo=None, al="ref", r=None, k=None):
    EV.append(dict(t=t, arq=arq, ref=ref, dur=dur, fi=fi, fo=fo if fo is not None else min(0.5 * dur, 0.25), pico=pico, nota=nota, al=al, r=r if r is not None else vel(len(EV) + 1 if k is None else k)))


PICO_W = {"whoosh-air": 0.715, "whoosh-transition": 0.712, "whoosh-arrow": 0.298, "whoosh-swoosh": 0.816, "whoosh-fast": 1.065, "whoosh-windy": 1.06, "whoosh-tunnel": 1.19}
for c, nome, pk in [(132, "whoosh-air", -29.5), (298, "whoosh-transition", -30.0), (408, "whoosh-arrow", -29.0), (547, "whoosh-swoosh", -30.5), (731, "whoosh-fast", -29.5),
                    (929, "whoosh-windy", -30.0), (1097, "whoosh-air", -30.5), (1246, "whoosh-transition", -29.0), (1398, "whoosh-arrow", -30.0)]:
    ev(Q(c), nome, PICO_W[nome], 0.32, pk, f"whoosh de corte (começa em {c - 6}, corte em {c})", fi=0.06, fo=0.14)
    EV[-1]["pre"] = 0.1


def whoosh(t, nome, dur, pk, nota, pre=0.13):
    ev(t + pre, nome, PICO_W[nome], dur, pk, nota, fi=min(0.06, pre * 0.6), fo=dur * 0.45)
    EV[-1]["pre"] = pre


GH = lambda t, nota, pk=-25.0: ev(t, "glass-hit", 0.041, 0.50, pk, nota)
# S01
ev(0.0, "liquid-bubble", 0.007, 0.20, -28.0, "S01 óleo caindo no ralo (quadro 0)", fi=0.002, fo=0.08)
EV[-1]["pre"] = 0.0001
whoosh(0.70, "whoosh-tunnel", 0.40, -29.5, "S01 mergulho pelo ralo", pre=0.12)
ev(1.40, "water-drop-cave", 0.07, 0.20, -29.0, "S01 gota no cano", fo=0.1)
# S02
ev(2.26, "liquid-bubble", 0.30, 0.25, -29.0, "S02 óleo correndo", fi=0.02, fo=0.1)
GH(2.72, "S02 PARECE SÓ UM LÍQUIDO")
whoosh(3.24, "whoosh-air", 0.30, -30.5, "S02 descida da câmera", pre=0.1)
# S03
ev(5.29, "shimmer-touch", 0.259, 0.55, -27.5, "S03 óleo esfriando", fi=0.002, fo=0.3)
GH(5.92, "S03 ESFRIA E ENDURECE")
ev(6.21, "glass-break", 0.022, 0.15, -29.0, "S03 estalo da solidificação", fi=0.002, fo=0.07)
GH(6.51, "S03 COMO MANTEIGA NA GELADEIRA")
# S04 (payoff: o som mais alto)
ev(Q(409), "shimmer-whoosh", 0.457, 0.90, -19.4, "S04 retorno da música, gordura grudando (6,80 s): o mais alto", fi=0.02, fo=0.35, r=1.0)
EV[-1]["pre"] = 0.457 - 0.10
GH(7.22, "S04 GRUDA NA PAREDE")
ev(8.07, "water-drop-cave", 0.07, 0.20, -29.5, "S04 grão preso", fo=0.1)
ev(8.50, "water-bubble", 0.123, 0.20, -29.0, "S04 restos presos", fo=0.08)
GH(8.50, "S04 PRENDE RESTOS DE COMIDA")
# S05
ev(9.16, "water-bubble", 0.10, 0.25, -28.5, "S05 bolhas de sabão", fo=0.1)
ev(9.56, "liquid-bubble", 0.40, 0.20, -29.0, "S05 mistura", fi=0.02, fo=0.08)
GH(9.56, "S05 O SABÃO REAGE")
ev(10.89, "rumble-bass", 0.85, 0.30, -26.0, "S05 massa compactando", fi=0.03, fo=0.12)
ev(11.34, "impact-movie", 0.845, 0.30, -23.0, "S05 vira pedra", fi=0.002, fo=0.12, r=1.0)
GH(11.34, "S05 DURA COMO PEDRA")
# S06
ev(12.23, "rumble-bass", 1.00, 0.30, -26.0, "S06 massa crescendo", fi=0.03, fo=0.12)
GH(12.62, "S06 SUFOCA O CANO")
ev(13.10, "filling-sink", 3.20, 0.40, -28.0, "S06 água acumulando", fi=0.06, fo=0.15)
EV[-1]["pre"] = 0.06
ev(14.02, "water-bubble", 0.123, 0.25, -28.5, "S06 água subindo", fo=0.1)
ev(14.51, "water-splash", 0.47, 0.30, -27.0, "S06 água voltando pelo ralo", fo=0.12)
EV[-1]["pre"] = 0.05
GH(14.51, "S06 A ÁGUA VOLTA PELA PIA")
# S07
ev(15.54, "rumble-bass", 0.92, 0.30, -26.5, "S07 túnel de Londres", fi=0.03, fo=0.12)
GH(16.00, "S07 2017")
whoosh(16.53, "whoosh-tunnel", 0.50, -29.0, "S07 dolly pelo túnel", pre=0.15)
GH(17.70, "S07 ESGOTO DE LONDRES")
# S08
ev(18.33, "rumble-bass", 1.10, 0.30, -26.0, "S08 o bloco", fi=0.03, fo=0.12)
GH(18.70, "S08 UM BLOCO DESSES")
ev(19.64, "shimmer-touch", 0.259, 0.55, -27.5, "S08 carrinho", fi=0.002, fo=0.3)
GH(20.10, "S08 GIGANTE")
# S09
ev(20.82, "shimmer-touch", 0.259, 0.55, -27.0, "S09 garrafa entra", fi=0.002, fo=0.3)
ev(21.78, "liquid-bubble", 0.059, 0.20, -28.5, "S09 óleo despejado no funil", fo=0.08)
GH(21.78, "S09 GARRAFA PET")
ev(22.79, "shimmer-touch", 0.259, 0.55, -27.0, "S09 check menta", fi=0.002, fo=0.3)
GH(22.79, "S09 LEMBRE:")
# S10
whoosh(23.35, "whoosh-air", 0.30, -30.5, "S10 retorno", pre=0.1)
whoosh(24.10, "whoosh-tunnel", 0.40, -29.5, "S10 mergulho de novo", pre=0.12)

IMPACTOS = {"glass-hit", "impact-movie", "glass-break", "water-splash"}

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
        e["pico"] += {"impact-movie": 1.0}.get(e["arq"], 4.5)
    seg *= dB(e["pico"]) / np.abs(seg).max()
    e.update(t_ini=t_ini, n=n, seg=seg, i0=s2i(t_ini), red=0.0)

# ------------------------------------------------------------------ teto do barramento de SFX
# Eventos do mesmo quadro (impacto + camada de apoio) somam o pico. Nenhum outro momento pode passar do shimmer-whoosh
# (o som mais alto do vídeo): fora da janela dele, pico do barramento <= -20,5 dBFS e RMS de 400 ms pelo menos 0,5 dB
# abaixo do maior RMS de 400 ms da janela dele. Quem soma acima disso desce por igual (ganho por evento, sem limiter:
# o transiente fica intacto).
TETO_PK = -20.5
SW = next(e for e in EV if e["arq"] == "shimmer-whoosh")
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
# secante em dB: acha o ganho que dá -38,0 LUFS DEPOIS do limiter
def loud_g(gdb):
    return meter.integrated_loudness(limiter(mus_d * dB(gdb), -30.6, look=0.003, rel=0.12)[0][s2i(PRE):])


g0, g1 = -20.0, -14.0
L0, L1 = loud_g(g0), loud_g(g1)
for _ in range(8):
    if abs(L1 + 38.0) < 0.05:
        break
    g2 = g1 + (-38.0 - L1) * (g1 - g0) / (L1 - L0)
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
stem = stem_soma if tp_soma <= -3.2 else limiter(stem_soma, -3.6, look=0.002, rel=0.06)[0]

# ------------------------------------------------------------------ medições
voz = json.load(open(RAIZ / "src/video/oleo/tempo/voice.json"))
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
whoosh_clicks = [e for e in EV if e["arq"].startswith("whoosh") or e["arq"] == "camera-click"]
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
sf.write(saida / "oleo-pia-musica.wav", musica, SR, subtype="PCM_24")
sf.write(saida / "oleo-pia-sfx.wav", sfx, SR, subtype="PCM_24")
sf.write(saida / "stem.wav", stem, SR, subtype="PCM_24")
m24, _ = sf.read(saida / "oleo-pia-musica.wav")
s24, _ = sf.read(saida / "oleo-pia-sfx.wav")
st24, _ = sf.read(saida / "stem.wav")
resid = db(np.abs(st24 - (m24 + s24)).max())

ok = lambda c: "OK" if c else "FALHOU"
niv = [
    "NÍVEIS DO STEM SEM VOZ (48 kHz, estéreo, 25,000 s = %d amostras)" % N,
    f"Referência da voz: {VOZ_RMS:.1f} dBFS RMS nas janelas de fala (L01-L09 do voice.json); a voz entra depois no mux.",
    "",
    f"Música sozinha: {L_mus:.1f} LUFS integrado (alvo ~-38, faixa -40..-36) {ok(-40 <= L_mus <= -36)}",
    f"Pico da música: {pk_mus:.1f} dBFS (teto -30) {ok(pk_mus <= -30)}",
    f"Música nas janelas de fala: {mus_fala:.1f} dBFS RMS -> {VOZ_RMS - mus_fala:.1f} dB abaixo da voz (mínimo 22) {ok(VOZ_RMS - mus_fala >= 22)}",
    f"Pior decil (janelas de 400 ms na fala, percentil 90): {pior_decil:.1f} dBFS -> {VOZ_RMS - pior_decil:.1f} dB abaixo (mínimo 18) {ok(VOZ_RMS - pior_decil >= 18)}",
    f"Loop da música: diferença entre a última e a primeira amostra {db(loop_mus):.1f} dBFS (emenda contínua: o fim toca a trilha até o ponto do quadro 0)",
    "",
    f"SFX sozinho: {L_sfx:.1f} LUFS integrado; {len(EV)} eventos",
    f"Mediana do RMS dos eventos de SFX: {med_sfx:.1f} dBFS -> {VOZ_RMS - med_sfx:.1f} dB abaixo da voz (mínimo 14) {ok(VOZ_RMS - med_sfx >= 14)}",
    f"Pico máximo de whooshes e cliques: {max_wc:.1f} dBFS (teto -28) {ok(max_wc <= -28)}",
    f"shimmer-whoosh em {sw['t']:.3f} s: pico do evento {sw['pk_real']:.1f} dBFS, pico do barramento de SFX na janela dele {pk_sw_bus:.1f} dBFS (teto -18) {ok(pk_sw_bus <= -18)}",
    f"O mais alto do vídeo: fora da janela do shimmer-whoosh o maior pico do barramento é {outros:.1f} dBFS (em {t_outros:.2f} s) e o maior RMS de 400 ms é {rms_fora:.1f} dBFS, contra {rms_sw:.1f} dBFS na janela dele {ok(pk_sw_bus > outros and rms_sw > rms_fora)}",
    f"Eventos do mesmo quadro que somavam acima disso e desceram por igual: {len(reduzidos)} ("
    + ", ".join(f"{e['arq']} {round(e['t'] * FPS)} -{e['red']:.1f} dB" for e in reduzidos) + ")",
    "",
    f"Stem (música + SFX): {L_stem:.1f} LUFS integrado (alvo ~-32; sem normalizar para -18), true peak {tp_stem:.1f} dBTP (teto -3) {ok(tp_stem <= -3)}",
    f"Limiter final: {'sem redução (true peak da soma ' + format(tp_soma, '.1f') + ' dBTP)' if tp_soma <= -3.2 else 'atuou'}; stem - (música + SFX) = {resid:.1f} dBFS (stem = soma)",
    "Ducking: -3 dB com rampa de 10 quadros antes de cada impacto (glass-hit, impact-movie, glass-break, water-splash), volta em 15 quadros; a música não cai entre as falas.",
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
        f" 0,00-2,20 s   A spooky_waltz 1,00x, trilha {O1:.3f}-{O1 + 2.2:.3f} s, LPF 6000 Hz, 0 dB",
        f" 2,20-6,20 s   D sad_tune 0,94x, trilha desde {OD1:.2f} s, LPF 4000 Hz, -1 dB, crossfade 0,2 s",
        " 6,20-6,80 s   D (continua) cai à metade: -6 dB, LPF 1200 Hz",
        f" 6,80-15,48 s  A spooky_waltz 1,06x, trilha desde {OA3:.2f} s, +2 dB sem filtro no 6,80 e rampa de 0,6 s até LPF 4500 Hz / -1 dB",
        f" 15,48-20,76 s D sad_tune 0,94x, trilha desde {OD2:.2f} s, LPF 4000 Hz, -1 dB, crossfade 0,2 s",
        f" 20,76-23,30 s E happy_polka 1,00x, trilha desde {OE:.2f} s, LPF 5000 Hz, -1 dB, crossfade 0,2 s",
        f" 23,30-25,00 s A spooky_waltz 1,00x, LPF 6000 Hz, 0 dB, termina em {O1:.3f} s da trilha = ponto do quadro 0 (loop)",
        f" Ganho final da música {db(g):.1f} dB sobre a trilha e limiter de pico em -30,6 dBFS (pré-rolagem de 1 s igual ao fim)."]
(saida / "sfx-usados.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")
print("\n".join(niv))
print(f"redução do limiter na música: média {db(np.mean(g_lim)):.2f} dB, mínima {db(g_lim.min()):.1f} dB, >3 dB em {100*np.mean(g_lim < dB(-3)):.1f}% do tempo")
