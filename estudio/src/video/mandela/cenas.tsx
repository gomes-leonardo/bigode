// As cenas do Short do Efeito Mandela, presas às palavras-chave do voice.json (regra 3). A constante é a moldura vazia
// com contorno amarelo-ouro, sempre no centro exato da tela: tudo acontece dentro ou em volta dela. Virada (~55 %): a
// câmera abre e a moldura vira uma de 40, com a mesma marca vermelha acendendo em todas. Revelação (~85 %): a imagem
// entra em "É" e se desmonta e remonta quatro vezes, cada vez mais torta. O último plano é o enquadramento do frame 0
// com uma pilha de cópias desfocadas atrás da moldura (loop).
import React from "react";
import { spring } from "remotion";
import { Bigode, Borrao, Cartola, Fichas, Fumaca, Lembranca, Lupa, Mao, Marca, Moldura, Monoculo, N_PECAS, Rabo, rnd, type Peca } from "./pecas";
import { CaixaTexto, layout, type ItemTexto, type LinhaTexto } from "./textos";
import { COR, MOLDURA } from "./tema";
import { DURACAO, FPS, L, P } from "./tempo";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const prog = (f: number, a: number, b: number) => clamp((f - a) / Math.max(1, b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const suave = (x: number) => x * x * (3 - 2 * x);
const entra = (f: number, de: number, rigido = 190) => (f < de ? 0 : spring({ frame: f - de, fps: FPS, config: { damping: 15, stiffness: rigido, mass: 0.6 } }));
const sino = (f: number, a: number, b: number, c: number, d: number) => (f < a || f > d ? 0 : f < b ? suave(prog(f, a, b)) : f < c ? 1 : 1 - suave(prog(f, c, d)));

// ---------- textos (medidos e validados em textos.tsx) ----------
const lin = (t: string, tam: number, cor?: string): LinhaTexto => ({ t, tam, cor });
const CX = 500; // centro da área segura (x 60-940)
export const TITULO = () => layout([lin("E SE SUA", 100, COR.cinza), lin("MEMÓRIA", 130), lin("MENTISSE?", 100, COR.cinza)], CX, 252);
const TESTE = (n: number) => layout([lin(`TESTE ${n}`, 120)], CX, 300);
const NUNCA = () => layout([lin("NUNCA", 110), lin("EXISTIU", 110, COR.cinza)], CX, 300);
const QUARENTA = () => layout([lin("40", 150), lin("IMAGENS", 100, COR.cinza)], CX, 270);
const SALVOU = () => layout([lin("VOCÊ SALVOU", 100), lin("EM CIMA", 100, COR.cinza)], CX, 300);
export const CAPA_TITULO = () => layout([lin("O MONÓCULO", 96), lin("NUNCA", 110, COR.cinza), lin("EXISTIU", 110, COR.cinza)], CX, 262);

export const textosFixos = (): ItemTexto[] => [
  { id: "título", de: 0, ate: L(2), lay: TITULO(), minTam: 100 },
  { id: "TESTE 1", de: L(2), ate: P(5, "nunca"), lay: TESTE(1), minTam: 120 },
  { id: "NUNCA EXISTIU", de: P(5, "nunca"), ate: L(7), lay: NUNCA(), minTam: 110 },
  { id: "TESTE 2", de: L(7), ate: L(9), lay: TESTE(2), minTam: 120 },
  { id: "40 IMAGENS", de: P(9, "quarenta"), ate: L(11), lay: QUARENTA(), minTam: 100 },
  { id: "VOCÊ SALVOU EM CIMA", de: P(14, "salvar"), ate: L(15), lay: SALVOU(), minTam: 100 },
];

// ---------- a lembrança que se remonta torta (revelação) ----------
const CICLOS = () => [P(14, "remontar") + 6, P(14, "cena"), P(14, "zero"), P(14, "salvar")];
const ERRO = [8, 18, 30, 44], GIRO = [3, 7, 12, 18];
const pecasEm = (f: number): Peca[] => Array.from({ length: N_PECAS }, (_, i) => {
  const ang = rnd(i + 17) * Math.PI * 2, sinal = rnd(i + 29) > 0.5 ? 1 : -1;
  let dx = 0, dy = 0, rot = 0;
  CICLOS().forEach((s, k) => {
    if (f < s) return;
    const erro: Peca = { dx: Math.cos(ang) * ERRO[k], dy: Math.sin(ang) * ERRO[k], rot: sinal * GIRO[k] };
    const antes: Peca = k === 0 ? { dx: 0, dy: 0, rot: 0 } : { dx: Math.cos(ang) * ERRO[k - 1], dy: Math.sin(ang) * ERRO[k - 1], rot: sinal * GIRO[k - 1] };
    const fora = { dx: Math.cos(ang + 0.7) * 110, dy: Math.sin(ang + 0.7) * 110, rot: sinal * 40 };
    if (f < s + 3) { const k1 = suave(prog(f, s, s + 3)); dx = lerp(antes.dx, fora.dx, k1); dy = lerp(antes.dy, fora.dy, k1); rot = lerp(antes.rot, fora.rot, k1); }
    else { const k2 = suave(prog(f, s + 3, s + 8)); dx = lerp(fora.dx, erro.dx, k2); dy = lerp(fora.dy, erro.dy, k2); rot = lerp(fora.rot, erro.rot, k2); }
  });
  return { dx, dy, rot };
});
export const ESTALOS = () => CICLOS().map((s) => s + 7);

// ---------- câmera e grade ----------
/** respiro lento de zoom (±1,2 %) em volta do centro da moldura; na última cena com a mesma fase do frame 0 */
const respiro = (f: number) => 1 + 0.012 * Math.sin((2 * Math.PI * (f >= L(15) ? f - DURACAO : f)) / 240);
/** a câmera abre até a moldura virar uma de 40 (escala 0,283) e volta em "Lembrar" */
const abertura = (f: number) => {
  const q = P(9, "quarenta");
  if (f < q - 2 || f >= L(13) + 12) return 1;
  if (f < L(13)) return lerp(1, 0.283, suave(prog(f, q - 2, q + 10)));
  return lerp(0.283, 1, suave(prog(f, L(13), L(13) + 12)));
};
const PASSO = 707; // distância entre molduras no mundo (200 px na tela com a câmera aberta)
const GRADE = Array.from({ length: 40 }, (_, i) => ({ c: (i % 5) - 2, r: Math.floor(i / 5) - 4 })); // 5 colunas x 8 linhas

export const Cena: React.FC<{ f: number }> = ({ f }) => {
  const { cx, cy } = MOLDURA;
  const palido = f >= L(7) && f < L(9);
  const z = respiro(f) * abertura(f);
  const borrao = Math.max(sino(f, P(0, "memória"), P(0, "memória") + 14, P(0, "nada"), P(0, "nada") + 16), sino(f, P(1, "reescreve"), P(1, "reescreve") + 11, P(1, "tudo"), P(1, "tudo") + 16));
  const temGrade = f >= P(9, "quarenta") - 2 && f < L(13) + 12;
  const marca = f >= P(10, "detalhe") - 2 && f < L(13) ? entra(f, P(10, "detalhe") - 2, 240) : 0;
  const objetos = f >= L(4) && f < L(7);
  const some = prog(f, P(5, "nunca"), P(5, "nunca") + 12);
  const acende = f >= P(4, "monóculo") + 4 ? 0.6 + 0.4 * Math.abs(Math.sin((f - P(4, "monóculo")) / 3)) : 0;
  return (
    <>
      <rect x={0} y={0} width={1080} height={1920} fill={COR.fundo} />
      {palido && <circle cx={cx} cy={cy} r={(1150 * suave(prog(f, L(7) - 2, L(8) - 2))).toFixed(1)} fill={COR.amareloPalido} />}
      {/* fichas e notas caindo em volta (já caindo no primeiro quadro do corte) */}
      {f >= L(2) && f < L(4) && <Fichas t={f - L(2) + 200} />}
      {/* as cópias atrás da moldura, saindo de foco (último plano) */}
      {f >= L(15) && Array.from({ length: 6 }, (_, i) => {
        const k = i + 1;
        return (
          <g key={i}>
            <defs><filter id={`copia${i}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={2 + 2.2 * k} /></filter></defs>
            <g transform={`translate(${cx} ${cy}) scale(${(respiro(f) * (1 - 0.03 * k)).toFixed(4)}) translate(${-cx} ${-cy})`} opacity={(0.85 - 0.11 * k).toFixed(2)}>
              <Moldura dx={(rnd(i + 3) - 0.5) * 70 * k + 6 * Math.sin(f / 13 + i)} dy={(rnd(i + 9) - 0.5) * 60 * k - 18 * k} rot={(rnd(i + 5) - 0.5) * 7 * k} ouro={false} dentro={COR.fundo} filtro={`url(#copia${i})`} />
            </g>
          </g>
        );
      })}
      {/* o mundo: a moldura (e, com a câmera aberta, as outras 39) */}
      <g transform={`translate(${cx} ${cy}) scale(${z.toFixed(4)}) translate(${-cx} ${-cy})`}>
        {temGrade && GRADE.map((g, i) => (g.c === 0 && g.r === 0 ? null : <Moldura key={i} dx={g.c * PASSO} dy={g.r * PASSO} ouro={false} />))}
        <Moldura dentro={palido ? COR.amareloPalidoMoldura : COR.fundoMoldura} />
        {temGrade && GRADE.map((g, i) => <Marca key={i} dx={g.c * PASSO} dy={g.r * PASSO} k={marca} />)}
        <Borrao k={borrao} f={f} id="borrao" />
        {objetos && (
          <g>
            <g transform={`translate(${cx} 830) scale(${entra(f, L(4) - 3).toFixed(3)}) translate(${-cx} -830)`}><Cartola x={cx} y={830} s={1} /></g>
            {f >= P(4, "bigode") - 3 && <g transform={`translate(${cx} 1030) scale(${entra(f, P(4, "bigode") - 3).toFixed(3)}) translate(${-cx} -1030)`}><Bigode x={cx} y={1030} s={0.95} /></g>}
            {f >= P(4, "monóculo") - 3 && <Monoculo x={cx + 75} y={935} s={entra(f, P(4, "monóculo") - 3) * 0.85} acende={f < L(5) ? acende : 0} some={some} />}
            <Fumaca x={cx + 75} y={935} k={prog(f, P(5, "nunca"), P(5, "nunca") + 40)} id="fumaca" />
          </g>
        )}
        {f >= L(8) && f < L(9) && <Rabo ponta={sino(f, P(8, "preta") - 4, P(8, "preta") + 6, P(8, "nunca"), P(8, "nunca") + 14)} />}
        {f >= L(14) && f < L(15) && <Lembranca pecas={pecasEm(f)} />}
      </g>
      {/* plano 1 da mão: a lupa percorre a moldura do centro devagar; nada muda */}
      {f >= L(11) && f < L(13) && (() => {
        const k = suave(prog(f, L(11) - 6, L(13)));
        const lx = lerp(470, 610, k), ly = lerp(905, 1015, k), r = 100;
        return (
          <g>
            <Lupa x={lx} y={ly} r={r} />
            <Mao x={lx + r * 1.75} y={ly + r * 1.75} ang={-45} s={0.62} segura />
          </g>
        );
      })()}
      {/* plano 2 da mão: ela se aproxima para pegar a moldura */}
      {f >= L(13) && f < L(14) && (() => {
        const k = suave(prog(f, L(13) - 2, P(13, "arquivo")));
        return <Mao x={lerp(1160, 880, k)} y={lerp(1760, 1290, k)} ang={-38} s={0.8} />;
      })()}
      {f < L(2) && <CaixaTexto lay={TITULO()} />}
      {f >= L(2) && f < P(5, "nunca") && <CaixaTexto lay={TESTE(1)} k={entra(f, L(2) - 2)} />}
      {f >= P(5, "nunca") && f < L(7) && <CaixaTexto lay={NUNCA()} k={entra(f, P(5, "nunca"))} />}
      {f >= L(7) && f < L(9) && <CaixaTexto lay={TESTE(2)} k={entra(f, L(7) - 2)} />}
      {f >= P(9, "quarenta") && f < L(11) && <CaixaTexto lay={QUARENTA()} k={entra(f, P(9, "quarenta"))} />}
      {f >= P(14, "salvar") && f < L(15) && <CaixaTexto lay={SALVOU()} k={entra(f, P(14, "salvar"))} />}
    </>
  );
};

/** capa: O MONÓCULO NUNCA EXISTIU; a moldura vazia no centro e um monóculo se desfazendo em fumaça dentro dela */
export const CenaCapa: React.FC = () => (
  <>
    <rect x={0} y={0} width={1080} height={1920} fill={COR.fundo} />
    <Moldura />
    <Monoculo x={MOLDURA.cx - 20} y={MOLDURA.cy + 30} s={1.5} acende={0.35} some={0.35} />
    <Fumaca x={MOLDURA.cx - 20} y={MOLDURA.cy + 30} k={0.4} id="fumacaCapa" />
    <CaixaTexto lay={CAPA_TITULO()} />
  </>
);
