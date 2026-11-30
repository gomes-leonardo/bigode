// Peças do Short do Efeito Mandela (SVG chapado). Por direitos autorais nada de personagem: só detalhes soltos
// (cartola, bigode e monóculo sem rosto; a silhueta de um rabo em zigue-zague), fichas e notas genéricas, uma mão.
import React from "react";
import { COR, MOLDURA } from "./tema";

const f1 = (n: number) => n.toFixed(1);
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** a constante: a moldura vazia em amarelo-ouro (o contorno é a única cor reservada); (dx, dy) = deslocamento no mundo */
export const Moldura: React.FC<{ dx?: number; dy?: number; dentro?: string; ouro?: boolean; filtro?: string; rot?: number }> = ({ dx = 0, dy = 0, dentro = COR.fundoMoldura, ouro = true, filtro, rot = 0 }) => {
  const { cx, cy, w, h, borda } = MOLDURA;
  const x = cx + dx - w / 2, y = cy + dy - h / 2;
  return (
    <g filter={filtro} transform={rot ? `rotate(${f1(rot)} ${cx + dx} ${cy + dy})` : undefined}>
      <rect x={x} y={y} width={w} height={h} fill={dentro} />
      <rect x={x + borda / 2} y={y + borda / 2} width={w - borda} height={h - borda} fill="none" stroke={ouro ? COR.ouro : COR.cinzaMedio} strokeWidth={borda} />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={COR.preto} strokeWidth={4} />
      <rect x={x + borda} y={y + borda} width={w - 2 * borda} height={h - 2 * borda} fill="none" stroke={COR.preto} strokeWidth={3} />
    </g>
  );
};

/** borrão que se forma e se desfaz dentro da moldura (k 0..1 = quanto está formado) */
export const Borrao: React.FC<{ k: number; f: number; id: string }> = ({ k, f, id }) => {
  if (k <= 0.01) return null;
  const { cx, cy } = MOLDURA;
  return (
    <g opacity={f1(Math.min(1, k * 1.2))}>
      <defs><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={f1(34 - 18 * k)} /></filter></defs>
      <g filter={`url(#${id})`}>
        <ellipse cx={cx - 40 + 20 * Math.sin(f / 9)} cy={cy - 40} rx={f1(120 * k)} ry={f1(150 * k)} fill={COR.cinza} />
        <ellipse cx={cx + 60} cy={cy + 60 + 15 * Math.cos(f / 7)} rx={f1(90 * k)} ry={f1(110 * k)} fill={COR.branco} opacity={0.7} />
        <circle cx={cx - 20} cy={cy + 120} r={f1(70 * k)} fill={COR.cinzaMedio} />
      </g>
    </g>
  );
};

/** fichas e notas de jogo genéricas caindo devagar em volta da moldura (sem marca nenhuma) */
export const Fichas: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {Array.from({ length: 16 }, (_, i) => {
      const lado = i % 2 ? 1 : -1;
      const x = 540 + lado * (300 + 120 * rnd(i + 3)) + 30 * Math.sin(t / 20 + i);
      const y = -200 + (((t * (3 + 2 * rnd(i + 7)) + rnd(i + 11) * 2300) % 2300));
      const rot = (t * (1 + 2 * rnd(i + 5)) + 90 * rnd(i)) % 360;
      return (
        <g key={i} transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})`}>
          {i % 3 === 0 ? (
            <g>
              <rect x={-70} y={-36} width={140} height={72} rx={6} fill={COR.nota} stroke={COR.preto} strokeWidth={4} />
              <rect x={-58} y={-26} width={116} height={52} rx={4} fill="none" stroke={COR.notaEscura} strokeWidth={4} />
              <circle r={16} fill={COR.notaEscura} />
            </g>
          ) : i % 3 === 1 ? (
            <g>
              <ellipse cx={0} cy={8} rx={40} ry={14} fill={COR.cinzaMedio} stroke={COR.preto} strokeWidth={4} />
              <ellipse cx={0} cy={0} rx={40} ry={14} fill={COR.prata} stroke={COR.preto} strokeWidth={4} />
            </g>
          ) : (
            <g>
              <rect x={-30} y={-30} width={60} height={60} rx={10} fill={COR.branco} stroke={COR.preto} strokeWidth={4} />
              {[[-12, -12], [12, 12], [0, 0]].map(([a, b], j) => <circle key={j} cx={a} cy={b} r={6} fill={COR.preto} />)}
            </g>
          )}
        </g>
      );
    })}
  </g>
);

/** cartola solta */
export const Cartola: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${f1(s)})`}>
    <path d="M-70 40 L-62 -110 L62 -110 L70 40 Z" fill={COR.cinzaEscuro} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-68} y={0} width={136} height={24} fill={COR.cinzaMedio} stroke={COR.preto} strokeWidth={5} />
    <ellipse cx={0} cy={44} rx={120} ry={22} fill={COR.cinzaEscuro} stroke={COR.preto} strokeWidth={6} />
  </g>
);

