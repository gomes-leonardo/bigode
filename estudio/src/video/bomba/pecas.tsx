// Peças em SVG do Short "bomba nuclear no Sol" (formas chapadas, sem glow, sem gradiente, sem partículas genéricas;
// paleta do tema). O personagem é o fixo do canal: rosto grande que reage (choque, desconfiado, impressionado).
import React from "react";
import { COR, FONTE_TITULO, PERSONAGEM } from "./tema";

export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const f1 = (n: number) => n.toFixed(1);

/** espaço chapado com estrelas fixas */
export const Espaco: React.FC<{ n?: number }> = ({ n = 150 }) => (
  <g>
    <rect width={1080} height={1920} fill={COR.preto} />
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} cx={f1(rnd(i) * 1080)} cy={f1(rnd(i + 300) * 1920)} r={f1(1 + rnd(i + 600) * 2.2)} fill={COR.branco} opacity={0.2 + 0.6 * rnd(i + 900)} />
    ))}
  </g>
);

/** o Sol chapado: disco amarelo com borda e labaredas vermelhas (giram devagar) e manchas */
export const Sol: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => {
  const n = 30;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + f * 0.004;
        const h = r * (0.06 + 0.06 * (0.5 + 0.5 * Math.sin(f * 0.16 + i * 1.7)));
        const a1 = a - (Math.PI / n) * 0.85, a2 = a + (Math.PI / n) * 0.85;
        return (
          <path key={i} d={`M${f1(x + r * 0.97 * Math.cos(a1))} ${f1(y + r * 0.97 * Math.sin(a1))} L${f1(x + (r + h) * Math.cos(a))} ${f1(y + (r + h) * Math.sin(a))} L${f1(x + r * 0.97 * Math.cos(a2))} ${f1(y + r * 0.97 * Math.sin(a2))} Z`} fill={COR.vermelho} />
        );
      })}
      <circle cx={x} cy={y} r={r} fill={COR.amarelo} />
      <circle cx={x} cy={y} r={r * 0.97} fill="none" stroke={COR.vermelho} strokeWidth={r * 0.05} opacity={0.85} />
      {Array.from({ length: 20 }, (_, i) => {
        const a = rnd(i + 40) * Math.PI * 2 + f * 0.002, d = r * 0.78 * Math.sqrt(rnd(i + 80));
        return <circle key={i} cx={f1(x + d * Math.cos(a))} cy={f1(y + d * Math.sin(a))} r={f1(r * (0.025 + 0.05 * rnd(i + 120)))} fill={i % 3 ? COR.branco : COR.vermelho} opacity={i % 3 ? 0.35 : 0.45} />;
      })}
    </g>
  );
};

/** a bomba (bico para +x): corpo grafite, faixa e símbolo de radiação amarelos, aletas vermelhas */
const LAMINA = (a: number) => {
  const r0 = 7, r1 = 25, a1 = ((a - 30) * Math.PI) / 180, a2 = ((a + 30) * Math.PI) / 180;
  return `M${f1(r0 * Math.cos(a1))} ${f1(r0 * Math.sin(a1))} L${f1(r1 * Math.cos(a1))} ${f1(r1 * Math.sin(a1))} A${r1} ${r1} 0 0 1 ${f1(r1 * Math.cos(a2))} ${f1(r1 * Math.sin(a2))} L${f1(r0 * Math.cos(a2))} ${f1(r0 * Math.sin(a2))} A${r0} ${r0} 0 0 0 ${f1(r0 * Math.cos(a1))} ${f1(r0 * Math.sin(a1))} Z`;
};
export const Radiacao: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={30} fill={COR.amarelo} stroke={COR.preto} strokeWidth={4} />
    {[-90, 30, 150].map((a) => <path key={a} d={LAMINA(a)} fill={COR.preto} />)}
    <circle r={5} fill={COR.preto} />
  </g>
);
export const Bomba: React.FC<{ x: number; y: number; ang: number; s: number }> = ({ x, y, ang, s }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${s})`}>
    <path d="M-118 -34 L-178 -86 L-150 -4 Z" fill={COR.vermelho} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-118 34 L-178 86 L-150 4 Z" fill={COR.vermelho} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-152 -46 L84 -46 C150 -46 172 -12 172 0 C172 12 150 46 84 46 L-152 46 Z" fill={COR.grafite} stroke={COR.preto} strokeWidth={8} />
    <rect x={-70} y={-46} width={16} height={92} fill={COR.amarelo} />
    <path d="M-140 -30 L60 -30" stroke={COR.branco} strokeWidth={6} opacity={0.18} strokeLinecap="round" />
    <Radiacao x={30} y={0} s={1} />
  </g>
);
/** rastro de fogo atrás da bomba (no mesmo sistema da bomba); comp = comprimento */
export const Rastro: React.FC<{ x: number; y: number; ang: number; s: number; f: number; comp: number }> = ({ x, y, ang, s, f, comp }) => {
  const L = comp * (0.86 + 0.14 * Math.sin(f * 1.3));
  const chama = (esc: number, cor: string) => {
    const l = L * esc, w = 40 * esc;
    return <path d={`M-150 ${-w} Q${f1(-150 - l * 0.55)} ${f1(-w * 1.5)} ${f1(-150 - l)} 0 Q${f1(-150 - l * 0.55)} ${f1(w * 1.5)} -150 ${w} Z`} fill={cor} />;
  };
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${s})`}>
      {chama(1, COR.vermelho)}
      {chama(0.7, COR.amarelo)}
      {chama(0.38, COR.branco)}
    </g>
  );
};

