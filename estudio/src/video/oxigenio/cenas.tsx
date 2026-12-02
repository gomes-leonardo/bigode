// Planos do Short "oxigenio": um por fala (P01..P19) + a constante (copo d'água sobre a mesa, no centro exato do
// quadro o vídeo inteiro, desenhado por cima de todos os planos). Cor reservada: CIANO = oxigênio (no ar, no copo, no
// mar, no concreto, no vidro) — nunca em fundo, roupa ou legenda. Pessoa comum (figurante do kit) só no primeiro terço
// e no loop final. 3D toon nanquim (CenaEspaco/Solido/GloboNanquim/NuvensNanquim) com a câmera sempre andando.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { CenaEspaco, EASE_IN_OUT, EASE_OUT_EXPO, GloboNanquim, NANQUIM as N, Solido, Traco, camOrbita, gradiente, pontoGlobo, type Cam } from "../../kit";
import { NuvensNanquim } from "../../kit/mundos3d";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { Peca } from "../../longo/Boneco";
import { DURACAO, FPS, M, PLANOS, T, cianoAr, cianoCopo, desfoqueCopo, nivelCopo } from "./tempo";

const useT = () => useCurrentFrame() / FPS;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const rampa = (t: number, a: number, b: number, e: (x: number) => number = EASE_IN_OUT) => e(c01((t - a) / (b - a)));
const punch = (t: number, em: number, fica = 0.35) => (t < em ? 0 : t < em + 4 / FPS ? EASE_OUT_EXPO((t - em) / (4 / FPS)) : 1 - (1 - fica) * rampa(t, em + 4 / FPS, em + 0.6));
const pulso = (t: number, em: number, dur = 0.3) => (t < em ? 0 : Math.max(0, 1 - (t - em) / dur) ** 2);
const fovP = (fov: number, e: number) => (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / (1 + 0.12 * e)) * 180) / Math.PI;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const CIANO = "#2CC6D8", CIANO_S = "#1B93A3", CIANO_L = "#8FE3EC";
const PELE = "#E6CDA4", PELE_S = "#C9A877", AZUL = "#A9BDD3", CHUMBO = "#5F5B57", BRANCO = "#F4EFE2", MADEIRA = "#B08D5E", MADEIRA_S = "#7A5F3C";
const MESA = 1100; // y da borda de trás da mesa: os planos vivem acima dela
const rnd = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>;
const circ = (cx: number, cy: number, r: number, n = 22, ry = r): Pt[] => Array.from({ length: n + 1 }, (_, k) => [cx + Math.cos((k / n) * Math.PI * 2) * r, cy + Math.sin((k / n) * Math.PI * 2) * ry] as Pt);
const poli = (pts: Pt[]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";
const Fundo: React.FC<{ cor: string; children?: React.ReactNode }> = ({ cor, children }) => <AbsoluteFill style={{ background: cor }}>{children}</AbsoluteFill>;
const Hach: React.FC<{ op?: number; cor?: string; passo?: number }> = ({ op = 0.12, cor = N.tintaL, passo = 46 }) => <Svg>{Array.from({ length: Math.ceil(1500 / passo) }, (_, i) => <line key={i} x1={-100 + i * passo} y1={0} x2={-420 + i * passo} y2={MESA + 20} stroke={cor} strokeWidth={3} opacity={op} />)}</Svg>;
/** câmera: o assunto 3D fica na metade de cima (o copo e a mesa ocupam o centro e a base do quadro) */
const cam3 = (o: { centro?: Vec3; dist: number; giro?: number; elev?: number; e?: number; sobe?: number }): Cam => camOrbita({ centro: o.centro ?? [0, 0, 0], dist: o.dist, giro: o.giro ?? 0, elev: o.elev ?? 0.1, fov: fovP(30, o.e ?? 0), deslocPx: [0, -(o.sobe ?? 330)] });
const Cena: React.FC<{ cam: Cam; fundo: string; luz?: Vec3; children?: React.ReactNode; sobre?: React.ReactNode; atras?: React.ReactNode }> = ({ cam, fundo, luz = [-0.5, 0.75, 0.6], children, sobre, atras }) => (
  <CenaEspaco nanquim cam={cam} estrelas={0} fundo={fundo} direcaoLuz={luz} fundo2D={atras} camada2D={sobre}>{children}</CenaEspaco>
);

// ---------- o oxigênio do ar: pontinhos cianos (somem em "some", voltam na L16) ----------
const PONTOS = (() => { const r = rnd(19); return Array.from({ length: 46 }, () => ({ x: 40 + r() * 1000, y: 380 + r() * 700, s: 6 + r() * 7, f: r() * 6 })); })();
const ArCiano: React.FC<{ t: number; k: number; foge?: boolean }> = ({ t, k, foge }) => (k <= 0.01 ? null : (
  <Svg>{PONTOS.map((p, i) => { const dy = Math.sin(t * 1.3 + p.f) * 9, dx = Math.cos(t * 0.9 + p.f) * 7, sai = foge ? (1 - k) * (p.x < 540 ? -700 : 700) : 0; return <circle key={i} cx={p.x + dx + sai} cy={p.y + dy} r={p.s * (foge ? 1 : Math.min(1, k * 1.4 - (i % 5) * 0.08))} fill={CIANO} stroke={CIANO_S} strokeWidth={3} opacity={Math.min(1, k * 1.5)} />; })}</Svg>
));

// ---------- a constante: mesa + copo no centro exato (540, 960) ----------
const COPO = { x: 540, topo: 810, base: 1108, lt: 112, lb: 90 };
export const MesaCopo: React.FC = () => {
  const t = useT(), nivel = nivelCopo(t), ciano = cianoCopo(t), corte = t >= M.toda && t < PLANOS.p13, blur = desfoqueCopo(t), acende = pulso(t, M.oxigenio10, 0.5);
  const { x, topo, base, lt, lb } = COPO, alt = base - topo, yAgua = base - 8 - (alt - 60) * nivel, larg = (y: number) => mix(lb, lt, (base - y) / alt);
  const agua = ciano ? CIANO : "#E4E2D2", borda = ciano ? CIANO_S : "#B9B5A2";
  return (
    <AbsoluteFill>
      <Svg>
        <path d={`M30 ${MESA} H1050 L1300 1600 H-220 Z`} fill={MADEIRA} /><path d={`M-220 1600 H1300 V1930 H-220 Z`} fill={MADEIRA_S} />
        <Traco pts={[[30, MESA], [540, MESA + 3], [1050, MESA]]} w={10} seed="mesaT" /><Traco pts={[[-220, 1600], [540, 1606], [1300, 1600]]} w={10} seed="mesaF" />
        {[250, 540, 830].map((px, i) => <Traco key={i} pts={[[px, MESA + 14], [540 + (px - 540) * 1.5, 1590]]} w={4} seed={`tab${i}`} opacidade={0.35} />)}
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-200 + i * 140} y1={1610} x2={-240 + i * 140} y2={1920} stroke={N.tinta} strokeWidth={3} opacity={0.25} />)}
        <path d={poli(circ(x + 30, base + 16, 150, 20, 22))} fill={N.tinta} opacity={0.28} />
      </Svg>
      <AbsoluteFill style={{ filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined }}><Svg>
        <path d={`M${x - lt} ${topo} L${x - lb} ${base} H${x + lb} L${x + lt} ${topo} Z`} fill={N.papelL} opacity={0.5} />
        {nivel > 0.02 ? <><path d={`M${x - larg(yAgua) + 7} ${yAgua} L${x - lb + 6} ${base - 8} H${x + lb - 6} L${x + larg(yAgua) - 7} ${yAgua} Z`} fill={agua} /><path d={poli(circ(x, yAgua, larg(yAgua) - 8, 18, 9))} fill={ciano ? CIANO_L : BRANCO} stroke={borda} strokeWidth={4} /></> : null}
        {corte && nivel > 0.02 ? Array.from({ length: 16 }, (_, i) => { const px = x - 62 + (i % 4) * 42 + ((Math.floor(i / 4) % 2) * 14), py = yAgua + 38 + Math.floor(i / 4) * 52; return py < base - 30 ? <g key={i}><circle cx={px} cy={py} r={15} fill={CIANO_L} stroke={N.tinta} strokeWidth={3.5} /><circle cx={px - 15} cy={py - 12} r={6} fill={BRANCO} stroke={N.tinta} strokeWidth={3} /><circle cx={px + 15} cy={py - 12} r={6} fill={BRANCO} stroke={N.tinta} strokeWidth={3} /></g> : null; }) : null}
        <Traco pts={[[x - lt, topo], [x - lb, base], [x + lb, base], [x + lt, topo]]} w={10} seed="copo" suave={false} /><Traco pts={circ(x, topo, lt, 20, 12)} w={7} seed="copoB" />
        <Traco pts={[[x - lt + 26, topo + 40], [x - lb + 22, base - 50]]} w={9} seed="copoL" cor={BRANCO} opacidade={0.9} />
        {corte ? <Traco pts={[[x - lt - 26, topo - 16], [x - lb - 22, base + 12]]} w={6} seed="corteL" cor={N.tinta} /> : null}
        {acende > 0 ? Array.from({ length: 10 }, (_, i) => { const a = Math.PI + (i / 9) * Math.PI, r0 = 150, r1 = 150 + 70 * (1 - acende); return <Traco key={i} pts={[[x + Math.cos(a) * r0, 960 + Math.sin(a) * r0 * 1.25], [x + Math.cos(a) * r1, 960 + Math.sin(a) * r1 * 1.25]]} w={9} seed={`ac${i}`} cor={N.ocre} opacidade={acende} />; }) : null}
      </Svg></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- o rosto (frame 0 e loop) ----------
