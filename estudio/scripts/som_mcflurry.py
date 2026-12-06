#!/usr/bin/env python3
"""Stem de TRILHA + AMBIÊNCIA + SFX do Short "mcflurry", montado SÓ com arquivos gravados de estudio/sfx (nenhum som
sintetizado: nada de oscilador nem buffer gerado; aqui só há ganho, corte, laço, fade, velocidade de reprodução, filtro e
limitador aplicados às gravações). Camadas: (1) ambiência baixa o vídeo inteiro (ambience-wind-hum bem baixo, no mesmo
nível do primeiro ao último quadro, e ambience-city quase inaudível); (2) um efeito por ação; (3) whoosh começando 2–3
quadros antes de cada corte. Sem som de sorvete nem de plástico (a biblioteca não tem).
Trilha alegre e curiosa, tom de "máquina fofa". Base do frame 0: pad leve (ambience-space-drone mais agudo e filtrado) +
pulso MÉDIO (heartbeat-single abafado, um por tempo) + notas curtas de marimba/vidro. A biblioteca não tem marimba
gravada: as notas são a gravação glass-hit abafada (madeira) e a shimmer-touch (vidro) em alturas de escala maior, com
corte curto. Cresce de camada em camada enquanto a máquina gira: L03 notas em todos os tempos; L04 vidro uma oitava
acima; L05 brilho do pad + ar; L06 toque de vidro solto. Na L07 fica "travada": a melodia para e a mesma nota repete em
dobro (lavar, lavar). Na L08 cai à metade e, do meio da L08 até a revelação, fica quase só a ambiência (respiro
pré-payoff); tudo volta junto na L09 com o hit mais alto (impact-trailer) na primeira palavra; na L11 volta ao estado
do começo até o último quadro, para o loop não ter buraco.
Ducking sob cada fala (rampa de 5 quadros). Fim: ~−18 LUFS e limitador (≤ −1 dBTP).
uso: python3 -I som_mcflurry.py <timeline.json> <pasta_sfx> <saida.wav> <copia.wav> <lista.txt>"""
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
C1, C2, C3, C4 = I["camadas"]; TRAV = I["travado"]; CAI, REV, LOOP, HIT = I["cai"], I["revela"], I["loop"], I["hit"]; QUASE = I["quase"]
# ---------- (1) ambiência baixa o vídeo inteiro, no mesmo nível ----------
apara = lambda x, a=0.8, b=1.8: x[int(a * SR):len(x) - int(b * SR)]            # tira o fade de entrada/saída da gravação (senão o laço abre um buraco)
vento_ = norm(passa(circular(apara(carrega("ambience-wind-hum"))), 1200, "low"))
cidade_ = norm(passa(passa(circular(apara(carrega("ambience-city"))), 1500, "low"), 120, "high"))
amb = (vento_ * 0.17 + cidade_ * 0.03) * (duck * 0.4 + 0.6)[:, None]
usados += [(0, "ambience-wind-hum", "ambiência: zumbido de ar bem baixo, de 0 s até o último quadro, no mesmo nível"), (0, "ambience-city", "ambiência: cidade ao longe, quase inaudível, de 0 s até o último quadro")]
# ---------- (0) trilha em camadas ----------
drone = circular(apara(carrega("ambience-space-drone", 1.5), 0.6, 1.2))
pad = norm(passa(passa(drone, 1500, "low"), 180, "high")) * (0.8 + 0.2 * np.sin(2 * np.pi * (16 / DUR) * t))[:, None]     # pad leve (respira devagar)
brilho = norm(passa(drone, 2600, "high"))
ar = norm(passa(passa(laco(carrega("ambience-wind", 1.5), N), 300, "high"), 2600, "low"))
NT = 80; TEMPO = DUR / NT                                                       # 80 tempos (~0,5 s): a grade fecha no loop
ESC = [1.0, 1.5, 1.26, 1.5, 1.68, 1.5, 1.26, 1.12]                             # frase em escala maior (alegre, curiosa)
mad = {v: passa(passa(carrega("glass-hit", v * 0.5), 1700, "low"), 140, "high") for v in set(ESC)}      # "marimba": o vidro gravado, mais grave e abafado
vid = {v: passa(carrega("shimmer-touch", v), 5200, "low") for v in set(ESC + [2.0, 2.52, 3.0, 3.36])}
for d in (mad, vid):
    for v in d: d[v] = d[v] / (np.abs(d[v]).max() + 1e-9)
