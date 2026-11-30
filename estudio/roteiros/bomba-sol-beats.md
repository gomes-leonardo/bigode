# Já imaginou se jogássemos uma bomba nuclear no Sol? (beat sheet, v5)

Skill: `.claude/skills/edicao-shorts-dark`. Canal "Já imaginou se?" (curiosidades what-if em pt-BR, público 16–30,
tom curioso e direto). Voz: pt-BR-ThalitaMultilingualNeural (edge-tts), base +8 %.

Versões (todas em `entregas/`):
- v1: primeira versão.
- v2 (revisão do Leozin, "não prende o suficiente"): personagem que contrasta com o Sol, sem a faixa cinza na cena da
  bomba, gancho novo e pergunta no fim.
- v3: personagem humanizado (pele morena, cabelo castanho, moletom azul).
- v4: "megatons" com pronúncia de português; fim "O que você jogaria no Sol?".
- v5: gancho "E se jogássemos uma bomba nuclear no Sol?" + "A maior da história." (o "Essa é a maior bomba…" da v2
  a v4 não tinha a que se referir: "essa qual?"); sem "Tsar Bomba" na fala e na tela (ninguém conhece): "A bomba tinha
  cinquenta megatons."; e o "2 bilhões" diz do quê: "O Sol solta a energia de quase 2 bilhões dessas bombas por segundo."
  A capa da v3 continua valendo (o frame 0 não mudou).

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

## Ganchos (3 alternativas; escolhido: A, pelo Leo na v5)

| | tipo | frase falada no frame 0 | nota |
|---|---|---|---|
| **A** | **pergunta direta** | **"E se jogássemos uma bomba nuclear no Sol?" / "A maior da história."** | escolhido na v5: direto e sem referência solta; abre a pergunta do vídeo inteiro. A segunda linha diz que é a maior bomba da história (o que deixa claro de que bomba se fala depois) e leva o zoom-punch |
| B | contraste | "Essa é a maior bomba que a humanidade já explodiu." / "E no Sol?" | usado da v2 à v4; caiu porque "essa" não tinha a que se referir no começo |
| C | consequência absurda | "A maior bomba da história virou só um clarão no Sol." | entrega a resposta no primeiro segundo (a curva cai); guardar para teste A/B |

Gancho da v1: "Aqui, a maior explosão da história." Teste A/B: mudar só a frase do gancho, mantendo imagem, texto e
edição.

## Beat sheet (tempos reais da narração montada; vídeo de 32,0 s = 960 quadros a 30 fps)

| t (s) | fala exata | cena (o que ACONTECE na tela) | texto na tela (≤ 6 palavras) | som |
|---|---|---|---|---|
| 0,00–2,28 | E se jogássemos uma bomba nuclear no Sol? | Frame 0: personagem em choque (mãos espalmadas no rosto, ~50 % da altura) olhando a bomba que voa com rastro de fogo para o Sol gigante; tremida curta e zoom-in lento; linhas de velocidade a partir de 1 s | O SOL ENGOLIRIA ISSO? | boom grave no frame 0; música entra |
| 2,28–3,79 | A maior da história. | mesma cena, zoom-punch | O SOL ENGOLIRIA ISSO? | — |
| 3,79–7,68 | A bomba viajaria 150 milhões de quilômetros até lá. | Corte: Terra à esquerda, a bomba percorre a trajetória tracejada até o Sol; contador de km sobe; Vênus e Mercúrio aparecem no caminho | 150 MILHÕES DE KM | whoosh no corte; tick no "150" |
| 7,68–9,16 | E se chegasse inteira? | O Sol enche a tela por baixo, a bomba descendo por cima | — | whoosh |
| 9,16–12,60 | Dentro do Sol caberiam 1,3 milhão de Terras. | Escala Terra × Sol: zoom-out a partir da Terra (um pontinho) até o disco inteiro do Sol; o rótulo "TERRA" entra no fim do zoom; no "milhão" o disco se enche de Terrinhas | 1,3 MILHÃO DE TERRAS | whoosh; tick no "milhão" |
| 12,60–15,55 | A bomba tinha / cinquenta megatons. | Céu com estrelas e chão preto, sem faixa cinza: a bomba entra; no "cinquenta megatons" zoom-punch e o cogumelo sobe sobre uma cidade | BOMBA NUCLEAR / A MAIOR DA HISTÓRIA; depois 50 MEGATONS | whoosh; tick no "cinquenta" |
| 15,55–16,76 | Parece muito? | O cogumelo encolhe; o personagem entra desconfiado pela esquerda | — | whoosh |
| 16,76–21,34 | O Sol solta a energia de quase 2 bilhões dessas bombas / por segundo. | Ícones de cogumelo (um por bomba) saindo do Sol sem parar; no "por segundo" zoom-punch com cronômetro de 1 s | ≈ 2 BILHÕES / DE BOMBAS / POR SEGUNDO | whoosh; tick no "2"; hit no zoom-punch |
| 21,34–25,04 | E se fossem todas as 12 mil bombas nucleares do planeta? | A Terra solta um enxame de bombas que voa até o Sol | 12 MIL BOMBAS | whoosh; tick no "12"; drop (música some 0,3 s) antes da revelação |
| 25,04–26,90 | Só um clarão minúsculo. | Revelação: zoom-punch; um clarão pequenininho na superfície do Sol, que fica enquanto ela fala e some | — | hit na revelação |
| 26,90–30,13 | E o Sol engoliria tudo, sem nem perceber. | O Sol segue igual; o personagem entra impressionado (pele morena e moletom azul em cima do amarelo) | NEM PERCEBERIA | — |
| 30,13–32,00 | O que você jogaria no Sol? | Corte de volta à cena do frame 0, com a pergunta no lugar do título; no loop o título volta e a cena continua (o último quadro emenda no primeiro) | O QUE VOCÊ JOGARIA NO SOL? (a legenda não repete) | whoosh; a música fecha o 16º compasso e emenda no começo |

