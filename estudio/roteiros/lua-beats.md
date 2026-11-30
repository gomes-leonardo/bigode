# A Lua está vindo (beat sheet final)

Skill: `.claude/skills/edicao-shorts-dark` (+ skills oficiais do Remotion). Roteiro novo aprovado pelo Leozin (veio do
Studio), no lugar do roteiro antigo da Lua (produção antiga parada). A fala é exatamente a da tabela dele, sem nenhuma
palavra trocada. Voz: pt-BR-ThalitaMultilingualNeural (edge-tts), +8 % em todas as linhas e mesmo tom em todas (pitch
+0 Hz, inclusive na pergunta final). Pausas de 150 ms entre frases do mesmo item e 230 ms entre itens (limite: 300 ms).
Nenhuma pergunta no meio.

Pronúncia: sozinhas, "Litoral some." saía com fonética de inglês e "A crosta entorta junto." com fonética de espanhol (a
voz multilíngue escolhe o idioma pela frase). As duas foram geradas dentro de uma frase em português e recortadas a
partir da primeira palavra ("Pouco a pouco, litoral some." e "Aí, a crosta entorta junto."): o que se ouve é só o texto
do roteiro, conferido por detecção de idioma (pt 0,97 e 0,99) e transcrição.

Arquivo final: `entregas/lua-final-1080x1920.mp4` (36,8 s, 1104 quadros a 30 fps). Capa: `entregas/lua-capa.jpg`.
Composição `Lua` (capa `LuaCapa`) em `src/video/lua/`.

## Personagem (regra: SEMPRE contrasta com o fundo)

