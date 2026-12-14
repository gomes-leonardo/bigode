// Kit "abelha" (Short "Por que a abelha morre depois de picar?"): peças 3D paramétricas, em unidades do MACRO (a abelha mede
// ~1,25 de ponta a ponta) e em metros no JARDIM de maquete. Tudo é função fechada dos parâmetros e do quadro (semente fixa):
//  · ABELHA operária: corpo âmbar-mel com listras carvão (torno com cores por vértice), pelos finos instanciados, olhos
//    compostos brilhantes, antenas articuladas, 6 patas, asas de vidro iridescente que batem em borrão (leque simétrico de
//    "fantasmas": o mesmo desenho em todo quadro → período de 2 quadros sem cintilar).
//  · CONJUNTO DO FERRÃO: duas lancetas de vidro âmbar-escuro com FARPAS viradas para trás, bulbo, BOLSA DE VENENO violeta
//    que pulsa, feixes de músculo âmbar, o fio do intestino e o GÂNGLIO que pisca; o ELÁSTICO âmbar translúcido da barriga.
//  · PELE estilizada (pêssego com poros, halo coral, tenda que sobe com o puxão) e o CORTE em camadas (pêssego por cima,
//    camada elástica rosada embaixo, que se fecha em volta das farpas); GOTAS de veneno; ANZOL de metal escovado.
//  · FEROMÔNIO em fitas amarelo-banana + BANANA de vidro; MAPA DO BRASIL de favo; ENXAME instanciado; FOLHA larga;
//    RELÓGIO fantasma sem números; o JARDIM/PRAÇA de maquete ao entardecer com banco e pontos dourados.
import React from "react";
import * as THREE from "three";
import { G, Inst, alinha, bola, c01, hash, mat, mix, mixCor, pinta } from "../banho/base";
import type { Vec3 } from "../Planeta3D";

