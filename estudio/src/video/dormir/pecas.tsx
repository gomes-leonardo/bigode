// Peças do quarto (SVG chapado, sem glow): parede, piso, janela (dia ou noite), cama, relógio de parede, tapete, cadeira,
// livro, fliperama, sombras das alucinações e o sinal de irritação. A pessoa é o personagem do canal (avatar.tsx).
import React from "react";
import { COR } from "./tema";

const f1 = (n: number) => n.toFixed(1);

/** quarto claro: parede, rodapé, piso de tábuas e tapete */
export const Quarto: React.FC = () => (
  <g>
    <rect x={-300} y={-300} width={1680} height={1760} fill={COR.parede} />
    <rect x={-300} y={1460} width={1680} height={800} fill={COR.piso} />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-300 + i * 200} 1460 L${-440 + i * 230} 2240`} stroke={COR.pisoLinha} strokeWidth={5} />)}
    <rect x={-300} y={1440} width={1680} height={26} fill={COR.rodape} stroke={COR.preto} strokeWidth={4} />
    <ellipse cx={360} cy={1540} rx={300} ry={56} fill={COR.paredeSombra} stroke={COR.preto} strokeWidth={4} />
  </g>
);

/** janela com o céu do dia ou da noite (k 0 = dia, 1 = noite) */
export const Janela: React.FC<{ noite: boolean }> = ({ noite }) => (
  <g>
    <rect x={610} y={650} width={280} height={340} fill={noite ? COR.ceuNoite : COR.ceuDia} />
    {noite ? (
      <g>
        <path d="M800 720 A34 34 0 1 0 834 770 A26 26 0 1 1 800 720 Z" fill={COR.branco} />
        {[[650, 700], [700, 860], [860, 900], [760, 940], [660, 940]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill={COR.branco} />)}
      </g>
    ) : (
      <g>
        <ellipse cx={690} cy={760} rx={46} ry={18} fill={COR.branco} />
        <ellipse cx={720} cy={748} rx={30} ry={16} fill={COR.branco} />
      </g>
    )}
    <rect x={610} y={650} width={280} height={340} fill="none" stroke={COR.moldura} strokeWidth={18} />
    <rect x={601} y={641} width={298} height={358} fill="none" stroke={COR.preto} strokeWidth={5} />
    <path d="M750 650 L750 990 M610 820 L890 820" stroke={COR.moldura} strokeWidth={12} />
    <rect x={590} y={990} width={320} height={22} fill={COR.moldura} stroke={COR.preto} strokeWidth={4} />
  </g>
);

/** cama no canto direito */
export const Cama: React.FC = () => (
  <g>
    <rect x={960} y={1040} width={160} height={420} rx={12} fill={COR.madeira} stroke={COR.preto} strokeWidth={6} />
    <rect x={600} y={1190} width={520} height={110} rx={14} fill={COR.lencol} stroke={COR.preto} strokeWidth={6} />
    <rect x={880} y={1150} width={170} height={66} rx={26} fill={COR.travesseiro} stroke={COR.preto} strokeWidth={5} />
    <path d="M600 1236 L1120 1236 L1120 1330 Q860 1350 600 1330 Z" fill={COR.coberta} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
    <rect x={610} y={1330} width={24} height={130} fill={COR.madeiraEscura} />
  </g>
);

/** relógio de parede; os ponteiros andam rápido (o tempo passando) */
export const RelogioParede: React.FC<{ f: number }> = ({ f }) => (
  <g transform="translate(150 430)">
    <circle r={60} fill={COR.branco} stroke={COR.preto} strokeWidth={8} />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -50 L0 -42" stroke={COR.preto} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
    <path d="M0 0 L0 -26" stroke={COR.preto} strokeWidth={9} strokeLinecap="round" transform={`rotate(${f1(f * 1.5)})`} />
    <path d="M0 0 L0 -42" stroke={COR.preto} strokeWidth={6} strokeLinecap="round" transform={`rotate(${f1(f * 18)})`} />
    <circle r={6} fill={COR.preto} />
  </g>
);

/** cadeira de frente: encosto atrás da pessoa, assento e pernas (o personagem é desenhado por cima) */
export const Cadeira: React.FC<{ x: number; dy?: number }> = ({ x, dy = 0 }) => (
  <g transform={`translate(0 ${dy})`}>
    <rect x={x - 150} y={900} width={300} height={340} rx={24} fill={COR.madeira} stroke={COR.preto} strokeWidth={7} />
    <rect x={x - 118} y={930} width={236} height={60} rx={14} fill={COR.madeiraEscura} />
    {[-118, 118].map((dx) => <rect key={dx} x={x + dx - 9} y={1262} width={18} height={180} fill={COR.madeiraEscura} stroke={COR.preto} strokeWidth={4} />)}
    {[-150, 150].map((dx) => <rect key={dx} x={x + dx - 12} y={1262} width={24} height={238} fill={COR.madeira} stroke={COR.preto} strokeWidth={5} />)}
    <rect x={x - 170} y={1232} width={340} height={36} rx={10} fill={COR.madeira} stroke={COR.preto} strokeWidth={6} />
  </g>
);

/** livro aberto (na altura do peito), visto de frente */
export const Livro: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
    <path d="M-150 -70 L0 -50 L150 -70 L150 70 L0 90 L-150 70 Z" fill={COR.vermelho} stroke={COR.preto} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-138 -60 L0 -42 L0 78 L-138 60 Z M138 -60 L0 -42 L0 78 L138 60 Z" fill={COR.branco} stroke={COR.preto} strokeWidth={4} strokeLinejoin="round" />
    {[-30, -10, 10, 30, 50].map((dy) => <path key={dy} d={`M-120 ${dy - 10} L-20 ${dy + 4} M20 ${dy + 4} L120 ${dy - 10}`} stroke={COR.cinza} strokeWidth={5} />)}
  </g>
);

/** fliperama (gabinete de arcade) com tela e controles; (x, y) = canto de cima à esquerda */
export const Fliperama: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${f1(x)} ${f1(y)})`}>
    <path d="M0 40 L340 0 L340 820 L0 820 Z" fill={COR.fliperama} stroke={COR.preto} strokeWidth={8} strokeLinejoin="round" />
    <path d="M10 44 L330 8 L330 90 L10 110 Z" fill={COR.acento} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
    <rect x={40} y={130} width={270} height={230} rx={14} fill={COR.tela} stroke={COR.preto} strokeWidth={8} />
    <path d="M-30 400 L340 380 L340 470 L-30 470 Z" fill={COR.fliperamaClaro} stroke={COR.preto} strokeWidth={7} strokeLinejoin="round" />
    <path d="M40 420 L40 370" stroke={COR.preto} strokeWidth={12} strokeLinecap="round" />
    <circle cx={40} cy={362} r={22} fill={COR.vermelho} stroke={COR.preto} strokeWidth={5} />
    {[150, 210, 270].map((bx, i) => <circle key={bx} cx={bx} cy={428} r={18} fill={[COR.acento, COR.vermelho, COR.branco][i]} stroke={COR.preto} strokeWidth={5} />)}
    <rect x={60} y={540} width={220} height={200} rx={10} fill={COR.fliperamaClaro} stroke={COR.preto} strokeWidth={5} />
  </g>
);