const Mao: React.FC<{ lado: -1 | 1; aperta: number }> = ({ lado, aperta }) => {
  const cx = 540 + lado * (438 - 16 * aperta);
  return (<g transform={`translate(${cx} 660) scale(${lado} 1)`}>
    <path d="M-150 520 L-120 120 Q-150 -40 -70 -160 Q-10 -230 60 -150 Q110 -60 90 100 L120 520 Z" fill={PELE} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" />
    {[-70, -20, 30].map((dx, i) => <Traco key={i} pts={[[dx, -110 + Math.abs(i - 1) * 26], [dx - 8, 40]]} w={6} seed={`dedo${lado}${i}`} opacidade={0.7} />)}
    {Array.from({ length: 7 }, (_, i) => <line key={i} x1={-110 + i * 26} y1={200} x2={-130 + i * 26} y2={500} stroke={PELE_S} strokeWidth={5} opacity={0.6} />)}
  </g>);
};
const Rosto: React.FC<{ t: number; e: number; aperta: number }> = ({ t, e, aperta }) => (
  <AbsoluteFill style={{ transformOrigin: "540px 700px", transform: `scale(${1 + 0.05 * e + 0.012 * Math.sin(t * 3)})` }}>
    <Svg><path d="M120 1120 Q160 960 380 930 H700 Q920 960 960 1120 Z" fill={N.papelS} stroke={N.tinta} strokeWidth={10} /><path d="M440 800 H640 V960 H440 Z" fill={PELE_S} stroke={N.tinta} strokeWidth={8} /></Svg>
    <Peca n="ecu_fig5_espanto" x={540} y={650 + Math.sin(t * 9) * 2 * aperta} sx={1.3} sy={1.3} />
    <Svg><Mao lado={-1} aperta={aperta} /><Mao lado={1} aperta={aperta} /></Svg>
  </AbsoluteFill>
);
export const P01: React.FC = () => {
  const t = useT(), e = punch(t, M.planeta, 0.7), aperta = rampa(t, M.inteiro - 0.1, M.inteiro + 0.15, EASE_OUT_EXPO);
  return (<Fundo cor={N.papel}><Hach /><Rosto t={t} e={e + t * 0.15} aperta={aperta} /><ArCiano t={t} k={cianoAr(t)} foge={t >= M.some} /></Fundo>);
};
export const P19: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p19, DURACAO / FPS, Easing.out(Easing.quad)), e = punch(t, M.perceber, 0.6) * (1 - k);
  const r = rnd(5);
  return (
    <Fundo cor={BRANCO}>
      <Svg>{Array.from({ length: 26 }, (_, i) => { const x = -40 + i * 46 + r() * 20, h = 20 + r() * 90, w = 40 + r() * 70; return <path key={i} d={`M${x} ${MESA} L${x + r() * 14} ${MESA - h} L${x + w * 0.6} ${MESA - h * (0.5 + r() * 0.6)} L${x + w} ${MESA} Z`} fill={i % 3 ? "#B5A27C" : "#8E7B5E"} stroke={N.tinta} strokeWidth={5} strokeLinejoin="round" />; })}</Svg>
      <Rosto t={t} e={e + (1 - k) * 0.3} aperta={1} /><ArCiano t={t} k={1} />
    </Fundo>
  );
};

