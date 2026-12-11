// Cenários de maquete do kit "xixi": a ESTRADA ao pôr do sol (asfalto, acostamento, placa de vidro BANHEIRO 20 KM, postes de
// luz manteiga, morros e céu quente ao fundo) — também o fundo desfocado do close do quadro 0 —, a RUA com a CASA bege de
// porta marrom (calçada, caminho até a porta, janelas acesas) e a CASA EM CORTE (planta aberta: porta → corredor → banheiro).
// Nada de verde (o verde é dos micróbios): o chão é terra quente. Metros; tudo função do quadro.
import React from "react";
import * as THREE from "three";
import { G, bola, mat, pinta, std } from "../banho/base";
import type { Vec3 } from "../Planeta3D";
import { CX, onda, PER } from "./base";
import { Vaso, caixa, cil, matPorta, texTexto } from "./props";

const plano = (w: number, h: number) => G(`xpl${w}_${h}`, () => new THREE.PlaneGeometry(w, h));
const texTerra = () => pinta("terraX", 512, 512, (g, r) => { g.fillStyle = "#3B2A1D"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,220,170,0.035)" : "rgba(10,5,2,0.07)"; const s = 1 + r() * 4; g.fillRect(r() * 512, r() * 512, s, s); } }, { rep: true });
const texAsfalto = () => pinta("asfaltoX", 512, 512, (g, r) => { g.fillStyle = "#2A2421"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 3000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,240,220,0.04)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 512, r() * 512, 2, 2); } }, { rep: true });
const texCeu = () => pinta("ceuX", 64, 512, (g) => { const r = g.createLinearGradient(0, 0, 0, 512); r.addColorStop(0, "#160E09"); r.addColorStop(0.35, "#2E1C12"); r.addColorStop(0.62, "#6E3A1E"); r.addColorStop(0.78, "#C8743A"); r.addColorStop(0.86, "#F2B45E"); r.addColorStop(0.9, "#F7D88A"); r.addColorStop(1, "#8A4A26"); g.fillStyle = r; g.fillRect(0, 0, 64, 512); });
const matTex = (k: string, tex: () => THREE.Texture, rep: [number, number], extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => mat(k, () => { const t = tex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, ...extra }); });

/** poste com lâmpada manteiga (luz pontual de verdade) */
export const Poste: React.FC<{ p: Vec3; h?: number; luz?: number; braco?: number }> = ({ p, h = 2.6, luz = 1, braco = -1 }) => (<group position={p}>
  <mesh geometry={cil(0.035, 0.05, h, 16)} material={std("#2E2520", 0.5, 0.4)} position={[0, h / 2, 0]} castShadow />
  <mesh geometry={cil(0.02, 0.02, 0.45, 12)} material={std("#2E2520", 0.5, 0.4)} position={[braco * 0.2, h - 0.02, 0]} rotation={[0, 0, Math.PI / 2]} />
  <mesh geometry={bola(20)} material={mat("lampadaX", () => new THREE.MeshBasicMaterial({ color: "#FFF1BE" }))} position={[braco * 0.4, h - 0.08, 0]} scale={0.06} />
  <mesh geometry={G("cupulaX", () => new THREE.ConeGeometry(0.11, 0.08, 24, 1, true))} material={std("#2E2520", 0.5, 0.4)} position={[braco * 0.4, h - 0.02, 0]} />
  {luz > 0.001 ? <pointLight position={[braco * 0.4, h - 0.12, 0]} color={CX.mant} intensity={3.2 * luz} distance={7} decay={1.6} /> : null}
</group>);

/** a placa de vidro BANHEIRO 20 KM num poste; `balanco` em rad (vento) */
export const Placa: React.FC<{ p: Vec3; balanco?: number; s?: number; rotY?: number }> = ({ p, balanco = 0, s = 1, rotY = 0.25 }) => {
  const tx = texTexto("placaBanheiro", ["BANHEIRO", "20 KM"], { w: 512, h: 288, cor: "#FFF6DA", tam: 110 });
  return (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <mesh geometry={cil(0.03, 0.03, 1.3, 12)} material={std("#4A3A30", 0.5, 0.5)} position={[0, 0.65, 0]} castShadow />
    <group position={[0, 1.3, 0]} rotation={[0, 0, balanco]}>
      <group position={[0, 0.29, 0]}>
        <mesh geometry={caixa(0.98, 0.56, 0.025, 0.15)} material={mat("placaVidro", () => new THREE.MeshPhysicalMaterial({ color: "#DDEFF7", transmission: 0.85, ior: 1.5, roughness: 0.06, thickness: 0.02, clearcoat: 1, clearcoatRoughness: 0.03 }))} castShadow />
        <mesh geometry={plano(0.9, 0.5)} material={mat(`placaTxt${tx.uuid}`, () => new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }))} position={[0, 0, 0.0145]} />
      </group>
    </group>
  </group>);
};

