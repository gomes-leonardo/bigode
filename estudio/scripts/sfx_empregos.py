# Trilha do Short "e se a IA substituísse todos os empregos": um fundo eletrônico calmo (sem música, sem alarme) que
# começa e termina igual, para o loop, e deixa a primeira frase limpa; um "plim" quando metade dos empregos expostos
# ganha a ajuda da IA; os bipes das pessoas virando robôs; as moedas girando entre empresa e gente, que param quando o
# salário e as compras somem; as caixas se empilhando sem comprador; as moedas voltando com a renda básica; um sino
# para a Finlândia; um acorde que relaxa; os robôs pingando moedas no cofre; e as pessoas de volta. Tudo sintetizado.
#
# uso: python scripts/sfx_empregos.py <narracao.wav> <falas.json> <falas_audio.json> <saida.wav> <dados.json>
import json, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR, FPS = 48000, 30
ENTRADA, SAIDA = 0.25, 1.3
narr_wav, falas_json, audio_json, saida, dados_json = sys.argv[1:6]
textos = json.load(open(falas_json, encoding="utf-8"))
F = json.load(open(audio_json))
def T(i, k=0.0): return F[i]["ini"] + (F[i]["fim"] - F[i]["ini"]) * k
def C(i): return (F[i]["fim"] + F[i + 1]["ini"]) / 2 if i + 1 < len(F) else F[-1]["fim"] + SAIDA
def P(i, trecho):
    t = textos[i]["texto"]
    return T(i, t.index(trecho) / len(t))
FIM = F[-1]["fim"] + SAIDA
N = int(round((FIM + ENTRADA) * SR))
amb, dest = np.zeros(N), np.zeros(N)
rr = np.random.default_rng(31)
def poe(trilha, x, t, ganho=1.0):
    i = int(round((t + ENTRADA) * SR))
    if i < 0: x, i = x[-i:], 0
    j = min(N, i + len(x))
    if j > i: trilha[i:j] += ganho * x[: j - i]
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], btype="band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, btype="low", fs=SR, output="sos"), x)
def norm(x, pico=1.0): return x * (pico / (np.abs(x).max() + 1e-12))
def fade(x, a=0.005, b=0.02):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
def tt(dur): return np.arange(int(dur * SR)) / SR
def seno(f, dur, fase=0.0):
    t = tt(dur)
    return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR + fase)

# ---------- os sons ----------
def fundo(dur):
    """pad eletrônico calmo: três notas graves que respiram devagar, com um brilho leve; estacionário (loop)"""
    t = tt(dur)
    x = np.sin(2 * np.pi * 110 * t) + 0.7 * np.sin(2 * np.pi * 164.8 * t + 1) + 0.5 * np.sin(2 * np.pi * 220.4 * t + 2)
    x *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * t)
    x += 0.1 * np.sin(2 * np.pi * 659.3 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.23 * t))
    return lp(x, 1800)
def plim(f0):
    t = tt(0.5)
    return norm(fade(np.sin(2 * np.pi * f0 * t) * np.exp(-t / 0.12) + 0.3 * np.sin(2 * np.pi * 2 * f0 * t) * np.exp(-t / 0.06), 0.002, 0.05))
def bipe(f0, dur=0.07):
    t = tt(dur)
    return norm(fade(np.sign(np.sin(2 * np.pi * f0 * t)) * 0.6 + np.sin(2 * np.pi * f0 * 2 * t) * 0.4, 0.003, 0.015))
def robozinho():
    """bip-bop de robô: dois bipes curtos"""
    a, b = bipe(rr.uniform(700, 1000)), bipe(rr.uniform(1100, 1500))
    return norm(lp(np.concatenate([a, np.zeros(int(0.03 * SR)), b]), 4000))
def moeda():
    t = tt(0.25)
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in [(2637, 1, 0.08), (3951, 0.6, 0.05), (5274, 0.35, 0.03)])
    return norm(fade(x, 0.001, 0.03))
def desliga():
    """um tom que desce e some (a roda parando, sem drama)"""
    t = tt(0.6)
    return norm(fade(np.sin(2 * np.pi * np.cumsum(440 * (1 - 0.6 * t / 0.6)) / SR) * np.exp(-t / 0.25), 0.003, 0.08))
