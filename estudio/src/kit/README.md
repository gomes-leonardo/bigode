# Kit de cenas — "Já imaginou se?"

Peças prontas: cada vídeo só preenche narração (voice.json), cenas e metadados. Importe de `src/kit` (index.ts).

**Regra:** frame 0 e revelação em 3D iluminado (`CenaEspaco` + `Planeta3D`); o resto pode ser 2D/2.5D.

| Componente | Para quê | Props principais |
|---|---|---|
| `Planeta3D` | esfera 3D com luz, sombra e terminador; texturas procedurais | `tipo` sol/terra/lua/saturno/generico, `raio` (2 ≈ 56% da largura), `cor`, `textura`, `emissivo`, `girar` (rad/s), `posicao`, `seed`, `direcaoLuz`, `volume` (Sol) |
| `CenaEspaco` | fundo de estrelas com seed + ThreeCanvas com luz direcional/ambiente/sombra | `children` (3D), `camada2D`, `direcaoLuz`, `camera`, `parallax` |
| `Camera` | dolly-in/out, orbita, zoom-punch (1→1,12 em 4 frames), tremor, parado-vivo (1→1,03) | `movimento`, `inicio`/`duracao` (s), `intensidade`. Com filhos = 2D; sem filhos = 3D (ou `camera={}` na CenaEspaco) |
| `Cronometro` | contagem por frame no canto, dígitos de largura fixa | `inicio`/`fim` "m:ss", `de`/`a` (s do vídeo), `canto`, `cor`, `congelar` (s), `rebobinar` {de,a} |
| `SeloSegue` | logo + "Segue", termina EXATAMENTE no t0 da última fala | `t0Ultimalinha` (s), `duracao` (1,5), `canto` |
| `GanchoFrame0` | "E se o SOL explodisse?" — MAIÚSCULAS no acento, 90–130 px, ≤ 2 linhas, visível no frame 0 | `texto`, `cor`, `y` (400), `ate` (s) |
| `LegendaPalavra` | legenda 2–4 palavras (createTikTokStyleCaptions), palavra falada em destaque | `palavras` (voice.json), `cor`, `evitar` (retângulos), `tamanho` (80, mín. 50), `yCentro` (1250) |
| `Personagem2D` | OPCIONAL: boneco SVG com contorno, sem rosto | `pose` sentado/caindo/em-pe/susto, `cor`, `x`/`y` (base), `altura`, `espelhar` |

`lib/voz.ts`: `criarVoz(json)` → `linha(id)`, `t0DaPalavra(id, palavra)`, `ultimaLinha()`, `fim()`; `segundosParaFrame(s, fps)`;
`validarVoz()` (gap ≤ 0,3 s, ≤ 3,5 palavras/s). `lib/seguro.ts`: `SEGURO` (x 60–940, y 250–1500), `checarCaixa()`.
`lib/estilo.ts`: `PALETA`, `FONTE_KIT` (Montserrat 900), `EASE_OUT_EXPO`, `SPRING_*`, `useFontesProntas()`.
Todo texto é medido e lança erro se sair da área segura. Tempos SEMPRE de `lib/voz.ts`.
`Personagem2D` também tem `expressao` neutro/susto/riso/medo e `close` (cabeça+tronco ≥ 35% do quadro; erro se não der).
`lib/densidade.ts`: `contarEventos(timeline, 10, voz.fim())` + `resumoDensidade()` → avisa (sem erro) janela < 8 eventos ou > 2 s parado.
`SeloSegue` é discreto: marca de canto, sem botão vermelho, sem animação de clique, sem som próprio.
`Planeta3D` terra: `mapaReal` (continentes de verdade), `rotacao` + `rotacaoParaLongitude(lon)`, `marcadores` [{lat, lon}],
`corte` (metade de trás + face com camadas, virada para a câmera) e `camadas` 0 (cor única) → 1 (crosta, manto, núcleos).
`Tunel3D` modo `corte` (túnel na face do globo cortado, `aceso` 0–1), `interno` (câmera dentro, `avanco` move a rocha)
e `boca` (buraco com profundidade real; chão invisível com furo esconde o resto). `Cronometro posicao={{x, y}}`,
`GanchoFrame0 de/fundoCaixa` (serve para textos de tela), `Personagem2D larguraClose` (close centrado em x 540).

## Exemplo

