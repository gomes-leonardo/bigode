# Narração linha a linha (skill edicao-shorts-dark, passo 2): cada linha com seu rate/pitch/volume, gerada pela API
# Python do edge-tts pedindo os tempos por palavra (WordBoundary). Grava NN.mp3 e NN.json (palavras com startMs/endMs).
# uso: python gera_linhas_edge.py <linhas.json> <pasta_saida> [so=3,7] [voz=pt-BR-AntonioNeural]
#   linhas.json: [{"id": 0, "texto": "...", "tts": "(opcional: texto só para a pronúncia)", "rate": "+8%", "pitch": "+0Hz",
#                  "vol": "+0%", "pausa_ms": 300}, ...]
import asyncio, json, os, sys
import edge_tts

# voz padrão do projeto: Thalita; outra só quando o vídeo pede (argumento voz=pt-BR-AntonioNeural)
extras = dict(a.split("=", 1) for a in sys.argv[3:] if "=" in a)
VOZ = extras.get("voz", "pt-BR-ThalitaMultilingualNeural")
linhas = json.load(open(sys.argv[1], encoding="utf-8"))
pasta = sys.argv[2]
so = {int(x) for x in extras["so"].split(",")} if "so" in extras else None
os.makedirs(pasta, exist_ok=True)
proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")

async def linha(i, txt, rate="+8%", pitch="+0Hz", vol="+0%"):
    for tent in range(5):
        try:
            c = edge_tts.Communicate(txt, VOZ, rate=rate, pitch=pitch, volume=vol, boundary="WordBoundary", proxy=proxy)
            words, audio = [], bytearray()
            async for ch in c.stream():
                if ch["type"] == "audio": audio += ch["data"]
                elif ch["type"] == "WordBoundary":
                    words.append({"text": ch["text"], "startMs": ch["offset"] / 1e4, "endMs": (ch["offset"] + ch["duration"]) / 1e4})
            if not audio or not words: raise RuntimeError("resposta vazia")
            open(f"{pasta}/{i:02d}.mp3", "wb").write(audio)
            json.dump(words, open(f"{pasta}/{i:02d}.json", "w"), ensure_ascii=False)
            return words
        except Exception as e:
            print("erro", i, type(e).__name__, e, flush=True)
            await asyncio.sleep(2 + 3 * tent)
    raise SystemExit(f"linha {i} falhou")

async def main():
    for l in linhas:
        if so is not None and l["id"] not in so: continue
        w = await linha(l["id"], l.get("tts") or l["texto"], l.get("rate", "+8%"), l.get("pitch", "+0Hz"), l.get("vol", "+0%"))
        print(l["id"], l.get("rate", "+8%"), l.get("pitch", "+0Hz"), l.get("vol", "+0%"), "|", " ".join(x["text"] for x in w), flush=True)
asyncio.run(main())
