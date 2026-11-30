// O personagem do canal: rosto fixo (o mesmo em todo vídeo desde a bomba no Sol) e corpo inteiro de jovem adulto com
// membros articulados (ombro/cotovelo, quadril/joelho). Só a roupa muda de vídeo para vídeo, para o personagem SEMPRE
// contrastar com o fundo: moletom violeta em Saturno, jaqueta vermelha na Lua. Ordem de desenho: aro de luz (opcional,
// para fundo escuro) -> pernas -> boia (metade de trás) -> tronco -> braços -> pescoço e cabeça -> boia (metade da
// frente). Cada peça desenha o próprio contorno antes do preenchimento.
import React from "react";

/** cores do rosto fixo do canal */
export const CORES_ROSTO = {
  pele: "#8A5440", peleSombra: "#6B3E2E", cabelo: "#12141F", cabeloLuz: "#3A4472", iris: "#3B2418",
  boca: "#3A1214", labio: "#6E3028", lingua: "#D9506A", contorno: "#07080C", suor: "#FFFFFF",
};
/** roupa: o que muda de vídeo para vídeo (contraste com o fundo); `aro` é a luz de recorte para fundo escuro */
export type Roupa = { estilo: "moletom" | "jaqueta"; cor: string; sombra: string; calca: string; calcaSombra: string; tenis: string; sola: string; aro: string };
type Paleta = typeof CORES_ROSTO & { moletom: string; moletomSombra: string; calca: string; calcaSombra: string; tenis: string; sola: string; aro: string };
const paleta = (r: Roupa): Paleta => ({ ...CORES_ROSTO, moletom: r.cor, moletomSombra: r.sombra, calca: r.calca, calcaSombra: r.calcaSombra, tenis: r.tenis, sola: r.sola, aro: r.aro });
const BRANCO = "#FFFFFF", AZUL = "#3D7BFF";

const f1 = (n: number) => n.toFixed(1);
const rad = (d: number) => (d * Math.PI) / 180;

export type Expr = "choque" | "panico" | "esperanca" | "neutro" | "aperto" | "medo" | "fechado" | "irritado";
/** ângulos em graus a partir de "para baixo"; positivo = para fora do corpo. [segmento de cima, dobra do de baixo] */
export type Pose = { bE: [number, number]; bD: [number, number]; pE: [number, number]; pD: [number, number] };
export const POSES = {
  emPe: { bE: [10, 6], bD: [10, 6], pE: [4, 0], pD: [4, 0] },
  queda: { bE: [142, 26], bD: [140, 28], pE: [24, -55], pD: [-8, -30] },
  boiando: { bE: [94, 6], bD: [94, 6], pE: [12, -8], pD: [8, -12] },
  caindo: { bE: [158, -12], bD: [112, 58], pE: [36, -78], pD: [-14, -34] },
  esmagado: { bE: [100, -38], bD: [100, -38], pE: [26, 8], pD: [26, 8] },
} satisfies Record<string, Pose>;
/** mistura duas poses (0 = a, 1 = b) */
export const mistura = (a: Pose, b: Pose, k: number): Pose => {
  const m = (x: [number, number], y: [number, number]): [number, number] => [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k];
  return { bE: m(a.bE, b.bE), bD: m(a.bD, b.bD), pE: m(a.pE, b.pE), pD: m(a.pD, b.pD) };
};

const T = 9; // contorno
const RARO = 26; // largura da luz de recorte (aro) por lado, em unidades do personagem: ~8 px na tela com s = 0,42
const OMBRO = 165, Y_OMBRO = 385, BRACO = 320, ANTEBRACO = 290;
const QUADRIL = 88, Y_QUADRIL = 1090, COXA = 500, CANELA = 470;

