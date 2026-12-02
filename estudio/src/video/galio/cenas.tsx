// Planos do Short "galio": um por fala (P01..P16). A constante é o pedaço de GÁLIO, sempre no centro exato da tela
// (540, 960): ele é uma malha 3D (matcap de espelho) na origem do mundo, e toda câmera orbita em volta da origem. Cor
// reservada: prata espelhada = só o gálio (barra, poça, gota, filetes e a prata que fica na borda rasgada). Mesa de
// madeira fosca, alumínio cinza opaco, textos brancos. Personagem: pessoa comum do kit (rosto nas L1, L8 e L16; mão no
// resto). Sem CTA.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { CenaEspaco, EASE_IN_OUT, EASE_OUT_EXPO, NANQUIM as N, Solido, Traco, camOrbita, matContorno, type Cam } from "../../kit";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { Peca } from "../../longo/Boneco";
import { FONTE_NANQUIM } from "../../fontes";
import { DURACAO, FPS, M, PLANOS, derretido, temp1, temp2 } from "./tempo";

const useT = () => useCurrentFrame() / FPS;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const rampa = (t: number, a: number, b: number, e: (x: number) => number = EASE_IN_OUT) => e(c01((t - a) / (b - a)));
const punch = (t: number, em: number, fica = 0.35) => (t < em ? 0 : t < em + 4 / FPS ? EASE_OUT_EXPO((t - em) / (4 / FPS)) : 1 - (1 - fica) * rampa(t, em + 4 / FPS, em + 0.6));
const pulso = (t: number, em: number, dur = 0.3) => (t < em ? 0 : Math.max(0, 1 - (t - em) / dur) ** 2);
const fovP = (fov: number, e: number) => (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / (1 + 0.12 * e)) * 180) / Math.PI;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const hash = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const linear = (x: number) => x;