/** o personagem fixo do canal: rosto grande. expr: choque (mãos no rosto), desconfiado, impressionado */
export type Expr = "choque" | "desconfiado" | "impressionado";
export const Personagem: React.FC<{ x: number; y: number; s: number; expr: Expr; olhar?: [number, number] }> = ({ x, y, s, expr, olhar = [10, -12] }) => {
  const [ox, oy] = olhar;
  const pupila = expr === "choque" ? 13 : expr === "impressionado" ? 17 : 21;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
      {/* tronco desce até sair do quadro: sem borda reta "flutuando" acima da faixa de baixo */}
      <path d="M-340 1600 L-340 760 C-340 430 -230 300 0 300 C230 300 340 430 340 760 L340 1600 Z" fill={PERSONAGEM.roupa} stroke={PERSONAGEM.contorno} strokeWidth={10} />
      <path d="M-90 300 L0 390 L90 300" fill="none" stroke={COR.preto} strokeWidth={10} strokeLinejoin="round" />
      <rect x={-70} y={170} width={140} height={150} fill={PERSONAGEM.pele} stroke={PERSONAGEM.contorno} strokeWidth={10} />
      <circle cx={-228} cy={10} r={42} fill={PERSONAGEM.pele} stroke={PERSONAGEM.contorno} strokeWidth={10} />
      <circle cx={228} cy={10} r={42} fill={PERSONAGEM.pele} stroke={PERSONAGEM.contorno} strokeWidth={10} />
      <circle cx={0} cy={0} r={230} fill={PERSONAGEM.pele} stroke={PERSONAGEM.contorno} strokeWidth={10} />
      <path d="M-196 -112 L-158 -232 L-96 -168 L-44 -254 L8 -176 L70 -246 L112 -166 L172 -222 L196 -106 C120 -170 -120 -170 -196 -112 Z" fill={COR.preto} />
      {/* sobrancelhas */}
      {expr === "desconfiado" ? (
        <>
          <path d="M-150 -150 Q-88 -196 -30 -150" stroke={COR.preto} strokeWidth={20} fill="none" strokeLinecap="round" />
          <path d="M34 -112 L150 -118" stroke={COR.preto} strokeWidth={20} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M-150 -150 Q-88 -205 -30 -160" stroke={COR.preto} strokeWidth={20} fill="none" strokeLinecap="round" />
          <path d="M30 -160 Q88 -205 150 -150" stroke={COR.preto} strokeWidth={20} fill="none" strokeLinecap="round" />
        </>
      )}
      {/* olhos */}
      {[-88, 88].map((ex) => (
        <g key={ex}>
          <ellipse cx={ex} cy={-36} rx={62} ry={72} fill={COR.branco} stroke={COR.preto} strokeWidth={8} />
          <circle cx={ex + ox} cy={-36 + oy} r={pupila} fill={COR.preto} />
          {expr === "desconfiado" && ex > 0 && <path d={`M${ex - 66} -50 L${ex + 66} -50 L${ex + 66} -112 L${ex - 66} -112 Z`} fill={PERSONAGEM.pele} stroke={PERSONAGEM.contorno} strokeWidth={8} />}
        </g>
      ))}
      {/* boca */}
      {expr === "choque" && (
        <g>
          <ellipse cx={0} cy={122} rx={64} ry={92} fill={COR.preto} />
          <ellipse cx={0} cy={180} rx={42} ry={24} fill={COR.vermelho} />
        </g>
      )}
      {expr === "desconfiado" && <path d="M-62 132 Q0 112 66 118" stroke={COR.preto} strokeWidth={18} fill="none" strokeLinecap="round" />}
      {expr === "impressionado" && <ellipse cx={0} cy={128} rx={30} ry={40} fill={COR.preto} />}
      {/* gota de suor e mãos no rosto (choque) */}
      {expr !== "desconfiado" && <path d="M178 -150 C196 -116 206 -96 196 -82 C188 -70 168 -72 164 -88 C160 -104 170 -124 178 -150 Z" fill={PERSONAGEM.suor} stroke={PERSONAGEM.contorno} strokeWidth={5} />}
      {expr === "choque" && [-1, 1].map((l) => (
        <g key={l} transform={`translate(${l * 214} 118) rotate(${l * -14})`}>
          <rect x={-58} y={-96} width={116} height={176} rx={52} fill={PERSONAGEM.pele} stroke={PERSONAGEM.contorno} strokeWidth={10} />
          {[-28, 0, 28].map((dx) => <path key={dx} d={`M${dx} -96 L${dx} -40`} stroke={COR.preto} strokeWidth={6} strokeLinecap="round" />)}
        </g>
      ))}
    </g>
  );
};

