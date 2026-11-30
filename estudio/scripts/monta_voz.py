# Voz pelas "Regras de produção v2 (30/11)" (estudio/CLAUDE.md): cada linha do edge-tts (rate +8 %, pitch +0 Hz, tempos
# por palavra do WordBoundary) tem o silêncio do começo e do fim cortado (limiar -40 dB em janelas de 10 ms), as pausas
# internas da própria fala (vírgulas) encurtadas para no máximo 0,15 s, e as linhas são juntadas com pausa fixa de 0,25 s
# (ponto). Exceção só quando aprovada no roteiro: a linha com "pensar": true leva a pausa_ms dela (ex.: 1000 ms para o
# espectador pensar) e esse é o único silêncio acima de 0,3 s que a validação aceita. Grava a narração inteira (voice.wav, mono 48 kHz, -14 LUFS, pico real <= -1,5 dBTP) e o voice.json:
# [{id, texto, t0, t1, palavras: [{w, t0, t1}]}] com os tempos (s) no vídeo final. Valida em código que nenhum silêncio
# entre falas passa de 0,3 s (o mesmo critério do silencedetect=noise=-40dB:d=0.3 do checar.sh).
# uso: python monta_voz.py <linhas.json> <pasta_mp3> <voice.wav> <voice.json>
import json, re, subprocess, sys, wave
import numpy as np

SR = 48000
linhas_json, pasta_mp3, saida_wav, saida_json = sys.argv[1:5]
linhas = json.load(open(linhas_json, encoding="utf-8"))
JAN = int(0.01 * SR)
PAUSA_PONTO, PAUSA_VIRGULA, LIMIAR_DB = 0.25, 0.15, -40.0

def le(arq):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32).copy()
def grava(arq, x):
    with wave.open(arq, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def lufs(arq):
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", arq, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
def nivel(x):
    n = len(x) // JAN
    return 20 * np.log10(np.sqrt(np.mean(x[: n * JAN].reshape(n, JAN) ** 2, axis=1)) + 1e-9)

# o nível de referência do limiar: a fala inteira normalizada antes (o limiar de -40 dB vale para a voz final)
brutos = []
for l in linhas:
    x = le(f"{pasta_mp3}/{l['id']:02d}.mp3")
    ws = json.load(open(f"{pasta_mp3}/{l['id']:02d}.json", encoding="utf-8"))
    ws = [{"w": w["text"], "t0": w["startMs"] / 1000, "t1": w["endMs"] / 1000} for w in ws]
    if l.get("recorta_de"):  # a linha foi gerada dentro de uma frase-portadora; fica a partir desta palavra
        alvo = l["recorta_de"].lower()
        k = next(j for j, w in enumerate(ws) if w["w"].lower().strip(".,;:!?") == alvo)
        t0 = max(0.0, ws[k]["t0"] - 0.015)
        x = x[int(t0 * SR):].copy(); ws = [{**w, "t0": w["t0"] - t0, "t1": w["t1"] - t0} for w in ws[k:]]
    brutos.append((l, x, ws))
total = np.concatenate([b[1] for b in brutos])
tmp = "/tmp/_voz_ref.wav"; grava(tmp, total)
I0, _ = lufs(tmp)
ganho = 10 ** ((-14 - I0) / 20)

clips = []
for l, x, ws in brutos:
    x = x * ganho
    db = nivel(x)
    ativo = np.nonzero(db > LIMIAR_DB)[0]
    a, b = max(0, ativo[0] - 1) * JAN, min(len(x), (ativo[-1] + 2) * JAN)  # margem de 10 ms
    x = x[a:b]; ws = [{**w, "t0": w["t0"] - a / SR, "t1": w["t1"] - a / SR} for w in ws]
    # pausas internas (vírgulas) > 0,15 s viram 0,15 s; os tempos das palavras seguintes andam junto
    db = nivel(x); silencio = db <= LIMIAR_DB
    pedacos, cortes, i = [], [], 0
    while i < len(silencio):
        if silencio[i]:
            j = i
            while j < len(silencio) and silencio[j]: j += 1
            dur = (j - i) * JAN / SR
            if dur > PAUSA_VIRGULA and i > 0 and j < len(silencio):
                corta = int((dur - PAUSA_VIRGULA) * SR)
                ini = i * JAN + int(PAUSA_VIRGULA * SR / 2)
                cortes.append((ini / SR, corta / SR))
            i = j
        else:
            i += 1
    y, pos = [], 0
    for ini, dur in cortes:
        s = int(ini * SR); y.append(x[pos:s]); pos = s + int(dur * SR)
    y.append(x[pos:]); x = np.concatenate(y)
    def move(t):
        return t - sum(d for ini, d in cortes if t > ini)
    ws = [{**w, "t0": max(0.0, move(w["t0"])), "t1": max(0.0, move(w["t1"]))} for w in ws]
    nf = int(0.004 * SR); x[:nf] *= np.linspace(0, 1, nf); x[-nf:] *= np.linspace(1, 0, nf)
    clips.append((l, x.astype(np.float32), ws))

# linha do tempo: pausa fixa de 0,25 s entre as linhas (todas terminam em ponto ou interrogação)
t, saida, partes = 0.0, [], []
for k, (l, x, ws) in enumerate(clips):
    # o texto exibido é o do roteiro (com pontuação): cada palavra do TTS recebe as palavras do roteiro que a formam
    # ("Em 1964" do TTS = "Em" + "1964," do roteiro); se não alinhar, ficam as do TTS
    exib = l["texto"].split()
    norm = lambda z: re.sub(r"[^\w]", "", z.lower())
    if l.get("tts") and len(exib) == len(ws):
        # o "tts" só muda a pronúncia ("Monópoli") ou a pontuação: palavra por palavra, vale a do roteiro
        ws = [{**w, "w": exib[k]} for k, w in enumerate(ws)]
    rotulos, j = [], 0
    for w in ws:
        alvo, junta = norm(w["w"]), []
        while j < len(exib) and norm(" ".join(junta)) != alvo and len(norm(" ".join(junta))) < len(alvo):
            junta.append(exib[j]); j += 1
        rotulos.append(" ".join(junta) if norm(" ".join(junta)) == alvo else None)
    usar = None not in rotulos and j == len(exib)
    palavras = [{"w": rotulos[k] if usar else w["w"], "t0": round(t + w["t0"], 3), "t1": round(t + min(w["t1"], len(x) / SR), 3)} for k, w in enumerate(ws)]
    saida.append({"id": l["id"], "texto": l["texto"], "t0": round(t, 3), "t1": round(t + len(x) / SR, 3), "palavras": palavras})
    partes.append((t, x))
    pausa = l["pausa_ms"] / 1000 if l.get("pensar") else PAUSA_PONTO
    t += len(x) / SR + (pausa if k < len(clips) - 1 else 0)
voz = np.zeros(int(round(t * SR)) + 1, np.float32)
for t0, x in partes:
    i0 = int(round(t0 * SR)); voz[i0:i0 + len(x)] += x
# limitador leve para o pico real ficar <= -1,5 dBTP com a voz em -14 LUFS
grava("/tmp/_voz_in.wav", voz)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "/tmp/_voz_in.wav", "-af", "alimiter=limit=0.8:attack=1:release=60:level=false:latency=true,loudnorm=I=-14:TP=-1.5:LRA=11:linear=true", "-ar", str(SR), "-ac", "1", saida_wav], check=True)
y = le(saida_wav)
if len(y) != len(voz):
    y = y[: len(voz)] if len(y) > len(voz) else np.concatenate([y, np.zeros(len(voz) - len(y), np.float32)])
    grava(saida_wav, y)
