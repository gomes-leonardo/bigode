# Monta a narração linha a linha (skill edicao-shorts-dark, passo 2): corta o silêncio do começo (e o do fim) de cada
# linha, desloca os tempos das palavras, normaliza a voz inteira em -14 LUFS com o MESMO ganho em todas as linhas (limitador
# em -1,5 dBTP) e calcula a linha do tempo: início de cada linha = fim da anterior + pausa. Grava NN.wav em public/ e um
# narracao.json com início, duração e palavras (ms absolutos) de cada linha, para as <Sequence> e as legendas.
# uso: python monta_linhas.py <linhas.json> <pasta_mp3> <pasta_wav_public> <narracao.json> <prefixo_staticFile>
import json, os, re, subprocess, sys, tempfile, wave
import numpy as np

SR = 48000
linhas_json, pasta_mp3, pasta_wav, saida, prefixo = sys.argv[1:6]
linhas = json.load(open(linhas_json, encoding="utf-8"))

def le(arq):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32).copy()
def grava(arq, x):
    with wave.open(arq, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def lufs(x):
    tmp = "/tmp/_lufs.wav"; grava(tmp, x)
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", tmp, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    i = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
    return i, tp

LIM = 10 ** (-45 / 20)  # -45 dBFS, como no silenceremove da skill
clips, dados = [], []
for l in linhas:
    x = le(f"{pasta_mp3}/{l['id']:02d}.mp3")
    words = json.load(open(f"{pasta_mp3}/{l['id']:02d}.json", encoding="utf-8"))
    # "recorta_de": a linha foi gerada dentro de uma frase inteira ("tts") e só fica o trecho a partir dessa palavra.
    # A voz multilíngue escolhe o idioma pela frase: sozinha, "cinquenta megatons." saía com fonética de inglês.
    if l.get("recorta_de"):
        alvo = l["recorta_de"].lower()
        # palavra exata primeiro ("a" não pode casar com "agora"); se não houver, a primeira que começa assim
        k = next((j for j, w in enumerate(words) if w["text"].lower().strip(".,;:!?") == alvo), None)
        if k is None: k = next(j for j, w in enumerate(words) if w["text"].lower().startswith(alvo))
        t0 = max(0.0, words[k]["startMs"] - 15)
        x = x[int(t0 / 1000 * SR):].copy()
        nf = int(0.008 * SR); x[:nf] *= np.linspace(0, 1, nf, dtype=np.float32)  # 8 ms de fade-in no corte
        words = [{**w, "startMs": w["startMs"] - t0, "endMs": w["endMs"] - t0} for w in words[k:]]
    # "recorta_ate": o contrário; a linha curta ("Não.") sai do começo de uma frase maior e fica só até essa palavra
    # (corte no silêncio antes da palavra seguinte)
    if l.get("recorta_ate"):
        alvo = l["recorta_ate"].lower()
        k = next(j for j, w in enumerate(words) if w["text"].lower().strip(".,;:!?") == alvo)
        t1 = words[k]["endMs"] + 150
        if k + 1 < len(words): t1 = min(t1, words[k + 1]["startMs"] - 30)
        x = x[: int(t1 / 1000 * SR)].copy()
        nf = int(0.010 * SR); x[-nf:] *= np.linspace(1, 0, nf, dtype=np.float32)  # 10 ms de fade-out no corte
        words = words[: k + 1]
    ativo = np.nonzero(np.abs(x) > LIM)[0]
    a = max(0, ativo[0] - int(0.005 * SR)); b = min(len(x), ativo[-1] + int(0.06 * SR))
    corte_ms = a / SR * 1000
    # o texto da legenda: as palavras do roteiro (com pontuação) quando batem uma a uma com as faladas (quando o "tts"
    # só muda a pronúncia ou foi recortado); se a contagem difere ("1,3" lido "um milhão e trezentas mil"), as do TTS
    exib = l["texto"].split()
    usar_roteiro = len(exib) == len(words)
    ws = [{"text": (exib[k] if usar_roteiro else w["text"]), "startMs": round(w["startMs"] - corte_ms, 1), "endMs": round(w["endMs"] - corte_ms, 1)}
          for k, w in enumerate(words)]
    clips.append(x[a:b]); dados.append({"l": l, "words": ws})

# linha do tempo e normalização da voz inteira em -14 LUFS
t, inicio = 0.0, []
for c, d in zip(clips, dados):
    inicio.append(t); t += len(c) / SR * 1000 + d["l"]["pausa_ms"]
total = np.zeros(int((t + 50) / 1000 * SR) + 1, np.float32)
for c, t0 in zip(clips, inicio):
    i0 = int(round(t0 / 1000 * SR)); total[i0:i0 + len(c)] += c
I0, tp0 = lufs(total)
# ganho único para todas as linhas + limitador; repete até a voz inteira dar -14 LUFS com pico real <= -1,5 dBTP
def limita(x, limite):
    grava("/tmp/_lim_in.wav", x)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "/tmp/_lim_in.wav", "-af", f"alimiter=limit={limite}:attack=1:release=60:level=false:latency=true",
                    "-ar", str(SR), "-ac", "1", "/tmp/_lim_out.wav"], check=True)
    y = le("/tmp/_lim_out.wav")
    return y[:len(x)] if len(y) >= len(x) else np.concatenate([y, np.zeros(len(x) - len(y), np.float32)])