/** a Terra (disco azul com nuvens brancas) */
export const Terra: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${r / 100})`}>
    <circle r={100} fill={COR.azul} stroke={COR.preto} strokeWidth={Math.max(3, 600 / r)} />
    <path d="M-70 -40 C-40 -70 10 -60 30 -40 C50 -20 20 -5 -10 -12 C-40 -20 -60 -10 -70 -40 Z" fill={COR.branco} opacity={0.9} />
    <path d="M-20 40 C10 20 60 25 75 45 C60 70 10 70 -20 40 Z" fill={COR.branco} opacity={0.9} />
    <path d="M40 -75 C55 -80 75 -65 70 -55 C55 -55 45 -62 40 -75 Z" fill={COR.branco} opacity={0.9} />
  </g>
);
export const Planeta: React.FC<{ x: number; y: number; r: number; cor: string }> = ({ x, y, r, cor }) => (
  <g><circle cx={f1(x)} cy={f1(y)} r={r} fill={cor} stroke={COR.preto} strokeWidth={4} /><circle cx={f1(x - r * 0.3)} cy={f1(y - r * 0.3)} r={r * 0.3} fill={COR.branco} opacity={0.3} /></g>
);

/** cogumelo atômico chapado; k 0..1 = crescimento */
export const Cogumelo: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  const h = 280 * k, capa = 0.4 + 0.6 * k;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={230 * capa} ry={46 * capa} fill={COR.vermelho} />
      <ellipse cx={0} cy={-6} rx={160 * capa} ry={30 * capa} fill={COR.amarelo} />
      <path d={`M-52 0 C-40 ${f1(-h * 0.5)} -38 ${f1(-h * 0.8)} -36 ${f1(-h)} L36 ${f1(-h)} C38 ${f1(-h * 0.8)} 40 ${f1(-h * 0.5)} 52 0 Z`} fill={COR.vermelho} />
      <path d={`M-24 0 C-18 ${f1(-h * 0.5)} -16 ${f1(-h * 0.8)} -14 ${f1(-h)} L14 ${f1(-h)} C16 ${f1(-h * 0.8)} 18 ${f1(-h * 0.5)} 24 0 Z`} fill={COR.amarelo} />
      <ellipse cx={0} cy={f1(-h * 0.55)} rx={110 * capa} ry={24 * capa} fill={COR.fumaca} />
      <g transform={`translate(0 ${f1(-h - 60 * capa)}) scale(${capa})`}>
        {[[-110, 20, 95], [110, 20, 95], [0, -40, 120], [-60, -70, 80], [60, -70, 80]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={COR.vermelho} />)}
        {[[-80, 20, 60], [80, 20, 60], [0, -30, 82]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={COR.amarelo} />)}
        {[[-30, -40, 30], [40, 0, 26]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={COR.branco} opacity={0.85} />)}
      </g>
    </g>
  );
};
/** silhueta de cidade minúscula */
export const Cidade: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g>
    {Array.from({ length: 22 }, (_, i) => {
      const bw = w / 22, bh = 18 + 46 * rnd(i + 7);
      return <rect key={i} x={f1(x - w / 2 + i * bw)} y={f1(y - bh)} width={f1(bw - 2)} height={f1(bh)} fill={COR.grafite} stroke={COR.preto} strokeWidth={2} />;
    })}
  </g>
);
/** cronômetro de 1 s */
export const Cronometro: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
    <rect x={-22} y={-150} width={44} height={36} rx={8} fill={COR.grafite} stroke={COR.preto} strokeWidth={6} />
    <circle r={120} fill={COR.branco} stroke={COR.preto} strokeWidth={10} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${f1(96 * Math.sin(a))} ${f1(-96 * Math.cos(a))} L${f1(108 * Math.sin(a))} ${f1(-108 * Math.cos(a))}`} stroke={COR.preto} strokeWidth={6} />; })}
    <path d={`M0 0 L${f1(86 * Math.sin(f * 0.21))} ${f1(-86 * Math.cos(f * 0.21))}`} stroke={COR.vermelho} strokeWidth={10} strokeLinecap="round" />
    <circle r={12} fill={COR.preto} />
    <text y={62} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={900} fontSize={44} fill={COR.preto}>1 s</text>
  </g>
);
/** clarão chapado (branco, anel amarelo, borda vermelha); k = tamanho 0..1 */
export const Clarao: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) =>
  k <= 0 ? null : (
    <g>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2, l = r * k * (1.5 + 0.4 * rnd(i));
        return <path key={i} d={`M${f1(x + r * k * 0.5 * Math.cos(a - 0.12))} ${f1(y + r * k * 0.5 * Math.sin(a - 0.12))} L${f1(x + l * Math.cos(a))} ${f1(y + l * Math.sin(a))} L${f1(x + r * k * 0.5 * Math.cos(a + 0.12))} ${f1(y + r * k * 0.5 * Math.sin(a + 0.12))} Z`} fill={COR.branco} />;
      })}
      <circle cx={x} cy={y} r={r * k} fill={COR.vermelho} />
      <circle cx={x} cy={y} r={r * k * 0.8} fill={COR.amarelo} />
      <circle cx={x} cy={y} r={r * k * 0.55} fill={COR.branco} />
    </g>
  );

