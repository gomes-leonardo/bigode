#!/usr/bin/env python3
"""Stem de TRILHA + AMBIÊNCIA + SFX do Short "mosca", montado SÓ com arquivos gravados de estudio/sfx (nenhum som
sintetizado: nada de oscilador nem buffer gerado; aqui só há ganho, corte, laço, fade, velocidade de reprodução, filtro,
saturação e limitador aplicados às gravações). Camadas: (1) ambiência baixa o vídeo inteiro (ambience-wind-hum, o
ronco da casa, mesmo nível do primeiro ao último quadro); (2) um efeito por ação; (3) whoosh começando 3 quadros antes
de cada corte (whoosh-tunnel nos cortes largos). Trilha: ZUMBIDO de asa = laço curto de ambience-space-engine tocado
1,32× mais rápido (o tom gravado de ~150 Hz sobe para ~200 Hz, a batida de asa da mosca), com ganho rítmico, do começo
ao fim; por cima, a camada "curiosa" da manhã (L01–L15: ambience-wind afinado + agudos do ambience-space-drone — a
biblioteca não tem cordas gravadas); na L16 vira TENSA (drone inteiro + rumble-bass + pulso de heartbeat-single); a
partir da L20 esvazia até sobrar só o zumbido na L21, à metade e abafado; tudo volta junto no "Só" da L22 com o hit mais
alto (impact-trailer); na L24 volta ao estado do começo (zumbido + camada curiosa no nível do frame 0) até o último
quadro, para o loop não ter buraco. Ducking sob cada fala (rampa de 5 quadros). Fim: ~−18 LUFS e limitador (≤ −1 dBTP).
uso: python3 -I som_mosca.py <timeline.json> <pasta_sfx> <saida.wav> <copia.wav> <lista.txt>"""
import json, re, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
tl = json.load(open(sys.argv[1])); PASTA = sys.argv[2]; DUR = tl["dur"]; N = int(round(DUR * SR)); I = tl["trilha"]
t = np.arange(N) / SR
def carrega(nome, vel=1.0):
    af = ["-af", f"asetrate={int(SR * vel)},aresample={SR}"] if vel != 1.0 else []
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{PASTA}/{nome}.wav", "-ar", str(SR), "-f", "wav", "-"], capture_output=True, check=True) if vel != 1.0 else None
    if r is not None:
        r = subprocess.run(["ffmpeg", "-v", "error", "-f", "wav", "-i", "-", *af, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], input=r.stdout, capture_output=True, check=True)
    else:
        r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{PASTA}/{nome}.wav", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64); return x / (np.abs(x).max() + 1e-9)
