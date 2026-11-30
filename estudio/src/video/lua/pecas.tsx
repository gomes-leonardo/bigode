// Peças de cenário do Short da Lua, em SVG chapado (sem glow, sem gradiente de template): céu com estrelas, a Lua com
// mares e crateras, a cidade com janelas acesas, gente na rua, o mar, a Terra, o mapa-múndi com a água acumulando, os
// cubinhos da fórmula, a onda, o corte da Terra com rachaduras e vulcões, a Lua rachando e virando anel, o anel no céu,
// bolhas, régua e a manchete.
import React from "react";
import { COR, FONTE_TITULO } from "./tema";
import mapa from "./mapa.json";

export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const f1 = (n: number) => n.toFixed(1);

/** céu com estrelas fixas */
export const Ceu: React.FC<{ cor?: string; estrelas?: number }> = ({ cor = COR.ceu, estrelas = 1 }) => (
  <g>
    <rect x={-500} y={-500} width={2080} height={2920} fill={cor} />
    {Array.from({ length: 120 }, (_, i) => (
      <circle key={i} cx={f1(-200 + rnd(i) * 1480)} cy={f1(-200 + rnd(i + 500) * 1900)} r={f1(1.4 + rnd(i + 900) * 2.4)} fill={COR.branco} opacity={f1((0.3 + rnd(i + 77) * 0.55) * estrelas)} />
    ))}
  </g>
);

/** a Lua: disco cinza com mares (manchas escuras) e crateras com borda clara; escala com o raio */
export const Lua: React.FC<{ x: number; y: number; r: number; id: string }> = ({ x, y, r, id }) => {
  const mares: [number, number, number, number, number][] = [[-0.32, -0.28, 0.34, 0.26, -20], [0.18, -0.36, 0.22, 0.18, 30], [0.26, 0.08, 0.3, 0.2, -10], [-0.18, 0.22, 0.2, 0.16, 15], [-0.5, 0.02, 0.16, 0.24, 5]];
  const crateras: [number, number, number][] = Array.from({ length: 16 }, (_, i) => [(rnd(i + 3) - 0.5) * 1.6, (rnd(i + 41) - 0.5) * 1.6, 0.04 + 0.08 * rnd(i + 17)]);
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      <defs><clipPath id={id}><circle r={f1(r)} /></clipPath></defs>
      <circle r={f1(r)} fill={COR.lua} />
      <g clipPath={`url(#${id})`}>
        {mares.map(([a, b, rx, ry, ang], i) => <ellipse key={i} cx={f1(a * r)} cy={f1(b * r)} rx={f1(rx * r)} ry={f1(ry * r)} fill={COR.luaEscura} transform={`rotate(${ang} ${f1(a * r)} ${f1(b * r)})`} />)}
        {crateras.map(([a, b, k], i) => (Math.hypot(a, b) > 0.92 ? null : (
          <g key={i}>
            <circle cx={f1(a * r)} cy={f1(b * r)} r={f1(k * r)} fill={COR.cratera} />
            <path d={`M${f1(a * r - k * r * 0.85)} ${f1(b * r + k * r * 0.2)} A${f1(k * r)} ${f1(k * r)} 0 0 0 ${f1(a * r + k * r * 0.85)} ${f1(b * r + k * r * 0.2)}`} fill="none" stroke={COR.luaClara} strokeWidth={f1(Math.max(2, k * r * 0.22))} />
          </g>
        )))}
        {/* lado da sombra: um crescente mais escuro, chapado */}
        <path d={`M${f1(r * 0.35)} ${f1(-r)} A${f1(r)} ${f1(r)} 0 0 1 ${f1(r * 0.35)} ${f1(r)} A${f1(r * 0.62)} ${f1(r)} 0 0 0 ${f1(r * 0.35)} ${f1(-r)} Z`} fill={COR.luaEscura} opacity={0.35} />
      </g>
      <circle r={f1(r)} fill="none" stroke={COR.preto} strokeWidth={f1(Math.max(3, r * 0.012))} />
    </g>
  );
};