O mesmo rosto do canal (`src/video/personagem/avatar.tsx`), só a roupa muda: jaqueta ciano `#14D4EC` (sombra
`#0A9DB3`), calça azul-marinho, tênis branco, contorno escuro. Contra a Lua cinza, o céu azul-noite, os prédios escuros e
o mar, o ciano é a cor mais clara e saturada do quadro; nos planos abertos e debaixo d'água entra a luz de recorte clara
`#D4F8FF`. Expressões: choque (frame 0), medo, esperança (o anel no fim) e olhos fechados (debaixo d'água).

## Beats

| t (s) | fala exata | cena (o que acontece) | texto na tela | som |
|---|---|---|---|---|
| 0,00 | Se a Lua caísse na Terra, o impacto seria a parte boa. | frame 0: rosto em choque (41 % da altura) com a Lua enorme atrás; a câmera abre: a Lua grande e baixa sobre a cidade, o personagem parado na rua olhando | A LUA ESTÁ VINDO (frame 0) | boom no frame 0, baixo crescente |
| 3,35 | Porque ele nunca ia acontecer. | a trajetória da Lua é desenhada em espiral e para antes da Terra; o IMPACTO é riscado | IMPACTO (riscado) | whoosh, tick |
| 5,32 | Maré é uma força que cresce com o cubo da distância. | a fórmula se monta: MARÉ ∝ 1/d³; três cubinhos caem e empilham; d = distância entre Terra e Lua | MARÉ ∝ 1/d³ | whoosh |
| 8,30 | Corta a distância pela metade, e a maré fica oito vezes mais forte. | a régua entre Terra e Lua perde a metade (cai girando) e a Lua chega mais perto; a onda cresce de 1 para 8 | d → d/2, MARÉ 1× a 8× | tick no corte e no 8 |
| 12,44 | O oceano inteiro começa a subir atrás dela. | mapa-múndi: a água se acumula embaixo da Lua (anéis de nível e setas da água correndo para lá) e vai atrás dela | | whoosh, mar subindo |
| 15,28 | Litoral some. | cidade costeira: o mar sobe e cobre os prédios | 1× | whoosh, mar |
| 16,46 | E não uma vez: toda vez que ela passa por cima. | a Lua passa por cima de novo e de novo; o mar sobe e desce a cada passagem | 2×, 3×, 4× | tick a cada passagem |
| 19,29 | A crosta entorta junto. | Terra cortada ao meio, esticando na direção da Lua; as rachaduras da crosta acendem | | whoosh, estalo |
| 20,97 | Terremoto e vulcão viram rotina. | o quadro treme; os vulcões da borda entram em erupção e repetem | | tremor, vulcão |
| 23,23 | Aí, a uns dezoito mil quilômetros, a Terra vence. | o círculo do limite de Roche aparece em volta da Terra; a régua marca 18.000 km; a Lua estica e começa a rachar | 18.000 KM (limite de Roche, do centro da Terra) | whoosh, tick, estalo |
| 26,87 | Ela despedaça a Lua antes de encostar nela. | **revelação**: a Lua se abre em escombros que correm pela órbita | | drop da música 0,3 s antes; estilhaço |
| 29,50 | E a Lua vira um anel. | os escombros fecham um anel em volta da Terra | | hit + brilho em "anel" |
| 31,09 | A gente nunca chega no impacto. | o personagem submerso, a cidade inundada lá embaixo, o anel no céu acima da superfície | | whoosh, bolhas |
| 32,95 | Já morreu na maré. | a câmera fecha nele, de olhos fechados, à deriva | | bolhas |
| 34,35 | Você preferia ver o anel, ou não ver nada? | volta ao primeiro plano, agora com o anel no céu no lugar da Lua: plano aberto na rua e a câmera fecha até o enquadramento do frame 0 (loop) | | whoosh |

A revelação (a Lua despedaçada virando anel) começa em 26,9 s e o anel fecha em 30,4 s. O roteiro aprovado tem mais três
frases depois do anel (6,2 s de fala com as pausas), então ele fica nos últimos 6,4 s, o mais tarde possível sem mudar o
texto nem acelerar a voz além dos +8 %. O último plano repete o enquadramento do frame 0 com o anel no lugar da Lua, como
pedido (o loop é de enquadramento e de história, não de imagem idêntica).

## Legendas

Frase a frase (`src/video/comum/legendas-frase.tsx`): cada bloco é uma frase ou um pedaço natural dela (corte na
vírgula, nos dois-pontos e nos pontos marcados), no máximo 2 linhas, nunca junta duas frases, fica na tela até o próximo
bloco (sem piscar nas pausas), palavra falada em amarelo. Faixa y 1180 a 1390 (1290 a 1500 no primeiro e no último plano,
abaixo do queixo); a legenda não cobre o rosto nem a Lua.

## Som

Trilha sintetizada (`scripts/som_lua.py`): Dó menor, 16 compassos a 104,35 BPM que fecham exatamente nos 36,8 s e
emendam no começo; -14 LUFS no arquivo, tocada a 0,3 nas pausas e 0,12 sob a fala (ducking), some 0,3 s antes da
revelação. SFX sintetizados: boom, whoosh, baixo crescente, tick, onda, estalo, tremor, estilhaço, hit, brilho e bolhas,
baixos sob a voz (a primeira onda entra só depois de "Litoral some"). Mix final: -13,9 LUFS integrado, pico real
-2,0 dBTP; voz em -14 LUFS.

## Fontes e números

- Força de maré proporcional a 1/d³ (lei da gravitação de Newton: a diferença da atração entre os dois lados da Terra
  cai com o cubo da distância). Na tela: MARÉ ∝ 1/d³. Metade da distância: 2 × 2 × 2 = 8 vezes mais maré.
  Observação: a fala aprovada diz "cresce com o cubo da distância"; o certo é com o inverso do cubo (cresce quando a
  distância diminui). O texto não foi mudado; a fórmula na tela é a correta.
- Limite de Roche da Lua como corpo fluido (deformável): d = 2,44 × R da Terra × (densidade da Terra / densidade da
  Lua)^(1/3) = 2,44 × 6.371 km × (5,51 / 3,34)^(1/3) ≈ 18.400 km, medido do centro da Terra ("uns dezoito mil
  quilômetros"). Como corpo rígido seria ~9.500 km. Raios e densidades: NASA (Earth e Moon Fact Sheets).
- Marés da crosta (marés terrestres) existem hoje: o chão sobe e desce algumas dezenas de centímetros por dia; com a
  Lua muito mais perto elas crescem pela mesma regra de 1/d³.
- Mapa-múndi: Natural Earth 1:110m (domínio público), via world-atlas.

## Checagem (skill, passo 7)

- [x] frase forte falada no frame 0, com boom
- [x] personagem + ação no frame 0 (rosto a 41 %, em choque, a Lua enorme atrás)
- [x] texto do frame 0 com 4 palavras, 2 linhas, área segura
- [x] nenhuma pergunta no meio; a única pergunta é a última frase
- [x] revelação no fim (anel em 30,4 s de 36,8 s; ver a nota acima)
- [x] sem CTA no meio; loop (último plano no enquadramento do frame 0, com o anel)
- [x] legendas frase a frase na área segura, sem cobrir o rosto nem a Lua
- [x] música com ducking e drop; SFX nos cortes, números e revelação
- [x] nenhum número sem fonte
- [x] stills de cada beat e dos quadros em volta de cada corte, folha de contato do vídeo inteiro
- [x] áudio e vídeo com a mesma duração (36,800 s); transcrição da fala igual ao roteiro