// =====================================================================================================================
// ESTRADA ao pôr do sol: asfalto ao longo de x (z −4,6…−1,8), acostamento de cascalho (z −1,8…0,8), céu e morros ao fundo
// =====================================================================================================================
export const ESTRADA = { zAsf0: -4.6, zAsf1: -1.8, placa: [-0.75, 0, -1.35] as Vec3, poste: [1.55, 0, -1.7] as Vec3 } as const;
export const Estrada: React.FC<{ t: number; placaBal?: number; placaS?: number; luz?: number; sem?: { placa?: boolean } }> = ({ t, placaBal = 0, placaS = 1, luz = 1, sem = {} }) => (<group>
  <mesh geometry={plano(80, 60)} material={matTex("terraM", texTerra, [30, 22])} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow />
  <mesh geometry={plano(80, 2.8)} material={matTex("asfaltoM", texAsfalto, [28, 1], { roughness: 0.8 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -3.2]} receiveShadow />
  {Array.from({ length: 24 }, (_, i) => <mesh key={i} geometry={plano(0.9, 0.09)} material={std("#E9E2D4", 0.7)} rotation={[-Math.PI / 2, 0, 0]} position={[-22 + i * 2, 0.007, -3.2]} receiveShadow />)}
  {[-1.8, -4.6].map((z) => <mesh key={z} geometry={plano(80, 0.06)} material={std("#CFC6B4", 0.7)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, z + (z > -3 ? -0.08 : 0.08)]} />)}
  <mesh geometry={plano(80, 1.2)} material={matTex("cascalhoM", texTerra, [40, 1.2], { color: "#C9A985" })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, -1.2]} receiveShadow />
  {sem.placa ? null : <Placa p={ESTRADA.placa} balanco={placaBal} s={placaS} />}
  <Poste p={ESTRADA.poste} luz={luz} />
  {/* postes ao longe ao longo da estrada (pontos de luz manteiga que viram bokeh no close) */}
  {[-12, -7.5, 6, 11, 17].map((x, i) => <Poste key={x} p={[x, 0, i % 2 ? -5.2 : -1.7]} luz={0} braco={i % 2 ? 1 : -1} />)}
  {/* morros e o sol baixo */}
  {[[-18, 3.2, 14], [-4, 2.4, 11], [9, 3.6, 15], [24, 2.6, 12]].map(([x, h, w], i) => <mesh key={i} geometry={G("morroX", () => new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))} material={std(i % 2 ? "#2A1A11" : "#33211A", 0.95)} position={[x, 0, -26 - i]} scale={[w, h, 3]} />)}
  <mesh geometry={bola(32)} material={mat("solX", () => new THREE.MeshBasicMaterial({ color: "#FFD98A", fog: false }))} position={[3.5, 1.1, -44]} scale={2.2} />
  <mesh geometry={plano(260, 70)} material={mat("ceuM", () => new THREE.MeshBasicMaterial({ map: texCeu(), fog: false }))} position={[0, 22, -50]} />
  {/* casinhas distantes com janela acesa */}
  {[[-9, -12], [7.5, -14], [15, -11]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh geometry={caixa(1.6, 1.2, 1.2, 0.05)} material={std("#4A3426", 0.9)} position={[0, 0.6, 0]} /><mesh geometry={plano(0.3, 0.3)} material={mat("janelaLongeX", () => new THREE.MeshBasicMaterial({ color: "#FFE39A" }))} position={[0.3, 0.7, 0.61]} /></group>)}
  <mesh geometry={bola(10)} material={mat("poeiraX", () => new THREE.MeshBasicMaterial({ color: "#FFE7A8", transparent: true, opacity: 0.0 }))} position={[0, 0, 0]} scale={0.001 + 0 * onda(t, PER.p480)} />
</group>);

