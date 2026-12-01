# CLAUDE.md (estudio)

Estúdio de Shorts do canal (Remotion, 1080x1920). Produção pela skill `.claude/skills/edicao-shorts-dark` e pelas
skills oficiais do Remotion, com as regras abaixo por cima delas.

## Regras de produção v2 (30/11)

Este bloco vale por cima de regras antigas que conflitem (ex.: variar pitch por linha, pausa de 500-700 ms antes da
revelação).

REGRAS EXTRAS DE PRODUÇÃO (valem por cima da skill edicao-shorts-dark; em conflito, vale esta lista)

VOZ E TEMPO (o tempo de tudo sai da voz, nunca de segundos chutados)
1. edge-tts, uma linha por arquivo, TODAS com rate="+8%", pitch="+0Hz" (ignore a variação de pitch/rate da skill).
   Use boundary="WordBoundary" (no edge-tts 7 o padrão é por frase). Corte o silêncio do início e do fim de cada mp3.
2. Junte as linhas com pausa fixa: vírgula 0,15 s, ponto 0,25 s, NUNCA acima de 0,3 s (inclusive antes da revelação).
   Grave voz/voice.json: [{id, texto, t0, t1, palavras:[{w,t0,t1}]}] com o tempo no vídeo final.
3. Toda cena, corte, legenda e SFX é calculado a partir do voice.json (ex.: cena da linha 4 começa em linha4.t0 - 3 frames).
   Cada linha tem uma palavra-chave; o auge da ação (impacto, zoom, revelação) cai no t0 dessa palavra.
   Só se o WordBoundary falhar, use faster-whisper com language="pt".

QUADRO E CORTE
4. A cena nova já está COMPLETA no primeiro frame do corte (nada de tela vazia esperando elemento entrar).
   O que já existia antes do passo está na tela desde o início; só o efeito do passo anima.
5. Todo corte tem um motivo: próximo passo (corte seco) | causa→efeito | escala (mesmo objeto 5–20× maior/menor)
   | ponto de vista | volta de imagem (reusa o enquadramento do frame 0, mudado). Sem crossfade lento.
6. A constante do roteiro fica na mesma posição da tela na parte rápida. A cor reservada só aparece nela.
7. Tudo que importa dentro de x 60–940, y 250–1500; nada importante < 100 px; legenda ≥ 50 px, ≤ 3,5 palavras/s.

SOM
8. Música sem letra sob a voz a −20/−25 dB, ducking com rampa de 4–6 frames (não liga/desliga seco).
9. Antes da revelação: a música some por 0,3 s (a voz segue no ritmo normal) e volta com o hit mais alto do vídeo
   na primeira palavra da revelação. Nenhum outro SFX tão alto quanto esse.
10. Mix final: loudnorm em 2 passadas no áudio inteiro → −14 LUFS integrado, true peak ≤ −1,5 dBFS.

ORDEM DE TRABALHO (sem iterar sozinho)
11. ANTES do render (barato): monte voice.json; valide em código que nenhum gap entre linhas passa de 0,3 s;
    meça todo texto com measureText/fitText do @remotion/layout-utils e lance erro se passar da caixa segura ou
    sobrepor outro texto; renderize 1 still por linha no meio dela + frame 0 + último frame e junte em storyboard.png.
    Corrija o que estiver errado no código. Isso NÃO conta como render.
12. UM render final. Depois rode UMA vez scripts/checar.sh e cole a saída na resposta:
    - duração 35–45 s; diferença áudio×vídeo ≤ 0,1 s (ffprobe)
    - voz: silencedetect=noise=-40dB:d=0.3 no voice.wav (ignorando início/fim) → 0 ocorrências
    - imagem parada: freezedetect=n=0.003:d=2 → 0 ocorrências
    - loudness: ebur128 → I entre −15 e −13 LUFS, TP ≤ −1
    - frame 0 tem o texto do gancho (still f000.png) e último frame no mesmo enquadramento do frame 0
    - folha de celular: fps=1,scale=360:-2,tile=6x8 → phone.jpg
13. Se só o áudio falhar, corrija o áudio e remuxe com ffmpeg (sem re-render). Se a imagem falhar, no MÁXIMO 1
    re-render corrigindo só o item reprovado. Avisos de gosto não geram re-render: entregue e liste.
14. Entregue em estudio/entregas/: mp4, capa, storyboard.png, phone.jpg, saída do checar.sh, hash do commit.

## Regras extras (melhorias-animate)

Mesmas regras do bloco anterior, salvas como "melhorias-animate" a pedido do Studio (30/11). Valem por cima da skill
edicao-shorts-dark; em conflito, vale esta lista.

REGRAS EXTRAS DE PRODUÇÃO (valem por cima da skill edicao-shorts-dark; em conflito, vale esta lista)

VOZ E TEMPO (o tempo de tudo sai da voz, nunca de segundos chutados)
1. edge-tts, uma linha por arquivo, TODAS com rate="+8%", pitch="+0Hz" (ignore a variação de pitch/rate da skill).
   Use boundary="WordBoundary" (no edge-tts 7 o padrão é por frase). Corte o silêncio do início e do fim de cada mp3.
2. Junte as linhas com pausa fixa: vírgula 0,15 s, ponto 0,25 s, NUNCA acima de 0,3 s (inclusive antes da revelação).
   Grave voz/voice.json: [{id, texto, t0, t1, palavras:[{w,t0,t1}]}] com o tempo no vídeo final.
