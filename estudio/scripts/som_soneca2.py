#!/usr/bin/env python3
"""Stem de MÚSICA + SFX do Short "soneca" v2, montado SÓ com arquivos gravados de estudio/sfx (nenhum som sintetizado:
nada de oscilador nem buffer gerado; aqui só há ganho, corte, fade, velocidade de reprodução, filtro e limitador
aplicados às gravações). PADRÃO DE SOM v2: SEM ambiência nenhuma (nenhum arquivo ambience-*, nenhum zumbido, drone,
vento, room tone nem pad). Duas camadas só, mais as transições:
(1) MÚSICA — uma caixinha de música gravada (CC0, Aureolus_Omicron), a única coisa contínua do stem. Faixa A =
    musicbox3_sad_tune (de ninar), faixa B = musicbox2_cute_tune (clara). Ela conta o sono:
    L01 faixa A a 0,9× com passa-baixa leve (sonolenta); L02–L05 o passa-baixa fecha degrau a degrau (~6 kHz → ~1,2 kHz)
    e o volume cai ~1 dB por degrau; L04–L05 a 0,85× (quase só os graves); L06 no puxão da tomada corta seco 0,25 s e
    volta abafada; L07–L10 a 0,85× com passa-baixa em ~1 kHz ("debaixo d'água"); L11 solavanco e cai à metade; L12 quase
    some; L13 TUDO volta junto: faixa B clara, 1,0×, sem filtro, com o hit mais alto; L14 segue clara; L15 (no X) a
    faixa A abafada volta num cruzamento de 0,2 s; L16 a faixa A no MESMO estado do frame 0 (0,9×, passa-baixa leve,
    mesmo volume), e o trecho da gravação termina exatamente onde o frame 0 começa (o loop continua a melodia).
(2) um efeito por ação; (3) um whoosh começando 3 quadros antes de cada corte.
Ducking: a música baixa sob cada fala e um instante antes de cada impacto forte (rampa de 5 quadros).
Fim: ~−18 LUFS e limitador (≤ −1 dBTP).
uso: python3 -I som_soneca2.py <timeline.json> <pasta_sfx> <saida.wav> <copia.wav> <lista.txt>"""
import json, re, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
tl = json.load(open(sys.argv[1])); PASTA = sys.argv[2]; DUR = tl["dur"]; N = int(round(DUR * SR)); I = tl["trilha"]; P = tl["planos"]
t = np.arange(N) / SR
for s in tl["sfx"]:
    if s["som"].startswith("ambience"): raise SystemExit(f"PROIBIDO no padrão de som v2: {s['som']}")
def decodifica(arq):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)
def carrega(nome):
    x = decodifica(f"{PASTA}/{nome}.wav"); return x / (np.abs(x).max() + 1e-9)
def veloc(x, v):
    """reprodução mais lenta/rápida da gravação (como um toca-fitas: o tom acompanha)"""
    if abs(v - 1) < 1e-6: return x
    pos = np.arange(0, len(x) - 1, v); i = pos.astype(int); f = (pos - i)[:, None]; return x[i] * (1 - f) + x[i + 1] * f
def rampa(a, b, r=5 / 30): return np.clip((t - a) / r, 0, 1) * np.clip((b - t) / r, 0, 1)
def sobe(a, r): return np.clip((t - a) / r, 0, 1)
def rms(x): return np.sqrt((x ** 2).mean() + 1e-12)
def passa(x, f, tipo="low", ordem=2): return signal.sosfilt(signal.butter(ordem, f, btype=tipo, fs=SR, output="sos"), x, axis=0)
def db(g): return 10 ** (g / 20)
def ts(x): return f"{int(x // 60)}:{x % 60:05.2f}"
PL = lambda n: DUR if n > 16 else P[f"p{n:02d}"]