// ---------- L2: os olhos; L3: a orelha ----------
export const P02: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p02, PLANOS.p03, (x) => x), sobe = rampa(t, M.ar2, M.ar2 + 0.5, EASE_OUT_EXPO), e = punch(t, M.fino, 0.6), seta = rampa(t, M.mais, M.mais + 0.2, EASE_OUT_EXPO);
  return (
    <Fundo cor={PELE}>
      <AbsoluteFill style={{ transformOrigin: "540px 650px", transform: `scale(${1.0 + 0.05 * k + 0.07 * e})` }}>
        <Peca n="macro_olhos5_espanto" x={540 + Math.sin(t * 7) * 3} y={600} sx={0.95} sy={0.95} />
        <Svg>
          {Array.from({ length: 13 }, (_, i) => { const x = 90 + i * 76, h = (90 + (i % 4) * 46) * sobe; return h > 2 ? <Traco key={i} pts={[[x, 418 - (i % 3) * 14], [x + Math.sin(t * 6 + i) * 10, 418 - h * 0.5], [x + (i % 2 ? 14 : -14), 418 - h]]} w={13} seed={`fio${i}`} cor={PELE_S} /> : null; })}
          {seta > 0 ? [170, 400, 680, 910].map((x, i) => <g key={i} opacity={seta}><Traco pts={[[x, 1010], [x, 1010 - 110 * seta]]} w={11} seed={`ps${i}`} /><Traco pts={[[x - 26, 940 - 110 * seta + 110], [x, 1010 - 110 * seta - 14], [x + 26, 940 - 110 * seta + 110]].map(([a, b]) => [a, b - 70 * seta] as Pt)} w={11} seed={`psb${i}`} suave={false} /></g>) : null}
        </Svg>
      </AbsoluteFill>
    </Fundo>
  );
};
export const P03: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p03, PLANOS.p04, (x) => x), e = punch(t, M.estalam, 0.5), onda = (em: number) => (t - em) / 0.7, av = rampa(t, M.aviao3, PLANOS.p04, Easing.out(Easing.quad));
  return (
    <Fundo cor={PELE}>
      <AbsoluteFill style={{ transformOrigin: "540px 640px", transform: `scale(${1.02 + 0.05 * k + 0.08 * e})` }}><Svg>
        <path d="M-40 -40 H1120 V330 Q760 420 520 330 Q260 250 -40 420 Z" fill={PELE_S} stroke={N.tinta} strokeWidth={10} />{Array.from({ length: 12 }, (_, i) => <Traco key={i} pts={[[40 + i * 90, 60], [70 + i * 90, 300 - (i % 3) * 30]]} w={7} seed={`cb3${i}`} opacidade={0.5} />)}
        <path d="M430 400 Q330 420 330 600 Q330 760 440 900 Q520 980 610 900 Q660 850 640 780 Q740 700 740 560 Q740 400 600 380 Q500 370 430 400 Z" fill={PELE} stroke={N.tinta} strokeWidth={12} strokeLinejoin="round" />
        <Traco pts={[[440, 470], [400, 600], [450, 760], [520, 840]]} w={10} seed="or1" /><Traco pts={[[600, 460], [660, 560], [620, 700], [540, 720], [520, 640]]} w={10} seed="or2" /><path d={poli(circ(552, 650, 30, 16, 40))} fill={N.tinta} />
        {[M.ouvidos, M.subindo].map((em, j) => { const q = onda(em); return q >= 0 && q <= 1 ? [0, 1, 2].map((i) => { const x = -60 + q * 1200 - i * 70; return <Traco key={`${j}${i}`} pts={[[x + 60, 380], [x, 640], [x + 60, 960]]} w={14 - i * 3} seed={`on3${j}${i}`} cor={N.ocre} opacidade={0.9 - i * 0.25} />; }) : null; })}
        {e > 0.02 ? Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.3; return <Traco key={i} pts={[[552 + Math.cos(a) * 70, 650 + Math.sin(a) * 80], [552 + Math.cos(a) * (110 + 60 * e), 650 + Math.sin(a) * (120 + 60 * e)]]} w={10} seed={`es3${i}`} />; }) : null}
      </Svg></AbsoluteFill>
      {t >= M.aviao3 ? <Svg><g transform={`translate(${760 + 190 * av} ${560 - 190 * av}) rotate(-34)`}><path d="M-70 0 L50 -16 L80 0 L50 16 Z M-10 -8 L-40 -60 L-10 -60 L24 -10 Z M-10 8 L-40 60 L-10 60 L24 10 Z M-64 -4 L-86 -30 L-70 -30 L-52 -6 Z" fill={N.tinta} /><Traco pts={[[-90, 0], [-170, 6], [-250, 0]]} w={7} seed="rastro" opacidade={0.6} /></g></Svg> : null}
    </Fundo>
  );
};

