// Peças de cenário do Saturno v2, em SVG chapado (sem glow, sem gradiente de template): céu com anéis, topo das nuvens
// creme, faixas da atmosfera que sobem na queda, vento, Saturno, corte do planeta só com camadas (sem nenhuma linha
// sólida), balança, furacão, setas, trajetória, trampolim, banheira, respingo, pressão, brilho e a manchete.
import React from "react";
import { COR, FONTE_TITULO } from "./tema";

export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const f1 = (n: number) => n.toFixed(1);
export const mix = (a: string, b: string, k: number) => {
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

/** anéis vistos do topo das nuvens: um arco alto no céu, com a curvatura bem visível */
export const Aneis: React.FC<{ cx: number; cy: number; rx: number; ry: number; rot: number }> = ({ cx, cy, rx, ry, rot }) => {
  const faixas: [number, number, string][] = [[0, 30, COR.creme], [26, 8, COR.taupeEscuro], [40, 24, COR.bege], [66, 10, COR.areia]];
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
/** topo das nuvens de Saturno: 4 camadas (a de trás mais clara), cada uma com a sua velocidade (parallax) */
export const TopoNuvens: React.FC<{ y: number; sobe: number; escura?: number; so?: number[] }> = ({ y, sobe, escura = 0, so }) => {
  const camadas: [number, number, string, number][] = [
    [0, 0.45, COR.creme, 1],
    [150, 0.75, COR.bege, 2],
    [320, 1, COR.areia, 3],
    [520, 1.25, COR.taupe, 4],
  ];
  return (
    <g>
      {camadas.map(([dy, vel, cor, fase], i) => (so && !so.includes(i) ? null : (
        <path key={i} d={bordaNuvem(y + dy - sobe * vel, 26 + 8 * i, 150 + 20 * i, fase)} fill={mix(cor, COR.marrom, escura)} stroke={mix(COR.taupeEscuro, COR.fundo, escura)} strokeWidth={6} strokeLinejoin="round" />
      )))}
    </g>
  );
};

/** faixas da atmosfera vistas de dentro, subindo enquanto se cai; `fundo` 0..1 escurece (camadas mais fundas) */
export const Faixas: React.FC<{ sobe: number; fundo: number; desvia?: number }> = ({ sobe, fundo, desvia = 0 }) => {
  const cores = [COR.creme, COR.bege, COR.areia, COR.taupe, COR.bege, COR.taupeEscuro, COR.areia, COR.taupe];
  const H = 330, total = H * cores.length;
  const base = ((sobe % total) + total) % total;
  return (
    <g>
      {Array.from({ length: cores.length + 7 }, (_, i) => {
        const y = i * H - base - H;
        const c = mix(cores[i % cores.length], i % 2 ? COR.fundo : COR.marrom, fundo);
        return <path key={i} d={bordaNuvem(y, 20, 180 + (i % 3) * 30, i % cores.length, -300 + desvia * ((i % 3) - 1), 1380 + desvia, y + H + 90)} fill={c} stroke={mix(COR.taupeEscuro, COR.preto, fundo)} strokeWidth={5} />;
      })}
    </g>
  );
};

/** riscos de velocidade (queda) ou de vento: retos, com função (mostram o movimento) */
export const Riscos: React.FC<{ f: number; vertical: boolean; n?: number; vel?: number; cor?: string; op?: number; vao?: [number, number]; y0?: number; y1?: number }> = ({ f, vertical, n = 22, vel = 40, cor = COR.creme, op = 0.75, vao, y0 = -100, y1 = 2020 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const comp = 120 + 220 * rnd(i + 40), faixa = 2600;
      const p = (((rnd(i + 3) * faixa + f * vel * (0.7 + 0.6 * rnd(i + 9))) % faixa) + faixa) % faixa - 400;
      let q = vertical ? -100 + rnd(i + 21) * 1280 : y0 + rnd(i + 21) * (y1 - y0);
      // `vao`: faixa de x (riscos verticais) que fica livre, para nenhum risco nascer em cima da cabeça
      if (vao && q > vao[0] && q < vao[1]) q = q - vao[0] < vao[1] - q ? vao[0] - 30 * rnd(i + 5) : vao[1] + 30 * rnd(i + 5);
      const [x1, y1_, x2, y2] = vertical ? [q, 2100 - p, q, 2100 - p + comp] : [p - 400, q, p - 400 + comp, q];
      return <path key={i} d={`M${f1(x1)} ${f1(y1_)} L${f1(x2)} ${f1(y2)}`} stroke={cor} strokeWidth={6 + 6 * rnd(i + 2)} strokeLinecap="round" opacity={op} />;
    })}
  </g>
);