def laco(x, n, xf=0.6):
    k = min(int(xf * SR), len(x) // 3); out = x.copy()
    while len(out) < n:
        a = np.linspace(0, 1, k)[:, None]; out = np.concatenate([out[:-k], out[-k:] * (1 - a) + x[:k] * a, x[k:]])
    return out[:n]
def rampa(a, b, r=5 / 30): return np.clip((t - a) / r, 0, 1) * np.clip((b - t) / r, 0, 1)
def sobe(a, r): return np.clip((t - a) / r, 0, 1)
def rms(x): return np.sqrt((x ** 2).mean() + 1e-12)
def passa(x, f, tipo): return signal.sosfilt(signal.butter(2, f, btype=tipo, fs=SR, output="sos"), x, axis=0)
def norm(x, k=6): return x / (rms(x) * k)
mix = np.zeros((N, 2)); usados = []
def poe(x, em, g, nota, nome, dur=None, ini=None):
    if ini: x = x[int(ini * SR):].copy(); f = min(int(0.008 * SR), len(x)); x[:f] *= np.linspace(0, 1, f)[:, None]
    if dur: n = int(dur * SR); x = x[:n].copy(); f = min(int(0.2 * SR), len(x) // 3); x[-f:] *= np.linspace(1, 0, f)[:, None]
    i = int(max(0, em) * SR); x = x[: max(0, N - i)]; mix[i:i + len(x)] += x * g; usados.append((em, nome, nota))

fala = np.zeros(N)
for l in tl["linhas"]: fala = np.maximum(fala, rampa(l["t0"] - 5 / 30, l["t1"] + 0.1 + 5 / 30))
duck = 1 - 0.6 * fala
TEN, ESV, SOZ, REV, LOOP = I["tensa"], I["esvazia"], I["so_zumbido"], I["revela"], I["loop"]
# ---------- (1) ambiência baixa o vídeo inteiro, no mesmo nível ----------
casa = norm(laco(carrega("ambience-wind-hum"), N, 1.0))
amb = casa * 0.3 * (duck * 0.4 + 0.6)[:, None]
usados += [(0, "ambience-wind-hum", "ambiência: o ronco da casa, bem por baixo, de 0 s até o último quadro, no mesmo nível")]
# ---------- (0a) zumbido de asa: laço curto da gravação, mais rápido, com ganho rítmico ----------
motor = carrega("ambience-space-engine", 1.32)
trecho = motor[int(0.6 * SR):int(2.1 * SR)]                                   # laço curto (1,5 s) da gravação
z = laco(trecho, N, 0.35)
z = np.tanh(passa(z, 120, "high") * 3.2)                                     # saturação: dá o "serrilhado" da asa (processamento da gravação)
z = norm(passa(passa(z, 180, "high"), 3200, "low"))
bat = 0.62 + 0.38 * np.clip(np.sin(2 * np.pi * (172 / DUR) * t) * 1.6, -1, 1) ** 2 * (0.7 + 0.3 * np.sin(2 * np.pi * (43 / DUR) * t + 0.6))   # ganho rítmico (envelope, não som)
treme = 1 + 0.12 * np.sin(2 * np.pi * (1320 / DUR) * t)
zn = np.ones(N)
zn = np.where((t >= SOZ) & (t < REV), 1 - 0.5 * sobe(SOZ, 0.3), zn)            # L21: só o zumbido, à METADE
zumb = z * (bat * treme * zn)[:, None]
ab = (t >= SOZ) & (t < REV)
zumb[ab] = (passa(z, 520, "low") * (bat * treme * zn)[:, None] * 1.15)[ab]     # e abafado
zumb *= (duck * 0.5 + 0.5)[:, None]
# ---------- (0b) camada curiosa (manhã) e camada tensa ----------
drone = norm(laco(carrega("ambience-space-drone"), N))
vento = laco(carrega("ambience-wind", 1.5), N)                               # gravação de vento afinada (tom ~415 Hz)
curioso = norm(passa(passa(vento, 250, "high"), 2400, "low")) * (0.75 + 0.25 * np.sin(2 * np.pi * (29 / DUR) * t))[:, None] + 0.6 * norm(passa(drone, 700, "high"))
grave = norm(laco(carrega("rumble-bass"), N, 1.0))
cor_ = carrega("heartbeat-single"); cor_ = passa(cor_, 240, "low"); cor_ /= np.abs(cor_).max() + 1e-9
pulso = np.zeros((N, 2))
for k in range(int(DUR / 0.9) + 1):
    i = int((TEN + 0.1 + k * 0.9) * SR)
    if i < N: x = cor_[: N - i]; pulso[i:i + len(x)] += x
tenso = drone * 0.55 + grave * 0.42 + pulso * 0.6 + 0.35 * norm(passa(laco(carrega("ambience-wind", 1.06), N), 300, "low"))
volta = sobe(LOOP, max(0.4, (DUR - LOOP) * 0.5))                              # na L24 a trilha volta ao estado do começo
esv = np.clip((t - ESV) / (SOZ - ESV), 0, 1)                                  # L20: vai esvaziando
g_cur = np.where(t < TEN, 1.0, 1 - sobe(TEN, 0.35))                            # manhã → some na virada
g_cur = np.where(t >= REV, 0.85 * (1 - volta) + 1.0 * volta, g_cur)            # L22: tudo volta junto; L24: nível do começo
g_ten = sobe(TEN, 0.3) * (1 - esv) ** 1.4
g_ten = np.where(t >= SOZ, 0.0, g_ten)
g_ten = np.where(t >= REV, 1.0 * (1 - volta), g_ten)
trilha = zumb * 0.5 + (curioso * (0.34 * g_cur)[:, None] + tenso * (0.8 * g_ten)[:, None]) * duck[:, None]
mix += trilha * 0.9 + amb
usados += [(0, "ambience-space-engine", f"trilha: ZUMBIDO de asa — laço curto (1,5 s) da gravação, tocado 1,32× mais rápido (~200 Hz), com ganho rítmico; de 0 s até o último quadro, mesmo nível; cai à metade e fica abafado de {SOZ:.2f} s a {REV:.2f} s (L21)"),
           (0, "ambience-wind", f"trilha: camada curiosa da manhã (gravação de vento afinada, no lugar das cordas), de 0 s a {TEN:.2f} s; volta em {REV:.2f} s e fica no nível do começo na L24"),
           (0, "ambience-space-drone", f"trilha: agudos do pad na camada curiosa (0 s a {TEN:.2f} s)"),
           (TEN, "ambience-space-drone", f"trilha: VIRA TENSA na L16 — pad inteiro em laço; esvazia de {ESV:.2f} s a {SOZ:.2f} s; volta cheio em {REV:.2f} s; sai na L24"),
           (TEN, "rumble-bass", "trilha tensa: grave em laço"), (TEN + 0.1, "heartbeat-single", "trilha tensa: pulso abafado a cada 0,9 s"),
           (TEN, "ambience-wind", "trilha tensa: a mesma gravação de vento, só os graves")]
# ---------- (2) efeitos e (3) transições ----------
cache = {}
for s in tl["sfx"]:
    x = cache.setdefault(s["som"], carrega(s["som"]))
    poe(x, s["t"], s["vol"] * 0.5, s["nota"], s["som"], s.get("dur"), s.get("ini"))
# o hit da revelação é o pico mais alto do vídeo
jan = (t >= REV) & (t < REV + 0.6); fora = np.abs(mix[~jan]).max(); dentro = np.abs(mix[jan]).max()
if fora > dentro * 0.62: mix[~jan] = np.tanh(mix[~jan] / (dentro * 0.62)) * dentro * 0.62   # joelho suave só nos picos fora da revelação
tmp = sys.argv[3] + ".tmp.wav"; wavfile.write(tmp, SR, (np.clip(mix / (np.abs(mix).max() + 1e-9) * 0.5, -1, 1) * 32767).astype(np.int16))
def lufs(arq):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", arq, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
g = 1.0
for _ in range(4):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={g:.5f},aresample=192000,alimiter=limit=0.80:attack=2:release=50:level=disabled,aresample={SR}", "-c:a", "pcm_s16le", sys.argv[3]], check=True)
    i0, _ = lufs(sys.argv[3]); g *= 10 ** ((-18.0 - i0) / 20)
subprocess.run(["rm", "-f", tmp]); subprocess.run(["cp", sys.argv[3], sys.argv[4]])
i1, tp = lufs(sys.argv[3])
def ts(x): return f"{int(x // 60)}:{x % 60:05.2f}"
with open(sys.argv[5], "w") as f:
    f.write(f"SFX e sons usados no stem do Short mosca (só arquivos gravados de estudio/sfx; nada sintetizado)\nstem: {DUR:.3f} s · {i1:.1f} LUFS integrado · pico real {tp:.1f} dBTP · só o zumbido (à metade, abafado) de {ts(SOZ)} a {ts(REV)}, hit da revelação em {ts(REV)}, zumbido e ambiência até o último quadro no nível do começo, sem silêncio\n\n")
    for em, nome, nota in sorted(usados): f.write(f"{nome} @ {ts(max(0, em))} — {nota}\n")
y = wavfile.read(sys.argv[3])[1].astype(np.float64) / 32768
def pk(a, b): return np.abs(y[int(a * SR):int(b * SR)]).max()
def rm(a, b): return 20 * np.log10(np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
jan = np.array([rm(a / 10, a / 10 + 0.4) for a in range(0, int(DUR * 10) - 4)])
print(f"stem {len(y) / SR:.3f} s · {i1:.1f} LUFS · pico real {tp:.1f} dBTP · pico na revelação {pk(REV, REV + 0.6):.3f} × resto {max(pk(0, REV), pk(REV + 0.6, DUR)):.3f} · {len(usados)} entradas · janela de 0,4 s mais baixa {jan.min():.1f} dB em {jan.argmin() / 10:.1f} s")
print(f"RMS: começo 0,3–1,3 s {rm(0.3, 1.3):.1f} dB · manhã 30–37 s {rm(30, 37):.1f} dB · tensa 39–45 s {rm(39, 45):.1f} dB · L21 {rm(SOZ + 0.4, REV - 0.05):.1f} dB · payoff {rm(REV, REV + 1.0):.1f} dB · fim (último 1 s) {rm(DUR - 1.0, DUR):.1f} dB · últimos 0,2 s {rm(DUR - 0.2, DUR):.1f} dB · primeiros 0,2 s {rm(0, 0.2):.1f} dB")
# camadas isoladas (sem SFX) para conferir o nível do zumbido no começo × no fim
def db(x, a, b): return 20 * np.log10(rms(x[int(a * SR):int(b * SR)]))
print(f"zumbido (camada): 0–1 s {db(zumb, 0, 1):.1f} dB · L21 {db(zumb, SOZ + 0.4, REV):.1f} dB · último 1 s {db(zumb, DUR - 1, DUR):.1f} dB")
