// Kit "banho": o BOX (azulejo 12×12 escuro-quente com rejunte fino, piso), o CHUVEIRO (cabeça redonda bege-ocre de
// metal com 60 furos, braço curvo) e o REGISTRO/MOSTRADOR de vidro (agulha: vermelho = quente; menta/céu = morno).
// Unidades em metros; o Palito fica em pé na origem, olhando para +z; a parede do fundo é z = −0,6.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Cam } from "../nanquim3d";
import type { Vec3 } from "../Planeta3D";
import { COR, G, bola, c01, mat, mix, mixCor, pinta, std } from "./base";
import { FUROS } from "./agua";

export const BOX = { x0: -0.65, x1: 0.65, z0: -0.6, z1: 0.75, alt: 2.3 } as const;
/** cabeça do chuveiro e direção do jato (para baixo e um pouco para a frente) */
export const CHUV: { cab: Vec3; dir: Vec3 } = { cab: [0, 2.02, -0.3], dir: [0, -0.94, 0.34] };
export const REGISTRO: Vec3 = [0.3, 1.2, -0.585];

const texAzulejo = (k: string, base: string, n: number, cor = true) => pinta(`az${k}${cor}`, 512, 512, (g, r) => {
  const t = 512 / n;
  g.fillStyle = COR.rejunte; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = (r() - 0.5) * 0.1, x = i * t + 2.5, y = j * t + 2.5, s = t - 5;
    if (!cor) { g.fillStyle = "#C8C8C8"; g.fillRect(x, y, s, s); g.fillStyle = "#E8E8E8"; g.fillRect(x + 3, y + 3, s - 6, s - 6); continue; }
    g.fillStyle = mixCor(base, v > 0 ? "#6B4A33" : "#1F150E", Math.abs(v) * 2.5); g.fillRect(x, y, s, s);
    const lg = g.createLinearGradient(x, y, x + s, y + s); lg.addColorStop(0, "rgba(255,226,170,0.10)"); lg.addColorStop(0.5, "rgba(255,226,170,0)"); lg.addColorStop(1, "rgba(0,0,0,0.10)"); g.fillStyle = lg; g.fillRect(x, y, s, s);
    g.strokeStyle = "rgba(255,230,190,0.07)"; g.lineWidth = 2; g.strokeRect(x + 2, y + 2, s - 4, s - 4);
  }
}, { rep: true, cor });
const matParede = (rx: number, ry: number) => mat(`par${rx}_${ry}`, () => { const m = texAzulejo("p", COR.azulejo, 4).clone(), b = texAzulejo("p", COR.azulejo, 4, false).clone(); m.repeat.set(rx, ry); b.repeat.set(rx, ry); m.needsUpdate = b.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: m, bumpMap: b, bumpScale: 1.2, roughness: 0.32, metalness: 0.05 }); });
const matPiso = (rx: number, ry: number) => mat(`piso${rx}_${ry}`, () => { const m = texAzulejo("c", "#2E2018", 6).clone(), b = texAzulejo("c", "#2E2018", 6, false).clone(); m.repeat.set(rx, ry); b.repeat.set(rx, ry); m.needsUpdate = b.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: m, bumpMap: b, bumpScale: 1, roughness: 0.4 }); });