/** cidade: prédios escuros com janelas acesas; `tremor` sacode, `inclina` entorta alguns (dano), `agua` cobre de baixo */
export const Cidade: React.FC<{ base: number; esc?: number; tremor?: number; inclina?: number; f?: number; semente?: number; x0?: number; x1?: number }> = ({ base, esc = 1, tremor = 0, inclina = 0, f = 0, semente = 0, x0 = -120, x1 = 1200 }) => {
  const predios: React.ReactNode[] = [];
  for (let x = x0, i = 0; x < x1; i++) {
    const w = (70 + 90 * rnd(i + 11 + semente)) * esc, h = (160 + 420 * rnd(i + 23 + semente)) * esc;
    const dx = tremor * 10 * Math.sin(f * 1.9 + i * 1.3), ang = inclina * (rnd(i + 5 + semente) - 0.5) * 16;
    const cor = rnd(i + 7 + semente) > 0.5 ? COR.predio : COR.predioClaro;
    const jan: React.ReactNode[] = [];
    for (let jy = base - h + 22 * esc, k = 0; jy < base - 20 * esc; jy += 34 * esc) {
      for (let jx = x + 14 * esc; jx < x + w - 22 * esc; jx += 26 * esc, k++) {
        if (rnd(i * 97 + k + semente) > 0.58) jan.push(<rect key={k} x={f1(jx)} y={f1(jy)} width={f1(11 * esc)} height={f1(15 * esc)} fill={COR.janela} />);
      }
    }
    predios.push(
      <g key={i} transform={`translate(${f1(dx)} 0) rotate(${f1(ang)} ${f1(x + w / 2)} ${base})`}>
        <rect x={f1(x)} y={f1(base - h)} width={f1(w)} height={f1(h + 600)} fill={cor} stroke={COR.preto} strokeWidth={4} />
        {rnd(i + 31 + semente) > 0.7 && <path d={`M${f1(x + w / 2)} ${f1(base - h)} L${f1(x + w / 2)} ${f1(base - h - 50 * esc)}`} stroke={COR.preto} strokeWidth={5} />}
        {jan}
      </g>,
    );
    x += w + 6 * esc;
  }
  return <g>{predios}</g>;
};

/** gente na rua (silhuetas) olhando para cima */
export const Pessoas: React.FC<{ base: number; n: number; esc: number; f: number; x0?: number; x1?: number }> = ({ base, n, esc, f, x0 = 40, x1 = 1040 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = x0 + ((x1 - x0) * (i + 0.5 + 0.3 * (rnd(i + 9) - 0.5))) / n, h = (110 + 30 * rnd(i + 4)) * esc;
      const tilt = -14 + 8 * Math.sin(f / 9 + i);
      return (
        <g key={i} transform={`translate(${f1(x)} ${base})`}>
          <rect x={f1(-17 * esc)} y={f1(-h)} width={f1(34 * esc)} height={f1(h - 22 * esc)} rx={f1(14 * esc)} fill={COR.predio} stroke={COR.preto} strokeWidth={3} />
          <path d={`M${f1(-12 * esc)} 0 L${f1(-10 * esc)} ${f1(-26 * esc)} M${f1(12 * esc)} 0 L${f1(10 * esc)} ${f1(-26 * esc)}`} stroke={COR.preto} strokeWidth={f1(10 * esc)} strokeLinecap="round" />
          <circle cx={0} cy={f1(-h - 18 * esc)} r={f1(19 * esc)} fill={COR.predio} stroke={COR.preto} strokeWidth={3} transform={`rotate(${f1(tilt)} 0 ${f1(-h)})`} />
        </g>
      );
    })}
  </g>
);

/** mar: superfície ondulada em `nivel`, preenche até bem abaixo do quadro */
export const Mar: React.FC<{ nivel: number; f: number; amp?: number; x0?: number; x1?: number; op?: number }> = ({ nivel, f, amp = 12, x0 = -300, x1 = 1380, op = 1 }) => {
  let d = `M${x0} 2600 L${x0} ${f1(nivel)}`;
  for (let x = x0; x < x1; x += 60) d += ` Q${x + 30} ${f1(nivel - amp * Math.sin((x + f * 9) / 70) - amp * 0.4)} ${x + 60} ${f1(nivel)}`;
  return (
    <g>
      <path d={d + ` L${x1} 2600 Z`} fill={COR.mar} fillOpacity={op} stroke={COR.preto} strokeWidth={5} />
      <path d={`M${x0} ${f1(nivel + 40)} L${x1} ${f1(nivel + 40)}`} stroke={COR.marEscuro} strokeWidth={10} strokeDasharray="60 40" />
    </g>
  );
};