// ---------- fogo: vela, fogão, motor (L4–L5, L17) ----------
const ESCURO = "#3A2A1D";
const Chama: React.FC<{ x: number; y: number; e?: number; some?: number; t: number; seed?: string }> = ({ x, y, e = 1, some = 0, t, seed = "ch" }) => {
  const b = 1 - some, osc = Math.sin(t * 17 + x) * 6;
  if (b <= 0.02) return null;
  return (<g transform={`translate(${x} ${y - 150 * some}) scale(${e * (0.5 + 0.5 * b)} ${e * b})`}>
    <path d={`M0 0 Q-58 -60 -34 -130 Q-10 -190 ${osc} -250 Q46 -180 40 -120 Q62 -60 0 0 Z`} fill={N.ocre} stroke={N.tinta} strokeWidth={8 / e} strokeLinejoin="round" /><path d={`M0 -8 Q-28 -50 -10 -100 Q${osc * 0.5} -130 6 -160 Q28 -100 22 -70 Q30 -30 0 -8 Z`} fill={N.ocreL} /><Traco pts={[[0, 0], [2, 26]]} w={7} seed={seed} />
  </g>);
};
const Vela: React.FC<{ x: number; t: number; some: number; fumaca: number; e?: number }> = ({ x, t, some, fumaca, e = 1 }) => (
  <g transform={`translate(${x} ${MESA}) scale(${e})`}>
    <path d="M-36 -230 H36 V0 H-36 Z" fill={N.papelL} stroke={N.tinta} strokeWidth={9} /><Traco pts={[[-14, -220], [-20, -150], [-12, -120]]} w={6} seed="cera" opacidade={0.6} />{Array.from({ length: 6 }, (_, i) => <line key={i} x1={8 + i * 5} y1={-220} x2={2 + i * 5} y2={-10} stroke={N.tintaL} strokeWidth={2.5} opacity={0.3} />)}
    <Chama x={0} y={-256} t={t} some={some} />
    {fumaca > 0 ? [0, 1].map((i) => { const q = (fumaca * 1.2 + i * 0.4) % 1.2; return <Traco key={i} pts={[[0, -262], [16, -320 - q * 120], [-14, -380 - q * 160], [10, -440 - q * 200]]} w={8} seed={`fm${i}`} cor={N.papelS} opacidade={Math.max(0, 0.9 - q * 0.7)} />; }) : null}
  </g>
);
export const P04: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p04, PLANOS.p05, (x) => x), some = rampa(t, M.fogo4, M.apaga + 0.1, Easing.in(Easing.quad)), apagou = t >= M.apaga + 0.1, treme = t >= M.dois ? Math.sin(t * 40) * 4 * (1 - some) : 0;
  const outras: [number, number, number, number][] = [[760, 600, 0.42, M.mundo4], [900, 720, 0.34, M.mundo4 + 0.12], [660, 760, 0.3, M.apaga - 0.1], [840, 480, 0.26, M.apaga]];
  return (
    <Fundo cor={apagou ? "#241811" : ESCURO}>
      <AbsoluteFill style={{ transformOrigin: "250px 800px", transform: `scale(${1.02 + 0.04 * k + 0.05 * punch(t, M.apaga, 0.5)})` }}>
        <Hach op={0.3} cor={N.tintaS} passo={30} />
        <Svg>
          {!apagou ? <path d={poli(circ(250 + treme, 800, 330, 24, 300))} fill="#5A422C" opacity={(1 - some) * 0.9} /> : null}
          <path d="M600 800 H1000 V830 H600 Z" fill={N.tintaL} stroke={N.tinta} strokeWidth={6} />
          {t >= M.todo ? outras.map(([x, y, e, fim], i) => <g key={i} opacity={rampa(t, M.todo + i * 0.05, M.todo + i * 0.05 + 0.1, EASE_OUT_EXPO)}><path d={`M${x - 16} ${y} H${x + 16} V${y + 60} H${x - 16} Z`} fill={N.papelS} stroke={N.tinta} strokeWidth={5} /><Chama x={x} y={y} e={e} t={t} some={rampa(t, fim, fim + 0.18)} seed={`o${i}`} /></g>) : null}
          <g transform={`translate(${treme} 0)`}><Vela x={250} t={t} some={some} fumaca={apagou ? t - M.apaga : 0} e={1.25} /></g>
        </Svg>
      </AbsoluteFill>
    </Fundo>
  );
};
export const P05: React.FC = () => {
  const t = useT(), n = t < M.fogao - 2 / FPS ? 0 : t < M.motor - 2 / FPS ? 1 : 2, de = [PLANOS.p05, M.fogao - 2 / FPS, M.motor - 2 / FPS][n], g = t - de, s = 1.03 + 0.1 * g;
  if (n === 0) return (<Fundo cor="#241811"><AbsoluteFill style={{ transformOrigin: "300px 760px", transform: `scale(${s})` }}><Hach op={0.3} cor={N.tintaS} passo={30} /><Svg><Vela x={300} t={t} some={1} fumaca={0.4 + g} e={1.7} /><Traco pts={[[300, MESA - 440], [304, MESA - 470]]} w={10} seed="pavio" cor={N.ferrugem} opacidade={Math.max(0, 1 - g * 3)} /></Svg></AbsoluteFill></Fundo>);
  if (n === 1) { const off = rampa(t, M.fogao + 0.2, M.fogao + 0.34); return (
    <Fundo cor="#C9B48A"><AbsoluteFill style={{ transformOrigin: "780px 700px", transform: `scale(${s})` }}><Hach /><Svg>
      <path d="M420 560 H1120 V1110 H420 Z" fill={N.papelS} stroke={N.tinta} strokeWidth={10} /><path d={poli(circ(780, 760, 250, 26, 96))} fill={N.tintaL} stroke={N.tinta} strokeWidth={9} /><path d={poli(circ(780, 760, 150, 22, 56))} fill={N.tinta} />
      {[0, 1, 2, 3].map((i) => <Traco key={i} pts={[[780 + Math.cos(i * 1.57) * 150, 760 + Math.sin(i * 1.57) * 56], [780 + Math.cos(i * 1.57) * 270, 760 + Math.sin(i * 1.57) * 104]]} w={12} seed={`gr${i}`} />)}
      {Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2; return <Chama key={i} x={780 + Math.cos(a) * 196} y={760 + Math.sin(a) * 74} e={0.36 + 0.06 * Math.sin(a)} t={t + i} some={c01(off * 1.6 - (i / 11) * 0.6)} seed={`bq${i}`} />; })}
      <path d={poli(circ(560, 1010, 44))} fill={N.tintaL} stroke={N.tinta} strokeWidth={8} /><Traco pts={[[560, 1010], [560 + 30 * (1 - off), 980]]} w={9} seed="botao" cor={N.papelL} />
    </Svg></AbsoluteFill></Fundo>); }
  const para = rampa(t, M.carro, M.carro + 0.25), anda = (t - de) * 520 * (1 - para * 0.5) - para * 60, giro = (t - de) * 700 * (1 - para);
  return (
    <Fundo cor={N.papel}><AbsoluteFill style={{ transformOrigin: "540px 760px", transform: `scale(${s})` }}><Hach /><Svg>
      <path d={`M-100 960 H1200 V${MESA + 10} H-100 Z`} fill="#B5A27C" /><Traco pts={[[-100, 960], [540, 964], [1180, 960]]} w={8} seed="rua5" />
      {[0, 1, 2, 3, 4].map((i) => <Traco key={i} pts={[[((i * 300 - anda * 2) % 1500 + 1500) % 1500 - 200, 1030], [((i * 300 - anda * 2) % 1500 + 1500) % 1500 - 80, 1030]]} w={9} seed={`fx${i}`} cor={N.papelL} />)}
      <g transform={`translate(${200 + anda} ${900 + Math.sin(t * 30) * 3 * (1 - para)})`}>
        <path d="M-260 0 L-240 -90 L-130 -100 L-70 -190 L150 -190 L230 -100 L330 -80 L350 0 Z" fill={N.papelS} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" /><path d="M-50 -176 L130 -176 L196 -104 L-104 -104 Z" fill={N.tintaL} stroke={N.tinta} strokeWidth={7} />
        {[-150, 230].map((wx) => <g key={wx} transform={`rotate(${giro} ${wx} 10)`}><path d={poli(circ(wx, 10, 62))} fill={N.tinta} /><Traco pts={[[wx - 40, 10], [wx + 40, 10]]} w={10} seed={`rd${wx}`} cor={N.papelS} /><Traco pts={[[wx, -30], [wx, 50]]} w={10} seed={`rd2${wx}`} cor={N.papelS} /></g>)}
        {para < 0.6 ? [0, 1, 2].map((i) => { const q = ((t * 4 + i * 0.33) % 1); return <path key={i} d={poli(circ(-290 - q * 120, -30 - q * 40, 16 + q * 26))} fill={N.papelL} stroke={N.tinta} strokeWidth={5} opacity={(1 - q) * (1 - para)} />; }) : <><Traco pts={[[250, -220], [290, -270]]} w={10} seed="x5a" cor={N.ferrugem} /><Traco pts={[[290, -220], [250, -270]]} w={10} seed="x5b" cor={N.ferrugem} /></>}
      </g>
    </Svg></AbsoluteFill></Fundo>
  );
};
export const P17: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p17, PLANOS.p18, (x) => x), azul = t < M.ar17 ? 0 : t < M.ar17 + 0.12 ? 1 : t < M.volta17 ? 2 : 3, acende = rampa(t, M.fogo17, M.fogo17 + 0.2, EASE_OUT_EXPO), cresce = rampa(t, M.volta17b, M.volta17b + 0.2, EASE_OUT_EXPO), r = rnd(31);
  return (
    <Fundo cor={[CHUMBO, "#7C7F84", "#93A2B2", AZUL][azul]}>
      <AbsoluteFill style={{ transformOrigin: "300px 800px", transform: `scale(${1.02 + 0.05 * k + 0.05 * punch(t, M.volta17b, 0.5)})` }}><Svg>
        {Array.from({ length: 24 }, (_, i) => { const x = -40 + i * 50 + r() * 20, h = 16 + r() * 70, w = 40 + r() * 60; return <path key={i} d={`M${x} ${MESA} L${x + 8} ${MESA - h} L${x + w * 0.6} ${MESA - h * 0.6} L${x + w} ${MESA} Z`} fill={i % 3 ? "#8E7B5E" : "#6E5E4C"} stroke={N.tinta} strokeWidth={5} strokeLinejoin="round" />; })}
        <Vela x={300} t={t} some={1 - acende * (0.6 + 0.4 * cresce)} fumaca={0} e={1.25} />
        {acende > 0 && acende < 1 ? Array.from({ length: 7 }, (_, i) => { const a = Math.PI + (i / 6) * Math.PI; return <Traco key={i} pts={[[300 + Math.cos(a) * 40, MESA - 330 + Math.sin(a) * 40], [300 + Math.cos(a) * (60 + 70 * acende), MESA - 330 + Math.sin(a) * (60 + 70 * acende)]]} w={8} seed={`fa${i}`} cor={N.ocre} />; }) : null}
      </Svg></AbsoluteFill>
      <ArCiano t={t} k={1} />
    </Fundo>
  );
};

