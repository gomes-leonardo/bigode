#!/usr/bin/env python3
"""Stem de MÚSICA + SFX do Short "banho quente", montado SÓ com arquivos gravados (estudio/sfx e estudio/sfx/musica):
nenhum som sintetizado — aqui só há ganho, corte, fade, velocidade de reprodução, filtro e limitador aplicados às
gravações. SEM CAMA DE AMBIÊNCIA (nenhum ambience-*, drone, vento, chiado, room tone nem loop contínuo; o shower-indoor
não é usado). A água gravada entra só em recortes de 0,3–0,9 s com fades de 0,05 s, um por ação, nunca dois ao mesmo
tempo, soma ≤ 9 s.

REGRA DE VOLUME: música ≈ −38 LUFS integrado (−40…−36), pico ≤ −30 dBFS, ≥ 22 dB abaixo da voz (−14,6 dBFS RMS);
SFX ≥ 14 dB abaixo; whoosh/clique/água com pico ≤ −28; sopro do payoff ≤ −18; stem ≈ −32 LUFS, TP ≤ −3; NÃO normaliza.
Ducking: −3 dB (rampa de 10 quadros a 60 fps) um instante antes de cada impacto; a música NÃO respira nas pausas.
Faixa A = musicbox1_spooky_waltz (tensão), faixa B = musicbox2_cute_tune (alívio), na linha do tempo do pedido.
uso: python3 -I som_banhoquente.py <timeline.json> <pasta_sfx> <stem.wav> <musica.wav> <sfx.wav> <sfx-usados.txt> <niveis.txt>"""
import json, re, subprocess, sys
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
from scipy.io import wavfile

SR = 48000
tl = json.load(open(sys.argv[1])); PASTA = sys.argv[2]; OUT_STEM, OUT_MUS, OUT_SFX, OUT_LISTA, OUT_NIV = sys.argv[3:8]
DUR = tl["dur"]; N = int(round(DUR * SR)); I = tl["trilha"]
assert N == 2088000, N  # 2610 quadros a 60 fps = 43,500 s
t = np.arange(N) / SR
for s in tl["sfx"]:
    if s["som"].startswith("ambience") or s["som"] == "shower-indoor": raise SystemExit(f"PROIBIDO: {s['som']}")

def decodifica(arq):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)
def db(g): return 10 ** (g / 20)
def todb(x): return 20 * np.log10(max(x, 1e-12))
def sobe(a, r): return np.clip((t - a) / r, 0, 1)
def janela(a, b, xa, xb): return sobe(a - xa / 2, xa) * (1 - sobe(b - xb / 2, xb))
def passa(x, f, ordem=4): return signal.sosfilt(signal.butter(ordem, f, btype="low", fs=SR, output="sos"), x, axis=0)
def rms(x): return float(np.sqrt((x ** 2).mean() + 1e-20))
def ts(x): return f"{int(x // 60)}:{x % 60:05.2f}"
def limita(x, L, ola=240, suav=120):
    """limitador de pico com antecipação (numpy): ganho = mín(1, L/envelope), mínimo numa janela maior que a suavização"""
    env = maximum_filter1d(np.abs(x).max(axis=1), size=2 * ola + 1)
    g = np.minimum(1.0, L / np.maximum(env, 1e-12)); g = minimum_filter1d(g, size=2 * suav + 1); g = uniform_filter1d(g, size=suav)
    return x * g[:, None], g

# ---------- (1) música ----------
A = decodifica(f"{PASTA}/musica/musicbox1_spooky_waltz.ogg"); B = decodifica(f"{PASTA}/musica/musicbox2_cute_tune.ogg")
A /= np.abs(A).max(); B /= np.abs(B).max(); B *= rms(A) / rms(B)
def toca(x, pos):
    p = np.mod(pos, (len(x) - 2) / SR) * SR; i = p.astype(int); f = (p - i)[:, None]; return x[i] * (1 - f) + x[i + 1] * f