def dedilha(banco, vels, cada, ganho, queda=0.16, fase=0, dobra=False, so=None):
    out = np.zeros((N + SR * 6, 2))
    for k in range(NT):
        if (k + fase) % cada: continue
        if so is not None and not (so[0] <= k * TEMPO < so[1]): continue
        x = banco[vels[k % len(vels)]]
        n = min(len(x), int(1.0 * SR)); y = x[:n].copy(); y *= np.exp(-np.arange(n) / (queda * SR))[:, None]   # corte curto
        for j, gj in ((0, 1.0), (0.5, 0.7)) if dobra else ((0, 1.0),):
            i = int((k + j) * TEMPO * SR); out[i:i + n] += y * ganho * gj * (0.85 + 0.15 * ((k * 7) % 5) / 4)
    out[:SR * 6] += out[N:N + SR * 6]                                           # o rabo das últimas notas emenda no começo (loop)
    return out[:N]
ralo = dedilha(mad, ESC, 2, 1.0) + dedilha(vid, ESC, 4, 0.5, 0.2)              # base: marimba a cada 2 tempos + vidro a cada 4
cheio = dedilha(mad, ESC, 1, 1.0, fase=0)                                      # L03: marimba em todos os tempos
alto = dedilha(vid, [2.0, 2.52, 3.0, 2.52], 2, 0.7, 0.2, 1)                    # L04: vidro uma oitava acima, no contratempo
def sinos(cada, fase):                                                          # L06: a gravação aguda, solta (sem corte)
    out = np.zeros((N + SR * 6, 2)); x = vid[3.0]
    for k in range(NT):
        if (k + fase) % cada: continue
        n = min(len(x), int(3.0 * SR)); i = int(k * TEMPO * SR); out[i:i + n] += x[:n] * np.exp(-np.arange(n) / (0.9 * SR))[:, None]
    out[:SR * 6] += out[N:N + SR * 6]; return out[:N]
sino = sinos(8, 0)
travada = dedilha(mad, [1.0, 1.0, 1.12, 1.0], 1, 1.0, 0.12, 0, True, (TRAV, CAI))   # L07: a mesma nota, em dobro (lavar, lavar)
cor_ = passa(carrega("heartbeat-single"), 170, "low"); cor_ /= np.abs(cor_).max() + 1e-9
pulso = np.zeros((N, 2)); batidas = [k * TEMPO for k in range(NT)]                  # pulso médio e constante: um por tempo
for k, b in enumerate(batidas):
    i = int(b * SR); x = cor_[: N - i]; pulso[i:i + len(x)] += x * (1.0 if k % 2 == 0 else 0.6)
volta = sobe(LOOP, max(0.5, (DUR - LOOP) * 0.55))                             # na L11 a trilha volta ao estado do começo
trav = rampa(TRAV, CAI, 0.25)
def camada(a, r=1.2): return sobe(a, r) * (1 - volta)
g1, g2, g3, g4 = camada(C1), camada(C2), camada(C3, 1.6), camada(C4)
livre = (1 - trav)[:, None]
musica = pad * 0.5 + pulso * 0.42 + ralo * 0.42 * livre + (cheio * 0.46 * g1[:, None] + alto * 0.44 * g2[:, None] + sino * 0.46 * g4[:, None]) * livre + (brilho * 0.5 + ar * 0.38) * g3[:, None] * (1 - 0.6 * trav)[:, None] + travada * 0.62
# L08: cai à metade; do meio da L08 até a revelação: quase só a ambiência; L09: tudo volta junto
gm = np.ones(N)
gm = np.where(t >= CAI, 1.0 - 0.5 * sobe(CAI, 0.3), gm)
gm = np.where(t >= QUASE, 0.5 - 0.41 * sobe(QUASE, 0.6), gm)
gm = np.where(t >= REV, 1.0, gm)
gm = np.where((t >= REV - 0.3) & (t < REV), gm * np.clip((REV - 0.02 - t) / 0.28, 0, 1), gm)   # respiro de 0,3 s antes da revelação
trilha = musica * (gm * duck)[:, None]
# o fim emenda no começo no MESMO nível: iguala o último segundo ao primeiro (ganho em rampa a partir da L11)
k_fim = min(2.5, rms(trilha[:SR]) / rms(trilha[-SR:])); trilha *= (1 + (k_fim - 1) * sobe(LOOP, 0.5))[:, None]
mix += trilha * 0.95 + amb
usados += [(0, "ambience-space-drone", f"trilha: pad leve (gravação mais aguda e filtrada, em laço), de 0 s até o último quadro; cai à metade em {CAI:.2f} s (L08), quase some de {QUASE:.2f} s a {REV:.2f} s (respiro pré-payoff), volta cheio em {REV:.2f} s (L09)"),
           (0, "heartbeat-single", f"trilha: pulso médio e abafado, base rítmica; {len(batidas)} batidas, uma a cada {TEMPO:.2f} s, do frame 0 ao fim"),
           (0, "glass-hit", "trilha: notas curtas de 'marimba' desde o frame 0 (a gravação de vidro mais grave e abafada, em escala maior, com corte curto; a biblioteca não tem marimba gravada)"),
           (0, "shimmer-touch", "trilha: notas curtas de vidro, ralas, desde o frame 0"),
           (C1, "glass-hit", f"trilha, camada 1 (L03): marimba em todos os tempos ({TEMPO:.2f} s)"), (C2, "shimmer-touch", "trilha, camada 2 (L04): vidro uma oitava acima, no contratempo"),
           (C3, "ambience-space-drone", "trilha, camada 3 (L05): brilho do pad"), (C3, "ambience-wind", "trilha, camada 3 (L05): ar (gravação de vento afinada)"),
           (C4, "shimmer-touch", f"trilha, camada 4 (L06): toque de vidro solto a cada {8 * TEMPO:.2f} s"),
           (TRAV, "glass-hit", f"trilha (L07): tom 'travado' de {TRAV:.2f} s a {CAI:.2f} s — a melodia para e a mesma nota repete em dobro (lavar, lavar)"),
           (LOOP, "ambience-space-drone", "trilha: na L11 volta ao estado do começo (pad + pulso + notas ralas no nível do frame 0) até o último quadro")]
