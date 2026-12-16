// Kit "sono / espasmo" (Short "Por que você leva um tranco quando está quase dormindo?"): peças 3D novas, em metros, todas
// função fechada dos parâmetros (o quadro entra só como número; semente fixa, nada guarda estado entre quadros):
//  · CORPO DE VIDRO deitado de costas (eixo x, cabeça em −x) na cama do Quarto do kit sono: casca azulada translúcida
//    (transmissão 0,2, rugosidade 0,25) com CÉREBRO lilás, TRONCO ENCEFÁLICO que acende em coral, COLUNA de vértebras de
//    vidro com a MEDULA, NERVOS em fios de luz (braço e perna) e MÚSCULOS em feixes de fibras (tenso = coral, curto e grosso;
//    relaxado = azul-lavanda, longo e fino).
//  · CÉREBRO de vidro avulso (planos de macro), ONDAS DO SONO (anéis lentos), SINAL elétrico (bola manteiga + rastro +
//    faíscas instanciadas), TELA de vidro, SETA de vidro e TRIÂNGULO de alerta coral sem texto.
//  · VAZIO azul-noite com partículas que sobem e a cama/travesseiro de maquete; PRÉDIO de maquete com 10 janelas e
//    pictogramas de vidro deitados; CRIADO-MUDO com xícara de café, vapor em fitas e CELULAR com bolhas coral (sem texto);
//    RELÓGIO FANTASMA (só ponteiros e marcas, sem números).
import React from "react";
import * as THREE from "three";
import { Inst, G, bola, c01, hash, mat, mix, mixCor, pinta, std } from "../banho/base";
import { Halo3D, acende, caixa, capsula, matE } from "./base";
import { GeoViva } from "../xixi/base";
import type { Vec3 } from "../Planeta3D";

const PI = Math.PI;
export const CE = {
  noite: "#0E1630", noiteE: "#0B1024", noiteL: "#1C2A52", coral: "#E0533F", coralL: "#F4A08F", mant: "#FFD45C", mantL: "#FFF0B8",
  lilas: "#B9A6E8", lilasE: "#4E4478", lilasL: "#DCD2F6", lavanda: "#7C8FD6", lavandaL: "#B7C3EE", menta: "#5FE0B6", cafe: "#6B3E26",
  cafeE: "#3A2114", vidro: "#A9C4EC", vidroL: "#DCE8FA", lua: "#9ED6F7", marfim: "#EDE6D6", traco: "#2A1C12", creme: "#F3E6CF",
} as const;

// ---------- utilidades ----------
const V = (v: Vec3) => new THREE.Vector3(...v);
const _Y = new THREE.Vector3(0, 1, 0);
export const curva = (pts: Vec3[], tensao = 0.5) => new THREE.CatmullRomCurve3(pts.map(V), false, "catmullrom", tensao);
/** cápsula entre dois pontos */
export const Seg: React.FC<{ a: Vec3; b: Vec3; r: number; m: THREE.Material; ordem?: number }> = ({ a, b, r, m, ordem = 0 }) => {
  const A = V(a), Bv = V(b), L = A.distanceTo(Bv), mid = A.clone().add(Bv).multiplyScalar(0.5), q = new THREE.Quaternion().setFromUnitVectors(_Y, Bv.clone().sub(A).normalize());
  return <mesh geometry={capsula(r, Math.max(0.001, L))} material={m} position={[mid.x, mid.y, mid.z]} quaternion={q} renderOrder={ordem} />;
};
/** tubo desenhado só até a fração `ate` */
const TuboAte: React.FC<{ g: THREE.TubeGeometry; ate: number; m: THREE.Material; seg: number; ordem?: number }> = ({ g, ate, m, seg, ordem = 0 }) => {
  const n = g.index!.count, s = Math.floor(seg * c01(ate));
  return s <= 0 ? null : <mesh geometry={g} material={m} renderOrder={ordem} ref={(mm) => { if (mm) mm.geometry.setDrawRange(0, Math.floor((n * s) / seg)); }} />;
};
/** casca de vidro azulado do corpo (transmissão 0,2, rugosidade 0,25); `op` controla a presença (troca com o desenho) */
export const matCorpo = (k: string, op = 0.3) => { const m = mat(`corpoVidro${k}`, () => new THREE.MeshPhysicalMaterial({ color: CE.vidro, transparent: true, opacity: op, transmission: 0.2, thickness: 0.05, ior: 1.4, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.8, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CE.vidro), emissiveIntensity: 0.12, depthWrite: false })) as THREE.MeshPhysicalMaterial; m.opacity = op; return m; };
const matBas = (k: string, cor: string) => mat(`bas${k}`, () => new THREE.MeshBasicMaterial({ color: cor, transparent: true, depthWrite: false })) as THREE.MeshBasicMaterial;
const matAdd = (k: string, cor: string) => mat(`add${k}`, () => new THREE.MeshBasicMaterial({ color: cor, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })) as THREE.MeshBasicMaterial;

// =====================================================================================================================
// CÉREBRO DE VIDRO (lilás, com sulcos suaves e a fissura entre os hemisférios). Unidade: raio ~1 (frente +z, topo +y).
// `sono` 0–1 escurece o cérebro (o resto dorme); o TRONCO ENCEFÁLICO na base acende em coral com `vigia` 0–1.
// =====================================================================================================================
const geoCerebro = () => G("cerebroE", () => { const g = new THREE.SphereGeometry(1, 120, 80), pa = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pa, i); const sulco = 0.04 * Math.sin(9 * v.z + 3 * Math.sin(5 * v.y)) * Math.sin(8 * v.y + 2 * Math.sin(6 * v.x)) + 0.028 * Math.sin(13 * v.x + 4 * v.y + 2 * v.z); const fiss = -0.12 * Math.exp(-((v.x / 0.06) ** 2)) * c01(v.y + 0.35); const k = 1 + sulco + fiss; pa.setXYZ(i, v.x * k * 0.78, v.y * k * 0.72 * (1 - 0.14 * c01(-v.y)), v.z * k * 1.02); }
  g.computeVertexNormals(); return g; });