/** Saturno inteiro, chapado, com anéis (metade de trás atrás do disco) */
export const Saturno: React.FC<{ x: number; y: number; r: number; inc?: number; id: string }> = ({ x, y, r, inc = -14, id }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${inc})`}>
    <path d={`M${-r * 2.1} 0 A${r * 2.1} ${r * 0.55} 0 0 1 ${r * 2.1} 0`} fill="none" stroke={COR.bege} strokeWidth={r * 0.32} />
    <path d={`M${-r * 2.1} 0 A${r * 2.1} ${r * 0.55} 0 0 1 ${r * 2.1} 0`} fill="none" stroke={COR.taupeEscuro} strokeWidth={r * 0.05} />
    <defs><clipPath id={id}><circle r={r} /></clipPath></defs>
    <circle r={r} fill={COR.bege} />
    <g clipPath={`url(#${id})`}>
      {[[-0.62, 0.16, COR.creme], [-0.3, 0.12, COR.areia], [0.05, 0.18, COR.taupe], [0.42, 0.12, COR.creme], [0.7, 0.2, COR.taupeEscuro]].map(([k, h, c], i) => (
        <rect key={i} x={-r} y={f1((k as number) * r)} width={2 * r} height={f1((h as number) * r)} fill={c as string} />
      ))}
    </g>
    <circle r={r} fill="none" stroke={COR.preto} strokeWidth={Math.max(3, r * 0.05)} />
    <path d={`M${-r * 2.1} 0 A${r * 2.1} ${r * 0.55} 0 0 0 ${r * 2.1} 0`} fill="none" stroke={COR.creme} strokeWidth={r * 0.32} />
    <path d={`M${-r * 2.1} 0 A${r * 2.1} ${r * 0.55} 0 0 0 ${r * 2.1} 0`} fill="none" stroke={COR.taupeEscuro} strokeWidth={r * 0.05} />
  </g>
);

/** corte do planeta inteiro: só camadas que escurecem para dentro, sem contorno nenhum entre elas (não há chão) e o
 *  topo esfumado em faixas transparentes (a atmosfera não acaba numa linha); o núcleo pequeno lá no meio */
export const Corte: React.FC<{ x: number; y: number; r: number; nucleo?: boolean }> = ({ x, y, r, nucleo = true }) => {
  const camadas: [number, string][] = [[1, COR.creme], [0.9, COR.bege], [0.78, COR.areia], [0.64, COR.taupe], [0.48, COR.taupeEscuro], [0.32, COR.marrom]];
  const onda = (k: number, i: number) => {
    // borda ondulada de leve: cada camada é um círculo "mole", sem traço
    const n = 48, R = r * k;
    let d = "";
    for (let j = 0; j <= n; j++) {
      const a = (j / n) * Math.PI * 2, rr = R * (1 + 0.012 * Math.sin(a * 7 + i * 1.3) + 0.008 * Math.sin(a * 13 + i));
      d += `${j ? "L" : "M"}${f1(Math.cos(a) * rr)} ${f1(Math.sin(a) * rr)} `;
    }
    return d + "Z";
  };
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      {[1.1, 1.05].map((k, i) => <circle key={k} r={f1(r * k)} fill={COR.creme} opacity={i ? 0.3 : 0.14} />)}
      {camadas.map(([k, c], i) => <path key={i} d={onda(k, i)} fill={c} />)}
      {nucleo && <circle r={f1(r * 0.12)} fill={COR.nucleo} stroke={COR.creme} strokeWidth={Math.max(4, r * 0.012)} />}
    </g>
  );
};

