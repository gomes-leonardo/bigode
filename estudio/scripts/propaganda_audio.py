#!/usr/bin/env python3
"""Stems de áudio do anúncio "Fábrica de Vídeos Curtos com IA" (sem voz): música (trilha CC0 Aureolus_Omicron, faixa E
happy_polka) + SFX (biblioteca Mixkit em estudio/sfx/, sem ambience). Nada é sintetizado: só arquivos gravados, cortados, reamostrados, filtrados e com ganho.

Saída (48 kHz, estéreo, exatamente 29,500 s = 1.416.000 amostras):
  <saida>/propaganda-fabrica-ia-musica.wav, <saida>/propaganda-fabrica-ia-sfx.wav, <saida>/stem.wav (= música + SFX, limiter no fim)
  <saida>/sfx-usados.txt e <saida>/niveis.txt
uso: python3 scripts/propaganda_audio.py <pasta-de-saida>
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
DUR = 29.5
N = int(DUR * SR)
FPS = 60
RAIZ = Path(__file__).resolve().parent.parent
SFX = RAIZ / "sfx"
MUS = SFX / "musica"
VOZ_RMS = -14.6  # dBFS RMS mediano da voz nas janelas de 250 ms com fala (régua do pedido)

saida = Path(sys.argv[1] if len(sys.argv) > 1 else "out/propaganda-audio")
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


# ------------------------------------------------------------------ música (faixa E = musicbox4_happy_polka, só ela)
E = le(MUS / "musicbox4_happy_polka.ogg")
O1 = 30.0  # posição da trilha no quadro 0; o último trecho (1,00x) termina exatamente aqui (loop sem buraco)
XF = 0.2
T_S03, T_METADE, T_MERG, T_VOLTA, T_S06 = 6.16, 9.60, 10.21, 11.10, 23.57
V2, V4 = 0.96, 1.04
OE2 = O1 + T_S03  # S03 continua a trilha, a 0,96x
OE4 = OE2 + (T_MERG - T_S03) * V2  # S04-S05 continua, a 1,04x
OE5 = O1 - (DUR - T_S06)  # S06-S07 a 1,00x, termina em O1

PRE = 1.0
NT = N + s2i(PRE)
tt = np.arange(NT) / SR - PRE


def trecho(src, t0, t1, ofs, vel):
    """src tocado a vel, com a posição ofs da trilha caindo no tempo t0 do vídeo, entre t0 e t1"""
    y = np.zeros((NT, 2))
    i0 = max(0, s2i(t0 + PRE))
    i1 = min(NT, s2i(t1 + PRE))
    s0 = ofs + (tt[i0] - t0) * vel
    a = src[max(0, s2i(s0)): s2i(ofs + (tt[i1 - 1] - t0) * vel + 0.5) + 2]
    a = reamostra(a, vel)
    y[i0:i1] = a[: i1 - i0]
    return y


# trecho 1,00x do quadro 0 e o do fim são a MESMA trilha contínua (o fim desemboca em O1 = começo)
def e100(t0, t1):
    y = np.zeros((NT, 2))
    i0 = max(0, s2i(t0 + PRE))
    i1 = min(NT, s2i(t1 + PRE))
    tv = tt[i0:i1]
    st = np.where(tv >= T_S06 - XF - 0.01, O1 + (tv - DUR), O1 + tv)
    y[i0:i1] = E[np.round(st * SR).astype(int)]
    return y


m1 = e100(-PRE, T_S03 + XF / 2)
m5 = e100(T_S06 - XF / 2, DUR)
m2 = trecho(E, T_S03 - XF / 2, T_MERG + XF / 2, OE2 - XF / 2 * V2, V2)
m2_12 = lpf(m2, 1200)
m4 = trecho(E, T_MERG - XF / 2, T_S06 + XF / 2, OE4 - XF / 2 * V4, V4)
m4_12 = lpf(m4, 1200)

dB = lambda g: 10 ** (g / 20)
i = lambda t: s2i(t + PRE)
sobe = lambda t, w=XF: rampa(NT, 0, 1, i(t - w / 2), i(t + w / 2))
desce = lambda t, w=XF: rampa(NT, 1, 0, i(t - w / 2), i(t + w / 2))
env1 = desce(T_S03)
env2 = sobe(T_S03) * desce(T_MERG)
env4 = sobe(T_MERG) * desce(T_S06)
env5 = sobe(T_S06)
kM = rampa(NT, 0, 1, i(T_METADE - 0.05), i(T_METADE + 0.05))  # 9,60: cai à metade (-6 dB) e abafa em 1200 Hz
kV = rampa(NT, 0, 1, i(T_VOLTA - 0.03), i(T_VOLTA + 0.03))  # 11,10: tudo volta junto, sem filtro, +2 dB
g2 = dB(-1) * (1 - kM) + dB(-6) * kM
g4 = dB(-6) * (1 - kV) + dB(2) * kV
camadas = lambda g2_, g4_: (
    m1 * env1[:, None]
    + (m2 * (1 - kM)[:, None] + m2_12 * kM[:, None]) * (env2 * g2_)[:, None]
    + (m4_12 * (1 - kV)[:, None] + m4 * kV[:, None]) * (env4 * g4_)[:, None]
    + m5 * env5[:, None]
)
base = camadas(1.0, 1.0)
from scipy.ndimage import uniform_filter1d

_p = (base[s2i(PRE):] ** 2).mean(axis=1)
_env = 10 * np.log10(uniform_filter1d(_p, size=s2i(0.35), mode="wrap") + 1e-14)
_alvo = float(np.median(_env))
_gdb = uniform_filter1d(np.clip((_alvo - _env) * 0.7, -2.0, 5.0), size=s2i(0.15), mode="wrap")
_gnv = 10 ** (_gdb / 20)
NIVELADOR = np.concatenate([_gnv[len(_gnv) - s2i(PRE):], _gnv])
musica_crua = NIVELADOR[:, None] * camadas(g2, g4)

# ------------------------------------------------------------------ SFX (tempos da linha "Som" de cada cena do pedido)
Q = lambda f: f / FPS


def vel(k):
    return float(np.round(0.85 + 0.40 * ((k * 0.6180339887) % 1.0), 3))


EV = []


def ev(t, arq, ref, dur, pico, nota, fi=0.004, fo=None, al="ref", r=None, k=None):
    EV.append(dict(t=t, arq=arq, ref=ref, dur=dur, fi=fi, fo=fo if fo is not None else min(0.5 * dur, 0.25), pico=pico, nota=nota, al=al, r=r if r is not None else vel(len(EV) + 1 if k is None else k)))


PICO_W = {"whoosh-air": 0.715, "whoosh-transition": 0.712, "whoosh-arrow": 0.296, "whoosh-swoosh": 0.788, "whoosh-fast": 1.088, "whoosh-tunnel": 0.819}
# um whoosh começando 6 quadros antes de cada corte (o pico cai no corte)
for c, nome, pk, dur in [(173, "whoosh-swoosh", -29.5, 0.32), (370, "whoosh-air", -30.0, 0.32), (613, "whoosh-tunnel", -29.0, 0.8),
                         (910, "whoosh-transition", -30.0, 0.32), (1414, "whoosh-fast", -29.5, 0.32), (1548, "whoosh-arrow", -30.0, 0.32)]:
    ev(Q(c), nome, PICO_W[nome], dur, pk, f"whoosh de corte (começa em {c - 6}, corte em {c})", fi=0.06, fo=min(0.3, dur * 0.45))
    EV[-1]["pre"] = 0.1


def whoosh(t, nome, dur, pk, nota, pre=0.1):
    ev(t + pre, nome, PICO_W[nome], dur, pk, nota, fi=min(0.06, pre * 0.6), fo=dur * 0.45)
    EV[-1]["pre"] = pre


ST = lambda t, nota, pk=-29.0: ev(t, "shimmer-touch", 0.464, 0.5, pk, nota, fi=0.002, fo=0.3)
GH = lambda t, nota, pk=-27.0: ev(t, "glass-hit", 0.055, 0.45, pk, nota)
CK = lambda t, nota: ev(t, "camera-click", 0.195, 0.1, -31.0, nota, fi=0.002, fo=0.04)
# S01
ST(0.0, "S01 brilho da TV (quadro 0)")
EV[-1]["pre"] = 0.0001
CK(Q(48) + 1 / FPS, "S01 troca da TV")
ST(Q(96) + 1 / FPS, "S01 corações e contador de curtidas")
whoosh(Q(111), "whoosh-transition", 0.32, -31.0, "S01 começo de T1")
# S02
whoosh(Q(180), "whoosh-transition", 0.32, -31.5, "S02 começo de T2")
for k, f in enumerate([198, 234, 267]):
    whoosh(Q(f), "whoosh-air", 0.3, -31.0 - 0.5 * k, f"S02 scroll {k + 1} do feed", pre=0.06 + 0.02 * k)
GH(Q(306) + 1 / FPS, "S02 PARECE IMPOSSÍVEL?")
# S03
for f, nome in [(370, "3D"), (407, "ROTEIRO"), (440, "EDIÇÃO"), (485, "VOZ")]:
    ST(Q(f) + 1 / FPS, f"S03 ícone {nome} sai da tela", pk=-30.0)
    GH(Q(f) + 2 / FPS, f"S03 texto {nome}", pk=-28.5)
whoosh(Q(515), "whoosh-arrow", 0.3, -31.0, "S03 ícones embolando")
GH(Q(536) + 1 / FPS, "S03 DIFÍCIL DEMAIS?")
# S04 (payoff: o som mais alto)
ev(Q(666), "shimmer-whoosh", 0.457, 0.9, -19.0, "S04 retorno da música: a fábrica aparece (11,10 s), o SFX mais alto", fi=0.02, fo=0.35, r=1.0)
EV[-1]["pre"] = 0.457 - 0.10
ST(Q(702) + 1 / FPS, "S04 prompt acende")
for f, nome in [(723, "quadros 3D"), (771, "blocos de legenda"), (828, "forma de onda"), (849, "ondas de SFX")]:
    CK(Q(f) + 1 / FPS, f"S04 encaixe: {nome}")
GH(Q(723) + 2 / FPS, "S04 COM IA")
GH(Q(786) + 1 / FPS, "S04 SEM APARECER")
GH(Q(849) + 2 / FPS, "S04 SEM SABER EDITAR")
ST(Q(873) + 1 / FPS, "S04 o Short pronto sai na esteira", pk=-30.0)
# S05
ST(Q(910) + 1 / FPS, "S05 o nome do produto")
for k, f in enumerate([1072, 1162, 1253, 1332]):
    whoosh(Q(f + 8), "whoosh-swoosh", 0.32, -31.0, f"S05 cartão {k + 1} entrando", pre=0.08)
GH(Q(1116) + 1 / FPS, "S05 check menta no cartão 1")
ST(Q(1356) + 1 / FPS, "S05 onda menta do microfone")
# S06
ev(Q(1455) + 1 / FPS, "impact-movie", 1.028, 0.25, -26.0, "S06 a etiqueta R$ 27 assenta (1 quadro depois)", fi=0.002, fo=0.1, r=1.0)
ST(Q(1494) + 1 / FPS, "S06 brilho dourado na etiqueta")
# S07
GH(Q(1570) + 1 / FPS, "S07 CLICA NO LINK")
whoosh(Q(1563), "whoosh-air", 0.3, -32.0, "S07 a etiqueta desliza para fora", pre=0.08)
whoosh(Q(1647), "whoosh-transition", 0.36, -30.5, "S07 passagem pela tela da TV (27,45 s)", pre=0.12)
ST(Q(1692) + 1 / FPS, "S07 corações sobem da TV")

GANHO_EXTRA = float(__import__("os").environ.get("GANHO_EXTRA", "7.0"))
IMPACTOS = {"glass-hit", "impact-movie"}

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
    e["pico"] += GANHO_EXTRA if not (e["arq"].startswith("whoosh") or e["arq"] in ("camera-click", "shimmer-whoosh")) else 0.0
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

# ganho da música: ~-37 LUFS (faixa -40..-36) com picos <= -30,5 dBFS (limiter só na música, com 1 s de pré-rolagem igual ao fim)
mus_d = musica_crua * duck[:, None]
# secante em dB: acha o ganho que dá -37,0 LUFS DEPOIS do limiter
def loud_g(gdb):
    return meter.integrated_loudness(limiter(mus_d * dB(gdb), -30.6, look=0.003, rel=0.12)[0][s2i(PRE):])


g0, g1 = -20.0, -14.0
L0, L1 = loud_g(g0), loud_g(g1)
for _ in range(8):
    if abs(L1 + 37.0) < 0.05:
        break
    g2 = g1 + (-37.0 - L1) * (g1 - g0) / (L1 - L0)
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
voz = json.load(open(RAIZ / "src/video/propaganda/tempo/voice.json"))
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
sf.write(saida / "propaganda-fabrica-ia-musica.wav", musica, SR, subtype="PCM_24")
sf.write(saida / "propaganda-fabrica-ia-sfx.wav", sfx, SR, subtype="PCM_24")
sf.write(saida / "stem.wav", stem, SR, subtype="PCM_24")
m24, _ = sf.read(saida / "propaganda-fabrica-ia-musica.wav")
s24, _ = sf.read(saida / "propaganda-fabrica-ia-sfx.wav")
st24, _ = sf.read(saida / "stem.wav")
resid = db(np.abs(st24 - (m24 + s24)).max())

ok = lambda c: "OK" if c else "FALHOU"
niv = [
    "NÍVEIS DO STEM SEM VOZ (48 kHz, estéreo, 29,500 s = %d amostras)" % N,
    f"Referência da voz: {VOZ_RMS:.1f} dBFS RMS nas janelas de fala (L01-L07 do voice.json); a voz entra depois no mux.",
    "",
    f"Música sozinha: {L_mus:.1f} LUFS integrado (alvo ~-38, faixa -40..-36; ficou em -37 para o stem chegar perto de -32) {ok(-40 <= L_mus <= -36)}",
    f"Pico da música: {pk_mus:.1f} dBFS (teto -30) {ok(pk_mus <= -30)}",
    f"Música nas janelas de fala: {mus_fala:.1f} dBFS RMS -> {VOZ_RMS - mus_fala:.1f} dB abaixo da voz (mínimo 22) {ok(VOZ_RMS - mus_fala >= 22)}",
    f"Mediana das janelas de 250 ms com fala: música {float(np.median(jan)):.1f} dBFS RMS -> razão voz/música estimada {VOZ_RMS - float(np.median(jan)):.1f} dB (mínimo 22) {ok(VOZ_RMS - float(np.median(jan)) >= 22)}",
    f"Pior decil (janelas de 250 ms na fala, percentil 90): {pior_decil:.1f} dBFS -> {VOZ_RMS - pior_decil:.1f} dB abaixo (mínimo 18) {ok(VOZ_RMS - pior_decil >= 18)}",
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
    "Ducking: -3 dB com rampa de 10 quadros antes de cada impacto (glass-hit, impact-movie), volta em 15 quadros; a música não cai entre as falas.",
]
(saida / "niveis.txt").write_text("\n".join(niv) + "\n", encoding="utf-8")

lin = ["SFX USADOS (biblioteca estudio/sfx/, Mixkit Sound Effects Free License; não republicar os arquivos isolados). Sem ambience, nada sintetizado.",
       "corte no vídeo (s) | quadro do pico/impacto | arquivo | velocidade | corte (s) | pico (dBFS) | RMS (dBFS) | o quê", ""]
for e in sorted(EV, key=lambda e: e["t_ini"]):
    lin.append(f"{e['t_ini']:6.3f}-{e['t_ini'] + e['n'] / SR:6.3f} | {round(e['t'] * FPS):4d} | {e['arq']:18s} | {e['r']:.3f}x | {e['n'] / SR:.2f} | {e['pk_real']:6.1f} | {e['rms']:6.1f} | {e['nota']}"
               + (f" (-{e['red']:.1f} dB: soma com o evento do mesmo quadro)" if e["red"] > 0 else ""))
soma = sum(e["n"] for e in EV) / SR
lin += ["", f"Soma das durações dos cortes: {soma:.2f} s em {len(EV)} eventos (maior corte {max(e['n'] for e in EV) / SR:.2f} s).", "",
        "MÚSICA (Aureolus_Omicron, CC0, faixa E musicbox4_happy_polka; a faixa A não foi usada): segmentos relativos ao nível-base",
        f" 0,00-6,16 s   E 1,00x, trilha {O1:.2f}-{O1 + 6.16:.2f} s, sem filtro, 0 dB",
        f" 6,16-9,60 s   E 0,96x, trilha desde {OE2:.2f} s, sem filtro, -1 dB, cruzamento de 0,2 s",
        " 9,60-10,21 s  E 0,96x (continua): cai à metade, -6 dB, LPF 1200 Hz",
        f" 10,21-11,10 s E 1,04x, trilha desde {OE4:.2f} s, ainda -6 dB e LPF 1200 Hz (cruzamento de 0,2 s)",
        " 11,10-23,57 s E 1,04x (continua): tudo volta junto, sem filtro, +2 dB, com o shimmer-whoosh",
        f" 23,57-29,50 s E 1,00x, trilha {OE5:.2f}-{O1:.2f} s, sem filtro, 0 dB: termina no ponto do quadro 0 (loop; o último 1,5 s é o estado do quadro 0)",
        f" Ganho final da música {db(g):.1f} dB sobre a trilha, nivelador lento circular e limiter de pico em -30,6 dBFS (pré-rolagem de 1 s igual ao fim)."]
(saida / "sfx-usados.txt").write_text("\n".join(lin) + "\n", encoding="utf-8")
print("\n".join(niv))
print(f"redução do limiter na música: média {db(np.mean(g_lim)):.2f} dB, mínima {db(g_lim.min()):.1f} dB, >3 dB em {100*np.mean(g_lim < dB(-3)):.1f}% do tempo")
