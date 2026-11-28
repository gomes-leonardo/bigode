// Peças em SVG do Short "e se a IA substituísse todos os empregos" (motion graphics): a grade de 100 empregos (40
// expostos à IA, como na estimativa do FMI), a pessoa e o robô, o ciclo empresa -> salário -> gente -> compras com as
// moedas girando, o cofre (renda básica / imposto sobre robôs), as caixas sem comprador, o mapa da Finlândia e o selo
// de hipótese. Regra de tela: nenhuma figura entra na faixa da legenda (y 1300 a 1480).
import React from "react";
import { FONTE } from "../../fontes";
import dados from "./dados.json";

export const E = dados as {
  verde: number; hip: number; robos: number[]; corta: number[]; caixas: number[]; renda: number; fin: number; euros: number; anos: number;
  estresse: number; emprego: number; imposto: number; volta: number[]; gancho: number;
};
export const AMARELO = "#ffd23f", VERDE = "#5fd17a", VERMELHO = "#ff3b3b", AZUL = "#5ec8ff";
export const suave = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
export const saida = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
export const prog = (f: number, de: number, ate: number) => Math.min(1, Math.max(0, (f - de) / Math.max(1, ate - de)));
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const Texto: React.FC<{ x?: number; y: number; t: string; tam?: number; cor?: string; op?: number }> = ({ x = 540, y, t, tam = 70, cor = "#fff", op = 1 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONTE} fontWeight={900} fontSize={tam} fill={cor} opacity={op} stroke="#07090f" strokeWidth={tam * 0.17} strokeLinejoin="round" paintOrder="stroke">{t}</text>
);
export const X: React.FC<{ x: number; y: number; s?: number; k: number }> = ({ x, y, s = 1, k }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * saida(k))})`} opacity={Math.min(1, k * 2)}>
      <path d="M-50 -50 L50 50 M50 -50 L-50 50" stroke="#07090f" strokeWidth={36} strokeLinecap="round" />
      <path d="M-50 -50 L50 50 M50 -50 L-50 50" stroke={VERMELHO} strokeWidth={24} strokeLinecap="round" />
    </g>
  );

// ---------- fundos ----------
const TEMAS = {
  noite: { a: "#1d2a52", b: "#060912" },
  ciclo: { a: "#21324f", b: "#080c16" },
  fin: { a: "#1f4a7a", b: "#07172a" },
  calmo: { a: "#24504a", b: "#07140f" },
};
export const Fundo: React.FC<{ tema: keyof typeof TEMAS }> = ({ tema }) => (
  <g>
    <defs>
      <radialGradient id={`em-${tema}`} cx="0.5" cy="0.42" r="0.85"><stop offset="0" stopColor={TEMAS[tema].a} /><stop offset="1" stopColor={TEMAS[tema].b} /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill={`url(#em-${tema})`} />
  </g>
);