/** caminho do tronco encefálico (da base do cérebro descendo e um pouco para trás) e o ponto onde ele entra na coluna */
export const TRONCO_A: Vec3 = [0, -0.38, -0.18], TRONCO_B: Vec3 = [0, -1.12, -0.34];
export type CerebroP = { p: Vec3; s?: number; q?: THREE.Quaternion; rot?: Vec3; sono?: number; vigia?: number; pulso?: number; contrai?: number; ondas?: number[]; op?: number; k: string; tronco?: boolean; transmissivo?: boolean;
  /** cores do cérebro (padrão lilás): base, escura (sono), clara (núcleo e brilho) e de atenuação do vidro */ cor?: string; corE?: string; corL?: string; corAt?: string };
export const CerebroVidro: React.FC<CerebroP> = ({ p, s = 1, q, rot = [0, 0, 0], sono = 0, vigia = 0, pulso = 0, contrai = 0, ondas = [], op = 1, k, tronco = true, transmissivo = true, cor = CE.lilas, corE = CE.lilasE, corL = CE.lilasL, corAt = "#7D69B8" }) => {
  if (s <= 0.0005 || op <= 0.003) return null;
  const corB = mixCor(cor, corE, 0.7 * c01(sono));
  const m = mat(`cerE${k}`, () => new THREE.MeshPhysicalMaterial({ color: CE.lilas, transmission: transmissivo ? 0.45 : 0, thickness: 0.6, ior: 1.42, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06, emissive: new THREE.Color(CE.lilas), emissiveIntensity: 0.2, transparent: true, attenuationColor: new THREE.Color("#7D69B8"), attenuationDistance: 2.2, sheen: 0.5, sheenColor: new THREE.Color(CE.lilasL) })) as THREE.MeshPhysicalMaterial;
  m.color.set(corB); m.emissive.set(corB); m.emissiveIntensity = 0.32 * (1 - 0.75 * c01(sono)) + 0.5 * pulso; m.opacity = op; m.attenuationColor.set(corAt); m.sheenColor.set(corL);
  const nucleo = acende(matE(`cerNuc${k}`, corL, { transparent: true }), 0.5 * (1 - 0.8 * c01(sono)) + 0.4 * pulso, cor, corL, op);
  const v = c01(vigia), cont = 1 - 0.12 * contrai;
  const mT = acende(matE(`tronco${k}`, CE.coral, { roughness: 0.2, clearcoat: 1, transparent: true }), 0.05 + 1.6 * v + 0.8 * pulso * v, CE.coral, mixCor("#9C8BC7", CE.coral, v), op);
  return (<group position={p} quaternion={q} rotation={q ? undefined : rot} scale={s}>
    <mesh geometry={geoCerebro()} material={m} renderOrder={2} />
    <mesh geometry={bola(24)} material={nucleo} scale={[0.4, 0.32, 0.5]} />
    {/* o cerebelo (atrás e embaixo) */}
    <mesh geometry={bola(32)} material={m} position={[0, -0.42, -0.5]} scale={[0.5, 0.3, 0.32]} renderOrder={2} />
    {tronco ? <group>
      <Seg a={[TRONCO_A[0], TRONCO_A[1], TRONCO_A[2]]} b={TRONCO_B} r={0.17 * cont} m={mT} />
      <mesh geometry={bola(20)} material={mT} position={[0, -0.5, -0.2]} scale={[0.24 * cont, 0.18, 0.22 * cont]} />
      {v > 0.01 ? <Halo3D p={[0, -0.7, -0.15]} r={0.75 + 0.35 * pulso} cor={CE.coral} a={op * (0.45 * v + 0.35 * pulso * v)} k={`tronco${k}`} /> : null}
    </group> : null}
    {/* ondas do sono: anéis de luz lenta (fração 0–1 = posição de cima para baixo; o raio cresce) */}
    {ondas.map((u, i) => { if (u <= 0 || u >= 1) return null; const a = Math.sin(PI * u), y = mix(0.75, -0.6, u), r = 0.55 + 0.5 * Math.sin(PI * mix(0.15, 0.5, u)) + 0.25 * u;
      const mm = matAdd(`onda${k}${i}`, CE.lavandaL); mm.opacity = 0.55 * a * op;
      return <mesh key={i} geometry={G("anelOnda", () => new THREE.TorusGeometry(1, 0.018, 8, 96))} material={mm} position={[0, y, 0.02]} rotation={[PI / 2, 0, 0]} scale={[r * 0.85, r * 1.05, 1 + 1.6 * u]} />; })}
  </group>);
};
/** a orientação do cérebro dentro do corpo deitado de costas: topo (+y) → −x, frente (+z) → +y */
export const Q_DEITADO = (() => { const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)); return new THREE.Quaternion().setFromRotationMatrix(m); })();