S02, S03, S05, S06, S07, S08, S10, HIT, S13, S14, LOOP = (I[k] for k in ("s02", "s03", "s05", "s06", "s07", "s08", "s10", "hit", "s13", "s14", "loop"))
R = 0.3; XF = 0.2; R10 = 10 / 60
A0 = 8.0                                                                           # ponto da faixa A que toca no quadro 0
velA = np.ones(N)
velA = np.where((t >= S03) & (t < S05), 0.94, velA)                                # 5,00–10,08: 0,94×
deg = 1.0 + 0.05 * sobe(S06, R) + 0.05 * sobe(S07, R)                              # S05 1,00 → S06 1,05 → S07 1,10 (rampas 0,3 s)
velA = np.where(t >= S05, deg, velA)                                               # segue 1,10× até o payoff
velA = np.where(t >= S13, 1.0 + 0.08 * np.clip((t - S13) / (S14 - S13), 0, 1), velA)  # 32,10–35,38: 1,00 → 1,08×
posA = A0 + np.cumsum(velA) / SR
posL = A0 - (DUR - t) * 1.0                                                        # 41,80–fim: 1,00×, termina onde o quadro 0 começa
emB = ((t >= S02 - XF) & (t < S03 + XF)) | ((t >= HIT) & (t < S13 + XF)) | ((t >= S14 - XF) & (t < LOOP + XF))
posB = np.cumsum(emB) / SR                                                         # a faixa B continua de onde parou
ma = toca(A, posA); mL = toca(A, posL); mb = toca(B, posB)
FA = {f: passa(ma, f) for f in (6000, 5000, 4500, 3500, 2500, 1200)}
fB35 = passa(mb, 3500); fL = passa(mL, 6000)
varre = np.clip((t - S05) / (S08 - S05), 0, 1)                                     # 6000 → 4500 Hz de S05 ao fim de S07
wA1 = janela(-1, S02, XF, XF)                                                      # 0–1,70 A 6000
wB1 = janela(S02, S03, XF, XF)                                                     # 1,70–5,00 B LP 3500
wA2 = janela(S03, S05, XF, XF)                                                     # 5,00–10,08 A 0,94× LP 5000
wA3 = janela(S05, S08, XF, 0.15)                                                   # 10,08–18,70 A degraus, LP 6000→4500
wA4 = janela(S08, S10, 0.15, 0.15)                                                 # 18,70–24,37 A 1,10× LP 2500 −2 dB
wA5 = sobe(S10 - 0.075, 0.15) * (t < HIT)                                          # 24,37–27,38 A −6 dB LP 1200 (sai seca no hit)
wB2 = sobe(HIT, 0.012) * (1 - sobe(S13 - XF / 2, XF))                              # 27,38–32,10 B sem filtro +2 dB (entra com o hit)
wA6 = janela(S13, S14, XF, XF)                                                     # 32,10–35,38 A 1,00→1,08× LP 3500 −2 dB
wB3 = janela(S14, LOOP, XF, XF)                                                    # 35,38–41,80 B
wL = sobe(LOOP - XF / 2, XF)                                                       # 41,80–fim A no estado do quadro 0
wA5 = wA5 * (1 - sobe(HIT - 0.03, 0.03))
musica = (FA[6000] * wA1[:, None] + fB35 * wB1[:, None] + FA[5000] * wA2[:, None]
          + (FA[6000] * (1 - varre)[:, None] + FA[4500] * varre[:, None]) * wA3[:, None]
          + FA[2500] * (wA4 * db(-2))[:, None] + FA[1200] * (wA5 * db(-6))[:, None]
          + mb * (wB2 * db(2))[:, None] + FA[3500] * (wA6 * db(-2))[:, None] + mb * wB3[:, None] + fL * wL[:, None])
# ducking: −3 dB (rampa de 10 quadros) um instante antes de cada impacto forte, volta devagar (0,4 s)
duck = np.ones(N)
for s in tl["sfx"]:
    if s.get("forte"):
        a = s["t"] - 0.2; k = np.clip((t - a) / R10, 0, 1) * np.clip(1 - (t - (s["t"] + 0.3)) / 0.4, 0, 1); duck = np.minimum(duck, 1 - (1 - db(-3)) * k)