/** balança de banheiro (vista de frente, um pouco de cima) com visor digital */
export const Balanca: React.FC<{ x: number; y: number; s: number; valor: string; rot?: number }> = ({ x, y, s, valor, rot = 0 }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${s})`}>
    {/* tampo (paralelogramo) e frente */}
    <path d="M-210 -60 L210 -60 L250 40 L-250 40 Z" fill={COR.branco} stroke={COR.preto} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-250 40 L250 40 L250 80 L-250 80 Z" fill={COR.fumaca} stroke={COR.preto} strokeWidth={10} strokeLinejoin="round" />
    {/* visor */}
    <rect x={-120} y={-52} width={240} height={84} rx={16} fill={COR.preto} />
    <text x={0} y={16} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={900} fontSize={64} fill={COR.acento} letterSpacing={2}>{valor}</text>
  </g>
);

/** furacão visto de cima: olho e três braços em espiral, girando */
export const Furacao: React.FC<{ x: number; y: number; r: number; giro: number }> = ({ x, y, r, giro }) => {
  const braco = (a0: number) => {
    let d = "";
    for (let j = 0; j <= 24; j++) {
      const k = j / 24, a = a0 + k * 3.4, rr = r * (0.22 + 0.85 * k);
      d += `${j ? "L" : "M"}${f1(Math.cos(a) * rr)} ${f1(Math.sin(a) * rr)} `;
    }
    return d;
  };
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(giro)})`}>
      <circle r={r * 0.9} fill={COR.azul} stroke={COR.preto} strokeWidth={8} />
      {[0, 2.1, 4.2].map((a) => <path key={a} d={braco(a)} fill="none" stroke={COR.branco} strokeWidth={r * 0.16} strokeLinecap="round" />)}
      <circle r={r * 0.16} fill={COR.noite} stroke={COR.branco} strokeWidth={6} />
    </g>
  );
};

/** seta grossa horizontal para a direita (vento), comp = comprimento total */
export const SetaH: React.FC<{ x: number; y: number; comp: number; cor: string; alt?: number }> = ({ x, y, comp, cor, alt = 30 }) => (
  comp <= 8 ? null : (
    <path d={`M${x} ${y - alt} L${f1(x + comp - 80)} ${y - alt} L${f1(x + comp - 80)} ${y - alt - 36} L${f1(x + comp)} ${y} L${f1(x + comp - 80)} ${y + alt + 36} L${f1(x + comp - 80)} ${y + alt} L${x} ${y + alt} Z`}
      fill={cor} stroke={COR.preto} strokeWidth={8} strokeLinejoin="round" />
  )
);

/** pontos da trajetória: desce reto e vira quase na horizontal (arremessado pelo vento) */
export const trajetoria = (n = 60): [number, number][] => Array.from({ length: n + 1 }, (_, j) => {
  const k = j / n;
  if (k < 0.4) return [300, 300 + (k / 0.4) * 420];
  const u = (k - 0.4) / 0.6, a = (u * Math.PI) / 2 * 0.92;
  return [300 + 520 * (1 - Math.cos(a)) + 260 * u * u, 720 + 300 * Math.sin(a)];
});
export const Trajetoria: React.FC<{ k: number; cor: string }> = ({ k, cor }) => {
  const pts = trajetoria();
  const m = Math.max(1, Math.round(k * (pts.length - 1)));
  const d = pts.slice(0, m + 1).map(([x, y], i) => `${i ? "L" : "M"}${f1(x)} ${f1(y)}`).join(" ");
  return (
    <g>
      <path d={d} fill="none" stroke={COR.preto} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="34 26" />
      <path d={d} fill="none" stroke={cor} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="34 26" />
    </g>
  );
};

/** trampolim (prancha de salto de piscina) saindo da borda esquerda: prancha grossa com a ponta arredondada, faixa azul,
 *  pedestal e escada; (x, y) = ponta, em cima da prancha; `verga` entorta a ponta */