# ---------- (1) música: a caixinha gravada, tocada por posição na gravação ----------
A = decodifica(f"{PASTA}/musicbox3_sad_tune.ogg"); B = decodifica(f"{PASTA}/musicbox2_cute_tune.ogg")
A /= np.abs(A).max(); B /= np.abs(B).max(); B *= rms(A) / rms(B)
def toca(x, pos):
    """amostra a gravação x nas posições `pos` (em segundos da gravação), com interpolação linear"""
    p = pos * SR; i = np.clip(p.astype(int), 0, len(x) - 2); f = (p - i)[:, None]; return x[i] * (1 - f) + x[i + 1] * f
LENTA, PUXAO, SOLAV, QUASE, REV, PESADA, LOOP = I["lenta"], I["puxao"], I["solavanco"], I["quase"], I["revela"], I["pesada"], I["loop"]
DEG = I["degraus"]
A0 = 20.0                                                                         # ponto da faixa A que toca no frame 0
vel = 0.9 - 0.05 * sobe(LENTA - 0.3, 0.6)                                         # 0,9× → 0,85× na entrada da L04
posA = A0 + np.cumsum(vel) / SR
posA16 = A0 - (DUR - t) * 0.9                                                     # L16: 0,9×, terminando onde o frame 0 começa
ma = toca(A, posA); ma16 = toca(A, np.maximum(posA16, 0)); mb = toca(B, np.maximum(t - REV, 0) + 0.0)
# passa-baixa por estágios, cruzando entre versões filtradas da mesma gravação
FC = [6000, 4000, 2700, 1800, 1200, 1000]                                         # leve → degrau a degrau → fundo → "debaixo d'água"
estagio = sum(sobe(d, 0.3) for d in DEG) + sobe(PUXAO + 0.25, 0.05)
def filtrada(x, est):
    out = np.zeros_like(x)
    for k, fc in enumerate(FC):
        w = np.clip(1 - np.abs(est - k), 0, 1)
        if w.max() > 0: out += passa(x, fc, "low", 4) * w[:, None]
    return out
fa = filtrada(ma, estagio); fa16 = passa(ma16, FC[0], "low", 4)
# volume da faixa A: cai ~1 dB por degrau; no puxão corta seco 0,25 s; solavanco na L11 e cai à metade; quase some na L12
ga = db(-1.0 * sum(sobe(d, 0.3) for d in DEG))
ga = np.where((t >= PUXAO) & (t < PUXAO + 0.25), 0.0, ga) * np.where(t >= PUXAO + 0.25, np.clip((t - PUXAO - 0.25) / 0.04, 0, 1), 1.0)
ga = np.where(t >= SOLAV, ga * 0.5 * np.clip((t - SOLAV - 0.11) / 0.08, 0, 1), ga)   # o solavanco: some 0,11 s e volta pela metade
ga = ga * (1 - 0.88 * sobe(QUASE, 0.45))                                          # L12: quase nada
ga = ga * (1 - sobe(REV - 0.3, 0.26))                                             # some 0,3 s antes da revelação
XF = 0.2
pes = sobe(PESADA - XF / 2, XF) * (1 - sobe(LOOP - XF / 2, XF))                    # L15: a faixa A abafada volta no X
gA = np.where(t < REV, ga, db(-3.0) * pes)
gB = np.where(t >= REV, 1.0, 0.0) * db(1.5) * (1 - sobe(PESADA - XF / 2, XF))      # L13–L14 (e até o X): faixa B clara, cheia
g16 = sobe(LOOP - XF / 2, XF)                                                     # L16: o estado do frame 0
musica = fa * gA[:, None] + mb * gB[:, None] + fa16 * g16[:, None]
# ducking: sob cada fala e um instante antes de cada impacto forte (rampa de 5 quadros)
fala = np.zeros(N)
for l in tl["linhas"]: fala = np.maximum(fala, rampa(l["t0"] - 5 / 30, l["t1"] + 0.1 + 5 / 30))
imp = np.zeros(N)
for s in tl["sfx"]:
    if s.get("forte"): imp = np.maximum(imp, np.clip((t - (s["t"] - 0.2)) / (5 / 30), 0, 1) * np.clip((s["t"] + 0.35 + 5 / 30 - t) / (8 / 30), 0, 1))
