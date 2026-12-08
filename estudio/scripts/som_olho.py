#!/usr/bin/env python3
"""Stem de MÚSICA + SFX do Short "coçar o olho", montado SÓ com arquivos gravados de estudio/sfx (nenhum som
sintetizado: aqui só há ganho, corte, fade, velocidade de reprodução, filtro e limitador aplicados às gravações).
SEM CAMA DE AMBIÊNCIA nenhuma (nenhum ambience-*, drone, vento, chiado, room tone nem loop contínuo além da música).
(1) MÚSICA — caixinhas de música gravadas (CC0, Aureolus_Omicron). Faixa A = musicbox1_spooky_waltz, faixa B =
    musicbox2_cute_tune. 0–26,70 A a 0,95× com passa-baixa 7 kHz; 14,98–22,95 passa-baixa 4 kHz e −2 dB;
    22,95–24,21 passa-baixa 5 kHz; 24,21–26,70 −6 dB; 26,78 B a 1,0× sem filtro +1,5 dB com o impact-movie (o som
    mais alto) e o shimmer-whoosh; 30–37,35 A a 0,9× passa-baixa 2,5 kHz −2 dB (cruzamento de 0,2 s); 37,35–39,95 B;
    39,95–fim A no estado do frame 0, e o trecho da gravação termina onde o frame 0 começa (o loop continua a melodia).
(2) um efeito por ação; (3) um whoosh começando 3 quadros antes de cada um dos 21 cortes.
Ducking: a música baixa sob cada fala e um instante antes de cada impacto forte (rampa de 5 quadros).
Fim: ~−18 LUFS e limitador (≤ −1 dBTP).
uso: python3 -I som_olho.py <timeline.json> <pasta_sfx> <saida.wav> <copia.wav> <lista.txt>"""
import json, re, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
tl = json.load(open(sys.argv[1])); PASTA = sys.argv[2]; DUR = tl["dur"]; N = int(round(DUR * SR)); I = tl["trilha"]; P = tl["planos"]
t = np.arange(N) / SR
for s in tl["sfx"]:
    if s["som"].startswith("ambience"): raise SystemExit(f"PROIBIDO (sem cama de ambiência): {s['som']}")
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
PL = lambda n: DUR if n > len(P) else P[n - 1]

# ---------- (1) música: a caixinha gravada, tocada por posição na gravação ----------
A = decodifica(f"{PASTA}/musica/musicbox1_spooky_waltz.ogg"); B = decodifica(f"{PASTA}/musica/musicbox2_cute_tune.ogg")
A /= np.abs(A).max(); B /= np.abs(B).max(); B *= rms(A) / rms(B)
def toca(x, pos):
    """amostra a gravação x nas posições `pos` (em segundos da gravação), com interpolação linear (repete a gravação)"""
    p = np.mod(pos, (len(x) - 2) / SR) * SR; i = np.clip(p.astype(int), 0, len(x) - 2); f = (p - i)[:, None]; return x[i] * (1 - f) + x[i + 1] * f
DANO, DFIM, QUEM, PAY, HIT, PER, PANO, LOOP = I["dano"], I["danoFim"], I["quem"], I["payoff"], I["hit"], I["perigo"], I["pano"], I["loop"]
XF = 0.2
A0 = 6.0                                                                          # ponto da faixa A que toca no frame 0
vel = np.where(t < PER - XF, 0.95, 0.9)
posA = A0 + np.cumsum(vel) / SR
posA22 = A0 - (DUR - t) * 0.95                                                    # S22: 0,95×, terminando onde o frame 0 começa
ma = toca(A, posA); ma22 = toca(A, posA22); mb = toca(B, np.maximum(t - HIT, 0))
# passa-baixa por estágios, cruzando entre versões filtradas da mesma gravação (rampa de 5 quadros)
FC = [7000, 4000, 5000, 2500]
def filtro(x, pesos):
    out = np.zeros_like(x)
    for fc, w in zip(FC, pesos):
        if w.max() > 0: out += passa(x, fc, "low", 4) * w[:, None]
    return out
R5 = 5 / 30
w4 = sobe(DANO, R5) * (1 - sobe(DFIM, R5)); w5 = sobe(DFIM, R5) * (1 - sobe(PER, R5)); w25 = sobe(PER - XF / 2, XF)
w7 = np.clip(1 - w4 - w5 - w25, 0, 1)
fa = filtro(ma, [w7, w4, w5 * (t < PER), w25]); fa22 = passa(ma22, FC[0], "low", 4)
# volume da faixa A: −2 dB no dano; −6 dB de "quem" até o corte do payoff (some em 26,70, sem o silêncio de 0,3 s)
ga = db(-2.0 * w4) * db(-6.0 * sobe(QUEM, R5)) * (1 - sobe(PAY - 0.02, 0.04))
gA = np.where(t < PER - XF, ga, 0.0) + db(-2.0) * sobe(PER - XF / 2, XF) * (1 - sobe(PANO - XF / 2, XF))
gB = sobe(HIT, 0.012) * (1 - sobe(PER - XF / 2, XF)) * db(1.5) + sobe(PANO - XF / 2, XF) * (1 - sobe(LOOP - XF / 2, XF)) * db(1.5)
g22 = sobe(LOOP - XF / 2, XF)                                                     # S22: o estado do frame 0
musica = fa * gA[:, None] + mb * gB[:, None] + fa22 * g22[:, None]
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
# a música fica abaixo da faixa da voz: ~−22 dB RMS sob a fala no S01
ALVO = -22.0; gm = 0.3
for _ in range(3):
    gfin = monta(gm); nivel = 20 * np.log10(rms(musica[int(0.3 * SR):int(PL(2) * SR)]) * gfin); gm *= db(ALVO - nivel)