def junta(cs):
    tot = np.zeros(int((t + 50) / 1000 * SR) + 1, np.float32)
    for c, t0 in zip(cs, inicio):
        i0 = int(round(t0 / 1000 * SR)); tot[i0:i0 + len(c)] += c
    return tot
ganho, limite, brutos = 10 ** ((-14 - I0) / 20), 0.74, clips
for it in range(6):
    clips = [limita(c * ganho, limite) for c in brutos]
    total = junta(clips)
    I1, tp1 = lufs(total)
    if abs(I1 + 14) <= 0.2 and tp1 <= -1.5: break
    if tp1 > -1.5: limite *= 10 ** ((-1.6 - tp1) / 20)
    ganho *= 10 ** ((-14 - I1) / 20)
I1, tp1 = lufs(total)
# a narração inteira (só para ouvir) vai para a pasta temporária, fora do public/: o vídeo usa só os wav por linha.
# Medida em mono: no vídeo estéreo o Remotion põe o mesmo sinal nos dois canais (+3 dB), compensado no GANHO do Video.tsx.
teste = os.path.join(tempfile.gettempdir(), os.path.basename(os.path.normpath(pasta_wav)) + "-narracao-teste.wav")
grava(teste, total)
print("narração inteira para ouvir:", teste)
out = []
for c, d, t0 in zip(clips, dados, inicio):
    i = d["l"]["id"]
    grava(f"{pasta_wav}/{i:02d}.wav", c)
    out.append({"id": i, "texto": d["l"]["texto"], "arquivo": f"{prefixo}/{i:02d}.wav", "inicioMs": round(t0, 1), "duracaoMs": round(len(c) / SR * 1000, 1),
                "pausaMs": d["l"]["pausa_ms"], "enfase": bool(d["l"].get("enfase")), "revela": bool(d["l"].get("revela")),
                "palavras": [{"text": w["text"], "startMs": round(t0 + w["startMs"], 1), "endMs": round(t0 + w["endMs"], 1)} for w in d["words"]]})
json.dump(out, open(saida, "w"), ensure_ascii=False, indent=1)
fim = out[-1]["inicioMs"] + out[-1]["duracaoMs"]
print(f"voz antes {I0:.1f} LUFS (pico {tp0:.1f}) · ganho {20*np.log10(ganho):+.1f} dB · depois {I1:.1f} LUFS (pico {tp1:.1f}) · fala termina em {fim/1000:.2f} s")