export const CB = {
  mel: "#F2A900", melL: "#FFD15C", melE: "#B87800", melP: "#F7D27A", carvao: "#1E1A16", carvaoL: "#3A332B",
  violeta: "#8A5CF6", violetaL: "#B79CFF", violetaE: "#5B34C9", coral: "#E0533F", coralL: "#F4A08F",
  pessego: "#E9B48F", pessegoE: "#D49A74", rosa: "#EE9AA6", rosaE: "#C9707E", banana: "#FFE066",
  fundo: "#12241A", fundoE: "#0E1A12", folha: "#3F8F3A", folhaE: "#24592A", mant: "#F7DC72", menta: "#5FE0B6",
  cera: "#E8A33A", ceraE: "#7A4A12", traco: "#2A1C12", creme: "#F3E6CF", madeira: "#7A5233", ouro: "#FFD98A",
} as const;
const PI = Math.PI;
const sst = (a: number, b: number, x: number) => { const k = c01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const v3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** malha instanciada com COR por instância (a cor de cada uma muda pelo quadro) */
export const InstC: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; n: number; f: (i: number, o: THREE.Object3D, c: THREE.Color) => void; ordem?: number; sombra?: boolean }> = ({ g, m, n, f, ordem = 0, sombra = false }) => {
  const im = React.useMemo(() => { const x = new THREE.InstancedMesh(g, m, n); x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); x.frustumCulled = false; return x; }, [g, m, n]);
  const o = React.useMemo(() => new THREE.Object3D(), []), c = React.useMemo(() => new THREE.Color(), []);
  im.renderOrder = ordem; im.castShadow = sombra;
  React.useLayoutEffect(() => {
    for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); c.set("#ffffff"); f(i, o, c); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c); }
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  return <primitive object={im} />;
};
/** cilindro unitário (eixo y, de 0 a 1) para ligar dois pontos */
const cilU = (n = 10) => G(`cilU${n}`, () => { const g = new THREE.CylinderGeometry(1, 1, 1, n, 1); g.translate(0, 0.5, 0); return g; });
/** fuso unitário (eixo y, 0→1): mais fino no meio — o ELÁSTICO da barriga e os feixes de músculo */
const fuso = (afina = 0.45) => G(`fuso${afina}`, () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector2(1 - afina * Math.sin(PI * u), u)); } return new THREE.LatheGeometry(pts, 20); });
/** liga a→b com um objeto de eixo y unitário (raio r) */
const liga = (o: THREE.Object3D, a: Vec3, b: Vec3, r: number) => { o.position.set(...a); const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); alinha(o, b[0] - a[0], b[1] - a[1], b[2] - a[2]); o.scale.set(r, L, r); };
const Liga: React.FC<{ a: Vec3; b: Vec3; r: number; m: THREE.Material; g?: THREE.BufferGeometry; ordem?: number }> = ({ a, b, r, m, g = cilU(), ordem = 0 }) => {
  const ref = React.useRef<THREE.Mesh>(null);
  React.useLayoutEffect(() => { if (ref.current) liga(ref.current, a, b, r); });
  return <mesh ref={ref} geometry={g} material={m} renderOrder={ordem} />;
};
const vidroM = (k: string, cor: string, op: number, emis = "#000000", ei = 0) => mat(`vidro${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, emissive: emis, emissiveIntensity: ei, depthWrite: false, side: THREE.DoubleSide }));
/** material com opacidade variável (clone por chave; a opacidade é posta a cada quadro) */
export const useOp = <T extends THREE.Material>(m: T, op: number): T => { const c = React.useMemo(() => m.clone() as T, [m]); c.opacity = m.opacity * op; c.transparent = m.transparent || op < 0.999; c.depthWrite = m.depthWrite && op >= 0.999; c.visible = op > 0.002; return c; };

// =====================================================================================================================
// TEXTURAS
// =====================================================================================================================
const texPoros = () => pinta("abelhaPoros", 1024, 1024, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024, s = 1 + r() * 2.6; g.fillStyle = `rgba(150,92,70,${0.1 + 0.18 * r()})`; g.beginPath(); g.ellipse(x, y, s, s * (0.7 + 0.5 * r()), r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(170,110,90,0.10)"; g.lineWidth = 1.2;
  for (let i = 0; i < 160; i++) { const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30 * (r() - 0.5), y + 30 * (r() - 0.5), x + 70 * (r() - 0.5), y + 70 * (r() - 0.5)); g.stroke(); }
}, { rep: true });
const texBorda = () => pinta("abelhaBorda", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "#fff"); gr.addColorStop(0.62, "#fff"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, { cor: false });
const texAsa = () => pinta("abelhaAsa", 256, 128, (g) => {
  g.clearRect(0, 0, 256, 128); g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(128, 64, 124, 60, 0, 0, 7); g.fill();
  g.strokeStyle = "rgba(60,40,20,0.9)"; g.lineWidth = 2.2;
  [[8, 64, 250, 50], [8, 64, 230, 86], [40, 60, 150, 14], [60, 70, 170, 112], [110, 52, 200, 30]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2, (b + d) / 2 - 8, c, d); g.stroke(); });
  g.lineWidth = 1.2; [[120, 20, 140, 104], [175, 26, 190, 98], [70, 32, 86, 98]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
});
export const texBrilho = (cor: string) => pinta(`abelhaBri${cor}`, 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, cor); gr.addColorStop(0.35, cor + "aa"); gr.addColorStop(1, cor + "00"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const texListras = () => pinta("abelhaListras", 64, 256, (g) => { g.fillStyle = CB.mel; g.fillRect(0, 0, 64, 256); g.fillStyle = CB.carvao; [[0, 50], [96, 128], [160, 190], [222, 256]].forEach(([a, b]) => g.fillRect(0, a, 64, b - a)); });
const texFolha = () => pinta("abelhaFolha", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, "#2F7A30"); gr.addColorStop(0.5, "#4FA046"); gr.addColorStop(1, "#2F7A30"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(210,240,170,0.55)"; g.lineWidth = 7; g.beginPath(); g.moveTo(256, 512); g.lineTo(256, 0); g.stroke(); g.lineWidth = 2.5;
  for (let i = 0; i < 9; i++) { const y = 470 - i * 52; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(256, y); g.quadraticCurveTo(256 + s * 120, y - 50, 256 + s * 240, y - 110); g.stroke(); }); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(20,60,20,${0.08 * r()})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
});
const texCeu = () => pinta("abelhaCeu", 16, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#0B1610"); gr.addColorStop(0.36, "#163222"); gr.addColorStop(0.47, "#5A4A22"); gr.addColorStop(0.5, "#B8692A"); gr.addColorStop(0.53, "#3A3A1E"); gr.addColorStop(0.62, "#14261A"); gr.addColorStop(1, "#0B160F"); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); });
const texGrama = () => pinta("abelhaChao", 512, 512, (g, r) => { g.fillStyle = "#1E3F22"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 3000; i++) { const v = 30 + 60 * r(); g.fillStyle = `rgba(${v * 0.6},${v + 30},${v * 0.5},0.5)`; g.fillRect(r() * 512, r() * 512, 2, 5); } }, { rep: true });

// =====================================================================================================================
// A ABELHA (eixo +x = da cabeça para a cauda; origem no centro do tórax; +y para cima)
// =====================================================================================================================
const ABD_L = 0.64, ABD_X0 = 0.16;
const raioAbd = (u: number) => 0.035 + 0.185 * Math.sin(PI * Math.min(1, 0.05 + 0.95 * u)) ** 0.75;
const corAbd = (u: number) => { const faixa = (a: number, b: number) => sst(a - 0.025, a + 0.025, u) * (1 - sst(b - 0.025, b + 0.025, u)); const k = Math.max(faixa(0.3, 0.4), faixa(0.52, 0.62), faixa(0.73, 0.82), sst(0.9, 0.96, u)); return mixCor(CB.mel, CB.carvao, k); };
/** ponta da barriga (onde nasce o ferrão), no referencial da abelha */
export const PONTA_ABD: Vec3 = [ABD_X0 + ABD_L, -0.02, 0];
const geoAbd = (curta: boolean) => G(`abelhaAbd${curta}`, () => {
  const n = 40, U = curta ? 0.86 : 1, pts: THREE.Vector2[] = [];
  for (let i = 0; i <= n; i++) { const u = (i / n) * U; pts.push(new THREE.Vector2(i === 0 || i === n ? 0.0001 + (i === n ? (curta ? 0.07 : 0.0) : 0.05) : raioAbd(u), u * ABD_L)); }
  if (curta) pts.push(new THREE.Vector2(0.0001, U * ABD_L + 0.02));
  const g = new THREE.LatheGeometry(pts, 32); g.rotateZ(-PI / 2); g.translate(ABD_X0, -0.02, 0);
  const pos = g.getAttribute("position"), col = new Float32Array(pos.count * 3), cc = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const u = c01((pos.getX(i) - ABD_X0) / ABD_L); cc.set(corAbd(u)); col.set([cc.r, cc.g, cc.b], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
});
const matCorpo = () => mat("abelhaCorpo", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.05 }));
const matMel = () => mat("abelhaMel", () => new THREE.MeshStandardMaterial({ color: CB.mel, roughness: 0.75 }));
const matCarvao = () => mat("abelhaCarv", () => new THREE.MeshStandardMaterial({ color: CB.carvao, roughness: 0.55 }));
const matOlho = () => mat("abelhaOlho", () => new THREE.MeshStandardMaterial({ color: "#0D0A08", roughness: 0.12, metalness: 0.35 }));
const matPelo = () => mat("abelhaPelo", () => new THREE.MeshStandardMaterial({ color: CB.melP, roughness: 0.9 }));
const matAsa = (k: string, op: number) => mat(`abelhaAsa${k}`, () => new THREE.MeshPhysicalMaterial({ color: "#EAF4FF", map: texAsa(), transparent: true, opacity: op, roughness: 0.1, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [180, 520], side: THREE.DoubleSide, depthWrite: false, emissive: "#9FB8FF", emissiveIntensity: 0.08 }));
const geoAsa = (L: number, W: number) => G(`abelhaAsaG${L}_${W}`, () => { const g = new THREE.PlaneGeometry(L, W, 1, 1); g.translate(L / 2, 0, 0); g.rotateX(-PI / 2); return g; });
/** pelos (instâncias curtas) em volta do tórax, da cabeça e das bordas das faixas */
const PELOS = (() => { const r = (i: number, s: number) => hash(i, s); const out: { p: Vec3; d: Vec3; l: number }[] = [];
  for (let i = 0; i < 260; i++) { const th = 2 * PI * r(i, 1), ph = Math.acos(2 * r(i, 2) - 1), d: Vec3 = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)]; if (d[1] < -0.55) continue; out.push({ p: [d[0] * 0.2, d[1] * 0.19, d[2] * 0.18], d, l: 0.05 + 0.035 * r(i, 3) }); }
  for (let i = 0; i < 70; i++) { const th = 2 * PI * r(i, 4), ph = Math.acos(2 * r(i, 5) - 1), d: Vec3 = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)]; if (d[0] > 0.3) continue; out.push({ p: [-0.3 + d[0] * 0.14, 0.02 + d[1] * 0.14, d[2] * 0.13], d, l: 0.03 + 0.02 * r(i, 6) }); }
  for (let i = 0; i < 90; i++) { const u = [0.29, 0.41, 0.51, 0.63, 0.72, 0.83][i % 6] + 0.01 * (r(i, 7) - 0.5), a = 2 * PI * r(i, 8), R = raioAbd(u); out.push({ p: [ABD_X0 + u * ABD_L, -0.02 + R * Math.cos(a), R * Math.sin(a)], d: [0.5, Math.cos(a), Math.sin(a)], l: 0.022 }); }
  return out; })();
export type AbelhaP = {
  t: number; f: number;
  /** batida das asas: 0 paradas … 1 voo normal … 1,6 esforço (aumenta o arco e a opacidade do borrão) */ asa?: number;
  /** asas paradas: ângulo de repouso (0 = abertas para cima; 1 = deitadas ao longo do corpo) */ repouso?: number;
  /** antenas caídas 0–1 */ antena?: number;
  /** barriga curta (a ponta ficou presa na pele) */ curta?: boolean;
  /** pelos soltando (0–1) */ solta?: number; op?: number; simples?: boolean;
};
/** as asas: leque simétrico de fantasmas (mesmo desenho em todo quadro ímpar/par: período de 2 quadros sem cintilar) */
const Asas: React.FC<{ asa: number; repouso: number; op: number; t: number; simples?: boolean }> = ({ asa, repouso, op, t, simples }) => {
  const G6 = simples ? 3 : 6, amp = 0.95 * c01(asa / 1.2) + 0.2 * c01(asa - 1), voando = c01(asa * 3);
  const base = mix(0.35, -0.08, repouso * (1 - voando));
  // quando as asas estão lentas (parando) elas batem de verdade (ângulo único), não em borrão
  const lento = asa < 0.33 ? 1 - asa / 0.33 : 0, faseLenta = Math.sin(2 * PI * t * mix(9, 1.2, lento));
  const angs = lento > 0.02 ? [base + amp * 1.4 * faseLenta] : Array.from({ length: G6 }, (_, k) => base + amp * Math.cos(((k + 0.5) * PI) / G6));
  const opK = lento > 0.02 ? 0.95 : 0.5 + 0.25 * c01(asa - 1);
  const mF = useOp(matAsa("F", 1), op * c01(opK * (lento > 0.02 ? 1 : 2.4 / G6))), mT = useOp(matAsa("T", 0.9), op * c01(opK * (lento > 0.02 ? 1 : 2.4 / G6)));
  return (<group position={[-0.03, 0.16, 0]}>
    {[-1, 1].map((s) => angs.map((a, k) => (<group key={`${s}${k}`} position={[0, 0, s * 0.07]} rotation={[-s * a, 0, 0]}>
      <mesh geometry={geoAsa(0.62, 0.2)} material={mF} position={[0, 0.003, 0]} rotation={[0, -s * 1.22, 0]} renderOrder={5} />
      <mesh geometry={geoAsa(0.38, 0.13)} material={mT} position={[0.07, -0.004, 0]} rotation={[0, -s * 0.92, 0]} renderOrder={5} />
    </group>)))}
  </group>);
};
export const Abelha: React.FC<AbelhaP> = ({ t, f, asa = 1, repouso = 0, antena = 0, curta = false, solta = 0, op = 1, simples = false }) => {
  const mc = useOp(matCorpo(), op), mm = useOp(matMel(), op), mk = useOp(matCarvao(), op), mo = useOp(matOlho(), op), mp = useOp(matPelo(), op);
  const ant = (s: number): [Vec3, Vec3, Vec3] => { const a: Vec3 = [-0.4, 0.08, s * 0.05], b: Vec3 = [-0.5, mix(0.26, 0.12, antena), s * mix(0.09, 0.12, antena)], c: Vec3 = [-0.68, mix(0.2, -0.04, antena), s * mix(0.13, 0.15, antena)]; return [a, b, c]; };
  const pata = (i: number, s: number): Vec3[] => { const x = [-0.08, 0.02, 0.12][i], tr = 0.012 * Math.sin(2 * PI * t / (30 / 60) + i + s); return [[x, -0.1, s * 0.07], [x + [-0.12, 0.02, 0.16][i], -0.26, s * 0.26], [x + [-0.18, 0.03, 0.26][i], -0.46 + tr, s * 0.3]]; };
  return (<group>
    <mesh geometry={bola(28)} material={mm} scale={[0.21, 0.195, 0.185]} />
    <mesh geometry={bola(24)} material={mk} position={[-0.3, 0.02, 0]} scale={[0.13, 0.15, 0.145]} />
    {[-1, 1].map((s) => <mesh key={s} geometry={bola(20)} material={mo} position={[-0.32, 0.04, s * 0.1]} scale={[0.07, 0.11, 0.055]} />)}
    <mesh geometry={geoAbd(curta)} material={mc} />
    <mesh geometry={bola(10)} material={mk} position={[0.1, -0.01, 0]} scale={[0.07, 0.07, 0.07]} />
    {[-1, 1].map((s) => { const [a, b, c] = ant(s); return <group key={`a${s}`}><Liga a={a} b={b} r={0.011} m={mk} /><Liga a={b} b={c} r={0.009} m={mk} /></group>; })}
    {[0, 1, 2].flatMap((i) => [-1, 1].map((s) => { const p = pata(i, s); return <group key={`p${i}${s}`}><Liga a={p[0]} b={p[1]} r={0.014} m={mk} /><Liga a={p[1]} b={p[2]} r={0.01} m={mk} />{i === 2 ? <mesh geometry={bola(8)} material={mm} position={p[1]} scale={[0.035, 0.05, 0.03]} /> : null}</group>; }))}
    {simples ? null : <Inst g={G("pelo", () => { const g = new THREE.ConeGeometry(0.004, 1, 4); g.translate(0, 0.5, 0); return g; })} m={mp} n={PELOS.length} f={(i, o) => { const p = PELOS[i]; const so = solta * hash(i, 9) > 0.55 ? solta : 0; o.position.set(p.p[0] + so * 0.4 * p.d[0], p.p[1] + so * (0.4 * p.d[1] - 0.3), p.p[2] + so * 0.4 * p.d[2]); alinha(o, p.d[0], p.d[1] + 0.15, p.d[2]); o.scale.set(1, p.l, 1); }} />}
    <Asas asa={asa} repouso={repouso} op={op} t={t} simples={simples} />
  </group>);
};

// =====================================================================================================================
// O CONJUNTO DO FERRÃO (base no ponto da picada, na superfície da pele; +y para fora da pele)
// =====================================================================================================================
export const LANCA = { topo: 0.07, ponta: -0.66, x: 0.017, nFarpa: 8 };
export type FerraoP = {
  /** deslocamento das lancetas (alternado): [esquerda, direita] em unidades */ desce?: [number, number];
  /** farpas acesas em sequência 0–1 (da ponta para trás) e a luz de recorte correndo 0–1 */ farpas?: number; corre?: number;
  /** bolsa: visível 0–1, posição, pulso (escala extra) */ bolsa?: number; pBolsa?: Vec3; pulso?: number;
  /** músculos e fio do intestino visíveis 0–1; topo do fio (onde ele some/encontra a barriga) */ musc?: number; fio?: number; topoFio?: Vec3;
  /** gânglio: brilho 0–1 */ ganglio?: number; op?: number; escala?: number;
  /** lancetas e farpas só (S02, peça de museu) */ soLancetas?: boolean;
};
const matLanca = () => mat("ferraoLanca", () => new THREE.MeshPhysicalMaterial({ color: "#8A520F", roughness: 0.18, clearcoat: 1, transparent: true, opacity: 0.94, emissive: "#3A1E04", emissiveIntensity: 0.4 }));
const matFarpa = () => mat("ferraoFarpa", () => new THREE.MeshStandardMaterial({ color: "#9A5C12", roughness: 0.25, emissive: CB.coral, emissiveIntensity: 0 }));
const geoLanca = () => G("lanca", () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector2(i === 30 ? 0.0002 : 0.011 * (1 - 0.82 * u ** 1.4), -u)); } return new THREE.LatheGeometry(pts, 14); });
const geoFarpa = () => G("farpa", () => { const g = new THREE.ConeGeometry(0.0085, 0.05, 6); g.translate(0, 0.025, 0); return g; });
export const farpasDe = (lado: number) => Array.from({ length: LANCA.nFarpa }, (_, i) => { const u = 0.93 - i * 0.075; const y = mix(LANCA.topo, LANCA.ponta, u); return { y, i, u }; });
export const Ferrao: React.FC<FerraoP> = ({ desce = [0, 0], farpas = 0, corre = -1, bolsa = 1, pBolsa = [0, 0.27, 0], pulso = 0, musc = 1, fio = 1, topoFio = [0.18, 0.62, 0], ganglio = 0, op = 1, escala = 1, soLancetas = false }) => {
  const mL = useOp(matLanca(), op), comp = LANCA.topo - LANCA.ponta;
  const mBulbo = useOp(vidroM("bulbo", "#D98E1A", 0.82, "#5A3204", 0.3), op), mBolsa = useOp(vidroM("bolsa", CB.violeta, 0.8, CB.violetaE, 0.45), op * bolsa);
  const mMusc = useOp(vidroM("musc", "#E39A2A", 0.7, "#6A3A06", 0.25), op * musc), mFio = useOp(vidroM("fio", "#F2C46A", 0.85, "#6A4A10", 0.3), op * fio);
  const mGang = useOp(mat("ganglio", () => new THREE.MeshBasicMaterial({ color: "#FFF4C8", transparent: true })), op * (0.35 + 0.65 * ganglio));
  const mHaloG = useOp(mat("ganglioHalo", () => new THREE.SpriteMaterial({ map: texBrilho("#FFE9A0"), transparent: true, depthWrite: false })), op * ganglio * 0.9);
  const farpaM = React.useMemo(() => Array.from({ length: 2 * LANCA.nFarpa }, () => matFarpa().clone() as THREE.MeshStandardMaterial), []);
  const rB = 0.085 * (1 + pulso);
  return (<group scale={escala}>
    {[-1, 1].map((s, li) => (<group key={s} position={[s * LANCA.x, LANCA.topo + desce[li], 0]}>
      <mesh geometry={geoLanca()} material={mL} scale={[1, comp, 1]} />
      {farpasDe(s).map((q) => { const m = farpaM[li * LANCA.nFarpa + q.i], acesa = c01((farpas * 1.15 - (1 - q.u) * 0.9) * 5), cr = corre >= 0 ? Math.exp(-(((q.u - (1 - corre)) / 0.12) ** 2)) : 0;
        m.emissive.set(cr > acesa * 0.6 ? "#FFE9B0" : CB.coral); m.emissiveIntensity = 0.9 * acesa + 1.2 * cr; m.opacity = op; m.transparent = op < 1; m.visible = op > 0.002;
        const yy = q.y - LANCA.topo, rr = 0.011 * (1 - 0.82 * ((LANCA.topo - q.y) / comp) ** 1.4);
        return <mesh key={q.i} geometry={geoFarpa()} material={m} position={[s * rr * 0.7, yy, 0]} rotation={[0, 0, -s * 0.62]} />; })}
    </group>))}
    <mesh geometry={bola(18)} material={mBulbo} position={[0, 0.1, 0]} scale={[0.055, 0.075, 0.05]} />
    {soLancetas ? null : (<>
      {bolsa > 0.002 ? <mesh geometry={bola(28)} material={mBolsa} position={pBolsa} scale={[rB, rB * 1.12, rB]} renderOrder={3} /> : null}
      {musc > 0.002 ? [-1, 1].flatMap((s) => [0.55, 1].map((z) => <Liga key={`${s}${z}`} a={[s * 0.035, 0.12, z * 0.02 - 0.015]} b={[pBolsa[0] + s * 0.07, pBolsa[1] - 0.03, z * 0.035 - 0.02]} r={0.022} m={mMusc} g={fuso(0.35)} ordem={2} />)) : null}
      {fio > 0.002 ? (() => { const a: Vec3 = [pBolsa[0], pBolsa[1] + rB * 0.9, 0], m1 = v3(a, topoFio, 0.5); m1[0] += 0.05; return <group><Liga a={a} b={m1} r={0.008} m={mFio} ordem={2} /><Liga a={m1} b={topoFio} r={0.008} m={mFio} ordem={2} /></group>; })() : null}
      <mesh geometry={bola(12)} material={mGang} position={[pBolsa[0] + 0.03, pBolsa[1] + 0.09, 0.05]} scale={0.02 * (1 + 0.4 * ganglio)} renderOrder={4} />
      {ganglio > 0.01 ? <sprite material={mHaloG} position={[pBolsa[0] + 0.03, pBolsa[1] + 0.09, 0.06]} scale={0.14 * (0.6 + 0.6 * ganglio)} renderOrder={6} /> : null}
    </>)}
  </group>);
};
/** o ELÁSTICO âmbar translúcido: da base do ferrão até a ponta da barriga (a ≠ b), com afinamento no meio */
export const Elastico: React.FC<{ a: Vec3; b: Vec3; r?: number; op?: number; afina?: number }> = ({ a, b, r = 0.06, op = 1, afina = 0.45 }) => {
  const m = useOp(vidroM("elast", "#FFB938", 0.42, "#8A5200", 0.22), op);
  return op > 0.002 ? <Liga a={a} b={b} r={r} m={m} g={fuso(afina)} ordem={7} /> : null;
};

// =====================================================================================================================
// A PELE (superfície em y = altura(x, z); o corte em camadas na face z = 0)
// =====================================================================================================================
export type PeleP = { tenda?: number; afunda?: number; halo?: number; mancha?: number; corte?: boolean; R?: number; op?: number; fecha?: number; raioTenda?: number };
export const alturaPele = (x: number, z: number, p: PeleP) => { const r2 = x * x + z * z, rt = p.raioTenda ?? 0.5; return (p.tenda ?? 0) * 0.55 * Math.exp(-r2 / (rt * rt)) - (p.afunda ?? 0) * 0.07 * Math.exp(-r2 / 0.045) + 0.018 * Math.sin(1.7 * x + 0.6) * Math.cos(1.3 * z); };
const corPele = (x: number, z: number, d: number, p: PeleP, cc: THREE.Color) => {
  const r = Math.hypot(x, z), h = c01(p.halo ?? 0), m = p.mancha ?? 0;
  let c = d < 0.14 ? CB.pessego : d < 0.2 ? mixCor(CB.pessego, CB.rosa, (d - 0.14) / 0.06) : d < 0.95 ? mixCor(CB.rosa, CB.rosaE, (d - 0.2) / 0.75) : mixCor(CB.rosaE, "#5A2A30", c01((d - 0.95) / 0.5));
  const kHalo = d < 0.2 ? h * Math.exp(-((r / 0.28) ** 2)) * 0.85 + h * 0.35 * Math.exp(-(((r - 0.33) / 0.09) ** 2)) : 0;
  const kMan = m > 0 ? c01(m * 1.2) * Math.exp(-((Math.hypot(x, (d - 0.45) * 0.9) / (0.12 + 0.55 * m)) ** 2)) * (d > 0.05 ? 1 : 0.4) : 0;
  c = mixCor(c, CB.coral, Math.max(kHalo, 0.8 * kMan)); cc.set(c);
};
export const Pele: React.FC<PeleP> = (p) => {
  const R = p.R ?? 3.2, corte = !!p.corte, op = p.op ?? 1;
  const geo = React.useMemo(() => { const g = new THREE.PlaneGeometry(2 * R, corte ? R : 2 * R, 150, corte ? 75 : 150); g.rotateX(-PI / 2); if (corte) g.translate(0, 0, -R / 2); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.getAttribute("position").count * 3), 3)); return g; }, [R, corte]);
  const parede = React.useMemo(() => { if (!corte) return null; const nx = 150, D = [0, 0.04, 0.1, 0.14, 0.17, 0.2, 0.24, 0.32, 0.42, 0.55, 0.7, 0.85, 0.95, 1.1, 1.3, 1.5]; const pos = new Float32Array((nx + 1) * D.length * 3), idx: number[] = [];
    for (let j = 0; j < D.length - 1; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx); g.userData = { D, nx }; return g; }, [corte]);
  const mS = useOp(corte ? mat("peleSupC", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, map: texPoros() })) : mat("peleSup", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, map: texPoros(), alphaMap: texBorda(), transparent: true })), op);
  const mP = useOp(mat("peleParede", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide })), op);
  React.useLayoutEffect(() => {
    const pos = geo.getAttribute("position"), col = geo.getAttribute("color"), cc = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, alturaPele(x, z, p)); corPele(x, z, 0, p, cc); col.setXYZ(i, cc.r, cc.g, cc.b); }
    pos.needsUpdate = true; col.needsUpdate = true; geo.computeVertexNormals();
    const tex = texPoros(); tex.repeat.set(3, 3);
    if (parede) { const { D, nx } = parede.userData as { D: number[]; nx: number }, pp = parede.getAttribute("position"), pc = parede.getAttribute("color");
      for (let j = 0; j < D.length; j++) for (let i = 0; i <= nx; i++) { const x = -R + (2 * R * i) / nx, h = alturaPele(x, 0, p), d = D[j], k = j * (nx + 1) + i;
        // as camadas acompanham a tenda (atenuada com a profundidade); a camada elástica se fecha em volta das farpas
        const fe = (p.fecha ?? 0) * 0.05 * Math.exp(-((x / 0.09) ** 2)) * Math.exp(-(((d - 0.45) / 0.25) ** 2));
        pp.setXYZ(k, x, h * Math.exp(-d / 0.9) - d + fe, 0); corPele(x, 0, d, p, cc); const lin = 0.94 + 0.06 * Math.sin(x * 37 + d * 23) * (d > 0.2 && d < 0.95 ? 1 : 0); pc.setXYZ(k, cc.r * lin, cc.g * lin, cc.b * lin); }
      pp.needsUpdate = true; pc.needsUpdate = true; parede.computeVertexNormals(); }
  });
  return (<group>
    <mesh geometry={geo} material={mS} receiveShadow />
    {parede ? <mesh geometry={parede} material={mP} /> : null}
  </group>);
};
/** a camada elástica fechada em volta das farpas (no corte): lábios rosados que crescem com `k` */
export const LabiosElasticos: React.FC<{ k: number; desce?: [number, number] }> = ({ k, desce = [0, 0] }) => {
  const m = useOp(mat("labio", () => new THREE.MeshStandardMaterial({ color: CB.rosa, roughness: 0.5, emissive: CB.rosaE, emissiveIntensity: 0.15 })), c01(k * 3));
  if (k <= 0.003) return null;
  return (<group>{[-1, 1].flatMap((s, li) => farpasDe(s).filter((q) => q.y < -0.22).map((q) => <mesh key={`${s}${q.i}`} geometry={bola(10)} material={m} position={[s * (LANCA.x + 0.024), q.y + desce[li] + 0.012, 0.012]} scale={[0.02 * k, 0.026 * k, 0.012]} />))}</group>);
};
/** halo coral em volta da picada (sprite deitado na pele) */
export const HaloPicada: React.FC<{ a: number; r?: number; y?: number }> = ({ a, r = 0.5, y = 0.01 }) => {
  const m = useOp(mat("haloP", () => new THREE.MeshBasicMaterial({ map: texBrilho(CB.coral), transparent: true, depthWrite: false })), c01(a));
  return a > 0.003 ? <mesh geometry={G("planoXZ", () => new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2))} material={m} position={[0, y, 0]} scale={[2 * r, 1, 2 * r]} renderOrder={2} /> : null;
};

// =====================================================================================================================
// GOTAS DE VENENO (descem pelo canal entre as lancetas e se espalham na camada de baixo)
// =====================================================================================================================
export const Gotas: React.FC<{ t: number; ini: number; n?: number; op?: number; z?: number; vel?: number }> = ({ t, ini, n = 46, op = 1, z = 0.03, vel = 1 }) => {
  const m = useOp(vidroM("gota", CB.violetaL, 0.9, CB.violeta, 0.6), op);
  return <Inst g={bola(12)} m={m} n={n} ordem={6} f={(i, o) => {
    const t0 = ini + i * 0.045 * (0.8 + 0.4 * hash(i, 1)), dt = (t - t0) * vel;
    if (dt <= 0 || op < 0.003) { o.scale.setScalar(0); return; }
    const desce = Math.min(1, dt / 0.55), y = mix(0.12, -0.55 - 0.15 * hash(i, 2), desce ** 1.2);
    const esp = c01((dt - 0.55) / 0.9), ang = 2 * PI * hash(i, 3), rr = esp * (0.12 + 0.45 * hash(i, 4));
    o.position.set(Math.cos(ang) * rr * 1.1, y - esp * (0.1 + 0.2 * hash(i, 5)), z + Math.sin(ang) * rr * 0.1);
    const s = 0.018 * (0.7 + 0.6 * hash(i, 6)) * c01(dt / 0.1) * (1 - 0.35 * esp); o.scale.set(s, s * (1.3 - 0.3 * esp), s);
  }} />;
};

// =====================================================================================================================
// ANZOL de metal escovado (mesma escala e ângulo das lancetas: ponta para baixo, farpa virada para trás)
// =====================================================================================================================
const geoAnzol = () => G("anzol", () => { const c = new THREE.CatmullRomCurve3([[0, 0.55], [0, 0.1], [0, -0.35], [0.02, -0.55], [0.12, -0.66], [0.24, -0.6], [0.27, -0.42]].map(([x, y]) => new THREE.Vector3(x, y, 0))); return new THREE.TubeGeometry(c, 90, 0.018, 12, false); });
export const Anzol: React.FC<{ op?: number; brilho?: number }> = ({ op = 1, brilho = 0 }) => {
  const m = useOp(mat("anzolM", () => new THREE.MeshStandardMaterial({ color: "#C9CED6", metalness: 0.75, roughness: 0.28, emissive: "#FFE9B0", emissiveIntensity: 0 })), op);
  m.emissiveIntensity = 0.6 * brilho;
  return (<group>
    <mesh geometry={geoAnzol()} material={m} />
    <mesh geometry={G("anzolFarpa", () => { const g = new THREE.ConeGeometry(0.024, 0.11, 8); g.translate(0, 0.055, 0); return g; })} material={m} position={[0.27, -0.42, 0]} rotation={[0, 0, 0.5]} />
    <mesh geometry={G("anzolOlho", () => new THREE.TorusGeometry(0.05, 0.014, 10, 28))} material={m} position={[0, 0.6, 0]} rotation={[0, PI / 2, 0]} />
  </group>);
};

// =====================================================================================================================
// FEROMÔNIO: fitas amarelo-banana enroladas que sobem (sem glow) + a BANANA de vidro
// =====================================================================================================================
const geoFita = (i: number) => G(`fita${i}`, () => { const n = 160, pos: number[] = [], idx: number[] = [], uv: number[] = []; const r0 = 0.08 + 0.06 * hash(i, 1), giros = 1.6 + 1.2 * hash(i, 2), alt = 3.2 + 1.6 * hash(i, 3), f0 = 2 * PI * hash(i, 4), w = 0.05 + 0.05 * hash(i, 5);
  for (let k = 0; k <= n; k++) { const u = k / n, a = f0 + 2 * PI * giros * u, r = r0 + 0.5 * u * (0.6 + 0.6 * hash(i, 6)), y = alt * u, cx = Math.cos(a) * r, cz = Math.sin(a) * r, ww = w * (0.4 + 1.6 * u);
    pos.push(cx, y - ww / 2, cz, cx, y + ww / 2, cz); uv.push(u, 0, u, 1); if (k < n) { const b = 2 * k; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.n = n; return g; });
export const NFITAS = 9;
/** `sobe` 0–1: quanto das fitas já subiu; `extra` fitas que saem da banana (0–1) */
export const Feromonio: React.FC<{ t: number; sobe: number; op?: number; base?: Vec3 }> = ({ t, sobe, op = 1, base = [0, 0.15, 0] }) => {
  const ms = React.useMemo(() => Array.from({ length: NFITAS }, (_, i) => new THREE.MeshStandardMaterial({ color: i % 3 === 1 ? "#FFF0A0" : CB.banana, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, roughness: 0.9, emissive: "#6A5A10", emissiveIntensity: 0.25 })), []);
  const mN = useOp(mat("nevoaPuff", () => new THREE.SpriteMaterial({ map: texBrilho("#FFE066"), transparent: true, depthWrite: false, opacity: 0.22 })), op);
  return (<group position={base}>
    {Array.from({ length: NFITAS }, (_, i) => { const g = geoFita(i), n = g.userData.n as number, atraso = 0.08 * hash(i, 7), s = c01((sobe - atraso) / (1 - atraso)); g.setDrawRange(0, Math.max(0, Math.floor(n * s)) * 6); ms[i].opacity = 0.46 * op * c01(s * 6); ms[i].visible = s > 0.002 && op > 0.002;
      return <mesh key={i} geometry={g} material={ms[i]} rotation={[0, (2 * PI * t) / (159 / 60) * (i % 2 ? 1 : -1) * 0.35, 0]} renderOrder={8} />; })}
    {Array.from({ length: 14 }, (_, i) => { const s = c01((sobe - i * 0.04) * 2), y = 0.2 + (i / 14) * 3.6 * sobe; return s > 0.002 ? <sprite key={`p${i}`} material={mN} position={[0.3 * Math.sin(i * 2.1 + t), y, 0.3 * Math.cos(i * 1.7 + t * 0.8)]} scale={(0.35 + 0.5 * (i / 14)) * s} renderOrder={7} /> : null; })}
  </group>);
};
const geoBanana = () => G("banana", () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector2(0.001 + 0.11 * Math.sin(PI * u) ** 0.6 * (1 - 0.25 * u), u * 0.9)); } const g = new THREE.LatheGeometry(pts, 7); const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = (y / 0.9 - 0.5) * 1.6, R = 0.55; const x = p.getX(i); p.setXYZ(i, x * Math.cos(a) + (R - R * Math.cos(a)), R * Math.sin(a) + x * Math.sin(a) * -1 + 0.45 - 0.45, p.getZ(i)); }
  g.computeVertexNormals(); return g; });
export const Banana: React.FC<{ k: number; desfaz: number; t: number }> = ({ k, desfaz, t }) => {
  const m = useOp(vidroM("banana", "#FFE45C", 0.72, "#8A6A00", 0.35), c01(k * 2) * (1 - desfaz));
  const s = (0.6 + 0.4 * k) * (1 + 0.3 * desfaz);
  return k > 0.002 && desfaz < 0.999 ? <group rotation={[0.2, 0.6 + 0.4 * t, 0.3]} scale={s}><mesh geometry={geoBanana()} material={m} renderOrder={9} /></group> : null;
};

// =====================================================================================================================
// MAPA DO BRASIL DE FAVO (alvéolos hexagonais de cera âmbar; lon/lat → plano xz, 1 unidade = 10°)
// =====================================================================================================================
export const BRASIL: [number, number][] = [[-51.6, 4.2], [-50.0, 1.8], [-49.5, 0.0], [-48.5, -1.2], [-46.5, -1.0], [-44.3, -2.4], [-41.8, -2.9], [-38.5, -3.7], [-36.5, -5.0], [-35.2, -5.3], [-34.8, -7.2], [-34.9, -8.2], [-35.7, -9.7], [-37.0, -11.0], [-38.5, -13.0], [-39.0, -14.8], [-39.2, -17.7], [-40.3, -20.3], [-41.0, -22.0], [-42.0, -22.9], [-43.2, -23.0], [-44.6, -23.4], [-46.3, -24.0], [-47.9, -25.2], [-48.5, -26.3], [-48.6, -28.0], [-49.8, -29.4], [-50.8, -31.0], [-52.1, -32.2], [-53.4, -33.7], [-53.5, -32.4], [-55.6, -30.9], [-57.6, -30.2], [-55.9, -28.2], [-54.6, -27.3], [-53.7, -26.3], [-54.6, -25.6], [-54.3, -24.0], [-55.3, -23.6], [-55.7, -22.3], [-57.8, -22.1], [-57.9, -20.0], [-57.6, -18.2], [-58.4, -16.3], [-60.2, -16.2], [-60.4, -13.6], [-62.2, -12.9], [-64.5, -12.3], [-65.4, -11.0], [-65.3, -9.8], [-66.8, -9.8], [-68.6, -11.0], [-70.5, -11.0], [-70.6, -9.5], [-72.9, -9.3], [-73.9, -7.5], [-72.9, -5.2], [-70.0, -4.3], [-69.9, -1.1], [-69.4, 1.2], [-67.3, 2.0], [-66.8, 1.2], [-64.0, 2.0], [-63.4, 2.2], [-64.0, 4.0], [-62.8, 4.0], [-60.7, 5.2], [-59.8, 4.2], [-59.6, 1.4], [-58.0, 1.5], [-56.0, 1.9], [-54.0, 2.2], [-52.9, 2.2]];
const dentro = (x: number, y: number) => { let c = false; for (let i = 0, j = BRASIL.length - 1; i < BRASIL.length; j = i++) { const [xi, yi] = BRASIL[i], [xj, yj] = BRASIL[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = true; } return c; };
export const SUDESTE: [number, number] = [-46.6, -23.0];
const LON0 = -54, LAT0 = -14;
/** lon/lat → posição no plano do mapa (x leste, z sul), 1 unidade = 10° */
export const mapaXZ = (lon: number, lat: number): [number, number] => [(lon - LON0) / 10, -(lat - LAT0) / 10];
export const ALVEOLOS = (() => { const out: { x: number; z: number; lon: number; lat: number; d: number; h: number }[] = []; const s = 1.15, dx = s * Math.sqrt(3) / 2;
  for (let r = 0; r < 48; r++) for (let q = 0; q < 46; q++) { const lon = -75 + q * dx * 1.0 + (r % 2 ? dx / 2 : 0), lat = 6 - r * s * 0.75 * 1.0; if (!dentro(lon, lat)) continue; const [x, z] = mapaXZ(lon, lat); out.push({ x, z, lon, lat, d: Math.hypot(lon - SUDESTE[0], lat - SUDESTE[1]), h: hash(out.length, 3) }); }
  return out; })();
const geoHex = () => G("hex", () => { const g = new THREE.CylinderGeometry(0.057, 0.057, 1, 6, 1, true); g.translate(0, 0.5, 0); return g; });
const geoHexFundo = () => G("hexF", () => { const g = new THREE.CylinderGeometry(0.052, 0.052, 1, 6, 1); g.translate(0, 0.5, 0); return g; });
/** `onda` (s desde o início das ondas): o alvéolo acende quando a frente passa; `quase` = fração final acesa */
export const MapaFavo: React.FC<{ t: number; entra: number; onda: number; op?: number }> = ({ t, entra, onda, op = 1 }) => {
  const mW = useOp(mat("hexParede", () => new THREE.MeshStandardMaterial({ color: CB.cera, roughness: 0.35, metalness: 0.05, side: THREE.DoubleSide })), op);
  const mF = useOp(mat("hexFundo", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3, emissive: "#ffffff", emissiveIntensity: 0.0, toneMapped: false })), op);
  const acesa = (i: number) => { const a = ALVEOLOS[i]; if (a.h > 0.93) return 0.12; return c01((onda * 14 - a.d) / 3.5); };
  return (<group>
    <InstC g={geoHex()} m={mW} n={ALVEOLOS.length} f={(i, o, c) => { const a = ALVEOLOS[i], e = c01((entra - 0.12 * hash(i, 5)) / 0.88), w = 0.95 * (0.3 + 0.7 * e); o.position.set(a.x, 0, a.z); o.scale.set(w, (0.06 + 0.05 * a.h) * e + 0.0001, w); c.set(mixCor("#C98522", "#FFD27A", acesa(i))); }} />
    <InstC g={geoHexFundo()} m={mF} n={ALVEOLOS.length} f={(i, o, c) => { const a = ALVEOLOS[i], e = c01((entra - 0.12 * hash(i, 5)) / 0.88), k = acesa(i), pul = 0.85 + 0.15 * Math.sin(2 * PI * t / (53 / 60) + a.h * 6); o.position.set(a.x, 0.0, a.z); o.scale.set(0.95 * (0.3 + 0.7 * e), (0.03 + 0.03 * a.h) * e + 0.0001, 0.95 * (0.3 + 0.7 * e)); c.set(mixCor("#5A3410", "#FFB52E", k * pul)).multiplyScalar(1 + 0.6 * k); }} />
  </group>);
};
export const MESA: React.FC = () => (<group>
  <mesh geometry={G("mesa", () => new THREE.BoxGeometry(14, 0.3, 14))} material={mat("mesaM", () => new THREE.MeshStandardMaterial({ color: "#1A140F", roughness: 0.65 }))} position={[0, -0.16, 0]} receiveShadow />
</group>);

// =====================================================================================================================
// ENXAME (abelhas simplificadas instanciadas: corpo listrado, cabeça, 2 asas em borrão; ≤ 300; semente fixa)
// =====================================================================================================================
export type Voo = (i: number, t: number) => { p: Vec3; dir: Vec3; s: number } | null;
const matCorpoE = () => mat("enxCorpo", () => new THREE.MeshStandardMaterial({ map: texListras(), roughness: 0.5 }));
const matCabE = () => mat("enxCab", () => new THREE.MeshStandardMaterial({ color: CB.carvao, roughness: 0.4 }));
const matAsaE = () => mat("enxAsa", () => new THREE.MeshStandardMaterial({ color: "#EAF4FF", transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide, roughness: 0.2 }));
const _o = new THREE.Object3D(), _q = new THREE.Quaternion(), _e = new THREE.Vector3();
/** cada abelha: corpo (esfera alongada no eixo de voo), cabeça na frente, asas = dois discos translúcidos de borrão */
export const Enxame: React.FC<{ n: number; t: number; voo: Voo; op?: number }> = ({ n, t, voo, op = 1 }) => {
  const mC = useOp(matCorpoE(), op), mK = useOp(matCabE(), op), mA = useOp(matAsaE(), op);
  const pose = (i: number, o: THREE.Object3D, parte: 0 | 1 | 2 | 3) => { const v = voo(i, t); if (!v || v.s <= 0 || op <= 0.002) { o.scale.setScalar(0); return; }
    alinha(_o, v.dir[0], v.dir[1], v.dir[2]); _q.copy(_o.quaternion); const s = v.s;
    if (parte === 0) { o.position.set(...v.p); o.quaternion.copy(_q); o.scale.set(0.1 * s, 0.22 * s, 0.1 * s); return; }
    if (parte === 1) { _e.set(0, 0.17 * s, 0).applyQuaternion(_q); o.position.set(v.p[0] + _e.x, v.p[1] + _e.y, v.p[2] + _e.z); o.scale.setScalar(0.075 * s); return; }
    const lado = parte === 2 ? 1 : -1; _e.set(lado * 0.12 * s, 0.05 * s, 0.06 * s).applyQuaternion(_q); o.position.set(v.p[0] + _e.x, v.p[1] + _e.y, v.p[2] + _e.z); o.quaternion.copy(_q); o.rotateZ(lado * 0.9); o.rotateX(0.6); o.scale.set(0.13 * s, 0.2 * s, 1); };
  return (<group>
    <Inst g={bola(14)} m={mC} n={n} f={(i, o) => pose(i, o, 0)} />
    <Inst g={bola(10)} m={mK} n={n} f={(i, o) => pose(i, o, 1)} />
    <Inst g={G("disco", () => new THREE.CircleGeometry(1, 16))} m={mA} n={n} f={(i, o) => pose(i, o, 2)} ordem={4} />
    <Inst g={G("disco", () => new THREE.CircleGeometry(1, 16))} m={mA} n={n} f={(i, o) => pose(i, o, 3)} ordem={4} />
  </group>);
};

// =====================================================================================================================
// FOLHA verde larga (curvada), RELÓGIO fantasma (sem números)
// =====================================================================================================================
const geoFolha = () => G("folha", () => { const sh = new THREE.Shape(); sh.moveTo(0, -1); sh.bezierCurveTo(0.75, -0.6, 0.8, 0.5, 0, 1.15); sh.bezierCurveTo(-0.8, 0.5, -0.75, -0.6, 0, -1); const g = new THREE.ShapeGeometry(sh, 40); const p = g.getAttribute("position"), uv = g.getAttribute("uv");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.18 * x * x - 0.06 * y * y); uv.setXY(i, (x + 0.8) / 1.6, (y + 1) / 2.15); } g.rotateX(-PI / 2); g.computeVertexNormals(); return g; });
export const Folha: React.FC<{ op?: number }> = ({ op = 1 }) => {
  const m = useOp(mat("folhaM", () => new THREE.MeshStandardMaterial({ map: texFolha(), roughness: 0.55, side: THREE.DoubleSide })), op);
  return (<group><mesh geometry={geoFolha()} material={m} receiveShadow /><mesh geometry={cilU(6)} material={mat("cabo", () => new THREE.MeshStandardMaterial({ color: CB.folhaE }))} position={[0, -0.02, 1]} rotation={[PI / 2, 0, 0]} scale={[0.03, 0.8, 0.03]} /></group>);
};
export const RelogioFantasma: React.FC<{ t: number; k: number; giro: number }> = ({ t, k, giro }) => {
  const m = useOp(vidroM("relogio", "#E8F4FF", 0.55, "#9FC2F2", 0.4), c01(k));
  if (k <= 0.003) return null;
  return (<group scale={0.85 + 0.15 * k}>
    <mesh geometry={G("relAro", () => new THREE.TorusGeometry(1, 0.035, 10, 64))} material={m} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * PI; return <mesh key={i} geometry={G("relTraco", () => new THREE.BoxGeometry(0.03, 0.14, 0.03))} material={m} position={[0.84 * Math.sin(a), 0.84 * Math.cos(a), 0]} rotation={[0, 0, -a]} />; })}
    <mesh geometry={G("relPont", () => { const g = new THREE.BoxGeometry(0.045, 0.72, 0.03); g.translate(0, 0.36, 0); return g; })} material={m} rotation={[0, 0, -giro]} />
    <mesh geometry={G("relPont2", () => { const g = new THREE.BoxGeometry(0.06, 0.48, 0.03); g.translate(0, 0.24, 0); return g; })} material={m} rotation={[0, 0, -giro / 12 - 0.8]} />
    <mesh geometry={bola(12)} material={m} scale={0.07} />
  </group>);
};

// =====================================================================================================================
// O JARDIM / PRAÇA de maquete ao entardecer (metros): chão, grama, banco, arbustos, flores, postes com luz quente, pontos
// dourados flutuando (bokeh nos macros) e o céu de fim de tarde. Fases periódicas com períodos que dividem 1590.
// =====================================================================================================================
export const BANCO = { y: 0.3, z: 0, larg: 1.3 };
const GRAMA = Array.from({ length: 1400 }, (_, i) => { const a = 2 * PI * hash(i, 11), r = 0.4 + 5.5 * Math.sqrt(hash(i, 12)); return { x: Math.cos(a) * r, z: Math.sin(a) * r - 0.5, h: 0.06 + 0.1 * hash(i, 13), c: mixCor("#2E6B2C", "#6FA845", hash(i, 14)), inc: (hash(i, 15) - 0.5) * 0.5, gir: 2 * PI * hash(i, 16) }; }).filter((g) => !(Math.abs(g.x) < 0.9 && g.z > -0.5 && g.z < 0.5));
const FLORES = Array.from({ length: 140 }, (_, i) => { const a = 2 * PI * hash(i, 21), r = 1.0 + 4.5 * Math.sqrt(hash(i, 22)); return { x: Math.cos(a) * r, z: Math.sin(a) * r - 0.6, h: 0.12 + 0.12 * hash(i, 23), c: ["#F08CA8", "#FFD15C", "#FFF4E0", "#E9A0FF"][Math.floor(hash(i, 24) * 4)] }; }).filter((g) => !(Math.abs(g.x) < 1 && g.z > -0.6 && g.z < 0.6));
const ARBUSTOS = Array.from({ length: 16 }, (_, i) => { const a = PI * (0.08 + 0.84 * (i / 15)) + 0.1 * hash(i, 31), r = 2.6 + 1.6 * hash(i, 32); return { x: -Math.cos(a) * r, z: -Math.sin(a) * r * 0.9 - 0.6, s: 0.35 + 0.35 * hash(i, 33), c: mixCor("#1F4A23", "#2F6A2E", hash(i, 34)) }; });
const PONTOS = Array.from({ length: 70 }, (_, i) => { const a = PI * (0.05 + 0.9 * hash(i, 41)), r = 1.5 + 6 * hash(i, 42); return { x: -Math.cos(a) * r, y: 0.3 + 2.2 * hash(i, 43), z: -Math.sin(a) * r - 0.2, s: 0.018 + 0.03 * hash(i, 44), f: 2 * PI * hash(i, 45), per: [106, 159, 318][i % 3] }; });
export const Jardim: React.FC<{ t: number; luz?: number; semBanco?: boolean }> = ({ t, luz = 1, semBanco = false }) => {
  const madeira = mat("bancoMad", () => new THREE.MeshStandardMaterial({ color: CB.madeira, roughness: 0.7 })), ferro = mat("bancoFer", () => new THREE.MeshStandardMaterial({ color: "#2A2622", roughness: 0.5, metalness: 0.4 }));
  const mPonto = mat("ponto", () => new THREE.MeshBasicMaterial({ color: CB.ouro, toneMapped: false }));
  return (<group>
    <mesh geometry={G("ceu", () => new THREE.SphereGeometry(30, 32, 16))} material={mat("ceuM", () => new THREE.MeshBasicMaterial({ map: texCeu(), side: THREE.BackSide, fog: false }))} />
    <mesh geometry={G("chao", () => new THREE.CircleGeometry(14, 48).rotateX(-PI / 2))} material={mat("chaoM", () => { const m = new THREE.MeshStandardMaterial({ map: texGrama(), roughness: 0.95 }); m.map!.repeat.set(10, 10); return m; })} receiveShadow />
    <mesh geometry={G("trilha", () => new THREE.PlaneGeometry(1.2, 14).rotateX(-PI / 2))} material={mat("trilhaM", () => new THREE.MeshStandardMaterial({ color: "#5A4A3A", roughness: 1 }))} position={[1.5, 0.003, 0]} rotation={[0, 0.3, 0]} receiveShadow />
    <InstC g={G("lamina", () => { const g = new THREE.ConeGeometry(0.012, 1, 3); g.translate(0, 0.5, 0); return g; })} m={mat("laminaM", () => new THREE.MeshStandardMaterial({ roughness: 0.8 }))} n={GRAMA.length} f={(i, o, c) => { const g = GRAMA[i]; o.position.set(g.x, 0, g.z); o.rotation.set(g.inc + 0.04 * Math.sin(2 * PI * t / (159 / 60) + g.x), g.gir, 0); o.scale.set(1, g.h, 1); c.set(g.c); }} />
    <InstC g={bola(8)} m={mat("florM", () => new THREE.MeshStandardMaterial({ roughness: 0.5, emissive: "#000000" }))} n={FLORES.length} f={(i, o, c) => { const g = FLORES[i]; o.position.set(g.x, g.h, g.z); o.scale.setScalar(0.035); c.set(g.c); }} />
    <InstC g={bola(14)} m={mat("arbM", () => new THREE.MeshStandardMaterial({ roughness: 0.9 }))} n={ARBUSTOS.length * 3} f={(i, o, c) => { const a = ARBUSTOS[Math.floor(i / 3)], k = i % 3; o.position.set(a.x + (k - 1) * a.s * 0.7, a.s * (0.8 + 0.2 * k), a.z + 0.1 * k); o.scale.set(a.s, a.s * 0.9, a.s); c.set(a.c); }} />
    {[[-2.6, -2.4], [3.2, -3.4], [-4.5, -5.5]].map(([x, z], i) => (<group key={i} position={[x, 0, z]}>
      <mesh geometry={cilU(8)} material={ferro} scale={[0.03, 2.2, 0.03]} />
      <mesh geometry={bola(14)} material={mat("lampada", () => new THREE.MeshBasicMaterial({ color: "#FFE4A8", toneMapped: false }))} position={[0, 2.25, 0]} scale={0.11} />
      <pointLight position={[0, 2.2, 0]} color={"#FFC878"} intensity={1.6 * luz} distance={6} decay={1.6} />
    </group>))}
    {[[-6, -8, 2.2], [5, -9, 2.6], [0.5, -11, 3], [-9, -4, 2.4], [8.5, -5, 2]].map(([x, z, s], i) => <mesh key={`a${i}`} geometry={bola(16)} material={mat("arvore", () => new THREE.MeshStandardMaterial({ color: "#132E19", roughness: 1 }))} position={[x, s * 1.1, z]} scale={[s, s * 1.2, s]} />)}
    <Inst g={bola(10)} m={mPonto} n={PONTOS.length} f={(i, o) => { const p = PONTOS[i], w = (2 * PI * t) / (p.per / 60); o.position.set(p.x + 0.12 * Math.sin(w + p.f), p.y + 0.08 * Math.sin(w * 2 + p.f), p.z); o.scale.setScalar(p.s * (0.8 + 0.2 * Math.sin(w + p.f * 2))); }} />
    {semBanco ? null : (<group position={[0, 0, BANCO.z]}>
      <mesh geometry={G("assento", () => new THREE.BoxGeometry(BANCO.larg, 0.04, 0.34))} material={madeira} position={[0, BANCO.y, 0]} castShadow receiveShadow />
      {[0.2, 0.36].map((y) => <mesh key={y} geometry={G("encosto", () => new THREE.BoxGeometry(BANCO.larg, 0.06, 0.025))} material={madeira} position={[0, BANCO.y + y, -0.17]} castShadow />)}
      {[-1, 1].map((s) => <group key={s}><mesh geometry={G("pe", () => new THREE.BoxGeometry(0.04, BANCO.y, 0.3))} material={ferro} position={[s * BANCO.larg * 0.42, BANCO.y / 2, 0]} castShadow /><mesh geometry={G("pe2", () => new THREE.BoxGeometry(0.04, 0.42, 0.04))} material={ferro} position={[s * BANCO.larg * 0.42, BANCO.y + 0.2, -0.17]} /></group>)}
    </group>)}
  </group>);
};
export { add as somaV };
