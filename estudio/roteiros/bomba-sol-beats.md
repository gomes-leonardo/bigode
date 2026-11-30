# Já imaginou se jogássemos uma bomba nuclear no Sol? (beat sheet, v4)

Skill: `.claude/skills/edicao-shorts-dark`. Canal "Já imaginou se?" (curiosidades what-if em pt-BR, público 16–30,
tom curioso e direto). Voz: pt-BR-ThalitaMultilingualNeural (edge-tts), base +8 %.

v2 (revisão do Leozin: "não prende o suficiente"): personagem azul em todas as cenas, sem a faixa cinza na cena da
Tsar Bomba, gancho novo e final com a pergunta "Qual explosão você jogaria no Sol?". A v1 continua em
`entregas/bomba-final-1080x1920.mp4`.

v3: personagem humanizado (pele morena, cabelo castanho, moletom azul), mesma fala, cenas e áudio da v2. A v2 continua
em `entregas/bomba-final-v2-1080x1920.mp4`.

v4: "megatons" saía com sotaque de inglês e "Qual explosão você jogaria no Sol?" não fazia sentido (não se joga uma
explosão, se joga uma coisa). A ênfase "cinquenta megatons." agora é gerada dentro da frase inteira e recortada (ver
Narração), e o fim virou "O que você jogaria no Sol?". Vídeo de volta a 32,0 s. A v3 continua em
`entregas/bomba-final-v3-1080x1920.mp4`; a capa da v3 vale para a v4 (o frame 0 não mudou).

## Personagem (vale para todas as cenas e para a capa)

Regra: **o personagem sempre contrasta com o fundo.** O fundo deste vídeo é o Sol (amarelo/laranja) ou o espaço
(preto). Desde a v3 o personagem é humanizado (pessoa, não boneco), com tons escolhidos para contrastar com os dois:

| parte | cor | por que |
|---|---|---|
| pele (rosto, orelhas, pescoço, mãos) | morena média `#A8693F`, sombra `#86502D` | bem mais escura que o Sol e bem mais clara que o espaço |
| cabelo e sobrancelhas | castanho-escuro `#2B1E17`, mechas `#5B4031` | as mechas mais claras desenham o cabelo em cima do preto |
| olhos | brancos, íris castanha, pupila preta, brilho branco | proporção humana, sem olho de desenho |
| moletom com capuz e cordões | azul `#2F55D4`, sombra `#2141A8`, cordões brancos | cor fria contra o Sol |
| contorno | preto `#07080C`, grosso (8 a 10 px na escala 1) | separa o personagem de qualquer fundo |

Expressões: choque (mãos espalmadas nas bochechas, braços erguidos, boca aberta com dentes, sobrancelhas no alto,
gota de suor), desconfiado (pálpebras baixas, uma sobrancelha erguida, boca torta) e impressionado (olhos arregalados,
boca em "o").