// =====================================================================================================================
// SINAL ELÉTRICO: bola de luz manteiga com rastro curto ao longo de uma curva, faíscas finas (instâncias, semente fixa).
// =====================================================================================================================
export const Sinal: React.FC<{ c: THREE.Curve<THREE.Vector3>; u: number; r: number; rastro?: number; faisca?: number; semente?: number; op?: number }> = ({ c, u, r, rastro = 0.12, faisca = 0, semente = 1, op = 1 }) => {
  if (u < 0 || u > 1.0001 || op <= 0.003) return null;
  const p = c.getPointAt(c01(u)), N = 9, NF = 26;
  const mB = matBas("sinal", "#FFF6CF"), mR = matBas("sinalR", CE.mant), mF = matBas("faisca", CE.mantL);
  mB.opacity = op; mR.opacity = 0.75 * op; mF.opacity = op;
  return (<group>
    <mesh geometry={bola(20)} material={mB} position={p} scale={r} />
    <mesh geometry={bola(20)} material={mR} position={p} scale={r * 1.5} />
    <Inst g={bola(10)} m={mR} n={N} f={(i, o) => { const uu = u - (rastro * (i + 1)) / N; if (uu < 0) { o.scale.set(0, 0, 0); return; } o.position.copy(c.getPointAt(uu)); o.scale.setScalar(r * (1 - (i + 1) / (N + 1)) * 1.1); }} />
    <Inst g={G("faiscaG", () => new THREE.CylinderGeometry(0.5, 0.5, 1, 5).translate(0, 0.5, 0))} m={mF} n={NF} f={(i, o) => {
      const fase = c01(faisca * (0.7 + 0.6 * hash(i, semente)) - 0.15 * hash(i, semente + 3)); if (fase <= 0 || fase >= 1) { o.scale.set(0, 0, 0); return; }
      const th = 2 * PI * hash(i, semente + 1), ph = PI * (hash(i, semente + 2) - 0.5), d = new THREE.Vector3(Math.cos(th) * Math.cos(ph), Math.sin(ph), Math.sin(th) * Math.cos(ph)), L = r * (2.5 + 5 * hash(i, semente + 4)) * fase;
      o.position.copy(p).addScaledVector(d, r * 1.4 + L * 0.8); o.quaternion.setFromUnitVectors(_Y, d); o.scale.set(r * 0.12, r * 1.6 * Math.sin(PI * fase), r * 0.12); }} />
  </group>);
};