type Seg = { a: [number, number]; b: [number, number]; w: number; cor: string };
/** direção de um segmento num lado (-1 = esquerda da tela, 1 = direita) */
const dir = (lado: number, ang: number): [number, number] => [lado * Math.sin(rad(ang)), Math.cos(rad(ang))];
const membros = (p: Pose, coxa = COXA) => {
  const lados: [number, [number, number], [number, number]][] = [[-1, p.bE, p.pE], [1, p.bD, p.pD]];
  return lados.map(([l, b, pe]) => {
    const ombro: [number, number] = [l * OMBRO, Y_OMBRO];
    const d1 = dir(l, b[0]), d2 = dir(l, b[0] + b[1]);
    const cot: [number, number] = [ombro[0] + d1[0] * BRACO, ombro[1] + d1[1] * BRACO];
    const pulso: [number, number] = [cot[0] + d2[0] * ANTEBRACO, cot[1] + d2[1] * ANTEBRACO];
    const quad: [number, number] = [l * QUADRIL, Y_QUADRIL];
    const e1 = dir(l, pe[0]), e2 = dir(l, pe[0] + pe[1]);
    const joelho: [number, number] = [quad[0] + e1[0] * coxa, quad[1] + e1[1] * coxa];
    const tornozelo: [number, number] = [joelho[0] + e2[0] * CANELA, joelho[1] + e2[1] * CANELA];
    // ângulo de tela (graus) do antebraço e da canela, para orientar mão e tênis
    const angMao = (Math.atan2(d2[1], d2[0]) * 180) / Math.PI;
    const angPe = (Math.atan2(e2[1], e2[0]) * 180) / Math.PI;
    return { l, ombro, cot, pulso, quad, joelho, tornozelo, angMao, angPe };
  });
};

const capsula = (s: Seg, extra: number, cor?: string, key?: React.Key) => (
  <path key={key} d={`M${f1(s.a[0])} ${f1(s.a[1])} L${f1(s.b[0])} ${f1(s.b[1])}`} stroke={cor ?? s.cor} strokeWidth={s.w + extra} strokeLinecap="round" fill="none" />
);

/** mão aberta: pulso na origem, dedos para -y, polegar para +x (lado de dentro na mão esquerda da tela) */
const Mao: React.FC<{ A: Paleta; aro?: boolean }> = ({ A, aro }) => {
  const dedos: [number, number, number][] = [[-36, 64, -9], [-12, 78, -3], [12, 74, 3], [36, 60, 9]];
  const pecas = (cor: string, traco: number) => (
    <>
      {dedos.map(([dx, h, inc], i) => (
        <rect key={i} x={dx - 12} y={-104 - h} width={24} height={h + 18} rx={12} transform={`rotate(${inc} ${dx} -100)`} fill={cor} stroke={cor} strokeWidth={traco} />
      ))}
      <rect x={-54} y={-112} width={108} height={104} rx={36} fill={cor} stroke={cor} strokeWidth={traco} />
      <rect x={-13} y={-40} width={26} height={74} rx={13} transform="translate(52 -70) rotate(-48)" fill={cor} stroke={cor} strokeWidth={traco} />
    </>
  );
  if (aro) return pecas(A.aro, 2 * T + 2 * RARO);
  return (
    <g>
      {pecas(A.contorno, 2 * T)}
      {pecas(A.pele, 0)}
      {[-24, 0, 24].map((dx) => <path key={dx} d={`M${dx} -100 L${dx} -122`} stroke={A.peleSombra} strokeWidth={4} strokeLinecap="round" />)}
    </g>
  );
};

