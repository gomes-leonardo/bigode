# Código do vídeo "E se você acordasse no Brasil de 1500?"

- `js/` e `index.html`: a cena em Three.js. `world.js` é o terreno, o céu e o mar. `forest.js` é a mata. `chars.js` são as pessoas. `sets.js` são os objetos, navios e textos. `shots.js` são os 60 planos com seus tempos.
- `scripts/render.mjs`: abre a cena no Chromium e grava os quadros em trechos de 4 s.
- `scripts/trees.py`, `ground.py`, `body.py`, `hands.py`, `tex.py`, `pack.py`: preparo de texturas, plantas e corpos. O Blender entrou só aqui.
- `scripts/musica.py`, `efeitos.py`, `mix.py`: trilha, efeitos e mixagem.
- `scripts/qa.py`: checagens de vídeo.

As texturas, os corpos e as bibliotecas de som não estão nesta pasta. O código serve de referência e não roda sozinho a partir daqui.