/** sombras e formas que "não estão ali" (k 0..1 = aparecendo) */
export const Sombras: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  if (k <= 0) return null;
  const s = 0.9 + 0.1 * Math.sin(f / 7);
  return (
    <g opacity={f1(Math.min(1, k))}>
      {/* vulto alto na parede da esquerda */}
      <g transform={`translate(150 ${f1(1120 - 40 * k)}) scale(1 ${f1(s)})`}>
        <path d="M-70 0 C-80 -200 -60 -380 -40 -420 C-60 -470 -50 -540 0 -548 C50 -540 60 -470 40 -420 C60 -380 80 -200 70 0 Z" fill={COR.sombra} opacity={0.82} />
      </g>
      {/* olhos no escuro, perto do teto */}
      {[[470, 300], [560, 300]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y + 4 * Math.sin(f / 5)} rx={22} ry={f1(10 * (0.4 + 0.6 * Math.abs(Math.sin(f / 9))))} fill={COR.branco} stroke={COR.sombra} strokeWidth={14} />)}
      {/* mancha subindo do chão, à direita */}
      <path d={`M640 1460 C660 ${f1(1300 - 60 * k)} 720 ${f1(1250 - 80 * k)} 780 ${f1(1300 - 40 * k)} C820 ${f1(1220 - 70 * k)} 900 ${f1(1240 - 50 * k)} 930 1460 Z`} fill={COR.sombra} opacity={0.8} />
    </g>
  );
};

/** sinal de irritação (quatro traços curvos) ao lado da cabeça */
export const Raiva: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${f1(k)})`}>
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M14 -40 Q20 -18 40 -14" fill="none" stroke={COR.vermelho} strokeWidth={12} strokeLinecap="round" transform={`rotate(${a})`} />
      ))}
    </g>
  )
);