export const Trampolim: React.FC<{ x: number; y: number; s: number; verga?: number }> = ({ x, y, s, verga = 0 }) => {
  const v = 70 * verga, E = 110; // espessura
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
      {/* escada e pedestal (atrás da prancha) */}
      <path d="M-1180 0 L-1060 1100 M-1000 0 L-880 1100" stroke={COR.fumaca} strokeWidth={34} strokeLinecap="round" />
      {[220, 440, 660, 880].map((yy) => <path key={yy} d={`M${-1180 + yy * 0.109} ${yy} L${-1000 + yy * 0.109} ${yy}`} stroke={COR.fumaca} strokeWidth={26} strokeLinecap="round" />)}
      <path d={`M-760 ${E} L-640 ${E} L-560 1100 L-840 1100 Z`} fill={COR.azul} stroke={COR.preto} strokeWidth={16} strokeLinejoin="round" />
      {/* prancha */}
      <path d={`M-1600 0 L-260 0 Q-90 ${f1(v * 0.5)} 0 ${f1(v)} Q40 ${f1(v + E / 2)} 0 ${f1(v + E)} Q-90 ${f1(v * 0.5 + E)} -260 ${E} L-1600 ${E} Z`} fill={COR.branco} stroke={COR.preto} strokeWidth={16} strokeLinejoin="round" />
      <path d={`M-1600 ${E * 0.62} L-260 ${E * 0.62} Q-90 ${f1(v * 0.5 + E * 0.62)} -14 ${f1(v + E * 0.62)}`} fill="none" stroke={COR.azul} strokeWidth={26} />
    </g>
  );
};

/** brilho chapado (estrela de 8 pontas, sem glow): o que sobra do personagem vaporizado */
export const Brilho: React.FC<{ x: number; y: number; r: number; giro?: number }> = ({ x, y, r, giro = 0 }) => {
  if (r <= 1) return null;
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + (giro * Math.PI) / 180, rr = i % 2 ? r * 0.38 : i % 4 ? r * 0.7 : r;
    return `${f1(x + Math.cos(a) * rr)},${f1(y + Math.sin(a) * rr)}`;
  }).join(" ");
  return <polygon points={pts} fill={COR.branco} stroke={COR.acento} strokeWidth={Math.max(3, r * 0.08)} strokeLinejoin="round" />;
};

/** seta grossa para baixo */
export const Seta: React.FC<{ x: number; y: number; comp: number; cor: string }> = ({ x, y, comp, cor }) => (
  comp <= 4 ? null : (
    <path d={`M${x - 26} ${y} L${x + 26} ${y} L${x + 26} ${f1(y + comp - 70)} L${x + 62} ${f1(y + comp - 70)} L${x} ${f1(y + comp)} L${x - 62} ${f1(y + comp - 70)} L${x - 26} ${f1(y + comp - 70)} Z`} fill={cor} stroke={COR.preto} strokeWidth={8} strokeLinejoin="round" />
  )
);

