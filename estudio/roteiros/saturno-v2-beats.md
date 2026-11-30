# Você pula em Saturno, v2 (beat sheet final)

Skill: `.claude/skills/edicao-shorts-dark` (+ skills oficiais do Remotion). Roteiro novo aprovado pelo Leozin (veio do
Studio); a fala é exatamente a da tabela dele, sem nenhuma palavra trocada. Voz: pt-BR-ThalitaMultilingualNeural
(edge-tts), +8 % em todas as linhas e mesmo tom em todas (pitch +0 Hz, inclusive na pergunta final). Pausas de 150 ms
entre frases do mesmo item e 270 ms entre itens (limite pedido: 300 ms). Nenhuma pergunta no meio.

Arquivo final: `entregas/saturno-v2-final-1080x1920.mp4` (33,07 s, 992 quadros a 30 fps). Capa: `entregas/saturno-v2-capa.jpg`.
Composição `SaturnoV2` (capa `SaturnoV2Capa`) em `src/video/saturno2/`.

## v3 (ajuste pedido pelo Studio)

Arquivo: `entregas/saturno-v3-final-1080x1920.mp4` (32,53 s, 976 quadros), mesma capa (`entregas/saturno-v2-capa.jpg`,
o frame 0 não mudou). Composição `SaturnoV3` (capa `SaturnoV3Capa`), mesmo código de `src/video/saturno2/`.
Só mudou o que foi pedido:

- As três pausas apontadas caíram de 270 ms para 100 ms: "...existe chão." → "No topo das nuvens...", "...qualquer
  núcleo." → "E o planeta..." e "...numa banheira." → "Ainda acha...". A voz é a mesma (os wav saíram idênticos); entre
  o fim de uma fala e o começo da outra ficam agora 156, 171 e 166 ms sem voz (medido com a voz abaixo de -35 dBFS).
- Trilha de fundo nova (`scripts/som_saturno3.py`, sintetizada, sem amostras de terceiros): mesmo clima (Mi menor,
  16 compassos, 118,03 BPM, fecha com o vídeo), mas com corpo nos médios. A da v2 era quase toda grave e perdia 5,8 dB
  num alto-falante de celular (acima de 300 Hz); a nova perde 1,1 dB. Toca a -20 dB da voz sob a fala (volume 0,10) e
  0,16 nas pausas, sem o drop (que deixava 0,3 s de silêncio total antes da revelação). O nível mais baixo do vídeo
  inteiro, em janelas de 50 ms, agora é -40 dBFS (na v2 era silêncio digital).
- A banheira aparece já no começo de "E o planeta que fez isso com você...", logo depois do corte (antes só entrava em
  "boiaria"); Saturno cai nela em "banheira", como antes.
- Mix final: -13,8 LUFS integrado, pico real -1,9 dBTP; áudio e vídeo com 32,533 s.

## Personagem (regra: SEMPRE contrasta com o fundo)

O mesmo rosto do canal (`src/video/personagem/avatar.tsx`), corpo inteiro, só a roupa muda: moletom amarelo saturado
`#FFCC14` (sombra `#E09E00`), calça azul-marinho `#1C2550`, tênis branco, contorno escuro grosso. As nuvens de Saturno
foram dessaturadas para creme acinzentado (`#EEE6D3`, `#D8CBAE`, `#BFAE8A`, `#9A8766`), então o amarelo se separa delas
pela saturação e pelo contorno; nas camadas escuras (pressão) entra a luz de recorte clara `#FFF1B8`.

## Beats