type Parte = { t: string; cor?: string };
/** texto de apoio na tela: caixa escura, fonte do canal levemente condensada, até 3 linhas, dentro da área segura */
export const Manchete: React.FC<{ linhas: { t: string | Parte[]; cor?: string; tam: number }[]; y: number; k?: number; fonte?: string; cx?: number }> = ({ linhas, y, k = 1, fonte, cx = 505 }) => {
  if (k <= 0) return null;
  const txt = (t: string | Parte[]) => (typeof t === "string" ? t : t.map((p) => p.t).join(""));
  const altF = fonte ? 50 : 0;
  const larg = Math.max(Math.max(...linhas.map((l) => txt(l.t).length * l.tam * 0.66)) * 0.9 + 60, fonte ? fonte.length * 30 * 0.66 + 60 : 0);
  const alt = linhas.reduce((s, l) => s + l.tam * 1.08, 0) + 40;
  const esc = Math.min(1, 860 / larg);
  let yy = -alt / 2 + 20;
  return (
    <g transform={`translate(${cx} ${y}) scale(${f1((0.86 + 0.14 * k) * esc)})`} opacity={f1(Math.min(1, k * 1.6))}>
      <rect x={-larg / 2} y={-alt / 2} width={larg} height={alt + altF} rx={26} fill={COR.preto} opacity={0.84} />
      {linhas.map((l, i) => {
        yy += l.tam * 1.08;
        return (
          <text key={i} x={0} y={f1(yy - l.tam * 0.22)} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={900} fontSize={l.tam} fill={l.cor ?? COR.branco}
            transform="scale(0.9 1)" stroke={COR.preto} strokeWidth={l.tam * 0.12} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-1}>
            {typeof l.t === "string" ? l.t : l.t.map((p, j) => <tspan key={j} fill={p.cor ?? l.cor ?? COR.branco}>{p.t}</tspan>)}
          </text>
        );
      })}
      {fonte && <text x={0} y={f1(alt / 2 + 26)} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={800} fontSize={30} fill={COR.fumaca}>{fonte}</text>}
    </g>
  );
};

// ---------- peças do roteiro novo ----------

/** Terra pequena vista do espaço (mar azul, continentes cinza, nuvens brancas) */
export const Terra: React.FC<{ x: number; y: number; r: number; id: string }> = ({ x, y, r, id }) => (
  <g transform={`translate(${f1(x)} ${f1(y)})`}>
    <defs><clipPath id={id}><circle r={f1(r)} /></clipPath></defs>
    <circle r={f1(r)} fill={COR.mar} />
    <g clipPath={`url(#${id})`}>
      {[[-0.35, -0.3, 0.42, 0.3, 20], [0.4, 0.15, 0.3, 0.42, -15], [-0.1, 0.55, 0.36, 0.2, 5]].map(([a, b, rx, ry, ang], i) => (
        <ellipse key={i} cx={f1(a * r)} cy={f1(b * r)} rx={f1(rx * r)} ry={f1(ry * r)} fill={COR.continente} transform={`rotate(${ang} ${f1(a * r)} ${f1(b * r)})`} />
      ))}
      {[[-0.5, 0.05, 0.4], [0.1, -0.55, 0.5], [0.35, 0.6, 0.35]].map(([a, b, w], i) => <ellipse key={i} cx={f1(a * r)} cy={f1(b * r)} rx={f1(w * r)} ry={f1(w * r * 0.22)} fill={COR.branco} opacity={0.85} />)}
    </g>
    <circle r={f1(r)} fill="none" stroke={COR.preto} strokeWidth={f1(Math.max(4, r * 0.035))} />
  </g>
);

/** mapa-múndi (Natural Earth 1:110m, domínio público) com a água se acumulando sob a Lua: anéis de nível em volta do
 *  ponto embaixo dela (o "morro" de água) e setas da água correndo para lá; `bojo` 0..1 = altura do acúmulo */
