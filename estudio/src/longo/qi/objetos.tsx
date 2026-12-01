// Cenário e objetos de apoio do "QI dobrando" (traço nanquim, usar dentro de <Svg>).
import React from "react";
import { AMBAR, AMBAR_L, AMBAR_S, Bloco, Hachura, N, Pena, SEPIA, SEPIA_S, Txt, elipse, ret, rng, type Pt } from "../desenho";

export const Chao: React.FC<{ y: number; cor?: string; seed?: string }> = ({ y, cor = N.papelS, seed = "chao" }) => (
  <g>
    <Bloco pts={ret(-400, y, 2720, 1080 - y + 300)} cor={cor} seed={seed} w={0} hach={{ ang: 4, passo: 46, op: 0.16, w: 2 }} />
    <Pena pts={[[-400, y], [600, y + 2], [1500, y - 1], [2320, y]]} w={6} seed={seed + "l"} />
  </g>
);
export const Janela: React.FC<{ x: number; y: number; w: number; h: number; luz?: number; seed?: string; noite?: boolean }> = ({ x, y, w, h, luz = 1, seed = "jan", noite }) => (
  <g>
    <Bloco pts={ret(x - 16, y - 16, w + 32, h + 32)} cor={N.tintaL} seed={seed + "m"} w={5} />
    <Bloco pts={ret(x, y, w, h)} cor={noite ? N.tinta : N.papelL} seed={seed + "v"} w={4} />
    {!noite ? <path d={`M${x} ${y}H${x + w}V${y + h}H${x}Z`} fill={AMBAR_L} opacity={0.75 * luz} /> : null}
    <Pena pts={[[x + w / 2, y], [x + w / 2, y + h]]} w={7} seed={seed + "a"} cor={N.tintaL} ponta={[0, 0]} />
    <Pena pts={[[x, y + h / 2], [x + w, y + h / 2]]} w={7} seed={seed + "b"} cor={N.tintaL} ponta={[0, 0]} />
    <Bloco pts={ret(x - 30, y + h + 16, w + 60, 18)} cor={N.tintaL} seed={seed + "p"} w={4} />
  </g>
);
/** mancha de luz âmbar de borda dura (janela no chão/parede) */
export const LuzJanela: React.FC<{ pts: Pt[]; k?: number }> = ({ pts, k = 1 }) => (
  <g opacity={k}><path d={"M" + pts.map((p) => p.join(" ")).join("L") + "Z"} fill={AMBAR} opacity={0.3} /><Hachura clip={pts} seed="lj" ang={-32} passo={22} cor={AMBAR_S} op={0.35} /></g>
);
export const Cama: React.FC<{ x?: number; y?: number }> = ({ x = 430, y = 650 }) => (
  <g>
    <Bloco pts={ret(x + 1060, y - 150, 44, 330)} cor={N.tintaL} seed="cab" hach={{ op: 0.4 }} />
    <Bloco pts={ret(x + 20, y + 150, 30, 50)} cor={N.tintaL} seed="pe1" /><Bloco pts={ret(x + 1010, y + 150, 30, 50)} cor={N.tintaL} seed="pe2" />
    <Bloco pts={ret(x, y + 84, 1080, 72)} cor={SEPIA} seed="base" hach={{ area: [x, y + 120, x + 1080, y + 156], op: 0.45 }} />
    <Bloco pts={ret(x - 8, y, 1090, 90)} cor={N.papelL} seed="colchao" hach={{ area: [x, y + 60, x + 1080, y + 90], op: 0.3, passo: 16 }} />
    <Bloco pts={[[x + 880, y - 52], [x + 960, y - 64], [x + 1040, y - 50], [x + 1052, y - 8], [x + 960, y + 4], [x + 872, y - 6]]} cor={N.papelL} seed="trav" suave hach={{ area: [x + 870, y - 24, x + 1060, y + 6], op: 0.35 }} />
    <Bloco pts={[[x - 10, y - 6], [x + 300, y - 12], [x + 330, y + 20], [x + 318, y + 150], [x - 10, y + 150]]} cor={N.papelS} seed="manta" hach={{ area: [x - 10, y + 70, x + 330, y + 150], op: 0.4 }} />
  </g>
);
export const Criado: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <Bloco pts={ret(x, y, 150, 190)} cor={SEPIA} seed="cri" hach={{ area: [x + 90, y, x + 150, y + 190], op: 0.45 }} />
    <Pena pts={[[x, y + 95], [x + 150, y + 96]]} w={4} seed="crig" /><Bloco pts={elipse(x + 75, y + 48, 9)} cor={N.tinta} seed="crip" w={0} />
  </g>
);
/** relógio de parede: `hora` em horas decimais, `seg` em segundos (ponteiro fino âmbar) */
export const Relogio: React.FC<{ cx: number; cy: number; r: number; hora?: number; seg?: number; seed?: string }> = ({ cx, cy, r, hora = 7.1, seg, seed = "rel" }) => {
  const mao = (ang: number, comp: number, w: number, cor: string = N.tinta) => {
    const a = ((ang - 90) * Math.PI) / 180;
    return <Pena pts={[[cx - Math.cos(a) * comp * 0.12, cy - Math.sin(a) * comp * 0.12], [cx + Math.cos(a) * comp, cy + Math.sin(a) * comp]]} w={w} seed={seed + comp} cor={cor} ponta={[0.02, 0.2]} vivo={false} />;
  };
  return (
    <g>
      <Bloco pts={elipse(cx, cy, r, r, 30)} cor={N.papelL} seed={seed} w={Math.max(5, r * 0.06)} suave hach={{ area: [cx + r * 0.3, cy - r, cx + r, cy + r], op: 0.22 }} />
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        return <Pena key={k} seed={`${seed}t${k}`} w={k % 3 ? r * 0.025 : r * 0.05} pts={[[cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8], [cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9]]} ponta={[0, 0]} vivo={false} />;
      })}
      {mao((hora % 12) * 30, r * 0.5, r * 0.07)}{mao((hora % 1) * 360, r * 0.74, r * 0.05)}
      {seg !== undefined ? mao(seg * 6, r * 0.82, r * 0.025, AMBAR_S) : null}
      <Bloco pts={elipse(cx, cy, r * 0.05)} cor={N.tinta} seed={seed + "c"} w={0} />
    </g>
  );
};
export const Mesa: React.FC<{ x: number; y: number; w: number; h?: number; seed?: string; cor?: string }> = ({ x, y, w, h = 300, seed = "mesa", cor = SEPIA }) => (
  <g>
    <Bloco pts={ret(x + 40, y + 30, 34, h)} cor={N.tintaL} seed={seed + "p1"} /><Bloco pts={ret(x + w - 74, y + 30, 34, h)} cor={N.tintaL} seed={seed + "p2"} />
    <Bloco pts={[[x, y], [x + w, y], [x + w + 14, y + 44], [x - 14, y + 44]]} cor={cor} seed={seed} w={6} hach={{ area: [x - 14, y + 22, x + w + 14, y + 44], op: 0.4 }} />
  </g>
);
/** xícara com vapor (o vapor sobe em laço) */
export const Xicara: React.FC<{ x: number; y: number; esc?: number; f?: number; vapor?: boolean; seed?: string }> = ({ x, y, esc = 1, f = 0, vapor = true, seed = "xic" }) => (
  <g transform={`translate(${x} ${y}) scale(${esc})`}>
    {vapor ? [0, 1, 2].map((k) => {
      const p = ((f + k * 17) % 50) / 50, dx = -24 + k * 24;
      return <Pena key={k} seed={`${seed}v${k}`} w={5} cor={N.tintaL} op={0.75 * Math.sin(p * Math.PI)} pts={[[dx, -70 - p * 70], [dx + 12, -96 - p * 70], [dx - 10, -124 - p * 70], [dx + 6, -150 - p * 70]]} />;
    }) : null}
    <Pena pts={[[44, -44], [78, -40], [78, -12], [40, -6]]} w={8} seed={seed + "a"} />
    <Bloco pts={[[-50, -62], [50, -62], [40, 0], [-40, 0]]} cor={N.papelL} seed={seed} w={5} hach={{ area: [10, -62, 50, 0], op: 0.35, passo: 9 }} />
    <Bloco pts={elipse(0, -62, 50, 9, 14)} cor={N.tintaL} seed={seed + "c"} w={4} suave />
    <Pena pts={[[-70, 4], [0, 8], [70, 4]]} w={6} seed={seed + "p"} />
  </g>
);
/** quadro branco; `no` = emaranhado de rabiscos (o problema) */
export const Quadro: React.FC<{ x: number; y: number; w: number; h: number; no?: number; seed?: string }> = ({ x, y, w, h, no = 0, seed = "qd" }) => {
  const r = rng(seed);
  const emaranhado: Pt[] = Array.from({ length: 46 }, () => [x + w * (0.12 + r() * 0.76), y + h * (0.14 + r() * 0.7)] as Pt);
  return (
    <g>
      <Bloco pts={ret(x - 14, y - 14, w + 28, h + 28)} cor={N.tintaL} seed={seed + "m"} />
      <Bloco pts={ret(x, y, w, h)} cor={N.papelL} seed={seed} w={4} hach={{ area: [x + w * 0.8, y, x + w, y + h], op: 0.15 }} />
      {no > 0 ? <Pena pts={emaranhado} w={4} seed={seed + "no"} cor={N.tintaL} op={0.85} progresso={no} vivo={false} /> : null}
      <Bloco pts={ret(x + w * 0.3, y + h + 14, w * 0.4, 14)} cor={N.tintaL} seed={seed + "b"} w={3} />
    </g>
  );
};
/** fileira de prédios (fundo de rua) */
export const Predios: React.FC<{ y: number; seed?: string; x0?: number; x1?: number; alt?: number; cor?: string; janelas?: boolean }> = ({ y, seed = "pr", x0 = -200, x1 = 2120, alt = 420, cor = N.papelS, janelas = true }) => {
  const r = rng(seed), out: React.ReactNode[] = [];
  for (let x = x0, i = 0; x < x1; i++) {
    const w = 170 + r() * 190, h = alt * (0.55 + r() * 0.55);
    out.push(<Bloco key={i} pts={ret(x, y - h, w, h)} cor={cor} seed={`${seed}${i}`} w={5} hach={{ area: [x + w * 0.72, y - h, x + w, y], op: 0.35 }} />);
    if (janelas) for (let jy = y - h + 34; jy < y - 60; jy += 70) for (let jx = x + 26; jx < x + w * 0.7 - 30; jx += 56) out.push(<rect key={`${i}-${jx}-${jy}`} x={jx} y={jy} width={26} height={36} fill={r() < 0.3 ? N.tintaL : N.papelL} stroke={N.tinta} strokeWidth={3} />);
    x += w + (r() < 0.3 ? 30 : 0);
  }
  return <g>{out}</g>;
};
export const Celular: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; rot?: number; seed?: string }> = ({ x, y, w, h, children, rot = 0, seed = "cel" }) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
    <Bloco pts={[[x + 30, y], [x + w - 30, y], [x + w, y + 30], [x + w, y + h - 30], [x + w - 30, y + h], [x + 30, y + h], [x, y + h - 30], [x, y + 30]]} cor={N.tinta} seed={seed} w={7} />
    <Bloco pts={ret(x + 20, y + 46, w - 40, h - 104)} cor={N.papelL} seed={seed + "t"} w={3} />
    <g>{children}</g>
    <Bloco pts={elipse(x + w / 2, y + h - 28, 14)} cor={N.tintaL} seed={seed + "b"} w={0} />
  </g>
);
/** caixa fechada (compra cara que nem é aberta) */
export const Caixa: React.FC<{ x: number; y: number; w: number; h: number; seed: string; cor?: string }> = ({ x, y, w, h, seed, cor = SEPIA }) => (
  <g>
    <Bloco pts={ret(x, y, w, h)} cor={cor} seed={seed} hach={{ area: [x + w * 0.66, y, x + w, y + h], op: 0.45 }} />
    <Bloco pts={[[x - 10, y - 26], [x + w + 10, y - 26], [x + w + 10, y + 6], [x - 10, y + 6]]} cor={SEPIA_S} seed={seed + "t"} />
    <Pena pts={[[x + w / 2, y - 26], [x + w / 2 + 2, y + h]]} w={9} seed={seed + "f"} cor={N.tintaL} ponta={[0, 0]} />
  </g>
);
/** etiqueta/linhas de "palavra" ilegíveis (nunca texto de verdade) */
export const Rabisco: React.FC<{ x: number; y: number; w: number; seed: string; cor?: string; esp?: number; op?: number; progresso?: number }> = ({ x, y, w, seed, cor = N.tinta, esp = 5, op = 1, progresso }) => {
  const r = rng(seed), n = Math.max(4, Math.round(w / 14));
  return <Pena pts={Array.from({ length: n }, (_, k) => [x + (w * k) / (n - 1), y + (r() - 0.5) * esp * 2.4] as Pt)} w={esp} seed={seed} cor={cor} op={op} progresso={progresso} ponta={[0.05, 0.1]} vivo={false} />;
};
export const Etiqueta: React.FC<{ x: number; y: number; esc?: number; seed: string; cor?: string; rot?: number; op?: number }> = ({ x, y, esc = 1, seed, cor = AMBAR, rot = -6, op = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${esc})`} opacity={op}>
    <Bloco pts={[[-50, -24], [36, -24], [56, 0], [36, 24], [-50, 24]]} cor={cor} seed={seed} w={4} />
    <Rabisco x={-38} y={-6} w={60} seed={seed + "a"} esp={4} /><Rabisco x={-38} y={9} w={40} seed={seed + "b"} esp={3.4} />
  </g>
);
export { Txt, AMBAR_L };
