#!/usr/bin/env python3
"""Stem de MÚSICA + SFX do Short "comprimido sem água", montado SÓ com arquivos gravados (estudio/sfx e estudio/sfx/musica):
nenhum som sintetizado — só ganho, corte, fade, velocidade de reprodução, filtro e limitador aplicados às gravações.
SEM CAMA DE AMBIÊNCIA (nenhum ambience-*). camera-click só em recortes de 0,1–0,25 s, nunca dois juntos.
8 heartbeat-single com volume e início diferentes; filling-sink 1 recorte de 0,6 s; water-splash 0,4 s; shimmer-whoosh só no payoff.
REGRA DE VOLUME: música ≈ −38 LUFS (−40…−36), pico ≤ −30 dBFS, ≥ 22 dB abaixo da voz (−14,0 dBFS RMS); SFX ≥ 14 dB
abaixo; whoosh/clique com pico ≤ −28; payoff ≤ −18; stem ≈ −32 LUFS, TP ≤ −3; NÃO normaliza. Ducking −3 dB (10 quadros).
A = musicbox1_spooky_waltz, D = musicbox3_sad_tune, E = musicbox4_happy_polka (linha do tempo do pedido).
uso: python3 -I som_comprimido.py <timeline.json> <pasta_sfx> <stem.wav> <musica.wav> <sfx.wav> <sfx-usados.txt> <niveis.txt>"""
import json, re, subprocess, sys
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
from scipy.io import wavfile

SR = 48000
tl = json.load(open(sys.argv[1])); PASTA = sys.argv[2]; OUT_STEM, OUT_MUS, OUT_SFX, OUT_LISTA, OUT_NIV = sys.argv[3:8]
DUR = tl["dur"]; N = int(round(DUR * SR)); I = tl["trilha"]
assert N == 1680000, N  # 2100 quadros a 60 fps = 35,000 s
t = np.arange(N) / SR
for s in tl["sfx"]:
    if s["som"].startswith("ambience"): raise SystemExit(f"PROIBIDO: {s['som']}")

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
A = decodifica(f"{PASTA}/musica/musicbox1_spooky_waltz.ogg")
D = decodifica(f"{PASTA}/musica/musicbox3_sad_tune.ogg"); E = decodifica(f"{PASTA}/musica/musicbox4_happy_polka.ogg")
for x in (A, D, E): x /= np.abs(x).max()
for x in (D, E): x *= rms(A) / rms(x)
def toca(x, pos):
    p = np.mod(pos, (len(x) - 2) / SR) * SR; i = p.astype(int); f = (p - i)[:, None]; return x[i] * (1 - f) + x[i + 1] * f
D1, A2, D2, A3, D3, ABAFA, HIT, E2, LOOP = (I[k] for k in ("d1", "a2", "d2", "a3", "d3", "abafa", "e", "e2", "loop"))
XF = 0.2; R10 = 10 / 60
A0 = 8.0                                                                           # ponto da faixa A que toca no quadro 0
def posde(inicio, a, b, vel): em = (t >= a - XF) & (t < b + XF); return inicio + np.cumsum(em * vel) / SR
posA1 = A0 + t                                                                     # 0–5,9 A 1,00×
posA2 = posde(20.0, A2, D2, 1.06)                                                  # 11,7–17,3 A 1,06×
posA3 = posde(40.0, A3, D3, 0.94)                                                  # 20,6–24,7 A 0,94×
posL = A0 - (DUR - t) * 1.0                                                        # 33,3–fim: termina onde o quadro 0 começa
posD1 = posde(1.0, D1, A2, 1.0)                                                    # 5,9–11,7 D
posD2 = posde(14.0, D2, A3, 0.94)                                                  # 17,3–20,6 D 0,94×
posD3 = posde(24.0, D3, HIT, 1.0)                                                  # 24,7–28,5 D (abafada no fim)
posE = posde(0.0, HIT, LOOP, 1.0)                                                  # 28,5–33,0 E (contínua)
w1 = janela(-1, D1, XF, XF); w2 = janela(D1, A2, XF, XF); w3 = janela(A2, D2, XF, XF); w4 = janela(D2, A3, XF, XF)
w5 = janela(A3, D3, XF, XF); w6 = janela(D3, ABAFA, XF, XF); wAb = janela(ABAFA, HIT, XF, 0.06); wE = janela(HIT, E2, 0.06, XF); wE2 = janela(E2, LOOP, XF, XF)
wL = sobe(LOOP - XF / 2, XF)
mA1 = passa(toca(A, posA1), 6000); mD3 = toca(D, posD3)
musica = (mA1 * w1[:, None] + passa(toca(D, posD1), 4500) * (w2 * db(-1))[:, None] + passa(toca(A, posA2), 4000) * (w3 * db(-2))[:, None]
          + passa(toca(D, posD2), 3500) * (w4 * db(-2))[:, None] + passa(toca(A, posA3), 3000) * (w5 * db(-2))[:, None]
          + passa(mD3, 2800) * (w6 * db(-2))[:, None] + passa(mD3, 1200, 2) * (wAb * db(-6))[:, None]
          + toca(E, posE) * (wE * db(2))[:, None] + passa(toca(E, posE), 5000) * wE2[:, None] + passa(toca(A, posL), 6000) * wL[:, None])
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
cache = {}; usados = []; crunch = []  # (recortes de água/bolha)
def carrega(nome):
    if nome not in cache: x = decodifica(f"{PASTA}/{nome}.wav"); cache[nome] = x / (np.abs(x).max() + 1e-12)
    return cache[nome]