gfin = monta(gm)
subprocess.run(["cp", sys.argv[3], sys.argv[4]])
i1, tp = lufs(sys.argv[3])
def nv(a, b): return 20 * np.log10(rms(musica[int(a * SR):int(b * SR)]) * gfin)
TRECHOS = [
    (0, DANO, "A (musicbox1_spooky_waltz)", "0,95×", f"passa-baixa {FC[0]} Hz (S01–S08)"),
    (DANO, DFIM, "A (musicbox1_spooky_waltz)", "0,95×", f"passa-baixa {FC[1]} Hz, −2 dB (S09–S12)"),
    (DFIM, QUEM, "A (musicbox1_spooky_waltz)", "0,95×", f"passa-baixa {FC[2]} Hz (S13–S14)"),
    (QUEM, PAY, "A (musicbox1_spooky_waltz)", "0,95×", f"passa-baixa {FC[2]} Hz, −6 dB até o corte do payoff"),
    (PAY, HIT, "—", "—", "a faixa A sai no corte; o hit entra 2 quadros depois"),
    (HIT, PER, "B (musicbox2_cute_tune)", "1,0×", "sem filtro, +1,5 dB, entra com o impact-movie (o som mais alto) e o shimmer-whoosh (S15–S16)"),
    (PER, PANO, "A (musicbox1_spooky_waltz)", "0,9×", f"passa-baixa {FC[3]} Hz, −2 dB, cruzamento de 0,2 s (S17–S20)"),
    (PANO, LOOP, "B (musicbox2_cute_tune)", "1,0×", "sem filtro (S21)"),
    (LOOP, DUR, "A (musicbox1_spooky_waltz)", "0,95×", f"passa-baixa {FC[0]} Hz, estado do frame 0; o trecho termina onde o frame 0 começa (S22, loop)"),
]
with open(sys.argv[5], "w") as f:
    f.write(f"Sons usados no stem do Short 'coçar o olho' (só arquivos gravados de estudio/sfx; nada sintetizado; SEM cama de ambiência: nenhum arquivo ambience-*, nenhum pad/drone/room tone)\n")
    f.write(f"stem: {DUR:.3f} s · {i1:.1f} LUFS integrado · pico real {tp:.1f} dBTP · a única camada contínua é a música\n\n")
    f.write("MÚSICA (caixinha de música gravada, CC0, Aureolus_Omicron — opengameart.org/content/4-music-box-tracks)\n")
    for a, b, fx, v, fi in TRECHOS: f.write(f"música @ {ts(a)}–{ts(b)} — faixa {fx} · velocidade {v} · {fi}" + (f" · nível {nv(a, b):.1f} dB RMS" if fx != "—" else "") + "\n")
    f.write(f"\nEFEITOS E TRANSIÇÕES ({len(usados)} entradas)\n")
    for em, nome, nota in sorted(usados): f.write(f"{nome} @ {ts(max(0, em))} — {nota}\n")
y = wavfile.read(sys.argv[3])[1].astype(np.float64) / 32768
def pk(a, b): return np.abs(y[int(a * SR):int(b * SR)]).max()
def rm(a, b): return 20 * np.log10(np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
print(f"stem {len(y) / SR:.3f} s · {i1:.1f} LUFS · pico real {tp:.1f} dBTP · pico no hit {pk(HIT, HIT + 0.6):.3f} × resto {max(pk(0, HIT), pk(HIT + 0.6, DUR)):.3f} · {len(usados)} efeitos")
print("música (camada, sem SFX), dB RMS: " + " · ".join(f"S{n:02d} {nv(PL(n) + 0.05, PL(n + 1)):.1f}" for n in range(1, 23)) + f" · primeiro 1 s {nv(0, 1):.1f} · último 1 s {nv(DUR - 1, DUR):.1f}")
print(f"mix: primeiros 0,2 s {rm(0, 0.2):.1f} dB · últimos 0,2 s {rm(DUR - 0.2, DUR):.1f} dB · pré-payoff {rm(HIT - 0.3, HIT):.1f} dB · payoff {rm(HIT, HIT + 1.0):.1f} dB")