// ---------- a pessoa e o robô (para as fichas da grade e o ciclo) ----------
const ROUPAS = ["#ff6b6b", "#4ecdc4", "#a78bfa", "#ff9f1c", "#60a5fa", "#f472b6", "#84cc16", "#22d3ee", "#e879f9", "#f97316"];
const PELES = ["#f2c9a0", "#d9a06b", "#a86b3c", "#7a4a2a", "#e8b48a", "#c68a5a"];
export const Busto: React.FC<{ x: number; y: number; s: number; i: number; op?: number; cinza?: boolean }> = ({ x, y, s, i, op = 1, cinza = false }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`} opacity={op}>
    <path d="M-20 22 C-20 4 20 4 20 22 Z" fill={cinza ? "#8a93a3" : ROUPAS[i % ROUPAS.length]} stroke="#07090f" strokeWidth={3} />
    <circle cx={0} cy={-4} r={11} fill={cinza ? "#b9c0cc" : PELES[(i * 7) % PELES.length]} stroke="#07090f" strokeWidth={3} />
  </g>
);
export const CabecaRobo: React.FC<{ x: number; y: number; s: number; op?: number; olho?: number }> = ({ x, y, s, op = 1, olho = 0 }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`} opacity={op}>
    <path d="M0 -20 L0 -28" stroke="#07090f" strokeWidth={3} />
    <circle cx={0} cy={-30} r={4} fill={VERMELHO} stroke="#07090f" strokeWidth={2} />
    <rect x={-17} y={-20} width={34} height={28} rx={8} fill="#c9d3e6" stroke="#07090f" strokeWidth={3} />
    <circle cx={-7} cy={-7} r={4.5} fill={AZUL} opacity={0.6 + 0.4 * olho} />
    <circle cx={7} cy={-7} r={4.5} fill={AZUL} opacity={0.6 + 0.4 * olho} />
    <rect x={-8} y={1} width={16} height={3} rx={1.5} fill="#07090f" />
    <path d="M-18 22 C-18 10 18 10 18 22 Z" fill="#9aa6bb" stroke="#07090f" strokeWidth={3} />
  </g>
);
export const Robo: React.FC<{ x: number; y: number; s: number; f?: number }> = ({ x, y, s, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -150 L0 -185" stroke="#07090f" strokeWidth={8} />
    <circle cx={0} cy={-190} r={14} fill={VERMELHO} stroke="#07090f" strokeWidth={6} />
    <rect x={-95} y={-150} width={190} height={140} rx={34} fill="#d7dfec" stroke="#07090f" strokeWidth={8} />
    <rect x={-70} y={-120} width={140} height={70} rx={22} fill="#16233a" />
    <circle cx={-32} cy={-85} r={16} fill={AZUL} opacity={0.75 + 0.25 * Math.sin(f * 0.2)} />
    <circle cx={32} cy={-85} r={16} fill={AZUL} opacity={0.75 + 0.25 * Math.sin(f * 0.2)} />
    <path d="M-30 -32 Q0 -18 30 -32" stroke="#07090f" strokeWidth={6} fill="none" strokeLinecap="round" />
    <rect x={-110} y={0} width={220} height={190} rx={36} fill="#aab6cb" stroke="#07090f" strokeWidth={8} />
    <rect x={-50} y={40} width={100} height={70} rx={14} fill="#16233a" />
    {[0, 1, 2].map((i) => <circle key={i} cx={-25 + i * 25} cy={75} r={8} fill={[VERDE, AMARELO, AZUL][i]} />)}
    <path d="M-110 40 Q-170 90 -150 160" stroke="#aab6cb" strokeWidth={30} fill="none" strokeLinecap="round" />
    <path d="M110 40 Q170 90 150 160" stroke="#aab6cb" strokeWidth={30} fill="none" strokeLinecap="round" />
  </g>
);

// ---------- a grade de 100 empregos ----------
export const GRADE = { col: 10, lin: 10, dx: 70, x0: 225, y0: 600 };
const ORDEM = Array.from({ length: 100 }, (_, i) => i).sort((a, b) => rnd(a + 7) - rnd(b + 7));
export const EXPOSTOS = new Set(ORDEM.slice(0, 40)); // quase 40% (FMI)
export const AJUDA = new Set(ORDEM.slice(0, 20)); // cerca de metade dos expostos: a IA pode ajudar
/** verde: 0..1 (a metade em que a IA ajuda fica verde); robo(i): 0..1 (a pessoa vira robô) */
export const Grade: React.FC<{ f: number; verde?: number; robo?: (i: number) => number }> = ({ f, verde = 0, robo }) => (
  <g>
    {Array.from({ length: 100 }, (_, i) => {
      const c = i % GRADE.col, l = Math.floor(i / GRADE.col);
      const x = GRADE.x0 + c * GRADE.dx, y = GRADE.y0 + l * GRADE.dx;
      const exp = EXPOSTOS.has(i), ajuda = AJUDA.has(i);
      const r = robo ? robo(i) : 0;
      const cor = r > 0.5 ? "#3a4660" : exp ? (ajuda && verde > 0 ? (verde >= 1 ? VERDE : AMARELO) : AMARELO) : "#34425f";
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={31} fill={cor} stroke={exp ? "#07090f" : "#56658a"} strokeWidth={3} />
          {ajuda && verde > 0 && verde < 1 && <circle cx={x} cy={y} r={31} fill={VERDE} opacity={verde} />}
          {r < 1 && <Busto x={x} y={y + 2} s={1.12 * (1 - 0.6 * r)} i={i} op={1 - r} />}
          {r > 0 && <CabecaRobo x={x} y={y + 4} s={1.0 * (0.4 + 0.6 * r)} op={r} olho={Math.sin(f * 0.2 + i)} />}
          {exp && r < 0.5 && !(ajuda && verde > 0) && (
            <g transform={`translate(${x + 21} ${y - 21})`}><rect x={-12} y={-9} width={24} height={18} rx={4} fill="#16233a" stroke="#07090f" strokeWidth={2} /><text y={5} textAnchor="middle" fontFamily={FONTE} fontWeight={900} fontSize={12} fill={AMARELO}>IA</text></g>
          )}
          {ajuda && verde > 0 && r < 0.5 && (
            <g transform={`translate(${x + 21} ${y - 21}) scale(${saida(verde)})`}><circle r={11} fill="#ffffff" stroke="#07090f" strokeWidth={2} /><path d="M-6 0 L6 0 M0 -6 L0 6" stroke="#1f8f4a" strokeWidth={4} strokeLinecap="round" /></g>
          )}
        </g>
      );
    })}
  </g>
);

