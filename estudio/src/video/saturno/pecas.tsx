// Peças de cenário do Short de Saturno, em SVG chapado (sem glow, sem gradiente de template): céu com anéis, topo das
// nuvens, faixas da atmosfera que sobem na queda, vento, Saturno pequeno, Terra, banheira, corte do planeta com o
// núcleo, paredes de gás da pressão, setas e a manchete (texto na tela em caixa escura).
import React from "react";
import { COR, FONTE_TITULO } from "./tema";

export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const f1 = (n: number) => n.toFixed(1);
const mix = (a: string, b: string, k: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0")).join("");
};

/** fundo do espaço com estrelas fixas */
export const Espaco: React.FC<{ cor?: string }> = ({ cor = COR.noite }) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill={cor} />
    {Array.from({ length: 110 }, (_, i) => (
      <circle key={i} cx={f1(-200 + rnd(i) * 1480)} cy={f1(-200 + rnd(i + 500) * 2320)} r={f1(1.4 + rnd(i + 900) * 2.4)} fill={COR.branco} opacity={f1(0.35 + rnd(i + 77) * 0.5)} />
    ))}
  </g>
);

/** anéis vistos do topo das nuvens: um arco alto no céu, com curvatura bem visível (escala ao fundo; nunca passa
 *  atrás do rosto, para não parecer uma barra) */
export const Aneis: React.FC<{ cx: number; cy: number; rx: number; ry: number; rot: number }> = ({ cx, cy, rx, ry, rot }) => {
  const faixas: [number, number, string][] = [[0, 30, COR.creme], [26, 8, COR.ocreEscuro], [40, 24, COR.bege], [66, 10, COR.dourado]];
  return (
    <g transform={`rotate(${rot} ${cx} ${cy})`}>
      {faixas.map(([d, w, c], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx + d} ry={ry + d * 0.95} fill="none" stroke={c} strokeWidth={w} />)}
    </g>
  );
};

/** uma faixa de nuvem só (bordas de cima e de baixo onduladas), para passar na frente do personagem */
export const NuvemPassa: React.FC<{ y: number; alt: number; cor: string; borda: string }> = ({ y, alt, cor, borda }) => {
  let d = `M-300 ${f1(y)}`;
  for (let x = -300, i = 0; x < 1380; x += 160, i++) d += ` Q${x + 80} ${f1(y - 70 - 30 * rnd(i))} ${x + 160} ${f1(y)}`;
  d += ` L1380 ${f1(y + alt)}`;
  for (let x = 1380, i = 0; x > -300; x -= 180, i++) d += ` Q${x - 90} ${f1(y + alt + 60 + 30 * rnd(i + 9))} ${x - 180} ${f1(y + alt)}`;
  return <path d={d + " Z"} fill={cor} stroke={borda} strokeWidth={6} strokeLinejoin="round" />;
};

/** borda de cima ondulada e "fofa" de uma camada de nuvem, preenchida até bem abaixo do quadro */
const bordaNuvem = (y: number, amp: number, passo: number, fase: number, x0 = -300, x1 = 1380, fundo = 2600) => {
  let d = `M${x0} ${fundo} L${x0} ${f1(y)}`;
  for (let x = x0, i = 0; x < x1; x += passo, i++) {
    const r = passo * (0.55 + 0.25 * rnd(i + fase));
    const yy = y + amp * Math.sin((x + fase * 37) / 160) - amp * 0.6 * rnd(i * 3 + fase);
    d += ` Q${f1(x + passo / 2)} ${f1(yy - r * 0.9)} ${f1(x + passo)} ${f1(yy)}`;
  }
  return d + ` L${x1} ${fundo} Z`;
};
/** topo das nuvens de Saturno: 3 camadas (a de trás mais clara), cada uma com a sua velocidade (parallax) */
export const TopoNuvens: React.FC<{ y: number; sobe: number; escura?: number; so?: number[] }> = ({ y, sobe, escura = 0, so }) => {
  const camadas: [number, number, string, number][] = [
    [0, 0.45, COR.creme, 1],
    [150, 0.75, COR.bege, 2],
    [320, 1, COR.dourado, 3],
    [520, 1.25, COR.ocre, 4],
  ];
  return (
    <g>
      {camadas.map(([dy, vel, cor, fase], i) => (so && !so.includes(i) ? null : (
        <path key={i} d={bordaNuvem(y + dy - sobe * vel, 26 + 8 * i, 150 + 20 * i, fase)} fill={mix(cor, COR.marrom, escura)} stroke={mix(COR.ocreEscuro, COR.fundo, escura)} strokeWidth={6} strokeLinejoin="round" />
      )))}
    </g>
  );
};