```tsx
import vozJson from "./voz/voice.json";
import { CenaEspaco, Planeta3D, Cronometro, GanchoFrame0, LegendaPalavra, SeloSegue, criarVoz, type Voz } from "../../kit";

const VOZ = vozJson as Voz, voz = criarVoz(VOZ), ACENTO = "#FFC83D";
export const Video: React.FC = () => (
  <CenaEspaco
    camera={{ movimento: "dolly-in", inicio: 0, duracao: voz.linha(1).t0 }}
    camada2D={<>
      <Cronometro inicio="8:20" de={voz.t0DaPalavra(1, "oito")} a={voz.t0DaPalavra(1, "oito") + 500} cor={ACENTO} />
      <GanchoFrame0 texto="E se o SOL explodisse?" cor={ACENTO} ate={voz.linha(1).t0} />
      <LegendaPalavra palavras={VOZ} cor={ACENTO} />
      <SeloSegue t0Ultimalinha={voz.ultimaLinha().t0} />
    </>}>
    <Planeta3D tipo="sol" raio={0.7} posicao={[-0.11, 0, 0]} />
  </CenaEspaco>
);
```

Referências: `Referencias.tsx` (ids `kit-*`), stills em `estudio/kit-stills/`. Render 3D: `--gl=swangle` (ou angle).

## Estilo nanquim (a partir do buraco v2)
- `Quesito` (+ `PecaSolta`, `maoDoQuesito`): protagonista fixo, recorte articulado de sprites do motor de tinta
  (`scripts/nanquim/sprites.py`). Props: `x/y` (pescoço), `escala`, `vista` F/Q, `expr`, `bE/bD`, `pernas`, `cabeca`,
  `gorro`, `pompom`, `bigode`, `pa`, `corteY`, `soGorro`. `NANQUIM` = paleta travada (ferrugem só no gorro).
- `nanquim3d.tsx` (em `<CenaEspaco nanquim cam>`): `Solido` (toon 3 tons + contorno sépia por casca invertida),
  `GloboNanquim`, `TerraCorteNanquim`, `TunelNanquim`, `MarNanquim`, `IlhaNanquim`, `BocaNoMar`, `QuintalNanquim`;
  `camOrbita()` e `projetar(cam, ponto)` (ancora sprite 2D em ponto 3D). `lib/tinta.ts` + `Traco`/`SetaTinta`: traço de pena. Um `remotion still` por vez.
  `TunelNanquim camadas/neblina`: túnel por camadas. Mascote v3 (astronauta): `scripts/nanquim/astronauta.py`,
  peças em `public/astronauta/` + `astronauta-sprites.json` (o rig React dele ainda não existe).

## Palito (boneco-palito 2D, a partir do soneca v3)

Personagem vetorial 2D (`src/kit/Palito.tsx`) para ficar por cima das cenas, sem 3D: cabeça círculo creme `#F3E6CF`
com contorno marrom-escuro `#2A1C12`, tufo de 3 fios curvos no topo (a assinatura da silhueta), corpo de traço único
com cotovelos e joelhos, mãos e pés em bolinha, sem roupa, sem orelha e sem nariz.

- `<Palito x y D expr pose />` (svg de quadro inteiro) ou `<PalitoG ... />` (um `<g>` para usar dentro do svg da cena).
  `D` = diâmetro da cabeça em px; a altura em pé é `alturaPalito(D)` = 2,5 D (a cabeça é 40%). `ancora="quadril"`
  (padrão) ou `"cabeca"`; `rot` gira o boneco inteiro (−90 = deitado com a cabeça para a esquerda).
- Expressões travadas em `EXPR_PALITO`: `E1` destruído, `E2` dormindo, `E3` susto vazio, `E4` cabeça pesada (névoa
  cinza-azulada dentro da cabeça), `E5` descansado, `E6` pensativo, `neutro`. Toda troca é interpolada com
  `mixExprPalito(a, b, troca(t, em))` (6–8 quadros, cubic-bezier(0.16, 1, 0.3, 1)); nunca troca seca.
- Poses em `POSE_PALITO` (`emPe`, `sentado`, `sentadoLado`, `deitado`, `desabado`, `bracosCima`, `passo`, `passo2`),
  misturadas com `mixPosePalito`. Ângulos em graus a partir de "para baixo" (+ = direita), dois segmentos por membro.
- Vivo em todo plano: respiração (2% de escala vertical, ciclo de 1,6 s) e piscada automática; `pisca` (0–1) dirige
  uma piscada; `piscaAuto={false}`/`respira={false}` nos closes em que a cena dirige isso. Função fechada de `t`.
- `<SombraPalito x y w />` = sombra de contato (elipse escura a 30%) no chão. Tamanho: close de rosto com cabeça
  ≥ 1100 px; plano aberto com o Palito inteiro ≥ 520 px.