/** bigode solto (branco) */
export const Bigode: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${f1(s)})`}>
    <path d="M0 -6 C-30 -34 -70 -30 -96 -8 C-112 6 -126 2 -134 -10 C-128 26 -80 40 -40 24 C-20 16 -8 8 0 4 C8 8 20 16 40 24 C80 40 128 26 134 -10 C126 2 112 6 96 -8 C70 -30 30 -34 0 -6 Z" fill={COR.branco} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

/** monóculo solto: aro, lente e correntinha; `acende` 0..1 = a lente fica branca */
export const Monoculo: React.FC<{ x: number; y: number; s: number; acende?: number; some?: number }> = ({ x, y, s, acende = 0, some = 0 }) => (
  some >= 1 ? null : (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${f1(s)})`} opacity={f1(1 - some)}>
      <path d="M46 40 Q80 120 40 190" fill="none" stroke={COR.prata} strokeWidth={6} strokeDasharray="10 6" />
      <circle r={58} fill={acende > 0 ? COR.branco : "#2A2D33"} opacity={acende > 0 ? f1(0.4 + 0.6 * acende) : 0.6} />
      <circle r={58} fill="none" stroke={COR.preto} strokeWidth={22} />
      <circle r={58} fill="none" stroke={COR.prata} strokeWidth={12} />
      <path d="M-26 -30 Q-10 -42 12 -40" fill="none" stroke={COR.branco} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
    </g>
  )
);

/** fumaça: baforadas cinza que sobem e saem da moldura pela direita (k 0..1) */
export const Fumaca: React.FC<{ x: number; y: number; k: number; id: string }> = ({ x, y, k, id }) => {
  if (k <= 0 || k >= 1) return null;
  return (
    <g opacity={f1(1 - k)}>
      <defs><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={f1(6 + 10 * k)} /></filter></defs>
      <g filter={`url(#${id})`}>
        {Array.from({ length: 10 }, (_, i) => {
          const a = -0.9 + 0.5 * rnd(i + 2), d = 60 + 420 * k * (0.6 + 0.6 * rnd(i + 5));
          return <circle key={i} cx={f1(x + Math.cos(a) * d)} cy={f1(y + Math.sin(a) * d - 80 * k)} r={f1((26 + 24 * rnd(i)) * (0.7 + k))} fill={COR.cinza} />;
        })}
      </g>
    </g>
  );
};

/** silhueta de um rabo em zigue-zague (genérica); `ponta` 0..1 = a ponta escurecendo */
export const Rabo: React.FC<{ ponta: number }> = ({ ponta }) => {
  const { cx, cy } = MOLDURA;
  const corpo = `M${cx - 120} ${cy + 230} L${cx - 40} ${cy + 120} L${cx - 90} ${cy + 90} L${cx + 20} ${cy - 30} L${cx - 30} ${cy - 50} L${cx + 120} ${cy - 210} L${cx + 40} ${cy - 40} L${cx + 90} ${cy - 20} L${cx - 10} ${cy + 110} L${cx + 30} ${cy + 130} Z`;
  return (
    <g>
      <path d={corpo} fill={COR.cinzaMedio} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
      {ponta > 0 && <path d={`M${cx + 120} ${cy - 210} L${cx + 52} ${cy - 120} L${cx + 92} ${cy - 132} Z`} fill={COR.preto} opacity={f1(ponta)} />}
    </g>
  );
};

/** marca vermelha (o "mesmo detalhe"), no canto de cima à direita de cada moldura (em coordenadas do mundo) */
export const Marca: React.FC<{ dx: number; dy: number; k: number }> = ({ dx, dy, k }) => (
  k <= 0 ? null : <circle cx={MOLDURA.cx + dx + 150} cy={MOLDURA.cy + dy - 210} r={f1(46 * k)} fill={COR.vermelho} stroke={COR.preto} strokeWidth={6} />
);