I1, tp1 = lufs(saida_wav)
json.dump(saida, open(saida_json, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
# validação: silêncio entre falas (abaixo de -40 dB) nunca passa de 0,3 s
r = subprocess.run(["ffmpeg", "-i", saida_wav, "-af", "silencedetect=noise=-40dB:d=0.3", "-f", "null", "-"], capture_output=True, text=True).stderr
ini = [float(v) for v in re.findall(r"silence_start: (-?[\d.]+)", r)]
fim = [float(v) for v in re.findall(r"silence_end: ([\d.]+)", r)]
dur = len(y) / SR
meio = [(a, b) for a, b in zip(ini, fim + [dur] * (len(ini) - len(fim))) if a > 0.05 and b < dur - 0.05]
# pausas de pensar aprovadas: o silêncio entre o fim dessa linha e o começo da próxima
aprovadas = [(saida[k]["t1"] - 0.06, saida[k + 1]["t0"] + 0.06) for k, l in enumerate(linhas[:-1]) if l.get("pensar")]
fora = [(a, b) for a, b in meio if not any(a >= x0 and b <= x1 for x0, x1 in aprovadas)]
gaps = [round(saida[k + 1]["t0"] - saida[k]["t1"], 3) for k in range(len(saida) - 1) if not linhas[k].get("pensar")]
print(f"voz: {dur:.2f} s · {I1:.1f} LUFS · pico {tp1:.1f} dBTP · pausas entre linhas {min(gaps)}-{max(gaps)} s · pausas de pensar aprovadas: {len(aprovadas)} · silêncios >= 0,3 s fora delas: {len(fora)}")
if fora or max(gaps) > 0.3:
    raise SystemExit(f"ERRO: silêncio acima de 0,3 s na voz: {fora}")