// ---------- o ciclo: empresa -> salário -> gente -> compras -> empresa ----------
export const CICLO = { cx: 540, cy: 905, r: 290 };
const pontoArco = (a: number) => [CICLO.cx + CICLO.r * Math.cos(a), CICLO.cy + CICLO.r * Math.sin(a)] as const;
/** arco de a0 a a1 (radianos), com moedas andando; vivo 0..1 (1 = girando, 0 = parado e tracejado) */
export const Arco: React.FC<{ a0: number; a1: number; f: number; vivo: number; moeda?: "R$" | "%"; op?: number }> = ({ a0, a1, f, vivo, moeda = "R$", op = 1 }) => {
  const [x0, y0] = pontoArco(a0), [x1, y1] = pontoArco(a1);
  const grande = Math.abs(a1 - a0) > Math.PI ? 1 : 0, horario = a1 > a0 ? 1 : 0;
  const d = `M${x0.toFixed(1)} ${y0.toFixed(1)} A${CICLO.r} ${CICLO.r} 0 ${grande} ${horario} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  const fim = a1, [ax, ay] = pontoArco(fim);
  const tg = fim + (a1 > a0 ? Math.PI / 2 : -Math.PI / 2);
  return (
    <g opacity={op}>
      <path d={d} stroke="#07090f" strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={d} stroke={vivo > 0.5 ? "#e8eef8" : "#6b7690"} strokeWidth={12} fill="none" strokeLinecap="round" strokeDasharray={vivo > 0.5 ? undefined : "18 16"} />
      <path d={`M${ax + 34 * Math.cos(tg)} ${ay + 34 * Math.sin(tg)} L${ax + 22 * Math.cos(tg + 2.4)} ${ay + 22 * Math.sin(tg + 2.4)} L${ax + 22 * Math.cos(tg - 2.4)} ${ay + 22 * Math.sin(tg - 2.4)} Z`} fill={vivo > 0.5 ? "#e8eef8" : "#6b7690"} stroke="#07090f" strokeWidth={4} />
      {vivo > 0 && Array.from({ length: 4 }, (_, k) => {
        const u = ((f * 0.012 + k / 4) % 1 + 1) % 1;
        const [x, y] = pontoArco(a0 + (a1 - a0) * u);
        return <Moeda key={k} x={x} y={y} s={0.95} t={moeda} op={vivo * Math.min(1, Math.sin(Math.PI * u) * 3)} />;
      })}
    </g>
  );
};
export const Moeda: React.FC<{ x: number; y: number; s: number; t?: string; op?: number }> = ({ x, y, s, t = "R$", op = 1 }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`} opacity={op}>
    <circle r={26} fill="#f2c14e" stroke="#07090f" strokeWidth={4} />
    <circle r={19} fill="none" stroke="#b8862a" strokeWidth={3} />
    <text y={8} textAnchor="middle" fontFamily={FONTE} fontWeight={900} fontSize={t.length > 1 ? 18 : 24} fill="#7a5512">{t}</text>
  </g>
);
export const Fabrica: React.FC<{ x: number; y: number; s: number; robos?: number; f?: number }> = ({ x, y, s, robos = 0, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={70} y={-150} width={40} height={110} fill="#7a8396" stroke="#07090f" strokeWidth={6} />
    <path d="M-150 60 L-150 -40 L-90 -80 L-90 -40 L-30 -80 L-30 -40 L30 -80 L30 -40 L150 -40 L150 60 Z" fill="#c45a4a" stroke="#07090f" strokeWidth={7} strokeLinejoin="round" />
    {[-110, -50, 10, 70].map((wx, i) => (
      <g key={wx}>
        <rect x={wx} y={-20} width={44} height={40} rx={5} fill="#ffe8a3" stroke="#07090f" strokeWidth={5} />
        {robos > 0 && <CabecaRobo x={wx + 22} y={4} s={0.75} op={Math.min(1, robos * 4 - i)} olho={Math.sin(f * 0.2 + i)} />}
      </g>
    ))}
    {Array.from({ length: 3 }, (_, k) => {
      const u = ((f * 0.02 + k / 3) % 1 + 1) % 1;
      return <circle key={k} cx={90 + 10 * Math.sin(u * 6)} cy={-160 - 50 * u} r={12 + 12 * u} fill="#c9d3e6" opacity={0.5 * (1 - u)} />;
    })}
  </g>
);
export const Gente: React.FC<{ x: number; y: number; s: number; cinza?: boolean }> = ({ x, y, s, cinza = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Busto x={-40} y={6} s={2.0} i={3} cinza={cinza} />
    <Busto x={40} y={6} s={2.0} i={1} cinza={cinza} />
    <Busto x={0} y={-6} s={2.3} i={6} cinza={cinza} />
  </g>
);
export const Cofre: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-62} width={140} height={124} rx={16} fill="#4c5d7a" stroke="#07090f" strokeWidth={7} />
    <circle r={34} fill="#8fa0bd" stroke="#07090f" strokeWidth={6} />
    {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${22 * Math.cos(k)} ${22 * Math.sin(k)} L${32 * Math.cos(k)} ${32 * Math.sin(k)}`} stroke="#07090f" strokeWidth={4} />)}
    <circle r={10} fill="#07090f" />
    <rect x={-56} y={62} width={22} height={14} fill="#2c3850" /><rect x={34} y={62} width={22} height={14} fill="#2c3850" />
  </g>
);
export const Caixa: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
    <rect x={-40} y={-34} width={80} height={68} rx={5} fill="#c9965a" stroke="#07090f" strokeWidth={5} />
    <path d="M-40 -12 L40 -12 M0 -34 L0 -12" stroke="#8a5f2e" strokeWidth={5} />
  </g>
);
/** o selo que deixa claro que é um cenário imaginado */
export const Hipotese: React.FC<{ k: number }> = ({ k }) =>
  k <= 0 ? null : (
    <g transform={`translate(540 255) scale(${0.8 + 0.2 * saida(k)})`} opacity={Math.min(1, k * 2)}>
      <rect x={-250} y={-52} width={500} height={92} rx={46} fill="#0b1222" stroke={AMARELO} strokeWidth={6} strokeDasharray="20 12" />
      <text y={14} textAnchor="middle" fontFamily={FONTE} fontWeight={900} fontSize={46} fill={AMARELO}>E SE…? HIPÓTESE</text>
    </g>
  );

// ---------- Finlândia ----------
const FIN: [number, number][] = [
  [20.6, 69.1], [21.6, 69.3], [22.4, 68.7], [23.7, 68.7], [25.0, 68.9], [26.0, 69.7], [27.0, 69.9], [28.4, 69.8], [29.3, 69.1], [28.5, 68.2],
  [30.0, 67.7], [29.2, 66.9], [30.1, 65.7], [29.7, 64.8], [30.5, 64.2], [31.5, 62.9], [29.9, 61.3], [28.0, 60.5], [26.5, 60.4], [25.0, 60.2],
  [23.0, 59.9], [22.4, 60.3], [21.4, 60.8], [21.5, 61.7], [21.1, 62.6], [21.6, 63.3], [22.5, 63.8], [24.6, 64.9], [25.4, 65.3], [24.6, 65.9],
  [24.0, 66.6], [23.6, 67.9], [21.9, 68.6],
];
export const MapaFinlandia: React.FC<{ x: number; y: number; k: number; op?: number }> = ({ x, y, k, op = 1 }) => {
  const d = FIN.map(([lo, la]) => `${(x + (lo - 25.5) * k * 0.44).toFixed(1)} ${(y - (la - 64.8) * k).toFixed(1)}`).join(" L");
  return <path d={`M${d} Z`} fill="#dbe9ff" stroke="#07090f" strokeWidth={6} strokeLinejoin="round" opacity={op} />;
};
export const Cartao: React.FC<{ x: number; y: number; k: number; children: React.ReactNode; t: string }> = ({ x, y, k, children, t }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${1.1 * (0.85 + 0.15 * saida(k))})`} opacity={Math.min(1, k * 2)}>
      <rect x={-220} y={-62} width={440} height={124} rx={22} fill="#ffffff" stroke="#07090f" strokeWidth={6} />
      <g transform="translate(-150 0)">{children}</g>
      <text x={40} y={18} textAnchor="middle" fontFamily={FONTE} fontWeight={900} fontSize={52} fill="#0b1222">{t}</text>
    </g>
  );