Contagem: 82 palavras. A frase mais longa tem 11 palavras mais a ênfase colada ("…dessas bombas / por segundo."). A
fala termina em 31,65 s. Perguntas e ganchos abertos em 0,0 s (o próprio gancho), 7,7 s ("E se chegasse inteira?"),
12,6 s ("A bomba tinha…", que abre o "quanto?"), 15,6 s ("Parece muito?"), 21,3 s ("E se fossem todas…?") e 30,1 s
("O que você jogaria no Sol?"). Resposta principal ("o Sol engoliria tudo, sem nem perceber") aos 26,9 s, 5,1 s antes
do fim. Sem CTA no meio. A pergunta final emenda no gancho: "O que você jogaria no Sol? / E se jogássemos uma bomba
nuclear no Sol?"

## Narração linha a linha (edge-tts, sem SSML: rate, pitch e volume por chamada)

| # | linha | rate | pitch | volume | pausa depois | começa em |
|---|---|---|---|---|---|---|
| 0 | E se jogássemos uma bomba nuclear no Sol? (gancho, pergunta) | +12% | +10Hz | +0% | 150 ms | 0,00 s |
| 1 | A maior da história. | +8% | +0Hz | +10% | 250 ms | 2,28 s |
| 2 | A bomba viajaria 150 milhões de quilômetros até lá. | +8% | +0Hz | +0% | 300 ms | 3,79 s |
| 3 | E se chegasse inteira? | +8% | +10Hz | +0% | 300 ms | 7,68 s |
| 4 | Dentro do Sol caberiam 1,3 milhão de Terras. (lido "um milhão e trezentas mil") | +8% | +0Hz | +0% | 300 ms | 9,16 s |
| 5 | A bomba tinha | +8% | +0Hz | +0% | 0 (cola na ênfase) | 12,60 s |
| 6 | cinquenta megatons. (ênfase; gerada dentro de "A bomba tinha cinquenta megatons." e recortada a partir de "cinquenta") | −10% | +0Hz | +10% | 300 ms | 13,55 s |
| 7 | Parece muito? | +8% | +10Hz | +0% | 300 ms | 15,55 s |
| 8 | O Sol solta a energia de quase 2 bilhões dessas bombas | +8% | +0Hz | +0% | 0 (cola na ênfase) | 16,76 s |
| 9 | por segundo. (ênfase) | −10% | +0Hz | +10% | 300 ms | 20,07 s |
| 10 | E se fossem todas as 12 mil bombas nucleares do planeta? | +8% | +10Hz | +0% | 500 ms (antes da revelação) | 21,34 s |
| 11 | Só um clarão minúsculo. (revelação) | −5% | −5Hz | +0% | 200 ms | 25,04 s |
| 12 | E o Sol engoliria tudo, sem nem perceber. (revelação) | −5% | +0Hz | +0% | 250 ms | 26,90 s |
| 13 | O que você jogaria no Sol? | +8% | +10Hz | +0% | fim (loop) | 30,13 s |

Notas da voz:
- "megatons": a voz Thalita é multilíngue e escolhe o idioma pela frase; sozinha, a linha curta "cinquenta megatons."
  saía com fonética de inglês (o Whisper dava 100 % inglês, até para "megatoneladas" e "megatôns"). Gerada dentro da
  frase inteira e recortada (`recorta_de` em linhas.json, scripts/monta_linhas.py), dá 93 a 97 % português.
