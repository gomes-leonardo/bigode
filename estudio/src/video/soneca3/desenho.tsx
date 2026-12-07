// Desenho 2D chapado do Short "soneca" v3: cenários onde o PALITO aparece (sala, quarto), o despertador de duas
// campainhas, e os ícones (bateria, seta, visto, X, z, sininho, bola de ferro). Formas simples, sem textura, fundo
// escuro-quente, luz de tarde manteiga pela janela. Cores reservadas iguais às do 3D (src/video/soneca/pecas).
import React from "react";
import { CORAL, MANT, MANT_L, MANT_S, PEROLA } from "../soneca/pecas";
import { PALITO } from "../../kit/Palito";

export const K = { fundo: "#21150D", parede: "#4B3323", parede2: "#3E2A1C", chao: "#2D1D13", rodape: "#33221A", janela: "#6B4A30", sofa: "#B98958", sofaS: "#8F6238", sofaL: "#CB9C6A", almof: "#DDB983", madeira: "#8A5E3A", madeiraS: "#684327", colchao: "#E3D0AA", cobertor: "#A5673D", cobertorS: "#874F2E", trav: "#F0E3C6", travS: "#D9C8A4", tapete: "#5E3D29", ferro: "#7D7A76", ferroS: "#55524F", bege: "#E9D2A8" } as const;
const T = PALITO.traco;

/** câmera 2D: o ponto (cx, cy) do mundo cai em (px, py) da tela com escala s; `f` = fator de parallax da camada (1 = plano principal) */
export const cam2 = (s: number, cx: number, cy: number, px = 540, py = 960, f = 1) => { const sf = 1 + (s - 1) * f, x = 540 + (cx - 540) * f, y = 960 + (cy - 960) * f, qx = 540 + (px - 540) * f, qy = 960 + (py - 960) * f; return `translate(${qx} ${qy}) scale(${sf}) translate(${-x} ${-y})`; };
export type Cam = { s: number; cx: number; cy: number; px?: number; py?: number };
export const Camada: React.FC<{ cam: Cam; f?: number; children: React.ReactNode }> = ({ cam, f = 1, children }) => <g transform={cam2(cam.s, cam.cx, cam.cy, cam.px, cam.py, f)}>{children}</g>;
export const Palco: React.FC<{ children: React.ReactNode; fundo?: string; estilo?: React.CSSProperties }> = ({ children, fundo = K.fundo, estilo }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, backgroundColor: fundo, ...estilo }}>{children}</svg>
);

/** janela com a luz de tarde manteiga + o facho de luz na parede e no chão. `luz` 0–1 */
export const Janela: React.FC<{ x: number; y: number; w: number; h: number; luz?: number; facho?: [number, number] }> = ({ x, y, w, h, luz = 1, facho = [520, 760] }) => (<g>
  <polygon points={`${x},${y} ${x + w},${y} ${x + w + facho[0]},${y + facho[1]} ${x + facho[0] - w * 0.2},${y + facho[1]}`} fill={MANT} opacity={0.13 * luz} />
  <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={10} fill={K.janela} />
  <rect x={x} y={y} width={w} height={h} rx={4} fill={MANT_L} opacity={0.35 + 0.6 * luz} />
  <rect x={x + w / 2 - 6} y={y} width={12} height={h} fill={K.janela} /><rect x={x} y={y + h / 2 - 6} width={w} height={12} fill={K.janela} />
</g>);
/** parede + chão (com sobra para a câmera andar) */
export const Parede: React.FC<{ chao: number; luz?: number }> = ({ chao, luz = 1 }) => (<g>
  <rect x={-900} y={-900} width={2900} height={chao + 900} fill={K.parede} />
  <rect x={-900} y={chao - 300} width={2900} height={300} fill={K.parede2} opacity={0.55} />
  <rect x={-900} y={chao} width={2900} height={1900} fill={K.chao} />
  <rect x={-900} y={chao - 14} width={2900} height={28} fill={K.rodape} />
  <ellipse cx={-120} cy={chao - 640} rx={760} ry={900} fill={MANT} opacity={0.07 * luz} />
</g>);
/** sofá de frente: x0–x1, assento em `y` */
export const Sofa: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => (<g>
  <rect x={x0 + 30} y={y - 250} width={x1 - x0 - 60} height={330} rx={46} fill={K.sofaS} />
  <rect x={x0 + 50} y={y - 232} width={x1 - x0 - 100} height={250} rx={36} fill={K.sofa} />
  <rect x={x0} y={y - 110} width={130} height={270} rx={44} fill={K.sofaL} /><rect x={x1 - 130} y={y - 110} width={130} height={270} rx={44} fill={K.sofaL} />
  <rect x={x0 + 100} y={y} width={x1 - x0 - 200} height={110} rx={28} fill={K.sofaL} />
  <rect x={x0 + 40} y={y + 96} width={x1 - x0 - 80} height={70} rx={18} fill={K.sofaS} />
  <rect x={x0 + 70} y={y + 160} width={34} height={46} rx={8} fill={K.madeiraS} /><rect x={x1 - 104} y={y + 160} width={34} height={46} rx={8} fill={K.madeiraS} />
</g>);
export const Almofada: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><rect x={-110} y={-70} width={220} height={140} rx={46} fill={K.almof} stroke={K.sofaS} strokeWidth={6} /></g>;
/** cama de lado: colchão de x0 a x1 com o topo em `y`; cabeceira e travesseiro no lado `lado` */
export const Cama: React.FC<{ x0: number; x1: number; y: number; lado: "esq" | "dir"; trav?: [number, number] }> = ({ x0, x1, y, lado, trav = [440, 150] }) => { const e = lado === "esq", xc = e ? x0 : x1;
  return (<g>
    <rect x={e ? xc - 46 : xc - 10} y={y - 250} width={56} height={440} rx={18} fill={K.madeiraS} />
    <rect x={x0} y={y + 96} width={x1 - x0} height={84} rx={14} fill={K.madeira} />
    <rect x={x0 + 26} y={y + 176} width={34} height={54} rx={8} fill={K.madeiraS} /><rect x={x1 - 60} y={y + 176} width={34} height={54} rx={8} fill={K.madeiraS} />
    <rect x={x0} y={y} width={x1 - x0} height={110} rx={26} fill={K.colchao} />
    <rect x={e ? x0 + 14 : x1 - 14 - trav[0]} y={y - trav[1] + 26} width={trav[0]} height={trav[1]} rx={54} fill={K.trav} stroke={K.travS} strokeWidth={6} />
  </g>); };
