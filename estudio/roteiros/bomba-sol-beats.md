# Já imaginou se jogássemos uma bomba nuclear no Sol? (beat sheet)

Skill: `.claude/skills/edicao-shorts-dark`. Canal "Já imaginou se?" (curiosidades what-if em pt-BR, público 16–30,
tom curioso e direto). Voz: pt-BR-ThalitaMultilingualNeural (edge-tts), base +8 %.

## Ganchos (3 alternativas; escolhido: B)

| | tipo | frase falada no frame 0 | por que |
|---|---|---|---|
| A | pergunta direta | "E se a gente jogasse uma bomba nuclear no Sol?" | repete o título; guardar para teste A/B |
| **B** | **contraste** | **"Aqui, a maior explosão da história. E no Sol?"** | abre a pergunta sem entregar a resposta; casa com o texto "O SOL ENGOLIRIA ISSO?" e com o padrão dos outliers (Tsar Bomba como régua) |
| C | consequência absurda | "Uma bomba nuclear no Sol… e ele nem percebeu." | entrega a resposta cedo (a curva cai); guardar para teste A/B |

Teste A/B: mudar só a frase do gancho (A ou C no lugar de B), mantendo imagem, texto e edição.

## Beat sheet (tempos reais da narração montada; vídeo de 32,0 s = 960 quadros a 30 fps)

| t (s) | fala exata | cena (o que ACONTECE na tela) | texto na tela (≤ 6 palavras) | som |
|---|---|---|---|---|
| 0,00–2,47 | Aqui, a maior explosão da história. | Frame 0: personagem em choque (mãos no rosto, ~50 % da altura) olhando a bomba que voa com rastro de fogo para o Sol gigante; tremida curta e zoom-in lento; linhas de velocidade a partir de 1 s | O SOL ENGOLIRIA ISSO? | boom grave no frame 0; música entra |
| 2,47–3,49 | E no Sol? | mesma cena, zoom-punch na pergunta | O SOL ENGOLIRIA ISSO? | — |
| 3,49–7,38 | A bomba viajaria 150 milhões de quilômetros até lá. | Corte: Terra à esquerda, a bomba percorre a trajetória tracejada até o Sol; contador de km sobe; Vênus e Mercúrio aparecem no caminho | 150 MILHÕES DE KM | whoosh no corte; tick no "150" |
| 7,38–8,86 | E se chegasse inteira? | O Sol enche a tela por baixo, a bomba descendo por cima | — | whoosh |
| 8,86–12,96 | O Sol é tão grande que caberiam nele 1,3 milhão de Terras. | Escala Terra × Sol: zoom-out a partir da Terra (um pontinho) até o disco inteiro do Sol; no "milhão" o disco se enche de Terrinhas | 1,3 MILHÃO DE TERRAS | whoosh; tick no "milhão" |
| 12,96–16,33 | Digamos que fosse a Tsar Bomba: / cinquenta megatons. | A Tsar Bomba (1961) entra; no "cinquenta megatons" zoom-punch e o cogumelo sobe sobre uma cidade | TSAR BOMBA 1961 / 50 MEGATONS | whoosh; tick no "cinquenta" |
| 16,33–17,54 | Parece muito? | O cogumelo encolhe; o personagem entra desconfiado pela esquerda | — | whoosh |
| 17,54–21,81 | O Sol solta isso quase 2 bilhões de vezes / por segundo. | Ícones de cogumelo saindo do Sol sem parar; no "por segundo" zoom-punch com cronômetro de 1 s | ≈ 2 BILHÕES / POR SEGUNDO | whoosh; tick no "2"; hit no zoom-punch |
| 21,81–25,61 | E se fossem todas as 12 mil bombas nucleares do planeta? | A Terra solta um enxame de bombas que voa até o Sol | 12 MIL BOMBAS | whoosh; tick no "12"; drop (música some 0,3 s) antes da revelação |
| 25,61–27,47 | Só um clarão minúsculo. | Revelação: zoom-punch; um clarão pequenininho na superfície do Sol, que fica enquanto ela fala e some | — | hit na revelação |
| 27,47–30,75 | E o Sol engoliria tudo, sem nem perceber. | O Sol segue igual; o personagem entra impressionado | NEM PERCEBERIA | — |
| 30,75–32,00 | Outra? | Corte de volta à cena do frame 0 (o último quadro emenda no primeiro) | O SOL ENGOLIRIA ISSO? | whoosh; a música fecha o 16º compasso e emenda no começo |