// ---------- L6: a Terra de noite, as luzes de fogo apagando ----------
const LUZES: [number, number][] = [[40, -74], [34, -118], [19, -99], [-23, -46], [-34, -58], [4, -74], [51, 0], [48, 2], [41, 12], [52, 13], [40, -4], [55, 37], [30, 31], [6, 3], [-26, 28], [-1, 37], [9, 39], [24, 46], [28, 77], [19, 73], [13, 80], [23, 90], [39, 116], [31, 121], [22, 114], [35, 139], [37, 127], [14, 121], [-6, 107], [1, 104], [-34, 151], [-38, 145], [44, -80], [45, -93], [30, -95], [-12, -77], [10, -67], [60, 30], [50, 30], [33, 44]];
export const P06: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p06, PLANOS.p07, (x) => x), v = { lat: 18, lon: 10 - 60 * k }, apaga = rampa(t, M.chama, M.terra, (x) => x), g = React.useMemo(() => new THREE.CircleGeometry(1, 12), []);
  return (
    <Cena cam={cam3({ dist: 60 - 4 * k, giro: -0.12 + 0.2 * k, elev: 0.05, e: punch(t, M.terra, 0.5), sobe: 360 })} fundo={N.tintaS} luz={[0.5, 0.25, -1]} atras={<Svg>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 211 + t * 12) % 1080} cy={(i * 367) % 1080} r={2 + (i % 3)} fill={N.papelS} opacity={0.4} />)}</Svg>}>
      <GloboNanquim raio={5} lat={v.lat} lon={v.lon} />
      {LUZES.map(([la, lo], i) => { const viva = ((i * 37) % LUZES.length) / LUZES.length > apaga * 1.1 - 0.05; const p = new THREE.Vector3(...pontoGlobo(la, lo, 5.12, v.lat, v.lon)), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize()); return viva ? <mesh key={i} geometry={g} position={p} quaternion={q} scale={0.2 + (i % 3) * 0.05}><meshBasicMaterial color={i % 2 ? N.ocre : N.ocreL} /></mesh> : null; })}
    </Cena>
  );
};

// ---------- L7: a turbina parando ----------
export const P07: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p07, PLANOS.p08, (x) => x), para = rampa(t, M.ceu7, M.motores, (x) => x), ang = (() => { const d = t - PLANOS.p07, d0 = M.ceu7 - PLANOS.p07, dur = M.motores - M.ceu7, w = 30; if (d <= d0) return w * d; const u = c01((d - d0) / dur); return w * d0 + w * dur * (u - (u * u) / 2); })();
  const g = React.useMemo(() => ({ cil: new THREE.CylinderGeometry(1, 1, 1, 30, 1, true), disco: new THREE.CircleGeometry(1, 30), cone: new THREE.ConeGeometry(1, 1, 20), caixa: new THREE.BoxGeometry(1, 1, 1), anel: new THREE.TorusGeometry(1, 0.09, 10, 36) }), []);
  return (
    <Cena cam={cam3({ centro: [0, 0, 0.6], dist: 15 - 1.5 * k, giro: 0.5 - 0.3 * k, elev: 0.08, e: punch(t, M.motores, 0.5), sobe: 340 })} fundo={AZUL} luz={[-0.4, 0.8, 0.6]} atras={<Svg>{Array.from({ length: 9 }, (_, i) => { const x = 1300 - ((t * (500 + i * 60) * (1 - 0.25 * para) + i * 190) % 1700), y = 400 + ((i * 97) % 640); return <Traco key={i} pts={[[x, y], [x + 200, y + 4]]} w={10} seed={`nv7${i}`} cor={BRANCO} opacidade={0.8} />; })}</Svg>}>
      <Solido geo={g.caixa} cor={N.papelS} contorno={0.06} pos={[-3.4, 1.9, -2.6]} rot={[0.04, 0, -0.06]} esc={[12, 0.36, 3.6]} />
      <Solido geo={g.caixa} cor={N.papelS} contorno={0.05} pos={[0, 1.5, -1.6]} esc={[0.5, 0.9, 2.2]} />
      <group rotation={[Math.PI / 2, 0, 0]}><Solido geo={g.cil} cor={N.papelL} contorno={0.06} pos={[0, -1.3, 0]} esc={[1.5, 4.6, 1.5]} lado={THREE.DoubleSide} /></group>
      <Solido geo={g.anel} cor={N.tintaL} pos={[0, 0, 1.0]} esc={1.5} sombra={false} /><Solido geo={g.disco} cor={N.tinta} basico pos={[0, 0, 0.7]} esc={1.44} sombra={false} />
      <group position={[0, 0, 0.82]} rotation={[0, 0, -ang]}>{Array.from({ length: 16 }, (_, i) => <group key={i} rotation={[0, 0, (i / 16) * Math.PI * 2]}><Solido geo={g.caixa} cor={i % 4 === 0 ? N.ocre : N.papelS} pos={[0, 0.78, 0]} rot={[0, 0.5, 0]} esc={[0.24, 1.24, 0.05]} sombra={false} /></group>)}</group>
      <Solido geo={g.cone} cor={N.papelL} contorno={0.04} pos={[0, 0, 1.25]} rot={[Math.PI / 2, 0, 0]} esc={[0.42, 0.8, 0.42]} />
    </Cena>
  );
};