Nunca pele clara ou amarelada em cima do Sol sem contorno: na v1 o personagem era amarelo e sumia no Sol. A v2 usou
pele azul (contrastava, mas não parecia gente). As cores ficam em `PERSONAGEM` (src/video/bomba/tema.ts) e nenhum
componente pinta o personagem fora dali. Tons de pele e cabelo são naturais e não contam na paleta de 3 cores
(amarelo, vermelho e azul). Antes do render, conferir num still de cada cena com o personagem (frame 0, "Parece
muito?", revelação, final e capa) que ele se destaca do fundo e que a legenda não cobre o rosto. No gancho, onde o
rosto é grande e o zoom-punch o aproxima da legenda, a legenda desce 80 px.

## Ganchos (3 alternativas; escolhido: B)

| | tipo | frase falada no frame 0 | por que |
|---|---|---|---|
| A | pergunta direta | "E se a gente jogasse a maior bomba da história no Sol?" | repete o título; guardar para teste A/B |
| **B** | **contraste** | **"Essa é a maior bomba que a humanidade já explodiu." / "E no Sol?"** | afirmação direta e verdadeira (Tsar Bomba); "essa" aponta para a bomba que já está voando na tela e casa com o texto "O SOL ENGOLIRIA ISSO?"; a resposta fica para o fim. Superlativo é o gancho do maior outlier da pesquisa (38,6x) |
| C | consequência absurda | "A maior bomba da história virou só um clarão no Sol." | entrega a resposta no primeiro segundo (a curva cai); guardar para teste A/B |

Gancho da v1, trocado por ser fraco: "Aqui, a maior explosão da história." Teste A/B: mudar só a frase do gancho,
mantendo imagem, texto e edição.

## Beat sheet (tempos reais da narração montada; vídeo de 32,0 s = 960 quadros a 30 fps)

| t (s) | fala exata | cena (o que ACONTECE na tela) | texto na tela (≤ 6 palavras) | som |
|---|---|---|---|---|
| 0,00–2,80 | Essa é a maior bomba que a humanidade já explodiu. | Frame 0: personagem em choque (mãos espalmadas no rosto, ~50 % da altura) olhando a bomba que voa com rastro de fogo para o Sol gigante; tremida curta e zoom-in lento; linhas de velocidade a partir de 1 s | O SOL ENGOLIRIA ISSO? | boom grave no frame 0; música entra |
| 2,80–3,72 | E no Sol? | mesma cena, zoom-punch na pergunta | O SOL ENGOLIRIA ISSO? | — |
| 3,72–7,61 | A bomba viajaria 150 milhões de quilômetros até lá. | Corte: Terra à esquerda, a bomba percorre a trajetória tracejada até o Sol; contador de km sobe; Vênus e Mercúrio aparecem no caminho | 150 MILHÕES DE KM | whoosh no corte; tick no "150" |
| 7,61–9,08 | E se chegasse inteira? | O Sol enche a tela por baixo, a bomba descendo por cima | — | whoosh |
| 9,08–12,53 | Dentro do Sol caberiam 1,3 milhão de Terras. | Escala Terra × Sol: zoom-out a partir da Terra (um pontinho) até o disco inteiro do Sol; o rótulo "TERRA" entra no fim do zoom; no "milhão" o disco se enche de Terrinhas | 1,3 MILHÃO DE TERRAS | whoosh; tick no "milhão" |
| 12,53–15,88 | A Tsar Bomba tinha / cinquenta megatons. | Céu com estrelas e chão preto, sem faixa cinza: a Tsar Bomba (1961) entra; no "cinquenta megatons" zoom-punch e o cogumelo sobe sobre uma cidade | TSAR BOMBA 1961 / 50 MEGATONS | whoosh; tick no "cinquenta" |
| 15,88–17,09 | Parece muito? | O cogumelo encolhe; o personagem entra desconfiado pela esquerda | — | whoosh |
| 17,09–21,26 | O Sol solta isso quase 2 bilhões de vezes / por segundo. | Ícones de cogumelo saindo do Sol sem parar; no "por segundo" zoom-punch com cronômetro de 1 s | ≈ 2 BILHÕES / POR SEGUNDO | whoosh; tick no "2"; hit no zoom-punch |
| 21,26–24,96 | E se fossem todas as 12 mil bombas nucleares do planeta? | A Terra solta um enxame de bombas que voa até o Sol | 12 MIL BOMBAS | whoosh; tick no "12"; drop (música some 0,3 s) antes da revelação |
| 24,96–26,82 | Só um clarão minúsculo. | Revelação: zoom-punch; um clarão pequenininho na superfície do Sol, que fica enquanto ela fala e some | — | hit na revelação |
| 26,82–30,10 | E o Sol engoliria tudo, sem nem perceber. | O Sol segue igual; o personagem entra impressionado (pele morena e moletom azul em cima do amarelo) | NEM PERCEBERIA | — |
| 30,10–32,00 | O que você jogaria no Sol? | Corte de volta à cena do frame 0, com a pergunta no lugar do título; no loop o título volta e a cena continua (o último quadro emenda no primeiro) | O QUE VOCÊ JOGARIA NO SOL? (a legenda não repete) | whoosh; a música fecha o 16º compasso e emenda no começo |

Contagem: 81 palavras; a frase mais longa tem 11. A fala termina em 31,62 s.
Perguntas e ganchos abertos em 2,8 s ("E no Sol?"), 7,6 s ("E se chegasse inteira?"), 12,5 s ("A Tsar Bomba
tinha…", que abre o "quanto?"), 15,9 s ("Parece muito?"), 21,3 s ("E se fossem todas…?") e 30,1 s ("O que você
jogaria no Sol?"). Resposta principal ("o Sol engoliria tudo, sem nem perceber") aos 26,8 s, 5,2 s antes do fim,
porque a pergunta final (pedida na revisão, no lugar de "Outra?") ocupa os últimos 1,9 s. Sem CTA no meio. A pergunta
final emenda no gancho: "O que você jogaria no Sol? / Essa é a maior bomba que a humanidade já explodiu."

## Narração linha a linha (edge-tts, sem SSML: rate, pitch e volume por chamada)

| # | linha | rate | pitch | volume | pausa depois | começa em |
|---|---|---|---|---|---|---|
| 0 | Essa é a maior bomba que a humanidade já explodiu. (gancho) | +12% | +0Hz | +0% | 150 ms | 0,00 s |
| 1 | E no Sol? | +8% | +10Hz | +0% | 300 ms | 2,80 s |
| 2 | A bomba viajaria 150 milhões de quilômetros até lá. | +8% | +0Hz | +0% | 300 ms | 3,72 s |
| 3 | E se chegasse inteira? | +8% | +10Hz | +0% | 300 ms | 7,61 s |
| 4 | Dentro do Sol caberiam 1,3 milhão de Terras. (lido "um milhão e trezentas mil") | +8% | +0Hz | +0% | 300 ms | 9,08 s |
| 5 | A Tsar Bomba tinha | +8% | +0Hz | +0% | 0 (cola na ênfase) | 12,53 s |
| 6 | cinquenta megatons. (ênfase; gerada dentro de "A Tsar Bomba tinha cinquenta megatons." e recortada a partir de "cinquenta") | −10% | +0Hz | +10% | 300 ms | 13,90 s |
| 7 | Parece muito? | +8% | +10Hz | +0% | 300 ms | 15,88 s |
| 8 | O Sol solta isso quase 2 bilhões de vezes | +8% | +0Hz | +0% | 0 (cola na ênfase) | 17,09 s |
| 9 | por segundo. (ênfase) | −10% | +0Hz | +10% | 300 ms | 19,82 s |
| 10 | E se fossem todas as 12 mil bombas nucleares do planeta? | +8% | +10Hz | +0% | 500 ms (antes da revelação) | 21,26 s |
| 11 | Só um clarão minúsculo. (revelação) | −5% | −5Hz | +0% | 200 ms | 24,96 s |
| 12 | E o Sol engoliria tudo, sem nem perceber. (revelação) | −5% | +0Hz | +0% | 300 ms | 26,82 s |
| 13 | O que você jogaria no Sol? | +8% | +10Hz | +0% | fim (loop) | 30,10 s |

Mudanças da v2 na fala:
- gancho novo (linha 0);
- "Digamos que fosse a Tsar Bomba:" virou "A Tsar Bomba tinha" (o gancho já diz que é a maior bomba, então o
  "digamos" ficou sem sentido);
- "Outra?" virou "Qual explosão você jogaria no Sol?";
- para caber em ~32 s com a pergunta final, que é mais longa: "O Sol é tão grande que caberiam nele 1,3 milhão de
  Terras." virou "Dentro do Sol caberiam 1,3 milhão de Terras." (mesma fonte), e três pausas voltaram ao padrão da
  skill (400 para 300 ms depois de "E no Sol?" e de "por segundo."; 600 para 500 ms antes da revelação).
As outras linhas são os mesmos arquivos da v1. Voz montada em −14 LUFS, pico −1,5 dBTP.

Mudanças da v4 na fala:
- "cinquenta megatons." saía com fonética de inglês. A voz Thalita é multilíngue e escolhe o idioma pela frase: a
  linha curta de ênfase, sozinha, caía no inglês (o Whisper dava 100 % inglês, até para "cinquenta megatoneladas" e
  para "megatôns" com acento). Gerada dentro da frase inteira "A Tsar Bomba tinha cinquenta megatons." (com o rate e o
  volume da ênfase) e recortada a partir de "cinquenta" (`recorta_de` em linhas.json, scripts/monta_linhas.py), dá
  93 a 96 % português na mesma medida; a legenda continua "CINQUENTA" / "MEGATONS.";
- "Qual explosão você jogaria no Sol?" virou "O que você jogaria no Sol?";
- vídeo de volta a 32,0 s (a fala termina em 31,6 s) e trilha de volta a 120 BPM.

Na v1, depois de ouvir e transcrever (faster-whisper) cada linha: "No Sol?" virou "E no Sol?" (a transcrição ouvia
"Não só?"); "Um clarão minúsculo." a −10Hz saiu abafado e virou "Só um clarão minúsculo." a −5Hz; "ogivas" virou
"bombas nucleares" (a SIPRI conta ogivas; na fala ficou o termo comum).

## Fontes de cada número

- 150 milhões de km (distância média Terra–Sol, 1 UA = 149.597.870,7 km): NASA/JPL, https://ssd.jpl.nasa.gov/glossary/au.html
- 1,3 milhão de Terras caberiam dentro do Sol: NASA, https://science.nasa.gov/sun/facts
- Tsar Bomba, 1961, a maior explosão já feita pelo ser humano, cerca de 50 megatons: Britannica, https://www.britannica.com/topic/Tsar-Bomba ; Atomic Heritage Foundation, https://ahf.nuclearmuseum.org/ahf/history/tsar-bomba/
- "quase 2 bilhões de vezes por segundo": conta com fontes. Luminosidade do Sol = 382,8 × 10^24 J/s (NASA, Sun Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html). 50 megatons = 50 × 4,184 × 10^15 J = 2,09 × 10^17 J. 3,828 × 10^26 ÷ 2,09 × 10^17 ≈ 1,83 bilhão por segundo.
- 12 mil bombas nucleares (12.241 ogivas em janeiro de 2025): SIPRI Yearbook 2025, https://www.sipri.org/media/press-release/2025/nuclear-risks-grow-new-arms-race-looms-new-sipri-yearbook-out-now
- "o Sol engoliria tudo": mesmo supondo, por exagero, que cada uma das 12.241 ogivas tivesse 50 megatons, o total (2,6 × 10^21 J) é o que o Sol solta em cerca de 7 milionésimos de segundo (2,6 × 10^21 ÷ 3,828 × 10^26).

## Checagem antes do render final (seção 7 da skill), v2 a v4

Stills por beat e em volta dos cortes; os 106 quadros de 370 a 475 (a cena da Tsar Bomba inteira, de "A Tsar Bomba
tinha" até a entrada do "Parece muito?") extraídos um a um do mp4 final: nenhum tem faixa cinza (abaixo de y = 1300 a
média é 8/255, e o que acende são estrelas). Folha de contato do mp4 final (`entregas/bomba-folha-contato-v2.png`) e
transcrição do áudio final com faster-whisper (bate com o roteiro). Corrigido nessa etapa: o rótulo "TERRA" aparecia
gigante e cortado ("RRA") no começo do zoom-out da escala; o boom do quadro 0 baixou para 0,45 (com o "Essa", que
tem ataque forte, o pico passava de −1 dBTP).

- [x] frase forte falada no quadro 0 ("Essa é a maior bomba que a humanidade já explodiu." começa em 0,00 s)
- [x] personagem + ação no quadro 0 (personagem em choque, bomba com rastro indo para o Sol, boom no quadro 0)
- [x] texto ≤ 6 palavras ("O SOL ENGOLIRIA ISSO?", 4; pergunta final, 6; manchetes com até 4)
- [x] pergunta nova a cada 6–8 s (2,8 / 7,6 / 12,5 / 15,9 / 21,3 / 30,1 s)
- [ ] revelação nos últimos 5 s: a resposta começa 5,2 s antes do fim, porque a pergunta final ocupa os últimos 1,9 s
- [x] sem CTA no meio
- [x] loop (último quadro = cena do frame 0 com a pergunta no lugar do título; fora da caixa de texto e da legenda,
  0,17 % dos pixels mudam; a trilha fecha o 16º compasso em 32,0 s)
- [x] legendas na área segura (y ≈ 1250, no máximo 800 px centrados em x = 505; blocos de até 17 letras)
- [x] música com ducking (0,3 nas pausas, 0,12 sob a fala; some 0,3 s antes da revelação)
- [x] SFX nos cortes (whoosh em 8 cortes, tick em 5 números, hit na ênfase e na revelação)
- [x] nenhum número sem fonte (lista acima)
- [x] personagem contrasta com o fundo em todas as cenas (frame 0, "Parece muito?", revelação, final e capa); na v3,
  a legenda do gancho desce 80 px para não cobrir boca e queixo no zoom-punch

Arquivo final (`entregas/bomba-final-v4-1080x1920.mp4`): 1080x1920, 30 fps, H.264 High, AAC 48 kHz estéreo; vídeo e
áudio com 32,000 s (960 quadros); mixagem −14,1 LUFS integrado, pico verdadeiro −1,9 dBTP. A transcrição do áudio final
bate com o roteiro, e o trecho "cinquenta megatons" recortado do mp4 dá 93 % português no Whisper. (v2 e v3: 32,2 s,
−14,0 LUFS, −1,8 dBTP.)

## Pesquisa de ganchos e formatos (skill social-brain, só pesquisa; YouTube Shorts, 30/11/2026)

Múltiplo = views do Short ÷ média dos Shorts recentes do próprio canal.

| múltiplo | canal | Short | o que aparece no 1º segundo | tipo de gancho |
|---|---|---|---|---|
| 23,4x | What If | https://www.youtube.com/shorts/pJjdUEcELvs | superfície do Sol em tela cheia, legenda "and nothing seems to happen" | pergunta direta + anticlímax |
| 18,0x | What If | https://www.youtube.com/shorts/ll2D7VVv_pw | tela dividida: cogumelo em Júpiter em cima, apresentador reagindo embaixo; "WE NUKED JUPITER." | consequência (1ª pessoa) |
| 17,0x | E se - What If Português | https://www.youtube.com/shorts/krlp1CHBbHU | o Sol no espaço e o número de armas ("13.000 armas nucleares") | escala |
| 9,5x (recente) | Esiomundo | https://www.youtube.com/shorts/ZoNJqXwsLzs | personagem 3D (general) no botão vermelho com o Sol atrás | personagem + ação; "todas as bombas" |
| 38,6x | Ciência Sem Fim | https://www.youtube.com/shorts/wnriI_pRZVY | corte de podcast: "a maior bomba de todas, TSAR" | superlativo |
| 3,2x | Ciência Todo Dia | https://www.youtube.com/shorts/Kc76iYmNLio | rosto do apresentador em choque, "preparados?" | rosto reagindo |

Padrões que se repetem: personagem reagindo + a ação no mesmo quadro; Tsar Bomba ou o arsenal inteiro como régua;
resposta em anticlímax ("nada acontece"); a variante "todas as bombas do mundo no Sol" subindo em pt-BR.