export const Mapa: React.FC<{ x: number; y: number; s: number; bojoX: number; bojo: number; f: number; id: string }> = ({ x, y, s, bojoX, bojo, f, id }) => {
  const W = mapa.largura, H = mapa.altura;
  const yEq = (mapa.latTopo / (mapa.latTopo - mapa.latBase)) * H; // linha do equador
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
      <defs><clipPath id={id}><rect x={0} y={0} width={W} height={H} rx={18} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect x={0} y={0} width={W} height={H} fill={COR.marEscuro} />
        {bojo > 0 && [1, 0.72, 0.46, 0.24].map((k, i) => (
          <ellipse key={i} cx={f1(bojoX)} cy={f1(yEq)} rx={f1((150 + 230 * bojo) * k)} ry={f1((95 + 120 * bojo) * k)} fill={i % 2 ? COR.marClaro : COR.mar} opacity={f1(Math.min(1, bojo * 2))} />
        ))}
        <path d={mapa.d} fill={COR.continente} stroke={COR.preto} strokeWidth={2.2} strokeLinejoin="round" />
        {bojo > 0.05 && Array.from({ length: 8 }, (_, i) => {
          // setas da água correndo para o ponto embaixo da Lua (de todos os lados, pelo mar)
          const a = (i / 8) * Math.PI * 2 + 0.3, d = 300 - 60 * (((f / 14 + i * 0.37) % 1));
          const px = bojoX + Math.cos(a) * d * 1.2, py = yEq + Math.sin(a) * d * 0.55;
          const ang = (Math.atan2(yEq - py, bojoX - px) * 180) / Math.PI;
          return (
            <g key={i} transform={`translate(${f1(px)} ${f1(py)}) rotate(${f1(ang)}) scale(0.55)`} opacity={f1(Math.min(1, bojo * 1.5))}>
              <path d="M0 -12 L56 -12 L56 -30 L96 0 L56 30 L56 12 L0 12 Z" fill={COR.espuma} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
            </g>
          );
        })}
      </g>
      <rect x={0} y={0} width={W} height={H} rx={18} fill="none" stroke={COR.preto} strokeWidth={8} />
    </g>
  );
};

/** cubinho isométrico (lado `a`), com as três faces em tons diferentes */
export const Cubo: React.FC<{ x: number; y: number; a: number; cor: string; escura: string; clara: string }> = ({ x, y, a, cor, escura, clara }) => {
  const h = a * 0.5, w = a * 0.866;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      <path d={`M0 ${f1(-a)} L${f1(w)} ${f1(-a + h)} L0 ${f1(-a + 2 * h)} L${f1(-w)} ${f1(-a + h)} Z`} fill={clara} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${f1(-w)} ${f1(-a + h)} L0 ${f1(-a + 2 * h)} L0 ${f1(2 * h)} L${f1(-w)} ${f1(h)} Z`} fill={cor} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${f1(w)} ${f1(-a + h)} L0 ${f1(-a + 2 * h)} L0 ${f1(2 * h)} L${f1(w)} ${f1(h)} Z`} fill={escura} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

/** símbolo "proporcional a" (∝), desenhado: a fonte do canal não tem esse glifo */
export const Proporcional: React.FC<{ x: number; y: number; s: number; cor: string }> = ({ x, y, s, cor }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
    {[COR.preto, cor].map((c, i) => (
      <path key={i} d="M44 -26 C20 -26 6 26 -18 26 C-36 26 -46 12 -46 0 C-46 -12 -36 -26 -18 -26 C6 -26 20 26 44 26" fill="none" stroke={c} strokeWidth={i ? 11 : 21} strokeLinecap="round" />
    ))}
  </g>
);

