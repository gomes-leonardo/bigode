---
name: edicao-shorts-dark
description: Produção de Shorts/TikTok sem rosto (formato "e se...?", curiosidade, explicação) em Remotion 1080x1920 com Claude Code. Use antes de escrever o roteiro e durante a montagem de cada vídeo, para gancho no frame 0, narração com pausas e ênfase, ritmo de corte, cenas que mostram a ação, legendas, som e checagem frame a frame antes do render final. Não serve para escolher temas nem para agendar ou postar.
---

# edicao-shorts-dark

Objetivo: o espectador decide em 1–2 s se fica. Tudo aqui serve a três números do Studio:
"continuaram assistindo" (meta ≥ 75–80 %), duração média perto da duração total, e
nenhuma queda brusca na curva. Se uma regra não melhora um desses três, ela sai.

## 0. Setup único do projeto (Claude Code)

```bash
npx remotion skills add                 # skills oficiais do Remotion (best-practices, captions, render...)
# opcional, regras de motion (springs, stagger, Ken Burns, grain, checagem por frames):
git clone https://github.com/haidrrrry/claude-remotion-skill.git /tmp/crs \
  && mkdir -p .claude/skills && cp -r /tmp/crs/remotion-motion-graphics .claude/skills/
pip install -U "edge-tts>=7.4"          # versões antigas dão 403 no servidor de voz
npm i @remotion/captions @remotion/transitions
```

Sempre leia `/remotion-best-practices` antes de mexer na composição.

## 1. Roteiro como beat sheet (antes de qualquer código)

Entregue uma tabela, não um texto corrido:

| t (s) | fala exata | cena (o que ACONTECE na tela) | texto na tela (≤ 6 palavras) | som |

Regras:
- 30–45 s, 70–110 palavras. Frases de no máximo 12 palavras.
- 0–2 s: a frase mais chocante do vídeo, já falando no frame 0. Nada de "você sabia", "olá", contexto ou título lento.
- Uma pergunta aberta a cada 6–8 s ("mas tem um detalhe", "e é aí que piora"). Quando uma fecha, outra abre.
- A resposta principal fica para os últimos 5 s. Se entregar cedo, a curva cai logo depois.
- Um mecanismo só, explicado com imagem, não com número solto. Nada de número inventado: todo número tem fonte.
- Sem "se inscreve" no meio. No fim: pergunta de uma palavra para comentar.
- A última frase emenda na primeira (loop): o último frame e a última fala levam de volta ao gancho.
- Gere 3 ganchos alternativos (pergunta direta, contraste, consequência absurda). Escolha um e registre os outros para teste A/B mudando uma variável por vez.

## 2. Narração (edge-tts grátis, ou voz paga)

O edge-tts não aceita SSML customizado. Só `rate`, `pitch` e `volume`, por chamada.
Então a variação vem de **gerar frase por frase** e montar a fala com silêncios reais.

1. Quebre o roteiro em linhas (uma frase ou meia frase cada). Para cada linha, defina:
   `rate` (base +8 %; gancho +12 %; revelação −5 a −10 %), `pitch` (base +0Hz; pergunta +10Hz; frase grave −10Hz),
   `pausa_depois_ms` (vírgula 150, ponto 300, antes da revelação 500–700).
2. Palavra de ênfase: gere ela sozinha numa linha curta com `rate` −10 % e `volume` +10 %, e cole sem pausa.
3. Gere com a API Python pedindo tempos por palavra (a CLI nova vem só com frase):

```python
import asyncio, edge_tts, json
async def linha(i, txt, rate="+8%", pitch="+0Hz", vol="+0%"):
    c = edge_tts.Communicate(txt, VOZ, rate=rate, pitch=pitch, volume=vol, boundary="WordBoundary")
    words = []
    with open(f"voz/{i:02d}.mp3", "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"text": ch["text"], "startMs": ch["offset"]/1e4, "endMs": (ch["offset"]+ch["duration"])/1e4})
    json.dump(words, open(f"voz/{i:02d}.json", "w"), ensure_ascii=False)
```

4. Monte no Remotion com `<Sequence>` por linha (início = fim da anterior + pausa). Assim cada linha tem
   tempo conhecido, e a cena e a legenda sincronizam sem adivinhação.
5. Corte silêncio do começo de cada mp3 (`ffmpeg -af silenceremove=start_periods=1:start_threshold=-45dB`).
   O frame 0 precisa ter som.
6. Normalize a voz em −14 LUFS (`ffmpeg -af loudnorm=I=-14:TP=-1.5:LRA=11`).
7. Teste de ouvido: se três frases seguidas soam com a mesma melodia, mude rate/pitch de uma delas.

Alternativas quando a voz grátis não bastar (testar com o MESMO roteiro e edição, para isolar o efeito da voz):
- ElevenLabs Eleven v3 com audio tags ([sussurrando], [animado], [pausa]): mais expressiva, paga.
- Gemini TTS (Google AI Studio): aceita instrução de estilo em texto e tem português.
- Kokoro (local, grátis): só 3 vozes pt-BR e com qualidade baixa. Não é upgrade para pt-BR.
Mantenha uma voz fixa por canal depois de escolher.

## 3. Frame 0 (a capa que ninguém vê; o vídeo já começa tocando)

