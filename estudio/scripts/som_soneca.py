#!/usr/bin/env python3
"""Stem de TRILHA + AMBIÊNCIA + SFX do Short "soneca", montado SÓ com arquivos gravados de estudio/sfx (nenhum som
sintetizado: nada de oscilador nem buffer gerado; aqui só há ganho, corte, laço, fade, velocidade de reprodução, filtro e
limitador aplicados às gravações). Camadas: (1) ambiência baixa o vídeo inteiro (ambience-wind-hum bem baixo, no mesmo
nível do primeiro ao último quadro) e, da L04 à L10, por baixo e ainda mais baixo, ambience-space-drone (sai na L11);
(2) um efeito por ação; (3) whoosh começando 2–3 quadros antes de cada corte.
Trilha curiosa e calma, de documentário sobre o cérebro. Base do frame 0: pad suave (ambience-space-drone filtrado) +
pulso LENTO (heartbeat-single abafado, um a cada 2 tempos) + pizzicato curto + caixinha de música discreta. A biblioteca
não tem pizzicato nem glockenspiel gravados: o pizzicato é a gravação glass-hit mais grave e abafada, com corte bem
curto, e a caixinha de música é a shimmer-touch em alturas de escala.
A trilha DESCE junto com a escada: o passa-baixa fecha um pouco a cada degrau (L02–L05) e, no sono profundo (L04–L09),
entra um pad grave por baixo (a mesma gravação, uma oitava abaixo) — mais escuro, sem terror. Da L06 à L10 cresce camada
por camada (e o filtro reabre um degrau por camada). Na L11 a música dá um solavanco e cai à metade; na L12 fica quase
só a ambiência (respiro pré-payoff); tudo volta junto no início da L13 com o hit mais alto (impact-trailer), cheia e
clara, forte até a L15; na L16 volta ao estado do começo até o último quadro, para o loop não ter buraco.
Ducking sob cada fala (rampa de 5 quadros). Fim: ~−18 LUFS e limitador (≤ −1 dBTP).
uso: python3 -I som_soneca.py <timeline.json> <pasta_sfx> <saida.wav> <copia.wav> <lista.txt>"""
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
C1, C2, C3, C4, C5 = I["camadas"]; SOLAV = I["solavanco"]; CAI, REV, LOOP, HIT = I["cai"], I["revela"], I["loop"], I["hit"]; QUASE = I["quase"]; DESCE = I["desce"]; FUNDO = I["fundo"]; DRONE = I["drone"]; VIVA = REV
# ---------- (1) ambiência baixa o vídeo inteiro, no mesmo nível ----------
apara = lambda x, a=0.8, b=1.8: x[int(a * SR):len(x) - int(b * SR)]            # tira o fade de entrada/saída da gravação (senão o laço abre um buraco)
vento_ = norm(passa(circular(apara(carrega("ambience-wind-hum"))), 1200, "low"))
amb = vento_ * 0.15 * (duck * 0.4 + 0.6)[:, None]
fundo_ = norm(passa(circular(apara(carrega("ambience-space-drone"), 0.6, 1.2)), 420, "low"))
amb = amb + fundo_ * 0.085 * (rampa(DRONE[0], DRONE[1], 1.0) * (duck * 0.4 + 0.6))[:, None]
usados += [(0, "ambience-wind-hum", "ambiência: zumbido de ar bem baixo, de 0 s até o último quadro, no mesmo nível"),
           (DRONE[0], "ambience-space-drone", f"ambiência do sono profundo: por baixo e ainda mais baixo, de {DRONE[0]:.2f} s (L04) a {DRONE[1]:.2f} s (sai na L11)")]