export const CX = 540, CY = 960;
export const PRATA = "#C6CED4", PRATA_S = "#69747D";
const PELE = "#E6CDA4", PELE_S = "#C9A877", PAREDE = "#D9CDB4", MADEIRA = "#A88962", MADEIRA_S = "#7C6243", ALU = "#9A9B9E", ALU_S = "#6F7074", ALU_L = "#B4B5B7", ESCURO = "#3A3735", CAMISA = "#6E7F73", QUENTE = N.ferrugem;

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>;
const poli = (pts: Pt[]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";
const circ = (cx: number, cy: number, r: number, n = 22, ry = r): Pt[] => Array.from({ length: n + 1 }, (_, k) => [cx + Math.cos((k / n) * Math.PI * 2) * r, cy + Math.sin((k / n) * Math.PI * 2) * ry] as Pt);
const Hach: React.FC<{ op?: number; cor?: string; passo?: number }> = ({ op = 0.12, cor = N.tintaL, passo = 46 }) => <Svg>{Array.from({ length: Math.ceil(2600 / passo) }, (_, i) => <line key={i} x1={-100 + i * passo} y1={0} x2={-760 + i * passo} y2={1920} stroke={cor} strokeWidth={3} opacity={op} />)}</Svg>;

// ---------- câmera e cena 3D: a origem (o gálio) cai sempre no centro exato (540, 960) ----------
const camG = (o: { dist: number; giro?: number; elev?: number; e?: number }): Cam => camOrbita({ centro: [0, 0, 0], dist: o.dist, giro: o.giro ?? 0, elev: o.elev ?? 0.3, fov: fovP(30, o.e ?? 0) });
const ppuDe = (dist: number, e = 0) => 960 / (Math.tan((fovP(30, e) * Math.PI) / 360) * dist);
const projetor = (cam: Cam) => {
  const c = new THREE.PerspectiveCamera(cam.fov ?? 30, 1080 / 1920, 0.1, 4000);
  c.position.set(...cam.pos); c.up.set(0, 1, 0); c.lookAt(...cam.alvo); c.updateProjectionMatrix(); c.updateMatrixWorld();
  return (p: THREE.Vector3): Pt => { const v = p.clone().project(c); return [(v.x * 0.5 + 0.5) * 1080, (1 - (v.y * 0.5 + 0.5)) * 1920]; };
};
const Cena: React.FC<{ cam: Cam; fundo: string; atras?: React.ReactNode; sobre?: React.ReactNode; children?: React.ReactNode }> = ({ cam, fundo, atras, sobre, children }) => (
  <CenaEspaco nanquim cam={cam} estrelas={0} fundo={fundo} direcaoLuz={[-0.5, 0.75, 0.6]} fundo2D={atras} camada2D={sobre}>{children}</CenaEspaco>
);

// ---------- o gálio (3D, espelhado) ----------
let _matcap: THREE.CanvasTexture | null = null;
const matcapPrata = () => {
  if (_matcap) return _matcap;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  const v = g.createLinearGradient(0, 0, 0, 256);
  [[0, "#FFFFFF"], [0.34, "#E6ECF0"], [0.56, "#AEB8C0"], [0.68, "#56616A"], [0.74, "#8C97A0"], [1, "#EEF2F4"]].forEach(([p, cor]) => v.addColorStop(p as number, cor as string));
  g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  const b = g.createRadialGradient(88, 66, 0, 88, 66, 58); b.addColorStop(0, "rgba(255,255,255,1)"); b.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = b; g.fillRect(0, 0, 256, 256);
  _matcap = new THREE.CanvasTexture(c); _matcap.colorSpace = THREE.SRGBColorSpace;
  return _matcap;
};
const usePrata = () => React.useMemo(() => { const mapa = matcapPrata(); return { liso: new THREE.MeshMatcapMaterial({ matcap: mapa }), facet: new THREE.MeshMatcapMaterial({ matcap: mapa, flatShading: true }), casca: matContorno(0.03, false, N.tinta), barra: new THREE.CylinderGeometry(0.44, 0.52, 0.3, 6), bola: new THREE.SphereGeometry(0.5, 40, 24), cristal: new THREE.IcosahedronGeometry(0.5, 1) }; }, []);
/** `d` = quanto derreteu (0 barra dura → 1 poça); forma "gota" = esfera (raio `esc`×0,22, `achata` 0..1); "cristal" = poça dura, facetada */
const Galio: React.FC<{ d?: number; forma?: "barra" | "gota" | "cristal"; esc?: number; achata?: number; giro?: number; pos?: Vec3 }> = ({ d = 0, forma = "barra", esc = 1, achata = 0, giro = 0, pos = [0, 0, 0] }) => {
  const p = usePrata();
  const peca = (geo: THREE.BufferGeometry, mat: THREE.Material, s: Vec3, y = 0, k = "a") => <group key={k} position={[0, y, 0]} scale={s}><mesh geometry={geo} material={mat} /><mesh geometry={geo} material={p.casca} /></group>;
  if (forma === "gota") { const r = 0.44 * esc; return <group position={pos}>{peca(p.bola, p.liso, [r * (1 + 0.7 * achata), r * (1 - 0.7 * achata), r * (1 + 0.7 * achata)])}</group>; }
  if (forma === "cristal") return <group position={pos} rotation={[0, giro, 0]} scale={esc}>{peca(p.cristal, p.facet, [1.45, 0.26, 1.2], -0.06)}</group>;
  const sy = Math.max(0.02, 1 - 1.05 * d);
  return (
    <group position={pos} rotation={[0, giro, 0]} scale={esc}>
      {d < 0.95 ? peca(p.barra, p.facet, [1 + 0.3 * d, sy, 1 + 0.3 * d], -0.15 + 0.15 * sy, "b") : null}
      {d > 0.03 ? peca(p.bola, p.liso, [0.8 + 0.75 * d, 0.1 + 0.16 * Math.min(1, d * 2), 0.7 + 0.6 * d], -0.15 + 0.05 + 0.08 * Math.min(1, d * 2), "p") : null}
    </group>
  );
};
/** prata líquida em 2D (filetes): contorno de tinta + prata + brilho */
const Filete: React.FC<{ pts: Pt[]; w: number; p?: number; seed: string }> = ({ pts, w, p = 1, seed }) => (p <= 0.01 ? null : (
  <g><Traco pts={pts} w={w + 10} seed={seed} cor={N.tinta} progresso={p} /><Traco pts={pts} w={w} seed={seed} cor={PRATA} progresso={p} /><Traco pts={pts.map(([x, y]) => [x - w * 0.2, y - w * 0.1] as Pt)} w={w * 0.28} seed={seed} cor="#FFFFFF" progresso={p} /></g>
));
const Gotinha: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => <g><path d={poli(circ(x, y, r, 14, r * 1.2))} fill={PRATA} stroke={N.tinta} strokeWidth={5} /><circle cx={x - r * 0.3} cy={y - r * 0.4} r={r * 0.3} fill="#FFFFFF" /></g>;

// ---------- a pessoa: rosto (sprite do kit) e mãos ----------
const OLHOS: [number, number][] = [[-112, -21], [111, -20]];
const Rosto: React.FC<{ expr: "espanto" | "sorriso" | "neutro"; t: number; y?: number; s?: number; olhar?: number; reflexo?: number }> = ({ expr, t, y = 657, s = 0.95, olhar = 1, reflexo = 1 }) => (
  <>
    <Svg><path d="M30 1960 Q60 1330 330 1190 H750 Q1020 1330 1050 1960 Z" fill={CAMISA} stroke={N.tinta} strokeWidth={10} /><path d={`M${CX - 120} ${y + 250 * s} H${CX + 120} V1230 H${CX - 120} Z`} fill={PELE_S} stroke={N.tinta} strokeWidth={8} /></Svg>
    <Peca n={`ecu_fig5_${expr}`} x={CX} y={y} sx={s} sy={s} />
    {expr === "espanto" ? <Svg>{OLHOS.map(([ox, oy], i) => <g key={i}><circle cx={CX + ox * s} cy={y + oy * s} r={51 * s} fill="#FBF6E9" /><circle cx={CX + ox * s + (i ? -6 : 6) * olhar} cy={y + oy * s + 23 * s * olhar} r={25 * s} fill={N.tinta} /><circle cx={CX + ox * s + (i ? -6 : 6) * olhar + 8} cy={y + oy * s + 23 * s * olhar - 9} r={7 * s} fill="#FFFFFF" /></g>)}</Svg> : null}
    <Svg>
      <defs><radialGradient id="reflexoQueixo"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} /><stop offset="0.5" stopColor={PRATA} stopOpacity={0.6} /><stop offset="1" stopColor={PRATA} stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={CX + Math.sin(t * 2.2) * 40} cy={y + 300 * s} rx={250 * s} ry={78 * s} fill="url(#reflexoQueixo)" opacity={reflexo * (0.8 + 0.2 * Math.sin(t * 7))} />
      {[-1, 0, 1].map((i) => { const x = CX + i * 150 * s + Math.sin(t * 3 + i) * 26; return <Traco key={i} pts={[[x - 44, y + (270 + Math.abs(i) * -26) * s], [x, y + (286 - Math.abs(i) * 26) * s], [x + 44, y + (270 - Math.abs(i) * 26) * s]]} w={9} seed={`rq${i}`} cor="#FFFFFF" opacidade={reflexo * 0.9} />; })}
    </Svg>
  </>
);
/** mão de lado, palma para cima, por baixo do gálio (planos de rosto) */
const MaoLado: React.FC<{ y?: number }> = ({ y = 1012 }) => (
  <Svg><g transform={`translate(${CX} ${y})`}>
    <path d="M230 60 L760 330 L760 760 L60 250 Z" fill={PELE} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-350 20 Q-372 -34 -300 -40 L220 -34 Q340 -24 360 70 Q370 170 270 210 L-160 186 Q-320 160 -350 84 Z" fill={PELE} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" />
    {[52, 96, 138].map((dy, i) => <Traco key={i} pts={[[-346 + i * 14, dy - 8], [-200, dy + 8], [-80 + i * 20, dy + 14]]} w={6} seed={`dl${i}`} opacidade={0.6} />)}
    <path d="M70 -28 Q170 -120 280 -84 Q344 -56 318 12 Q220 4 130 40 Z" fill={PELE} stroke={N.tinta} strokeWidth={9} strokeLinejoin="round" />
    <Traco pts={[[250, 200], [330, 130], [356, 70]]} w={6} seed="pulso" opacidade={0.5} />
  </g></Svg>
);
/** palma aberta vista de cima (o gálio fica em (540, 960)); `fecha` curva os dedos */
const DEDOS: [number, number][] = [[318, 500], [458, 400], [598, 420], [738, 520]];
const Palma: React.FC<{ fecha?: number; t: number }> = ({ fecha = 0, t }) => (
  <Svg>
    <path d="M330 1500 H750 V1980 H330 Z" fill={PELE} stroke={N.tinta} strokeWidth={10} />
    {DEDOS.map(([cx, topo], i) => { const y = mix(topo, 690, fecha) + Math.sin(t * 2 + i) * 4; return (<g key={i}>
      <path d={`M${cx - 61} 810 V${y + 61} Q${cx - 61} ${y} ${cx} ${y} Q${cx + 61} ${y} ${cx + 61} ${y + 61} V810 Z`} fill={PELE} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" />
      {fecha < 0.5 ? [0.36, 0.68].map((q) => <Traco key={q} pts={[[cx - 40, mix(y, 800, q)], [cx, mix(y, 800, q) + 8], [cx + 40, mix(y, 800, q)]]} w={5} seed={`cr${i}${q}`} opacidade={0.5} />) : <path d={poli(circ(cx, y + 58, 46, 16, 36))} fill={PELE_S} stroke={N.tinta} strokeWidth={5} />}
    </g>); })}
    <g transform={`rotate(${mix(-40, -6, fecha)} 300 1230)`}><path d="M196 1240 V930 Q196 866 258 866 Q320 866 320 930 V1240 Z" fill={PELE} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" /></g>
    <path d="M246 824 Q226 1130 330 1520 H750 Q860 1160 836 824 Q836 756 772 756 H310 Q246 756 246 824 Z" fill={PELE} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" />
    <Traco pts={[[320, 1280], [410, 1090], [590, 1010], [770, 960]]} w={7} seed="pl1" opacidade={0.45} /><Traco pts={[[300, 1020], [480, 936], [720, 900]]} w={7} seed="pl2" opacidade={0.45} /><Traco pts={[[430, 1490], [452, 1260], [540, 1110]]} w={7} seed="pl3" opacidade={0.45} />
    <path d={poli(circ(CX + 16, CY + 44, 170, 20, 60))} fill={PELE_S} opacity={0.7} />
  </Svg>
);
/** um dedo apontando para baixo; a ponta fica em (x, y) */
const Dedo: React.FC<{ x: number; y: number; rot?: number; esc?: number }> = ({ x, y, rot = 0, esc = 1 }) => (
  <Svg><g transform={`translate(${x} ${y}) rotate(${rot}) scale(${esc})`}>
    <path d="M-56 -1500 V-62 Q-56 0 0 0 Q56 0 56 -62 V-1500 Z" fill={PELE} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-32 -96 Q-32 -22 0 -22 Q32 -22 32 -96 Z" fill="#F4E6CB" stroke={N.tinta} strokeWidth={5} />
    {[-190, -210].map((dy, i) => <Traco key={i} pts={[[-40, dy - i * 14], [0, dy + 8 - i * 14], [40, dy - i * 14]]} w={5} seed={`dd${i}`} opacidade={0.5} />)}
  </g></Svg>
);
/** mesa de madeira fosca em perspectiva (borda de trás em `y0`) */
const Mesa: React.FC<{ y0?: number; sombra?: number }> = ({ y0 = 620, sombra = 1 }) => (
  <Svg>
    <path d={`M-20 ${y0} H1100 V1940 H-20 Z`} fill={MADEIRA} /><Traco pts={[[-20, y0], [540, y0 + 3], [1100, y0]]} w={10} seed="mesaB" />
    {[-560, -280, 0, 280, 560].map((dx, i) => <Traco key={i} pts={[[540 + dx, y0 + 10], [540 + dx * 2.7, 1930]]} w={5} seed={`tb${i}`} opacidade={0.35} />)}
    {Array.from({ length: 16 }, (_, i) => { const y = y0 + 60 + ((i * 173) % (1880 - y0)), x = (i * 331) % 900; return <line key={i} x1={x} y1={y} x2={x + 120 + (i % 3) * 60} y2={y + 4} stroke={MADEIRA_S} strokeWidth={4} opacity={0.4} />; })}
    {sombra > 0 ? <path d={poli(circ(CX + 26, CY + 62, 190 * sombra, 20, 54 * sombra))} fill={MADEIRA_S} opacity={0.75} /> : null}
  </Svg>
);
const Lata2D: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-92 -300 V0 Q0 34 92 0 V-300 Z" fill={ALU} stroke={N.tinta} strokeWidth={9} strokeLinejoin="round" /><path d="M40 -290 V10 Q70 6 92 0 V-300 Z" fill={ALU_S} opacity={0.7} />
    <path d={poli(circ(0, -300, 92, 20, 30))} fill={ALU_L} stroke={N.tinta} strokeWidth={8} /><path d={poli(circ(0, -300, 66, 18, 20))} fill={ALU} stroke={N.tinta} strokeWidth={4} /><path d={poli(circ(-12, -302, 20, 12, 8))} fill={ALU_S} stroke={N.tinta} strokeWidth={3} />
    <Traco pts={[[-92, -240], [0, -214], [92, -240]]} w={5} seed="lt1" opacidade={0.5} /><Traco pts={[[-92, -50], [0, -22], [92, -50]]} w={5} seed="lt2" opacidade={0.5} />
  </g>
);
const Numero: React.FC<{ txt: string; x: number; y: number; tam: number; esc?: number }> = ({ txt, x, y, tam, esc = 1 }) => (
  <div style={{ position: "absolute", left: x - 300, top: y, width: 600, textAlign: "center", fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: tam, lineHeight: 1, color: "#FFFFFF", WebkitTextStroke: `${Math.round(tam * 0.1)}px ${N.tinta}`, paintOrder: "stroke fill", fontVariantNumeric: "tabular-nums", transform: `scale(${esc})` }}>{txt}</div>
);
const Termometro: React.FC<{ x: number; valor: number; marca?: number }> = ({ x, valor, marca }) => {
  const yDe = (v: number) => mix(1170, 600, (v - 20) / 20), y = yDe(valor);
  return (
    <>
      <Svg>
        <path d={`M${x - 26} 574 Q${x - 26} 548 ${x} 548 Q${x + 26} 548 ${x + 26} 574 V1176 A56 56 0 1 1 ${x - 26} 1176 Z`} fill="#FBF6E9" stroke={N.tinta} strokeWidth={9} strokeLinejoin="round" />
        <circle cx={x} cy={1216} r={40} fill={QUENTE} /><path d={`M${x - 13} ${y} H${x + 13} V1200 H${x - 13} Z`} fill={QUENTE} />
        {[20, 25, 30, 35, 40].map((v) => <line key={v} x1={x + 26} y1={yDe(v)} x2={x + 52} y2={yDe(v)} stroke={N.tinta} strokeWidth={6} />)}
        {marca !== undefined ? <g><line x1={x - 60} y1={yDe(marca)} x2={x + 70} y2={yDe(marca)} stroke={N.tinta} strokeWidth={12} strokeDasharray="20 12" /><line x1={x - 60} y1={yDe(marca)} x2={x + 70} y2={yDe(marca)} stroke="#FFFFFF" strokeWidth={6} strokeDasharray="20 12" /></g> : null}
      </Svg>
      <Numero txt={`${valor.toFixed(1).replace(".", ",")}°`} x={x} y={452} tam={84} />
    </>
  );
};