// ---------- L8: o céu de dia escurece ----------
const Skyline2D: React.FC<{ desce?: number; cor?: string }> = ({ desce = 0, cor = N.tinta }) => { const r = rnd(77); return (<g transform={`translate(0 ${desce})`}>{Array.from({ length: 16 }, (_, i) => { const x = -20 + i * 72, h = 70 + r() * 250, w = 56 + r() * 30; return <path key={i} d={`M${x} ${MESA + 4} V${MESA - h} H${x + w} V${MESA + 4} Z`} fill={cor} />; })}</g>); };
export const P08: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p08, PLANOS.p09, (x) => x), passo = t < M.ceu8 ? 0 : t < M.dia ? 1 : t < M.escurece ? 2 : t < M.escurece + 0.3 ? 3 : 4, cores = [AZUL, "#99ABBF", "#858E99", "#70706F", CHUMBO], e = punch(t, M.escurece, 0.5), sol = 1 - 0.55 * rampa(t, M.ceu8, M.escurece + 0.3);
  return (
    <Fundo cor={cores[passo]}>
      <AbsoluteFill style={{ transformOrigin: "540px 600px", transform: `scale(${1.02 + 0.05 * k + 0.05 * e}) translateY(${20 - 40 * k}px)` }}><Svg>
        {passo < 3 ? Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + t * 0.4; return <Traco key={i} pts={[[540 + Math.cos(a) * 130 * sol, 560 + Math.sin(a) * 130 * sol], [540 + Math.cos(a) * 190 * sol, 560 + Math.sin(a) * 190 * sol]]} w={11} seed={`r8${i}`} cor={N.ocreS} opacidade={1 - passo * 0.3} />; }) : null}
        <path d={poli(circ(540, 560, 104 * sol, 26))} fill={passo >= 3 ? BRANCO : N.ocre} stroke={N.tinta} strokeWidth={9} />
        {passo >= 3 ? Array.from({ length: 22 }, (_, i) => <circle key={i} cx={(i * 197) % 1080} cy={380 + ((i * 331) % 560)} r={3 + (i % 3)} fill={BRANCO} opacity={passo === 4 ? 0.9 : 0.4} />) : [0, 1, 2].map((i) => <path key={i} d={poli(circ(200 + i * 330 + t * 14, 760 - i * 110, 120, 20, 34))} fill={BRANCO} stroke={N.tinta} strokeWidth={6} opacity={1 - passo * 0.4} />)}
      </Svg></AbsoluteFill>
      <Svg><Skyline2D desce={18 - 18 * k} /></Svg>
    </Fundo>
  );
};

// ---------- a cidade à beira-mar (L9, L10, L15) ----------
const PREDIOS = (() => { const r = rnd(123); return Array.from({ length: 34 }, (_, i) => ({ x: -13 + (i % 12) * 2.4 + (r() - 0.5) * 0.8, z: -1.5 - Math.floor(i / 12) * 2.6 - r() * 0.8, w: 1.3 + r() * 0.8, h: 1.8 + r() * r() * 6.5, p: 1.2 + r() * 0.7, c: r() })); })();
const CONCRETO = ["#C9B48A", "#B5A27C", "#D3C29D"];
const Cidade3D: React.FC<{ concreto?: number; vidro?: number; mar?: number; cai?: number; t: number }> = ({ concreto = 0, vidro = 0, mar = 0, cai = 0, t }) => {
  const g = React.useMemo(() => ({ caixa: new THREE.BoxGeometry(1, 1, 1), plano: new THREE.PlaneGeometry(1, 1) }), []);
  return (
    <group>
      <mesh geometry={g.plano} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]} scale={[120, 40, 1]}><meshBasicMaterial color="#A8926E" /></mesh>
      <mesh geometry={g.plano} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 14]} scale={[120, 28, 1]}><meshBasicMaterial color={mar > 0.5 ? CIANO : "#6E7C82"} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} geometry={g.plano} rotation={[-Math.PI / 2, 0, 0]} position={[((i * 7.3 + t * 0.8) % 40) - 20, -0.1, 1.5 + (i % 5) * 2.2]} scale={[3 + (i % 3), 0.09, 1]}><meshBasicMaterial color={mar > 0.5 ? CIANO_L : N.papelS} /></mesh>)}
      <Solido geo={g.caixa} cor="#8E7B5E" contorno={0.03} pos={[0, -0.05, 0.25]} esc={[60, 0.3, 0.6]} />
      {PREDIOS.map((b, i) => {
        const h = b.h * (1 - 0.94 * cai), y = h / 2;
        return (
          <group key={i} position={[b.x + (cai > 0 && cai < 1 ? Math.sin(t * 60 + i) * 0.05 : 0), 0, b.z]}>
            <Solido geo={g.caixa} cor={CONCRETO[i % 3]} contorno={0.04} pos={[0, y, 0]} esc={[b.w, h, b.p]} />
            {cai < 0.5 ? Array.from({ length: Math.max(1, Math.floor(b.h / 1.1)) }, (_, j) => <mesh key={j} geometry={g.plano} position={[0, 0.7 + j * 1.05, b.p / 2 + 0.03]} scale={[b.w * 0.76, 0.5, 1]}><meshBasicMaterial color={vidro > 0.5 ? CIANO : "#6E5E4C"} /></mesh>) : null}
            {concreto > 0.5 && cai < 0.5 ? <><mesh geometry={g.plano} rotation={[-Math.PI / 2, 0, 0]} position={[0, h + 0.03, 0]} scale={[b.w * 0.8, b.p * 0.8, 1]}><meshBasicMaterial color={CIANO} /></mesh><mesh geometry={g.plano} position={[0, 0.22, b.p / 2 + 0.04]} scale={[b.w, 0.3, 1]}><meshBasicMaterial color={CIANO} /></mesh><mesh geometry={g.plano} rotation={[0, Math.PI / 2, 0]} position={[b.w / 2 + 0.04, y, 0]} scale={[b.p * 0.3, h * 0.92, 1]}><meshBasicMaterial color={CIANO} /></mesh></> : null}
          </group>
        );
      })}
    </group>
  );
};
export const P09: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p09, PLANOS.p10, (x) => x), sai = rampa(t, M.tudo - 0.1, M.ainda + 0.2, EASE_OUT_EXPO), claro = t >= M.ainda;
  return (
    <Cena cam={cam3({ centro: [0, 2.2, -2], dist: 13 * (46 / 13) ** sai - 2 * k * sai, giro: 0.3 - 0.36 * k, elev: 0.1 + 0.08 * sai, sobe: 330 })} fundo={claro ? "#77746F" : CHUMBO} sobre={<Svg>{!claro ? Array.from({ length: 14 }, (_, i) => <line key={i} x1={0} y1={380 + i * 50} x2={1080} y2={380 + i * 50} stroke={BRANCO} strokeWidth={3} opacity={0.22} />) : null}</Svg>}>
      <Cidade3D t={t} />
    </Cena>
  );
};
export const P10: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p10, PLANOS.p11, (x) => x), e = punch(t, M.oxigenio10, 0.4) + punch(t, M.coisas, 0.4);
  return (<Cena cam={cam3({ centro: [0, 2.2, -2], dist: 44 - 8 * k, giro: -0.06 - 0.3 * k, elev: 0.18, e, sobe: 330 })} fundo="#77746F"><Cidade3D t={t} concreto={t >= M.tambem ? 1 : 0} vidro={t >= M.dentro ? 1 : 0} mar={t >= M.coisas ? 1 : 0} /></Cena>);
};
export const P15: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p15, PLANOS.p16, (x) => x), cai = rampa(t, M.caem, M.caem + 0.36, Easing.in(Easing.quad)), tremor = (t >= M.predios15 && t < M.caem ? 0.04 : pulso(t, M.caem + 0.3, 0.5) * 0.3) * Math.sin(t * 70);
  return (
    <Cena cam={cam3({ centro: [0, 2.4 + tremor, -2], dist: 30 - 3 * k, giro: 0.24 - 0.3 * k, elev: 0.05, e: punch(t, M.caem, 0.5), sobe: 330 })} fundo="#77746F">
      <Cidade3D t={t} cai={cai} />
      {cai > 0.4 ? <group position={[0, 0.6 + 2.2 * rampa(t, M.caem + 0.2, PLANOS.p16, Easing.out(Easing.quad)), -3]}><NuvensNanquim queda={0} altura={2.4} raio={15} furo={0.5} n={70} tamanho={0.42 + 0.3 * rampa(t, M.juntos, PLANOS.p16)} cores={["#B5A27C", "#C9B48A", "#8E7B5E"]} corContorno={N.tintaL} seed={21} /></group> : null}
    </Cena>
  );
};

