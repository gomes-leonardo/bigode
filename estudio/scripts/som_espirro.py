#!/usr/bin/env python3
"""Stem de MÚSICA + SFX do Short "segurar espirro", montado SÓ com arquivos gravados (estudio/sfx e estudio/sfx/musica):
nenhum som sintetizado — aqui só há ganho, corte, fade, velocidade de reprodução, filtro e limitador aplicados às
gravações. SEM CAMA DE AMBIÊNCIA (nenhum ambience-*, drone, vento contínuo, chiado nem room tone).

REGRA DE VOLUME (08/12): a música é só uma camada de clima ~22 dB abaixo da voz.
  música sozinha ≈ −38 LUFS integrado, pico ≤ −30 dBFS (limitador próprio só na música);
  SFX com pico alvo por efeito (`pk` em tempo.ts: whoosh/clique ≤ −28 dBFS; espirro e sopro do payoff ≤ −18 dBFS);
  stem = música + SFX somados amostra a amostra (int16), true peak ≤ −3 dBTP; NÃO normaliza o stem.
  Ducking: −3 dB (rampa de 5 quadros) um instante antes de cada SFX forte; a música NÃO respira nas pausas da voz.
Trilha: faixa A = musicbox1_spooky_waltz (tensão), faixa B = musicbox2_cute_tune (alívio), com a linha do tempo do pedido.
uso: python3 -I som_espirro.py <timeline.json> <pasta_sfx> <stem.wav> <musica.wav> <sfx.wav> <sfx-usados.txt> <niveis.txt>"""
import json, re, subprocess, sys
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
from scipy.io import wavfile

SR = 48000
tl = json.load(open(sys.argv[1])); PASTA = sys.argv[2]; OUT_STEM, OUT_MUS, OUT_SFX, OUT_LISTA, OUT_NIV = sys.argv[3:8]
DUR = tl["dur"]; N = int(round(DUR * SR)); I = tl["trilha"]
assert N == 2076800, N  # 1298 quadros a 30 fps
t = np.arange(N) / SR
for s in tl["sfx"]:
    if s["som"].startswith("ambience"): raise SystemExit(f"PROIBIDO (sem cama de ambiência): {s['som']}")

def decodifica(arq):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)
def db(g): return 10 ** (g / 20)
def todb(x): return 20 * np.log10(max(x, 1e-12))
def sobe(a, r): return np.clip((t - a) / r, 0, 1)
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
S05, S07, S08, S09, TAP, REG, REG2, HIT, PER, LEVE, LOOP = (I[k] for k in ("s05", "s07", "s08", "s09", "tapado", "regancho", "regancho2", "hit", "perigo", "leve", "loop"))
R = 0.3; XF = 0.2; R5 = 5 / 30
A0 = 8.0                                                                          # ponto da faixa A que toca no frame 0
velA = 1.0 + 0.04 * sobe(S07, R) + 0.03 * sobe(S08, R) + 0.03 * sobe(S09, R)       # 1,00 → 1,04 → 1,07 → 1,10 (degraus de 0,3 s)
velA = np.where(t < PER - XF, velA, 0.92)                                         # S18–S19: 0,92×
posA = A0 + np.cumsum(velA) / SR
posL = A0 - (DUR - t) * 1.0                                                       # S24: 1,00×, termina onde o frame 0 começa
ma = toca(A, posA); mL = toca(A, posL); mb = toca(B, np.maximum(t - HIT, 0))
# passa-baixa: cruzamento entre versões filtradas da mesma gravação
FC = {6000: passa(ma, 6000), 4500: passa(ma, 4500), 900: passa(ma, 900), 1200: passa(ma, 1200), 2500: passa(ma, 2500)}
varre = np.clip((t - S05) / (TAP - S05), 0, 1)                                    # 6000 → 4500 Hz de S05 ao fim de S11
wTap = sobe(TAP - 0.075, 0.15) * (1 - sobe(REG2, R5)); wReg = sobe(REG2, R5)
wPer = sobe(PER - XF / 2, XF)
w6 = (1 - varre) * (1 - wTap - wReg).clip(0, 1); w45 = varre * (1 - wTap - wReg).clip(0, 1)
fa = FC[6000] * w6[:, None] + FC[4500] * w45[:, None] + FC[900] * wTap[:, None] + FC[1200] * wReg[:, None]
fa = np.where((t < PER - XF)[:, None], fa, FC[2500])
fL = passa(mL, 6000)
# ganhos relativos ao nível-base (dB): tapado −5; re-gancho −6 ("cai à metade"); payoff B +2; perigo A −2; de leve B 0
gA_db = -5 * wTap - 6 * wReg
gA = db(gA_db) * (1 - sobe(HIT - 0.03, 0.03)) * (t < HIT + 0.01)                   # a faixa A sai junto do hit
gA = gA + db(-2) * sobe(PER - XF / 2, XF) * (1 - sobe(LEVE - XF / 2, XF)) * (t >= PER - XF)
gB = sobe(HIT, 0.012) * (1 - sobe(PER - XF / 2, XF)) * db(2) + sobe(LEVE - XF / 2, XF) * (1 - sobe(LOOP - XF / 2, XF))
gL = sobe(LOOP - XF / 2, XF)
musica = fa * gA[:, None] + mb * gB[:, None] + fL * gL[:, None]
# ducking: −3 dB (rampa de 5 quadros) um instante antes de cada SFX forte, volta devagar (0,4 s)
duck = np.ones(N)
for s in tl["sfx"]:
    if s.get("forte"):
        a = s["t"] - 0.2; k = np.clip((t - a) / R5, 0, 1) * np.clip(1 - (t - (s["t"] + 0.3)) / 0.4, 0, 1); duck = np.minimum(duck, 1 - (1 - db(-3)) * k)