3. Toda cena, corte, legenda e SFX é calculado a partir do voice.json (ex.: cena da linha 4 começa em linha4.t0 - 3 frames).
   Cada linha tem uma palavra-chave; o auge da ação (impacto, zoom, revelação) cai no t0 dessa palavra.
   Só se o WordBoundary falhar, use faster-whisper com language="pt".

QUADRO E CORTE
4. A cena nova já está COMPLETA no primeiro frame do corte (nada de tela vazia esperando elemento entrar).
   O que já existia antes do passo está na tela desde o início; só o efeito do passo anima.
5. Todo corte tem um motivo: próximo passo (corte seco) | causa→efeito | escala (mesmo objeto 5–20× maior/menor)
   | ponto de vista | volta de imagem (reusa o enquadramento do frame 0, mudado). Sem crossfade lento.
6. A constante do roteiro fica na mesma posição da tela na parte rápida. A cor reservada só aparece nela.
7. Tudo que importa dentro de x 60–940, y 250–1500; nada importante < 100 px; legenda ≥ 50 px, ≤ 3,5 palavras/s.

SOM
8. Música sem letra sob a voz a −20/−25 dB, ducking com rampa de 4–6 frames (não liga/desliga seco).
9. Antes da revelação: a música some por 0,3 s (a voz segue no ritmo normal) e volta com o hit mais alto do vídeo
   na primeira palavra da revelação. Nenhum outro SFX tão alto quanto esse.
10. Mix final: loudnorm em 2 passadas no áudio inteiro → −14 LUFS integrado, true peak ≤ −1,5 dBFS.

ORDEM DE TRABALHO (sem iterar sozinho)
11. ANTES do render (barato): monte voice.json; valide em código que nenhum gap entre linhas passa de 0,3 s;
    meça todo texto com measureText/fitText do @remotion/layout-utils e lance erro se passar da caixa segura ou
    sobrepor outro texto; renderize 1 still por linha no meio dela + frame 0 + último frame e junte em storyboard.png.
    Corrija o que estiver errado no código. Isso NÃO conta como render.
12. UM render final. Depois rode UMA vez scripts/checar.sh e cole a saída na resposta:
    - duração 35–45 s; diferença áudio×vídeo ≤ 0,1 s (ffprobe)
    - voz: silencedetect=noise=-40dB:d=0.3 no voice.wav (ignorando início/fim) → 0 ocorrências
    - imagem parada: freezedetect=n=0.003:d=2 → 0 ocorrências
    - loudness: ebur128 → I entre −15 e −13 LUFS, TP ≤ −1
    - frame 0 tem o texto do gancho (still f000.png) e último frame no mesmo enquadramento do frame 0
    - folha de celular: fps=1,scale=360:-2,tile=6x8 → phone.jpg
13. Se só o áudio falhar, corrija o áudio e remuxe com ffmpeg (sem re-render). Se a imagem falhar, no MÁXIMO 1
    re-render corrigindo só o item reprovado. Avisos de gosto não geram re-render: entregue e liste.
14. Entregue em estudio/entregas/: mp4, capa, storyboard.png, phone.jpg, saída do checar.sh, hash do commit.

## Kit de cenas (30/11)

Peças reutilizáveis em `estudio/src/kit/` (ver `src/kit/README.md`; referências `kit-*` e stills em `estudio/kit-stills/`).
a. Todo vídeo novo usa o kit e NÃO reimplementa planeta, câmera, cronômetro, selo, gancho, legenda ou personagem.
b. Frame 0 e revelação de vídeo de espaço = `<CenaEspaco>` + `<Planeta3D>` iluminado (nunca círculo SVG chapado).
   O resto do vídeo pode ser 2D/2.5D.
c. O `<SeloSegue>` termina no t0 da última fala: `t0Ultimalinha={criarVoz(voz).ultimaLinha().t0}`.
d. Todos os tempos (cenas, cortes, câmera, cronômetro, selo, SFX) vêm de `src/kit/lib/voz.ts`, nunca de segundos chutados.
e. Se faltar algo no kit, estenda o componente do kit com uma prop nova (com default que não muda o atual) em vez de
   copiar o componente para dentro do vídeo.
f. Antes do render final, gere 3 stills de prévia (frame 0, primeiro frame da revelação, último frame) e corrija no
   código o que falhar (texto fora da caixa, esfera sem luz/sombra, selo cobrindo legenda). Não conta como render.
   `python3 scripts/checar_kit.py <still> cx cy raio_px` confere lado iluminado × lado escuro da esfera.
g. Continua valendo UM render final só (Regras de produção v2, itens 12–13).
h. Todo vídeo novo usa Three.js (CenaEspaco/Planeta3D/@remotion/three) nos planos principais, frame 0 e revelação no
   mínimo; 2D só para objetos de apoio e personagem.
i. Estilo nanquim (a partir do buraco v2): personagem fixo `<Quesito>` (sprites de `scripts/nanquim/sprites.py`), fundo
   3D toon com contorno sépia de `src/kit/nanquim3d.tsx`, paleta `NANQUIM` (ferrugem só no gorro), traço por
   `lib/tinta.ts`. Ver "Estilo nanquim" no README do kit. Um `remotion still` por vez (paralelo trava o bundler).
Render com 3D: `npx remotion still|render ... --gl=swangle` (o kit usa WebGL).