Contagem: 79 palavras; a frase mais longa tem 12. A fala termina em 31,25 s.
Perguntas e ganchos abertos em 2,5 s ("E no Sol?"), 7,4 s ("E se chegasse inteira?"), 13,0 s ("Digamos que fosse a
Tsar Bomba:"), 16,3 s ("Parece muito?"), 21,8 s ("E se fossem todas…?") e 30,8 s ("Outra?").
Resposta principal ("o Sol engoliria tudo, sem nem perceber") aos 27,5 s, nos últimos 5 s. Sem CTA; fim com pergunta
de uma palavra ("Outra?"), que emenda no gancho ("Outra? / Aqui, a maior explosão da história.").

## Narração linha a linha (edge-tts, sem SSML: rate, pitch e volume por chamada)

| # | linha | rate | pitch | volume | pausa depois | começa em |
|---|---|---|---|---|---|---|
| 0 | Aqui, a maior explosão da história. | +12% | +0Hz | +0% | 150 ms | 0,00 s |
| 1 | E no Sol? | +8% | +10Hz | +0% | 400 ms | 2,47 s |
| 2 | A bomba viajaria 150 milhões de quilômetros até lá. | +8% | +0Hz | +0% | 300 ms | 3,49 s |
| 3 | E se chegasse inteira? | +8% | +10Hz | +0% | 300 ms | 7,38 s |
| 4 | O Sol é tão grande que caberiam nele 1,3 milhão de Terras. (lido "um milhão e trezentas mil") | +8% | +0Hz | +0% | 300 ms | 8,86 s |
| 5 | Digamos que fosse a Tsar Bomba: | +8% | +0Hz | +0% | 0 (cola na ênfase) | 12,96 s |
| 6 | cinquenta megatons. (ênfase) | −10% | +0Hz | +10% | 300 ms | 14,52 s |
| 7 | Parece muito? | +8% | +10Hz | +0% | 300 ms | 16,33 s |
| 8 | O Sol solta isso quase 2 bilhões de vezes | +8% | +0Hz | +0% | 0 (cola na ênfase) | 17,54 s |
| 9 | por segundo. (ênfase) | −10% | +0Hz | +10% | 400 ms | 20,44 s |
| 10 | E se fossem todas as 12 mil bombas nucleares do planeta? | +8% | +10Hz | +0% | 600 ms (antes da revelação) | 21,81 s |
| 11 | Só um clarão minúsculo. (revelação) | −5% | −5Hz | +0% | 200 ms | 25,61 s |
| 12 | E o Sol engoliria tudo, sem nem perceber. (revelação) | −5% | +0Hz | +0% | 300 ms | 27,47 s |
| 13 | Outra? | +8% | +10Hz | +0% | fim (loop) | 30,75 s |

Mudanças em relação ao primeiro rascunho, depois de ouvir e transcrever (faster-whisper) cada linha:
"No Sol?" virou "E no Sol?" (a transcrição ouvia "Não só?"); "Um clarão minúsculo." a −10Hz saiu abafado e virou
"Só um clarão minúsculo." a −5Hz; "ogivas" virou "bombas nucleares" (a SIPRI conta ogivas; na fala ficou o termo comum).
Voz montada em −14 LUFS, pico −1,5 dBTP.

## Fontes de cada número

- 150 milhões de km (distância média Terra–Sol, 1 UA = 149.597.870,7 km): NASA/JPL, https://ssd.jpl.nasa.gov/glossary/au.html
- 1,3 milhão de Terras cabem no volume do Sol: NASA, https://science.nasa.gov/sun/facts
- Tsar Bomba, 1961, a maior explosão já feita pelo ser humano, cerca de 50 megatons: Britannica, https://www.britannica.com/topic/Tsar-Bomba ; Atomic Heritage Foundation, https://ahf.nuclearmuseum.org/ahf/history/tsar-bomba/
- "quase 2 bilhões de vezes por segundo": conta com fontes. Luminosidade do Sol = 382,8 × 10^24 J/s (NASA, Sun Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html). 50 megatons = 50 × 4,184 × 10^15 J = 2,09 × 10^17 J. 3,828 × 10^26 ÷ 2,09 × 10^17 ≈ 1,83 bilhão por segundo.
- 12 mil bombas nucleares (12.241 ogivas em janeiro de 2025): SIPRI Yearbook 2025, https://www.sipri.org/media/press-release/2025/nuclear-risks-grow-new-arms-race-looms-new-sipri-yearbook-out-now
- "o Sol engoliria tudo": mesmo supondo, por exagero, que cada uma das 12.241 ogivas tivesse 50 megatons, o total (2,6 × 10^21 J) é o que o Sol solta em cerca de 7 milionésimos de segundo (2,6 × 10^21 ÷ 3,828 × 10^26).

## Checagem antes do render final (seção 7 da skill)

Stills por beat e em volta dos cortes, folha de contato do mp4 final (`entregas/bomba-folha-contato.png`, 1 quadro por
segundo) e transcrição do áudio final com faster-whisper (bate com o roteiro). Corrigido nessa etapa: bomba fora da faixa
dos botões, caixa escura atrás da legenda e da linha de fonte (texto em cima do Sol), clarão visível enquanto ela fala
"clarão minúsculo", blocos de legenda com até 17 letras (fonte nunca abaixo de 70 px) e por frase, legenda escondida
quando a manchete "NEM PERCEBERIA" mostra as mesmas palavras, tronco do personagem até a borda do quadro, ganho de −3 dB
(os wav mono tocam nos dois canais) e boom do quadro 0 em 0,6 (pico passava de −1 dBTP).

- [x] frase forte falada no quadro 0 ("Aqui, a maior explosão da história." começa em 0,00 s)
- [x] personagem + ação no quadro 0 (personagem em choque, bomba com rastro indo para o Sol, boom no quadro 0)
- [x] texto ≤ 6 palavras ("O SOL ENGOLIRIA ISSO?", 4; manchetes com até 4)
- [x] pergunta nova a cada 6–8 s (2,5 / 7,4 / 13,0 / 16,3 / 21,8 / 30,8 s)
- [x] revelação nos últimos 5 s ("o Sol engoliria tudo, sem nem perceber" aos 27,5 s de 32,0 s)
- [x] sem CTA no meio (fim com "Outra?")
- [x] loop (último quadro = composição do quadro 0, diferença média 2/255; a trilha fecha o 16º compasso em 32,0 s)
- [x] legendas na área segura (y ≈ 1250, no máximo 800 px de largura centrados em x = 505)
- [x] música com ducking (0,3 nas pausas, 0,12 sob a fala; some 0,3 s antes da revelação)
- [x] SFX nos cortes (whoosh em 8 cortes, tick em 5 números, hit na ênfase e na revelação)
- [x] nenhum número sem fonte (lista acima)

Arquivo final: 1080x1920, 30 fps, H.264 High, AAC 48 kHz estéreo, vídeo e áudio com 32,000 s (960 quadros); mixagem
−14,1 LUFS integrado, voz −14,2 LUFS, pico verdadeiro −1,7 dBTP.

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