// =====================================================================================================================
// CORPO DE VIDRO deitado de costas na cama do Quarto (metros do quarto; cabeça no travesseiro em −x). Dentro: cérebro,
// tronco encefálico, coluna com medula, nervos e os músculos do braço e da perna do lado da câmera (+z).
// =====================================================================================================================
export const CORPO = {
  cab: [-0.66, 0.72, 0] as Vec3, rCab: 0.155,
  /** coluna: do pescoço ao sacro */ col0: [-0.5, 0.6, 0] as Vec3, col1: [0.13, 0.535, 0] as Vec3, nVert: 18,
  /** músculos do lado +z: centro e eixo x */ mBraco: [-0.2, 0.585, 0.215] as Vec3, mPerna: [0.36, 0.585, 0.095] as Vec3,
  ombro: [-0.36, 0.545, 0] as Vec3, quadril: [0.08, 0.54, 0] as Vec3,
} as const;
/** curva do sinal: base do tronco encefálico → coluna inteira */
export const CURVA_COLUNA = curva([[-0.6, 0.66, 0], [-0.53, 0.62, 0], CORPO.col0, [-0.3, 0.565, 0], [-0.1, 0.545, 0], [0.05, 0.537, 0], CORPO.col1], 0.3);
export const NERVO_BRACO = curva([CORPO.ombro, [-0.34, 0.56, 0.08], [-0.3, 0.578, 0.16], [-0.25, 0.585, 0.205], [-0.14, 0.585, 0.218]], 0.4);
export const NERVO_PERNA = curva([CORPO.quadril, [0.12, 0.55, 0.04], [0.2, 0.568, 0.08], [0.28, 0.58, 0.095], [0.44, 0.582, 0.096]], 0.4);
/** fração da coluna onde ficam o ombro e o quadril (onde o sinal se divide) */
export const U_OMBRO = 0.36, U_QUADRIL = 0.86;
export type MusculoP = { c: Vec3; tensao: number; L0: number; R0: number; n?: number; k: string; op?: number; brilho?: number };
/** feixe de fibras ao longo de x: tensao 1 = coral, curtas e grossas; 0 = azul-lavanda, longas e finas */
export const Musculo: React.FC<MusculoP> = ({ c, tensao, L0, R0, n = 16, k, op = 1, brilho = 0 }) => {
  const te = c01(tensao), L = L0 * mix(1.45, 1, te), rf = R0 * mix(0.13, 0.3, te), Rb = R0 * mix(0.62, 0.72, te);
  const m = acende(matE(`musc${k}`, CE.lavanda, { roughness: 0.38, clearcoat: 0.8, transparent: true, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF") }), 0.12 + 0.35 * te + 0.9 * brilho, mixCor(CE.lavanda, CE.coral, te), mixCor(CE.lavanda, CE.coral, te), op);
  return <Inst g={capsula(1, 1)} m={m} n={n} f={(i, o) => { const a = 2 * PI * (i / n) + 0.4 * hash(i, 7), rr = i === 0 ? 0 : Rb * (0.45 + 0.55 * hash(i, 3)) * (i % 3 === 0 ? 0.5 : 1), Li = L * (0.82 + 0.18 * hash(i, 5));
    o.position.set(c[0] + 0.03 * L * (hash(i, 9) - 0.5), c[1] + rr * Math.cos(a), c[2] + rr * Math.sin(a)); o.rotation.set(0, 0, PI / 2); o.scale.set(rf * (0.8 + 0.4 * hash(i, 2)), Li / 2, rf * (0.8 + 0.4 * hash(i, 2))); }} />;
};
export type CorpoP = {
  t: number; op?: number; interno?: number; k?: string;
  sono?: number; vigia?: number; pulso?: number; ondas?: number[];
  tensaoBraco: number; tensaoPerna: number; brilhoMusc?: number; afundaBraco?: number; afundaPerna?: number; levanta?: number;
  /** sinal na coluna (0–1, <0 = nenhum), progresso dos raios nos nervos (0–1) e acendimento já percorrido */
  sinal?: number; raioBraco?: number; raioPerna?: number; faisca?: number; mostraMusc?: number;
};
export const CorpoVidro: React.FC<CorpoP> = ({ t, op = 1, interno = 1, k = "a", sono = 0, vigia = 0, pulso = 0, ondas = [], tensaoBraco, tensaoPerna, brilhoMusc = 0, afundaBraco = 0, afundaPerna = 0, levanta = 0, sinal = -1, raioBraco = 0, raioPerna = 0, faisca = 0, mostraMusc = 1 }) => {
  if (op <= 0.003) return null;
  const mC = matCorpo(k, 0.3 * op), C = CORPO, resp = 0.004 * Math.sin((2 * PI * t) / 3.3);
  const dB = -0.022 * c01(afundaBraco), dP = -0.02 * c01(afundaPerna), yl = 0.06 * levanta, arco = 0.02 * levanta;
  const io = op * interno;
  // vértebras: acendem quando o sinal passa (e ficam com um rastro morno)
  const mV = mat(`vertM${k}`, () => new THREE.MeshPhysicalMaterial({ color: CE.marfim, transparent: true, opacity: 0.78, roughness: 0.2, clearcoat: 1, emissive: new THREE.Color(CE.mant), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;
  mV.opacity = 0.78 * io;
  const medM = acende(matE(`medula${k}`, CE.lavandaL, { transparent: true }), 0.3, CE.lavanda, undefined, 0.85 * io);
  const nerM = acende(matE(`nervo${k}`, CE.lavandaL, { transparent: true }), 0.25, CE.lavanda, undefined, 0.55 * io);
  const luzM = acende(matE(`nervoLuz${k}`, CE.mant, { transparent: true }), 1.4, CE.mant, undefined, io);
  const colG = G("colunaTubo", () => new THREE.TubeGeometry(CURVA_COLUNA, 160, 0.008, 8, false));
  const nbG = G("nervoBraco", () => new THREE.TubeGeometry(NERVO_BRACO, 80, 0.0045, 8, false)), npG = G("nervoPerna", () => new THREE.TubeGeometry(NERVO_PERNA, 80, 0.0045, 8, false));
  const vert = Array.from({ length: C.nVert }, (_, i) => { const u = 0.08 + (0.92 * (i + 0.5)) / C.nVert; return { u, p: CURVA_COLUNA.getPointAt(u) }; });
  return (<group position={[0, yl, 0]} rotation={[0, 0, arco]}>
    {/* a casca de vidro */}
    <group>
      <mesh geometry={bola(40)} material={mC} position={C.cab} scale={[C.rCab, C.rCab * 1.02, C.rCab * 0.93]} renderOrder={5} />
      <Seg a={[-0.53, 0.64, 0]} b={[-0.46, 0.62, 0]} r={0.055} m={mC} ordem={5} />
      <group position={[-0.19, 0.592 + resp, 0]} scale={[1, 0.74, 1.32]}><Seg a={[-0.22, 0, 0]} b={[0.24, -0.01, 0]} r={0.118} m={mC} ordem={5} /></group>
      {[1, -1].map((l) => (<group key={l}>
        <group position={[0, l > 0 ? dB : 0, 0]}><Seg a={[-0.38, 0.6, 0.205 * l]} b={[-0.06, 0.585, 0.22 * l]} r={0.05} m={mC} ordem={5} /><Seg a={[-0.06, 0.585, 0.22 * l]} b={[0.17, 0.575, 0.23 * l]} r={0.042} m={mC} ordem={5} /><mesh geometry={bola(16)} material={mC} position={[0.22, 0.572, 0.232 * l]} scale={0.045} renderOrder={5} /></group>
        <group position={[0, l > 0 ? dP : 0, 0]}><Seg a={[0.15, 0.585, 0.085 * l]} b={[0.55, 0.58, 0.1 * l]} r={0.07} m={mC} ordem={5} /><Seg a={[0.55, 0.58, 0.1 * l]} b={[0.9, 0.57, 0.105 * l]} r={0.052} m={mC} ordem={5} /><Seg a={[0.92, 0.565, 0.105 * l]} b={[0.95, 0.63, 0.105 * l]} r={0.035} m={mC} ordem={5} /></group>
      </group>))}
    </group>
    {io > 0.003 ? <group>
      <CerebroVidro p={[-0.68, 0.73, 0]} s={0.105} q={Q_DEITADO} sono={sono} vigia={vigia} pulso={pulso} ondas={ondas} op={io} k={`c${k}`} transmissivo={false} />
      {/* coluna: medula + vértebras */}
      <mesh geometry={colG} material={medM} />
      {vert.map((v, i) => { const passou = sinal >= 0 ? c01((sinal - v.u) / 0.04) * (1 - 0.65 * c01((sinal - v.u - 0.08) / 0.25)) : 0; const mm = mat(`vert${k}${i}`, () => mV.clone()) as THREE.MeshPhysicalMaterial; mm.opacity = mV.opacity; mm.emissiveIntensity = 1.8 * passou; mm.color.set(mixCor(CE.marfim, CE.mantL, passou));
        return <mesh key={i} geometry={caixa(0.026, 0.028, 0.05, 0.35, 3)} material={mm} position={[v.p.x, v.p.y - 0.004, v.p.z]} rotation={[0, 0, -0.1]} scale={1 + 0.12 * passou} />; })}
      {/* nervos (fios de luz) e os raios acesos */}
      <mesh geometry={nbG} material={nerM} position={[0, dB * 0.6, 0]} /><mesh geometry={npG} material={nerM} position={[0, dP * 0.6, 0]} />
      <group position={[0, dB * 0.6, 0]}><TuboAte g={G("nervoBracoL", () => new THREE.TubeGeometry(NERVO_BRACO, 80, 0.0058, 8, false))} ate={raioBraco} m={luzM} seg={80} /></group>
      <group position={[0, dP * 0.6, 0]}><TuboAte g={G("nervoPernaL", () => new THREE.TubeGeometry(NERVO_PERNA, 80, 0.0058, 8, false))} ate={raioPerna} m={luzM} seg={80} /></group>
      {sinal >= 0 && sinal <= 1 ? <Sinal c={CURVA_COLUNA} u={sinal} r={0.014} rastro={0.1} faisca={faisca} op={io} /> : null}
      {raioBraco > 0 && raioBraco < 1 ? <group position={[0, dB * 0.6, 0]}><Sinal c={NERVO_BRACO} u={raioBraco} r={0.01} rastro={0.18} op={io} semente={4} /></group> : null}
      {raioPerna > 0 && raioPerna < 1 ? <group position={[0, dP * 0.6, 0]}><Sinal c={NERVO_PERNA} u={raioPerna} r={0.01} rastro={0.18} op={io} semente={6} /></group> : null}
      {mostraMusc > 0.003 ? <>
        <group position={[0, dB, 0]}><Musculo c={C.mBraco} tensao={tensaoBraco} L0={0.2} R0={0.05} k={`b${k}`} op={io * mostraMusc} brilho={brilhoMusc} /></group>
        <group position={[0, dP, 0]}><Musculo c={C.mPerna} tensao={tensaoPerna} L0={0.26} R0={0.07} n={20} k={`p${k}`} op={io * mostraMusc} brilho={brilhoMusc} /></group>
      </> : null}
    </group> : null}
  </group>);
};

// =====================================================================================================================
// TELA de vidro (placa arredondada com borda manteiga fraca), SETA de vidro para baixo e TRIÂNGULO de alerta coral sem texto
// =====================================================================================================================
const geoPlaca = (w: number, h: number, r: number) => G(`placa${w}_${h}_${r}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3 }).translate(0, 0, -0.01); });
export const TelaVidro: React.FC<{ p: Vec3; s: number; w?: number; h?: number; rot?: Vec3; brilho?: number }> = ({ p, s, w = 1, h = 1.3, rot = [0, 0, 0], brilho = 0.3 }) => s <= 0.001 ? null : (
  <group position={p} scale={s} rotation={rot}>
    <mesh geometry={geoPlaca(w, h, 0.09)} material={mat("telaVidroM", () => new THREE.MeshPhysicalMaterial({ color: "#20305A", transparent: true, opacity: 0.55, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, emissive: new THREE.Color("#2C3E78"), emissiveIntensity: 0.35, depthWrite: false }))} renderOrder={3} />
    {[[0, h / 2, w, 0.014], [0, -h / 2, w, 0.014], [-w / 2, 0, 0.014, h], [w / 2, 0, 0.014, h]].map(([x, y, ww, hh], i) => <mesh key={i} geometry={caixa(ww as number, hh as number, 0.03, 0.5, 2)} material={acende(matE("bordaTelaM", CE.mantL, { transparent: true, opacity: 0.85 }), 0.4 + 0.8 * brilho, CE.mant)} position={[x as number, y as number, 0.012]} />)}
  </group>
);
const geoSeta = () => G("setaVidro", () => { const s = new THREE.Shape(); s.moveTo(-0.08, 0.3); s.lineTo(0.08, 0.3); s.lineTo(0.08, 0.02); s.lineTo(0.2, 0.02); s.lineTo(0, -0.26); s.lineTo(-0.2, 0.02); s.lineTo(-0.08, 0.02); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.018, bevelSegments: 3 }).translate(0, 0, -0.03); });
export const SetaVidro: React.FC<{ p: Vec3; s: number; luz?: number; rot?: Vec3 }> = ({ p, s, luz = 0, rot = [0, 0, 0] }) => s <= 0.001 ? null : (
  <mesh geometry={geoSeta()} material={acende(matE("setaVidroM", CE.vidroL, { transparent: true, opacity: 0.8, roughness: 0.06, clearcoat: 1 }), 0.15 + 0.9 * luz, CE.mant)} position={p} scale={s} rotation={rot} />
);
const geoTri = () => G("triAlerta", () => { const s = new THREE.Shape(), R = 0.3, r = 0.19; const pt = (rr: number, i: number) => [rr * Math.sin((2 * PI * i) / 3), rr * Math.cos((2 * PI * i) / 3)] as [number, number];
  s.moveTo(...pt(R, 0)); s.lineTo(...pt(R, 1)); s.lineTo(...pt(R, 2)); s.closePath(); const h = new THREE.Path(); h.moveTo(...pt(r, 0)); h.lineTo(...pt(r, 2)); h.lineTo(...pt(r, 1)); h.closePath(); s.holes.push(h);
  return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.02, bevelSegments: 3 }).translate(0, 0.03, -0.025); });
/** triângulo de alerta coral SEM texto: anel triangular + um losango interno (sem ponto de exclamação) */
export const TrianguloAlerta: React.FC<{ p: Vec3; s: number; luz: number; rot?: Vec3 }> = ({ p, s, luz, rot = [0, 0, 0] }) => s <= 0.001 ? null : (
  <group position={p} scale={s} rotation={rot}>
    <mesh geometry={geoTri()} material={acende(matE("triM", CE.coral, { roughness: 0.25, clearcoat: 1 }), 0.2 + 1.4 * luz, CE.coral)} />
    <mesh geometry={bola(16)} material={acende(matE("triNuc", CE.coralL), 0.3 + 1.2 * luz, CE.coral)} position={[0, -0.02, 0]} scale={[0.045, 0.06, 0.03]} />
    {luz > 0.01 ? <Halo3D p={[0, 0, 0.05]} r={0.6} cor={CE.coral} a={0.35 * luz} k="tri" /> : null}
  </group>
);

// =====================================================================================================================
// VAZIO azul-noite: partículas de luz subindo (instâncias, semente fixa; `tau` em quadros, período 75 quadros por camada)
// =====================================================================================================================
export const Particulas: React.FC<{ tau: number; n?: number; caixa: [number, number, number]; centro: Vec3; vel?: number; r?: number; op?: number; k: string; semente?: number }> = ({ tau, n = 220, caixa: cx, centro, vel = 1, r = 0.012, op = 1, k, semente = 3 }) => {
  const m = matBas(`part${k}`, "#CFE2FF"); m.opacity = op;
  return <Inst g={G("partG", () => new THREE.CapsuleGeometry(1, 4, 3, 6))} m={m} n={n} f={(i, o) => {
    // cada partícula sobe um ciclo inteiro (H) em P quadros; P ∈ {50, 66, 75} divide 1650 → mesma fase no quadro 0 e 1650
    const P = [50, 66, 75][i % 3], fase = (((tau / P + hash(i, semente)) % 1) + 1) % 1, y = centro[1] + (fase - 0.5) * cx[1];
    o.position.set(centro[0] + (hash(i, semente + 1) - 0.5) * cx[0], y, centro[2] + (hash(i, semente + 2) - 0.5) * cx[2]);
    const s = r * (0.5 + hash(i, semente + 4)) * vel; o.scale.set(s, s * (1 + 2.2 * vel), s); }} />;
};
/** cama de maquete solta (o pedaço de onde ele caiu): estrado, colchão, lençol e travesseiro */
export const CamaSolta: React.FC<{ p: Vec3; s?: number; rot?: Vec3 }> = ({ p, s = 1, rot = [0, 0, 0] }) => (<group position={p} scale={s} rotation={rot}>
  <mesh geometry={caixa(1.96, 0.18, 1.04, 0.12)} material={std("#5A3E2B", 0.55)} position={[0, 0, 0]} />
  <mesh geometry={caixa(1.86, 0.16, 0.96, 0.3)} material={mat("colchaoSolto", () => new THREE.MeshPhysicalMaterial({ color: "#F1E2C6", roughness: 0.8, sheen: 1, sheenColor: new THREE.Color("#FFFFFF") }))} position={[0, 0.16, 0]} />
  <mesh geometry={caixa(0.4, 0.13, 0.74, 0.45)} material={mat("travSolto", () => new THREE.MeshPhysicalMaterial({ color: "#F6ECD6", roughness: 0.85, sheen: 1, sheenColor: new THREE.Color("#FFFFFF") }))} position={[-0.66, 0.3, 0]} />
  <mesh geometry={caixa(0.08, 0.6, 1.08, 0.25)} material={std("#5A3E2B", 0.5)} position={[-1.0, 0.25, 0]} />
</group>);

// =====================================================================================================================
// PRÉDIO de maquete à noite: 2 colunas × 5 andares; cada janela com luz azul-lua e um pictograma de vidro deitado.
// `pulo[i]` 0–1 (o pictograma pula, a janela pisca coral em rampa), `marca[i]` 0–1 (tinta coral que fica), `resp` (calmas).
// =====================================================================================================================
export const PREDIO = { w: 1.3, h: 2.9, d: 0.9, jw: 0.46, jh: 0.34, col: [-0.3, 0.3], and: [0.42, 0.95, 1.48, 2.01, 2.54] } as const;
const texFachada = () => pinta("fachadaE", 256, 512, (g, r) => { g.fillStyle = "#1A2546"; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(0,0,0,${0.12 + 0.1 * r()})`; g.fillRect(0, i * 20, 256, 2); } for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(160,190,240,${0.02 + 0.03 * r()})`; g.fillRect(r() * 256, r() * 512, 2 + 6 * r(), 2); } }, { rep: true });
export const Predio: React.FC<{ t: number; pulo: number[]; marca: number[]; resp: number; luz?: number }> = ({ t, pulo, marca, resp, luz = 1 }) => {
  const P = PREDIO;
  return (<group>
    <mesh geometry={caixa(P.w, P.h, P.d, 0.03, 2)} material={mat("fachadaM", () => new THREE.MeshStandardMaterial({ map: texFachada(), roughness: 0.85 }))} position={[0, P.h / 2, 0]} castShadow receiveShadow />
    <mesh geometry={caixa(P.w + 0.08, 0.08, P.d + 0.08, 0.2, 2)} material={std("#2A3866", 0.6)} position={[0, P.h + 0.04, 0]} />
    <mesh geometry={caixa(0.34, 0.22, 0.3, 0.2, 2)} material={std("#24305A", 0.7)} position={[0.32, P.h + 0.19, -0.1]} />
    <mesh geometry={caixa(0.5, 0.36, 0.08, 0.1, 2)} material={std("#2A3866", 0.6)} position={[0, 0.18, P.d / 2 + 0.03]} />
    <mesh geometry={caixa(0.36, 0.28, 0.02, 0.1, 2)} material={acende(matE("portaP", "#FFE9B0"), 0.5 * luz, CE.mant)} position={[0, 0.16, P.d / 2 + 0.075]} />
    {P.and.map((y, a) => P.col.map((x, c) => { const i = a * 2 + c, pu = c01(pulo[i] ?? 0), mk = c01(marca[i] ?? 0), calma = mk < 0.01 && (pulo[i] ?? 0) <= 0 ? resp : 0;
      const corV = mixCor(mixCor("#6FA6D8", CE.lua, 0.5), CE.coral, Math.max(0.85 * pu, 0.55 * mk));
      const mV = acende(matE(`janela${i}`, "#FFFFFF", { roughness: 0.9 }), (0.55 + 0.6 * pu + 0.2 * mk + 0.06 * calma) * luz, corV, corV);
      const salto = 0.055 * Math.sin(PI * c01(pu * 1.25)) ** 0.8;
      return (<group key={i} position={[x, y, P.d / 2]}>
        <mesh geometry={caixa(P.jw + 0.06, P.jh + 0.06, 0.05, 0.12, 2)} material={std("#0F1630", 0.6)} position={[0, 0, 0.005]} />
        <mesh geometry={G("vidroJanela", () => new THREE.PlaneGeometry(PREDIO.jw, PREDIO.jh))} material={mV} position={[0, 0, 0.012]} />
        {/* o pictograma de vidro deitado (ícone, não é o Palito): corpo cápsula + cabeça bola, numa cama-traço */}
        <group position={[0, -0.09 + salto, 0.05]} scale={1 + 0.03 * calma}>
          <mesh geometry={caixa(0.36, 0.03, 0.06, 0.4, 2)} material={std("#26315C", 0.5)} position={[0, -0.03, 0]} />
          <mesh geometry={capsula(0.028, 0.2)} material={matPicto()} position={[0.03, 0.01 + 0.012 * Math.sin(PI * pu), 0.01]} rotation={[0, 0, PI / 2 + 0.25 * Math.sin(PI * pu)]} />
          <mesh geometry={bola(16)} material={matPicto()} position={[-0.13, 0.025 + 0.03 * Math.sin(PI * pu), 0.01]} scale={0.045} />
        </group>
        {pu > 0.01 ? <Halo3D p={[0, 0, 0.12]} r={0.45} cor={CE.coral} a={0.45 * Math.sin(PI * c01(pu))} k={`jan${i}`} /> : null}
      </group>); }))}
  </group>);
};
const matPicto = () => mat("pictoM", () => new THREE.MeshPhysicalMaterial({ color: CE.vidroL, transparent: true, opacity: 0.85, roughness: 0.05, clearcoat: 1, emissive: new THREE.Color(CE.vidro), emissiveIntensity: 0.35 }));
/** prédios distantes (silhuetas com janelinhas) e o chão */
export const Cidade: React.FC<{ t: number }> = () => (<group>
  <mesh geometry={G("chaoCidade", () => new THREE.PlaneGeometry(40, 40))} material={std("#121B36", 0.9)} rotation={[-PI / 2, 0, 0]} receiveShadow />
  {Array.from({ length: 14 }, (_, i) => { const a = -1.4 + (2.8 * i) / 13, R = 5 + 2.5 * hash(i, 2), h = 1.2 + 2.8 * hash(i, 3);
    return <mesh key={i} geometry={caixa(0.9 + 0.6 * hash(i, 4), h, 0.9, 0.02, 2)} material={std(mixCor("#1A2548", "#24305A", hash(i, 5)), 0.9)} position={[R * Math.sin(a), h / 2, -R * Math.cos(a) - 1]} />; })}
  <Inst g={G("janelinha", () => new THREE.PlaneGeometry(1, 1))} m={matBas("janelinhas", "#9CC4F0")} n={90} f={(i, o) => { const b = i % 14, a = -1.4 + (2.8 * b) / 13, R = 5 + 2.5 * hash(b, 2), h = 1.2 + 2.8 * hash(b, 3), y = 0.3 + (h - 0.5) * hash(i, 11), dx = (hash(i, 12) - 0.5) * 0.6;
    o.position.set(R * Math.sin(a) + dx * Math.cos(a), y, -R * Math.cos(a) - 1 + 0.47 + dx * Math.sin(a)); o.rotation.set(0, -a, 0); o.scale.set(0.09, 0.07, 1); if (hash(i, 13) < 0.35) o.scale.set(0, 0, 0); }} />
</group>);

// =====================================================================================================================
// CRIADO-MUDO de maquete com XÍCARA de café (vapor em fitas suaves) e CELULAR com notificações coral (bolhas sem texto)
// =====================================================================================================================
const geoXicara = () => G("xicaraE", () => { const pts = [[0, 0], [0.034, 0], [0.04, 0.004], [0.043, 0.02], [0.048, 0.06], [0.05, 0.085], [0.046, 0.085], [0.044, 0.06], [0.039, 0.02], [0.03, 0.008], [0, 0.008]].map(([x, y]) => new THREE.Vector2(x, y)); const g = new THREE.LatheGeometry(pts, 48); g.computeVertexNormals(); return g; });
export const Xicara: React.FC<{ p: Vec3; s?: number; t: number; vapor: number }> = ({ p, s = 1, t, vapor }) => (<group position={p} scale={s}>
  <mesh geometry={G("pires", () => new THREE.CylinderGeometry(0.075, 0.06, 0.01, 40))} material={std("#EFE7DA", 0.4)} position={[0, 0.005, 0]} castShadow />
  <mesh geometry={geoXicara()} material={mat("xicaraM", () => new THREE.MeshPhysicalMaterial({ color: CE.cafe, roughness: 0.3, clearcoat: 0.8, side: THREE.DoubleSide }))} position={[0, 0.01, 0]} castShadow />
  <mesh geometry={G("asaX", () => new THREE.TorusGeometry(0.02, 0.006, 10, 24, PI * 1.3))} material={std(CE.cafe, 0.35)} position={[0.052, 0.055, 0]} rotation={[0, 0, -PI * 0.65]} />
  <mesh geometry={G("cafeSup", () => new THREE.CircleGeometry(0.044, 40))} material={mat("cafeSupM", () => new THREE.MeshPhysicalMaterial({ color: CE.cafeE, roughness: 0.1, clearcoat: 1 }))} position={[0, 0.082, 0]} rotation={[-PI / 2, 0, 0]} />
  {/* vapor: 3 fitas que sobem e ondulam (período 1,1 s = 66 quadros) */}
  {vapor > 0.003 ? [0, 1, 2].map((i) => <GeoViva key={i} chave={`vapor${i}_${(t * 60).toFixed(0)}_${vapor.toFixed(3)}`} monta={() => { const pts: THREE.Vector3[] = []; const H = 0.05 + 0.17 * vapor; for (let j = 0; j <= 20; j++) { const u = j / 20, ph = (2 * PI * t) / 1.1 + i * 2.1; pts.push(new THREE.Vector3((i - 1) * 0.014 + 0.016 * Math.sin(ph + u * 6) * u, 0.09 + H * u, 0.012 * Math.cos(ph * 0.8 + u * 5 + i))); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0045 + 0.003 * i * 0.3, 6, false); }}
    material={(() => { const m = mat(`vaporM${i}`, () => new THREE.MeshBasicMaterial({ color: "#E8EEF8", transparent: true, depthWrite: false })) as THREE.MeshBasicMaterial; m.opacity = 0.32 * vapor; return m; })()} />) : null}
</group>);
export const Celular: React.FC<{ p: Vec3; s?: number; rot?: Vec3; tela: number; notif: number[] }> = ({ p, s = 1, rot = [0, 0, 0], tela, notif }) => (<group position={p} scale={s} rotation={rot}>
  <mesh geometry={caixa(0.08, 0.01, 0.16, 0.4, 3)} material={std("#11131A", 0.3)} castShadow />
  <mesh geometry={G("telaCel", () => new THREE.PlaneGeometry(0.072, 0.15))} material={acende(matE("telaCelM", "#0C1022", { roughness: 0.2 }), 0.05 + 0.65 * tela, "#3A5BA8", mixCor("#0C1022", "#1E2E5A", tela))} position={[0, 0.0055, 0]} rotation={[-PI / 2, 0, 0]} />
  {notif.map((k, i) => { const e = c01(k); if (e <= 0.003) return null; return (<group key={i} position={[0, 0.007 + 0.0005 * i, -0.05 + 0.032 * i]} scale={[e, 1, e]}>
    <mesh geometry={caixa(0.062, 0.002, 0.026, 0.45, 2)} material={acende(matE(`notif${i}`, CE.coral), 0.6, CE.coral)} />
    {[0, 1].map((j) => <mesh key={j} geometry={caixa(j ? 0.026 : 0.04, 0.001, 0.004, 0.5, 1)} material={std("#FFD9D0", 0.5)} position={[-0.008 - (j ? 0.007 : 0), 0.0016, -0.004 + 0.008 * j]} />)}
  </group>); })}
  {tela > 0.01 ? <Halo3D p={[0, 0.03, 0]} r={0.16} cor="#5B7FD6" a={0.3 * tela} k="cel" /> : null}
</group>);
export const CriadoMudo: React.FC<{ p: Vec3 }> = ({ p }) => (<group position={p}>
  <mesh geometry={caixa(0.56, 0.5, 0.42, 0.06)} material={std("#5A3E2B", 0.55)} position={[0, 0.25, 0]} castShadow receiveShadow />
  <mesh geometry={caixa(0.48, 0.16, 0.02, 0.2, 2)} material={std("#4A3222", 0.5)} position={[0, 0.32, 0.215]} />
  <mesh geometry={bola(12)} material={std(CE.mant, 0.3, 0.6)} position={[0, 0.32, 0.232]} scale={0.014} />
  <mesh geometry={caixa(0.58, 0.03, 0.44, 0.3, 2)} material={std("#6A4A33", 0.5)} position={[0, 0.515, 0]} castShadow receiveShadow />
</group>);

// =====================================================================================================================
// RELÓGIO FANTASMA de vidro: só anel, marcas e ponteiros (SEM números); `min`/`hora` em voltas
// =====================================================================================================================
export const RelogioFantasma: React.FC<{ p: Vec3; s: number; rot?: Vec3; min: number; hora: number; op?: number }> = ({ p, s, rot = [0, 0, 0], min, hora, op = 1 }) => {
  if (s <= 0.001 || op <= 0.003) return null;
  const m = mat("relFantM", () => new THREE.MeshPhysicalMaterial({ color: CE.vidroL, transparent: true, opacity: 0.7, roughness: 0.05, clearcoat: 1, emissive: new THREE.Color(CE.lua), emissiveIntensity: 0.45, depthWrite: false })) as THREE.MeshPhysicalMaterial;
  m.opacity = 0.7 * op;
  return (<group position={p} scale={s} rotation={rot}>
    <mesh geometry={G("anelRel", () => new THREE.TorusGeometry(1, 0.035, 10, 96))} material={m} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i * PI) / 6, L = i % 3 ? 0.1 : 0.18; return <mesh key={i} geometry={caixa(0.035, L, 0.03, 0.4, 2)} material={m} position={[0.86 * Math.sin(a), 0.86 * Math.cos(a), 0]} rotation={[0, 0, -a]} />; })}
    <mesh geometry={G("pMinF", () => new THREE.BoxGeometry(0.045, 0.78, 0.03).translate(0, 0.36, 0))} material={m} rotation={[0, 0, -2 * PI * min]} position={[0, 0, 0.02]} />
    <mesh geometry={G("pHoraF", () => new THREE.BoxGeometry(0.06, 0.5, 0.03).translate(0, 0.22, 0))} material={m} rotation={[0, 0, -2 * PI * hora]} position={[0, 0, 0.04]} />
    <mesh geometry={bola(12)} material={m} scale={0.07} position={[0, 0, 0.05]} />
  </group>);
};
/** onda coral que sai do corpo num tranco (anel achatado que cresce e some) */
export const OndaCoral: React.FC<{ p: Vec3; k: number; r0?: number; r1?: number; rot?: Vec3; id: string }> = ({ p, k, r0 = 0.3, r1 = 1.3, rot = [-PI / 2, 0, 0], id }) => {
  if (k <= 0 || k >= 1) return null;
  const m = matAdd(`ondaC${id}`, CE.coral); m.opacity = 0.75 * Math.sin(PI * k) ** 0.7 * (1 - k * 0.4);
  const r = mix(r0, r1, 1 - (1 - k) ** 2);
  return <mesh geometry={G("anelCoral", () => new THREE.TorusGeometry(1, 0.012, 8, 96))} material={m} position={p} rotation={rot} scale={[r * 1.5, r, 1]} />;
};