musica *= duck[:, None]

def mede(arq):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", arq, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
def grava(arq, x): wavfile.write(arq, SR, x)
def q16(x): return np.round(np.clip(x, -1, 1) * 32767).astype(np.int32)
# música a −38 LUFS com pico ≤ −30 dBFS: ganho → limitador de pico em −31 dBFS (amostra) → mede → ajusta
g = db(-38) / (rms(musica) + 1e-12) * 0.7
for _ in range(6):
    mus, gl = limita(musica * g, db(-31.0)); grava(OUT_MUS, q16(mus).astype(np.int16)); i_m, tp_m = mede(OUT_MUS); g *= db(-38.0 - i_m)
mus, glim = limita(musica * g, db(-31.0)); MUS_Q = q16(mus)

# ---------- (2) SFX ----------
cache = {}; usados = []
def carrega(nome):
    if nome not in cache: x = decodifica(f"{PASTA}/{nome}.wav"); cache[nome] = x / (np.abs(x).max() + 1e-12)
    return cache[nome]
sfx = np.zeros((N, 2))
for s in tl["sfx"]:
    x = carrega(s["som"])
    if s.get("ini") is not None: x = x[int(s["ini"] * SR):].copy()
    else:
        env = np.abs(x).max(axis=1); i0 = int(np.argmax(env > 0.05)); x = x[max(0, i0 - int(0.004 * SR)):].copy()
    f = min(int(0.006 * SR), len(x)); x[:f] *= np.linspace(0, 1, f)[:, None]
    if s.get("vel"):
        v = s["vel"]; pos = np.arange(0, len(x) - 1, v); i = pos.astype(int); fr = (pos - i)[:, None]; x = x[i] * (1 - fr) + x[i + 1] * fr
    if s.get("dur"):
        n = int(s["dur"] * SR); x = x[:n].copy(); f = min(int(0.12 * SR), len(x) // 3); x[-f:] *= np.linspace(1, 0, f)[:, None]
    if s.get("pb"): x = passa(x, s["pb"])
    x = x / (np.abs(x).max() + 1e-12) * db(s["pk"])
    t0 = s["t"] - (int(np.argmax(np.abs(x).max(axis=1))) / SR if s.get("pico") else 0.0)
    i = int(round(max(0.0, t0) * SR)); x = x[: max(0, N - i)]; sfx[i:i + len(x)] += x
    usados.append((max(0.0, t0), s["som"], s["pk"], len(x) / SR, s["nota"]))
SFX_Q = q16(sfx)
# ---------- (3) stem = música + SFX (amostra a amostra); limitador do stem em −3,5 dBFS aplicado aos DOIS stems ----------
STEM = MUS_Q + SFX_Q
pico_stem = np.abs(STEM).max() / 32767
if pico_stem > db(-3.5):
    _, gs = limita(STEM / 32767.0, db(-3.5)); MUS_Q = np.round(MUS_Q * gs[:, None]).astype(np.int32); SFX_Q = np.round(SFX_Q * gs[:, None]).astype(np.int32); STEM = MUS_Q + SFX_Q; lim_stem = f"ativo (ganho mínimo {todb(gs.min()):.2f} dB)"
else: lim_stem = f"inativo: o pico do stem ({todb(pico_stem):.1f} dBFS) não chega no limiar de −3,5 dBFS"
assert np.abs(STEM).max() < 32767
grava(OUT_MUS, MUS_Q.astype(np.int16)); grava(OUT_SFX, SFX_Q.astype(np.int16)); grava(OUT_STEM, STEM.astype(np.int16))
iS, tpS = mede(OUT_STEM); iM, tpM = mede(OUT_MUS); iX, tpX = mede(OUT_SFX)
mus_f = MUS_Q / 32767.0; sfx_f = SFX_Q / 32767.0
pkM = todb(np.abs(mus_f).max())
# janelas de 250 ms com fala (palavras do voice.json); régua da voz: −14,4 dBFS RMS (mediana medida na box)
VOZ_RMS = -14.4
fala = np.zeros(N, bool)
for l in tl["linhas"]:
    for p in l["palavras"]: fala[int(p["t0"] * SR):int(p["t1"] * SR)] = True
J = int(0.25 * SR); jan = [k for k in range(0, N - J, J) if fala[k:k + J].mean() >= 0.5]
rm_m = np.array([todb(rms(mus_f[k:k + J])) for k in jan]); rm_x = np.array([todb(rms(sfx_f[k:k + J])) for k in jan])
dif_m = VOZ_RMS - rm_m; dif_x = VOZ_RMS - rm_x
# ---------- relatórios ----------
TRECHOS = [
    (0, S05, "A (musicbox1_spooky_waltz)", "1,00×", "passa-baixa 6000 Hz", 0),
    (S05, S07, "A (musicbox1_spooky_waltz)", "1,00×", "passa-baixa 6000 → 4500 Hz (varredura até o fim de S11)", 0),
    (S07, S08, "A (musicbox1_spooky_waltz)", "1,04× (rampa 0,3 s)", "passa-baixa varrendo 6000 → 4500 Hz", 0),
    (S08, S09, "A (musicbox1_spooky_waltz)", "1,07× (rampa 0,3 s)", "passa-baixa varrendo 6000 → 4500 Hz", 0),
    (S09, TAP, "A (musicbox1_spooky_waltz)", "1,10× (rampa 0,3 s)", "passa-baixa chega a 4500 Hz no fim de S11", 0),
    (TAP, REG, "A (musicbox1_spooky_waltz)", "1,10×", "OUVIDO TAPADO: passa-baixa 900 Hz (cruzamento 0,15 s)", -5),
    (REG, HIT, "A (musicbox1_spooky_waltz)", "1,10×", f"re-gancho: CAI À METADE a partir de {REG2:.2f} s, passa-baixa 1200 Hz", -6),
    (HIT, PER, "B (musicbox2_cute_tune)", "1,00×", "sem filtro: TUDO VOLTA em 27,05 s (com shimmer-whoosh + sopro)", 2),
    (PER, LEVE, "A (musicbox1_spooky_waltz)", "0,92×", "passa-baixa 2500 Hz, cruzamento 0,2 s", -2),
    (LEVE, LOOP, "B (musicbox2_cute_tune)", "1,00×", "sem filtro, cruzamento 0,2 s (o espirro gravado em 40,30 s é o pico de SFX)", 0),
    (LOOP, DUR, "A (musicbox1_spooky_waltz)", "1,00×", "passa-baixa 6000 Hz, estado do frame 0; o trecho termina onde o frame 0 começa (loop)", 0),
]
def nv(a, b): return todb(rms(mus_f[int(a * SR):int(b * SR)]))
with open(OUT_LISTA, "w") as f:
    f.write("Sons usados no stem do Short 'segurar espirro' — só arquivos gravados (estudio/sfx + 2 faixas CC0); nada sintetizado; SEM cama de ambiência\n")
    f.write(f"stem {DUR:.3f} s · {iS:.1f} LUFS integrado · true peak {tpS:.1f} dBTP · música {iM:.1f} LUFS (pico {pkM:.1f} dBFS) · SFX {iX:.1f} LUFS\n\n")
    f.write("MÚSICA (caixinhas de música, CC0, Aureolus_Omicron — opengameart.org/content/4-music-box-tracks); ganho relativo ao nível-base de −38 LUFS\n")
    for a, b, fx, v, fi, gdb in TRECHOS: f.write(f"música @ {ts(a)}–{ts(b)} — faixa {fx} · {v} · {fi} · ganho {gdb:+d} dB · nível medido {nv(a, b):.1f} dBFS RMS\n")
    f.write("ducking: −3 dB (rampa de 5 quadros) antes de cada SFX forte: " + ", ".join(ts(s["t"]) for s in tl["sfx"] if s.get("forte")) + "\n")
    f.write(f"\nEFEITOS ({len(usados)} entradas; pico = pico do recorte em dBFS)\n")
    for em, nome, pk, d, nota in sorted(usados): f.write(f"{nome} @ {ts(em)} pico {pk:.1f} dBFS ({d:.2f} s) — {nota}\n")
with open(OUT_NIV, "w") as f:
    f.write("Níveis do Short 'segurar espirro' (medidos no código: ffmpeg ebur128 nos wavs entregues; 48 kHz estéreo, 2 076 800 amostras = 1298 quadros)\n\n")
    f.write(f"stem (música + SFX, sem voz): {iS:.1f} LUFS integrado · true peak {tpS:.1f} dBTP (limite −3 dBTP) · limitador do stem {lim_stem}\n")
    f.write(f"música sozinha (espirro-musica.wav): {iM:.1f} LUFS integrado (faixa −40…−36) · pico de amostra {pkM:.1f} dBFS · true peak {tpM:.1f} dBTP (limite −30)\n")
    f.write(f"SFX sozinhos (espirro-sfx.wav): {iX:.1f} LUFS integrado · true peak {tpX:.1f} dBTP · pico mais alto: o espirro gravado e o sopro do payoff (alvo ≤ −18)\n")
    f.write(f"stem = música + SFX amostra a amostra: {'SIM' if np.array_equal(STEM, MUS_Q + SFX_Q) else 'NÃO'} (int16, mesmo ganho nos três)\n\n")
    f.write(f"RAZÃO VOZ/MÚSICA estimada nas {len(jan)} janelas de 250 ms com fala (≥ 50% da janela com palavra no voice.json), com a régua da voz de {VOZ_RMS} dBFS RMS:\n")
    f.write(f"  música: mediana {np.median(dif_m):.1f} dB abaixo da voz (exigido ≥ 22) · pior décimo {np.percentile(dif_m, 10):.1f} dB (exigido ≥ 18) · mínimo {dif_m.min():.1f} dB\n")
    f.write(f"  SFX: mediana {np.median(dif_x):.1f} dB abaixo da voz (exigido ≥ 14) · pior décimo {np.percentile(dif_x, 10):.1f} dB\n")
    f.write(f"  música RMS nas janelas com fala: mediana {np.median(rm_m):.1f} dBFS · máximo {rm_m.max():.1f} dBFS\n")
    f.write("  (a régua da voz é a mediana informada no pedido; a razão janela a janela real depende do wav da voz, que fica na box)\n")
# picos reais por região (o espirro e o payoff são os mais altos)
def pk_em(a, b): return todb(np.abs(sfx_f[int(a * SR):int(b * SR)]).max())
with open(OUT_NIV, "a") as f:
    f.write(f"\npicos dos SFX somados (amostra): payoff {HIT:.2f}–{HIT + 1.2:.2f} s {pk_em(HIT, HIT + 1.2):.1f} dBFS · espirro 39,8–41,2 s {pk_em(39.8, 41.2):.1f} dBFS · resto do vídeo {max(pk_em(0, HIT), pk_em(HIT + 1.2, 39.8), pk_em(41.2, DUR)):.1f} dBFS\n")
print(open(OUT_NIV).read())