// ---------- L11–L12: a molécula de água ----------
export const P11: React.FC = () => {
  const t = useT(), mol = t < PLANOS.p12 ? rampa(t, PLANOS.p11, PLANOS.p12, (x) => x) : 1, d12 = t - (M.sobra12 + 0.05), some = t >= PLANOS.p12 ? rampa(t, M.sobra12 + 0.05, M.sobra12 + 0.2) : 0, sobe = t >= M.hidrogenio ? (t - M.hidrogenio) * 5.5 : 0, aceso = t >= M.oxigenio11;
  const g = React.useMemo(() => ({ bola: new THREE.SphereGeometry(1, 30, 22), lig: new THREE.CylinderGeometry(0.16, 0.16, 1, 12) }), []), a = (52.25 * Math.PI) / 180, e = punch(t, M.oxigenio11, 0.5) + punch(t, M.sobra12 + 0.05, 0.4);
  return (
    <Cena cam={cam3({ centro: [0, 0.2 + sobe * 0.25, 0], dist: 19 - 1.2 * mol, giro: -0.5 + 0.9 * mol + (t >= PLANOS.p12 ? 0.2 * (t - PLANOS.p12) : 0), elev: 0.16, e, sobe: 400 })} fundo={N.papel} atras={<Hach />}>
      {some < 1 ? <group scale={1 - some}><Solido geo={g.bola} cor={aceso ? CIANO : N.papelS} contorno={0.05} esc={1.35} /></group> : null}
      {[-1, 1].map((l) => { const x = Math.sin(a) * 2.05 * l, y = -Math.cos(a) * 2.05; return (
        <group key={l}>
          {some < 0.5 ? <group position={[x / 2, y / 2, 0]} rotation={[0, 0, l * a]}><Solido geo={g.lig} cor={N.tintaL} esc={[1, 1.5, 1]} sombra={false} /></group> : null}
          <Solido geo={g.bola} cor={BRANCO} contorno={0.045} pos={[x + (sobe > 0 ? Math.sin(t * 9 + l) * 0.25 + l * sobe * 0.2 : 0), y + sobe * (1 + 0.2 * l), 0]} esc={0.72} />
        </group>); })}
      {d12 > 0 && d12 < 0.3 ? null : null}
    </Cena>
  );
};

// ---------- L13: o mar vira vapor de baixo pra cima ----------
export const P13: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p13, PLANOS.p14, (x) => x), vira = rampa(t, M.mar13, PLANOS.p14, Easing.out(Easing.quad)), treme = t >= M.quatro && t < M.mar13 ? Math.sin(t * 50) * 0.04 : 0;
  const g = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  return (
    <Cena cam={cam3({ centro: [0, 1.5 + 3 * vira + treme, -6], dist: 26 + 6 * vira, giro: -0.1 + 0.2 * k, elev: 0.12, e: punch(t, M.sobe, 0.6), sobe: 300 })} fundo="#77746F">
      <mesh geometry={g} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, -10]} scale={[160, 80, 1]}><meshBasicMaterial color="#8E7B5E" /></mesh>
      {vira < 0.96 ? <mesh geometry={g} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.1 * vira, -10]} scale={[160, 80, 1]}><meshBasicMaterial color={vira > 0.02 ? CIANO_L : CIANO} /></mesh> : null}
      {vira < 0.5 ? Array.from({ length: 14 }, (_, i) => <mesh key={i} geometry={g} rotation={[-Math.PI / 2, 0, 0]} position={[((i * 9.1 + t * 1.6) % 60) - 30, 0.02 - 2.1 * vira, 6 - (i % 7) * 4.4]} scale={[4 + (i % 3) * 2, 0.12, 1]}><meshBasicMaterial color={BRANCO} /></mesh>) : null}
      {vira > 0 ? <group position={[0, -1 + 11 * vira, -8]}><NuvensNanquim queda={t * 6} altura={4 + 14 * vira} raio={30} furo={0.5} n={150} tamanho={0.5 + 0.5 * vira} cores={[BRANCO, N.papelL, "#E4E2D2"]} corContorno={N.papelS} seed={13} /></group> : null}
    </Cena>
  );
};

