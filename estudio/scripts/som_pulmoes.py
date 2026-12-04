#!/usr/bin/env python3
"""Stem de TRILHA + AMBIÊNCIA + SFX do Short "pulmoes", montado SÓ com arquivos gravados de estudio/sfx (nenhum som
sintetizado: nada de oscilador nem buffer gerado; aqui só há ganho, corte, laço, fade, velocidade de reprodução, filtro e
limitador aplicados às gravações). Camadas: (1) ambiência baixa o vídeo inteiro (ambience-wind-hum, mesmo nível do
primeiro ao último quadro); (2) um efeito por ação; (3) whoosh começando 3 quadros antes de cada corte.
Trilha tensa e crescente (relógio correndo dentro do corpo). Base do frame 0: pad grave suave (ambience-space-drone
filtrado) + pulso de coração abafado (heartbeat-single) cujo intervalo ENCURTA conforme o medidor de CO2 sobe + tic-tac
baixo (camera-click abafado) a cada segundo do cronômetro. A biblioteca não tem cordas gravadas: as "cordas leves" são a
gravação shimmer-touch tocada mais devagar em 4 alturas. Cresce de camada em camada: L04 notas ralas; L07 notas em todos
os tempos; L10 uma oitava acima; L12 brilho do pad + ar; L14 grave tenso + nota desafinada (até a L15). Na L16 a trilha
cai à metade; na L17 fica quase só a ambiência; tudo volta junto na L18 com o hit mais alto (impact-trailer); na L20
volta ao estado do começo até o último quadro, para o loop não ter buraco.
Ducking sob cada fala (rampa de 5 quadros). Fim: ~−18 LUFS e limitador (≤ −1 dBTP).
uso: python3 -I som_pulmoes.py <timeline.json> <pasta_sfx> <saida.wav> <copia.wav> <lista.txt>"""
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
def circular(x, k=2.0):
    """laço que fecha no tamanho do vídeo: os últimos `k` s cruzam para o trecho que vem ANTES do começo (o fim emenda no início)"""
    n = int(k * SR); buf = laco(x, N + n); y = buf[n:].copy(); a = np.linspace(0, 1, n)[:, None]; y[-n:] = y[-n:] * (1 - a) + buf[:n] * a; return y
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
duck = 1 - 0.55 * fala
C1, C2, C3, C4, TENSA = I["camadas"]; CAI, REV, LOOP = I["cai"], I["revela"], I["loop"]; L17 = I["quase"]; ABRE = I["abre"]; CO2 = np.array(I["co2"])
def co2em(x): return np.interp(x, CO2[:, 0], CO2[:, 1])
# ---------- (1) ambiência baixa o vídeo inteiro, no mesmo nível ----------
apara = lambda x, a=0.8, b=1.8: x[int(a * SR):len(x) - int(b * SR)]            # tira o fade de entrada/saída da gravação (senão o laço abre um buraco)
quarto = norm(circular(apara(carrega("ambience-wind-hum"))))
amb = quarto * 0.22 * (duck * 0.4 + 0.6)[:, None]
usados += [(0, "ambience-wind-hum", "ambiência: ar parado de macro-câmera, bem por baixo, de 0 s até o último quadro, no mesmo nível")]
# ---------- (0) trilha em camadas ----------
drone = circular(apara(carrega("ambience-space-drone")))
pad = norm(passa(passa(drone, 700, "low"), 70, "high")) * (0.8 + 0.2 * np.sin(2 * np.pi * (19 / DUR) * t))[:, None]      # pad suave (respira devagar)
brilho = norm(passa(drone, 2600, "high"))
ar = norm(passa(passa(laco(carrega("ambience-wind", 1.5), N), 300, "high"), 2600, "low"))
# dedilhado: a gravação shimmer-touch tocada mais devagar em 4 alturas (uma "corda" por nota), numa grade que fecha no loop
NT = 57; TEMPO = 1.0                                                            # um tempo por segundo do cronômetro
VELS = [0.5, 0.6, 0.75, 0.67]
notas = {v: passa(carrega("shimmer-touch", v), 3000, "low") for v in set(VELS + [1.0, 1.2])}
def dedilha(vels, cada, ganho, oitava=False):
    out = np.zeros((N + SR * 6, 2))
    for k in range(NT):
        if k % cada: continue
        v = vels[k % 4]; x = notas[v] if not oitava else notas[1.0 if k % 8 < 4 else 1.2]
        n = min(len(x), int(3.4 * SR)); y = x[:n].copy(); y *= np.exp(-np.arange(n) / (1.3 * SR))[:, None]
        i = int(k * TEMPO * SR); out[i:i + n] += y * ganho * (0.85 + 0.15 * ((k * 7) % 5) / 4)
    out[:SR * 6] += out[N:N + SR * 6]                                           # o rabo das últimas notas emenda no começo (loop)
    return out[:N]
