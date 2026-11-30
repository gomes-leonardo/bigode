# E se você pulasse em SATURNO? (beat sheet final)

Skill: `.claude/skills/edicao-shorts-dark` (+ skills oficiais do Remotion). Canal "Já imaginou se?" (curiosidades
what-if em pt-BR, público 16–30, tom curioso e direto). Voz: pt-BR-ThalitaMultilingualNeural (edge-tts), base +8 %.
Roteiro, gancho e fechamento fechados pelo Leo; a fala é exatamente a da tabela dele (nenhuma palavra ajustada).
Arquivo final: `entregas/saturno-final-1080x1920.mp4` (30,0 s). Composição `Saturno` em `src/video/saturno/`.

## Ganchos (pesquisa já fechada; escolhido: 3)

| | tipo | frase | nota |
|---|---|---|---|
| 1 | pergunta direta | "E se você pulasse em Saturno agora?" | guardar para teste A/B |
| 2 | contraste | "Saturno flutuaria numa banheira. Então você também flutuaria?" | guardar para teste A/B |
| **3** | **consequência** | **"Você pulou em Saturno. Cadê o chão?"** | **escolhido: já entra na ação e abre a pergunta sem entregar a revelação** |

Por quê (pesquisa do Leo): "pular em Saturno" é o tema outlier (TikTok @whatifshow, 10 M views, 04/11/2026; Short do
What If de 09/11/2026 com 911.758 views, ~19× a mediana recente do canal). "Saturno no lugar da Lua" ficou fraco
(Short do What If com 2,5 mil views). O melhor vídeo deste canal foi "todo mundo pulando" (84 % de duração média):
corpo humano + visual concreto. Teste A/B: trocar só a frase do gancho, mantendo imagem, texto e edição.

## Personagem (regra: o personagem SEMPRE contrasta com o fundo)

Humanizado (o mesmo rosto do canal desde a bomba no Sol), agora de corpo inteiro: jovem adulto, rosto humano claro
(olhos com íris, sobrancelhas, nariz, boca, orelhas), braços e pernas articulados (`src/video/saturno/avatar.tsx`).
Saturno é ocre, dourado, creme e bege, então nada disso no corpo:

| parte | cor |
|---|---|
| pele | morena natural de fundo avermelhado `#8A5440` (sem tom amarelado), sombra `#6B3E2E` |
| cabelo e sobrancelhas | preto azulado `#12141F`, mechas `#3A4472` |
| moletom com capuz | violeta elétrico `#7B3FF2`, sombra `#5A28C8` |
| calça | azul-marinho `#1C2550` |
| tênis | branco com sola marinho |
| contorno | `#07080C`, grosso |
| luz de recorte (aro) | `#C9D8FF`: contorno claro e frio em volta da silhueta nas camadas escuras (vento, pressão), para o contraste continuar quando o fundo escurece |

Expressões: choque (frame 0 e fim), esperança (boiando), pânico (queda), aperto (esmagado). No frame 0 o rosto (do topo
do cabelo ao queixo) tem ~780 px = 41 % da altura, já em choque; os braços para cima saem do quadro (o pulo). Folha do
personagem: still `SaturnoAvatar`.

## Beat sheet (tempos reais da narração montada; 30,0 s = 900 quadros a 30 fps)

| t (s) | fala exata | cena (o que ACONTECE na tela) | texto na tela | som |
|---|---|---|---|---|
| 0,00–2,92 | Você pulou em Saturno. / Cadê o chão? | Frame 0: o personagem no pulo, rosto em choque (41 % da altura), braços para cima saindo do quadro; embaixo, o topo das nuvens de Saturno subindo (3 camadas em parallax), sem chão; os anéis num arco alto no céu; riscos de velocidade; zoom-in lento + tremida; zoom-punch em "Cadê o chão?" | CADÊ O CHÃO? | boom no frame 0 + voz no ar |
| 2,92–5,35 | A gravidade no topo é quase a da Terra. | Corte: Terra × Saturno lado a lado, o personagem no ar acima de cada um (sem chão nos dois); no "quase" as setas da gravidade crescem quase do mesmo tamanho | QUASE A DA TERRA (FONTE: NASA) | whoosh no corte; tick no "quase" |
| 5,35–8,06 | E Saturno até flutuaria numa banheira. | Saturno cai numa banheira de pés (vista de lado) e boia: respingo, a metade de baixo some dentro d'água (metáfora da NASA) | — | whoosh; respingo na "banheira" |
| 8,06–11,29 | Então você também flutuaria, certo? (+ respiro) | O personagem de boia no topo das nuvens, as pernas afundadas na nuvem, remando com os braços, confiante; no respiro, um pulinho e os braços abertos | VOCÊ TAMBÉM FLUTUARIA? | música segue (leve hold) |
| 11,29–14,86 | Não. / Você atravessa as nuvens e continua caindo. | Corte seco: a boia estoura e ele afunda; as faixas da atmosfera passam subindo, uma faixa de nuvem atravessa na frente dele; o chão nunca aparece | CONTINUA CAINDO | hit no "Não"; queda (assobio descendo) |
| 14,86–19,84 | O vento chega a mil e oitocentos quilômetros por hora. / E quanto mais fundo, pior. | Riscos de vento arrastam as faixas e o personagem (gira, é empurrado); as faixas escurecem; no "quanto mais fundo" as paredes de gás fecham dos lados e zoom-punch no "pior" | 1.800 KM/H (FONTE: NASA, 500 M/S NO EQUADOR) | whoosh no corte; vento; tick no "mil" |
| 19,84–21,24 | E o núcleo? | Corte de Saturno: "VOCÊ" é um pontinho no topo e a linha tracejada desce até o núcleo, lá no fundo; a câmera desce um pouco | E O NÚCLEO? | whoosh; drop (música some 0,3 s) antes da revelação |
| 21,24–26,86 | Não tem chão. / A pressão esmaga e vaporiza você, muito antes dele. | Revelação: zoom-punch; gás denso escuro, as paredes fecham, setas da pressão por todos os lados; no "esmaga" ele achata (e zoom-punch), no "vaporiza" vira baforadas de gás; no "muito antes dele", o corte de Saturno com um X logo abaixo do topo e o núcleo bem longe | NÃO TEM CHÃO | hit grave na revelação |
| 26,86–30,00 | Você pularia em qual planeta? | Volta ao pulo do frame 0 com a pergunta na tela; zoom-punch no "planeta"; o último quadro emenda no frame 0 (só o texto de baixo muda) | VOCÊ PULARIA EM QUAL? | whoosh no corte; a música fecha o 16º compasso e emenda no boom do frame 0 |