/** onda (crista de mar) de altura `alt`, com a base em `base` */
export const Onda: React.FC<{ x: number; base: number; larg: number; alt: number; f: number }> = ({ x, base, larg, alt, f }) => {
  if (alt <= 2) return null;
  const t = base - alt, l = larg / 2;
  const d = `M${f1(x - l)} ${base} C${f1(x - l * 0.6)} ${f1(base - alt * 0.15)} ${f1(x - l * 0.45)} ${f1(t)} ${f1(x - l * 0.05)} ${f1(t)} C${f1(x + l * 0.3)} ${f1(t)} ${f1(x + l * 0.45)} ${f1(t + alt * 0.2)} ${f1(x + l * 0.3)} ${f1(t + alt * 0.32)} C${f1(x + l * 0.55)} ${f1(t + alt * 0.3)} ${f1(x + l * 0.7)} ${f1(base - alt * 0.3)} ${f1(x + l)} ${base} Z`;
  return (
    <g>
      <path d={d} fill={COR.mar} stroke={COR.preto} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M${f1(x - l * 0.35)} ${f1(t + alt * 0.08)} C${f1(x - l * 0.1)} ${f1(t - 6 + 4 * Math.sin(f / 4))} ${f1(x + l * 0.2)} ${f1(t + 2)} ${f1(x + l * 0.28)} ${f1(t + alt * 0.18)}`} fill="none" stroke={COR.espuma} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};

/** Terra cortada ao meio (vista de frente): metade esquerda por fora (mar e continentes), metade direita por dentro
 *  (crosta fina, manto, núcleo externo e interno). Estica na direção da Lua (`estica`), as rachaduras da crosta acendem
 *  (`racha` 0..1) e os vulcões da borda entram em erupção (`erupcao` 0..1) */
export const TerraCorte: React.FC<{ x: number; y: number; r: number; estica: number; racha: number; erupcao: number; f: number; id: string }> = ({ x, y, r, estica, racha, erupcao, f, id }) => {
  const sx = 1 + 0.12 * estica, sy = 1 - 0.06 * estica;
  const meia = (k: number) => `M0 ${f1(-r * k)} A${f1(r * k)} ${f1(r * k)} 0 0 1 0 ${f1(r * k)} Z`;
  // rachaduras: no corte (da crosta para dentro do manto) e na superfície de fora
  const fendasDentro = Array.from({ length: 6 }, (_, i) => {
    const a0 = -Math.PI / 2 + 0.25 + i * 0.5;
    let d = "";
    for (let p = 0; p <= 4; p++) {
      const rr = r * (1 - 0.09 * p), a = a0 + (rnd(i * 7 + p) - 0.5) * 0.16;
      d += `${p ? "L" : "M"}${f1(Math.cos(a) * rr)} ${f1(Math.sin(a) * rr)} `;
    }
    return d;
  });
  const fendasFora = Array.from({ length: 5 }, (_, i) => {
    let px = -r * (0.25 + 0.5 * rnd(i + 40)), py = -r * 0.7 + r * 1.4 * rnd(i + 41);
    if (px * px + py * py > r * r * 0.8) py *= 0.6;
    let d = `M${f1(px)} ${f1(py)}`;
    for (let p = 0; p < 4; p++) { px -= r * (0.05 + 0.08 * rnd(i * 5 + p)); py += r * (rnd(i * 9 + p) - 0.5) * 0.25; d += ` L${f1(px)} ${f1(py)}`; }
    return d;
  });
  const linha = (d: string, i: number) => (
    <g key={i} opacity={f1(Math.min(1, racha * 1.6 - i * 0.06))}>
      <path d={d} fill="none" stroke={COR.preto} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={COR.acento} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  const vulcoes = [-2.2, -1.95, -1.7].map((a, i) => {
    const px = Math.cos(a) * r, py = Math.sin(a) * r, ang = (a * 180) / Math.PI + 90;
    const jato = erupcao <= 0 ? 0 : Math.max(0, Math.sin((f / 4 + i * 1.9) % Math.PI)) * erupcao;
    return (
      <g key={i} transform={`translate(${f1(px)} ${f1(py)}) rotate(${f1(ang)})`}>
        {jato > 0.05 && <path d={`M-12 -30 L0 ${f1(-30 - 110 * jato)} L12 -30 Z`} fill={COR.acento} stroke={COR.preto} strokeWidth={5} strokeLinejoin="round" />}
        {jato > 0.05 && [-1, 1].map((l) => <circle key={l} cx={f1(l * 28 * jato)} cy={f1(-50 - 70 * jato)} r={f1(8 + 5 * jato)} fill={COR.acento} stroke={COR.preto} strokeWidth={4} />)}
        <path d="M-36 6 L-10 -32 L10 -32 L36 6 Z" fill={COR.crosta} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-10 -32 L10 -32" stroke={COR.acento} strokeWidth={7} />
      </g>
    );
  });
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`}>
      <defs>
        <clipPath id={`${id}-e`}><rect x={-r - 40} y={-r - 40} width={r + 40} height={2 * r + 80} /></clipPath>
        <clipPath id={`${id}-d`}><circle r={r} /></clipPath>
      </defs>
      {vulcoes}
      {/* metade de fora */}
      <g clipPath={`url(#${id}-e)`}>
        <g clipPath={`url(#${id}-d)`}>
          <circle r={r} fill={COR.mar} />
          {[[-0.55, -0.45, 0.34, 0.24, 25], [-0.3, 0.15, 0.4, 0.3, -10], [-0.7, 0.45, 0.22, 0.3, 10], [-0.15, -0.75, 0.3, 0.14, 0]].map(([a, b, rx, ry, ang], i) => (
            <ellipse key={i} cx={f1(a * r)} cy={f1(b * r)} rx={f1(rx * r)} ry={f1(ry * r)} fill={COR.continente} transform={`rotate(${ang} ${f1(a * r)} ${f1(b * r)})`} />
          ))}
          {racha > 0 && fendasFora.map(linha)}
        </g>
        <circle r={r} fill="none" stroke={COR.preto} strokeWidth={8} />
      </g>
      {/* metade de dentro: crosta fina, manto, núcleo externo, núcleo interno */}
      {[[1, COR.crosta], [0.94, COR.manto], [0.55, COR.nucleoExt], [0.3, COR.nucleoInt]].map(([k, c], i) => (
        <path key={i} d={meia(k as number)} fill={c as string} stroke={COR.preto} strokeWidth={i ? 4 : 8} strokeLinejoin="round" />
      ))}
      {racha > 0 && fendasDentro.map(linha)}
    </g>
  );
};