- Para fechar em 32,0 s, duas pausas de ponto ficaram em 250 ms (depois de "A maior da história." e antes da pergunta
  final) e a linha 1 usa o rate base com +10 % de volume, em vez dos −10 % da ênfase.
- Da v1: "No Sol?" virou "E no Sol?" (a transcrição ouvia "Não só?"; a linha saiu na v5); "Um clarão minúsculo." a
  −10Hz saiu abafado e virou "Só um clarão minúsculo." a −5Hz; "ogivas" virou "bombas nucleares".
- Cada linha nova passa por transcrição e pela medida de idioma (pt × en) do Whisper antes de entrar.
Voz montada em −14 LUFS, pico −1,5 dBTP; trilha de 16 compassos a 120 BPM = 32,0 s.

## Fontes de cada número

- 150 milhões de km (distância média Terra–Sol, 1 UA = 149.597.870,7 km): NASA/JPL, https://ssd.jpl.nasa.gov/glossary/au.html
- 1,3 milhão de Terras caberiam dentro do Sol: NASA, https://science.nasa.gov/sun/facts
- a maior bomba nuclear da história (a Tsar Bomba, soviética, 1961; o nome não aparece no vídeo porque ninguém conhece), cerca de 50 megatons: Britannica, https://www.britannica.com/topic/Tsar-Bomba ; Atomic Heritage Foundation, https://ahf.nuclearmuseum.org/ahf/history/tsar-bomba/
- "a energia de quase 2 bilhões dessas bombas por segundo": conta com fontes. Luminosidade do Sol = 382,8 × 10^24 J/s (NASA, Sun Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html). 50 megatons = 50 × 4,184 × 10^15 J = 2,09 × 10^17 J. 3,828 × 10^26 ÷ 2,09 × 10^17 ≈ 1,83 bilhão por segundo.
- 12 mil bombas nucleares (12.241 ogivas em janeiro de 2025): SIPRI Yearbook 2025, https://www.sipri.org/media/press-release/2025/nuclear-risks-grow-new-arms-race-looms-new-sipri-yearbook-out-now
- "o Sol engoliria tudo": mesmo supondo, por exagero, que cada uma das 12.241 ogivas tivesse 50 megatons, o total (2,6 × 10^21 J) é o que o Sol solta em cerca de 7 milionésimos de segundo (2,6 × 10^21 ÷ 3,828 × 10^26).

## Checagem antes do render final (seção 7 da skill), v5

Stills dos trechos que mudaram (gancho e zoom-punch, cena da bomba, "≈ 2 BILHÕES / DE BOMBAS / POR SEGUNDO") e folha de
contato do mp4 final (`entregas/bomba-folha-contato-v5.png`). A cena da bomba (sem faixa cinza) foi conferida quadro a
quadro na v2 e só mudou o texto da manchete. Transcrição do áudio final com faster-whisper: bate com o roteiro; o
trecho "cinquenta megatons" recortado do mp4 dá 94 % português.

- [x] frase forte falada no quadro 0 ("E se jogássemos uma bomba nuclear no Sol?" começa em 0,00 s)
- [x] personagem + ação no quadro 0 (personagem em choque, bomba com rastro indo para o Sol, boom no quadro 0)
- [x] texto ≤ 6 palavras ("O SOL ENGOLIRIA ISSO?", 4; "BOMBA NUCLEAR / A MAIOR DA HISTÓRIA", 6; pergunta final, 6)
- [x] pergunta nova a cada 6–8 s (0,0 / 7,7 / 12,6 / 15,6 / 21,3 / 30,1 s)
- [ ] revelação nos últimos 5 s: a resposta começa 5,1 s antes do fim, porque a pergunta final ocupa os últimos 1,9 s
- [x] sem CTA no meio
- [x] loop (último quadro = cena do frame 0 com a pergunta no lugar do título; fora da caixa de texto e da legenda,
  0,17 % dos pixels mudam; a trilha fecha o 16º compasso em 32,0 s)
- [x] legendas na área segura (y ≈ 1250, no gancho 1330; no máximo 800 px centrados em x = 505; blocos de até 17 letras)
- [x] música com ducking (0,3 nas pausas, 0,12 sob a fala; some 0,3 s antes da revelação)
- [x] SFX nos cortes (whoosh em 8 cortes, tick em 5 números, hit na ênfase e na revelação)
- [x] nenhum número sem fonte (lista acima)
- [x] personagem contrasta com o fundo em todas as cenas (frame 0, "Parece muito?", revelação, final e capa)

Arquivo final (`entregas/bomba-final-v5-1080x1920.mp4`): 1080x1920, 30 fps, H.264 High, AAC 48 kHz estéreo; vídeo e
áudio com 32,000 s (960 quadros); mixagem −14,0 LUFS integrado, pico verdadeiro −1,8 dBTP.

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