// ---------- L1 e L16: o rosto em close, o reflexo de prata no queixo, a barra na mão ----------
const CAM_ROSTO = { dist: 13, elev: 0.26 };
const Pedacos: React.FC = () => (
  <Svg>{[[150, 1470, -12, 1], [900, 1490, 16, -1]].map(([x, y, rot, l], i) => (<g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${l} 1)`}>
    <path d="M-150 60 L-150 -50 Q-60 -86 20 -64 L50 -30 L24 -4 L70 26 L40 60 L84 92 L-30 110 Z" fill={ALU} stroke={N.tinta} strokeWidth={9} strokeLinejoin="round" /><path d="M-150 -50 Q-60 -86 20 -64 L-4 -40 Q-70 -56 -150 -22 Z" fill={ALU_S} />
    <Filete pts={[[22, -62], [50, -30], [24, -4], [70, 26], [40, 60], [82, 90]]} w={9} seed={`pc${i}`} />
  </g>))}</Svg>
);
const QuadroRosto: React.FC<{ t: number; e: number; olhar: number; d: number; pinga: number; pedacos?: boolean }> = ({ t, e, olhar, d, pinga, pedacos }) => {
  const cam = camG({ ...CAM_ROSTO, giro: 0.5, e });
  return (
    <Cena cam={cam} fundo={PAREDE} atras={<>
      <Hach /><Svg><path d="M-20 1420 H1100 V1940 H-20 Z" fill={MADEIRA} /><Traco pts={[[-20, 1420], [540, 1423], [1100, 1420]]} w={10} seed="mesaR" /></Svg>
      <AbsoluteFill style={{ transformOrigin: `${CX}px ${CY}px`, transform: `scale(${1 + 0.05 * e})` }}><Rosto expr="espanto" t={t} olhar={olhar} /><MaoLado /></AbsoluteFill>
      {pedacos ? <Pedacos /> : null}
    </>} sobre={pinga > 0 ? <Svg><Filete pts={[[CX + 108, CY + 16], [CX + 122, CY + 30 + 40 * pinga], [CX + 118, CY + 40 + 78 * pinga]]} w={15} p={1} seed="pingo" /></Svg> : null}>
      <Galio d={d} giro={0.4} esc={1.2} />
    </Cena>
  );
};
export const P01: React.FC = () => {
  const t = useT(), k = rampa(t, 0, PLANOS.p02, linear), e = punch(t, M.derrete, 0.7) + 0.4 * k;
  return <QuadroRosto t={t} e={e} olhar={mix(0.55, 1, rampa(t, M.metal1 - 0.1, M.metal1 + 0.15, EASE_OUT_EXPO))} d={0.1 * rampa(t, M.derrete, M.mao1 + 0.3)} pinga={rampa(t, M.derrete + 0.05, PLANOS.p02, Easing.out(Easing.quad))} />;
};
export const P16: React.FC = () => {
  const t = useT(), fim = (DURACAO - 1) / FPS, k = rampa(t, PLANOS.p16, fim, Easing.out(Easing.cubic)), e = (0.5 + punch(t, M.segurar, 0.5) * 0.5) * (1 - k);
  return <QuadroRosto t={t - fim} e={e} olhar={mix(1, 0.55, k)} d={0} pinga={0} pedacos />;
};

// ---------- L2–L3: a barra na mesa; a unha batendo ----------
export const P02: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p02, PLANOS.p03, linear), e = punch(t, M.galio2, 0.6), cam = camG({ dist: 9.5 - 0.8 * k, elev: 0.5, giro: 0.7 - 0.5 * k, e });
  return (<Cena cam={cam} fundo={PAREDE} atras={<><Hach /><Mesa /></>}><Galio giro={0.4} /></Cena>);
};
export const P03: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p03, PLANOS.p04, linear), e = punch(t, M.duro, 0.4) + punch(t, M.aluminio3, 0.4), cam = camG({ dist: 12 - 0.8 * k, elev: 0.45, giro: 0.2 - 0.25 * k, e });
  const bate = (em: number) => (t < em - 0.14 ? 0 : t < em ? rampa(t, em - 0.14, em, Easing.in(Easing.quad)) : 1 - rampa(t, em, em + 0.2, Easing.out(Easing.quad))), b = Math.max(bate(M.duro), bate(M.aluminio3)), entra = rampa(t, M.mesa3 - 0.1, M.mesa3 + 0.2, EASE_OUT_EXPO);
  const tx = CX + 60, ty = CY - 70 - 120 * (1 - b) - 900 * (1 - entra), onda = Math.max(pulso(t, M.duro, 0.35), pulso(t, M.aluminio3, 0.35));
  return (
    <Cena cam={cam} fundo={PAREDE} atras={<><Hach /><Mesa /><Svg><path d={poli(circ(868, 800, 120, 18, 30))} fill={MADEIRA_S} opacity={0.7} /><Lata2D x={850} y={800} s={1 + 0.06 * punch(t, M.igual3, 0.5)} /></Svg></>} sobre={<>
      <Dedo x={tx} y={ty} rot={-24} />
      {onda > 0 ? <Svg>{Array.from({ length: 7 }, (_, i) => { const a = Math.PI + (i / 6) * Math.PI, r0 = 120 + 110 * (1 - onda), r1 = r0 + 56; return <Traco key={i} pts={[[CX + Math.cos(a) * r0 * 1.3, CY - 20 + Math.sin(a) * r0], [CX + Math.cos(a) * r1 * 1.3, CY - 20 + Math.sin(a) * r1]]} w={9} seed={`on${i}`} cor="#FFFFFF" opacidade={onda} />; })}</Svg> : null}
    </>}><Galio giro={0.4} /></Cena>
  );
};

// ---------- L4–L6: na palma (vista de cima), os dois termômetros ----------
const QuadroPalma: React.FC<{ t: number; dist: number; e: number; fecha: number; sobre?: React.ReactNode; giro?: number }> = ({ t, dist, e, fecha, sobre, giro = 0.4 }) => (
  <Cena cam={camG({ dist, elev: 1.12, e })} fundo={ESCURO} atras={<><Hach op={0.25} cor={N.tintaS} /><AbsoluteFill style={{ transformOrigin: `${CX}px ${CY}px`, transform: `scale(${(13 / dist) * (1 + 0.12 * e)})` }}><Palma fecha={fecha} t={t} /></AbsoluteFill></>} sobre={sobre}>
    <Galio d={derretido(t)} giro={giro} />
  </Cena>
);
export const P04: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p04, PLANOS.p05, linear), fecha = rampa(t, M.pega - 0.05, M.mao4 + 0.1, Easing.inOut(Easing.quad)) * (1 - 0.35 * rampa(t, M.espera, M.espera + 0.4));
  return (<QuadroPalma t={t} dist={14.5 - 1.5 * k} e={punch(t, M.mao4, 0.5)} fecha={fecha} sobre={t >= M.espera ? <Svg>{[0, 1, 2].map((i) => <circle key={i} cx={CX - 60 + i * 60} cy={1210} r={16 * rampa(t, M.espera + i * 0.14, M.espera + i * 0.14 + 0.1, EASE_OUT_EXPO)} fill="#FFFFFF" stroke={N.tinta} strokeWidth={6} />)}</Svg> : null} />);
};
export const P05: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p05, PLANOS.p06, linear), e = punch(t, M.meio, 0.4) + punch(t, M.vira, 0.4), pinga = rampa(t, M.liquido5, PLANOS.p06, Easing.out(Easing.quad));
  return (<QuadroPalma t={t} dist={13 - 1 * k} e={e} fecha={0.2} sobre={<>
    <Termometro x={150} valor={temp1(t)} marca={29.8} />
    {pinga > 0 ? <Svg><Filete pts={[[CX + 118, CY + 30], [CX + 150, CY + 60 + 30 * pinga], [CX + 156, CY + 80 + 70 * pinga]]} w={16} seed="pg5" /></Svg> : null}
  </>} />);
};
export const P06: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p06, PLANOS.p07, linear), e = punch(t, M.sete, 0.5), entra = rampa(t, M.mao6 - 0.1, M.mao6 + 0.15, EASE_OUT_EXPO);
  return (<QuadroPalma t={t} dist={12 - 0.8 * k} e={e} fecha={0.2} sobre={<>
    <Termometro x={150} valor={29.8} marca={29.8} />
    <AbsoluteFill style={{ transform: `translateX(${(1 - entra) * 300}px)` }}><Termometro x={930} valor={temp2(t)} marca={29.8} /></AbsoluteFill>
    <Svg><Filete pts={[[CX + 118, CY + 30], [CX + 150, CY + 90], [CX + 156, CY + 150 + 60 * k]]} w={16} seed="pg5" /></Svg>
  </>} />);
};

// ---------- L7: a poça escorre entre os dedos (close extremo, a mão inclinada) ----------
const FENDAS: Pt[] = [[826, 1318], [563, 1326], [300, 1318]];
export const P07: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p07, PLANOS.p08, linear), e = punch(t, M.dedos, 0.5), treme = t < M.escorre ? Math.sin(t * 40) * 0.04 : 0;
  return (
    <Cena cam={camG({ dist: 8.6 - 0.6 * k, elev: 1.12, e })} fundo={ESCURO} atras={<AbsoluteFill style={{ transformOrigin: `${CX}px ${CY}px`, transform: `rotate(180deg) scale(${1.9 + 0.1 * k + 0.1 * e})` }}><Palma t={t} /></AbsoluteFill>} sobre={<Svg>
      {FENDAS.map(([fx, fy], i) => { const p = rampa(t, M.escorre + i * 0.12, M.entre7 + 0.35 + i * 0.12, Easing.in(Easing.quad)), cai = rampa(t, M.dedos - 0.1 + i * 0.08, PLANOS.p08 + 0.2, linear); return (<g key={i}>
        <Filete pts={[[CX + (fx - CX) * 0.22, CY + 70], [mix(CX, fx, 0.6) + Math.sin(i * 2) * 30, mix(CY, fy, 0.55)], [fx, fy], [fx + (i - 1) * 8, fy + 330], [fx + (i - 1) * 14, 1990]]} w={46 - i * 6} p={p} seed={`fl7${i}`} />
        {cai > 0 ? <Gotinha x={fx + (i - 1) * 60 + 70} y={1500 + 500 * cai} r={24} /> : null}
      </g>); })}
    </Svg>}>
      <Galio d={1} esc={1.25 - 0.3 * rampa(t, M.escorre, PLANOS.p08)} pos={[treme, 0, 0]} />
    </Cena>
  );
};

// ---------- L8: o rosto calmo ----------
export const P08: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p08, PLANOS.p09, linear), e = punch(t, M.esteve, 0.6), sorri = t >= M.nunca, q = punch(t, M.quente, 0.8);
  return (
    <Cena cam={camG({ ...CAM_ROSTO, giro: 0.5, e })} fundo={PAREDE} atras={<>
      <Hach /><Svg><path d="M-20 1420 H1100 V1940 H-20 Z" fill={MADEIRA} /><Traco pts={[[-20, 1420], [540, 1423], [1100, 1420]]} w={10} seed="mesaR" /></Svg>
      <AbsoluteFill style={{ transformOrigin: `${CX}px ${CY}px`, transform: `scale(${1.04 + 0.04 * k + 0.05 * e})` }}><Rosto expr={sorri ? "sorriso" : "neutro"} t={t} reflexo={0.9} /><MaoLado /></AbsoluteFill>
    </>} sobre={t >= M.quente ? <Svg><g transform={`translate(905 560) scale(${0.5 + 0.3 * Math.min(1, q * 1.5)})`}>
      <path d="M0 70 Q-70 0 -40 -80 Q-14 -150 0 -210 Q54 -130 46 -70 Q72 -10 0 70 Z" fill={N.ocre} stroke={N.tinta} strokeWidth={9} strokeLinejoin="round" />
      <Traco pts={[[-80, -190], [80, 60]]} w={20} seed="x8a" cor={N.tinta} /><Traco pts={[[80, -190], [-80, 60]]} w={20} seed="x8b" cor={N.tinta} /><Traco pts={[[-80, -190], [80, 60]]} w={10} seed="x8a" cor="#FFFFFF" /><Traco pts={[[80, -190], [-80, 60]]} w={10} seed="x8b" cor="#FFFFFF" />
    </g></Svg> : null}>
      <Galio d={1} esc={0.9} />
    </Cena>
  );
};

// ---------- L9: de volta à mesa, endurece de novo ----------
export const P09: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p09, PLANOS.p10, linear), e = punch(t, M.novo, 0.6), duro = t >= M.novo, sai = rampa(t, M.ele9 - 0.1, M.ele9 + 0.5, Easing.in(Easing.quad)), cai = rampa(t, M.mesa9 - 0.18, M.mesa9, Easing.in(Easing.quad)), cresce = rampa(t, M.endurece, M.novo, linear), cam = camG({ dist: 10.5 - 1 * k, elev: 0.55, giro: -0.3 + 0.4 * k, e });
  return (
    <Cena cam={cam} fundo={PAREDE} atras={<><Hach /><Mesa sombra={0.5 + 0.6 * cai} /></>} sobre={<>
      <AbsoluteFill style={{ transform: `translate(${-200 * sai}px, ${-1300 * sai}px) rotate(${-16 - 20 * rampa(t, M.devolve, M.mesa9)}deg)`, transformOrigin: `${CX}px ${CY}px` }}><MaoLado y={CY - 330} /></AbsoluteFill>
      {cresce > 0 && !duro ? <Svg>{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + 0.2, r0 = 200, r1 = 200 - 170 * cresce * (0.6 + 0.4 * hash(i, 3)); return <Traco key={i} pts={[[CX + Math.cos(a) * r0 * 1.2, CY + 10 + Math.sin(a) * r0 * 0.5], [CX + Math.cos(a + 0.2) * mix(r0, r1, 0.5) * 1.2, CY + 10 + Math.sin(a + 0.2) * mix(r0, r1, 0.5) * 0.5], [CX + Math.cos(a) * r1 * 1.2, CY + 10 + Math.sin(a) * r1 * 0.5]]} w={7} seed={`cr9${i}`} cor="#FFFFFF" />; })}</Svg> : null}
    </>}>
      {duro ? <Galio forma="cristal" esc={1 + 0.1 * pulso(t, M.novo, 0.3)} giro={0.3} /> : <Galio d={1} esc={0.95} pos={[0, 2.2 * (1 - cai), 0]} />}
    </Cena>
  );
};

// ---------- L10 (virada): a gota e a chapa cinza ----------
const Chapa: React.FC<{ y: number }> = ({ y }) => (
  <Svg>
    <path d={`M-20 ${y} H1100 V1940 H-20 Z`} fill={ALU} /><path d={`M-20 ${y} H1100 V${y + 26} H-20 Z`} fill={ALU_L} /><Traco pts={[[-20, y], [540, y + 3], [1100, y]]} w={10} seed="chapa" />
    {Array.from({ length: 22 }, (_, i) => { const yy = y + 60 + i * 44, x = (i * 257) % 700; return <line key={i} x1={x} y1={yy} x2={x + 260 + (i % 4) * 70} y2={yy} stroke={i % 2 ? ALU_S : ALU_L} strokeWidth={4} opacity={0.6} />; })}
  </Svg>
);
export const P10: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p10, PLANOS.p11, linear), e = punch(t, M.solido, 0.5), dist = 12 - 0.8 * k, ppu = ppuDe(dist, e), sobe = rampa(t, M.passa1 - 0.1, M.passa2 + 0.25, Easing.inOut(Easing.quad)), yChapa = mix(1620, CY + 0.22 * ppu + 46, sobe);
  const q = rampa(t, M.metal10 - 0.05, M.solido, Easing.in(Easing.quad)), quica = t >= M.solido ? Math.abs(Math.sin((t - M.solido) * 11)) * 70 * Math.max(0, 1 - (t - M.solido) / 0.7) : 0, yPed = mix(420, yChapa - 44, q) - quica, xis = rampa(t, M.nao10 - 0.03, M.nao10 + 0.12, EASE_OUT_EXPO);
  return (
    <Cena cam={camG({ dist, elev: 0.12, e })} fundo={ESCURO} atras={<><Hach op={0.25} cor={N.tintaS} /><Chapa y={yChapa} /></>} sobre={<>
      <Dedo x={CX} y={CY - 0.2 * ppu - 4} />
      {t >= M.metal10 - 0.05 ? <Svg><g transform={`translate(240 ${yPed}) rotate(${(1 - q) * 80})`}><path d="M-70 40 L-52 -34 L40 -46 L78 8 L44 46 Z" fill={PRATA} stroke={N.tinta} strokeWidth={9} strokeLinejoin="round" /><path d="M-52 -34 L40 -46 L20 -6 L-36 0 Z" fill="#FFFFFF" /><path d="M-70 40 L-36 0 L20 -6 L44 46 Z" fill={PRATA_S} opacity={0.55} /></g>
        {t >= M.solido ? Array.from({ length: 6 }, (_, i) => { const a = Math.PI + (i / 5) * Math.PI, u = pulso(t, M.solido, 0.35), r0 = 90 + 60 * (1 - u); return u > 0 ? <Traco key={i} pts={[[240 + Math.cos(a) * r0, yChapa - 10 + Math.sin(a) * r0 * 0.7], [240 + Math.cos(a) * (r0 + 44), yChapa - 10 + Math.sin(a) * (r0 + 44) * 0.7]]} w={9} seed={`bt${i}`} cor="#FFFFFF" opacidade={u} /> : null; }) : null}
        {xis > 0 ? <g transform={`translate(240 ${yChapa + 130}) scale(${xis})`}><Traco pts={[[-50, -50], [50, 50]]} w={26} seed="xa" cor={N.tinta} /><Traco pts={[[50, -50], [-50, 50]]} w={26} seed="xb" cor={N.tinta} /><Traco pts={[[-50, -50], [50, 50]]} w={14} seed="xa" cor="#FFFFFF" /><Traco pts={[[50, -50], [-50, 50]]} w={14} seed="xb" cor="#FFFFFF" /></g> : null}
      </Svg> : null}
    </>}>
      <Galio forma="gota" esc={1 + 0.05 * Math.sin(t * 5)} />
    </Cena>
  );
};

// ---------- L11: a gota encosta na lata ----------
const RL = 1.2, HL = 3.4;
const useLata = () => React.useMemo(() => ({ corpo: new THREE.CylinderGeometry(RL, RL, 1, 36), aro: new THREE.TorusGeometry(RL * 0.94, 0.07, 10, 40), disco: new THREE.CircleGeometry(RL * 0.86, 36) }), []);
export const P11: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p11, PLANOS.p12, linear), e = punch(t, M.gota, 0.5) + 0.5 * rampa(t, M.aluminio11, PLANOS.p12), dist = 13 - 1 * k, ppu = ppuDe(dist, e), g = useLata();
  const achata = t < M.gota ? 0 : 0.45 * rampa(t, M.gota, M.gota + 0.12, EASE_OUT_EXPO) + 0.4 * rampa(t, M.aluminio11, M.aluminio11 + 0.3), topo = t < M.gota ? -mix(0.9, 0.22, rampa(t, M.uma - 0.1, M.gota, Easing.in(Easing.quad))) : -0.22 * (1 - 0.7 * achata), sai = rampa(t, M.pedaco - 0.05, M.pedaco + 0.4, Easing.in(Easing.quad)), onda = pulso(t, M.gota, 0.4);
  return (
    <Cena cam={camG({ dist, elev: 0.42, giro: 0.15 - 0.2 * k, e })} fundo={ESCURO} atras={<><Hach op={0.25} cor={N.tintaS} /><Svg><path d="M-20 1500 H1100 V1940 H-20 Z" fill={MADEIRA_S} /><Traco pts={[[-20, 1500], [540, 1503], [1100, 1500]]} w={10} seed="mesa11" /></Svg></>} sobre={<>
      <Dedo x={CX} y={CY - 0.2 * ppu - 4 - 1500 * sai} />
      {onda > 0 ? <Svg>{[0, 1].map((i) => <ellipse key={i} cx={CX} cy={CY + 0.2 * ppu} rx={(120 + 260 * (1 - onda)) * (1 + i * 0.3)} ry={(120 + 260 * (1 - onda)) * (1 + i * 0.3) * 0.36} fill="none" stroke="#FFFFFF" strokeWidth={9 * onda} />)}</Svg> : null}
    </>}>
      <group position={[0, topo, 0]}>
        <Solido geo={g.corpo} cor={ALU} contorno={0.04} pos={[0, -HL / 2, 0]} esc={[1, HL, 1]} />
        <Solido geo={g.aro} cor={ALU_L} pos={[0, 0.0, 0]} rot={[Math.PI / 2, 0, 0]} sombra={false} /><Solido geo={g.disco} cor={ALU_S} basico pos={[0, 0.012, 0]} rot={[-Math.PI / 2, 0, 0]} sombra={false} />
      </group>
      <Galio forma="gota" achata={achata} />
    </Cena>
  );
};

// ---------- L12–L14: por dentro do metal (mosaico de grãos) ----------
const A = 92, H3 = Math.sqrt(3) * A;
type Cel = { c: Pt; v: Pt[]; tom: number; dist: number; ord: number };
const vert = (cx: number, cy: number, k: number): Pt => { const x = cx + A * Math.cos((k * Math.PI) / 3), y = cy + A * Math.sin((k * Math.PI) / 3), ix = Math.round((x - CX) / (A / 2)), iy = Math.round((y - CY) / (H3 / 2)); return [x + (hash(ix, iy) - 0.5) * A * 0.5, y + (hash(iy + 31, ix + 17) - 0.5) * A * 0.5]; };
const CELS: Cel[] = (() => {
  const cels: Cel[] = [];
  for (let q = -5; q <= 5; q++) for (let r = -10; r <= 10; r++) { const cx = CX + 1.5 * A * q, cy = CY + H3 * (r + q / 2); if (cy < -140 || cy > 2060) continue; cels.push({ c: [cx, cy], v: [0, 1, 2, 3, 4, 5].map((k) => vert(cx, cy, k)), tom: Math.floor(hash(q + 50, r + 50) * 4), dist: Math.hypot(cx - CX, cy - CY), ord: 0 }); }
  cels.slice().sort((a, b) => a.dist - b.dist).forEach((c, i) => { c.ord = i; });
  return cels;
})();
const ARESTAS: { a: Pt; b: Pt; dist: number; j: number }[] = (() => { const m = new Map<string, { a: Pt; b: Pt; dist: number; j: number }>(); CELS.forEach((c) => c.v.forEach((a, k) => { const b = c.v[(k + 1) % 6], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, key = `${Math.round(mx)}_${Math.round(my)}`; if (!m.has(key)) m.set(key, { a, b, dist: Math.hypot(mx - CX, my - CY), j: hash(Math.round(mx), Math.round(my)) }); })); return [...m.values()]; })();
const TONS = ["#A3A4A7", "#8E8F93", "#B3B4B6", "#989A9D"];
const SALTA = [CELS.reduce((m, c, i) => (Math.hypot(c.c[0] - 700, c.c[1] - 860) < Math.hypot(CELS[m].c[0] - 700, CELS[m].c[1] - 860) ? i : m), 0), CELS.reduce((m, c, i) => (Math.hypot(c.c[0] - 360, c.c[1] - 1100) < Math.hypot(CELS[m].c[0] - 360, CELS[m].c[1] - 1100) ? i : m), 0)];
const Mosaico: React.FC<{ linhas: number; acesos: number; cola?: number; prata?: number; solta?: (c: Cel, i: number) => { d: number; rot: number }; esc?: number }> = ({ linhas, acesos, cola = 0, prata = 0, solta, esc = 1 }) => (
  <AbsoluteFill style={{ background: "#232225", transformOrigin: `${CX}px ${CY}px`, transform: `scale(${esc})` }}><Svg>
    {CELS.map((c, i) => { const s = solta ? solta(c, i) : { d: 0, rot: 0 }, ux = c.dist ? (c.c[0] - CX) / c.dist : 0, uy = c.dist ? (c.c[1] - CY) / c.dist : 0, aceso = c.ord / CELS.length < acesos; return (
      <g key={i} transform={`translate(${ux * s.d} ${uy * s.d}) rotate(${s.rot} ${c.c[0]} ${c.c[1]})`}>
        <path d={poli(c.v)} fill={aceso ? TONS[c.tom] : ALU} stroke={solta ? N.tinta : "#3F4044"} strokeWidth={solta ? 13 : (5 + 6 * cola) * linhas} strokeLinejoin="round" strokeOpacity={solta ? 1 : linhas} />
        {solta ? <><path d={poli(c.v)} fill="none" stroke={PRATA} strokeWidth={7} strokeLinejoin="round" /><path d={poli(c.v)} fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeLinejoin="round" /></> : null}
        {aceso ? [0, 1, 2].map((n) => <line key={n} x1={c.c[0] - 40} y1={c.c[1] - 24 + n * 24} x2={c.c[0] + 40} y2={c.c[1] - 34 + n * 24 + (c.tom - 1.5) * 10} stroke="#FFFFFF" strokeWidth={3} opacity={0.22} />) : null}
      </g>); })}
    {linhas < 1 ? Array.from({ length: 30 }, (_, i) => { const y = 30 + i * 64, x = (i * 257) % 600; return <line key={`e${i}`} x1={x} y1={y} x2={x + 300 + (i % 4) * 80} y2={y} stroke={i % 2 ? ALU_S : ALU_L} strokeWidth={4} opacity={0.6 * (1 - linhas)} />; }) : null}
    {!solta && prata > 0 ? ARESTAS.filter((a) => a.dist < prata * (0.8 + 0.4 * a.j)).map((a, i) => { const w = Math.max(7, 17 - a.dist / 70); return (<g key={`p${i}`}><line x1={a.a[0]} y1={a.a[1]} x2={a.b[0]} y2={a.b[1]} stroke={N.tinta} strokeWidth={w + 8} strokeLinecap="round" /><line x1={a.a[0]} y1={a.a[1]} x2={a.b[0]} y2={a.b[1]} stroke={PRATA} strokeWidth={w} strokeLinecap="round" /><line x1={a.a[0]} y1={a.a[1] - 1} x2={a.b[0]} y2={a.b[1] - 1} stroke="#FFFFFF" strokeWidth={w * 0.3} strokeLinecap="round" /></g>); }) : null}
  </Svg></AbsoluteFill>
);
const SombraGota: React.FC<{ r: number; op?: number }> = ({ r, op = 0.5 }) => <Svg><path d={poli(circ(CX + 30, CY + 50, r, 18, r * 0.8))} fill={N.tintaS} opacity={op} /></Svg>;
export const P12: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p12, PLANOS.p13, linear), entra = rampa(t, M.dentro - 0.1, M.dentro + 0.2, EASE_OUT_EXPO), e = punch(t, M.dentro, 0.4);
  return (
    <Cena cam={camG({ dist: 12, elev: 1.25, e })} fundo="#232225" atras={<><Mosaico linhas={mix(0.22, 1, entra)} acesos={rampa(t, M.graozinhos - 0.05, M.colados, linear)} cola={rampa(t, M.colados, M.colados + 0.2, EASE_OUT_EXPO)} esc={mix(1.7, 1, entra) + 0.04 * k} /><SombraGota r={96 - 10 * k} /></>}>
      <Galio forma="gota" esc={1.15 + 0.03 * Math.sin(t * 5)} />
    </Cena>
  );
};
export const P13: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p13, PLANOS.p14, linear), e = punch(t, M.eles, 0.5), entra = rampa(t, M.entra - 0.05, M.eles + 0.25, Easing.out(Easing.quad)), afunda = rampa(t, M.galio13, M.cola, Easing.inOut(Easing.quad));
  return (
    <Cena cam={camG({ dist: 12, elev: 1.25, e })} fundo="#232225" atras={<><Mosaico linhas={1} acesos={1} cola={1} prata={entra > 0 ? 70 + 1250 * entra : 0} esc={1.04 + 0.05 * k + 0.05 * e} /><SombraGota r={86 * (1 - 0.7 * afunda)} /></>}>
      <Galio forma="gota" esc={1.15 - 0.5 * afunda} achata={0.5 * afunda} />
    </Cena>
  );
};
export const P14: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p14, PLANOS.p15, linear), e = punch(t, M.um14, 0.4) + punch(t, M.outro, 0.4), janela = (PLANOS.p15 - M.solta) * 0.85;
  const solta = (c: Cel, i: number) => { if (c.ord === 0) return { d: 0, rot: 0 }; const j = SALTA.indexOf(i); if (j >= 0) { const q = rampa(t, j ? M.outro : M.um14, (j ? M.outro : M.um14) + 0.22, EASE_OUT_EXPO); return { d: 20 + 120 * q, rot: (j ? -16 : 14) * q }; } const q = rampa(t, M.solta + (c.ord / CELS.length) * janela, M.solta + (c.ord / CELS.length) * janela + 0.25, EASE_OUT_EXPO); return { d: 34 * q * (0.6 + 0.8 * hash(i, 5)), rot: (hash(i, 6) - 0.5) * 9 * q }; };
  return (
    <Cena cam={camG({ dist: 12, elev: 1.25, e })} fundo="#232225" atras={<Mosaico linhas={1} acesos={1} cola={1} solta={solta} esc={1.09 - 0.07 * k + 0.04 * e} />}>
      <Galio forma="gota" esc={0.65} achata={0.5} />
    </Cena>
  );
};

// ---------- L15 (revelação): dois dedos rasgam a lata igual papel ----------
const serra = (y: number) => 0.16 * Math.sin(y * 5.3) + 0.1 * Math.sin(y * 11.7 + 1);
const geoAba = (lado: 1 | -1, hf: number) => {
  const ny = 16, nx = 14, pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= ny; j++) { const yy = (j / ny) * hf, jg = serra(yy - hf) * Math.min(1, yy / 0.4); for (let i = 0; i <= nx; i++) { const th = lado > 0 ? mix(jg, Math.PI, i / nx) : mix(-Math.PI, jg, i / nx); pos.push(RL * Math.sin(th), yy, RL * Math.cos(th)); } }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
const DedosPinca: React.FC<{ p: Pt; lado: number; ang: number }> = ({ p, lado, ang }) => (
  <g transform={`translate(${p[0]} ${p[1]}) scale(${lado * 0.8} 0.8) rotate(${ang * 50 + 18})`}>
    <path d="M-40 -1200 L-70 -40 Q-70 30 -10 34 Q50 30 54 -40 L110 -1200 Z" fill={PELE_S} stroke={N.tinta} strokeWidth={9} strokeLinejoin="round" transform="translate(70 -30) rotate(14)" />
    <path d="M-60 -1200 L-64 -50 Q-64 40 0 44 Q64 40 64 -50 L90 -1200 Z" fill={PELE} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" /><path d="M-36 -80 Q-36 8 0 8 Q36 8 36 -80 Z" fill="#F4E6CB" stroke={N.tinta} strokeWidth={5} />
  </g>
);
export const P15: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p15, PLANOS.p16, linear), e = 0.6 * punch(t, M.a15, 0.5) + 0.6 * punch(t, M.rasga, 0.5), dist = 16.5 - 1.2 * k, cam = camG({ dist, elev: 0.2, giro: 0.1 - 0.16 * k, e }), pj = projetor(cam), g = useLata();
  const rasgo = rampa(t, M.rasga, M.rasga + 0.24, Easing.out(Easing.cubic)), hf = mix(0.55, 0.95, rampa(t, M.lata, M.amassava, linear)) + 1.85 * rasgo + 0.15 * rampa(t, M.papel, PLANOS.p16, linear), ang = mix(0.1, 0.2, rampa(t, M.lata, M.amassava, linear)) + 0.52 * rasgo + 0.14 * rampa(t, M.papel, PLANOS.p16, Easing.out(Easing.quad)), hb = HL - hf;
  const q = Math.round(hf * 200), abas = React.useMemo(() => ({ d: geoAba(1, q / 200), e: geoAba(-1, q / 200) }), [q]);
  React.useEffect(() => () => { abas.d.dispose(); abas.e.dispose(); }, [abas]);
  const eixo = new THREE.Vector3(0, 0, 1), noMundo = (lado: number, th: number, yy: number) => new THREE.Vector3(RL * Math.sin(th), yy, RL * Math.cos(th)).applyAxisAngle(eixo, -lado * ang).add(new THREE.Vector3(0, 0, -RL));
  const borda = (lado: number) => Array.from({ length: 9 }, (_, j) => { const yy = (j / 8) * Math.min(hf, 1.5); return pj(noMundo(lado, serra(yy - hf) * Math.min(1, yy / 0.4), yy)); });
  return (
    <Cena cam={cam} fundo={ESCURO} atras={<><Hach op={0.25} cor={N.tintaS} /><Svg><path d="M-20 1560 H1100 V1940 H-20 Z" fill={MADEIRA_S} /><Traco pts={[[-20, 1560], [540, 1563], [1100, 1560]]} w={10} seed="mesa15" /></Svg></>} sobre={<Svg>
      {[1, -1].map((l) => <Filete key={l} pts={borda(l)} w={15} seed={`bd${l}`} />)}
      {[1, -1].map((l) => <DedosPinca key={`d${l}`} p={pj(noMundo(l, l * 0.55, Math.min(hf - 0.12, 1.5)))} lado={l} ang={ang} />)}
      {rasgo > 0 && rasgo < 1 ? Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + (i - 4) * 0.3, r0 = 120 + 260 * rasgo; return <Traco key={i} pts={[[CX + Math.cos(a) * r0, CY - 60 + Math.sin(a) * r0], [CX + Math.cos(a) * (r0 + 80), CY - 60 + Math.sin(a) * (r0 + 80)]]} w={10} seed={`rg${i}`} cor="#FFFFFF" opacidade={1 - rasgo} />; }) : null}
    </Svg>}>
      <group position={[0, 0, -RL]}>
        <Solido geo={g.corpo} cor={ALU} contorno={0.04} pos={[0, -hb / 2, 0]} esc={[1, hb, 1]} />
        <group rotation={[0, 0, -ang]}><Solido geo={abas.d} cor={ALU} contorno={0.04} lado={THREE.DoubleSide} /></group>
        <group rotation={[0, 0, ang]}><Solido geo={abas.e} cor={ALU} contorno={0.04} lado={THREE.DoubleSide} /></group>
      </group>
      <Galio forma="gota" esc={0.8} achata={0.25} />
    </Cena>
  );
};

/** capa: o rosto em close olhando a barra, o reflexo de prata no queixo */
export const CenaCapa: React.FC = () => <QuadroRosto t={0.3} e={0.3} olhar={1} d={0.06} pinga={0.5} />;
