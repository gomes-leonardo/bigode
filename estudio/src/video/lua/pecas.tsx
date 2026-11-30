// Peças de cenário do Short da Lua v2, em SVG chapado (sem glow, sem gradiente de template): céu com estrelas, a Lua com
// mares e crateras (e estufando), a Terra, os telhados da cidade, a praia com a marca da maré, a rua com carros, o
// relógio, o asfalto rachando, o poste, a fenda com luz laranja, o mar, a Lua rachando e virando anel, o anel no céu,
// régua e a manchete.
import React from "react";
import { COR, FONTE_TITULO } from "./tema";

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

/** rachaduras na Lua (k 0..1): linhas quebradas saindo de um ponto do lado da Terra */
export const LuaRachada: React.FC<{ x: number; y: number; r: number; k: number; lado?: number }> = ({ x, y, r, k, lado = Math.PI }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      {Array.from({ length: 6 }, (_, i) => {
        const a0 = lado + (i - 2.5) * 0.45;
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
export const AnelEscombros: React.FC<{ cx: number; cy: number; rx: number; ry: number; inc: number; luaAng: number; luaR: number; quebra: number; espalha: number; anel: number; f: number; parte: "tras" | "frente"; n?: number; tam?: number }> = ({ cx, cy, rx, ry, inc, luaAng, luaR, quebra, espalha, anel, f, parte, n = 64, tam = 1 }) => {
  const N = n;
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
        return <Pedra key={i} x={px} y={py} r={(12 + 12 * rnd(i + 2)) * tam * (1 - 0.35 * anel)} i={i} rot={(f * (2 + 4 * rnd(i))) % 360} />;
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

/** telhados da cidade à noite: casas de alturas diferentes, telhado de duas águas ou chaminé, janelas acesas */
export const Telhados: React.FC<{ topo?: number; semente?: number }> = ({ topo = 1130, semente = 0 }) => {
  const casas: React.ReactNode[] = [];
  for (let x = -80, i = 0; x < 1160; i++) {
    const w = 170 + 120 * rnd(i + 3 + semente), muro = topo + 170 * rnd(i + 11 + semente);
    const duasAguas = rnd(i + 19 + semente) > 0.35, cume = 80 + 70 * rnd(i + 29 + semente);
    const cor = rnd(i + 7 + semente) > 0.5 ? COR.casa : COR.casaClara;
    const jan: React.ReactNode[] = [];
    for (let jy = muro + 40, k = 0; jy < 1900; jy += 110) {
      for (let jx = x + 30; jx < x + w - 50; jx += 70, k++) {
        jan.push(<rect key={k} x={f1(jx)} y={f1(jy)} width={34} height={46} rx={4} fill={rnd(i * 31 + k + semente) > 0.45 ? COR.janela : COR.telhado} stroke={COR.preto} strokeWidth={3} />);
      }
    }
    casas.push(
      <g key={i}>
        {!duasAguas && <rect x={f1(x + w * 0.62)} y={f1(muro - 70)} width={36} height={90} fill={COR.telhado} stroke={COR.preto} strokeWidth={4} />}
        <rect x={f1(x)} y={f1(muro)} width={f1(w)} height={f1(1960 - muro)} fill={cor} stroke={COR.preto} strokeWidth={5} />
        {duasAguas
          ? <path d={`M${f1(x - 14)} ${f1(muro + 4)} L${f1(x + w / 2)} ${f1(muro - cume)} L${f1(x + w + 14)} ${f1(muro + 4)} Z`} fill={COR.telhado} stroke={COR.preto} strokeWidth={5} strokeLinejoin="round" />
          : <rect x={f1(x - 8)} y={f1(muro - 14)} width={f1(w + 16)} height={20} fill={COR.telhado} stroke={COR.preto} strokeWidth={4} />}
        {jan}
      </g>,
    );
    x += w + 4;
  }
  return <g>{casas}</g>;
};

/** praia vista de lado: areia subindo para a direita, a marca da maré de hoje (faixa molhada tracejada) */
export const Praia: React.FC<{ marca: number }> = ({ marca }) => {
  const yAreia = (x: number) => 1260 - 0.42 * (x + 300); // a areia sobe para a direita
  const xMarca = (1260 - marca) / 0.42 - 300;
  return (
    <g>
      <path d={`M-300 ${yAreia(-300)} L1380 ${f1(yAreia(1380))} L1380 2400 L-300 2400 Z`} fill={COR.areia} stroke={COR.preto} strokeWidth={6} />
      <path d={`M-300 ${yAreia(-300)} L${f1(xMarca)} ${marca} L${f1(xMarca)} 2400 L-300 2400 Z`} fill={COR.areiaMolhada} />
      {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={f1(xMarca - 20 + 30 * rnd(i))} cy={f1(marca + 20 + 160 * i)} rx={26} ry={8} fill={COR.areia} opacity={0.5} />)}
      <path d={`M${f1(xMarca - 380)} ${marca} L${f1(xMarca + 220)} ${marca}`} stroke={COR.branco} strokeWidth={8} strokeDasharray="26 18" />
    </g>
  );
};

/** rua de bairro de praia vista de frente: casas, calçada, asfalto e carros estacionados */
export const Rua: React.FC<{ semente?: number }> = ({ semente = 5 }) => (
  <g>
    <Telhados topo={760} semente={semente} />
    <rect x={-300} y={1430} width={1680} height={40} fill={COR.calcada} stroke={COR.preto} strokeWidth={5} />
    <rect x={-300} y={1470} width={1680} height={600} fill={COR.asfalto} stroke={COR.preto} strokeWidth={5} />
    {[-40, 360, 760].map((x, i) => <Carro key={i} x={x} y={1560} cor={[COR.calcada, COR.casaClara, COR.areia][i]} />)}
  </g>
);
/** carro visto de lado, chapado; (x, y) = canto de baixo à esquerda */
export const Carro: React.FC<{ x: number; y: number; cor: string }> = ({ x, y, cor }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M10 -40 L30 -100 Q40 -128 80 -130 L200 -130 Q240 -128 256 -96 L280 -60 L300 -56 Q316 -52 316 -36 L316 -14 L10 -14 Z" fill={cor} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
    <path d="M60 -100 Q66 -116 88 -116 L150 -116 L150 -66 L48 -66 Z M164 -116 L214 -116 Q234 -114 244 -92 L256 -66 L164 -66 Z" fill={COR.ceu} stroke={COR.preto} strokeWidth={4} />
    {[74, 254].map((cx) => <circle key={cx} cx={cx} cy={-12} r={30} fill={COR.preto} stroke={COR.calcada} strokeWidth={8} />)}
  </g>
);

/** relógio: o ponteiro dá voltas (`h` em horas); `marcas` = horas das marés altas já passadas */
export const Relogio: React.FC<{ x: number; y: number; r: number; h: number; marcas: number[] }> = ({ x, y, r, h, marcas }) => {
  const ang = (hh: number) => ((hh % 12) / 12) * 360;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      <circle r={r} fill={COR.branco} stroke={COR.preto} strokeWidth={10} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0 ${f1(-r * 0.86)} L0 ${f1(-r * 0.72)}`} stroke={COR.preto} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      {marcas.map((m, i) => <circle key={i} cx={0} cy={f1(-r * 0.58)} r={f1(r * 0.13)} fill={COR.mar} stroke={COR.preto} strokeWidth={4} transform={`rotate(${f1(ang(m))})`} />)}
      <path d={`M0 0 L0 ${f1(-r * 0.62)}`} stroke={COR.preto} strokeWidth={10} strokeLinecap="round" transform={`rotate(${f1(ang(h))})`} />
      <circle r={f1(r * 0.08)} fill={COR.preto} />
    </g>
  );
};

/** asfalto rachando (k 0..1): fenda em zigue-zague atravessando a rua, abrindo */
export const Racha: React.FC<{ y: number; k: number; abre?: number }> = ({ y, k, abre = 0 }) => {
  if (k <= 0) return null;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 12; i++) pts.push([-100 + i * 110, y + (i % 2 ? -36 : 30) + 30 * (rnd(i + 3) - 0.5)]);
  const m = Math.max(1, Math.round(k * 12));
  const cima = pts.slice(0, m + 1).map(([px, py], i) => `${i ? "L" : "M"}${f1(px)} ${f1(py - abre)}`).join(" ");
  const baixo = pts.slice(0, m + 1).reverse().map(([px, py]) => `L${f1(px)} ${f1(py + abre)}`).join(" ");
  return (
    <g>
      <path d={`${cima} ${baixo} Z`} fill={COR.preto} stroke={COR.preto} strokeWidth={10} strokeLinejoin="round" />
      <path d={cima} fill="none" stroke={COR.calcada} strokeWidth={4} />
    </g>
  );
};

/** poste de luz (base em (x, y)), girando em volta da base quando tomba */
export const Poste: React.FC<{ x: number; y: number; ang: number }> = ({ x, y, ang }) => (
  <g transform={`translate(${x} ${y}) rotate(${f1(ang)})`}>
    <rect x={-14} y={-620} width={28} height={620} fill={COR.calcada} stroke={COR.preto} strokeWidth={6} />
    <path d="M0 -600 Q0 -660 -90 -660 L-150 -660" fill="none" stroke={COR.calcada} strokeWidth={22} strokeLinecap="round" />
    <path d="M0 -600 Q0 -660 -90 -660 L-150 -660" fill="none" stroke={COR.preto} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
    <path d="M-185 -664 L-115 -664 L-128 -636 L-172 -636 Z" fill={COR.sol} stroke={COR.preto} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

/** fenda no chão com luz laranja saindo (raios chapados, sem glow) e lava borbulhando */
export const Fenda: React.FC<{ y: number; k: number; f: number }> = ({ y, k, f }) => {
  const larg = 40 + 120 * k;
  let cima = "", baixo = "";
  for (let i = 0; i <= 12; i++) {
    const px = -100 + i * 110, py = y + 26 * Math.sin(i * 1.7) + 20 * (rnd(i + 8) - 0.5);
    cima += `${i ? "L" : "M"}${f1(px)} ${f1(py - larg / 2)} `;
    baixo = `L${f1(px)} ${f1(py + larg / 2)} ` + baixo;
  }
  return (
    <g>
      {k > 0.1 && Array.from({ length: 7 }, (_, i) => {
        const px = 40 + i * 160 + 30 * Math.sin(f / 9 + i), alt = (300 + 260 * rnd(i + 4)) * k;
        return <path key={i} d={`M${f1(px - 40)} ${y} L${f1(px - 90)} ${f1(y - alt)} L${f1(px + 90)} ${f1(y - alt)} L${f1(px + 40)} ${y} Z`} fill={COR.laranjaClaro} opacity={0.35} />;
      })}
      <path d={`${cima} ${baixo} Z`} fill={COR.laranja} stroke={COR.preto} strokeWidth={10} strokeLinejoin="round" />
      {Array.from({ length: 6 }, (_, i) => {
        const fase = ((f / 12 + rnd(i + 2)) % 1);
        return <circle key={i} cx={f1(80 + i * 180)} cy={f1(y - 20 - 120 * fase * k)} r={f1((10 + 10 * rnd(i)) * (1 - fase))} fill={COR.laranjaClaro} stroke={COR.preto} strokeWidth={4} />;
      })}
    </g>
  );
};