Contagem: 70 palavras; a frase mais longa tem 10. A fala termina em 28,62 s; a pergunta fica 1,4 s na tela antes do
loop. Perguntas e ganchos abertos em 1,8 s ("Cadê o chão?"), 8,1 s ("…certo?"), 12,0 s ("…continua caindo"), 17,9 s
("E quanto mais fundo, pior"), 19,8 s ("E o núcleo?") e 26,9 s (pergunta final). Resposta principal ("Não tem chão.
A pressão esmaga e vaporiza você, muito antes dele.") de 21,2 a 26,6 s, logo antes da pergunta de comentário, como na
tabela do Leo (25–30 s num vídeo de 33 s); nada dela aparece antes. Sem CTA no meio.

Texto na tela e legenda não se repetem: a legenda para logo antes da palavra que a manchete mostra ("quase",
"continua", "mil") e some nas linhas que já estão inteiras na tela ("Cadê o chão?", "Então você também flutuaria,
certo?", "E o núcleo?", "Não tem chão.", a pergunta final).

## Narração linha a linha (edge-tts, sem SSML: rate, pitch e volume por chamada)

| # | linha | rate | pitch | volume | pausa depois | começa em |
|---|---|---|---|---|---|---|
| 0 | Você pulou em Saturno. (gancho) | +12% | +0Hz | +0% | 300 ms | 0,00 s |
| 1 | Cadê o chão? (gancho, pergunta) | +12% | +10Hz | +0% | 300 ms | 1,80 s |
| 2 | A gravidade no topo é quase a da Terra. | +8% | +0Hz | +0% | 150 ms | 2,92 s |
| 3 | E Saturno até flutuaria numa banheira. | +8% | +0Hz | +0% | 300 ms | 5,35 s |
| 4 | Então você também flutuaria, certo? | +8% | +10Hz | +0% | 1000 ms (leve hold) | 8,06 s |
| 5 | Não. (ênfase) | −10% | −10Hz | +10% | 300 ms | 11,29 s |
| 6 | Você atravessa as nuvens e continua caindo. | +8% | +0Hz | +0% | 300 ms | 12,03 s |
| 7 | O vento chega a mil e oitocentos quilômetros por hora. | +8% | +0Hz | +0% | 150 ms | 14,86 s |
| 8 | E quanto mais fundo, pior. | +8% | +0Hz | +0% | 300 ms | 17,87 s |
| 9 | E o núcleo? | +8% | +10Hz | +0% | 700 ms (antes da revelação) | 19,84 s |
| 10 | Não tem chão. (revelação) | −10% | −10Hz | +0% | 300 ms | 21,24 s |
| 11 | A pressão esmaga e vaporiza você, muito antes dele. (revelação) | −10% | −10Hz | +0% | 300 ms | 22,57 s |
| 12 | Você pularia em qual planeta? | +8% | +10Hz | +0% | fim (loop) | 26,86 s |

Notas da voz:
- "Não." sozinho e "E o núcleo?" são linhas curtas: a voz Thalita é multilíngue e escolhe o idioma pela frase (na bomba
  no Sol, "cinquenta megatons" saiu com fonética de inglês). As duas são geradas dentro de uma frase em português
  ("Não. Você atravessa as nuvens." / "E o núcleo? Ele fica bem lá no fundo.") e recortadas até a palavra
  (`recorta_ate` em linhas.json, scripts/monta_linhas.py). A transcrição do mp4 final lê "Não." e "E o núcleo?".
- Pausas na regra (vírgula 150, ponto 300, antes da revelação 700). Para chegar aos 30 s pedidos sem mudar fala nem
  rate, o "leve hold" da linha 4 virou 1 s e as duas linhas da revelação usam −10 % (dentro da faixa −5 a −10 %).
- Cada linha nasceu com WordBoundary, silêncio cortado no começo (−45 dBFS) e a voz inteira normalizada em −14 LUFS
  com pico −1,5 dBTP; o frame 0 já tem a primeira palavra.

## Fontes (só estas)

- NASA, Saturn: Facts — https://science.nasa.gov/saturn/facts/ : sem superfície sólida; pressão e temperatura esmagam,
  derretem e vaporizam qualquer nave que tente entrar; única densidade média menor que a da água ("flutuaria numa
  banheira"); ventos de 500 m/s na região do equador = 1.800 km/h (500 × 3,6).
- NASA Saturn Fact Sheet — https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html : gravidade no nível de
  1 bar 11,19 m/s² contra 9,82 da Terra (valor da pesquisa do Leo); densidade 687 kg/m³. No vídeo a gravidade é só
  "quase a da Terra", sem número na tela.
- NASA/IPAC Cool Cosmos — https://coolcosmos.ipac.caltech.edu/ask/118-If-I-stood-on-Saturn-would-I-sink- : quem
  tentasse ficar no topo afundaria na atmosfera e seria esmagado pela pressão muito antes de qualquer "chão".

Os três sites estão bloqueados na rede deste ambiente de produção (não abriram daqui); os fatos e números são os da
pesquisa entregue. O único número na tela é 1.800 KM/H.

## Checagem antes do render final (seção 7 da skill)

- Stills: frame 0, um por beat e 2 quadros em volta de cada corte (87–89, 160–162, 241–243, 338–340, 360–362, 445–447,
  594–596, 636–638, 762–764, 805–807 e 898–899 → 0). Folha de contato do mp4 final (`entregas/saturno-folha-contato.png`,
  1 quadro por segundo) e o vídeo inteiro a 3 quadros por segundo.
- Corrigido nessa checagem: anéis que passavam atrás da cabeça como uma barra (viraram um arco alto no céu); Saturno
  como chão firme na comparação da gravidade (agora os dois personagens estão no ar); banheira que parecia uma tigela;
  uma faixa de nuvem que cobria o quadro inteiro e sumia com o personagem (virou uma faixa só); 2–3 quadros quase
  vazios no corte da gravidade (os painéis aparecem desde o primeiro quadro); legenda repetindo a palavra da manchete;
  mechas de "cabelo ao vento" que pareciam chifres e riscos de velocidade em cima da cabeça; efeito de vento mudo
  (NaN no script de som).
- Nenhuma faixa cinza, glitch, barra, fundo morto ou artefato no vídeo inteiro.

- [x] frase forte falada no quadro 0 ("Você pulou em Saturno." começa em 0,00 s, com o boom)
- [x] personagem + ação no quadro 0 (rosto em choque com 41 % da altura, no pulo, nuvens subindo, sem chão)
- [x] texto ≤ 6 palavras ("CADÊ O CHÃO?", "QUASE A DA TERRA", "VOCÊ TAMBÉM FLUTUARIA?", "CONTINUA CAINDO", "1.800 KM/H",
  "E O NÚCLEO?", "NÃO TEM CHÃO", "VOCÊ PULARIA EM QUAL?")
- [x] pergunta nova a cada 6–8 s (1,8 / 8,1 / 12,0 / 17,9 / 19,8 / 26,9 s)
- [x] revelação no fim: 21,2–26,6 s, logo antes da pergunta de comentário (como na tabela); nada dela antes
- [x] sem CTA no meio; fim com "Você pularia em qual planeta?" falada e escrita
- [x] loop (último quadro = frame 0 fora da faixa de baixo: 0,6 % dos pixels mudam; a trilha de 16 compassos fecha em 30 s)
- [x] legendas na área segura (y ≈ 1250; 1340 no gancho, abaixo do queixo; blocos de até 17 letras; nunca no rosto nem
  no planeta)
- [x] música com ducking (0,3 / 0,12) e drop de 0,3 s antes da revelação
- [x] SFX nos cortes (whoosh), nos números (tick), no "Não." e na revelação (hit), na banheira, na queda e no vento
- [x] nenhum número sem fonte
- [x] personagem contrasta com o fundo em todas as cenas (aro de luz nas camadas escuras)

Arquivo final: 1080x1920, 30 fps, H.264 High, AAC 48 kHz estéreo; vídeo 30,000 s (900 quadros), áudio 30,016 s (o AAC
fecha em blocos de 21 ms); mixagem −14,1 LUFS integrado, pico verdadeiro −2,1 dBTP. Transcrição do áudio final bate com
o roteiro.
