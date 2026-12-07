// PALITO — o personagem fixo do canal (a partir do Short "soneca" v3): boneco de palito 2D vetorial (SVG), cabeção creme
// com tufo de 3 fios, corpo de traço único marrom. O ROSTO faz toda a atuação: olhos ovais com pálpebra (0–1), pupila,
// sobrancelhas grossas, boca de traço que vira forma, olheiras ocre. Expressões travadas E1–E6 (EXPR) e poses (POSE) são
// só números: toda troca é interpolada (mixExpr/mixPose + `troca`, 6–8 quadros em cubic-bezier(0.16, 1, 0.3, 1)).
// Uso: <svg viewBox="0 0 1080 1920"><PalitoG x y D expr pose t /></svg>  ou  <Palito ... /> (svg de quadro inteiro).
// Unidade interna = diâmetro da cabeça (D px). Cabeça = 40% da altura em pé (1 D de 2,5 D).
import React from "react";
import { Easing } from "remotion";

export const PALITO = { creme: "#F3E6CF", traco: "#2A1C12", ocre: "#B07A3A", ocreS: "#8A5722", palp: "#E6D4B2", nevoa: "#94A1B4", branco: "#FFFFFF", pupila: "#17100A" } as const;

export type ExprPalito = {
  /** pálpebra de cima (0 aberta … 1 fechada), olho esquerdo (E, do espectador) e direito (D) */ palE: number; palD: number;
  /** tamanho da pupila (1 = grande; 0,3 = pontinho) */ pup: number;
  /** para onde cada pupila olha (−1…1): desalinhadas = sem foco */ oxE: number; oyE: number; oxD: number; oyD: number;
  /** sobrancelhas: rotação em graus (+ = ponta de fora caída) e altura (− = levantada, em D) */ sobE: number; sobD: number; syE: number; syD: number;
  /** boca: largura (D), abertura 0–1, sorriso −1…1, torção (graus) e assimetria */ bw: number; ba: number; bs: number; bt: number; bk: number;
  /** olheiras ocre 0–1 */ olh: number;
  /** olho fechado em arco (dormindo) 0–1 */ arc: number;
  /** ponto de brilho no olho 0–1 */ bri: number;
  /** névoa cinza-azulada dentro da cabeça 0–1 (enche de cima para baixo) */ nev: number;
  /** tufo arrepiado 0–1 */ tuf: number;
  /** abertura do olho (1 normal; 1,18 arregalado) */ abre: number;
};
const N0: ExprPalito = { palE: 0.12, palD: 0.12, pup: 1, oxE: 0, oyE: 0, oxD: 0, oyD: 0, sobE: 0, sobD: 0, syE: 0, syD: 0, bw: 0.2, ba: 0, bs: 0.15, bt: 0, bk: 0, olh: 0, arc: 0, bri: 0, nev: 0, tuf: 0, abre: 1 };
/** expressões travadas da ficha do personagem */
export const EXPR = {
  neutro: N0,
  /** E1 DESTRUÍDO (frame 0): pálpebras ~55%, pupilas pequenas e desalinhadas, sobrancelhas caídas, olheiras, boca torta meio aberta, tufo arrepiado */
  E1: { ...N0, palE: 0.52, palD: 0.6, pup: 0.62, oxE: -0.5, oyE: 0.35, oxD: 0.42, oyD: 0.1, sobE: 15, sobD: 19, syE: 0.012, syD: 0.02, bw: 0.21, ba: 0.55, bs: -0.3, bt: -9, bk: 0.6, olh: 0.8, tuf: 1 },
  /** E2 DORMINDO: olhos em arco fechado, boca pequena */
  E2: { ...N0, palE: 1, palD: 1, arc: 1, sobE: 5, sobD: 5, syE: 0.01, syD: 0.01, bw: 0.07, ba: 0.4, bs: 0 },
  /** E3 SUSTO VAZIO: olhos arregalados, pupilas em pontinho, sobrancelhas altas, boca reta */
  E3: { ...N0, palE: 0, palD: 0, abre: 1.18, pup: 0.3, syE: -0.05, syD: -0.05, bw: 0.15, ba: 0, bs: 0 },
  /** E4 CABEÇA PESADA: pálpebras 50%, névoa na cabeça (a inclinação de 20° é da pose: `cab`) */
  E4: { ...N0, palE: 0.5, palD: 0.5, pup: 0.8, oyE: 0.3, oyD: 0.3, sobE: 11, sobD: 11, syE: 0.01, syD: 0.01, bw: 0.15, ba: 0.14, bs: -0.35, olh: 0.45, nev: 1 },
  /** E5 DESCANSADO: olhos abertos com brilho, sorriso largo, sobrancelhas levantadas */
  E5: { ...N0, palE: 0, palD: 0, pup: 1, bri: 1, sobE: 5, sobD: 5, syE: -0.045, syD: -0.045, bw: 0.3, ba: 0.6, bs: 1 },
  /** E6 PENSATIVO: uma sobrancelha levantada, olhar para cima */
  E6: { ...N0, palE: 0.08, palD: 0.08, oxE: 0.35, oyE: -0.7, oxD: 0.35, oyD: -0.7, sobE: -15, syE: -0.055, sobD: 7, bw: 0.12, ba: 0, bs: -0.1, bt: 6 },
} satisfies Record<string, ExprPalito>;
export const mixExpr = (a: ExprPalito, b: ExprPalito, k: number): ExprPalito => { const o = {} as ExprPalito; (Object.keys(N0) as (keyof ExprPalito)[]).forEach((q) => { o[q] = a[q] + (b[q] - a[q]) * k; }); return o; };