/** faixas da atmosfera vistas de dentro, subindo enquanto se cai; `fundo` 0..1 escurece (camadas mais fundas) */
export const Faixas: React.FC<{ sobe: number; fundo: number; desvia?: number }> = ({ sobe, fundo, desvia = 0 }) => {
  const cores = [COR.creme, COR.bege, COR.dourado, COR.ocre, COR.bege, COR.ocreEscuro, COR.dourado, COR.ocre];
  const H = 330, total = H * cores.length;
  const base = ((sobe % total) + total) % total;
  return (
    <g>
      {Array.from({ length: cores.length + 7 }, (_, i) => {
        const y = i * H - base - H;
        const c = mix(cores[i % cores.length], i % 2 ? COR.fundo : COR.marrom, fundo);
        return <path key={i} d={bordaNuvem(y, 20, 180 + (i % 3) * 30, i % cores.length, -300 + desvia * ((i % 3) - 1), 1380 + desvia, y + H + 90)} fill={c} stroke={mix(COR.ocreEscuro, COR.preto, fundo)} strokeWidth={5} />;
      })}
    </g>
  );
};

/** riscos de velocidade (queda) ou de vento: retos, com função (mostram o movimento) */
export const Riscos: React.FC<{ f: number; vertical: boolean; n?: number; vel?: number; cor?: string; op?: number; vao?: [number, number] }> = ({ f, vertical, n = 22, vel = 40, cor = COR.creme, op = 0.75, vao }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const comp = 120 + 220 * rnd(i + 40), faixa = 2600;
      const p = (((rnd(i + 3) * faixa + f * vel * (0.7 + 0.6 * rnd(i + 9))) % faixa) + faixa) % faixa - 400;
      let q = -100 + rnd(i + 21) * (vertical ? 1280 : 2120);
      // `vao`: faixa de x (riscos verticais) que fica livre, para nenhum risco nascer em cima da cabeça
      if (vao && q > vao[0] && q < vao[1]) q = q - vao[0] < vao[1] - q ? vao[0] - 30 * rnd(i + 5) : vao[1] + 30 * rnd(i + 5);
      const [x1, y1, x2, y2] = vertical ? [q, 2100 - p, q, 2100 - p + comp] : [p - 400, q, p - 400 + comp, q];
      return <path key={i} d={`M${f1(x1)} ${f1(y1)} L${f1(x2)} ${f1(y2)}`} stroke={cor} strokeWidth={6 + 6 * rnd(i + 2)} strokeLinecap="round" opacity={op} />;
    })}
  </g>
);

/** Saturno pequeno, chapado, com anéis (metade de trás atrás do disco) */
export const Saturno: React.FC<{ x: number; y: number; r: number; inc?: number; id: string }> = ({ x, y, r, inc = -14, id }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${inc})`}>
    <path d={`M${-r * 2.1} 0 A${r * 2.1} ${r * 0.55} 0 0 1 ${r * 2.1} 0`} fill="none" stroke={COR.bege} strokeWidth={r * 0.32} />
    <path d={`M${-r * 2.1} 0 A${r * 2.1} ${r * 0.55} 0 0 1 ${r * 2.1} 0`} fill="none" stroke={COR.ocreEscuro} strokeWidth={r * 0.05} />
    <defs><clipPath id={id}><circle r={r} /></clipPath></defs>
    <circle r={r} fill={COR.dourado} />
    <g clipPath={`url(#${id})`}>
      {[[-0.62, 0.16, COR.creme], [-0.3, 0.12, COR.bege], [0.05, 0.18, COR.ocre], [0.42, 0.12, COR.bege], [0.7, 0.2, COR.ocreEscuro]].map(([k, h, c], i) => (
        <rect key={i} x={-r} y={f1((k as number) * r)} width={2 * r} height={f1((h as number) * r)} fill={c as string} />
      ))}
    </g>
    <circle r={r} fill="none" stroke={COR.preto} strokeWidth={Math.max(3, r * 0.05)} />
    <path d={`M${-r * 2.1} 0 A${r * 2.1} ${r * 0.55} 0 0 0 ${r * 2.1} 0`} fill="none" stroke={COR.creme} strokeWidth={r * 0.32} />
    <path d={`M${-r * 2.1} 0 A${r * 2.1} ${r * 0.55} 0 0 0 ${r * 2.1} 0`} fill="none" stroke={COR.ocreEscuro} strokeWidth={r * 0.05} />
  </g>
);