/** cobertor por cima do corpo: de xa até xb, topo ondulado em `y` */
export const Cobertor: React.FC<{ xa: number; xb: number; y: number; base: number; sobe?: number }> = ({ xa, xb, y, base, sobe = 0 }) => { const w = xb - xa;
  return (<g><path d={`M ${xa} ${base} L ${xa} ${y + 26} Q ${xa + w * 0.08} ${y - 16 - sobe} ${xa + w * 0.3} ${y - 8 - sobe * 0.5} T ${xa + w * 0.72} ${y + 6} T ${xb} ${y + 22} L ${xb} ${base} Z`} fill={K.cobertor} />
    <path d={`M ${xa} ${y + 26} Q ${xa + w * 0.08} ${y - 16 - sobe} ${xa + w * 0.3} ${y - 8 - sobe * 0.5} T ${xa + w * 0.72} ${y + 6} T ${xb} ${y + 22}`} fill="none" stroke={K.cobertorS} strokeWidth={10} strokeLinecap="round" /></g>); };
/** criado-mudo */
export const Mesinha: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (<g><rect x={x - w / 2} y={y} width={w} height={34} rx={10} fill={K.madeira} /><rect x={x - w / 2 + 22} y={y + 30} width={w - 44} height={520} fill={K.madeiraS} /><rect x={x - 30} y={y + 110} width={60} height={16} rx={8} fill={K.madeira} /></g>);