ralo = dedilha(VELS, 2, 1.0); cheio = dedilha(VELS, 1, 1.0); alto = dedilha(VELS, 4, 0.7, True)
cor_ = passa(carrega("heartbeat-single"), 150, "low"); cor_ /= np.abs(cor_).max() + 1e-9
pulso = np.zeros((N, 2)); batidas = []; x0 = 0.0
while x0 < DUR - 0.25:                                                          # o intervalo do pulso encurta conforme o CO2 sobe (1,00 s → 0,42 s)
    batidas.append(x0); x0 += float(np.interp(co2em(x0), [0.08, 1.13], [1.0, 0.42]))
for b in batidas:
    i = int(b * SR); x = cor_[: N - i]; pulso[i:i + len(x)] += x * (0.75 + 0.5 * co2em(b))
tic_ = passa(passa(carrega("camera-click"), 2600, "low"), 500, "high"); tic_ /= np.abs(tic_).max() + 1e-9
tic = np.zeros((N, 2))
for k in range(1, int(ABRE) + 1):                                               # tic-tac: um por segundo do cronômetro, até a comporta abrir
    i = int(k * SR); x = tic_[: int(0.09 * SR)] * (1.0 if k % 2 else 0.7); tic[i:i + len(x)] += x
volta = sobe(LOOP, max(0.5, (DUR - LOOP) * 0.55))                             # na L20 a trilha volta ao estado do começo
def camada(a, r=1.2):                                                           # entra em `a`, sai na volta ao começo
    return sobe(a, r) * (1 - volta)
g1, g2, g3, g4, gt = camada(C1), camada(C2), camada(C3), camada(C4, 1.6), camada(TENSA, 0.5)
motor = norm(passa(laco(apara(carrega("ambience-space-engine"), 0.5, 1.0), N), 240, "low"))
grave = np.zeros((N + SR * 6, 2)); ng = passa(carrega("shimmer-touch", 0.42), 1800, "low")
for k in range(0, NT, 4):
    i = int((k + 0.5) * TEMPO * SR); n = min(len(ng), int(3.8 * SR)); grave[i:i + n] += ng[:n] * np.exp(-np.arange(n) / (1.6 * SR))[:, None]
