# A Lua está vindo, v2 (beat sheet final)

Skill: `.claude/skills/edicao-shorts-dark` (+ skills oficiais do Remotion). Roteiro refeito pelo Studio, sem personagem
(a versão anterior da Lua foi reprovada e descartada). A fala é exatamente a da tabela do Studio. Gancho escolhido: A,
"Se a Lua caísse na Terra, ela nunca chegaria aqui." (a contradição "caiu e não chegou, como?" carrega o vídeo; B
anuncia sem contradição e C entrega a revelação no segundo zero).

Voz: pt-BR-ThalitaMultilingualNeural (edge-tts), +8 % em todas as linhas e o mesmo tom em todas (pitch +0 Hz, inclusive
na pergunta final). Pausas de 120 ms entre frases do mesmo item e 190 ms entre itens; o maior silêncio de voz entre duas
falas é de 298 ms (medido com a voz abaixo de -35 dBFS). Todas as linhas saíram com fonética de português (detecção de
idioma pt 0,97 a 0,99), sem frase-portadora.

Arquivo final: `entregas/lua-v2-final-1080x1920.mp4` (34,67 s, 1040 quadros a 30 fps). Capa: `entregas/lua-v2-capa.jpg`
(o frame 0). Composição `LuaV2` (capa `LuaV2Capa`) em `src/video/lua/`.

## Beats

| t (s) | fala exata | cena (o que acontece) | texto na tela | som |
|---|---|---|---|---|
| 0,00 | Se a Lua caísse na Terra, ela nunca chegaria aqui. | Lua no céu noturno sobre os telhados da cidade, tamanho normal; zoom lento | A LUA ESTÁ VINDO (frame 0) | boom no frame 0 |
| 3,19 | Hoje ela está a quase quatrocentos mil quilômetros. | linha fina ligando Terra e Lua, com a distância escrita | 384.400 KM (distância média, NASA) | whoosh, tick |
| 6,30 | Ela começa a se aproximar. Primeiro, só fica maior no céu. | os mesmos telhados; a Lua cresce devagar em três etapas | | tick em cada etapa |
| 10,16 | Na metade do caminho, a maré já é oito vezes maior. | praia vista de lado: a marca da maré de hoje na areia e a água passando muito acima dela | MARÉ DE HOJE, MARÉ 8× (2 × 2 × 2 = 8) | whoosh, mar subindo, tick |
| 13,65 | A água entra na rua, volta, e entra de novo. Duas vezes por dia. | rua de bairro litorâneo: a água sobe até os carros, escoa e sobe outra vez; o relógio dá duas voltas e marca as duas marés altas | | whoosh, mar, tick |
| 18,40 | Mais perto, o chão cede. Terremoto de manhã, vulcão de tarde. | de manhã: o asfalto racha, o quadro treme e o poste tomba; corte para o fim de tarde: uma fenda com luz laranja saindo | | estalo, tremor, vulcão |
| 22,75 | A Lua ocupa metade do céu. | os mesmos telhados do começo, a Lua tomando metade do quadro | | baixo crescente |
| 24,83 | Aí a Terra puxa um lado dela mais forte do que ela consegue aguentar. | close na Lua: o lado virado para a Terra estufa (seta longa no lado de perto, curta no de longe) e as rachaduras abrem | | whoosh, estalo |
| 28,63 | A Lua racha e se desmancha num anel de pedras. Ela nunca encosta aqui. | **revelação**: a Lua se abre em blocos que se espalham num anel em volta da Terra | A ~18.000 KM DA TERRA, A LUA SE DESFAZ (LIMITE DE ROCHE) | estilhaço; hit e brilho em "anel" |
| 33,03 | Isso te deixa mais tranquilo? | volta aos telhados do primeiro plano, agora com o anel no lugar da Lua e a rua submersa (emenda no frame 0) | | whoosh |

A revelação (a Lua virando anel) vai de 28,6 s a 31,4 s, nos últimos ~6 s; o anel fecha em 30,4 s.

## Legendas

Frase a frase (`src/video/comum/legendas-frase.tsx`): blocos de no máximo 2 linhas, cortados na vírgula e nos pontos
naturais da fala, nunca juntando duas frases, palavra falada em amarelo, faixa y 1180 a 1390 (área segura).

## Som

Trilha de fundo sintetizada (`scripts/som_lua2.py`, sem amostras de terceiros): Dó menor, 16 compassos a 110,77 BPM
que fecham nos 34,67 s e emendam no começo, com corpo nos médios para não sumir no celular; toca a -20 dB da voz sob a
fala (volume 0,10) e 0,16 nas pausas, sem drop: o trecho mais baixo do vídeo, em janelas de 50 ms, fica em -44 dBFS
(nunca silêncio absoluto). SFX sintetizados (os de `public/sfx/lua`), baixos sob a voz. Mix final: -14,0 LUFS
integrado, pico real -2,6 dBTP.

## Fontes

- Distância média Terra-Lua: cerca de 384.400 km (NASA).
- Maré proporcional a 1/d³: com a distância pela metade, a força de maré fica 2 × 2 × 2 = 8 vezes maior.
- Duas marés altas por dia (a cada ~12 h 25 min).
- Limite de Roche: a cerca de 18.000 km do centro da Terra, a maré da Terra supera a gravidade própria da Lua e ela se
  desfaz num anel de escombros (cálculo para a Lua como corpo fluido, com raios e densidades da NASA).

## Checagem (skill, passo 7; um render só, como pedido)

- [x] frase forte falada no frame 0, com boom; texto do frame 0 com 4 palavras
- [x] sem personagem (pedido do Studio): o frame 0 é a Lua sobre os telhados, com zoom
- [x] nenhuma pergunta no meio; a única é a última frase
- [x] revelação no fim; sem CTA no meio; loop (o último plano é o enquadramento do primeiro)
- [x] legendas frase a frase na área segura
- [x] trilha sem silêncio absoluto; SFX nos cortes, números e revelação
- [x] nenhum número sem fonte
- [x] uma rodada de stills dos beats antes do render; depois do render: folha de contato, quadros em volta de cada
  corte, transcrição, volume, silêncio e duração (áudio e vídeo com 34,667 s)