// ---------- L14: o concreto solta, o vidro vira pó ----------
const BLOCOS = (() => { const r = rnd(9), out: { x: number; y: number; z: number; a: number; d: number }[] = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 2; x++) for (let z = 0; z < 2; z++) out.push({ x: (x - 0.5) * 0.9, y: 0.45 + y * 0.9, z: (z - 0.5) * 0.9, a: r(), d: r() }); return out; })();
const GRAOS = (() => { const r = rnd(4); return Array.from({ length: 110 }, () => ({ x: (r() - 0.5) * 3.2, y: 1 + r() * 5.6, a: r(), b: r() })); })();
export const P14: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p14, PLANOS.p15, (x) => x), racha = rampa(t, M.concreto, M.solta), solta = t >= M.solta ? t - M.solta : -1, embaca = t >= M.vidro, areia = t >= M.vira ? t - M.vira : -1;
  const g = React.useMemo(() => ({ caixa: new THREE.BoxGeometry(1, 1, 1), plano: new THREE.PlaneGeometry(1, 1), cone: new THREE.ConeGeometry(1, 1, 16) }), []);
  return (
    <Cena cam={cam3({ centro: [0, 3.6, 0], dist: 27 - 2 * k, giro: -0.22 + 0.4 * k, elev: 0.08, e: punch(t, M.solta, 0.4) + punch(t, M.po, 0.5), sobe: 300 })} fundo="#77746F">
      <mesh geometry={g.plano} rotation={[-Math.PI / 2, 0, 0]} scale={[80, 40, 1]}><meshBasicMaterial color="#A8926E" /></mesh>
      <group position={[-2.5, 0, 0]}>
        {BLOCOS.map((b, i) => { const cai = solta < 0 ? 0 : Math.max(0, solta - b.d * 0.35), y = Math.max(0.3, b.y - cai * cai * 16 * (0.6 + b.a)), fora = cai > 0 ? Math.min(1, cai * 3) : 0; return <Solido key={i} geo={g.caixa} cor={CONCRETO[i % 3]} contorno={0.035} pos={[b.x + (b.x > 0 ? 1 : -1) * fora * (0.6 + b.a * 1.4) + (racha > 0 && solta < 0 ? Math.sin(t * 60 + i) * 0.02 * racha : 0), y, b.z + (b.a - 0.5) * fora * 2]} rot={[fora * b.a * 3, fora * b.d * 2, fora * 1.5 * (b.a - 0.5)]} esc={[0.86, 0.86, 0.86]} />; })}
        {racha > 0 && solta < 0 ? <Solido geo={g.caixa} cor={N.tinta} basico pos={[0, 4, 0.93]} rot={[0, 0, 0.5]} esc={[0.07, 3.2 * racha, 0.02]} sombra={false} /> : null}
      </group>
      <group position={[2.6, 0, 0]}>
        {[[-1.8, 3.8, 0.3, 7.6], [1.8, 3.8, 0.3, 7.6], [0, 7.5, 3.9, 0.3], [0, 0.15, 3.9, 0.3]].map(([x, y, w, h], i) => <Solido key={i} geo={g.caixa} cor={N.tintaL} contorno={0.04} pos={[x, y, 0]} esc={[w, h, 0.4]} />)}
        {areia < 0 ? <mesh geometry={g.plano} position={[0, 3.8, 0]} scale={[3.3, 7.1, 1]}><meshBasicMaterial color={embaca ? "#D9D3C0" : CIANO_L} side={THREE.DoubleSide} /></mesh> : GRAOS.map((p, i) => { const cai = Math.max(0, areia - p.b * 0.3), y = Math.max(0.12 + (1 - Math.abs(p.x) / 1.8) * 1.1 * p.a, p.y - cai * cai * 18); return <Solido key={i} geo={g.caixa} cor={i % 3 ? "#E2BE74" : "#D3C29D"} pos={[p.x * (1 + 0.3 * Math.min(1, cai)), y, (p.a - 0.5) * 1.6 * Math.min(1, cai * 2)]} esc={0.2} sombra={false} />; })}
        {areia < 0 && !embaca ? <Solido geo={g.caixa} cor={BRANCO} basico pos={[-0.8, 5, 0.03]} rot={[0, 0, 0.5]} esc={[0.12, 2.6, 0.02]} sombra={false} /> : null}
      </group>
    </Cena>
  );
};

// ---------- escombros até o horizonte (L16, L18) ----------
const Escombros: React.FC<{ n?: number; raio?: number; seed?: number }> = ({ n = 520, raio = 60, seed = 3 }) => {
  const itens = React.useMemo(() => { const r = rnd(seed * 911); return Array.from({ length: n }, () => { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * raio; return { x: Math.cos(a) * d, z: Math.sin(a) * d * 0.8 - raio * 0.2, s: 0.25 + r() * r() * 1.6, a: r() * 6, b: r() * 6, t: Math.floor(r() * 3) }; }); }, [n, raio, seed]);
  const geo = React.useMemo(() => new THREE.BoxGeometry(1, 1, 1), []), plano = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const refs = [React.useRef<THREE.InstancedMesh>(null), React.useRef<THREE.InstancedMesh>(null), React.useRef<THREE.InstancedMesh>(null)], casca = React.useRef<THREE.InstancedMesh>(null);
  const porTom = React.useMemo(() => [0, 1, 2].map((k) => itens.filter((x) => x.t === k)), [itens]);
  React.useLayoutEffect(() => {
    const o = new THREE.Object3D(); let j = 0;
    porTom.forEach((lista, k) => { lista.forEach((c, i) => { o.position.set(c.x, c.s * 0.3, c.z); o.rotation.set(c.a * 0.3, c.b, c.a * 0.2); o.scale.set(c.s * 1.4, c.s * 0.6, c.s); o.updateMatrix(); refs[k].current?.setMatrixAt(i, o.matrix); o.scale.set(c.s * 1.4 + 0.09, c.s * 0.6 + 0.09, c.s + 0.09); o.updateMatrix(); casca.current?.setMatrixAt(j++, o.matrix); }); const m = refs[k].current; if (m) m.instanceMatrix.needsUpdate = true; });
    if (casca.current) casca.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <mesh geometry={plano} rotation={[-Math.PI / 2, 0, 0]} scale={[400, 400, 1]}><meshBasicMaterial color="#A8926E" /></mesh>
      <instancedMesh ref={casca} args={[geo, undefined, itens.length]} frustumCulled={false}><meshBasicMaterial color={N.tinta} side={THREE.BackSide} /></instancedMesh>
      {porTom.map((lista, k) => <instancedMesh key={`${k}-${lista.length}`} ref={refs[k]} args={[geo, undefined, lista.length]} frustumCulled={false}><meshToonMaterial color={["#C9B48A", "#B5A27C", "#8E7B5E"][k]} gradientMap={gradiente()} /></instancedMesh>)}
    </group>
  );
};
export const P16: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p16, PLANOS.p17, (x) => x);
  return (<Cena cam={cam3({ centro: [0, 1.2, -6], dist: 30 - 5 * k, giro: -0.16 + 0.26 * k, elev: 0.1, e: punch(t, M.oxigenio16, 0.3), sobe: 300 })} fundo={CHUMBO} sobre={<ArCiano t={t} k={cianoAr(t)} />}><Escombros /></Cena>);
};
export const P18: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p18, PLANOS.p19, (x) => x), sobe = rampa(t, M.nao, M.mar18 + 0.2, Easing.inOut(Easing.cubic)), e = punch(t, M.ceu18, 0.6);
  return (
    <Cena cam={cam3({ centro: [0, 1.2 + 9 * sobe, -8 - 20 * sobe], dist: 30 + 22 * sobe, giro: 0.16 - 0.26 * k, elev: 0.1 + 0.04 * sobe, e, sobe: 300 })} fundo={BRANCO} sobre={<ArCiano t={t} k={1} />}>
      <Escombros />
      <group position={[0, 17, -70]}><NuvensNanquim queda={t * 0.6} altura={13} raio={46} furo={0.5} n={170} tamanho={1.5} cores={[BRANCO, "#E4E2D2", N.papelS]} corContorno={N.tintaL} seed={17} /></group>
    </Cena>
  );
};
/** capa: o rosto de olhos arregalados, mãos nos ouvidos, o ar ainda com oxigênio */
export const CenaCapa: React.FC = () => (<Fundo cor={N.papel}><Hach /><Rosto t={0.4} e={0.5} aperta={1} /><ArCiano t={0.4} k={1} /></Fundo>);
void T;