/** o box: piso, parede do fundo e laterais; com `cam`, a parede que ficar entre a câmera e o box some (corte de maquete) */
export const Box: React.FC<{ cam?: Cam; fora?: boolean; laterais?: boolean }> = ({ cam, fora = false, laterais = true }) => {
  const { x0, x1, z0, z1, alt } = BOX, W = x1 - x0, D = z1 - z0;
  const vF = !cam || cam.pos[2] > z0, vE = laterais && (!cam || cam.pos[0] > x0), vD = laterais && (!cam || cam.pos[0] < x1);
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, 0, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow geometry={G(`pisoG${W}${D}`, () => new THREE.PlaneGeometry(W, D))} material={matPiso(W / 0.48 * 4 / 6 * 1.5, D / 0.48 * 4 / 6 * 1.5)} />
      {vF ? <mesh position={[(x0 + x1) / 2, alt / 2, z0]} receiveShadow geometry={G(`parF${W}`, () => new THREE.PlaneGeometry(W, alt))} material={matParede(W / 0.48, alt / 0.48)} /> : null}
      {vE ? <mesh position={[x0, alt / 2, (z0 + z1) / 2]} rotation={[0, Math.PI / 2, 0]} receiveShadow geometry={G(`parL${D}`, () => new THREE.PlaneGeometry(D, alt))} material={matParede(D / 0.48, alt / 0.48)} /> : null}
      {vD ? <mesh position={[x1, alt / 2, (z0 + z1) / 2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow geometry={G(`parL${D}`, () => new THREE.PlaneGeometry(D, alt))} material={matParede(D / 0.48, alt / 0.48)} /> : null}
      {/* soleira e o chão do banheiro em volta (só aparece por fora) */}
      <mesh position={[(x0 + x1) / 2, 0.025, z1 + 0.03]} castShadow receiveShadow geometry={G("soleira", () => new RoundedBoxGeometry(W + 0.06, 0.05, 0.07, 2, 0.015))} material={std("#4A3426", 0.5)} />
      {fora ? <mesh position={[0, -0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow geometry={G("chaoFora", () => new THREE.PlaneGeometry(14, 14))} material={std("#24180F", 0.85)} /> : null}
      {/* ralo */}
      <mesh position={[0.18, 0.002, 0.3]} rotation={[-Math.PI / 2, 0, 0]} geometry={G("ralo", () => new THREE.CircleGeometry(0.06, 28))} material={std("#8E7A5E", 0.35, 0.6)} />
    </group>
  );
};

const matMetal = () => mat("metalChuv", () => new THREE.MeshStandardMaterial({ color: COR.ocreM, roughness: 0.3, metalness: 0.65 }));
/** chuveiro redondo (raio 0,11 m) com 60 furos e braço curvo saindo da parede */
export const Chuveiro: React.FC<{ cab?: Vec3; dir?: Vec3; quente?: number; zParede?: number }> = ({ cab = CHUV.cab, dir = CHUV.dir, quente = 0, zParede = BOX.z0 }) => {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(...dir).normalize());
  const braco = G(`braco${cab.join()}${zParede}`, () => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(cab[0], cab[1] + 0.16, zParede), new THREE.Vector3(cab[0], cab[1] + 0.2, cab[2] - 0.12), new THREE.Vector3(cab[0], cab[1] + 0.14, cab[2] - 0.02), new THREE.Vector3(cab[0], cab[1] + 0.05, cab[2])]); return new THREE.TubeGeometry(c, 40, 0.014, 12, false); });
  return (
    <group>
      <mesh geometry={braco} material={matMetal()} castShadow />
      <mesh position={[cab[0], cab[1] + 0.16, zParede + 0.008]} rotation={[Math.PI / 2, 0, 0]} geometry={G("canopla", () => new THREE.CylinderGeometry(0.04, 0.045, 0.016, 28))} material={matMetal()} />
      <group position={cab} quaternion={q}>
        <mesh position={[0, 0.03, 0]} geometry={G("pescoco", () => new THREE.CylinderGeometry(0.022, 0.05, 0.05, 28))} material={matMetal()} castShadow />
        <mesh geometry={G("cabChuv", () => new THREE.CylinderGeometry(0.11, 0.105, 0.028, 56))} material={matMetal()} castShadow />
        <mesh position={[0, -0.0145, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={G("faceChuv", () => new THREE.CircleGeometry(0.103, 56))} material={mat("faceChuv", () => new THREE.MeshStandardMaterial({ color: "#C9A26A", roughness: 0.45, metalness: 0.5 }))} />
        {FUROS.map((h, i) => <mesh key={i} position={[h[0], -0.0152, h[1]]} rotation={[Math.PI / 2, 0, 0]} geometry={G("furo", () => new THREE.CircleGeometry(0.0042, 12))} material={mat("furoM", () => new THREE.MeshBasicMaterial({ color: "#2A1C12" }))} />)}
        {quente > 0.01 ? <mesh position={[0, -0.0156, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={G("brilhoChuv", () => new THREE.RingGeometry(0.098, 0.106, 56))} material={mat("brilhoChuvM", () => new THREE.MeshBasicMaterial({ color: COR.coral, transparent: true, opacity: 0 }))} material-opacity={0.5 * quente} /> : null}
      </group>
    </group>
  );
};

// ---------- mostrador de vidro (registro) ----------
const texMostrador = () => pinta("mostradorT", 512, 512, (g) => {
  g.fillStyle = "#F6ECD8"; g.beginPath(); g.arc(256, 256, 250, 0, 6.283); g.fill();
  const a0 = (150 * Math.PI) / 180, a1 = (390 * Math.PI) / 180, N = 120;
  for (let i = 0; i < N; i++) { const k = i / N, a = a0 + (a1 - a0) * k, b = a0 + (a1 - a0) * (k + 1 / N) + 0.005, c = k < 0.42 ? mixCor(COR.ceuF, COR.menta, k / 0.42) : k < 0.58 ? mixCor(COR.menta, COR.mant, (k - 0.42) / 0.16) : mixCor(COR.mant, COR.coralF, (k - 0.58) / 0.42); g.strokeStyle = c; g.lineWidth = 46; g.beginPath(); g.arc(256, 256, 196, a, b); g.stroke(); }
  g.strokeStyle = "#2A1C12"; g.lineCap = "round";
  for (let i = 0; i <= 12; i++) { const a = a0 + ((a1 - a0) * i) / 12, r1 = i % 3 ? 150 : 138; g.lineWidth = i % 3 ? 5 : 9; g.beginPath(); g.moveTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1); g.lineTo(256 + Math.cos(a) * 166, 256 + Math.sin(a) * 166); g.stroke(); }
  g.lineWidth = 8; g.beginPath(); g.arc(256, 256, 247, 0, 6.283); g.stroke();
});
/** ângulo (rad, em volta do eixo do mostrador) da agulha: 0 = morno (menta/céu) … 1 = quente (vermelho) */
export const anguloAgulha = (k: number) => -((150 + 240 * mix(0.2, 0.92, k)) * Math.PI) / 180;
export const matVidro = () => mat("vidroMostr", () => new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", transmission: 0.92, ior: 1.45, roughness: 0.04, thickness: 0.02, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 1 }));
/** mostrador redondo de vidro: face pintada (céu → menta → manteiga → vermelho), agulha, anel de luz coral */
export const Mostrador: React.FC<{ p: Vec3; r?: number; rot?: Vec3; agulha?: number; anel?: number; corAnel?: string; escala?: number; vidro?: boolean }> = ({ p, r = 0.05, rot = [0, 0, 0], agulha = 1, anel = 0, corAnel = COR.coral, escala = 1, vidro = true }) => {
  const ang = anguloAgulha(agulha), corAg = mixCor(COR.mentaF, COR.coralF, c01((agulha - 0.3) / 0.5));
  return (
    <group position={p} rotation={rot} scale={escala}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.012]} geometry={G("mostBase", () => new THREE.CylinderGeometry(1, 1.06, 0.024, 64))} scale={[r * 1.18, 1, r * 1.18]} material={matMetal()} castShadow />
      <mesh position={[0, 0, 0.0005]} geometry={G("mostFace", () => new THREE.CircleGeometry(1, 64))} scale={[r, r, 1]} material={mat("mostFaceM", () => new THREE.MeshStandardMaterial({ map: texMostrador(), roughness: 0.6 }))} />
      <group rotation={[0, 0, ang]}>
        <mesh position={[r * 0.36, 0, 0.004]} geometry={G("agulha", () => new THREE.BoxGeometry(1, 0.08, 0.02))} scale={[r * 0.78, r, r]} material={std(corAg, 0.4)} />
      </group>
      <mesh position={[0, 0, 0.006]} geometry={bola(18)} scale={[r * 0.11, r * 0.11, r * 0.06]} material={std(COR.traco, 0.4)} />
      {vidro ? <mesh position={[0, 0, 0.012]} geometry={G("mostVidro", () => new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))} rotation={[Math.PI / 2, 0, 0]} scale={[r * 1.02, r * 0.22, r * 1.02]} material={matVidro()} /> : null}
      {anel > 0.01 ? <mesh position={[0, 0, 0.004]} geometry={G("anelLuz", () => new THREE.TorusGeometry(1.12, 0.05, 12, 72))} scale={[r, r, r]} material={mat(`anelLuz${corAnel}`, () => new THREE.MeshBasicMaterial({ color: corAnel, transparent: true, opacity: 0, depthWrite: false }))} material-opacity={c01(anel)} /> : null}
    </group>
  );
};
/** registro na parede do fundo: espelho redondo + manopla + mostrador de vidro */
export const Registro: React.FC<{ agulha?: number; anel?: number; giro?: number }> = ({ agulha = 1, anel = 0, giro = 0 }) => (
  <group position={REGISTRO}>
    <mesh rotation={[Math.PI / 2, 0, 0]} geometry={G("espReg", () => new THREE.CylinderGeometry(0.085, 0.09, 0.012, 48))} material={matMetal()} castShadow />
    <group position={[0, -0.11, 0.03]} rotation={[0, 0, giro]}><mesh rotation={[Math.PI / 2, 0, 0]} geometry={G("manopla", () => new THREE.CylinderGeometry(0.025, 0.03, 0.05, 24))} material={matMetal()} castShadow /><mesh position={[0, 0, 0.03]} geometry={G("manoplaB", () => new THREE.BoxGeometry(0.1, 0.018, 0.018))} material={matMetal()} castShadow /></group>
    <Mostrador p={[0, 0.0, 0.012]} r={0.06} agulha={agulha} anel={anel} />
  </group>
);
/** painel de azulejo solto (closes: fundo do rosto, dos mostradores): `w`×`h` m em `p`, virado para +z girado `rot` */
export const ParedeAzulejo: React.FC<{ p: Vec3; w: number; h: number; rot?: Vec3 }> = ({ p, w, h, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} receiveShadow geometry={G(`painel${w}_${h}`, () => new THREE.PlaneGeometry(w, h))} material={matParede(Math.round((w / 0.48) * 100) / 100, Math.round((h / 0.48) * 100) / 100)} />
);