// =====================================================================================================================
// RUA + CASA bege (fachada em z = −1,6; porta marrom em x = 1,2), calçada em z −0,2…0,9
// =====================================================================================================================
export const CASA = { zFrente: -1.6, xPorta: 1.2, portaW: 0.82, portaH: 1.62 } as const;
const texCalcada = () => pinta("calcadaX", 256, 256, (g) => { g.fillStyle = "#8C7C6A"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(40,28,18,0.45)"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }, { rep: true });
const texParede = () => pinta("paredeCasaX", 256, 256, (g, r) => { g.fillStyle = CX.bege; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(120,80,40,0.05)"; g.fillRect(r() * 256, r() * 256, 3, 3); } }, { rep: true });
export const Porta: React.FC<{ p: Vec3; w?: number; h?: number; macaneta?: boolean }> = ({ p, w = CASA.portaW, h = CASA.portaH, macaneta = true }) => (<group position={p}>
  <mesh geometry={caixa(w + 0.12, h + 0.08, 0.06, 0.1)} material={std("#4A2C18", 0.6)} position={[0, h / 2 + 0.02, -0.01]} castShadow />
  <mesh geometry={caixa(w, h, 0.05, 0.04)} material={matPorta()} position={[0, h / 2, 0.02]} castShadow receiveShadow />
  {[0.28, 0.72].map((v) => <mesh key={v} geometry={caixa(w * 0.7, h * 0.3, 0.012, 0.1)} material={matPorta()} position={[0, h * v, 0.05]} castShadow />)}
  {macaneta ? <mesh geometry={bola(16)} material={std("#2E2018", 0.35, 0.6)} position={[w * 0.36, h * 0.5, 0.075]} scale={0.032} castShadow /> : null}
</group>);
export const Casa: React.FC<{ t: number; luz?: number }> = ({ t, luz = 1 }) => {
  const par = mat("paredeCasaM", () => { const tx = texParede().clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(3, 2); tx.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85 }); });
  const z = CASA.zFrente;
  return (<group>
    <mesh geometry={plano(60, 40)} material={matTex("terraM2", texTerra, [24, 16], { color: "#B89878" })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow />
    <mesh geometry={plano(40, 1.1)} material={matTex("calcadaM", texCalcada, [36, 1])} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0.35]} receiveShadow />
    <mesh geometry={caixa(40, 0.06, 0.08, 0.2)} material={std("#A8977F", 0.8)} position={[0, 0.03, 0.92]} receiveShadow />
    <mesh geometry={plano(40, 6)} material={matTex("asfaltoM2", texAsfalto, [14, 2], { roughness: 0.8 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 3.95]} receiveShadow />
    {/* caminho até a porta */}
    <mesh geometry={plano(0.95, 1.85)} material={matTex("caminhoM", texCalcada, [1, 2])} rotation={[-Math.PI / 2, 0, 0]} position={[CASA.xPorta, 0.025, z + 0.95]} receiveShadow />
    {/* a casa: corpo, telhado em duas águas, porta, janelas acesas */}
    <mesh geometry={caixa(4.4, 2.3, 2.6, 0.03)} material={par} position={[0.6, 1.15, z - 1.3]} castShadow receiveShadow />
    <mesh geometry={G("telhadoX", () => { const s = new THREE.Shape(); s.moveTo(-2.45, 0); s.lineTo(0, 1.05); s.lineTo(2.45, 0); s.lineTo(-2.45, 0); return new THREE.ExtrudeGeometry(s, { depth: 2.9, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); })} material={std("#9A4E34", 0.7)} position={[0.6, 2.3, z - 2.75]} castShadow receiveShadow />
    <mesh geometry={caixa(1.2, 0.16, 0.5, 0.2)} material={std("#C9B08A", 0.7)} position={[CASA.xPorta, 0.08, z + 0.2]} castShadow receiveShadow />
    <Porta p={[CASA.xPorta, 0.16, z + 0.005]} />
    {[-0.55, 2.3].map((x) => <group key={x} position={[x, 1.25, z + 0.01]}>
      <mesh geometry={caixa(0.9, 0.8, 0.05, 0.1)} material={std("#5B3B26", 0.6)} castShadow />
      <mesh geometry={plano(0.76, 0.66)} material={mat("janelaCasaX", () => new THREE.MeshStandardMaterial({ color: "#FFE7A8", emissive: new THREE.Color("#FFD27A"), emissiveIntensity: 0.9 }))} position={[0, 0, 0.03]} />
      <mesh geometry={caixa(0.03, 0.66, 0.02, 0.3, 1)} material={std("#5B3B26", 0.6)} position={[0, 0, 0.045]} />
    </group>)}
    {/* luz quente na porta (arandela) */}
    <mesh geometry={bola(14)} material={mat("arandelaX", () => new THREE.MeshBasicMaterial({ color: "#FFF1BE" }))} position={[CASA.xPorta - 0.62, 1.55, z + 0.08]} scale={0.045} />
    <pointLight position={[CASA.xPorta - 0.62, 1.5, z + 0.35]} color={CX.mant} intensity={1.4 * luz} distance={4} decay={1.5} />
    <Poste p={[-1.4, 0, 0.75]} luz={luz} braco={1} />
    {/* cerca baixa de madeira dos lados do caminho */}
    {[-1.9, -1.1, -0.3, 0.45, 1.95, 2.75, 3.55].map((x) => <mesh key={x} geometry={caixa(0.06, 0.42, 0.06, 0.2)} material={std("#6B4A30", 0.7)} position={[x, 0.21, -0.25]} castShadow />)}
    <mesh geometry={caixa(2.5, 0.05, 0.04, 0.3)} material={std("#6B4A30", 0.7)} position={[-0.72, 0.34, -0.25]} castShadow />
    <mesh geometry={caixa(1.7, 0.05, 0.04, 0.3)} material={std("#6B4A30", 0.7)} position={[2.75, 0.34, -0.25]} castShadow />
    <mesh geometry={plano(140, 50)} material={mat("ceuM2", () => new THREE.MeshBasicMaterial({ map: texCeu(), fog: false }))} position={[0, 12, -30]} />
    <mesh geometry={bola(8)} material={mat("tX", () => new THREE.MeshBasicMaterial({ visible: false }))} scale={0.001 + 0 * t} />
  </group>);
};

// =====================================================================================================================
// CASA EM CORTE (S13): planta aberta 3,0 × 2,0 m, paredes cortadas a 0,55 m; porta na frente à esquerda, corredor, banheiro
// no fundo à direita com o vaso. O CAMINHO (porta → vaso) é exportado para o fio de luz.
// =====================================================================================================================
export const CAMINHO_CASA = new THREE.CatmullRomCurve3([[-1.25, 0.04, 1.0], [-1.25, 0.04, 0.2], [-0.95, 0.04, -0.3], [-0.3, 0.04, -0.48], [0.3, 0.04, -0.5], [0.72, 0.04, -0.56], [0.98, 0.04, -0.72]].map((v) => new THREE.Vector3(...(v as Vec3))));
export const CasaCorte: React.FC = () => {
  const par = std(CX.bege, 0.8), topo = std("#F6E9D2", 0.6), H = 0.55;
  const parede = (x: number, z: number, w: number, d: number, k: number) => (<group key={k}><mesh geometry={caixa(w, H, d, 0.05)} material={par} position={[x, H / 2, z]} castShadow receiveShadow /><mesh geometry={caixa(w + 0.005, 0.012, d + 0.005, 0.2, 1)} material={topo} position={[x, H, z]} /></group>);
  return (<group>
    <mesh geometry={caixa(3.2, 0.06, 2.2, 0.05)} material={std("#8A5E3E", 0.7)} position={[0, -0.03, 0]} receiveShadow />
    <mesh geometry={plano(1.1, 0.9)} material={std("#DCD3C6", 0.4)} rotation={[-Math.PI / 2, 0, 0]} position={[0.95, 0.003, -0.55]} receiveShadow />
    {[
      [0.3, 1.08, 2.6, 0.06], [-1.555, 1.08, 0.09, 0.06], // frente, com o vão da porta em x −1,5…−1,0
      [0, -1.08, 3.2, 0.06], [-1.58, 0, 0.06, 2.2], [1.58, 0, 0.06, 2.2], // fundo e laterais
      [-0.25, 0.38, 1.5, 0.05], // parede da sala (o corredor passa à esquerda)
      [0.4, -0.175, 0.05, 0.15], [0.4, -0.94, 0.05, 0.28], [0.99, -0.1, 1.18, 0.05], // banheiro (vão em z −0,8…−0,25)
    ].map(([x, z, w, d], i) => parede(x, z, w, d, i))}
    <Vaso p={[1.05, 0, -0.78]} s={0.42} rot={[0, -Math.PI / 2 + 0.2, 0]} />
    <group position={[-1.48, 0, 1.1]} rotation={[0, 1.15, 0]}><Porta p={[0.24, 0, 0]} w={0.46} h={0.5} macaneta={false} /></group>
    <mesh geometry={caixa(0.52, 0.04, 0.3, 0.2)} material={std("#C9B08A", 0.7)} position={[-1.25, 0.02, 1.3]} castShadow />
  </group>);
};