# ---------- (2) efeitos e (3) transições ----------
cache = {}
for s in tl["sfx"]:
    x = cache.setdefault(s["som"], carrega(s["som"]))
    poe(x, s["t"], s["vol"] * 0.5, s["nota"], s["som"], s.get("dur"), s.get("ini"))
# o hit da revelação é o pico mais alto do vídeo
jan = (t >= HIT) & (t < HIT + 0.6); fora = np.abs(mix[~jan]).max(); dentro = np.abs(mix[jan]).max()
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
    f.write(f"SFX e sons usados no stem do Short mcflurry (só arquivos gravados de estudio/sfx; nada sintetizado)\nstem: {DUR:.3f} s · {i1:.1f} LUFS integrado · pico real {tp:.1f} dBTP · a trilha cresce por camadas de {ts(C1)} (L03) a {ts(C4)} (L06), fica travada de {ts(TRAV)} a {ts(CAI)} (L07), cai à metade em {ts(CAI)} (L08), quase só ambiência de {ts(QUASE)} a {ts(REV)}, volta cheia em {ts(REV)} (L09) com o hit mais alto (impact-trailer), trilha e ambiência no nível do começo na L11 (loop)\n\n")
    for em, nome, nota in sorted(usados): f.write(f"{nome} @ {ts(max(0, em))} — {nota}\n")
y = wavfile.read(sys.argv[3])[1].astype(np.float64) / 32768
def pk(a, b): return np.abs(y[int(a * SR):int(b * SR)]).max()
def rm(a, b): return 20 * np.log10(np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
jan = np.array([rm(a / 10, a / 10 + 0.4) for a in range(0, int(DUR * 10) - 4)])
print(f"stem {len(y) / SR:.3f} s · {i1:.1f} LUFS · pico real {tp:.1f} dBTP · pico no hit {pk(HIT, HIT + 0.6):.3f} × resto {max(pk(0, HIT), pk(HIT + 0.6, DUR)):.3f} · {len(usados)} entradas · janela de 0,4 s mais baixa {jan.min():.1f} dB em {jan.argmin() / 10:.1f} s")
def db(x, a, b): return 20 * np.log10(rms(x[int(a * SR):int(b * SR)]))
P = tl["planos"]
print("trilha (camada, sem SFX): 0–1 s " + f"{db(trilha, 0, 1):.1f} dB · " + " · ".join(f"L{n:02d} {db(trilha, P[f'p{n:02d}'] + 0.3, (P[f'p{n + 1:02d}'] if n < 11 else DUR)):.1f}" for n in range(2, 12)) + f" dB · último 1 s {db(trilha, DUR - 1, DUR):.1f} dB")
print(f"mix: primeiros 0,2 s {rm(0, 0.2):.1f} dB · últimos 0,2 s {rm(DUR - 0.2, DUR):.1f} dB · pré-payoff {rm(QUASE + 0.6, REV - 0.3):.1f} dB · payoff {rm(REV, REV + 1.0):.1f} dB")