duck = (1 - 0.45 * fala) * (1 - 0.4 * imp)
musica *= duck[:, None]
# o fim emenda no começo no MESMO nível
k_fim = min(2.0, max(0.5, rms(musica[:SR]) / rms(musica[-SR:]))); musica *= (1 + (k_fim - 1) * sobe(LOOP, 0.4))[:, None]

# ---------- (2) efeitos e (3) transições ----------
usados = []; cache = {}
def efeitos():
    out = np.zeros((N, 2))
    for s in tl["sfx"]:
        x = cache.setdefault(s["som"], carrega(s["som"]))
        if s.get("ini"): x = x[int(s["ini"] * SR):].copy(); f = min(int(0.006 * SR), len(x)); x[:f] *= np.linspace(0, 1, f)[:, None]
        if s.get("vel"): x = veloc(x, s["vel"])
        if s.get("dur"): n = int(s["dur"] * SR); x = x[:n].copy(); f = min(int(0.15 * SR), len(x) // 3); x[-f:] *= np.linspace(1, 0, f)[:, None]
        if s.get("pb"): x = passa(x, s["pb"], "low", 4)
        x = x / (np.abs(x).max() + 1e-9)
        i = int(max(0, s["t"]) * SR); x = x[: max(0, N - i)]; out[i:i + len(x)] += x * s["vol"] * 0.5
    return out
sfx = efeitos()
for s in tl["sfx"]: usados.append((s["t"], s["som"], s["nota"]))
HIT = REV
def lufs(arq):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", arq, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
def monta(gm):
    mix = musica * gm + sfx
    jan = (t >= HIT) & (t < HIT + 0.6); fora = np.abs(mix[~jan]).max(); dentro = np.abs(mix[jan]).max()   # o hit da revelação é o pico mais alto
    if fora > dentro * 0.62: mix[~jan] = np.tanh(mix[~jan] / (dentro * 0.62)) * dentro * 0.62
    tmp = sys.argv[3] + ".tmp.wav"; pico = np.abs(mix).max() + 1e-9; wavfile.write(tmp, SR, (np.clip(mix / pico * 0.5, -1, 1) * 32767).astype(np.int16))
    g = 1.0
    for _ in range(4):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={g:.5f},aresample=192000,alimiter=limit=0.80:attack=2:release=50:level=disabled,aresample={SR}", "-c:a", "pcm_s16le", sys.argv[3]], check=True)
        i0, _ = lufs(sys.argv[3]); g *= 10 ** ((-18.0 - i0) / 20)
    subprocess.run(["rm", "-f", tmp]); return g * 0.5 / pico * gm                  # ganho final aplicado à música
# a música fica abaixo da faixa da voz: ~−22 dB RMS sob a fala na L01 (a voz tem −14,6 LUFS)
ALVO = -22.0; gm = 0.3
for _ in range(3):
    gfin = monta(gm); nivel = 20 * np.log10(rms(musica[int(0.3 * SR):int(PL(2) * SR)]) * gfin); gm *= db(ALVO - nivel)
gfin = monta(gm)
subprocess.run(["cp", sys.argv[3], sys.argv[4]])
i1, tp = lufs(sys.argv[3])
def nv(a, b): return 20 * np.log10(rms(musica[int(a * SR):int(b * SR)]) * gfin)
TRECHOS = [
    (0, PL(2), "A (musicbox3_sad_tune)", "0,9×", f"passa-baixa leve em {FC[0]} Hz"),
    (PL(2), LENTA, "A (musicbox3_sad_tune)", "0,9×", f"passa-baixa fechando a cada degrau: {FC[0]} → {FC[1]} Hz em {ts(DEG[0])}; −1 dB por degrau"),
    (LENTA, PL(6), "A (musicbox3_sad_tune)", "0,85×", f"passa-baixa {FC[1]} → {FC[2]} Hz em {ts(DEG[1])}, → {FC[3]} Hz em {ts(DEG[2])}, → {FC[4]} Hz em {ts(DEG[3])} (quase só os graves); −4 dB no fundo"),
    (PL(6), PUXAO, "A (musicbox3_sad_tune)", "0,85×", f"passa-baixa em {FC[4]} Hz"),
    (PUXAO, PUXAO + 0.25, "—", "—", "corte seco de 0,25 s no puxão da tomada (silêncio de música)"),
    (PUXAO + 0.25, SOLAV, "A (musicbox3_sad_tune)", "0,85×", f"passa-baixa em {FC[5]} Hz (\"debaixo d'água\", grogue)"),
    (SOLAV, QUASE, "A (musicbox3_sad_tune)", "0,85×", f"passa-baixa em {FC[5]} Hz; solavanco (some 0,11 s) e volta à metade (−6 dB)"),
    (QUASE, REV, "A (musicbox3_sad_tune)", "0,85×", f"passa-baixa em {FC[5]} Hz; quase some (−24 dB sobre o trecho anterior) e zera nos últimos 0,3 s antes do payoff"),
    (REV, PESADA, "B (musicbox2_cute_tune)", "1,0×", "sem filtro, clara e cheia (+1,5 dB), entra junto do hit mais alto"),
    (PESADA, LOOP, "A (musicbox3_sad_tune)", "0,85×", f"passa-baixa em {FC[5]} Hz, volta num cruzamento de 0,2 s no X (pesada de novo)"),
    (LOOP, DUR, "A (musicbox3_sad_tune)", "0,9×", f"passa-baixa leve em {FC[0]} Hz, mesmo volume do frame 0; o trecho da gravação termina onde o frame 0 começa (loop)"),
]
with open(sys.argv[5], "w") as f:
    f.write(f"Sons usados no stem do Short soneca v2 (só arquivos gravados de estudio/sfx; nada sintetizado; NENHUMA ambiência: nenhum arquivo ambience-*, nenhum pad/drone)\n")
    f.write(f"stem: {DUR:.3f} s · {i1:.1f} LUFS integrado · pico real {tp:.1f} dBTP · a única camada contínua é a música\n\n")
    f.write("MÚSICA (caixinha de música gravada, CC0, Aureolus_Omicron — opengameart.org/content/4-music-box-tracks)\n")
    for a, b, fx, v, fi in TRECHOS: f.write(f"música @ {ts(a)}–{ts(b)} — faixa {fx} · velocidade {v} · {fi}" + (f" · nível {nv(a, b):.1f} dB RMS" if fx != "—" else "") + "\n")
    f.write(f"\nEFEITOS E TRANSIÇÕES ({len(usados)} entradas)\n")
    for em, nome, nota in sorted(usados): f.write(f"{nome} @ {ts(max(0, em))} — {nota}\n")
y = wavfile.read(sys.argv[3])[1].astype(np.float64) / 32768
def pk(a, b): return np.abs(y[int(a * SR):int(b * SR)]).max()
def rm(a, b): return 20 * np.log10(np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
print(f"stem {len(y) / SR:.3f} s · {i1:.1f} LUFS · pico real {tp:.1f} dBTP · pico no hit {pk(HIT, HIT + 0.6):.3f} × resto {max(pk(0, HIT), pk(HIT + 0.6, DUR)):.3f} · {len(usados)} efeitos")
print("música (camada, sem SFX), dB RMS: " + " · ".join(f"L{n:02d} {nv(PL(n) + 0.05, PL(n + 1)):.1f}" for n in range(1, 17)) + f" · primeiro 1 s {nv(0, 1):.1f} · último 1 s {nv(DUR - 1, DUR):.1f}")
print(f"mix: primeiros 0,2 s {rm(0, 0.2):.1f} dB · últimos 0,2 s {rm(DUR - 0.2, DUR):.1f} dB · pré-payoff {rm(REV - 0.3, REV):.1f} dB · payoff {rm(REV, REV + 1.0):.1f} dB")