/** Terra pequena (azul com nuvens brancas) */
export const Terra: React.FC<{ x: number; y: number; r: number; id: string }> = ({ x, y, r, id }) => (
  <g transform={`translate(${f1(x)} ${f1(y)})`}>
    <defs><clipPath id={id}><circle r={r} /></clipPath></defs>
    <circle r={r} fill={COR.azul} />
    <g clipPath={`url(#${id})`}>
      {[[-0.4, -0.35, 0.5], [0.3, 0.1, 0.6], [-0.2, 0.55, 0.45]].map(([a, b, w], i) => <ellipse key={i} cx={a * r} cy={b * r} rx={w * r} ry={w * r * 0.32} fill={COR.branco} opacity={0.85} />)}
    </g>
    <circle r={r} fill="none" stroke={COR.preto} strokeWidth={Math.max(3, r * 0.05)} />
  </g>
);

/** seta grossa para baixo (gravidade) */
export const Seta: React.FC<{ x: number; y: number; comp: number; cor: string }> = ({ x, y, comp, cor }) => (
  comp <= 4 ? null : (
    <path d={`M${x - 26} ${y} L${x + 26} ${y} L${x + 26} ${f1(y + comp - 70)} L${x + 62} ${f1(y + comp - 70)} L${x} ${f1(y + comp)} L${x - 62} ${f1(y + comp - 70)} L${x - 26} ${f1(y + comp - 70)} Z`} fill={cor} stroke={COR.preto} strokeWidth={8} strokeLinejoin="round" />
  )
);

/** banheira de pés (metáfora da NASA: Saturno flutuaria numa banheira); `agua` é a altura da onda */
export const Banheira: React.FC<{ x: number; y: number; s: number; onda: number; parte: "tras" | "frente" }> = ({ x, y, s, onda, parte }) => {
  const ondas = Array.from({ length: 7 }, (_, i) => `M${-300 + i * 100} ${f1(-74 + 6 * onda * (i % 2 ? 1 : -1))} q25 -10 50 0`).join(" ");
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
      {parte === "tras" ? (
        <>
          {/* borda de trás da banheira e a superfície da água, vistas um pouco de cima */}
          <ellipse cx={0} cy={-72} rx={470} ry={74} fill={COR.branco} stroke={COR.preto} strokeWidth={12} />
          <ellipse cx={0} cy={-70} rx={432} ry={56} fill={COR.azul} stroke={COR.preto} strokeWidth={6} />
          <path d={ondas} fill="none" stroke={COR.azulClaro} strokeWidth={8} strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* corpo branco na frente: esconde a parte de Saturno que está dentro d'água */}
          <path d="M-470 -72 A470 74 0 0 0 470 -72 C470 120 380 250 0 250 C-380 250 -470 120 -470 -72 Z" fill={COR.branco} stroke={COR.preto} strokeWidth={12} strokeLinejoin="round" />
          <path d="M-470 -72 A470 74 0 0 0 470 -72" fill="none" stroke={COR.preto} strokeWidth={12} />
          <path d="M-330 60 C-200 150 200 150 330 60" fill="none" stroke={COR.azulClaro} strokeWidth={10} strokeLinecap="round" opacity={0.5} />
          {[-330, 330].map((px) => <path key={px} d={`M${px - 30} 214 L${px + 30} 214 L${px + 44} 300 L${px - 44} 300 Z`} fill={COR.branco} stroke={COR.preto} strokeWidth={10} strokeLinejoin="round" />)}
        </>
      )}
    </g>
  );
};