/** despertador clássico de duas campainhas, SEM números (só ponteiros). Origem no centro do mostrador. `toca` 0–1 = linhas de toque; `aceso` 0–1 = brilho manteiga */
export const Relogio: React.FC<{ x: number; y: number; R: number; cor?: string; corS?: string; corL?: string; h?: number; m?: number; martelo?: number; toca?: number; aceso?: number; pulo?: number; rot?: number }> = ({ x, y, R, cor = MANT, corS = MANT_S, corL = MANT_L, h = 305, m = 62, martelo = 0, toca = 0, aceso = 0, pulo = 0, rot = 0 }) => (
  <g transform={`translate(${x} ${y - pulo}) rotate(${rot}) scale(${R / 100})`}>
    {aceso > 0.02 ? <circle cx={0} cy={0} r={190} fill={cor} opacity={0.22 * aceso} /> : null}
    <line x1={-58} y1={78} x2={-82} y2={122} stroke={T} strokeWidth={16} strokeLinecap="round" /><line x1={58} y1={78} x2={82} y2={122} stroke={T} strokeWidth={16} strokeLinecap="round" />
    {[-1, 1].map((l) => <g key={l} transform={`translate(${l * 62} -92) rotate(${l * 32})`}><path d="M -46 14 A 46 46 0 0 1 46 14 Z" fill={cor} stroke={T} strokeWidth={9} strokeLinejoin="round" /><rect x={-6} y={8} width={12} height={22} fill={T} /></g>)}
    <g transform={`rotate(${martelo})`}><line x1={0} y1={-96} x2={0} y2={-132} stroke={T} strokeWidth={9} strokeLinecap="round" /><circle cx={0} cy={-138} r={13} fill={T} /></g>
    <circle cx={0} cy={0} r={100} fill={cor} stroke={T} strokeWidth={10} />
    <circle cx={0} cy={0} r={76} fill={corL} stroke={corS} strokeWidth={6} />
    <line x1={0} y1={0} x2={44 * Math.sin((h * Math.PI) / 180)} y2={-44 * Math.cos((h * Math.PI) / 180)} stroke={T} strokeWidth={11} strokeLinecap="round" />
    <line x1={0} y1={0} x2={62 * Math.sin((m * Math.PI) / 180)} y2={-62 * Math.cos((m * Math.PI) / 180)} stroke={T} strokeWidth={8} strokeLinecap="round" />
    <circle cx={0} cy={0} r={9} fill={T} />
    {toca > 0.02 ? [-1, 1].map((l) => [0, 1, 2].map((i) => { const a = (l * (38 + i * 20) * Math.PI) / 180, r1 = 150 + 6 * i, r2 = r1 + 34 * toca; return <line key={`${l}${i}`} x1={r1 * Math.sin(a)} y1={-r1 * Math.cos(a) - 30} x2={r2 * Math.sin(a)} y2={-r2 * Math.cos(a) - 30} stroke={cor} strokeWidth={11} strokeLinecap="round" opacity={toca} />; })) : null}
  </g>
);
/** seta grossa (coral = erro/alerta): da cauda (x0,y0) até a ponta (x1,y1) */
export const Seta: React.FC<{ x0: number; y0: number; x1: number; y1: number; e?: number; cor?: string; o?: number; duas?: boolean }> = ({ x0, y0, x1, y1, e = 44, cor = CORAL, o = 1, duas = false }) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) * 180) / Math.PI, c = e * 1.9, p = (x: number, s: number) => `${x},0 ${x - s * c},${-e * 1.25} ${x - s * c},${e * 1.25}`;
  return L < 4 ? null : (<g transform={`translate(${x0} ${y0}) rotate(${a})`} opacity={o}><g stroke={T} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" fill={cor}>
    <rect x={duas ? c - 4 : 0} y={-e / 2} width={Math.max(4, L - c - (duas ? c - 4 : 0) + 4)} height={e} rx={duas ? 0 : e / 2} /><polygon points={p(L, 1)} />{duas ? <polygon points={p(0, -1)} /> : null}</g>
    <rect x={duas ? c - 4 : e / 2} y={-e / 2 + 5} width={Math.max(4, L - c - (duas ? c - 4 : e / 2) + 8)} height={e - 10} fill={cor} /></g>); };
/** visto (bege = inocente/ok; azul-céu = sono leve) */
export const Visto: React.FC<{ x: number; y: number; s: number; cor?: string; k?: number; rot?: number }> = ({ x, y, s, cor = K.bege, k = 1, rot = -6 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${(s / 100) * (0.9 + 0.1 * k)})`} opacity={Math.min(1, k * 2.5)}><path d="M -44 4 L -12 38 L 48 -40" fill="none" stroke={T} strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" /><path d="M -44 4 L -12 38 L 48 -40" fill="none" stroke={cor} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" /></g>);
/** X coral (erro) */
export const Xis: React.FC<{ x: number; y: number; s: number; k?: number }> = ({ x, y, s, k = 1 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${(s / 100) * (0.9 + 0.1 * k)})`} opacity={Math.min(1, k * 2.5)}>{[T, CORAL].map((c, i) => <g key={c} stroke={c} strokeWidth={i ? 22 : 38} strokeLinecap="round"><line x1={-42} y1={-42} x2={42} y2={42} /><line x1={42} y1={-42} x2={-42} y2={42} /></g>)}</g>);
/** bateria: `n` barras cheias (3…0); pérola cheia, coral quando sobra uma ou nenhuma */
export const Bateria: React.FC<{ x: number; y: number; s: number; n: number; k?: number }> = ({ x, y, s, n, k = 1 }) => { const c = n <= 1 ? CORAL : PEROLA;
  return k <= 0.01 ? null : (<g transform={`translate(${x} ${y}) scale(${(s / 100) * (0.9 + 0.1 * k)})`} opacity={Math.min(1, k * 2.5)}>
    <rect x={-92} y={-48} width={172} height={96} rx={18} fill={K.fundo} stroke={T} strokeWidth={22} /><rect x={-92} y={-48} width={172} height={96} rx={18} fill={K.fundo} stroke={c} strokeWidth={10} /><rect x={84} y={-18} width={16} height={36} rx={5} fill={c} stroke={T} strokeWidth={5} />
    {[0, 1, 2].map((i) => (i < n ? <rect key={i} x={-76 + i * 48} y={-32} width={38} height={64} rx={7} fill={c} /> : null))}
  </g>); };
