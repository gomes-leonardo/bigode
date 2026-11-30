// A cena do Short "E se você parasse de DORMIR?": o mesmo quarto do começo ao fim, com a constante (a pessoa de
// verde-água sentada na cadeira, no centro-esquerda) sempre no mesmo lugar; só o estado dela muda, preso às
// palavras-chave do voice.json (regra 3: o auge de cada passo cai no t0 da palavra-chave). Virada (~55 %): o fliperama vem
// até ele. Revelação (~82-92 %): a tela pisca preto várias vezes (os "pedaços" de sono). O último quadro é o
// enquadramento do frame 0 com a pessoa dormindo (loop).
import React from "react";
import { spring } from "remotion";
import { Avatar, mistura, type Expr, type Pose } from "../personagem/avatar";
import { Cadeira, Cama, Fliperama, Janela, Livro, Quarto, Raiva, RelogioParede, Sombras } from "./pecas";
import { CaixaTexto, layout, type ItemTexto, type LinhaTexto } from "./textos";
import { COR, ROUPA } from "./tema";
import { DURACAO, FPS, L, P } from "./tempo";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const prog = (f: number, a: number, b: number) => clamp((f - a) / Math.max(1, b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const suave = (x: number) => x * x * (3 - 2 * x);
const entra = (f: number, de: number, rigido = 190) => (f < de ? 0 : spring({ frame: f - de, fps: FPS, config: { damping: 15, stiffness: rigido, mass: 0.6 } }));
/** zoom-punch curto: 1 -> 1,06 e volta */
const punch = (f: number, t0: number) => {
  const d = f - t0;
  if (d < 0 || d > 14) return 1;
  return d <= 4 ? 1 + 0.06 * (d / 4) : 1 + 0.06 * (1 - suave((d - 4) / 10));
};

// a constante: a pessoa sentada (cabeça em 360, 805; escala 0,4)
const PX = 360, PY = 830, PS = 0.4;
const SENTADO: Pose = { bE: [14, 10], bD: [14, 10], pE: [8, -8], pD: [8, -8] };
const LENDO: Pose = { bE: [20, -95], bD: [20, -95], pE: [8, -8], pD: [8, -8] };
const JOGANDO: Pose = { bE: [14, 10], bD: [68, 0], pE: [8, -8], pD: [8, -8] };

// ---------- textos (todos medidos e validados em textos.tsx) ----------
const contadorDe = (f: number) => (f >= P(9, "onze") ? 11 : f >= P(7, "dez") ? 10 : f >= P(6, "quatro") ? 4 : f >= P(5, "três") ? 3 : f >= P(4, "dois") ? 2 : 1);
const lin = (t: string, tam: number, cor?: string): LinhaTexto => ({ t, tam, cor });
export const TITULO = () => layout([lin("E SE VOCÊ", 96), lin("PARASSE DE", 96), lin("DORMIR?", 128, COR.acento)], 505, 268);
const FATO_1964 = () => layout([lin("1964", 130, COR.acento), lin("17 ANOS", 100)], 480, 300);
const FATO_264 = () => layout([lin("264 HORAS", 118, COR.acento), lin("RECORDE", 100)], 480, 414);
const FATO_79 = () => layout([lin("79 VEZES", 128, COR.acento), lin("POR HORA", 100)], 480, 414);
const CONTADOR = (n: number) => layout([lin(`DIA ${n}`, 100)], 0, 262, 920);
/** a mesma frase lida de novo: o selo conta 1×, 2×, 3× ao lado do livro */
const LIVRO_VEZES = (n: number) => layout([lin(`${n}×`, 120, COR.acento)], 640, 830);
const PLACAR = () => layout([lin("1º", 120, COR.acento)], 780, 770);
export const CAPA_TITULO = () => layout([lin("11 DIAS", 150, COR.acento), lin("SEM DORMIR", 110)], 505, 262);

/** todos os textos fixos com a janela de tempo em que aparecem (para a validação de sobreposição) */
export const textosFixos = (): ItemTexto[] => [
  { id: "título", de: 0, ate: L(2), lay: TITULO(), minTam: 96 },
  { id: "1964", de: P(2, "1964"), ate: L(3), lay: FATO_1964(), minTam: 84 },
  ...([[1, P(3, "um"), P(4, "dois")], [2, P(4, "dois"), P(5, "três")], [3, P(5, "três"), P(6, "quatro")], [4, P(6, "quatro"), P(7, "dez")], [10, P(7, "dez"), P(9, "onze")], [11, P(9, "onze"), L(13)]] as const)
    .map(([n, de, ate]) => ({ id: `contador ${n}`, de, ate, lay: CONTADOR(n), minTam: 100 })),
  ...([[1, P(4, "lê"), P(4, "frase")], [2, P(4, "frase"), P(4, "três")], [3, P(4, "três"), L(5)]] as const).map(([n, de, ate]) => ({ id: `livro ${n}×`, de, ate, lay: LIVRO_VEZES(n), minTam: 120 })),
  { id: "placar 1º", de: P(7, "fliperama"), ate: P(9, "para"), lay: PLACAR(), minTam: 120 },
  { id: "264 horas", de: P(9, "para"), ate: L(10), lay: FATO_264(), minTam: 76 },
  { id: "79 vezes", de: P(12, "pedaços"), ate: L(13), lay: FATO_79(), minTam: 84 },
];

// ---------- o estado da pessoa a cada quadro ----------
type Estado = { expr: Expr; palpebra: number; olheiras: number; pose: Pose; olhar: [number, number]; rot: number; dy: number };
const estado = (f: number): Estado => {
  const fim = f >= L(13);
  const resp = 3 * Math.sin((f / FPS) * 2.4); // respiração
  if (fim) {
    // dormindo, cabeça caída para o lado, respiração funda
    return { expr: "fechado", palpebra: 0, olheiras: 0, pose: mistura(SENTADO, { bE: [8, 4], bD: [8, 4], pE: [8, -8], pD: [8, -8] }, 0.6), olhar: [0, 0], rot: 6, dy: 8 + 5 * Math.sin((f / FPS) * 1.6) };
  }
  const dia = f >= P(3, "um") ? contadorDe(f) : 0;
  const olheiras = dia === 0 ? 0 : ({ 1: 0.35, 2: 0.5, 3: 0.6, 4: 0.7, 10: 0.85, 11: 1 } as Record<number, number>)[dia];
  let palpebra = dia === 0 ? 0 : ({ 1: 0.18, 2: 0.22, 3: 0.12, 4: 0.28, 10: 0.12, 11: 0.2 } as Record<number, number>)[dia];
  let expr: Expr = "neutro", pose = SENTADO, olhar: [number, number] = [0, 0];
  // "Seu cérebro não aceita.": as pálpebras pesam em "não" e ele força o olho aberto
  if (f >= L(1) && f < L(2)) palpebra = 0.6 * Math.sin(Math.PI * prog(f, P(1, "não") - 6, P(1, "não") + 14));
  if (f >= L(4) && f < L(5)) { pose = LENDO; olhar = [0, 12]; }
  if (f >= L(5) && f < L(6)) expr = f >= P(5, "paciência") - 4 ? "irritado" : "neutro";
  if (f >= L(6) && f < L(7)) { expr = "medo"; olhar = [Math.sin(f / 6) > 0 ? -14 : 14, -6]; }
  if (f >= L(7) && f < L(9)) { pose = mistura(SENTADO, JOGANDO, suave(prog(f, P(7, "ganha") - 6, P(7, "fliperama")))); expr = f >= P(7, "ganha") ? "esperanca" : "neutro"; olhar = [16, 0]; }
  if (f >= L(9) && f < L(10)) { pose = mistura(JOGANDO, SENTADO, suave(prog(f, P(9, "para") - 2, P(9, "para") + 10))); olhar = [0, 0]; }
  if (f >= L(10) && f < L(12)) {
    // "ninguém fica acordado de verdade. Nem ele.": piscadas pesadas
    palpebra = 0.25 + 0.6 * Math.sin(Math.PI * prog(f, P(10, "verdade") - 4, P(10, "verdade") + 10)) + 0.7 * Math.sin(Math.PI * prog(f, P(11, "ele") - 4, P(11, "ele") + 12));
  }
  if (f >= L(12)) palpebra = 0; // "de olho aberto"
  return { expr, palpebra: clamp(palpebra), olheiras, pose, olhar, rot: 0, dy: resp * 0.5 };
};

/** piscadas pretas da revelação: 3 quadros cada, no máximo ~2,5 por segundo */
export const PISCADAS = () => [P(12, "dorme"), P(12, "pedaços"), P(12, "segundos"), Math.round((P(12, "segundos") + P(12, "olho")) / 2), P(12, "olho")];
const piscando = (f: number) => PISCADAS().some((p) => f >= p && f < p + 3);

/** a câmera: respiro lento de zoom em volta do rosto; aproxima nas linhas 10-12; volta ao frame 0 na última */
const zoom = (f: number) => {
  const base = 1 + 0.02 * Math.sin((2 * Math.PI * (f >= L(13) ? f - DURACAO : f)) / 240);
  if (f >= L(13)) return base;
  const perto = 0.16 * suave(prog(f, L(10), L(12) + 10));
  return (base + perto) * punch(f, P(0, "nunca")) * punch(f, P(7, "fliperama")) * punch(f, P(9, "para")) * punch(f, L(12));
};

export const Cena: React.FC<{ f: number }> = ({ f }) => {
  const e = estado(f);
  const z = zoom(f);
  const noite = (f >= P(3, "um") && f < L(4)) || (f >= L(5) && f < L(7)) || (f >= L(9) && f < L(13));
  const escuro = f >= L(6) && f < L(7) ? 0.38 * suave(prog(f, P(6, "ver") - 6, P(6, "coisas"))) : 0;
  const sombras = f >= L(6) && f < L(7) ? suave(prog(f, P(6, "ver") - 6, P(6, "coisas"))) : 0;
  // o fliperama vem da direita e chega na palavra "fliperama"; sai em "para"
  const chega = suave(prog(f, P(7, "ganha") - 8, P(7, "fliperama")));
  const sai = suave(prog(f, P(9, "para"), P(9, "para") + 10));
  const flX = f >= L(7) && f < L(10) ? lerp(1180, 600, chega) + 620 * sai : 9999;
  const livro = f >= L(4) && f < L(5) ? entra(f, L(4) - 2) : 0;
  const repete = [P(4, "lê"), P(4, "frase"), P(4, "três")].filter((p) => f >= p).length;
  const raiva = f >= L(5) && f < L(6) ? entra(f, P(5, "paciência") - 2, 260) : 0;
  const dia = f >= P(3, "um") && f < L(13) ? contadorDe(f) : 0;
  const fl = (flX < 1200);
  return (
    <>
      <g transform={`translate(${PX} 640) scale(${z.toFixed(4)}) translate(${-PX} -640)`}>
        <Quarto />
        <Janela noite={noite} />
        <Cama />
        <RelogioParede f={f} />
        <Sombras k={sombras} f={f} />
        {escuro > 0 && <rect x={-300} y={-300} width={1680} height={2600} fill={COR.noite} opacity={escuro.toFixed(3)} />}
        <Cadeira x={PX} dy={PY - 805} />
        <Avatar id="p" x={PX} y={PY + e.dy} s={PS} pose={e.pose} expr={e.expr} olhar={e.olhar} rot={e.rot} roupa={ROUPA} sentado palpebra={e.palpebra} olheiras={e.olheiras} />
        {livro > 0 && <Livro x={PX} y={PY + 290} s={0.42 + 0.12 * livro} />}
        <Raiva x={PX + 120} y={PY - 110} k={raiva} />
        {fl && <Fliperama x={flX} y={640} />}
        {fl && chega >= 1 && sai <= 0 && <CaixaTexto lay={PLACAR()} fundo={false} k={entra(f, P(7, "fliperama"))} />}
      </g>
      {/* revelação: os pedaços de sono (piscadas pretas por cima da cena, abaixo dos textos) */}
      {piscando(f) && <rect x={0} y={0} width={1080} height={1920} fill={COR.preto} />}
      {f < L(2) && <CaixaTexto lay={TITULO()} k={f < 1 ? 1 : 1} />}
      {f >= P(2, "1964") && f < L(3) && <CaixaTexto lay={FATO_1964()} k={entra(f, P(2, "1964"))} />}
      {dia > 0 && <CaixaTexto lay={CONTADOR(dia)} k={1} />}
      {f >= P(4, "lê") && f < L(5) && repete > 0 && <CaixaTexto lay={LIVRO_VEZES(repete)} k={entra(f, [P(4, "lê"), P(4, "frase"), P(4, "três")][repete - 1], 260)} />}
      {f >= P(9, "para") && f < L(10) && <CaixaTexto lay={FATO_264()} k={entra(f, P(9, "para"))} />}
      {f >= P(12, "pedaços") && f < L(13) && <CaixaTexto lay={FATO_79()} k={entra(f, P(12, "pedaços"))} />}
    </>
  );
};

/** capa: o quarto, a pessoa no dia 11 (olheiras fundas, olho arregalado) e "11 DIAS SEM DORMIR" */
export const CenaCapa: React.FC = () => (
  <>
    <g transform={`translate(505 760) scale(1.7) translate(${-PX} ${-PY})`}>
      <Quarto />
      <Janela noite />
      <Cama />
      <RelogioParede f={40} />
      <Cadeira x={PX} dy={PY - 805} />
      <Avatar id="c" x={PX} y={PY} s={PS} pose={SENTADO} expr="choque" olhar={[0, 0]} roupa={ROUPA} sentado olheiras={1} />
    </g>
    <CaixaTexto lay={CAPA_TITULO()} />
  </>
);