grave = grave[:N]
musica = pad * 0.55 + pulso * 0.5 + tic * 0.16 + ralo * 0.6 * g1[:, None] + cheio * 0.55 * g2[:, None] + alto * 0.55 * g3[:, None] + (brilho * 0.5 + ar * 0.4) * g4[:, None] + (motor * 0.5 + grave * 0.5) * gt[:, None]
# L19: cai à metade; antes da revelação: quase só a ambiência; L20: tudo volta junto
gm = np.ones(N)
gm = np.where(t >= CAI, 1 - 0.5 * sobe(CAI, 0.3), gm)
gm = np.where(t >= L17, 0.5 - 0.38 * sobe(L17, 0.6), gm)
gm = np.where(t >= REV, 1.0, gm)
gm = np.where((t >= REV - 0.3) & (t < REV), gm * np.clip((REV - 0.02 - t) / 0.28, 0, 1), gm)   # respiro de 0,3 s antes do hit
trilha = musica * (gm * duck)[:, None]
# o fim emenda no começo no MESMO nível: iguala o último segundo ao primeiro (ganho em rampa a partir da L20)
k_fim = min(2.5, rms(trilha[:SR]) / rms(trilha[-SR:])); trilha *= (1 + (k_fim - 1) * sobe(LOOP, 0.5))[:, None]
mix += trilha * 0.95 + amb
usados += [(0, "ambience-space-drone", f"trilha: pad grave suave (gravação filtrada, em laço), de 0 s até o último quadro; cai à metade em {CAI:.2f} s (L16), quase some de {L17:.2f} s a {REV:.2f} s (L17), volta cheio em {REV:.2f} s (L18)"),
           (0, "heartbeat-single", f"trilha: pulso de coração abafado, base rítmica; {len(batidas)} batidas, intervalo de 1,00 s no começo até {min(np.diff(batidas)):.2f} s com o CO2 no máximo (acelera junto com o medidor)"),
           (1, "camera-click", f"trilha: tic-tac baixo (gravação abafada), um por segundo do cronômetro, de 1 s até {int(ABRE)} s"),
           (C1, "shimmer-touch", "trilha, camada 1 (L04): notas ralas (a gravação tocada mais devagar em 4 alturas, no lugar das cordas leves, que a biblioteca não tem)"),
           (C2, "shimmer-touch", "trilha, camada 2 (L07): notas em todos os tempos (1 s)"), (C3, "shimmer-touch", "trilha, camada 3 (L10): notas uma oitava acima"),
           (C4, "ambience-space-drone", "trilha, camada 4 (L12): brilho do pad"), (C4, "ambience-wind", "trilha, camada 4 (L12): ar (gravação de vento afinada)"),
           (TENSA, "ambience-space-engine", "trilha, camada 5 (L14–L15): grave contínuo (gravação abafada)"), (TENSA, "shimmer-touch", "trilha, camada 5 (L14–L15): nota grave desafinada a cada 4 s (a gravação bem mais devagar)"),
           (LOOP, "ambience-space-drone", "trilha: na L20 volta ao estado do começo (pad + pulso no nível do frame 0) até o último quadro")]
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
    f.write(f"SFX e sons usados no stem do Short pulmoes (só arquivos gravados de estudio/sfx; nada sintetizado)\nstem: {DUR:.3f} s · {i1:.1f} LUFS integrado · pico real {tp:.1f} dBTP · trilha à metade em {ts(CAI)} (L16), quase só ambiência de {ts(L17)} a {ts(REV)} (L17), hit da revelação em {ts(REV)} (L18), trilha e ambiência até o último quadro no nível do começo, sem silêncio\n\n")
    for em, nome, nota in sorted(usados): f.write(f"{nome} @ {ts(max(0, em))} — {nota}\n")
y = wavfile.read(sys.argv[3])[1].astype(np.float64) / 32768
def pk(a, b): return np.abs(y[int(a * SR):int(b * SR)]).max()
def rm(a, b): return 20 * np.log10(np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
jan = np.array([rm(a / 10, a / 10 + 0.4) for a in range(0, int(DUR * 10) - 4)])
print(f"stem {len(y) / SR:.3f} s · {i1:.1f} LUFS · pico real {tp:.1f} dBTP · pico na revelação {pk(REV, REV + 0.6):.3f} × resto {max(pk(0, REV), pk(REV + 0.6, DUR)):.3f} · {len(usados)} entradas · janela de 0,4 s mais baixa {jan.min():.1f} dB em {jan.argmin() / 10:.1f} s")
def db(x, a, b): return 20 * np.log10(rms(x[int(a * SR):int(b * SR)]))
print(f"trilha (camada, sem SFX): 0–1 s {db(trilha, 0, 1):.1f} dB · L03 {db(trilha, 8, 10):.1f} dB · L06 {db(trilha, 16.5, 20):.1f} dB · L09 {db(trilha, 25.7, 27.7):.1f} dB · L11 {db(trilha, 31.2, 33.4):.1f} dB · L13 {db(trilha, 37.3, 39.3):.1f} dB · L15 {db(trilha, 43, 46):.1f} dB · L16 {db(trilha, CAI + 0.35, L17):.1f} dB · L17 {db(trilha, L17 + 0.6, REV - 0.3):.1f} dB · L18 {db(trilha, REV + 0.3, REV + 2):.1f} dB · último 1 s {db(trilha, DUR - 1, DUR):.1f} dB")
print(f"mix: primeiros 0,2 s {rm(0, 0.2):.1f} dB · últimos 0,2 s {rm(DUR - 0.2, DUR):.1f} dB · pré-payoff {rm(L17 + 0.6, REV - 0.3):.1f} dB · payoff {rm(REV, REV + 1.0):.1f} dB")