# ---------- (0) trilha em camadas ----------
drone = circular(apara(carrega("ambience-space-drone", 1.26), 0.6, 1.2))
pad = norm(passa(passa(drone, 1200, "low"), 150, "high")) * (0.8 + 0.2 * np.sin(2 * np.pi * (16 / DUR) * t))[:, None]     # pad leve (respira devagar)
brilho = norm(passa(drone, 2600, "high"))
ar = norm(passa(passa(laco(carrega("ambience-wind", 1.5), N), 300, "high"), 2600, "low"))
NT = 88; TEMPO = DUR / NT                                                       # 88 tempos (~0,65 s, calmo): a grade fecha no loop
ESC = [1.0, 1.26, 1.5, 1.26, 1.12, 1.5, 1.68, 1.5]                             # frase em escala maior (curiosa, leve)
mad = {v: passa(passa(carrega("glass-hit", v * 0.42), 1500, "low"), 120, "high") for v in set(ESC)}      # "pizzicato": o vidro gravado, mais grave e abafado, corte bem curto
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
ralo = dedilha(mad, ESC, 2, 1.0, 0.1)                                         # base: pizzicato a cada 2 tempos
def sinos(cada, fase, v=3.0, cauda=0.9):                                        # sino: a gravação aguda, solta (sem corte)
    out = np.zeros((N + SR * 6, 2)); x = vid[v]
    for k in range(NT):
        if (k + fase) % cada: continue
        n = min(len(x), int(3.0 * SR)); i = int(k * TEMPO * SR); out[i:i + n] += x[:n] * np.exp(-np.arange(n) / (cauda * SR))[:, None]
    out[:SR * 6] += out[N:N + SR * 6]; return out[:N]
sino0 = dedilha(vid, [3.0, 2.52, 2.0, 2.52, 3.36, 3.0, 2.52, 2.0], 4, 1.0, 0.5, 2)     # base: caixinha de música discreta (uma nota a cada 4 tempos)
cheio = dedilha(mad, ESC, 2, 1.0, 0.1, fase=1)                                  # L05: pizzicato também nos tempos que faltavam
alto = dedilha(vid, [2.0, 2.52, 3.0, 2.52], 2, 0.7, 0.2, 1)                    # L06: vidro uma oitava acima, no contratempo
sino = sinos(4, 2)                                                              # L08: sino solto
dobro = dedilha(mad, [1.5, 1.68, 1.5, 1.26], 1, 0.8, 0.07, 0, True)            # L09: pizzicato dobrado (colcheias)
cor_ = passa(carrega("heartbeat-single"), 170, "low"); cor_ /= np.abs(cor_).max() + 1e-9
tiq_ = passa(carrega("camera-click"), 2500, "high"); tiq_ /= np.abs(tiq_).max() + 1e-9
pulso = np.zeros((N, 2)); vivo = np.zeros((N, 2)); batidas = [k * TEMPO for k in range(0, NT, 2)]   # pulso LENTO: um a cada 2 tempos
for b in batidas:
    i = int(b * SR); x = cor_[: N - i]; pulso[i:i + len(x)] += x
for k in range(NT):                                                             # camada viva (L10–L13): batida nos tempos ímpares + tique no contratempo
    if k % 2:
        i = int(k * TEMPO * SR); x = cor_[: N - i]; vivo[i:i + len(x)] += x * 0.8
    i = int((k + 0.5) * TEMPO * SR); n = min(int(0.06 * SR), max(0, N - i)); vivo[i:i + n] += tiq_[:n] * 0.16