sfx = np.zeros((N, 2))
for s in tl["sfx"]:
    x = carrega(s["som"]); cr = bool(s.get("agua"))
    if s.get("ini") is not None: x = x[int(s["ini"] * SR):].copy()
    else:
        env = np.abs(x).max(axis=1); i0 = int(np.argmax(env > 0.05)); x = x[max(0, i0 - int(0.004 * SR)):].copy()
    f = min(int((0.05 if cr else 0.006) * SR), len(x)); x[:f] *= np.linspace(0, 1, f)[:, None]
    if s.get("vel"):
        v = s["vel"]; pos = np.arange(0, len(x) - 1, v); i = pos.astype(int); fr = (pos - i)[:, None]; x = x[i] * (1 - fr) + x[i + 1] * fr
    if s.get("dur"):
        n = int(s["dur"] * SR); x = x[:n].copy(); f = int(0.05 * SR) if cr else min(int(0.12 * SR), len(x) // 3); x[-f:] *= np.linspace(1, 0, f)[:, None]
    if s.get("pb"): x = passa(x, s["pb"])
    x = x / (np.abs(x).max() + 1e-12) * db(s["pk"])
    t0 = s["t"] - (int(np.argmax(np.abs(x).max(axis=1))) / SR if s.get("pico") else 0.0)
    i = int(round(max(0.0, t0) * SR)); x = x[: max(0, N - i)]; sfx[i:i + len(x)] += x
    usados.append((max(0.0, t0), s["som"], s["pk"], len(x) / SR, s["nota"]))
    if cr: crunch.append((max(0.0, t0), s["som"], len(x) / SR, s.get("ini", 0.0)))
crunch.sort()
soma_cr = sum(d for _, _, d, _ in crunch)
for (a, _, d, _), (b, _, _, _) in zip(crunch, crunch[1:]): assert b >= a + d - 1e-6, ("dois recortes de água ao mesmo tempo", a, b)
ar = [u for u in usados if u[1] == "whoosh-air"]
for u in ar: assert 0.3 - 1e-6 <= u[3] <= 0.5 + 1e-6, ("whoosh-air fora de 0,3–0,5 s", u)
cl = sorted(u for u in usados if u[1] == "camera-click")
assert all(0.1 - 1e-6 <= u[3] <= 0.25 + 1e-6 for u in cl), cl
for u, v in zip(cl, cl[1:]): assert v[0] >= u[0] + u[3] - 1e-6, ("dois cliques juntos", u, v)
hb = sorted(u for u in usados if u[1] == "heartbeat-single"); assert len(hb) == 8, len(hb)
rb = sorted(u for u in usados if u[1] == "rumble-bass"); assert len(rb) == 0, rb
lg = {s["som"]: s for s in tl["sfx"] if s.get("longo")}
assert set(lg) <= {"filling-sink", "water-splash"}, lg
for u in crunch: assert 0.2 - 1e-6 <= u[2] <= 0.3 + 1e-6 or (u[1] == "filling-sink" and abs(u[2] - 0.6) < 1e-3) or (u[1] == "water-splash" and abs(u[2] - 0.4) < 1e-3), ("recorte de água fora de 0,2–0,3 s", u)
# o payoff é o SFX mais alto: fora dele, os SFX somados passam por um limitador em −21,5 dBFS (o payoff fica intacto)
fora_payoff = ~((t >= HIT - 0.05) & (t < HIT + 1.15))
_, gx = limita(sfx, db(-21.5)); gx = np.where(fora_payoff, gx, 1.0); sfx = sfx * gx[:, None]
sfx, _ = limita(sfx, db(-18.6))  # o payoff (somado aos vizinhos) também fica abaixo de −18 dBFS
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
VOZ_RMS = -14.0
fala = np.zeros(N, bool)
for l in tl["linhas"]:
    for p in l["palavras"]: fala[int(p["t0"] * SR):int(p["t1"] * SR)] = True
J = int(0.25 * SR); jan = [k for k in range(0, N - J, J) if fala[k:k + J].mean() >= 0.5]
rm_m = np.array([todb(rms(mus_f[k:k + J])) for k in jan]); rm_x = np.array([todb(rms(sfx_f[k:k + J])) for k in jan])
dif_m = VOZ_RMS - rm_m; dif_x = VOZ_RMS - rm_x
# ---------- relatórios ----------
MA, MD, ME = "A (musicbox1_spooky_waltz)", "D (musicbox3_sad_tune)", "E (musicbox4_happy_polka)"
TRECHOS = [
    (0, D1, MA, "1,00×", "passa-baixa 6000 Hz (o quadro 0 já com música)", 0),
    (D1, A2, MD, "1,00×", "passa-baixa 4500 Hz, cruzamento 0,2 s", -1),
    (A2, D2, MA, "1,06×", "passa-baixa 4000 Hz, cruzamento 0,2 s", -2),
    (D2, A3, MD, "0,94×", "passa-baixa 3500 Hz, cruzamento 0,2 s", -2),
    (A3, D3, MA, "0,94×", "passa-baixa 3000 Hz, cruzamento 0,2 s", -2),
    (D3, ABAFA, MD, "1,00×", "passa-baixa 2800 Hz, cruzamento 0,2 s", -2),
    (ABAFA, HIT, MD, "1,00×", "abafada: −6 dB, passa-baixa 1200 Hz (12 dB/oit.), cruzamento 0,2 s na entrada e 0,06 s na saída", -6),
    (HIT, E2, ME, "1,00×", "sem filtro, +2 dB (o payoff, com o shimmer-whoosh), entra em 0,06 s", 2),
    (E2, LOOP, ME, "1,00× (contínua)", "passa-baixa 5000 Hz, cruzamento 0,2 s", 0),
    (LOOP, DUR, MA, "1,00×", "passa-baixa 6000 Hz, estado do quadro 0; termina onde o quadro 0 começa (loop sem buraco), cruzamento 0,2 s", 0),
]
def nv(a, b): return todb(rms(mus_f[int(a * SR):int(b * SR)]))
with open(OUT_LISTA, "w") as f:
    f.write("Sons usados no stem do Short 'comprimido sem água' — só arquivos gravados (estudio/sfx + 4 faixas CC0); nada sintetizado; SEM cama de ambiência\n")
    f.write("Efeitos: Mixkit Sound Effects Free License (não republicar os arquivos isolados).\n")
    f.write(f"stem {DUR:.3f} s · {iS:.1f} LUFS integrado · true peak {tpS:.1f} dBTP · música {iM:.1f} LUFS (pico {pkM:.1f} dBFS) · SFX {iX:.1f} LUFS\n\n")
    f.write("MÚSICA (caixinhas de música, CC0, Aureolus_Omicron — opengameart.org/content/4-music-box-tracks); ganho relativo ao nível-base de −38 LUFS\n")
    for a, b, fx, v, fi, gdb in TRECHOS: f.write(f"música @ {ts(a)}–{ts(b)} — faixa {fx} · {v} · {fi} · ganho {gdb:+d} dB · nível medido {nv(a, b):.1f} dBFS RMS\n")
    f.write("ducking: −3 dB (rampa de 10 quadros) antes de cada impacto forte: " + ", ".join(ts(s["t"]) for s in tl["sfx"] if s.get("forte")) + "\n")
    f.write(f"\nCLIQUES (camera-click, {len(cl)} recortes de 0,1–0,25 s, nunca dois juntos): " + "; ".join(f"{ts(u[0])} {u[3]:.2f} s" for u in cl) + "\n")
    f.write(f"BATIMENTOS (heartbeat-single): " + "; ".join(f"{ts(u[0])} pico {u[2]:.1f} dBFS" for u in sorted(x for x in usados if x[1] == "heartbeat-single")) + "\n")
    f.write(f"\nRECORTES DE ÁGUA / BOLHA ({len(crunch)}; fades de 0,05 s, nunca dois ao mesmo tempo)\n")
    for a, nome, d, ini in crunch: f.write(f"  {nome} @ {ts(a)} — {d:.2f} s a partir de {ini or 0:.2f} s do arquivo\n")
    f.write(f"  SOMA: {soma_cr:.2f} s\n")
    durs = [d for _, _, _, d, _ in usados]
    f.write(f"\nEFEITOS ({len(usados)} entradas; pico = pico do recorte em dBFS; duração de cada recorte; soma das durações {sum(durs):.2f} s)\n")
    for em, nome, pk, d, nota in sorted(usados): f.write(f"{nome} @ {ts(em)} pico {pk:.1f} dBFS ({d:.2f} s) — {nota}\n")
with open(OUT_NIV, "w") as f:
    f.write(f"Níveis do Short 'comprimido sem água' (medidos no código: ffmpeg ebur128 nos wavs entregues; 48 kHz estéreo, {N} amostras = 2100 quadros a 60 fps = {DUR:.3f} s)\n\n")
    f.write(f"stem (música + SFX, sem voz): {iS:.1f} LUFS integrado (alvo ≈ −32, sem normalizar) · true peak {tpS:.1f} dBTP (limite −3) · limitador do stem {lim_stem}\n")
    f.write(f"música sozinha (comprimido-sem-agua-musica.wav): {iM:.1f} LUFS integrado (faixa −40…−36) · pico de amostra {pkM:.1f} dBFS (limite −30) · true peak {tpM:.1f} dBTP\n")
    f.write(f"SFX sozinhos (comprimido-sem-agua-sfx.wav): {iX:.1f} LUFS integrado · true peak {tpX:.1f} dBTP\n")
    f.write(f"stem = música + SFX amostra a amostra: {'SIM' if np.array_equal(STEM, MUS_Q + SFX_Q) else 'NÃO'} (int16, mesmo ganho nos três)\n\n")
    f.write(f"RAZÃO VOZ/MÚSICA estimada nas {len(jan)} janelas de 250 ms com fala (≥ 50% da janela com palavra no voice.json), régua da voz {VOZ_RMS} dBFS RMS (mediana informada):\n")
    f.write(f"  música: mediana {np.median(dif_m):.1f} dB abaixo da voz (exigido ≥ 22) · pior décimo {np.percentile(dif_m, 10):.1f} dB (exigido ≥ 18) · mínimo {dif_m.min():.1f} dB\n")
    f.write(f"  SFX: mediana {np.median(dif_x):.1f} dB abaixo da voz (exigido ≥ 14) · pior décimo {np.percentile(dif_x, 10):.1f} dB\n")
    f.write(f"  música RMS nas janelas com fala: mediana {np.median(rm_m):.1f} dBFS · máximo {rm_m.max():.1f} dBFS\n")
def pk_em(a, b): return todb(np.abs(sfx_f[int(a * SR):int(b * SR)]).max())
picos_w = [s["pk"] for s in tl["sfx"] if (re.search("whoosh|click|bubble", s["som"]) or s.get("agua")) and not s["nota"].startswith("PAYOFF")]
with open(OUT_NIV, "a") as f:
    f.write(f"\npicos dos SFX somados (amostra): payoff {HIT:.2f}–{HIT + 1.2:.2f} s {pk_em(HIT, HIT + 1.2):.1f} dBFS (limite −18) · resto do vídeo {max(pk_em(0, HIT), pk_em(HIT + 1.2, DUR)):.1f} dBFS · maior pico de recorte whoosh/clique/bolha fora do payoff {max(picos_w):.1f} dBFS (limite −28)\n")
print(open(OUT_NIV).read())