/** tênis visto de frente: tornozelo na origem, a perna vem de -y */
const Tenis: React.FC<{ A: Paleta; aro?: boolean }> = ({ A, aro }) => {
  const d = "M-54 -8 C-60 36 -44 70 0 70 C44 70 62 36 56 -8 Z";
  if (aro) return <path d={d} fill={A.aro} stroke={A.aro} strokeWidth={2 * T + 2 * RARO} strokeLinejoin="round" />;
  return (
    <g>
      <path d={d} fill={A.tenis} stroke={A.contorno} strokeWidth={T} strokeLinejoin="round" />
      <path d="M-54 42 C-48 72 48 72 56 42" fill="none" stroke={A.sola} strokeWidth={14} strokeLinecap="round" />
      <path d="M-24 4 L24 4 M-20 20 L20 20" stroke={A.sola} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

const TRONCO = "M-170 372 C-206 392 -222 470 -216 580 L-204 1090 C-130 1132 130 1132 204 1090 L216 580 C222 470 206 392 170 372 C112 350 -112 350 -170 372 Z";
const CAPUZ = "M-160 380 C-150 290 -86 254 0 254 C86 254 150 290 160 380 C104 344 -104 344 -160 380 Z";
const PESCOCO = "M-70 150 L-80 352 C-52 392 52 392 80 352 L70 150 Z";
const ROSTO = "M0 -238 C118 -238 192 -160 192 -40 C192 64 156 146 100 196 C66 226 32 238 0 238 C-32 238 -66 226 -100 196 C-156 146 -192 64 -192 -40 C-192 -160 -118 -238 0 -238 Z";
const CABELO = "M-198 -20 C-214 -130 -196 -206 -150 -240 C-138 -276 -88 -300 -44 -284 C-12 -310 52 -312 80 -282 C124 -292 172 -258 182 -214 C208 -170 214 -90 200 -20 C194 -80 184 -128 168 -158 C144 -150 118 -158 104 -176 C72 -160 30 -166 8 -186 C-18 -166 -64 -162 -92 -178 C-112 -160 -146 -156 -168 -164 C-186 -128 -196 -80 -198 -20 Z";
const ORELHA = "M-184 -50 C-234 -72 -252 6 -226 48 C-212 70 -192 70 -182 56";
const CALCA = "M-172 1040 L172 1040 L182 1170 L-182 1170 Z";

export const Avatar: React.FC<{
  x: number; y: number; s: number; pose: Pose; expr: Expr;
  olhar?: [number, number]; rot?: number; esmaga?: [number, number]; aro?: boolean; vento?: number; boia?: boolean; id?: string;
  roupa: Roupa;
  /** sentado de frente: a coxa encurta (vem para a câmera) */
  sentado?: boolean;
  /** 0..1: pálpebra de cima descendo (sono) */
  palpebra?: number;
  /** 0..1: olheiras */
  olheiras?: number;
}> = ({ x, y, s, pose, expr, olhar = [0, 0], rot = 0, esmaga = [1, 1], aro = false, vento = 0, boia = false, id = "av", roupa, sentado = false, palpebra = 0, olheiras = 0 }) => {
  const A = paleta(roupa);
  const jaqueta = roupa.estilo === "jaqueta";
  const M = membros(pose, sentado ? 150 : COXA);
  const braco = (m: (typeof M)[number]): Seg[] => [
    { a: m.ombro, b: m.cot, w: 104, cor: A.moletom },
    { a: m.cot, b: m.pulso, w: 94, cor: A.moletom },
  ];
  const perna = (m: (typeof M)[number]): Seg[] => [
    { a: m.quad, b: m.joelho, w: 134, cor: A.calca },
    { a: m.joelho, b: m.tornozelo, w: 116, cor: A.calca },
  ];
  const abre = expr === "choque" || expr === "panico" || expr === "medo" ? 1 : expr === "esperanca" ? 0.72 : 0.66;
  const lim = abre >= 1 ? 13 : 7; // olho bem aberto: a íris sobe mais (olhando para o céu)
  const ix = Math.max(-13, Math.min(13, olhar[0] * 0.6)), iy = Math.max(-lim, Math.min(lim, olhar[1] * 0.4));
  const EY = -44;
  const olho = (ex: number) => {
    if (expr === "fechado") {
      // olhos fechados (pálpebra em arco para baixo e cílios curtos)
      return <path key={ex} d={`M${ex - 42} ${EY - 4} Q${ex} ${EY + 22} ${ex + 42} ${EY - 4} M${ex - 30} ${EY + 8} L${ex - 38} ${EY + 20} M${ex + 30} ${EY + 8} L${ex + 38} ${EY + 20}`} fill="none" stroke={A.contorno} strokeWidth={9} strokeLinecap="round" />;
    }
    if (expr === "aperto") {
      // olhos apertados (força contra a pressão): dois traços curvos
      return <path key={ex} d={`M${ex - 44} ${EY - 6} Q${ex} ${EY - 30} ${ex + 44} ${EY - 6} M${ex - 40} ${EY + 4} Q${ex} ${EY - 14} ${ex + 40} ${EY + 4}`} fill="none" stroke={A.contorno} strokeWidth={9} strokeLinecap="round" />;
    }
    const w = 46, h = 30 * abre + 10;
    const d = `M${ex - w} ${EY} C${f1(ex - w * 0.55)} ${f1(EY - h * 1.3)} ${f1(ex + w * 0.55)} ${f1(EY - h * 1.3)} ${ex + w} ${EY} C${f1(ex + w * 0.55)} ${f1(EY + h * 1.05)} ${f1(ex - w * 0.55)} ${f1(EY + h * 1.05)} ${ex - w} ${EY} Z`;
    const cid = `${id}-olho-${ex < 0 ? "e" : "d"}`;
    return (
      <g key={ex}>
        <defs><clipPath id={cid}><path d={d} /></clipPath></defs>
        <path d={d} fill={BRANCO} />
        <g clipPath={`url(#${cid})`}>
          <circle cx={ex + ix} cy={EY + iy} r={expr === "panico" || expr === "medo" ? 20 : 23} fill={A.iris} />
          <circle cx={ex + ix} cy={EY + iy} r={expr === "panico" || expr === "medo" ? 9 : 11} fill={A.contorno} />
          <circle cx={ex + ix + 8} cy={EY + iy - 8} r={5.5} fill={BRANCO} />
        </g>
        {palpebra > 0 && (
          <g clipPath={`url(#${cid})`}>
            <rect x={ex - w - 4} y={f1(EY - h * 1.3)} width={2 * w + 8} height={f1(h * 2.35 * palpebra)} fill={A.pele} />
            <path d={`M${ex - w} ${f1(EY - h * 1.3 + h * 2.35 * palpebra)} L${ex + w} ${f1(EY - h * 1.3 + h * 2.35 * palpebra)}`} stroke={A.contorno} strokeWidth={7} />
          </g>
        )}
        <path d={d} fill="none" stroke={A.contorno} strokeWidth={5} />
        <path d={`M${ex - w - 3} ${EY + 2} C${f1(ex - w * 0.55)} ${f1(EY - h * 1.32)} ${f1(ex + w * 0.55)} ${f1(EY - h * 1.32)} ${ex + w + 3} ${EY - 2}`} fill="none" stroke={A.contorno} strokeWidth={10} strokeLinecap="round" />
        {olheiras > 0 && <path d={`M${ex - 42} ${EY + 30} Q${ex} ${EY + 62} ${ex + 42} ${EY + 30}`} fill="none" stroke="#3E2016" strokeWidth={13} strokeLinecap="round" opacity={f1(Math.min(1, olheiras) * 0.75)} />}
      </g>
    );
  };
  const sobr = {
    choque: ["M-138 -110 Q-86 -152 -36 -122", "M36 -122 Q86 -152 138 -110"],
    panico: ["M-140 -104 Q-92 -116 -40 -150", "M40 -150 Q92 -116 140 -104"],
    esperanca: ["M-136 -112 Q-86 -146 -38 -122", "M38 -122 Q86 -146 136 -112"],
    neutro: ["M-136 -104 Q-86 -128 -38 -110", "M38 -110 Q86 -128 136 -104"],
    aperto: ["M-140 -126 Q-92 -114 -40 -94", "M40 -94 Q92 -114 140 -126"],
    medo: ["M-140 -108 Q-94 -122 -42 -152", "M42 -152 Q94 -122 140 -108"],
    fechado: ["M-136 -100 Q-86 -118 -38 -104", "M38 -104 Q86 -118 136 -100"],
    irritado: ["M-142 -132 Q-94 -122 -36 -92", "M36 -92 Q94 -122 142 -132"],
  }[expr];
  const BOCA_CHOQUE = "M-56 116 C-54 82 54 82 56 116 C58 172 32 208 0 208 C-32 208 -58 172 -56 116 Z";
  const BOCA_GRITO = "M-70 108 C-66 70 66 70 70 108 C72 182 40 216 0 216 C-40 216 -72 182 -70 108 Z";
  const boca = () => {
    if (expr === "choque" || expr === "panico") {
      const d = expr === "choque" ? BOCA_CHOQUE : BOCA_GRITO, bid = `${id}-boca`;
      return (
        <g>
          <defs><clipPath id={bid}><path d={d} /></clipPath></defs>
          <path d={d} fill={A.boca} />
          <g clipPath={`url(#${bid})`}>
            <rect x={-60} y={74} width={120} height={32} rx={8} fill={BRANCO} />
            <ellipse cx={0} cy={204} rx={40} ry={22} fill={A.lingua} />
          </g>
          <path d={d} fill="none" stroke={A.labio} strokeWidth={10} strokeLinejoin="round" />
        </g>
      );
    }
    if (expr === "esperanca") {
      const d = "M-66 112 Q0 184 66 112 Q0 132 -66 112 Z", bid = `${id}-boca`;
      return (
        <g>
          <defs><clipPath id={bid}><path d={d} /></clipPath></defs>
          <path d={d} fill={A.boca} />
          <g clipPath={`url(#${bid})`}><rect x={-70} y={108} width={140} height={26} fill={BRANCO} /></g>
          <path d={d} fill="none" stroke={A.labio} strokeWidth={8} strokeLinejoin="round" />
        </g>
      );
    }
    if (expr === "medo") {
      // boca entreaberta de medo (oval médio), sem grito
      const d = "M-38 128 C-36 98 36 98 38 128 C40 168 22 188 0 188 C-22 188 -40 168 -38 128 Z", bid = `${id}-boca`;
      return (
        <g>
          <defs><clipPath id={bid}><path d={d} /></clipPath></defs>
          <path d={d} fill={A.boca} />
          <g clipPath={`url(#${bid})`}><rect x={-40} y={92} width={80} height={18} rx={6} fill={BRANCO} /></g>
          <path d={d} fill="none" stroke={A.labio} strokeWidth={9} strokeLinejoin="round" />
        </g>
      );
    }
    if (expr === "irritado") {
      // boca fechada, curvada para baixo
      return <path d="M-52 146 Q0 116 52 146" fill="none" stroke={A.contorno} strokeWidth={10} strokeLinecap="round" />;
    }
    if (expr === "fechado") {
      // boca pequena e redonda, entreaberta (debaixo d'água)
      return <ellipse cx={0} cy={140} rx={20} ry={24} fill={A.boca} stroke={A.labio} strokeWidth={8} />;
    }
    if (expr === "aperto") {
      return (
        <g>
          <rect x={-60} y={112} width={120} height={46} rx={14} fill={BRANCO} stroke={A.labio} strokeWidth={9} />
          <path d="M-58 135 L58 135 M-30 114 L-30 156 M0 114 L0 156 M30 114 L30 156" stroke={A.contorno} strokeWidth={4} />
        </g>
      );
    }
    return <path d="M-50 126 Q0 152 50 126" fill="none" stroke={A.contorno} strokeWidth={8} strokeLinecap="round" />;
  };
  // silhueta com luz de recorte (aro): mesmas peças, traço claro e mais largo, atrás de tudo
  const aroPass = aro && (
    <g>
      {M.map((m) => perna(m).map((sg, i) => capsula(sg, 2 * T + 2 * RARO, A.aro, `pa${m.l}${i}`)))}
      {M.map((m) => <g key={`ta${m.l}`} transform={`translate(${f1(m.tornozelo[0])} ${f1(m.tornozelo[1])}) rotate(${f1(m.angPe - 90)})`}><Tenis A={A} aro /></g>)}
      <path d={TRONCO} fill={A.aro} stroke={A.aro} strokeWidth={2 * T + 2 * RARO} strokeLinejoin="round" />
      {M.map((m) => braco(m).map((sg, i) => capsula(sg, 2 * T + 2 * RARO, A.aro, `ba${m.l}${i}`)))}
      {M.map((m) => <g key={`ma${m.l}`} transform={`translate(${f1(m.pulso[0])} ${f1(m.pulso[1])}) rotate(${f1(m.angMao + 90)})${m.l > 0 ? " scale(-1 1)" : ""}`}><Mao A={A} aro /></g>)}
      <path d={ROSTO} fill={A.aro} stroke={A.aro} strokeWidth={2 * T + 2 * RARO} />
      <path d={CABELO} fill={A.aro} stroke={A.aro} strokeWidth={2 * T + 2 * RARO} strokeLinejoin="round" />
      <path d={ORELHA} fill={A.aro} stroke={A.aro} strokeWidth={2 * T + 2 * RARO} />
      <path d={ORELHA} transform="scale(-1 1)" fill={A.aro} stroke={A.aro} strokeWidth={2 * T + 2 * RARO} />
    </g>
  );
  const boiaMeia = (frente: boolean) => (
    <g>
      <path d={frente ? "M-300 1010 C-300 1110 300 1110 300 1010" : "M-300 1010 C-300 910 300 910 300 1010"} fill="none" stroke={A.contorno} strokeWidth={96 + 2 * T} strokeLinecap="round" />
      <path d={frente ? "M-300 1010 C-300 1110 300 1110 300 1010" : "M-300 1010 C-300 910 300 910 300 1010"} fill="none" stroke={BRANCO} strokeWidth={96} strokeLinecap="round" />
      {(frente ? [-0.62, 0, 0.62] : [-0.42, 0.42]).map((k) => {
        const cx = 300 * Math.sin(k * 1.6), cy = 1010 + (frente ? 74 : -74) * Math.cos(k * 1.6);
        return <ellipse key={k} cx={f1(cx)} cy={f1(cy)} rx={34} ry={46} fill={AZUL} transform={`rotate(${f1(k * 40)} ${f1(cx)} ${f1(cy)})`} />;
      })}
    </g>
  );
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${(s * esmaga[0]).toFixed(4)} ${(s * esmaga[1]).toFixed(4)})`}>
      {aroPass}
      {/* pernas e tênis */}
      {M.map((m) => <g key={`p${m.l}`}>{perna(m).map((sg, i) => capsula(sg, 2 * T, A.contorno, i))}{perna(m).map((sg, i) => capsula(sg, 0, undefined, `c${i}`))}</g>)}
      {M.map((m) => <g key={`t${m.l}`} transform={`translate(${f1(m.tornozelo[0])} ${f1(m.tornozelo[1])}) rotate(${f1(m.angPe - 90)})`}><Tenis A={A} /></g>)}
      <path d={CALCA} fill={A.calca} stroke={A.contorno} strokeWidth={T} />
      {boia && boiaMeia(false)}
      {/* tronco: moletom com capuz, bolso canguru e sombra */}
      {!jaqueta && <path d={CAPUZ} fill={A.moletomSombra} stroke={A.contorno} strokeWidth={T} />}
      <path d={TRONCO} fill={A.moletom} stroke={A.contorno} strokeWidth={T} strokeLinejoin="round" />
      <path d="M150 420 C196 470 210 560 208 640 L198 1086 C186 1094 172 1100 160 1104 L166 640 C168 560 166 480 150 420 Z" fill={A.moletomSombra} />
      {jaqueta ? (
        <>
          {/* jaqueta: zíper no meio e bolsos laterais inclinados */}
          <path d="M0 380 L0 1100" stroke={A.contorno} strokeWidth={8} />
          <path d="M-10 380 L-10 1100 M10 380 L10 1100" stroke={A.moletomSombra} strokeWidth={4} />
          <rect x={-14} y={560} width={28} height={46} rx={6} fill={BRANCO} stroke={A.contorno} strokeWidth={5} />
          <path d="M-170 820 L-120 940 M170 820 L120 940" stroke={A.contorno} strokeWidth={8} strokeLinecap="round" />
        </>
      ) : (
        <path d="M-128 840 L128 840 L156 1000 L-156 1000 Z" fill={A.moletomSombra} stroke={A.contorno} strokeWidth={6} strokeLinejoin="round" />
      )}
      <path d="M-200 1060 C-120 1096 120 1096 200 1060" fill="none" stroke={A.contorno} strokeWidth={6} />
      {/* cordões do capuz: no vento, sobem */}
      {/* cordões do capuz pendurados; na queda (vento) eles sobem para trás do queixo e não aparecem */}
      {vento <= 0.5 && !jaqueta && [-1, 1].map((l) => {
        const [px, py] = [l * 46, 560];
        return (
          <g key={`c${l}`}>
            <path d={`M${l * 36} 384 L${f1(px)} ${f1(py)}`} stroke={BRANCO} strokeWidth={9} strokeLinecap="round" />
            <circle cx={f1(px)} cy={f1(py)} r={10} fill={BRANCO} stroke={A.contorno} strokeWidth={3} />
          </g>
        );
      })}
      {/* braços (mangas) e mãos */}
      {M.map((m) => <g key={`b${m.l}`}>{braco(m).map((sg, i) => capsula(sg, 2 * T, A.contorno, i))}{braco(m).map((sg, i) => capsula(sg, 0, undefined, `c${i}`))}</g>)}
      {M.map((m) => {
        const d2 = [m.pulso[0] - m.cot[0], m.pulso[1] - m.cot[1]], n = Math.hypot(d2[0], d2[1]);
        const pun = { a: [m.pulso[0] - (d2[0] / n) * 30, m.pulso[1] - (d2[1] / n) * 30] as [number, number], b: m.pulso, w: 96, cor: A.moletomSombra };
        return <g key={`pu${m.l}`}>{capsula(pun, 2 * T, A.contorno)}{capsula(pun, 0)}</g>;
      })}
      {M.map((m) => <g key={`m${m.l}`} transform={`translate(${f1(m.pulso[0])} ${f1(m.pulso[1])}) rotate(${f1(m.angMao + 90)})${m.l > 0 ? " scale(-1 1)" : ""}`}><Mao A={A} /></g>)}
      {/* pescoço, orelhas, rosto, cabelo */}
      <path d={PESCOCO} fill={A.pele} stroke={A.contorno} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-74 168 C-40 226 40 226 74 168 L78 236 C40 264 -40 264 -78 236 Z" fill={A.peleSombra} />
      {/* jaqueta: gola alta em volta da base do pescoço */}
      {jaqueta && <path d="M-122 376 C-116 322 -70 300 -60 300 L-44 360 C-20 376 20 376 44 360 L60 300 C70 300 116 322 122 376 C80 404 -80 404 -122 376 Z" fill={A.moletom} stroke={A.contorno} strokeWidth={T} strokeLinejoin="round" />}
      {[1, -1].map((sx) => (
        <g key={`o${sx}`} transform={`scale(${sx} 1)`}>
          <path d={ORELHA} fill={A.pele} stroke={A.contorno} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-204 -28 C-224 -16 -222 24 -206 36" fill="none" stroke={A.peleSombra} strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
      <path d={ROSTO} fill={A.pele} />
      <path d="M132 -196 C176 -150 192 -90 192 -40 C192 64 156 146 100 196 C70 222 40 234 12 237 C70 200 128 140 150 40 C164 -30 158 -120 132 -196 Z" fill={A.peleSombra} />
      <path d={ROSTO} fill="none" stroke={A.contorno} strokeWidth={8} />
      <path d={CABELO} fill={A.cabelo} stroke={A.contorno} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-128 -214 C-96 -250 -48 -262 -8 -252" fill="none" stroke={A.cabeloLuz} strokeWidth={10} strokeLinecap="round" />
      <path d="M40 -258 C84 -260 126 -238 146 -206" fill="none" stroke={A.cabeloLuz} strokeWidth={10} strokeLinecap="round" />
      {sobr.map((d, i) => <path key={i} d={d} stroke={A.cabelo} strokeWidth={17} fill="none" strokeLinecap="round" />)}
      {olho(-84)}
      {olho(84)}
      <path d="M6 -30 C10 6 20 34 30 56 C24 72 4 77 -16 70" fill="none" stroke={A.contorno} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      {boca()}
      {(expr === "choque" || expr === "panico" || expr === "medo") && <path d="M160 -104 C172 -84 180 -70 172 -58 C166 -48 152 -50 149 -62 C146 -74 152 -88 160 -104 Z" fill={A.suor} stroke={A.contorno} strokeWidth={4} />}
      {boia && boiaMeia(true)}
    </g>
  );
};