/** texto de apoio na tela: caixa escura, fonte do canal levemente condensada, até 2 linhas, dentro da área segura */
export const Manchete: React.FC<{ linhas: { t: string; cor?: string; tam: number }[]; y: number; k?: number; fonte?: string }> = ({ linhas, y, k = 1, fonte }) => {
  if (k <= 0) return null;
  // a linha da fonte fica dentro da caixa escura: em cima do Sol, texto cinza solto não se lê
  const altF = fonte ? 50 : 0;
  const larg = Math.max(Math.max(...linhas.map((l) => l.t.length * l.tam * 0.66)) * 0.9 + 60, fonte ? fonte.length * 30 * 0.66 + 60 : 0);
  const alt = linhas.reduce((s, l) => s + l.tam * 1.08, 0) + 40;
  const cx = 505; // centro deslocado para a esquerda: os ~140 px da direita ficam para os botões
  const esc = Math.min(1, 860 / larg);
  let yy = -alt / 2 + 20;
  return (
    <g transform={`translate(${cx} ${y}) scale(${f1((0.86 + 0.14 * k) * esc)})`} opacity={Math.min(1, k * 1.6)}>
      <rect x={-larg / 2} y={-alt / 2} width={larg} height={alt + altF} rx={26} fill={COR.preto} opacity={0.82} />
      {linhas.map((l, i) => {
        yy += l.tam * 1.08;
        return (
          <text key={i} x={0} y={f1(yy - l.tam * 0.22)} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={900} fontSize={l.tam} fill={l.cor ?? COR.branco}
            transform="scale(0.9 1)" stroke={COR.preto} strokeWidth={l.tam * 0.12} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-1}>{l.t}</text>
        );
      })}
      {fonte && <text x={0} y={f1(alt / 2 + 26)} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={800} fontSize={30} fill={COR.fumaca}>{fonte}</text>}
    </g>
  );
};