def caixa():
    t = tt(0.22)
    return norm(fade(np.sin(2 * np.pi * (95 + 60 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.06) + 0.4 * lp(rr.standard_normal(len(t)), 900) * np.exp(-t / 0.03), 0.001, 0.03))
def acorde(fs, dur=1.4):
    t = tt(dur)
    return norm(fade(sum(np.sin(2 * np.pi * f * t) for f in fs) * np.exp(-t / 0.6), 0.02, 0.3))
def whoosh(dur, f0=300, f1=2400):
    t = tt(dur); n = len(t); x = rr.standard_normal(n); y = np.zeros(n); blocos = 20
    for b in range(blocos):
        a, c = b * n // blocos, (b + 1) * n // blocos
        fc = f0 * (f1 / f0) ** ((b + 0.5) / blocos)
        y[a:c] = bp(x[a:c], fc * 0.7, min(fc * 1.4, 20000))
    return norm(y * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5)
def cofre():
    t = tt(0.3)
    return norm(fade(np.sin(2 * np.pi * (180 + 80 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.08), 0.001, 0.04))

# ---------- a trilha ----------
poe(amb, fade(fundo(FIM + ENTRADA), 0.03, 0.03), -ENTRADA, 0.5)
# 1: a primeira frase entra limpa (é o gancho)
# 2: metade dos expostos ganha a ajuda da IA
T_VERDE = P(1, "metade")
poe(dest, plim(1318.5), T_VERDE, 0.3)
poe(dest, plim(1760), T_VERDE + 0.12, 0.25)
# 3: a hipótese; as pessoas viram robôs, uma a uma
T_HIP = T(2, 0) - 0.05
poe(dest, whoosh(0.5, 400, 2200), T_HIP - 0.1, 0.25)
R0, R1 = P(2, "nenhum") - 0.1, C(2) - 0.15
for t in np.linspace(R0, R1, 9): poe(dest, robozinho(), t, 0.12)
# 4-5: as moedas girando; o salário corta; as compras cortam
T_CORTA = [P(3, "ninguém"), P(4, "ninguém")]
MOEDAS = []
t = C(2) + 0.1
while t < T_CORTA[1]:
    if t < T_CORTA[0] or (t - C(2)) % 0.5 < 0.25: MOEDAS.append(t); poe(dest, moeda(), t, 0.09)
    t += 0.25
for tc in T_CORTA: poe(dest, desliga(), tc, 0.35)
# 6: as empresas cheias de IA produzindo sem ter pra quem vender (caixas se empilhando)
K0, K1 = C(4) + 0.1, C(5) - 0.2
CAIXAS = list(np.linspace(K0, K1, 10))
for t in CAIXAS: poe(dest, caixa(), t, 0.25)
# 7: a renda básica: o cofre e as moedas voltando a girar
T_RENDA = P(6, "renda")
poe(dest, cofre(), T_RENDA + 0.4, 0.3)  # depois da palavra "renda", para não cobrir "como a renda"
for k, t in enumerate(np.arange(T_RENDA + 0.6, C(6) - 0.1, 0.22)): poe(dest, moeda(), t, 0.05)
# 8: Finlândia
T_FIN, T_EUROS, T_ANOS = T(7, 0), P(7, "quinhentos"), P(7, "dois anos")
poe(dest, plim(1046.5), T_FIN, 0.25)
poe(dest, moeda(), T_EUROS, 0.15)
# 9: menos estresse (um acorde que relaxa); o emprego quase igual
T_ESTRESSE, T_EMPREGO = P(8, "menos"), P(8, "emprego")
poe(dest, acorde([261.6, 329.6, 392.0]), T_ESTRESSE, 0.25)
# 10: imposto sobre robôs: os robôs pingam moedas no cofre
T_IMPOSTO = P(9, "imposto")
for k, t in enumerate(np.arange(T_IMPOSTO, C(9) - 0.2, 0.3)): poe(dest, moeda(), t, 0.1); poe(dest, bipe(900 + 80 * (k % 3)), t - 0.08, 0.05)
# 11: as pessoas de volta (com salário) e o gancho de novo na tela
V0, V1 = C(9) + 0.05, F[-1]["fim"] - 0.2
for t in np.linspace(V0, V1, 8): poe(dest, plim(rr.choice([880, 987.8, 1174.7])), t, 0.08)
T_GANCHO = F[-1]["fim"] + 0.05

# ---------- a narração abaixa o fundo enquanto fala; os destaques ficam por cima ----------
sr_n, nar = wavfile.read(narr_wav)
nar = nar.astype(np.float64) / 32768 if nar.dtype == np.int16 else nar.astype(np.float64)
if nar.ndim > 1: nar = nar.mean(1)
if sr_n != SR: nar = signal.resample_poly(nar, SR, sr_n)
env = np.zeros(N); a0 = int(ENTRADA * SR); m = min(N - a0, len(nar)); env[a0:a0 + m] = np.abs(nar[:m])
env = np.convolve(env, np.ones(int(0.03 * SR)) / int(0.03 * SR), mode="same")
fala = np.convolve((env > 0.02).astype(float), np.ones(int(0.15 * SR)), mode="full")[:N] > 0
ganho = np.convolve(np.where(fala, 0.4, 1.0), np.ones(int(0.06 * SR)) / int(0.06 * SR), mode="same")
voz_db = rms_db(nar[np.abs(nar) > 0.02])
pausa = ~fala
amb_m = amb * ganho
amb_m *= 10 ** ((voz_db - 17 - rms_db(amb[pausa])) / 20)
dest_m = dest * 10 ** ((voz_db - 8 - rms_db(dest[np.abs(dest) > 1e-3])) / 20)
mix = np.clip(amb_m + dest_m, -0.97, 0.97)
wavfile.write(saida, SR, (mix * 32767).astype(np.int16))
fq = lambda t: int(round((t + ENTRADA) * FPS))
json.dump({"verde": fq(T_VERDE), "hip": fq(T_HIP), "robos": [fq(R0), fq(R1)], "corta": [fq(t) for t in T_CORTA], "caixas": [fq(K0), fq(K1)],
           "renda": fq(T_RENDA), "fin": fq(T_FIN), "euros": fq(T_EUROS), "anos": fq(T_ANOS), "estresse": fq(T_ESTRESSE), "emprego": fq(T_EMPREGO),
           "imposto": fq(T_IMPOSTO), "volta": [fq(V0), fq(V1)], "gancho": fq(T_GANCHO)}, open(dados_json, "w"))
print(f"trilha: {N / SR:.1f} s · voz {voz_db:.1f} dB · começo {rms_db(mix[:int(0.5 * SR)]):.1f} dB · fim {rms_db(mix[-int(0.5 * SR):]):.1f} dB")