| t (s) | fala exata | cena (o que acontece) | texto na tela | som |
|---|---|---|---|---|
| 0,00 | Você pula em Saturno e o chão nunca chega. | frame 0: rosto em choque (41 % da altura), braços para cima, nuvens creme subindo; depois a câmera abre e acompanha a queda pelas camadas, sem chão | VOCÊ PULA EM SATURNO (frame 0) | boom no frame 0, assobio de queda |
| 2,91 | Porque não existe chão. | Saturno cortado ao meio: metade de fora com as faixas, metade de dentro só com camadas, sem nenhuma linha sólida; o ponto amarelo (você) passa do topo e continua descendo | SEM SUPERFÍCIE (fonte: NASA), rótulos GÁS e LÍQUIDO | whoosh |
| 4,46 | No topo das nuvens, a gravidade é quase a daqui. | personagem no topo das nuvens, balança ao lado marcando 70 "NA TERRA" | SATURNO 10,4 M/S², TERRA 9,8 M/S² | whoosh, tick |
| 7,48 | Setenta quilos viram setenta e quatro. | a câmera fecha na balança: "EM SATURNO", o visor conta de 70 a 74 | 70 → 74 no visor | tick + zoom-punch no 74 |
| 9,96 | Aí o vento te pega. | dentro das camadas, rajada horizontal entra pela esquerda e o personagem inclina | | rajada de vento |
| 11,38 | Quinhentos metros por segundo. | o personagem arrastado de lado | 500 M/S (fonte: NASA, ventos no equador) | tick + punch |
| 13,33 | Mil e oitocentos por hora. | a câmera fecha no personagem arrastado | 1.800 KM/H | tick + punch |
| 15,09 | Cinco vezes o furacão mais forte daqui. | furacão pequeno com seta de 345 km/h ao lado da seta de Saturno, cinco vezes maior | 345 KM/H, 1.800 KM/H, ×5 (fontes: NOAA, NASA) | whoosh, tick |
| 17,78 | Você para de cair e passa a ser arremessado. | a trajetória desce reto e vira quase horizontal; o personagem é jogado de lado | | whoosh, rajada |
| 20,26 | E quanto mais fundo, mais a pressão fecha. | camadas escurecendo, paredes de gás fechando, setas convergindo no personagem | | ronco grave |
| 22,96 | Ela esmaga, derrete e vaporiza. | achata, encolhe escorrendo, vira um brilho chapado e some em baforadas | | estalo, chiado, sopro |
| 25,45 | Muito antes de qualquer núcleo. | o mesmo corte de Saturno: o X (você) logo abaixo do topo, a linha tracejada até o núcleo lá no meio | VOCÊ, NÚCLEO | whoosh, tick no núcleo |
| 27,45 | E o planeta que fez isso com você é tão leve que boiaria numa banheira. | **revelação**: zoom out até Saturno inteiro; em "boiaria" sobe uma banheira comum e Saturno cai nela e boia | MENOS DENSO QUE A ÁGUA (fonte: NASA) | drop da música 0,3 s antes; respingo + hit em "banheira" |
| 31,29 | Ainda acha que dá pra pular? | volta ao primeiro plano: o personagem na beirada de um trampolim, a câmera fecha no rosto e ele pula (emenda no frame 0) | | whoosh, trampolim |

A revelação (a banheira) entra em 29,75 s, nos últimos 3,3 s do vídeo. O último quadro é o mesmo enquadramento do
frame 0 (diferença média de 10,5/255, quase toda do título que entra no frame 0).

## Legendas

Frase a frase (`src/video/comum/legendas-frase.tsx`): cada bloco é uma frase ou um pedaço natural dela (corte na
vírgula e nos pontos marcados), no máximo 2 linhas, nunca junta duas frases, fica na tela até o próximo bloco (sem
piscar nas pausas), palavra falada em amarelo. A primeira frase ("Você pula em Saturno") não se repete embaixo porque já
é o título do frame 0. Faixa y 1180 a 1390 (1290 a 1500 no primeiro e no último plano, abaixo do queixo).

## Som

Trilha sintetizada (`scripts/som_saturno2.py`): Mi menor, 16 compassos a 116,13 BPM que fecham exatamente nos 33,07 s
e emendam no começo; -14 LUFS no arquivo, tocada a 0,3 nas pausas e 0,12 sob a fala (ducking), some 0,3 s antes da
revelação. SFX sintetizados: boom, whoosh, assobio de queda, tick, vento, ronco grave, estalo, chiado, sopro, respingo,
hit e trampolim. Mix final: -13,9 LUFS integrado, pico real -1,7 dBTP; voz em -14 LUFS.

## Fontes

- NASA, Saturno: não tem superfície sólida (gás e líquido, com núcleo de metais e rocha no centro, envolto em hidrogênio
  metálico); ventos de até 500 m/s na região do equador; densidade média menor que a da água ("flutuaria numa banheira").
- NASA (NSSDC, Saturn Fact Sheet): gravidade 10,44 m/s² no nível de 1 bar, contra 9,80 m/s² na Terra (1,065 g).
  70 kg × 1,065 = 74,5: a fala diz "setenta e quatro" e o visor mostra 74, como no roteiro aprovado (arredondado para baixo).
- NOAA / National Hurricane Center (relatório do furacão Patricia, 2015): ventos sustentados de 345 km/h, o furacão
  mais intenso já registrado no Atlântico e no Pacífico Leste. 1.800 / 345 = 5,2, "cinco vezes".
- 500 m/s × 3,6 = 1.800 km/h.

## Checagem (skill, passo 7)

- [x] frase forte falada no frame 0, com boom
- [x] personagem + ação no frame 0 (rosto a 41 %, em choque, caindo)
- [x] texto do frame 0 com 4 palavras, 2 linhas, área segura
- [x] nenhuma pergunta no meio; a única pergunta é a última frase
- [x] revelação nos últimos ~5 s (banheira em 29,75 s de 33,07 s)
- [x] sem CTA no meio; loop (último quadro no enquadramento do frame 0)
- [x] legendas frase a frase na área segura, sem cobrir o rosto
- [x] música com ducking e drop; SFX nos cortes, números e revelação
- [x] nenhum número sem fonte
- [x] stills de cada beat e dos quadros em volta de cada corte, folha de contato do vídeo inteiro
- [x] áudio e vídeo com a mesma duração (33,067 s); transcrição da fala igual ao roteiro
