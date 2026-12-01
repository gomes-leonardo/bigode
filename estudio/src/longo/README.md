# src/longo — vídeo longo (1920×1080, 30 fps) em capítulos

- `dados.ts` — tipos e contas puras: `CapDados` (linhas t0/t1, número-motivo, SFX, silêncios), `entrada()` (a cena da
  linha N entra 2 quadros antes do t0), `tPalavra()` (t0 de palavra por caracteres, enquanto não há voice.json),
  `partesLegenda()`, `volumeMusica()` (ducking com rampa de 5 quadros + respiro no fim).
- `Longo.tsx` — `<Longo cap>` (uma `<Sequence>` por linha), `<CenaLinha>`, `<LegendaLonga>` (por linha, não karaokê),
  `<NumeroMotivo>`, `<SeloDia>`, `<TextoTela>` (≤ 6 palavras), `<Trilha>` (música com ducking + SFX + voz se
  `REMOTION_COM_VOZ=1`), `<Silencio>`, `<PapelVivo>` (grão que troca a cada 6 quadros).
- `desenho.tsx` — nanquim 2D: `Bloco` (chapado + hachura + contorno vivo), `Pena`, `Hachura`, `Luz` (âmbar de borda
  dura), `Txt`, câmera `cam()/mix()` + `<Camada z>` (paralaxe).
- `Boneco.tsx` — recorte do protagonista (cab 0, topete) e figurantes (cab 1–5): em pé, `sentado`, `busto`, 8 expressões,
  mão com caneta/papel, `numero` (motivo acima e à direita da cabeça), `silhueta`.
- `qi/` — "QI dobrando": `dados.ts` (tabelas), `cap1..3.tsx` (cenas), `objetos.tsx`, `index.tsx` (`QiCapN`, `QiCompleto`).

Geração: `python3 scripts/nanquim/protagonista.py` (sprites; `ecu` acrescenta os closes) · `npx tsx` exporta a
linha do tempo → `python3 scripts/som_qi.py <timeline.json> public/qi/som [capN]` (música e SFX em mp3).
Prévia: `node scripts/folha.mjs QiCapN <pasta> q1,q2,...` + `python3 scripts/folha.py <pasta> <saida.png>`.
Render: `npx remotion render QiCapN entregas/qi-longo/qi-capN.mp4 --crf=18 --x264-preset=slow --pixel-format=yuv420p
--image-format=png --audio-bitrate=192k --gl=swangle` (PNG nos quadros → yuv420p de faixa limitada, igual em todos).
Voz: quando `public/qi-longo/capN.mp3` existir, `REMOTION_COM_VOZ=1` liga a narração (o ducking já segue as tabelas).