/** rachaduras na Lua (k 0..1): linhas quebradas saindo de um ponto do lado da Terra */
export const LuaRachada: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      {Array.from({ length: 6 }, (_, i) => {
        const a0 = Math.PI + (i - 2.5) * 0.45;
        let d = `M${f1(Math.cos(a0) * r)} ${f1(Math.sin(a0) * r)}`, px = Math.cos(a0) * r, py = Math.sin(a0) * r;
        const passos = Math.max(1, Math.round(6 * k));
        for (let p = 0; p < passos; p++) {
          const a = a0 + Math.PI + (rnd(i * 11 + p) - 0.5) * 1.1;
          px += Math.cos(a) * r * 0.2; py += Math.sin(a) * r * 0.2;
          d += ` L${f1(px)} ${f1(py)}`;
        }
        return <path key={i} d={d} fill="none" stroke={COR.preto} strokeWidth={f1(Math.max(4, r * 0.07))} strokeLinejoin="round" strokeLinecap="round" />;
      })}
    </g>
  );
};

/** pedaço de rocha (polígono irregular) */
const Pedra: React.FC<{ x: number; y: number; r: number; i: number; rot: number }> = ({ x, y, r, i, rot }) => {
  const pts = Array.from({ length: 6 }, (_, j) => {
    const a = (j / 6) * Math.PI * 2, rr = r * (0.7 + 0.5 * rnd(i * 13 + j));
    return `${f1(Math.cos(a) * rr)},${f1(Math.sin(a) * rr)}`;
  }).join(" ");
  return <polygon points={pts} transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})`} fill={rnd(i + 5) > 0.5 ? COR.lua : COR.luaEscura} stroke={COR.preto} strokeWidth={4} strokeLinejoin="round" />;
};

/** a Lua se desfazendo em escombros que se espalham pela órbita até virar um anel em volta da Terra.
 *  `quebra` 0..1: os pedaços se soltam do disco; `espalha` 0..1: correm pela órbita; `anel` 0..1: a faixa do anel aparece.
 *  `parte`: "tras" (metade de cima da elipse, atrás da Terra) ou "frente" */
export const AnelEscombros: React.FC<{ cx: number; cy: number; rx: number; ry: number; inc: number; luaAng: number; luaR: number; quebra: number; espalha: number; anel: number; f: number; parte: "tras" | "frente" }> = ({ cx, cy, rx, ry, inc, luaAng, luaR, quebra, espalha, anel, f, parte }) => {
  const N = 64;
  const pos = (a: number): [number, number] => {
    const px = Math.cos(a) * rx, py = Math.sin(a) * ry, c = Math.cos((inc * Math.PI) / 180), s = Math.sin((inc * Math.PI) / 180);
    return [cx + px * c - py * s, cy + px * s + py * c];
  };
  const frente = (a: number) => Math.sin(a) > 0; // metade de baixo da elipse fica na frente da Terra
  const faixa = (de: number, ate: number) => {
    let d = "";
    for (let j = 0; j <= 40; j++) { const [px, py] = pos(de + ((ate - de) * j) / 40); d += `${j ? "L" : "M"}${f1(px)} ${f1(py)} `; }
    return d;
  };
  const meio = parte === "tras" ? faixa(Math.PI, 2 * Math.PI) : faixa(0, Math.PI);
  return (
    <g>
      {anel > 0 && (
        <g opacity={f1(anel)}>
          <path d={meio} fill="none" stroke={COR.preto} strokeWidth={46} strokeLinecap="round" />
          <path d={meio} fill="none" stroke={COR.luaEscura} strokeWidth={36} strokeLinecap="round" />
          <path d={meio} fill="none" stroke={COR.luaClara} strokeWidth={14} strokeLinecap="round" />
        </g>
      )}
      {Array.from({ length: N }, (_, i) => {
        // cada pedaço sai da Lua e corre pela órbita até o seu lugar no anel (os de longe demoram mais)
        const alvo = luaAng + ((i / N) * 2 - 1) * Math.PI * (0.15 + 0.85 * espalha) * (0.6 + 0.4 * rnd(i + 3));
        const [ox, oy] = pos(luaAng);
        const solto = Math.min(1, quebra * 1.3);
        const disp = luaR * 0.85 * solto * Math.sqrt(rnd(i + 21));
        const ang0 = rnd(i + 8) * Math.PI * 2;
        const [ax, ay] = pos(alvo);
        const k = espalha;
        const px = (1 - k) * (ox + Math.cos(ang0) * disp) + k * ax, py = (1 - k) * (oy + Math.sin(ang0) * disp) + k * ay;
        if ((parte === "frente") !== frente(k > 0.5 ? alvo : luaAng + (Math.sin(ang0) > 0 ? 0.01 : -0.01))) return null;
        return <Pedra key={i} x={px} y={py} r={(12 + 12 * rnd(i + 2)) * (1 - 0.35 * anel)} i={i} rot={(f * (2 + 4 * rnd(i))) % 360} />;
      })}
    </g>
  );
};

/** o anel visto do chão: um arco largo atravessando o céu, com faixas claras e escuras */
export const AnelCeu: React.FC<{ y: number; k?: number }> = ({ y, k = 1 }) => {
  if (k <= 0) return null;
  const R = 2300, cx = 540, cy = y + R;
  const arco = (dr: number) => `M${cx - 1300} ${f1(cy - Math.sqrt((R + dr) ** 2 - 1300 ** 2))} A${R + dr} ${R + dr} 0 0 1 ${cx + 1300} ${f1(cy - Math.sqrt((R + dr) ** 2 - 1300 ** 2))}`;
  return (
    <g opacity={f1(k)}>
      <path d={arco(0)} fill="none" stroke={COR.preto} strokeWidth={118} />
      <path d={arco(0)} fill="none" stroke={COR.luaEscura} strokeWidth={104} />
      <path d={arco(-26)} fill="none" stroke={COR.luaClara} strokeWidth={30} />
      <path d={arco(22)} fill="none" stroke={COR.lua} strokeWidth={22} />
      <path d={arco(40)} fill="none" stroke={COR.ceu} strokeWidth={6} />
    </g>
  );
};

/** bolhas subindo (debaixo d'água) */
export const Bolhas: React.FC<{ x: number; y: number; f: number; n?: number }> = ({ x, y, f, n = 10 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const ciclo = 70 + 30 * rnd(i + 4), k = ((f + rnd(i) * ciclo) % ciclo) / ciclo;
      const px = x + (rnd(i + 9) - 0.5) * 80 + 18 * Math.sin(f / 6 + i), py = y - k * 520;
      return <circle key={i} cx={f1(px)} cy={f1(py)} r={f1(6 + 12 * rnd(i + 2))} fill="none" stroke={COR.espuma} strokeWidth={5} opacity={f1(1 - k)} />;
    })}
  </g>
);

/** régua horizontal entre dois pontos (marcas a cada `passo`), com o rótulo em cima */
export const ReguaH: React.FC<{ x0: number; x1: number; y: number; passo?: number }> = ({ x0, x1, y, passo = 40 }) => {
  if (x1 - x0 < 4) return null;
  return (
    <g>
      <rect x={f1(x0)} y={y - 24} width={f1(x1 - x0)} height={48} rx={6} fill={COR.acento} stroke={COR.preto} strokeWidth={6} />
      {Array.from({ length: Math.floor((x1 - x0) / passo) + 1 }, (_, i) => (
        <path key={i} d={`M${f1(x0 + i * passo)} ${y - 24} L${f1(x0 + i * passo)} ${y - (i % 2 ? 6 : 0)}`} stroke={COR.preto} strokeWidth={5} />
      ))}
    </g>
  );
};