/** um "z" de sono (creme com contorno): sobe, cresce e some. `u` 0–1 = vida */
export const Ze: React.FC<{ x: number; y: number; s: number; o?: number; rot?: number }> = ({ x, y, s, o = 1, rot = -10 }) => o <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s / 100})`} opacity={o}><path d="M -32 -34 H 30 L -30 34 H 34" fill="none" stroke={T} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" /><path d="M -32 -34 H 30 L -30 34 H 34" fill="none" stroke={PALITO.creme} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" /></g>);
/** zZz contínuo saindo da cabeça dormindo (3 letras em laço, suave) */
export const Zzz: React.FC<{ x: number; y: number; t: number; s?: number; n?: number; o?: number }> = ({ x, y, t, s = 1, n = 3, o = 1 }) => <>{Array.from({ length: n }, (_, i) => { const u = (((t * 0.42 + i / n) % 1) + 1) % 1; return <Ze key={i} x={x + s * (20 + 150 * u + 14 * Math.sin(u * 7 + i))} y={y - s * 210 * u} s={s * (34 + 62 * u)} o={o * Math.sin(Math.PI * u) ** 0.7} rot={-12 + 8 * Math.sin(u * 5 + i)} />; })}</>;
/** sininho manteiga */
export const Sino: React.FC<{ x: number; y: number; s: number; k?: number; bal?: number; toca?: number }> = ({ x, y, s, k = 1, bal = 0, toca = 0 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${(s / 100) * (0.9 + 0.1 * k)})`} opacity={Math.min(1, k * 2.5)}><g transform={`rotate(${bal})`}>
    <circle cx={0} cy={-58} r={12} fill={T} /><path d="M -50 36 C -46 -8 -40 -50 0 -50 C 40 -50 46 -8 50 36 Z" fill={MANT} stroke={T} strokeWidth={10} strokeLinejoin="round" /><rect x={-62} y={30} width={124} height={18} rx={9} fill={MANT_S} stroke={T} strokeWidth={8} /><circle cx={0} cy={58} r={13} fill={T} /></g>
    {toca > 0.02 ? [-1, 1].map((l) => [0, 1].map((i) => <path key={`${l}${i}`} d={`M ${l * (78 + i * 26)} -26 Q ${l * (96 + i * 26)} 0 ${l * (78 + i * 26)} 26`} fill="none" stroke={MANT} strokeWidth={9} strokeLinecap="round" opacity={toca} />)) : null}
  </g>);
/** bola de ferro cinza com a corrente até o tornozelo (ax, ay) */
export const BolaFerro: React.FC<{ x: number; y: number; r: number; ax: number; ay: number }> = ({ x, y, r, ax, ay }) => (<g>
  {Array.from({ length: 7 }, (_, i) => { const u = (i + 0.5) / 7, bx = ax + (x - ax) * u, by = ay + (y - r * 0.9 - ay) * u + 26 * Math.sin(Math.PI * u); return <ellipse key={i} cx={bx} cy={by} rx={13} ry={9} fill="none" stroke={K.ferroS} strokeWidth={7} transform={`rotate(${i % 2 ? 60 : -30} ${bx} ${by})`} />; })}
  <circle cx={x} cy={y - r} r={r} fill={K.ferro} stroke={T} strokeWidth={9} /><path d={`M ${x - r * 0.55} ${y - r * 1.35} A ${r * 0.7} ${r * 0.7} 0 0 1 ${x - r * 0.1} ${y - r * 1.7}`} fill="none" stroke="#B3B0AB" strokeWidth={10} strokeLinecap="round" /><rect x={x - 14} y={y - 2 * r - 14} width={28} height={22} rx={7} fill={K.ferroS} stroke={T} strokeWidth={6} />
</g>);
/** fundo dos closes de rosto: escuro-quente com a luz de tarde manteiga entrando de lado. `luz` 0–1 */
export const FundoClose: React.FC<{ luz?: number; s?: number }> = ({ luz = 1, s = 1 }) => (<g transform={`translate(540 960) scale(${s}) translate(-540 -960)`}>
  <rect x={-400} y={-400} width={1880} height={2720} fill="#2A1C12" />
  <polygon points="-400,-100 300,-400 1480,1500 1480,2320 700,2320" fill="#3A2718" />
  <polygon points="-400,300 -400,-400 120,-400 1480,1180 1480,1620" fill={MANT} opacity={0.2 * luz} />
  <polygon points="-400,880 -400,560 1480,1880 1480,2200" fill={MANT} opacity={0.1 * luz} />
  <ellipse cx={-140} cy={520} rx={620} ry={900} fill={MANT} opacity={0.14 * luz} />
</g>);