/** pose: ângulos em graus a partir de "para baixo" (+ = para a direita do quadro). [ombro/quadril, cotovelo/joelho] absolutos */
export type PosePalito = { /** inclinação do tronco */ tr: number; /** inclinação extra da cabeça */ cab: number; bE: [number, number]; bD: [number, number]; pE: [number, number]; pD: [number, number] };
export const POSE = {
  emPe: { tr: 0, cab: 0, bE: [-14, -6], bD: [14, 6], pE: [-8, -4], pD: [8, 4] },
  /** sentado de frente (coxas abertas, canelas para baixo) */
  sentado: { tr: 0, cab: 0, bE: [-20, 8], bD: [20, -8], pE: [-52, -6], pD: [52, 6] },
  /** sentado com as pernas esticadas para a direita (sofá, cama) */
  sentadoLado: { tr: 0, cab: 0, bE: [-16, 12], bD: [22, 40], pE: [84, 88], pD: [78, 86] },
  /** deitado (use com rot ±90): braços ao longo do corpo, pernas retas */
  deitado: { tr: 0, cab: 0, bE: [-10, -4], bD: [10, 4], pE: [-5, -3], pD: [5, 3] },
  /** ombros e cabeça desabados */
  desabado: { tr: 9, cab: 16, bE: [-6, 4], bD: [10, 14], pE: [84, 88], pD: [78, 86] },
  /** braços para cima (espreguiçando / pulo de alegria) */
  bracosCima: { tr: 0, cab: 0, bE: [-150, -172], bD: [150, 172], pE: [-10, -5], pD: [10, 5] },
  /** passo arrastado para a direita */
  passo: { tr: 10, cab: 8, bE: [-24, -4], bD: [22, 34], pE: [-26, -40], pD: [30, 8] },
  passo2: { tr: 12, cab: 10, bE: [18, 30], bD: [-20, -2], pE: [26, 6], pD: [-28, -44] },
} satisfies Record<string, PosePalito>;
const m2 = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
export const mixPose = (a: PosePalito, b: PosePalito, k: number): PosePalito => ({ tr: a.tr + (b.tr - a.tr) * k, cab: a.cab + (b.cab - a.cab) * k, bE: m2(a.bE, b.bE, k), bD: m2(a.bD, b.bD, k), pE: m2(a.pE, b.pE, k), pD: m2(a.pD, b.pD, k) });