volta = sobe(LOOP, max(0.5, (DUR - LOOP) * 0.55))                             # na L17 a trilha volta ao estado do começo
def camada(a, r=1.2): return sobe(a, r) * (1 - volta)
g1, g2, g3, g4, g5 = camada(C1), camada(C2), camada(C3, 1.6), camada(C4), camada(C5)
gv = (sobe(REV, 0.05) * (1 - volta))[:, None]
grave = norm(passa(circular(apara(carrega("ambience-space-drone", 0.63), 0.6, 1.2)), 240, "low"))           # o pad uma oitava abaixo: o fundo da escada
# depois da revelação todas as camadas tocam juntas (cheia e clara) até a L16
g1, g2, g3, g4, g5 = [np.maximum(g, sobe(REV, 0.05) * (1 - volta)) for g in (g1, g2, g3, g4, g5)]
musica = pad * 0.5 + pulso * 0.44 + ralo * 0.44 + sino0 * 0.34 + cheio * 0.44 * g1[:, None] + alto * 0.42 * g2[:, None] + (brilho * 0.46 + ar * 0.34) * g3[:, None] + sino * 0.42 * g4[:, None] + dobro * 0.4 * g5[:, None] + vivo * 0.46 * gv
# L14: solavanco (corte seco curto no carimbo) e cai à metade; L15: quase só a ambiência; L16: tudo volta junto
gm = np.ones(N)
gm = np.where(t >= SOLAV, 0.5, gm)
gm = np.where((t >= SOLAV) & (t < SOLAV + 0.2), 0.5 * np.clip((t - SOLAV - 0.11) / 0.09, 0, 1), gm)   # o solavanco: a música some 0,11 s e volta pela metade
gm = np.where(t >= QUASE, 0.5 - 0.42 * sobe(QUASE, 0.6), gm)
gm = np.where(t >= REV, 1.3 - 0.3 * sobe(LOOP, 0.5), gm)                         # forte da L13 à L15; na L16 volta ao nível do começo
gm = np.where((t >= REV - 0.3) & (t < REV), gm * np.clip((REV - 0.02 - t) / 0.28, 0, 1), gm)   # respiro de 0,3 s antes da revelação
# a trilha DESCE com a escada: o passa-baixa fecha um estágio a cada degrau (L02–L05), reabre um estágio a cada camada
# (L06–L10) e abre de vez na revelação (L13)
CORTES_PB = [None, 3600, 2500, 1750, 1250, 900, 650]
estagio = sum(sobe(d, 0.35) for d in DESCE) - sum(sobe(c, 0.8) for c in (C1, C2, C3, C4, C5)); estagio = np.clip(estagio, 0, 6) * (1 - sobe(REV - 0.03, 0.06))
filtrada = np.zeros((N, 2))
for k, fc in enumerate(CORTES_PB):
    w = np.clip(1 - np.abs(estagio - k), 0, 1)
    if w.max() > 0: filtrada += (musica if fc is None else passa(musica, fc, "low") * (1 + 0.06 * k)) * w[:, None]