/** mão (com punho de manga) vinda de baixo à direita; `pega` = dedos fechados no cabo de uma lupa */
export const Mao: React.FC<{ x: number; y: number; ang: number; s?: number; segura?: boolean }> = ({ x, y, ang, s = 1, segura = false }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${s})`}>
    <rect x={-70} y={80} width={140} height={420} rx={30} fill={COR.manga} stroke={COR.preto} strokeWidth={7} />
    <rect x={-60} y={60} width={120} height={50} rx={18} fill={COR.cinzaMedio} stroke={COR.preto} strokeWidth={6} />
    <rect x={-62} y={-60} width={124} height={130} rx={44} fill={COR.pele} stroke={COR.preto} strokeWidth={7} />
    {segura ? (
      [-40, -14, 12, 38].map((dx) => <rect key={dx} x={dx - 13} y={-92} width={26} height={60} rx={13} fill={COR.pele} stroke={COR.preto} strokeWidth={6} />)
    ) : (
      [[-44, 92, -6], [-16, 112, -2], [12, 108, 2], [38, 90, 6]].map(([dx, h, a]) => (
        <rect key={dx} x={dx - 13} y={-48 - h} width={26} height={h + 10} rx={13} fill={COR.pele} stroke={COR.preto} strokeWidth={6} transform={`rotate(${a} ${dx} -50)`} />
      ))
    )}
    <rect x={44} y={-40} width={28} height={84} rx={14} fill={COR.pele} stroke={COR.preto} strokeWidth={6} transform="rotate(-38 58 0)" />
  </g>
);

/** lupa: aro, vidro e cabo; (x, y) = centro do vidro */
export const Lupa: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${f1(x)} ${f1(y)})`}>
    <path d={`M${f1(r * 0.7)} ${f1(r * 0.7)} L${f1(r * 1.6)} ${f1(r * 1.6)}`} stroke={COR.preto} strokeWidth={38} strokeLinecap="round" />
    <path d={`M${f1(r * 0.7)} ${f1(r * 0.7)} L${f1(r * 1.6)} ${f1(r * 1.6)}`} stroke={COR.cinzaEscuro} strokeWidth={26} strokeLinecap="round" />
    <circle r={r} fill={COR.branco} opacity={0.12} />
    <circle r={r} fill="none" stroke={COR.preto} strokeWidth={22} />
    <circle r={r} fill="none" stroke={COR.cinza} strokeWidth={12} />
  </g>
);

/** a lembrança dentro da moldura: casa, árvore, sol e nuvem em peças; cada peça recebe (dx, dy, rot) */
export type Peca = { dx: number; dy: number; rot: number };
export const Lembranca: React.FC<{ pecas: Peca[] }> = ({ pecas }) => {
  const { cx, cy } = MOLDURA;
  const P = (i: number, cxp: number, cyp: number, el: React.ReactNode) => (
    <g key={i} transform={`translate(${f1(pecas[i].dx)} ${f1(pecas[i].dy)}) rotate(${f1(pecas[i].rot)} ${cxp} ${cyp})`}>{el}</g>
  );
  return (
    <g>
      {P(0, cx, cy + 200, <rect x={cx - 214} y={cy + 160} width={428} height={114} fill={COR.cinzaMedio} />)}
      {P(1, cx + 120, cy - 170, <circle cx={cx + 120} cy={cy - 170} r={50} fill={COR.branco} stroke={COR.preto} strokeWidth={5} />)}
      {P(2, cx - 110, cy - 190, <ellipse cx={cx - 110} cy={cy - 190} rx={70} ry={28} fill={COR.cinza} stroke={COR.preto} strokeWidth={4} />)}
      {P(3, cx - 40, cy + 70, <rect x={cx - 120} y={cy - 10} width={160} height={170} fill={COR.branco} stroke={COR.preto} strokeWidth={6} />)}
      {P(4, cx - 40, cy - 50, <path d={`M${cx - 140} ${cy - 6} L${cx - 40} ${cy - 96} L${cx + 60} ${cy - 6} Z`} fill={COR.cinzaEscuro} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />)}
      {P(5, cx - 40, cy + 110, <rect x={cx - 62} y={cy + 70} width={44} height={90} fill={COR.cinzaMedio} stroke={COR.preto} strokeWidth={5} />)}
      {P(6, cx + 130, cy + 90, <rect x={cx + 118} y={cy + 40} width={26} height={120} fill={COR.cinzaEscuro} stroke={COR.preto} strokeWidth={5} />)}
      {P(7, cx + 130, cy + 10, <circle cx={cx + 130} cy={cy + 10} r={64} fill={COR.cinza} stroke={COR.preto} strokeWidth={6} />)}
    </g>
  );
};
export const N_PECAS = 8;
