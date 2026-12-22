# Brasil 1500: arquivos da entrega

O GitHub recusa arquivos acima de 100 MB. Por isso, no repositório:

- `stem-partes/`: o `brasil-1500-stem.mp4` original (1920x1080, 548 MB) em 7 partes. Para juntar, dentro desta pasta:

  ```bash
  cat stem-partes/brasil-1500-stem.mp4.parte? > brasil-1500-stem.mp4 && sha256sum -c stem-partes/sha256.txt
  ```

- `brasil-1500-stem-leve.mp4`: versão em 720p, só para assistir. Não use na mixagem.
- `brasil-1500-musica.flac` e `brasil-1500-sfx.flac`: mesmos dados dos WAV, sem perda. Para voltar a WAV:

  ```bash
  ffmpeg -i brasil-1500-musica.flac -c:a pcm_s16le brasil-1500-musica.wav
  ```

  ```bash
  ffmpeg -i brasil-1500-sfx.flac -c:a pcm_s16le brasil-1500-sfx.wav
  ```

- `qa/`: checagens. O resumo está em `qa/checagens.md`.
- `sfx-extra/`: sons baixados, com origem e licença em `FONTES.md`.
- `fonte/`: código do vídeo e do som.