O frame 0 tem três peças, e as três precisam funcionar juntas:
- **Imagem:** o momento mais forte do vídeo, não a introdução. Personagem/rosto grande (≥ 40 % da altura),
  já reagindo (choque, medo), MAIS o objeto do tema em ação (ex.: a coisa explodindo, o planeta rachando).
  Movimento desde o frame 0 (zoom-in lento ou tremida curta), nunca tela parada.
- **Som:** primeira palavra da narração no frame 0–3 + um impacto (boom/hit grave) no frame 0.
- **Texto:** 3–6 palavras, fonte bold condensada, 90–130 px, contorno ou caixa escura, 2 linhas no máximo,
  dentro da área segura. Precisa funcionar no mudo e abrir uma pergunta.
Proibido no frame 0: logo, nome do canal, "Parte 1", fundo liso com texto, gradiente genérico, tela preta.

Como gerar a imagem:
- Imagem de IA (qualquer gerador) a partir de um prompt fixo de estilo do canal + a cena do gancho. Gere 4 e escolha a
  que lê em 0,5 s numa tela de celular. Salve o prompt de estilo para todo vídeo manter a mesma cara.
- Ou cena 2.5D em código (three.js + Remotion) com personagem fixo do canal. Referência:
  github.com/mromidev/claude-animated-shorts.
- Stock (Pexels/NASA etc.) só para planos de apoio, nunca no frame 0. Confira a licença.
- Gere também uma capa fixa (mesma composição sempre) para a aba Shorts, busca e sugeridos.

Teste antes de renderizar: veja os primeiros 3 s no mudo, depois de olhos fechados. Se um dos dois não prende, refaça a peça que falhou.

## 4. Cenas e ritmo de edição

- Mostre a ação, não o texto. Cada beat do roteiro tem uma cena com algo acontecendo (objeto se move, cresce,
  quebra, compara escala). Texto é apoio, não a cena.
- Algo novo na tela a cada 1,5–2,5 s (corte, zoom-punch, novo elemento). Nunca mais de 3 s igual.
- Imagens paradas: sempre com Ken Burns (scale 1.0→1.08 + leve pan) ou parallax em 2–3 camadas.
- Entradas com spring ou easeOutExpo, nunca linear. Elementos entram em stagger (3–6 frames de diferença).
- Transições: corte seco, ou o elemento da cena atual vira o da próxima (match cut). `@remotion/transitions`
  só com slide/wipe curto (6–10 frames).
- Zoom-punch (scale 1→1.12 em 4 frames) na palavra de ênfase e na revelação.
- Proibido: crossfade lento, glow, lens flare, partículas genéricas, RGB split, ícones flutuando sem função,
  gradiente de template, texto entrando letra por letra.
- Paleta de até 3 cores + preto/branco e uma família de fonte por canal.

## 5. Legendas

- Use `createTikTokStyleCaptions()` de `@remotion/captions` com os tempos por palavra do passo 2.
- 2–4 palavras por bloco, palavra falada destacada (cor de acento ou escala 1.1). Fonte bold, 70–90 px, contorno.
- Área segura em 1080x1920: deixe livre ~260 px em cima, ~420 px embaixo e ~140 px à direita (botões e descrição
  do TikTok/Reels/Shorts). Legenda por volta de y = 1150–1350.
- A legenda não pode cobrir o rosto do personagem nem o objeto da cena.

## 6. Som

- Música de fundo sem letra a −22/−26 dB, com ducking: `volume={(f) => falaAtiva(f) ? 0.12 : 0.3}` no `<Audio>`.
- SFX em cada corte (whoosh curto), em cada revelação (hit) e em cada número (tick). Sem SFX em cima de toda palavra.
- Um "drop" (música some 0,3 s) logo antes da revelação final.
- Só use música/SFX com licença para o uso. Pode gerar SFX por IA.

## 7. Checagem antes do render final (obrigatória)

1. Renderize stills: `npx remotion still <id> out/f000.png --frame=0` e um still por beat (e 2 frames em volta de cada corte).
2. Monte uma folha de contato (`ffmpeg -i out.mp4 -vf "fps=1,scale=270:-1,tile=6x6" sheet.png`) e olhe:
   texto dentro da área segura, nada sobreposto, nenhuma cena parada > 3 s, frame 0 legível no tamanho de celular.
3. Confira que áudio e vídeo têm a mesma duração e que o último frame emenda no primeiro.
4. Render final: 1080x1920, 30 fps, H.264, AAC, voz em −14 LUFS.
5. Passe a checklist: [ ] frase forte falada no frame 0 [ ] personagem + ação no frame 0 [ ] texto ≤ 6 palavras
   [ ] pergunta nova a cada 6–8 s [ ] revelação nos últimos 5 s [ ] sem CTA no meio [ ] loop [ ] legendas na área segura
   [ ] música com ducking [ ] SFX nos cortes [ ] nenhum número sem fonte.

## 8. Depois de postar (48 h)

Leia no Studio: "continuaram assistindo", duração média e o segundo exato da queda.
- Cai em 0–3 s → refaça frame 0 (imagem, som ou texto).
- Cai de uma vez no meio → resposta entregue cedo.
- Desce aos poucos → faltaram perguntas novas.
- Retenção boa e poucas views → falta motivo para compartilhar/comentar.
Registre o que mudou e o resultado. Mude uma variável por vídeo.