/** respingo chapado (gotas em arco), 0..1 */
export const Respingo: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  k <= 0 || k >= 1 ? null : (
    <g opacity={f1(1 - k)}>
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.15 + 0.7 * (i / 8)), d = 80 + 260 * k;
        const px = x - Math.cos(a) * d * (1.2 + 0.4 * rnd(i)), py = y - Math.sin(a) * d * 1.1 + 260 * k * k;
        return <ellipse key={i} cx={f1(px)} cy={f1(py)} rx={14 + 8 * rnd(i + 3)} ry={22 + 10 * rnd(i + 5)} fill={COR.azulClaro} stroke={COR.preto} strokeWidth={4} transform={`rotate(${f1(-90 + (a * 180) / Math.PI)} ${f1(px)} ${f1(py)})`} />;
      })}
    </g>
  )
);

/** corte de Saturno: camadas de gás cada vez mais densas e o núcleo pequeno no centro */
export const Corte: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${f1(x)} ${f1(y)})`}>
    {[[1, COR.dourado], [0.86, COR.ocre], [0.66, COR.ocreEscuro], [0.46, COR.marrom], [0.3, COR.fundo]].map(([k, c], i) => (
      <circle key={i} r={f1(r * (k as number))} fill={c as string} stroke={COR.preto} strokeWidth={6} />
    ))}
    <circle r={f1(r * 0.13)} fill="#4A4552" stroke={COR.creme} strokeWidth={8} />
  </g>
);

/** paredes de gás denso fechando dos lados (pressão), k 0..1 */
export const ParedesGas: React.FC<{ k: number; cor: string }> = ({ k, cor }) => (
  <g>
    {[-1, 1].map((l) => {
      // k = 0: fora do quadro; k = 1: cada parede avança ~260 px (o centro, onde está o personagem, fica livre)
      const borda = l < 0 ? -260 + 520 * k : 1340 - 520 * k;
      let d = `M${l < 0 ? -500 : 1580} -200 L${f1(borda)} -200`;
      for (let i = 0; i < 12; i++) {
        const yy = -200 + (i + 1) * 200, bx = borda + l * (-40 + 50 * Math.sin(i * 1.7));
        d += ` Q${f1(bx + l * -80)} ${f1(yy - 100)} ${f1(bx)} ${f1(yy)}`;
      }
      d += ` L${l < 0 ? -500 : 1580} 2300 Z`;
      return <path key={l} d={d} fill={cor} stroke={COR.preto} strokeWidth={8} strokeLinejoin="round" />;
    })}
  </g>
);

/** setas da pressão apontando para dentro (de todos os lados) */
export const SetasPressao: React.FC<{ x: number; y: number; raio: number; k: number }> = ({ x, y, raio, k }) => (
  k <= 0 ? null : (
    <g opacity={f1(Math.min(1, k * 2))}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8, d = raio * (1.35 - 0.35 * k);
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, ang = (a * 180) / Math.PI + 180;
        return (
          <g key={i} transform={`translate(${f1(px)} ${f1(py)}) rotate(${f1(ang)})`}>
            <path d="M0 -14 L70 -14 L70 -36 L120 0 L70 36 L70 14 L0 14 Z" fill={COR.creme} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  )
);

/** baforadas de gás (vaporizar): nuvenzinhas chapadas que crescem e somem, na cor do gás */
export const Baforadas: React.FC<{ x: number; y: number; k: number; cor: string }> = ({ x, y, k, cor }) => (
  k <= 0 || k >= 1 ? null : (
    <g opacity={f1(1 - k * k)}>
      {Array.from({ length: 14 }, (_, i) => {
        const a = rnd(i + 31) * Math.PI * 2, d = (40 + 240 * rnd(i + 7)) * k;
        const r = (30 + 40 * rnd(i + 13)) * (0.6 + k);
        return <circle key={i} cx={f1(x + Math.cos(a) * d)} cy={f1(y + Math.sin(a) * d * 1.4 - 120 * k)} r={f1(r)} fill={cor} stroke={COR.preto} strokeWidth={5} />;
      })}
    </g>
  )
);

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