musica *= duck[:, None]

def mede(arq):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", arq, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
def grava(arq, x): wavfile.write(arq, SR, x)
def q16(x): return np.round(np.clip(x, -1, 1) * 32767).astype(np.int32)
g = db(-38) / (rms(musica) + 1e-12) * 0.7
for _ in range(6):
    mus, gl = limita(musica * g, db(-31.0)); grava(OUT_MUS, q16(mus).astype(np.int16)); i_m, tp_m = mede(OUT_MUS); g *= db(-38.0 - i_m)
mus, glim = limita(musica * g, db(-31.0)); MUS_Q = q16(mus)

# ---------- (2) SFX ----------
cache = {}; usados = []; agua = []
def carrega(nome):
    if nome not in cache: x = decodifica(f"{PASTA}/{nome}.wav"); cache[nome] = x / (np.abs(x).max() + 1e-12)
    return cache[nome]
sfx = np.zeros((N, 2))
for s in tl["sfx"]:
    x = carrega(s["som"]); ag = bool(s.get("agua"))
    if s.get("ini") is not None: x = x[int(s["ini"] * SR):].copy()
    else:
        env = np.abs(x).max(axis=1); i0 = int(np.argmax(env > 0.05)); x = x[max(0, i0 - int(0.004 * SR)):].copy()
    f = min(int((0.05 if ag else 0.006) * SR), len(x)); x[:f] *= np.linspace(0, 1, f)[:, None]
    if s.get("vel"):
        v = s["vel"]; pos = np.arange(0, len(x) - 1, v); i = pos.astype(int); fr = (pos - i)[:, None]; x = x[i] * (1 - fr) + x[i + 1] * fr
    if s.get("dur"):
        n = int(s["dur"] * SR); x = x[:n].copy(); f = int(0.05 * SR) if ag else min(int(0.12 * SR), len(x) // 3); x[-f:] *= np.linspace(1, 0, f)[:, None]
    if s.get("pb"): x = passa(x, s["pb"])
    x = x / (np.abs(x).max() + 1e-12) * db(s["pk"])
    t0 = s["t"] - (int(np.argmax(np.abs(x).max(axis=1))) / SR if s.get("pico") else 0.0)
    i = int(round(max(0.0, t0) * SR)); x = x[: max(0, N - i)]; sfx[i:i + len(x)] += x
    usados.append((max(0.0, t0), s["som"], s["pk"], len(x) / SR, s["nota"]))
    if ag: agua.append((max(0.0, t0), s["som"], len(x) / SR))
agua.sort()
soma_agua = sum(d for _, _, d in agua)
assert soma_agua <= 9.0, soma_agua
for (a, _, d), (b, _, _) in zip(agua, agua[1:]): assert b >= a + d - 1e-6, ("dois recortes de água ao mesmo tempo", a, b)
for _, _, d in agua: assert 0.3 - 1e-6 <= d <= 0.9 + 1e-6, d
SFX_Q = q16(sfx)
# ---------- (3) stem = música + SFX (amostra a amostra); limitador do stem em −3,5 dBFS aplicado aos DOIS stems ----------
STEM = MUS_Q + SFX_Q
pico_stem = np.abs(STEM).max() / 32767
if pico_stem > db(-3.5):
    _, gs = limita(STEM / 32767.0, db(-3.5)); MUS_Q = np.round(MUS_Q * gs[:, None]).astype(np.int32); SFX_Q = np.round(SFX_Q * gs[:, None]).astype(np.int32); STEM = MUS_Q + SFX_Q; lim_stem = f"ativo (ganho mínimo {todb(gs.min()):.2f} dB)"
else: lim_stem = f"no fim da cadeia, inativo: o pico do stem ({todb(pico_stem):.1f} dBFS) não chega no limiar de −3,5 dBFS"
assert np.abs(STEM).max() < 32767
grava(OUT_MUS, MUS_Q.astype(np.int16)); grava(OUT_SFX, SFX_Q.astype(np.int16)); grava(OUT_STEM, STEM.astype(np.int16))
iS, tpS = mede(OUT_STEM); iM, tpM = mede(OUT_MUS); iX, tpX = mede(OUT_SFX)
mus_f = MUS_Q / 32767.0; sfx_f = SFX_Q / 32767.0
pkM = todb(np.abs(mus_f).max())
VOZ_RMS = -14.6
fala = np.zeros(N, bool)
for l in tl["linhas"]:
    for p in l["palavras"]: fala[int(p["t0"] * SR):int(p["t1"] * SR)] = True
J = int(0.25 * SR); jan = [k for k in range(0, N - J, J) if fala[k:k + J].mean() >= 0.5]
rm_m = np.array([todb(rms(mus_f[k:k + J])) for k in jan]); rm_x = np.array([todb(rms(sfx_f[k:k + J])) for k in jan])
dif_m = VOZ_RMS - rm_m; dif_x = VOZ_RMS - rm_x
# ---------- relatórios ----------
MA, MB = "A (musicbox1_spooky_waltz)", "B (musicbox2_cute_tune)"
TRECHOS = [
    (0, S02, MA, "1,00×", "passa-baixa 6000 Hz", 0),
    (S02, S03, MB, "1,00×", "passa-baixa 3500 Hz, cruzamento 0,2 s", 0),
    (S03, S05, MA, "0,94×", "passa-baixa 5000 Hz, cruzamento 0,2 s", 0),
    (S05, S06, MA, "1,00×", "passa-baixa varrendo 6000 → 4500 Hz (até o fim de S07)", 0),
    (S06, S07, MA, "1,05× (rampa 0,3 s)", "passa-baixa varrendo 6000 → 4500 Hz", 0),
    (S07, S08, MA, "1,10× (rampa 0,3 s)", "passa-baixa chega a 4500 Hz no fim de S07", 0),
    (S08, S10, MA, "1,10×", "passa-baixa 2500 Hz, cruzamento 0,15 s", -2),
    (S10, HIT, MA, "1,10×", "re-gancho: passa-baixa 1200 Hz, cai à metade", -6),
    (HIT, S13, MB, "1,00×", "sem filtro: payoff com shimmer-whoosh + whoosh-windy", 2),
    (S13, S14, MA, "1,00 → 1,08×", "passa-baixa 3500 Hz, cruzamento 0,2 s", -2),
    (S14, LOOP, MB, "1,00×", "sem filtro, cruzamento 0,2 s", 0),
    (LOOP, DUR, MA, "1,00×", "passa-baixa 6000 Hz, estado do quadro 0; termina onde o quadro 0 começa (loop)", 0),
]
def nv(a, b): return todb(rms(mus_f[int(a * SR):int(b * SR)]))
with open(OUT_LISTA, "w") as f:
    f.write("Sons usados no stem do Short 'banho quente' — só arquivos gravados (estudio/sfx + 2 faixas CC0); nada sintetizado; SEM cama de ambiência; shower-indoor não usado\n")
    f.write("Efeitos: Mixkit Sound Effects Free License (não republicar os arquivos isolados).\n")
    f.write(f"stem {DUR:.3f} s · {iS:.1f} LUFS integrado · true peak {tpS:.1f} dBTP · música {iM:.1f} LUFS (pico {pkM:.1f} dBFS) · SFX {iX:.1f} LUFS\n\n")
    f.write("MÚSICA (caixinhas de música, CC0, Aureolus_Omicron — opengameart.org/content/4-music-box-tracks); ganho relativo ao nível-base de −38 LUFS\n")
    for a, b, fx, v, fi, gdb in TRECHOS: f.write(f"música @ {ts(a)}–{ts(b)} — faixa {fx} · {v} · {fi} · ganho {gdb:+d} dB · nível medido {nv(a, b):.1f} dBFS RMS\n")
    f.write("ducking: −3 dB (rampa de 10 quadros) antes de cada impacto forte: " + ", ".join(ts(s["t"]) for s in tl["sfx"] if s.get("forte")) + "\n")
    f.write(f"\nRECORTES DE ÁGUA ({len(agua)}; 0,3–0,9 s cada, fades de 0,05 s, nunca dois ao mesmo tempo)\n")
    for a, nome, d in agua: f.write(f"  {nome} @ {ts(a)} — {d:.2f} s\n")
    f.write(f"  SOMA: {soma_agua:.2f} s (limite 9 s)\n")
    f.write(f"\nEFEITOS ({len(usados)} entradas; pico = pico do recorte em dBFS)\n")
    for em, nome, pk, d, nota in sorted(usados): f.write(f"{nome} @ {ts(em)} pico {pk:.1f} dBFS ({d:.2f} s) — {nota}\n")
with open(OUT_NIV, "w") as f:
    f.write(f"Níveis do Short 'banho quente' (medidos no código: ffmpeg ebur128 nos wavs entregues; 48 kHz estéreo, {N} amostras = 2610 quadros a 60 fps = {DUR:.3f} s)\n\n")
    f.write(f"stem (música + SFX, sem voz): {iS:.1f} LUFS integrado (alvo ≈ −32, sem normalizar) · true peak {tpS:.1f} dBTP (limite −3) · limitador do stem {lim_stem}\n")
    f.write(f"música sozinha (banho-quente-musica.wav): {iM:.1f} LUFS integrado (faixa −40…−36) · pico de amostra {pkM:.1f} dBFS (limite −30) · true peak {tpM:.1f} dBTP\n")
    f.write(f"SFX sozinhos (banho-quente-sfx.wav): {iX:.1f} LUFS integrado · true peak {tpX:.1f} dBTP\n")
    f.write(f"stem = música + SFX amostra a amostra: {'SIM' if np.array_equal(STEM, MUS_Q + SFX_Q) else 'NÃO'} (int16, mesmo ganho nos três)\n\n")
    f.write(f"RAZÃO VOZ/MÚSICA estimada nas {len(jan)} janelas de 250 ms com fala (≥ 50% da janela com palavra no voice.json), régua da voz {VOZ_RMS} dBFS RMS (mediana informada):\n")
    f.write(f"  música: mediana {np.median(dif_m):.1f} dB abaixo da voz (exigido ≥ 22) · pior décimo {np.percentile(dif_m, 10):.1f} dB (exigido ≥ 18) · mínimo {dif_m.min():.1f} dB\n")
    f.write(f"  SFX: mediana {np.median(dif_x):.1f} dB abaixo da voz (exigido ≥ 14) · pior décimo {np.percentile(dif_x, 10):.1f} dB\n")
    f.write(f"  música RMS nas janelas com fala: mediana {np.median(rm_m):.1f} dBFS · máximo {rm_m.max():.1f} dBFS\n")
def pk_em(a, b): return todb(np.abs(sfx_f[int(a * SR):int(b * SR)]).max())
picos_w = [s["pk"] for s in tl["sfx"] if (re.search("whoosh|click", s["som"]) or s.get("agua")) and not s["nota"].startswith("PAYOFF")]
with open(OUT_NIV, "a") as f:
    f.write(f"\npicos dos SFX somados (amostra): payoff {HIT:.2f}–{HIT + 1.2:.2f} s {pk_em(HIT, HIT + 1.2):.1f} dBFS (limite −18) · resto do vídeo {max(pk_em(0, HIT), pk_em(HIT + 1.2, DUR)):.1f} dBFS · maior pico de recorte whoosh/clique/água fora do payoff {max(picos_w):.1f} dBFS (limite −28)\n")
    f.write(f"água gravada: {len(agua)} recortes, soma {soma_agua:.2f} s (limite 9 s), nenhum sobreposto\n")
print(open(OUT_NIV).read())
