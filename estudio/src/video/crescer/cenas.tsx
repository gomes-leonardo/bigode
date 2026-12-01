// Planos do Short "crescer": um por fala (P01..P16). Quarto, cidade, Everest e osso em 3D toon nanquim (kit:
// CenaEspaco/Solido/NuvensNanquim) com a câmera sempre andando; a pessoa (avatar de camiseta verde-limão, a única cor
// viva do vídeo) é o boneco de recorte ancorado em pontos 3D por projetar(). 1 unidade = 1 m no quarto,
// 100 m na cidade e 1 km no Everest.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { CenaEspaco, EASE_IN_OUT, EASE_OUT_EXPO, NANQUIM as N, Solido, Traco, camOrbita, gradiente, projetar, type Cam } from "../../kit";
import { NuvensNanquim } from "../../kit/mundos3d";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { Boneco, type BonecoProps } from "../../longo/Boneco";
import { DURACAO, FPS, M, PLANOS, T, altura, dia, fimDoPlano, relogio, segundos } from "./tempo";

const useT = () => useCurrentFrame() / FPS;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const rampa = (t: number, a: number, b: number, e: (x: number) => number = EASE_IN_OUT) => e(c01((t - a) / (b - a)));
const punch = (t: number, em: number, fica = 0.35) => (t < em ? 0 : t < em + 4 / FPS ? EASE_OUT_EXPO((t - em) / (4 / FPS)) : 1 - (1 - fica) * rampa(t, em + 4 / FPS, em + 0.6));
const pulso = (t: number, em: number, dur = 0.3) => (t < em ? 0 : Math.max(0, 1 - (t - em) / dur) ** 2);
const fovP = (fov: number, e: number) => (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / (1 + 0.12 * e)) * 180) / Math.PI;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const BEGE = "#E3D3AC", BEGE_S = "#CDBA8E", PISO = "#BFA97C", VERDE = "#B9D94A";
const ALT_RIG = 783; // px do rig da sola ao topo da cabeça

const Cena: React.FC<{ cam: Cam; fundo?: string; luz?: Vec3; children?: React.ReactNode; sobre?: React.ReactNode; atras?: React.ReactNode }> = ({ cam, fundo = N.papel, luz = [-0.5, 0.8, 0.6], children, sobre, atras }) => (
  <CenaEspaco nanquim cam={cam} estrelas={0} fundo={fundo} direcaoLuz={luz} fundo2D={atras} camada2D={sobre}>{children}</CenaEspaco>
);
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>;
const Letra: React.FC<{ x: number; y: number; tam: number; children: React.ReactNode; cor?: string; borda?: string; ancora?: "start" | "middle" | "end"; rot?: number }> = ({ x, y, tam, children, cor = N.tinta, borda, ancora = "middle", rot = 0 }) => (
  <text x={x} y={y} fontFamily={FONTE_NANQUIM} fontWeight={700} fontSize={tam} fill={cor} textAnchor={ancora} stroke={borda} strokeWidth={borda ? tam * 0.16 : 0} paintOrder="stroke fill" strokeLinejoin="round" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{children}</text>
);
const circ = (cx: number, cy: number, r: number, n = 22, ry = r): Pt[] => Array.from({ length: n + 1 }, (_, k) => [cx + Math.cos((k / n) * Math.PI * 2) * r, cy + Math.sin((k / n) * Math.PI * 2) * ry] as Pt);
const poli = (pts: Pt[]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";
const cm = (m: number) => m.toFixed(2).replace(".", ",");

/** a pessoa (avatar verde-limão) em pé no ponto `pe` do chão, com `h` de altura (unidades da cena) */
const Pessoa: React.FC<{ cam: Cam; pe: Vec3; h: number; dx?: number; dy?: number } & Partial<BonecoProps>> = ({ cam, pe, h, dx = 0, dy = 0, ...b }) => {
  const p = projetar(cam, pe);
  return <Boneco x={p.x + dx} y={p.y + dy} esc={(h * p.ppu) / ALT_RIG} cab={5} roupa="V" {...b} />;
};
/** cronômetro de tinta com os segundos da história */
const Crono: React.FC<{ x: number; y: number; r: number; valor: string; e?: number; alerta?: boolean }> = ({ x, y, r, valor, e = 0, alerta }) => (
  <Svg><g transform={`translate(${x} ${y}) scale(${1 + 0.12 * e}) translate(${-x} ${-y})`}>
    <path d={`M${x - r * 0.16} ${y - r * 1.26} H${x + r * 0.16} V${y - r * 0.96} H${x - r * 0.16} Z`} fill={N.tinta} /><Traco pts={[[x + r * 0.62, y - r * 0.86], [x + r * 0.8, y - r * 1.04]]} w={r * 0.1} seed="cb" />
    <path d={poli(circ(x, y, r, 30))} fill={N.papelL} /><Traco pts={circ(x, y, r, 30)} w={r * 0.09} seed="cr" />
    {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <line key={k} x1={x + Math.cos(a) * r * 0.8} y1={y + Math.sin(a) * r * 0.8} x2={x + Math.cos(a) * r * 0.9} y2={y + Math.sin(a) * r * 0.9} stroke={N.tinta} strokeWidth={r * 0.035} />; })}
    <Letra x={x} y={y + r * 0.2} tam={r * 0.62} cor={alerta ? N.ferrugem : N.tinta}>{valor}</Letra>
  </g></Svg>
);