musica = filtrada + grave * 0.5 * (rampa(FUNDO[0], FUNDO[1], 1.2) * (1 - sobe(SOLAV, 0.1)))[:, None]
trilha = musica * (gm * duck)[:, None]
# o fim emenda no começo no MESMO nível: iguala o último segundo ao primeiro (ganho em rampa a partir da L17)
k_fim = min(2.5, rms(trilha[:SR]) / rms(trilha[-SR:])); trilha *= (1 + (k_fim - 1) * sobe(LOOP, 0.5))[:, None]
mix += trilha * 0.95 + amb
usados += [(0, "ambience-space-drone", f"trilha: pad suave (gravação filtrada, em laço), de 0 s até o último quadro; o passa-baixa fecha a cada degrau em {', '.join(f'{d:.2f}' for d in DESCE)} s (L02–L05); solavanco em {SOLAV:.2f} s (L11) e cai à metade; quase some de {QUASE:.2f} s a {REV:.2f} s (L12, respiro pré-payoff); volta cheio e claro em {REV:.2f} s (L13)"),
           (0, "heartbeat-single", f"trilha: pulso lento e abafado, base rítmica; {len(batidas)} batidas, uma a cada {2 * TEMPO:.2f} s, do frame 0 ao fim"),
           (0, "glass-hit", "trilha: pizzicato curto desde o frame 0 (a gravação de vidro mais grave e abafada, em escala maior, com corte bem curto; a biblioteca não tem pizzicato gravado)"),
           (0, "shimmer-touch", f"trilha: caixinha de música discreta desde o frame 0 (uma nota a cada {4 * TEMPO:.2f} s; a biblioteca não tem glockenspiel gravado)"),
           (FUNDO[0], "ambience-space-drone", f"trilha do sono profundo: o pad uma oitava abaixo, de {FUNDO[0]:.2f} s (L04) a {FUNDO[1]:.2f} s (L09) — mais escuro e grave, sem terror"),
           (C1, "glass-hit", f"trilha, camada 1 (L06): pizzicato em todos os tempos ({TEMPO:.2f} s)"), (C2, "shimmer-touch", "trilha, camada 2 (L07): vidro uma oitava acima, no contratempo"),
           (C3, "ambience-space-drone", "trilha, camada 3 (L08): brilho do pad"), (C3, "ambience-wind", "trilha, camada 3 (L08): ar (gravação de vento afinada)"),
           (C4, "shimmer-touch", f"trilha, camada 4 (L09): sino solto a cada {4 * TEMPO:.2f} s"), (C5, "glass-hit", "trilha, camada 5 (L10): pizzicato dobrado (colcheias)"),
           (REV, "heartbeat-single", f"trilha (L13–L15): camada de pulso mais vivo de {REV:.2f} s a {LOOP:.2f} s — batida em todos os tempos"), (REV, "camera-click", "trilha (L13–L15): tique bem baixo e filtrado no contratempo da camada viva"),
           (LOOP, "ambience-space-drone", "trilha: na L16 volta ao estado do começo (pad + pulso lento + pizzicato ralo + caixinha no nível do frame 0) até o último quadro")]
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
    f.write(f"SFX e sons usados no stem do Short soneca (só arquivos gravados de estudio/sfx; nada sintetizado)\nstem: {DUR:.3f} s · {i1:.1f} LUFS integrado · pico real {tp:.1f} dBTP · a trilha desce com a escada (passa-baixa fechando de {ts(DESCE[0])} a {ts(DESCE[-1])}, L02–L05), fica mais escura e grave de {ts(FUNDO[0])} a {ts(FUNDO[1])} (L04–L09), cresce por camadas de {ts(C1)} (L06) a {ts(C5)} (L10), dá o solavanco em {ts(SOLAV)} e cai à metade (L11), quase só ambiência de {ts(QUASE)} a {ts(REV)} (L12), volta cheia e clara em {ts(REV)} (L13) com o hit mais alto (impact-trailer), forte até a L15, trilha e ambiência no nível do começo na L16 (loop)\n\n")
    for em, nome, nota in sorted(usados): f.write(f"{nome} @ {ts(max(0, em))} — {nota}\n")
y = wavfile.read(sys.argv[3])[1].astype(np.float64) / 32768
def pk(a, b): return np.abs(y[int(a * SR):int(b * SR)]).max()
def rm(a, b): return 20 * np.log10(np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
jan = np.array([rm(a / 10, a / 10 + 0.4) for a in range(0, int(DUR * 10) - 4)])
print(f"stem {len(y) / SR:.3f} s · {i1:.1f} LUFS · pico real {tp:.1f} dBTP · pico no hit {pk(HIT, HIT + 0.6):.3f} × resto {max(pk(0, HIT), pk(HIT + 0.6, DUR)):.3f} · {len(usados)} entradas · janela de 0,4 s mais baixa {jan.min():.1f} dB em {jan.argmin() / 10:.1f} s")
def db(x, a, b): return 20 * np.log10(rms(x[int(a * SR):int(b * SR)]))
P = tl["planos"]
print("trilha (camada, sem SFX): 0–1 s " + f"{db(trilha, 0, 1):.1f} dB · " + " · ".join(f"L{n:02d} {db(trilha, P[f'p{n:02d}'] + 0.3, (P[f'p{n + 1:02d}'] if n < 16 else DUR)):.1f}" for n in range(2, 17)) + f" dB · último 1 s {db(trilha, DUR - 1, DUR):.1f} dB")
print(f"mix: primeiros 0,2 s {rm(0, 0.2):.1f} dB · últimos 0,2 s {rm(DUR - 0.2, DUR):.1f} dB · pré-payoff {rm(QUASE + 0.6, REV - 0.3):.1f} dB · payoff {rm(REV, REV + 1.0):.1f} dB")