const c01 = (x: number) => Math.min(1, Math.max(0, x));
/** a curva de toda troca de expressão/pose do Palito */
export const suavePalito = Easing.bezier(0.16, 1, 0.3, 1);
/** 0→1 a partir de `em` (s) em `dur` s (padrão 7 quadros a 30 fps), nunca troca seca */
export const troca = (t: number, em: number, dur = 7 / 30) => suavePalito(c01((t - em) / dur));

// proporções (em D): tronco visível 0,7 (1,2 D do centro da cabeça ao quadril), pernas 0,8, braços 0,66
export const PROP = { tronco: 0.7, ombro: 0.1, b1: 0.34, b2: 0.32, p1: 0.4, p2: 0.4, traco: 0.054, mao: 0.042 } as const;
/** altura do Palito em pé (px) para um diâmetro de cabeça D */
export const alturaPalito = (D: number) => D * (1 + PROP.tronco + PROP.p1 + PROP.p2);
const RAD = Math.PI / 180;
const dir = (g: number): [number, number] => [Math.sin(g * RAD), Math.cos(g * RAD)];

export type PalitoProps = {
  /** posição (px) da âncora e diâmetro da cabeça (px) */ x: number; y: number; D: number;
  expr?: ExprPalito; pose?: PosePalito;
  /** gira o boneco inteiro em torno da âncora (graus; −90 = deitado com a cabeça para a esquerda) */ rot?: number;
  /** "quadril" (padrão) ou "cabeca" (o centro da cabeça fica em x,y: closes) */ ancora?: "quadril" | "cabeca";
  /** tempo (s): respiração e piscadas automáticas */ t?: number;
  /** piscada dirigida 0–1 (soma com a automática) */ pisca?: number; piscaAuto?: boolean; respira?: boolean;
  /** desenha o corpo (padrão sim) */ corpo?: boolean; semente?: number; opacidade?: number;
};
/** o Palito como <g> (para usar dentro de um <svg> de cena) */
export const PalitoG: React.FC<PalitoProps> = ({ x, y, D, expr = EXPR.neutro, pose = POSE.emPe, rot = 0, ancora = "quadril", t = 0, pisca = 0, piscaAuto = true, respira = true, corpo = true, semente = 0, opacidade = 1 }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const e = expr, C = PALITO;
  const resp = respira ? 0.02 * Math.sin((2 * Math.PI * t) / 1.6) : 0;
  const TR = PROP.tronco * (1 + resp);
  const up = (g: number): [number, number] => [Math.sin(g * RAD), -Math.cos(g * RAD)];
  const uT = up(pose.tr), N: [number, number] = [TR * uT[0], TR * uT[1]], uC = up(pose.tr + pose.cab), CB: [number, number] = [N[0] + 0.5 * uC[0], N[1] + 0.5 * uC[1]];
  const OM: [number, number] = [N[0] - PROP.ombro * uT[0], N[1] - PROP.ombro * uT[1]];
  const membro = (o: [number, number], a: [number, number], l1: number, l2: number) => { const d1 = dir(a[0]), d2 = dir(a[1]), j: [number, number] = [o[0] + l1 * d1[0], o[1] + l1 * d1[1]], f: [number, number] = [j[0] + l2 * d2[0], j[1] + l2 * d2[1]]; return { j, f }; };
  const bE = membro(OM, pose.bE, PROP.b1, PROP.b2), bD = membro(OM, pose.bD, PROP.b1, PROP.b2), pE = membro([0, 0], pose.pE, PROP.p1, PROP.p2), pD = membro([0, 0], pose.pD, PROP.p1, PROP.p2);
  const o = ancora === "cabeca" ? CB : [0, 0];
  const sw = PROP.traco, ow = Math.max(0.011, 6 / D), el = Math.max(0.0052, 3 / D);
  const ph = (((t + semente * 1.37) % 3.1) + 3.1) % 3.1, auto = piscaAuto && ph < 0.22 ? Math.sin((Math.PI * ph) / 0.22) ** 2 : 0, pk = Math.max(pisca, auto);
  const linha = (a: [number, number], b: [number, number], c: [number, number]) => <polyline points={`${a[0]},${a[1]} ${b[0]},${b[1]} ${c[0]},${c[1]}`} fill="none" stroke={C.traco} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />;
  // tufo: 3 fios curvos; arrepiado = mais altos, abertos e retos
  const fio = (i: number) => { const k = e.tuf, bx = i * 0.05, tx = i * (0.12 + 0.1 * k) + 0.04 * (1 - k), ty = -0.5 - (0.15 + 0.11 * k) - (i === 0 ? 0.035 : 0), cx = bx + (i === 0 ? 0.07 : i * 0.02) * (1 - 0.7 * k) + 0.05 * (1 - k), cy = (-0.5 + ty) / 2 - 0.02;
    return <path key={i} d={`M ${bx} -0.47 Q ${cx} ${cy} ${tx} ${ty}`} fill="none" stroke={C.traco} strokeWidth={sw * 0.82} strokeLinecap="round" />; };
  const olho = (s: -1 | 1) => { const ex = s * 0.155, ey = -0.03, rx = 0.11, ry = 0.118 * e.abre, pal = Math.max(s < 0 ? e.palE : e.palD, pk), ox = s < 0 ? e.oxE : e.oxD, oy = s < 0 ? e.oyE : e.oyD, pr = 0.064 * e.pup, px = ex + ox * 0.045, py = ey + oy * 0.05, yl = ey - ry + pal * 2 * ry;
    const sob = s < 0 ? e.sobE : e.sobD, sy = s < 0 ? e.syE : e.syD, olhK = c01(e.olh);
    return (<g key={s}>
      {olhK > 0.02 ? <path d={`M ${ex - 0.1} ${ey + 0.118 + 0.022} Q ${ex} ${ey + 0.118 + 0.085} ${ex + 0.1} ${ey + 0.118 + 0.022}`} fill="none" stroke={olhK > 0.85 ? C.ocreS : C.ocre} strokeWidth={0.016 + 0.014 * olhK} strokeLinecap="round" opacity={Math.min(1, 0.25 + olhK)} /> : null}
      <g opacity={1 - c01(e.arc)}>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill={C.branco} />
        <g clipPath={`url(#${id}o${s < 0 ? "e" : "d"})`}>
          <circle cx={px} cy={py} r={pr} fill={C.pupila} />
          {e.bri > 0.02 ? <circle cx={px - pr * 0.36} cy={py - pr * 0.4} r={pr * 0.3} fill={C.branco} opacity={c01(e.bri)} /> : null}
          {pal > 0.01 ? <><rect x={ex - rx - 0.02} y={ey - ry - 0.03} width={2 * rx + 0.04} height={pal * 2 * ry + 0.03} fill={C.palp} /><path d={`M ${ex - rx} ${yl} Q ${ex} ${yl + 0.022 * (1 - pal)} ${ex + rx} ${yl}`} fill="none" stroke={C.traco} strokeWidth={el * 1.6} /></> : null}
        </g>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="none" stroke={C.traco} strokeWidth={el} />
      </g>
      {e.arc > 0.02 ? <path d={`M ${ex - rx * 0.85} ${ey + 0.01} Q ${ex} ${ey + 0.1} ${ex + rx * 0.85} ${ey + 0.01}`} fill="none" stroke={C.traco} strokeWidth={0.02} strokeLinecap="round" opacity={c01(e.arc)} /> : null}
      <g transform={`translate(${s * 0.16} ${ey - ry - 0.05 + sy}) rotate(${s * sob})`}><line x1={-0.1} y1={0} x2={0.1} y2={0} stroke={C.traco} strokeWidth={0.036} strokeLinecap="round" /></g>
    </g>); };
  // boca: duas curvas entre os cantos; abertura 0 = as duas coincidem (um traço)
  const w = e.bw / 2, cs = e.bs * 0.085, yE = e.bk * 0.02, yD = -e.bk * 0.02, cU = cs - e.ba * 0.05, cL = cs + e.ba * 0.13;
  const boca = `M ${-w} ${yE} Q 0 ${cU * 2 - (yE + yD) / 2} ${w} ${yD} Q 0 ${cL * 2 - (yE + yD) / 2} ${-w} ${yE} Z`;
  const yN = -0.5 + c01(e.nev) * 0.78;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${D}) translate(${-o[0]} ${-o[1]})`} opacity={opacidade}>
      <defs>
        <clipPath id={`${id}oe`}><ellipse cx={-0.155} cy={-0.03} rx={0.11} ry={0.118 * e.abre} /></clipPath>
        <clipPath id={`${id}od`}><ellipse cx={0.155} cy={-0.03} rx={0.11} ry={0.118 * e.abre} /></clipPath>
        <clipPath id={`${id}c`}><circle cx={0} cy={0} r={0.5 - ow / 2} /></clipPath>
      </defs>
      {corpo ? (<>
        {linha([0, 0], pE.j, pE.f)}{linha([0, 0], pD.j, pD.f)}
        <line x1={0} y1={0} x2={N[0]} y2={N[1]} stroke={C.traco} strokeWidth={sw} strokeLinecap="round" />
        {linha(OM, bE.j, bE.f)}{linha(OM, bD.j, bD.f)}
        {[bE.f, bD.f, pE.f, pD.f].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={PROP.mao} fill={C.traco} />)}
      </>) : null}
      <g transform={`translate(${CB[0]} ${CB[1]}) rotate(${pose.tr + pose.cab})`}>
        {[-1, 0, 1].map(fio)}
        <circle cx={0} cy={0} r={0.5} fill={C.creme} stroke={C.traco} strokeWidth={ow} />
        {e.nev > 0.02 ? <g clipPath={`url(#${id}c)`}><path d={`M -0.6 -0.6 H 0.6 V ${yN} Q 0.45 ${yN + 0.05 + 0.012 * Math.sin(t * 1.7)} 0.3 ${yN} T 0 ${yN} T -0.3 ${yN} T -0.6 ${yN} Z`} fill={C.nevoa} opacity={0.62} /><path d={`M -0.6 -0.6 H 0.6 V ${yN - 0.2} Q 0.4 ${yN - 0.13 + 0.012 * Math.cos(t * 1.3)} 0.2 ${yN - 0.2} T -0.2 ${yN - 0.2} T -0.6 ${yN - 0.2} Z`} fill={C.nevoa} opacity={0.4} /></g> : null}
        {olho(-1)}{olho(1)}
        <g transform={`translate(0 0.225) rotate(${e.bt})`}><path d={boca} fill={C.traco} stroke={C.traco} strokeWidth={0.016} strokeLinejoin="round" strokeLinecap="round" /></g>
      </g>
    </g>
  );
};
/** o Palito num <svg> de quadro inteiro (1080×1920 por padrão), por cima da cena */
export const Palito: React.FC<PalitoProps & { largura?: number; altura?: number }> = ({ largura = 1080, altura = 1920, ...p }) => (
  <svg viewBox={`0 0 ${largura} ${altura}`} width={largura} height={altura} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><PalitoG {...p} /></svg>
);
/** sombra de contato suave no chão (elipse escura a 30%) */
export const SombraPalito: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.09} fill="#000000" opacity={0.3} />;