/** rosto do estresse: tenso (0) a calmo (1) */
export const Rosto: React.FC<{ x: number; y: number; s: number; calma: number }> = ({ x, y, s, calma }) => {
  const b = 18 - 36 * calma; // a boca: para baixo (tenso) ou para cima (calmo)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={110} fill={calma > 0.5 ? "#ffe08a" : "#ffc07a"} stroke="#07090f" strokeWidth={8} />
      <path d={`M-62 ${-48 + 14 * (1 - calma)} L-22 ${-40 - 10 * (1 - calma)} M62 ${-48 + 14 * (1 - calma)} L22 ${-40 - 10 * (1 - calma)}`} stroke="#07090f" strokeWidth={9} strokeLinecap="round" />
      <circle cx={-40} cy={-12} r={11} fill="#07090f" /><circle cx={40} cy={-12} r={11} fill="#07090f" />
      <path d={`M-46 ${44 + b * 0.2} Q0 ${44 - b} 46 ${44 + b * 0.2}`} stroke="#07090f" strokeWidth={9} fill="none" strokeLinecap="round" />
      {calma < 0.5 && <path d="M78 -70 C88 -50 96 -40 86 -30 C78 -22 66 -32 72 -44 Z" fill={AZUL} opacity={1 - 2 * calma} />}
    </g>
  );
};