/** banheira de pés (a imagem da NASA: Saturno flutuaria numa banheira); `onda` é a altura da onda */
export const Banheira: React.FC<{ x: number; y: number; s: number; onda: number; parte: "tras" | "frente" }> = ({ x, y, s, onda, parte }) => {
  const ondas = Array.from({ length: 7 }, (_, i) => `M${-300 + i * 100} ${f1(-74 + 6 * onda * (i % 2 ? 1 : -1))} q25 -10 50 0`).join(" ");
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
      {parte === "tras" ? (
        <>
          <ellipse cx={0} cy={-72} rx={470} ry={74} fill={COR.branco} stroke={COR.preto} strokeWidth={12} />
          <ellipse cx={0} cy={-70} rx={432} ry={56} fill={COR.azul} stroke={COR.preto} strokeWidth={6} />
          <path d={ondas} fill="none" stroke={COR.azulClaro} strokeWidth={8} strokeLinecap="round" />
        </>
      ) : (
        <>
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

/** paredes de gás denso fechando dos lados (pressão), k 0..1 */
export const ParedesGas: React.FC<{ k: number; cor: string }> = ({ k, cor }) => (
  <g>
    {[-1, 1].map((l) => {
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

/** setas da pressão apontando para dentro (de todos os lados), convergindo no personagem */
export const SetasPressao: React.FC<{ x: number; y: number; raio: number; k: number; n?: number }> = ({ x, y, raio, k, n = 8 }) => (
  k <= 0 ? null : (
    <g opacity={f1(Math.min(1, k * 2))}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + Math.PI / n, d = raio * (1.35 - 0.45 * k);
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

/** coluna de faixas da atmosfera abaixo do topo das nuvens (a queda continua sem corte: o céu, o topo das nuvens e
 *  as camadas de dentro fazem uma coluna só que sobe); y0 = topo da primeira faixa na tela */
export const Coluna: React.FC<{ y0: number; n?: number }> = ({ y0, n = 14 }) => {
  const cores = [COR.bege, COR.areia, COR.creme, COR.taupe, COR.bege, COR.taupeEscuro, COR.areia, COR.creme];
  const H = 330;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const y = y0 + i * H;
        if (y > 2200 || y + H + 90 < -300) return null;
        return <path key={i} d={bordaNuvem(y, 20, 180 + (i % 3) * 30, i % cores.length + 2, -300, 1380, y + H + 90)} fill={cores[i % cores.length]} stroke={COR.taupeEscuro} strokeWidth={5} />;
      })}
    </g>
  );
};

/** Saturno cortado ao meio (vista de frente): metade esquerda com as faixas de fora, metade direita com o interior só em
 *  camadas, sem nenhuma linha sólida entre elas (não há chão), e a metade do núcleo no centro. Sem anéis: no tamanho do
 *  corte eles passariam das bordas do quadro e virariam barras */
export const CorteMeio: React.FC<{ x: number; y: number; r: number; id: string; nucleo?: number }> = ({ x, y, r, id, nucleo = 1 }) => {
  const meia = (k: number, i: number) => {
    const n = 40, R = r * k;
    let d = "";
    for (let j = 0; j <= n; j++) {
      const a = -Math.PI / 2 + (Math.PI * j) / n, rr = R * (1 + 0.014 * Math.sin(a * 9 + i * 1.7));
      d += `${j ? "L" : "M"}${f1(Math.cos(a) * rr)} ${f1(Math.sin(a) * rr)} `;
    }
    return d + "Z";
  };
  const camadas: [number, string][] = [[1, COR.creme], [0.8, COR.bege], [0.58, COR.areia], [0.4, COR.taupe], [0.26, COR.taupeEscuro]];
  const rc = r * 0.12 * nucleo;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      <defs>
        <clipPath id={id}><rect x={-r - 20} y={-r - 20} width={r + 20} height={2 * r + 40} /></clipPath>
        <clipPath id={`${id}-disco`}><circle r={r} /></clipPath>
      </defs>
      {/* metade de fora: faixas (presas ao disco) e contorno */}
      <g clipPath={`url(#${id})`}>
        <g clipPath={`url(#${id}-disco)`}>
          <circle r={r} fill={COR.bege} />
          {[[-0.78, 0.18, COR.creme], [-0.42, 0.16, COR.areia], [-0.08, 0.2, COR.creme], [0.3, 0.14, COR.taupe], [0.62, 0.2, COR.areia]].map(([k, h, c], i) => (
            <rect key={i} x={-r} y={f1((k as number) * r)} width={r} height={f1((h as number) * r)} fill={c as string} />
          ))}
        </g>
        <circle r={r} fill="none" stroke={COR.preto} strokeWidth={Math.max(4, r * 0.025)} />
      </g>
      {/* metade de dentro: a atmosfera esfuma para fora (faixas transparentes) e as camadas escurecem para dentro */}
      {[1.12, 1.06].map((k, i) => <path key={k} d={meia(k, 9 + i)} fill={COR.creme} opacity={i ? 0.3 : 0.14} />)}
      {camadas.map(([k, c], i) => <path key={i} d={meia(k, i)} fill={c} />)}
      {rc > 1 && <path d={`M0 ${f1(-rc)} A${f1(rc)} ${f1(rc)} 0 0 1 0 ${f1(rc)} Z`} fill={COR.nucleo} stroke={COR.creme} strokeWidth={Math.max(4, r * 0.012)} strokeLinejoin="round" />}
    </g>
  );
};