// ---------- o quarto (1 unidade = 1 m; teto a 2,72 m; régua de parede de 1,75 m) ----------
let _regua: THREE.Texture | null = null;
const texRegua = () => {
  if (!_regua) {
    const c = document.createElement("canvas"); c.width = 128; c.height = 1024; const x = c.getContext("2d")!;
    x.fillStyle = N.papelL; x.fillRect(0, 0, 128, 1024); x.fillStyle = N.tinta; x.font = "700 30px Oswald, sans-serif"; x.textAlign = "right";
    for (let k = 0; k <= 175; k += 5) { const y = 1024 - (k / 175) * 1024; x.fillRect(0, y - (k % 25 ? 1.5 : 3), k % 25 ? 40 : 70, k % 25 ? 3 : 6); if (k % 50 === 0 && k) x.fillText(String(k), 122, y + 30); }
    _regua = new THREE.CanvasTexture(c); _regua.colorSpace = THREE.SRGBColorSpace; _regua.anisotropy = 8;
  }
  return _regua;
};
const XR = -0.85, ZP = -1.93; // x da régua e z da parede do fundo
const Quarto3D: React.FC = () => {
  const g = React.useMemo(() => ({ caixa: new THREE.BoxGeometry(1, 1, 1), regua: new THREE.PlaneGeometry(0.22, 1.75) }), []);
  const cx = (pos: Vec3, esc: Vec3, cor: string, contorno = 0.012) => <Solido geo={g.caixa} cor={cor} contorno={contorno} pos={pos} esc={esc} basico={contorno === 0} sombra={contorno !== 0} />;
  return (
    <group>
      {cx([0, -0.05, 0], [7, 0.1, 6], PISO, 0)}{cx([0, 1.36, -2.05], [7, 2.72, 0.1], BEGE, 0)}{cx([-3.05, 1.36, 0], [0.1, 2.72, 6], BEGE_S, 0)}{cx([3.05, 1.36, 0], [0.1, 2.72, 6], BEGE_S, 0)}{cx([0, 2.79, 0], [7, 0.14, 6], N.papelS, 0.02)}
      {cx([0, 0.07, -1.98], [7, 0.14, 0.04], N.tintaL, 0)}
      {cx([1.75, 1.5, -1.97], [1.3, 1.3, 0.06], N.tintaL)}<Solido geo={g.caixa} cor={N.papelL} basico pos={[1.75, 1.5, -1.93]} esc={[1.1, 1.1, 0.02]} sombra={false} />{cx([1.75, 1.5, -1.92], [0.05, 1.1, 0.03], N.tintaL, 0)}{cx([1.75, 1.5, -1.92], [1.1, 0.05, 0.03], N.tintaL, 0)}
      {cx([-2.2, 0.42, -1.45], [1.3, 0.84, 0.9], "#C9A877")}{cx([-2.2, 0.62, -0.99], [1.2, 0.03, 0.02], N.tintaL, 0)}{cx([-2.2, 0.28, -0.99], [1.2, 0.03, 0.02], N.tintaL, 0)}
      {cx([2.3, 0.25, -1.3], [0.9, 0.5, 1.1], N.papelS)}{cx([2.3, 0.56, -1.3], [0.96, 0.12, 1.16], N.papelL)}
      {cx([XR, 0.875, ZP - 0.01], [0.27, 1.8, 0.03], N.tintaL, 0)}
      <mesh geometry={g.regua} position={[XR, 0.875, ZP + 0.012]}><meshBasicMaterial map={texRegua()} /></mesh>
      {Array.from({ length: 10 }, (_, k) => <Solido key={k} geo={g.caixa} cor={N.tintaL} basico pos={[XR - 0.04 + (k % 5 === 4 ? 0.03 : 0), 1.8 + k * 0.1, ZP + 0.01]} esc={[k % 5 === 4 ? 0.2 : 0.12, 0.012, 0.01]} sombra={false} />)}
    </group>
  );
};
const PE: Vec3 = [0.02, 0, -1.15];
const camQuarto = (k: number, o: { dist?: number; y?: number; e?: number; giro?: number } = {}): Cam => camOrbita({ centro: [0, o.y ?? 1.12, -1.4], dist: (o.dist ?? 7.7) - 0.4 * k, giro: (o.giro ?? 0.17) - 0.1 * k, elev: 0.03, fov: fovP(30, o.e ?? 0) });
/** seta âmbar na régua, na altura h (m) */
const Marca: React.FC<{ cam: Cam; h: number; rotulo?: string }> = ({ cam, h, rotulo }) => {
  const p = projetar(cam, [XR + 0.14, h, ZP + 0.02]), s = p.ppu / 215;
  return <Svg><g transform={`translate(${p.x} ${p.y}) scale(${s})`}><path d="M0 0 L46 -26 V-11 H130 V11 H46 V26 Z" fill={N.ocre} stroke={N.tinta} strokeWidth={6} strokeLinejoin="round" />{rotulo ? <Letra x={146} y={18} tam={50} cor={N.papelL} borda={N.tinta} ancora="start">{rotulo}</Letra> : null}</g></Svg>;
};
/** lupa na régua: 1 cm = 110 px, para a subida de 1 cm/s ficar visível */
const Lupa: React.FC<{ x: number; y: number; r: number; h: number }> = ({ x, y, r, h }) => {
  const c0 = Math.floor(h * 100) - 2;
  return (
    <Svg>
      <clipPath id="lupa"><circle cx={x} cy={y} r={r} /></clipPath>
      <circle cx={x} cy={y} r={r} fill={N.papelL} />
      <g clipPath="url(#lupa)">{Array.from({ length: 6 }, (_, k) => { const v = c0 + k, yy = y + (h * 100 - v) * 110; return <g key={v}><line x1={x - r} y1={yy} x2={x - r + 110} y2={yy} stroke={N.tinta} strokeWidth={8} /><line x1={x - r} y1={yy - 55} x2={x - r + 60} y2={yy - 55} stroke={N.tinta} strokeWidth={4} /><Letra x={x + 30} y={yy + 20} tam={58}>{v}</Letra></g>; })}
        <path d={`M${x + r} ${y} L${x + r - 70} ${y - 26} V${y + 26} Z`} fill={N.ocre} stroke={N.tinta} strokeWidth={5} /><line x1={x - r} y1={y} x2={x + r - 70} y2={y} stroke={N.ocre} strokeWidth={5} /></g>
      <Traco pts={circ(x, y, r, 30)} w={12} seed="lupa" /><Traco pts={[[x - r * 0.72, y + r * 0.72], [x - r * 1.25, y + r * 1.3]]} w={22} seed="cabo" />
      <Letra x={x} y={y + r + 66} tam={64} cor={N.papelL} borda={N.tinta}>{cm(h)} m</Letra>
    </Svg>
  );
};
export const P01: React.FC = () => {
  const t = useT(), k = t / PLANOS.p02, e = punch(t, M.centimetro, 0.5), cam = camQuarto(k, { e }), h = altura(t);
  return (
    <Cena cam={cam} fundo={BEGE} sobre={<><Pessoa cam={cam} pe={PE} h={h} expr={t < M.cresce ? "neutro" : "espanto"} cabRot={t < M.cresce ? 0 : -6} /><Marca cam={cam} h={h} /><Lupa x={842} y={650} r={128} h={h} /></>}>
      <Quarto3D />
    </Cena>
  );
};
export const P02: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p02, PLANOS.p03, (x) => x), e = punch(t, M.porSegundo, 0.6), cam = camQuarto(k, { giro: -0.06, dist: 7.6 }), h = altura(t), s = segundos(t), pulo = pulso(t, PLANOS.p02 + Math.floor((t - PLANOS.p02) / 0.25) * 0.25, 0.18), risca = rampa(t, M.dia2, M.dia2 + 0.2, EASE_OUT_EXPO);
  return (
    <Cena cam={cam} fundo={BEGE} sobre={<>
      <Pessoa cam={cam} pe={PE} h={h} dy={-pulo * 10} expr="espanto" cabRot={-4} bE={[10 + pulo * 14, 6]} bD={[10 + pulo * 14, 6]} /><Marca cam={cam} h={h} /><Lupa x={872} y={1010} r={120} h={h} />
      <Crono x={250} y={640} r={170} valor={relogio(s)} e={e} />
      {t < M.porSegundo ? <Svg><g transform="rotate(-5 250 1000)"><path d="M130 900 H370 V1110 H130 Z" fill={N.papelL} stroke={N.tinta} strokeWidth={8} /><path d="M130 900 H370 V950 H130 Z" fill={N.ferrugem} stroke={N.tinta} strokeWidth={8} /><Letra x={250} y={1066} tam={92}>DIA</Letra><Traco pts={[[110, 1090], [390, 930]]} w={24} seed="risca" cor={N.ferrugemS} progresso={risca} /></g></Svg> : null}
    </>}>
      <Quarto3D />
    </Cena>
  );
};
export const P03: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p03, PLANOS.p04, (x) => x), bate = punch(t, M.recorde, 0.4), h = Math.min(2.72, altura(t)), tremor = pulso(t, M.recorde, 0.35) * Math.sin(t * 60) * 0.02;
  const cam = camQuarto(k, { dist: 8.6, y: 1.36 + tremor, giro: 0.05, e: bate }), topo = projetar(cam, [PE[0], 2.72, PE[2]]);
  return (
    <Cena cam={cam} fundo={BEGE} sobre={<>
      <Pessoa cam={cam} pe={PE} h={h} expr="espanto" cabRot={t >= M.recorde ? 16 : -6} cabDy={t >= M.recorde ? 14 : 0} bE={[14, 8]} bD={[14, 8]} /><Marca cam={cam} h={h} />
      <Crono x={210} y={790} r={150} valor={relogio(segundos(t))} e={bate} alerta={t >= M.recorde} />
      {t >= M.recorde ? <Svg>{[0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI + (i / 5) * Math.PI, q = rampa(t, M.recorde, M.recorde + 0.35, EASE_OUT_EXPO); return <Traco key={i} pts={[[topo.x + Math.cos(a) * 60, topo.y + 16 - Math.sin(-a) * 10], [topo.x + Math.cos(a) * (70 + 90 * q), topo.y + 30 + 60 * q * Math.abs(Math.sin(a))]]} w={9} seed={`po${i}`} opacidade={1 - rampa(t, M.mundial, M.mundial + 0.4)} />; })}</Svg> : null}
    </>}>
      <Quarto3D />
    </Cena>
  );
};
const PR: Vec3 = [1.22, 0, -1.2];
export const P04: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p04, PLANOS.p05, (x) => x), sobe = rampa(t, M.recordista, M.recordista + 0.5, EASE_OUT_EXPO), e = punch(t, M.doisB, 0.5);
  const cam = camOrbita({ centro: [0.6, 1.36 + 0.75 * sobe, -1.4], dist: 8.6 - 3.2 * sobe - 0.3 * k, giro: -0.08 + 0.1 * k, elev: 0.03, fov: fovP(30, e) }), a = projetar(cam, [PE[0] - 0.5, 2.72, PE[2]]), b = projetar(cam, [PR[0] + 0.6, 2.72, PR[2]]), pr = projetar(cam, PR);
  return (
    <Cena cam={cam} fundo={BEGE} sobre={<>
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${pr.x}px ${pr.y}px`, transform: "scaleX(0.82)" }}><Boneco x={pr.x} y={pr.y} esc={(2.72 * pr.ppu) / ALT_RIG} cab={2} roupa="T" silhueta={0.82} bE={[5, 3]} bD={[5, 3]} /></div>
      <Pessoa cam={cam} pe={PE} h={2.72} expr="espanto" cabRot={10} cabDy={10} />
      {t >= M.doisB ? <Svg><Traco pts={[[a.x, a.y], [(a.x + b.x) / 2, a.y - 3], [b.x, b.y]]} w={10} seed="iguala" cor={N.ocre} progresso={rampa(t, M.doisB, M.doisB + 0.2, EASE_OUT_EXPO)} /><Traco pts={[[a.x, a.y - 20], [a.x, a.y + 20]]} w={9} seed="ig1" cor={N.ocre} /><Traco pts={[[b.x, b.y - 20], [b.x, b.y + 20]]} w={9} seed="ig2" cor={N.ocre} /></Svg> : null}
    </>}>
      <Quarto3D />
    </Cena>
  );
};

// ---------- escala gigante: cidade (1 = 100 m) e Everest (1 = 1 km) ----------
const rnd = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const Cidade3D: React.FC = () => {
  const g = React.useMemo(() => ({ caixa: new THREE.BoxGeometry(1, 1, 1), chao: new THREE.CircleGeometry(160, 40), torre: new THREE.CylinderGeometry(0.5, 1, 1, 6) }), []);
  const predios = React.useMemo(() => { const r = rnd(41); return Array.from({ length: 64 }, () => { const a = r() * Math.PI * 2, d = 3.2 + r() * 13; return { x: Math.cos(a) * d, z: Math.sin(a) * d - 2, w: 0.5 + r() * 0.9, h: 0.3 + r() * r() * 2.6, p: 0.5 + r() * 0.8, c: r() }; }); }, []);
  return (
    <group>
      <mesh geometry={g.chao} rotation={[-Math.PI / 2, 0, 0]}><meshBasicMaterial color={N.papelS} /></mesh>
      {predios.map((p, i) => <Solido key={i} geo={g.caixa} cor={p.c < 0.4 ? N.papelL : p.c < 0.75 ? "#C9A877" : N.tintaL} contorno={0.03} pos={[p.x, p.h / 2, p.z]} esc={[p.w, p.h, p.p]} />)}
      {([[0.62, 3.6, 1.8], [0.48, 2.6, 4.9], [0.3, 1.6, 7.0], [0.12, 0.84, 8.22]] as [number, number, number][]).map(([r, h, y], i) => <Solido key={`t${i}`} geo={g.torre} cor={i % 2 ? N.papelL : N.papelS} contorno={0.04} pos={[1.9, y, 0]} esc={[r * 2, h, r * 2]} />)}
    </group>
  );
};
const PG: Vec3 = [-1.5, 0, 0.4];
export const P05: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p05, PLANOS.p06, (x) => x), sai = rampa(t, M.predio - 0.04, M.predio + 0.3, EASE_OUT_EXPO), dist = 7 * (38 / 7) ** sai;
  const cam = camOrbita({ centro: [mix(PG[0], 0.2, sai), mix(7.6, 4.5, sai), 0], dist: dist - 2 * k * sai, giro: -0.25 + 0.3 * k, elev: 0.1 }), topo = projetar(cam, [1.9, 8.64, 0]), cab = projetar(cam, [PG[0], 8.64, PG[2]]);
  return (
    <Cena cam={cam} fundo="#EADCB8" luz={[-0.5, 0.7, 0.5]} sobre={<>
      <Pessoa cam={cam} pe={PG} h={8.64} expr={sai > 0.5 ? "espanto" : "neutro"} cabRot={sai > 0.5 ? 6 : 0} />
      {sai > 0.9 ? <Svg><Traco pts={[[cab.x - 40, cab.y], [topo.x + 60, topo.y]]} w={10} seed="mesma" cor={N.ocre} progresso={rampa(t, M.alto - 0.1, M.alto + 0.15, EASE_OUT_EXPO)} /></Svg> : null}
      {t < M.predio ? <div style={{ position: "absolute", left: 90, top: 1010, padding: "6px 30px 14px", background: N.papelL, border: `8px solid ${N.tinta}`, borderRadius: 10, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: 110, color: N.tinta, transform: `rotate(-5deg) scale(${1.5 - 0.5 * rampa(t, M.dia5, M.dia5 + 0.16, EASE_OUT_EXPO)})`, opacity: t >= M.dia5 ? 1 : 0 }}>DIA 1</div> : null}
    </>}>
      <Cidade3D />
    </Cena>
  );
};
const Everest3D: React.FC = () => {
  const g = React.useMemo(() => {
    const cone = (r: number, h: number, seed: number) => { const c = new THREE.ConeGeometry(r, h, 9, 5).toNonIndexed(); const p = c.attributes.position, q = rnd(seed); const mapa = new Map<string, number>(); for (let i = 0; i < p.count; i++) { const key = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`; if (!mapa.has(key)) mapa.set(key, (q() - 0.5) * r * 0.16); const d = mapa.get(key)!, y = p.getY(i); if (y < h / 2 - 0.01) { p.setX(i, p.getX(i) * (1 + d / r) + d * 0.5); p.setZ(i, p.getZ(i) * (1 + d / r) - d * 0.4); } } c.computeVertexNormals(); return c; };
    return { pico: cone(8.2, 8.85, 3), neve: cone(2.75, 2.95, 3), b: cone(6, 5.4, 9), c: cone(5, 4.2, 17), chao: new THREE.CircleGeometry(300, 40) };
  }, []);
  const m = (geo: THREE.BufferGeometry, cor: string, pos: Vec3) => <mesh geometry={geo} position={pos}><meshToonMaterial color={cor} gradientMap={gradiente()} /></mesh>;
  return (<group><mesh geometry={g.chao} rotation={[-Math.PI / 2, 0, 0]}><meshBasicMaterial color="#C9B48A" /></mesh>{m(g.pico, "#8E7B5E", [3.4, 4.425, -1])}{m(g.neve, N.papelL, [3.4, 7.39, -1])}{m(g.b, "#A8926E", [-6.5, 2.7, -6])}{m(g.c, "#9C8763", [10.5, 2.1, -5])}</group>);
};
const PV: Vec3 = [-3.3, 0, 2.2];
const camEverest = (sai: number, k: number): Cam => camOrbita({ centro: [mix(PV[0], 0.4, sai), mix(6.2, 4.6, sai), 0], dist: 9 * (44 / 9) ** sai - 2 * k * sai, giro: 0.24 - 0.26 * k, elev: 0.08 });
const CenaEverest: React.FC<{ t: number; sai: number; k: number; sobre?: React.ReactNode }> = ({ t, sai, k, sobre }) => {
  const cam = camEverest(sai, k);
  return (
    <Cena cam={cam} fundo="#E6DCC0" luz={[-0.6, 0.6, 0.5]} sobre={<><Pessoa cam={cam} pe={PV} h={8.64} expr="espanto" cabRot={-5} bE={[18, 8]} bD={[18, 8]} />{sobre}</>}>
      <Everest3D /><group position={[0, 5.3, 1]}><NuvensNanquim queda={0} altura={1.3} raio={22} furo={0.5} n={90} tamanho={0.55} cores={[N.papelL, "#F4ECD8", N.papelL]} corContorno={N.papelS} seed={5} /></group>
      <group position={[t * 0.4, 5.7, 5]}><NuvensNanquim queda={0} altura={0.6} raio={9} furo={2} n={22} tamanho={0.4} cores={[N.papelL, "#F4ECD8", N.papelL]} corContorno={N.papelS} seed={8} /></group>
    </Cena>
  );
};
export const P06: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p06, PLANOS.p07, (x) => x), sai = rampa(t, M.everest - 0.04, M.everest + 0.3, EASE_OUT_EXPO);
  return <CenaEverest t={t} sai={sai} k={k} sobre={t < M.everest && t >= M.dez6 ? <div style={{ position: "absolute", left: 90, top: 1010, padding: "6px 30px 14px", background: N.papelL, border: `8px solid ${N.tinta}`, borderRadius: 10, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: 110, color: N.tinta, transform: `rotate(-5deg) scale(${1.5 - 0.5 * rampa(t, M.dez6, M.dez6 + 0.16, EASE_OUT_EXPO)})` }}>DIA 10</div> : null} />;
};
/** L7: tudo se desfaz (riscado a tinta, o quadro cai) e volta o quarto do começo */
export const P07: React.FC = () => {
  const t = useT();
  if (t < M.acontece) {
    const r1 = rampa(t, M.nada, M.nada + 0.16, EASE_OUT_EXPO), r2 = rampa(t, M.nada + 0.14, M.nada + 0.3, EASE_OUT_EXPO), cai = rampa(t, M.acontece - 0.22, M.acontece, Easing.in(Easing.cubic));
    return (
      <AbsoluteFill style={{ background: N.tintaS }}>
        <AbsoluteFill style={{ transformOrigin: "100px 1900px", transform: `rotate(${cai * 34}deg) translateY(${cai * 900}px) scale(${1 - 0.04 * rampa(t, PLANOS.p07, M.nada)})` }}>
          <CenaEverest t={t} sai={1} k={1 + 0.3 * rampa(t, PLANOS.p07, M.acontece, (x) => x)} sobre={<Svg><Traco pts={[[80, 360], [560, 960], [1000, 1560]]} w={70} seed="x1" cor={N.tintaS} progresso={r1} /><Traco pts={[[1000, 360], [540, 980], [80, 1560]]} w={70} seed="x2" cor={N.tintaS} progresso={r2} /></Svg>} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const k = rampa(t, M.acontece, PLANOS.p08, (x) => x), cam = camQuarto(k, { giro: 0.02 });
  return (<Cena cam={cam} fundo={BEGE} sobre={<><Pessoa cam={cam} pe={PE} h={1.75} dy={-pulso(t, M.acontece, 0.25) * 16} expr="neutro" cabRot={5} /><Marca cam={cam} h={1.75} /></>}><Quarto3D /></Cena>);
};

// ---------- o osso (L8–L10) ----------
const perfilOsso = (h: number) => [[0.001, 0], [0.46, 0], [0.45, h * 0.55], [0.56, h * 0.76], [0.86, h * 0.9], [0.8, h], [0.4, h * 1.07], [0.001, h * 1.02]].map(([r, y]) => new THREE.Vector2(r, y));
const OSSO = "#EFE6CF";
const Osso3D: React.FC<{ abre: number; acende: number }> = ({ abre, acende }) => {
  const g = React.useMemo(() => ({ meio: new THREE.LatheGeometry(perfilOsso(2.5), 30), disco: new THREE.CircleGeometry(1, 36), anel: new THREE.RingGeometry(0.3, 0.46, 36) }), []);
  const deit: Vec3 = [-Math.PI / 2, 0, 0];
  return (
    <group>
      <Solido geo={g.meio} cor={OSSO} contorno={0.03} rot={[Math.PI, 0, 0]} />
      <Solido geo={g.disco} cor={acende > 0.5 ? N.ocre : "#D9C9A3"} basico pos={[0, 0.012, 0]} rot={deit} esc={0.46} sombra={false} /><Solido geo={g.disco} cor={acende > 0.5 ? N.ocreL : "#C98F74"} basico pos={[0, 0.02, 0]} rot={deit} esc={0.27 + 0.03 * acende} sombra={false} />
      <Solido geo={g.anel} cor={N.tinta} basico pos={[0, 0.03, 0]} rot={deit} esc={[1.04, 1.04, 1]} opacidade={0.0} sombra={false} />
      <group position={[1.5 * abre, 0.3 + 2.6 * abre, -0.6 * abre]} rotation={[0, 0, -0.5 * abre]}><Solido geo={g.meio} cor={OSSO} contorno={0.03} /><Solido geo={g.disco} cor="#D9C9A3" basico pos={[0, -0.01, 0]} rot={[Math.PI / 2, 0, 0]} esc={0.46} sombra={false} /></group>
    </group>
  );
};
export const P08: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p08, PLANOS.p09, (x) => x), abre = rampa(t, M.peso8 - 0.2, M.peso8 + 0.25, EASE_OUT_EXPO), e = punch(t, M.grossura, 0.7), ac = t >= M.grossura ? 1 : 0;
  const cam = camOrbita({ centro: [0.2, -0.2 + 0.2 * abre, 0], dist: 9.5 - 2.6 * abre - 0.5 * k, giro: -0.5 + 0.6 * k, elev: 0.1 + 0.5 * abre, fov: fovP(30, e) }), p = projetar(cam, [0, 0.03, 0]);
  return (
    <Cena cam={cam} fundo={N.papel} sobre={ac ? <Svg>{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r0 = p.ppu * 0.56, q = rampa(t, M.grossura, M.grossura + 0.25, EASE_OUT_EXPO); return <Traco key={i} pts={[[p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0 * 0.6], [p.x + Math.cos(a) * (r0 + 50 * q), p.y + Math.sin(a) * (r0 * 0.6 + 40 * q)]]} w={9} seed={`ac${i}`} cor={N.ocreS} />; })}</Svg> : null}>
      <Osso3D abre={abre} acende={ac} />
    </Cena>
  );
};
/** L9: o corpo inteiro acende (silhueta âmbar), muito maior que a seção do osso */
export const P09: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p09, PLANOS.p10, (x) => x), ac = t >= M.pesa, e = punch(t, M.inteiro, 0.6), s = 1.02 + 0.06 * k + 0.07 * e;
  return (
    <AbsoluteFill style={{ background: N.papel }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id="ambar"><feFlood floodColor={N.ocre} /><feComposite in2="SourceAlpha" operator="in" /></filter></svg>
      <AbsoluteFill style={{ transformOrigin: "540px 1000px", transform: `scale(${s})` }}>
        <Svg>{Array.from({ length: 30 }, (_, i) => <line key={i} x1={-100 + i * 50} y1={300} x2={-400 + i * 50} y2={1700} stroke={N.tintaL} strokeWidth={3} opacity={0.14} />)}<Traco pts={[[60, 1480], [540, 1486], [1020, 1480]]} w={8} seed="chao9" />
          <path d={poli(circ(190, 1330, 74, 26, 46))} fill={N.ocre} stroke={N.tinta} strokeWidth={7} /><path d={poli(circ(190, 1330, 40, 20, 24))} fill={N.ocreL} /><Letra x={190} y={1250} tam={46}>osso</Letra></Svg>
        <div style={{ position: "absolute", inset: 0, filter: ac ? "url(#ambar)" : undefined }}><Boneco x={600} y={1480} esc={1.32} cab={5} roupa="V" expr="neutro" bE={[12, 6]} bD={[12, 6]} /></div>
        {ac ? <Svg><g opacity={0.9}>{/* contorno de tinta por cima da silhueta acesa */}</g>{[0, 1, 2].map((i) => { const y = 520 + ((t * 300 + i * 150) % 420); return <g key={i}><Traco pts={[[880 + i * 50, y - 120], [882 + i * 50, y]]} w={13} seed={`p9${i}`} cor={N.tinta} /><Traco pts={[[852 + i * 50, y - 36], [881 + i * 50, y + 6], [910 + i * 50, y - 36]]} w={13} seed={`p9b${i}`} cor={N.tinta} /></g>; })}</Svg> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const P10: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p10, PLANOS.p11, (x) => x), oito = rampa(t, M.oito, M.peso10 + 0.1), quatro = rampa(t, M.quatro, M.quatro + 0.3, EASE_OUT_EXPO), racha = rampa(t, M.osso10, M.osso10 + 0.35, EASE_OUT_EXPO), dobra = rampa(t, M.dobre, M.dobre + 0.3, EASE_OUT_EXPO);
  const g = React.useMemo(() => ({ osso: new THREE.CylinderGeometry(0.46, 0.46, 2.6, 28), ponta: new THREE.SphereGeometry(0.74, 20, 14), caixa: new THREE.BoxGeometry(1, 1, 1), disco: new THREE.CylinderGeometry(0.46, 0.46, 0.08, 30) }), []);
  const tremor = racha > 0 ? Math.sin(t * 50) * 0.02 * (1 - racha * 0.5) : 0;
  const cam = camOrbita({ centro: [0, 2.4, 0], dist: 15 - 1 * k, giro: -0.42 + 0.4 * k, elev: 0.14, fov: fovP(30, punch(t, M.oito, 0.3) + punch(t, M.osso10, 0.6)), deslocPx: [150, 60] }), po = projetar(cam, [0, 1.5, 0.46]);
  return (
    <Cena cam={cam} fundo={N.papel} sobre={<>
      <Boneco x={150} y={1130} esc={0.3} cab={5} roupa="V" /><Boneco x={330} y={1130} esc={0.3 + 0.3 * dobra} cab={5} roupa="V" expr={dobra > 0.5 ? "espanto" : "neutro"} />
      <Svg><Traco pts={[[60, 1136], [460, 1140]]} w={7} seed="chao10" /><Letra x={150} y={1200} tam={50}>1×</Letra><Letra x={330} y={1200} tam={50} cor={N.ferrugemS}>2×</Letra>
        {racha > 0 ? [[-30, -150, 20, -60, -26, 10], [20, -60, 60, 40, 10, 130], [-26, 10, -70, 70, -40, 160]].map(([x0, y0, x1, y1, x2, y2], i) => <Traco key={i} pts={[[po.x + x0, po.y + y0], [po.x + x1, po.y + y1], [po.x + x2, po.y + y2]]} w={11} seed={`rc${i}`} suave={false} progresso={rampa(t, M.osso10 + i * 0.06, M.osso10 + 0.25 + i * 0.06)} />) : null}</Svg>
    </>}>
      <mesh geometry={g.caixa} position={[0, -0.06, 0]} scale={[12, 0.12, 8]}><meshToonMaterial color={N.papelS} gradientMap={gradiente()} /></mesh>
      <group position={[tremor, 0, 0]} scale={[1 + 0.03 * racha, 1 - 0.05 * racha, 1 + 0.03 * racha]}>
        <Solido geo={g.osso} cor={OSSO} contorno={0.03} pos={[0, 1.5, 0]} /><Solido geo={g.ponta} cor={OSSO} contorno={0.03} pos={[0, 0.3, 0]} esc={[1, 0.6, 1]} /><Solido geo={g.ponta} cor={OSSO} contorno={0.03} pos={[0, 2.8, 0]} esc={[1, 0.6, 1]} />
      </group>
      <Solido geo={g.caixa} cor={N.tintaL} contorno={0.03} pos={[0, 3.3 - 0.13 * racha, 0]} esc={[3.2, 0.16, 2.2]} />
      {Array.from({ length: 8 }, (_, i) => { const entra = i === 0 ? 1 : rampa(t, M.oito + (i - 1) * 0.1, M.oito + (i - 1) * 0.1 + 0.16, Easing.in(Easing.quad)); const x = (i % 2 ? 0.52 : -0.52) + (i >= 4 ? 0 : 0), z = (Math.floor(i / 2) % 2 ? 0.5 : -0.5), y = 3.9 + (i >= 4 ? 1.02 : 0) - 0.13 * racha; return entra > 0 || i === 0 ? <Solido key={i} geo={g.caixa} cor={i % 3 ? "#8E7B5E" : "#7A6248"} contorno={0.03} pos={[i === 0 && oito <= 0 ? 0 : x, y + (1 - entra) * 9, i === 0 && oito <= 0 ? 0 : z]} esc={[0.98, 0.98, 0.94]} /> : null; })}
      {[0, 1, 2, 3].map((i) => (i === 0 || quatro > 0 ? <group key={i} position={[3.1 + (i % 2) * 1.05 * quatro, 0.05, 1.6 + Math.floor(i / 2) * 1.05 * quatro]}><mesh geometry={g.disco}><meshBasicMaterial color={N.ocre} /></mesh><Solido geo={g.disco} cor={N.ocreL} basico esc={[0.55, 1.1, 0.55]} sombra={false} /></group> : null))}
    </Cena>
  );
};

// ---------- o recordista (L11–L12): pernas com aparelho, pés que ele não sentia ----------
const Pernas: React.FC<{ t: number; pesCinza: boolean; brilha: number }> = ({ t, pesCinza, brilha }) => {
  const perna = (x: number, k: number) => (
    <g key={k}>
      <path d={`M${x - 120} -200 H${x + 120} L${x + 96} 1240 H${x - 96} Z`} fill={N.tintaL} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" />
      {[300, 700, 1050].map((y) => <Traco key={y} pts={[[x - 60, y - 60], [x - 40, y], [x - 70, y + 60]]} w={6} seed={`dob${k}${y}`} opacidade={0.5} />)}
      {[-1, 1].map((l) => <g key={l}><path d={`M${x + l * 142 - 13} -200 H${x + l * 142 + 13} L${x + l * 122 + 13} 1330 H${x + l * 122 - 13} Z`} fill="#CFC8B6" stroke={N.tinta} strokeWidth={7} /><circle cx={x + l * 136} cy={560} r={30} fill={brilha > 0 ? N.ocre : "#E6E0D0"} stroke={N.tinta} strokeWidth={8} /><circle cx={x + l * 136} cy={560} r={9} fill={N.tinta} /></g>)}
      {[180, 440, 700, 1010, 1210].map((y, i) => <path key={y} d={`M${x - 150 + i * 4} ${y} H${x + 150 - i * 4} V${y + 54} H${x - 150 + i * 4} Z`} fill={i === 2 ? "#B5A27C" : "#C9A877"} stroke={N.tinta} strokeWidth={8} strokeLinejoin="round" />)}
      <g style={{ filter: pesCinza ? "grayscale(1)" : undefined }}>
        <path d={`M${x - 150} 1330 Q${x - 170} 1250 ${x - 100} 1240 H${x + 100} Q${x + 190} 1250 ${x + 200} 1330 L${x + 210} 1440 H${x - 160} Z`} fill={pesCinza ? "#9C968A" : "#7A4A32"} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" />
        <path d={`M${x - 166} 1440 H${x + 216} V1478 H${x - 166} Z`} fill={pesCinza ? "#6E6A62" : N.tintaS} stroke={N.tinta} strokeWidth={8} />
        {pesCinza ? Array.from({ length: 9 }, (_, i) => <line key={i} x1={x - 150 + i * 44} y1={1250} x2={x - 190 + i * 44} y2={1440} stroke={N.tinta} strokeWidth={4} opacity={0.4} />) : null}
      </g>
    </g>
  );
  return (<g>{perna(310, 0)}{perna(770, 1)}<Traco pts={[[-40, 1480], [540, 1486], [1120, 1480]]} w={10} seed="chao11" />{pesCinza ? [0, 1].map((k) => { const x = 310 + k * 460; return [0, 1, 2, 3].map((i) => { const y = 1180 - ((t * 260 + i * 110) % 420); return y > 1130 ? null : <Traco key={`${k}${i}`} pts={[[x, y + 40], [x, y]]} w={10} seed={`nv${k}${i}`} cor={N.ocre} opacidade={y < 880 ? 0 : 0.9} />; }); }) : null}</g>);
};
export const P11: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p11, PLANOS.p12, (x) => x), e = punch(t, M.pernas, 0.6), s = 0.86 + 0.05 * k + 0.08 * e;
  return (
    <AbsoluteFill style={{ background: BEGE }}>
      <AbsoluteFill style={{ transformOrigin: "540px 760px", transform: `scale(${s}) translateY(${80 - 150 * k}px)` }}><Svg>{Array.from({ length: 30 }, (_, i) => <line key={i} x1={-100 + i * 50} y1={-200} x2={-400 + i * 50} y2={1500} stroke={N.tintaL} strokeWidth={3} opacity={0.14} />)}<Pernas t={t} pesCinza={false} brilha={t >= M.aparelho ? 1 : 0} /></Svg></AbsoluteFill>
    </AbsoluteFill>
  );
};
export const P12: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p12, PLANOS.p13, (x) => x), e = punch(t, M.pes, 0.6), s = 1.02 + 0.05 * k + 0.08 * e;
  return (
    <AbsoluteFill style={{ background: BEGE }}>
      <AbsoluteFill style={{ transformOrigin: "540px 1300px", transform: `scale(${s}) translateY(${-330 - 30 * k}px)` }}><Svg>{Array.from({ length: 30 }, (_, i) => <line key={i} x1={-100 + i * 50} y1={-200} x2={-400 + i * 50} y2={1500} stroke={N.tintaL} strokeWidth={3} opacity={0.14} />)}<Pernas t={t} pesCinza={t >= M.sentia} brilha={0} /></Svg></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- L13: macro da régua — a marca passa reto pelos 2,72 m ----------
export const P13: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p13, PLANOS.p14, (x) => x), h = altura(t), PX = 1500, yDe = (m: number) => 960 - (m - 2.72) * PX + (h - 2.72) * PX * 0.35, passou = t >= M.noventa, e = punch(t, M.noventa, 0.5);
  return (
    <AbsoluteFill style={{ background: BEGE }}>
      <AbsoluteFill style={{ transformOrigin: "400px 960px", transform: `scale(${1.02 + 0.05 * k + 0.06 * e})` }}><Svg>
        {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-100 + i * 50} y1={0} x2={-400 + i * 50} y2={1920} stroke={N.tintaL} strokeWidth={3} opacity={0.14} />)}
        <path d="M150 -100 H430 V2020 H150 Z" fill={N.papelL} stroke={N.tinta} strokeWidth={10} />
        {Array.from({ length: 140 }, (_, i) => { const m = 2.2 + i * 0.01, y = yDe(m), dez = Math.round(m * 100) % 10 === 0; return y > -50 && y < 1970 ? <g key={i}><line x1={150} y1={y} x2={dez ? 290 : 220} y2={y} stroke={N.tinta} strokeWidth={dez ? 8 : 4} />{dez ? <Letra x={418} y={y + 20} tam={56} ancora="end">{cm(m)}</Letra> : null}</g> : null; })}
        <g transform={`translate(0 ${yDe(2.72)})`}><line x1={430} y1={0} x2={1010} y2={0} stroke={N.ferrugemS} strokeWidth={8} strokeDasharray="26 16" /><path d="M560 -112 H1000 V-16 H560 Z" fill={N.papelL} stroke={N.ferrugemS} strokeWidth={8} /><Letra x={780} y={-38} tam={66} cor={N.ferrugemS}>RECORDE 2,72</Letra></g>
        <g transform={`translate(0 ${yDe(h)})`}><path d="M440 0 L520 -44 V-20 H770 V20 H520 V44 Z" fill={N.ocre} stroke={N.tinta} strokeWidth={8} strokeLinejoin="round" /><rect x={600} y={24} width={170} height={84} fill={VERDE} stroke={N.tinta} strokeWidth={7} /><Letra x={685} y={88} tam={60}>VOCÊ</Letra></g>
      </Svg></AbsoluteFill>
      <Crono x={800} y={640} r={140} valor={relogio(segundos(t))} e={e} alerta={passou} />
    </AbsoluteFill>
  );
};
export const P14: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p14, PLANOS.p15, (x) => x), cede = rampa(t, M.desiste, M.desiste + 0.3, Easing.in(Easing.quad)), caiu = t >= M.desiste, tremor = pulso(t, M.desiste + 0.28, 0.35) * Math.sin(t * 60) * 0.025, antes = rampa(t, PLANOS.p14, M.desiste, (x) => x);
  const cam = camQuarto(k, { dist: 8.6, y: 1.36 + tremor, giro: 0.1, e: punch(t, M.dois14, 0.4) }), bambo = Math.sin(t * 22) * 5 * antes, p = projetar(cam, PE), esc = (2.72 * p.ppu) / ALT_RIG;
  return (
    <Cena cam={cam} fundo={BEGE} sobre={<>
      {caiu
        ? <Boneco x={p.x} y={p.y - (326 - 140 * cede) * esc} esc={esc} cab={5} roupa="V" sentado expr="espanto" cabRot={mix(16, -10, cede)} cabDy={mix(14, 0, cede)} corpo={9 * cede} pE={[34 + 20 * cede, -34 - 20 * cede]} pD={[30 + 14 * cede, -30 - 14 * cede]} bE={[14 + 46 * cede, 8]} bD={[14 + 30 * cede, 8]} />
        : <Boneco x={p.x + bambo * 0.6} y={p.y} esc={esc} cab={5} roupa="V" expr={antes > 0.5 ? "espanto" : "neutro"} cabRot={16} cabDy={14} corpo={bambo * 0.3} pE={[bambo * 2, 0]} pD={[-bambo * 2, 0]} bE={[14, 8]} bD={[14, 8]} />}
      <Crono x={220} y={640} r={160} valor={relogio(segundos(t))} e={punch(t, M.dois14, 0.5)} alerta={t >= M.dois14} />
    </>}>
      <Quarto3D />
    </Cena>
  );
};
/** L15: o corpo parado no chão; a régua ao lado continua subindo sozinha (dias correndo) */
export const P15: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p15, PLANOS.p16, (x) => x), q = rampa(t, PLANOS.p15, M.parado, (x) => x), metros = 2.95 * (8640 / 2.95) ** q, e = punch(t, M.parado, 0.6);
  const cam = camOrbita({ centro: [0, 1.0, -1.2], dist: 7.2 + 1.2 * k, giro: 0.22 - 0.18 * k, elev: 0.1 + 0.06 * k, fov: fovP(30, e) });
  const rot = metros < 1000 ? `${metros < 10 ? cm(metros) : Math.round(metros)} m` : `${Math.round(metros).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} m`;
  return (
    <Cena cam={cam} fundo={BEGE} sobre={<>
      <Boneco x={760} y={1400} esc={0.84} cab={5} roupa="V" corpo={-90} expr="neutro" bE={[26, 10]} bD={[8, 4]} pE={[6, 10]} pD={[-4, -6]} />
      <Svg>
        <path d="M820 400 H990 V1000 H820 Z" fill={N.papelL} stroke={N.tinta} strokeWidth={10} /><clipPath id="faixa15"><rect x={825} y={405} width={160} height={590} /></clipPath>
        <g clipPath="url(#faixa15)">{Array.from({ length: 18 }, (_, i) => { const y = 405 + ((i * 40 + t * 900 * (0.3 + q)) % 620); return <line key={i} x1={820} y1={y} x2={i % 5 === 0 ? 910 : 874} y2={y} stroke={N.tinta} strokeWidth={i % 5 === 0 ? 8 : 4} />; })}</g>
        <path d="M810 700 L736 658 V682 H620 V718 H736 V742 Z" fill={N.ocre} stroke={N.tinta} strokeWidth={8} strokeLinejoin="round" />
        <Letra x={880} y={1084} tam={70} cor={N.papelL} borda={N.tinta}>{rot}</Letra>
        <path d="M130 420 H430 V530 H130 Z" fill={N.papelL} stroke={N.tinta} strokeWidth={8} /><Letra x={280} y={506} tam={84}>DIA {dia(t)}</Letra>
      </Svg>
    </>}>
      <Quarto3D />
    </Cena>
  );
};
/** L16: o quarto do frame 0, sem ninguém, régua vazia */
export const P16: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p16, DURACAO / FPS, Easing.out(Easing.quad)), cam = camQuarto(0.5 * (1 - k));
  return (<Cena cam={cam} fundo={BEGE}><Quarto3D /></Cena>);
};
/** capa: ele já no teto, a régua e o cronômetro */
export const CenaCapa: React.FC = () => {
  const cam = camQuarto(0.5, { dist: 8.4, y: 1.4, giro: 0.1 });
  return (<Cena cam={cam} fundo={BEGE} sobre={<><Pessoa cam={cam} pe={PE} h={2.72} expr="espanto" cabRot={16} cabDy={14} bE={[30, 14]} bD={[30, 14]} /><Marca cam={cam} h={2.72} /><Crono x={230} y={700} r={170} valor="1:37" alerta /></>}><Quarto3D /></Cena>);
};
void fimDoPlano; void T;
