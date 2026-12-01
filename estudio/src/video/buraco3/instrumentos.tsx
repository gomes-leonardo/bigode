// Instrumentos de tela do buraco v3, desenhados a tinta (lib/tinta.ts) na coluna esquerda da área segura:
// régua 0–30 km, termômetro e velocímetro. Ocre nos instrumentos, traço sépia, números em Oswald.
import React from "react";
import { NANQUIM as N, Traco, type Pt } from "../../kit";
import { FONTE_NANQUIM } from "../../fontes";

const numero = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const Txt: React.FC<{ x: number; y: number; tam: number; children: React.ReactNode; ancora?: "start" | "middle" | "end"; cor?: string }> = ({ x, y, tam, children, ancora = "middle", cor = N.papelL }) => (
  <text x={x} y={y} fontFamily={FONTE_NANQUIM} fontWeight={700} fontSize={tam} textAnchor={ancora} fill={cor} stroke={N.tinta} strokeWidth={tam * 0.16} paintOrder="stroke" strokeLinejoin="round">
    {children}
  </text>
);
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

/** régua lateral 0–30 km: enche de cima para baixo (p = 0..1) */
export const Regua: React.FC<{ p: number }> = ({ p }) => {
  const x = 112, y0 = 620, y1 = 1100, q = Math.min(1, Math.max(0, p));
  return (
    <Svg>
      <rect x={x - 22} y={y0} width={44} height={y1 - y0} fill={N.papel} />
      <rect x={x - 22} y={y0} width={44} height={(y1 - y0) * q} fill={N.ocre} />
      <Traco pts={[[x - 22, y0 - 4], [x + 22, y0 - 4], [x + 23, y1 + 4], [x - 22, y1 + 4]]} w={7} seed="regua" fechado suave={false} />
      {[0, 10, 20, 30].map((km, k) => {
        const y = y0 + ((y1 - y0) * km) / 30, aceso = q >= km / 30 - 0.001;
        return (
          <React.Fragment key={km}>
            <Traco pts={[[x + 22, y], [x + 48, y + 1]]} w={7} seed={`rt${k}`} ponta={[0, 0.3]} />
            <Txt x={x + 60} y={y + 17} tam={aceso ? 52 : 44} ancora="start" cor={aceso ? N.ocre : N.papelL}>{km}</Txt>
          </React.Fragment>
        );
      })}
      {Array.from({ length: 5 }, (_, k) => {
        const y = y0 + ((y1 - y0) * (k * 2 + 1)) / 12 + (k > 1 ? 0 : 0);
        return <Traco key={k} pts={[[x + 22, y], [x + 36, y]]} w={4} seed={`rm${k}`} ponta={[0, 0.3]} />;
      })}
      <Txt x={x} y={y1 + 62} tam={44}>km</Txt>
    </Svg>
  );
};

/** termômetro: nível 0..1, valor em graus; `escala` para o punch */
export const Termometro: React.FC<{ nivel: number; graus: number; escala?: number; quente?: number }> = ({ nivel, graus, escala = 1, quente = 0 }) => {
  const x = 122, y0 = 700, y1 = 1030, q = Math.min(1, Math.max(0, nivel)), cor = quente > 0.5 ? N.ferrugem : N.ocre;
  const tubo: Pt[] = [[x - 20, y1 - 10], [x - 20, y0 + 16], [x - 12, y0], [x + 12, y0], [x + 20, y0 + 16], [x + 20, y1 - 10]];
  return (
    <Svg style={{ transformOrigin: `66px 620px`, scale: String(escala) }}>
      <path d={`M ${x - 20} ${y1} L ${x - 20} ${y0 + 16} Q ${x} ${y0 - 14} ${x + 20} ${y0 + 16} L ${x + 20} ${y1} Z`} fill={N.papel} />
      <rect x={x - 12} y={y1 - (y1 - y0 - 12) * q} width={24} height={(y1 - y0 - 12) * q + 30} fill={cor} />
      <circle cx={x} cy={y1 + 40} r={50} fill={cor} />
      <Traco pts={tubo} w={7} seed="termo" ponta={[0.02, 0.02]} />
      <Traco pts={Array.from({ length: 24 }, (_, k) => [x + Math.cos((k / 24) * Math.PI * 2) * 50, y1 + 40 + Math.sin((k / 24) * Math.PI * 2) * 50] as Pt)} w={7} seed="bulbo" fechado />
      <circle cx={x} cy={y1 + 40} r={36} fill={cor} />
      {[0.2, 0.4, 0.6, 0.8].map((f, k) => <Traco key={k} pts={[[x + 22, y1 - (y1 - y0) * f], [x + 42, y1 - (y1 - y0) * f]]} w={5} seed={`tm${k}`} ponta={[0, 0.3]} />)}
      <Txt x={66} y={y0 - 30} tam={58} cor={N.ocre} ancora="start">{numero(graus)}°</Txt>
    </Svg>
  );
};

/** velocímetro: mostrador de pena com ponteiro (p = 0..1) e o número em km/h */
export const Velocimetro: React.FC<{ cx: number; cy: number; r: number; p: number; valor: number; unidade?: boolean }> = ({ cx, cy, r, p, valor, unidade = true }) => {
  const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2, a = a0 + (a1 - a0) * Math.min(1, Math.max(0, p));
  const arco: Pt[] = Array.from({ length: 28 }, (_, k) => [cx + Math.cos(a0 + ((a1 - a0) * k) / 27) * r, cy + Math.sin(a0 + ((a1 - a0) * k) / 27) * r]);
  return (
    <Svg>
      <circle cx={cx} cy={cy} r={r * 1.1} fill={N.papel} opacity={0.94} />
      <Traco pts={Array.from({ length: 30 }, (_, k) => [cx + Math.cos((k / 30) * Math.PI * 2) * r * 1.1, cy + Math.sin((k / 30) * Math.PI * 2) * r * 1.1] as Pt)} w={r * 0.05} seed="velo" fechado />
      <Traco pts={arco} w={r * 0.07} seed="veloarco" cor={N.ocre} ponta={[0.02, 0.02]} />
      {Array.from({ length: 8 }, (_, k) => {
        const b = a0 + ((a1 - a0) * k) / 7;
        return <Traco key={k} pts={[[cx + Math.cos(b) * r * 0.8, cy + Math.sin(b) * r * 0.8], [cx + Math.cos(b) * r * 0.96, cy + Math.sin(b) * r * 0.96]]} w={r * 0.045} seed={`vt${k}`} ponta={[0, 0.2]} />;
      })}
      <Traco pts={[[cx - Math.cos(a) * r * 0.12, cy - Math.sin(a) * r * 0.12], [cx + Math.cos(a) * r * 0.84, cy + Math.sin(a) * r * 0.84]]} w={r * 0.09} seed="ponteiro" ponta={[0.05, 0.5]} />
      <circle cx={cx} cy={cy} r={r * 0.09} fill={N.tinta} />
      <Txt x={cx} y={cy + r * 0.62} tam={r * 0.36} cor={N.ocre}>{numero(valor)}</Txt>
      {unidade ? <Txt x={cx} y={cy + r * 0.9} tam={r * 0.2}>km/h</Txt> : null}
    </Svg>
  );
};
