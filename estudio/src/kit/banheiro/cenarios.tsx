// Kit "banheiro" — cenários e props (metros, 1:1): o FOGUETINHO de vidro (sem texto), o LABORATÓRIO escuro (aparelho de
// laser de vidro, FOLHA de luz verde-laser, câmera de maquete em tripé), a RÉGUA de vidro com marcas que acendem, o
// RELÓGIO FANTASMA (só ponteiros e marcas, sem números), o BANHEIRO DE CASA (azulejo claro, pia com copo de escovas,
// espelho com armarinho que abre, janela que abre, feixe de luz), o BANHEIRO COMPARTILHADO (pias e prateleira com dez
// escovas em copos de vidro), as CERDAS em macro com as BACTÉRIAS em bastonete, a LUPA, as SETAS de luz (coral) e de ar
// (menta) e a LINHA PONTILHADA menta.
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../Planeta3D";
import { CB, Escova, G, Halo3D, PI, aditivo, bola, c01, caixa, cil, hash, lisaB, loucaM, luzB, mat, mix, pinta, quatDe, texFeixe, texLamina, vidroB, vidroTB } from "./base";

// ---------- foguetinho de vidro (sem texto) ----------
export const Foguetinho: React.FC<{ p: Vec3; s: number; rot?: number; chama?: number }> = ({ p, s, rot = 0, chama = 1 }) => (s <= 0.002 ? null : <group position={p} rotation={[0, rot, 0]} scale={s}>
  <mesh geometry={G("bFogCorpo", () => new THREE.CapsuleGeometry(0.16, 0.5, 10, 28))} material={vidroTB("#DDEFFF", "fog", { transmission: 0.7, emissive: new THREE.Color("#9ED6F7"), emissiveIntensity: 0.12 })} />
  <mesh geometry={G("bFogNariz", () => new THREE.ConeGeometry(0.16, 0.26, 28))} position={[0, 0.45, 0]} material={vidroB("#BDE3FF", 0.75, "fogN", 0.25)} />
  <mesh geometry={G("bFogJan", () => new THREE.TorusGeometry(0.06, 0.016, 10, 32))} position={[0, 0.12, 0.155]} material={vidroB("#FFFFFF", 0.9, "fogJ", 0.4)} />
  {[0, 1, 2].map((k) => <mesh key={k} geometry={caixa(0.02, 0.2, 0.14, 0.3)} position={[0.17 * Math.sin((2 * PI * k) / 3), -0.3, 0.17 * Math.cos((2 * PI * k) / 3)]} rotation={[0, (2 * PI * k) / 3, 0]} material={vidroB("#9ED6F7", 0.7, "fogA", 0.2)} />)}
  {chama > 0.01 ? <Halo3D p={[0, -0.5, 0]} r={0.22 * chama} cor={CB.gota} a={0.75 * chama} k="hFog" /> : null}
</group>);

// ---------- laboratório ----------
const texGrade = () => pinta("bGrade", 512, 512, (g) => { g.fillStyle = "#121C3C"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "rgba(120,150,220,0.16)"; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); } }, { rep: true });
export const Laboratorio: React.FC<{ luz?: number }> = ({ luz = 1 }) => {
  const piso = mat("bLabPiso", () => { const t = texGrade().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); t.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.35, clearcoat: 0.6 }); });
  const par = mat("bLabPar", () => { const t = texGrade().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 4); t.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.6, color: "#B8C4E8" }); });
  return (<group>
    <mesh geometry={G("bLabP", () => new THREE.PlaneGeometry(14, 14))} rotation={[-PI / 2, 0, 0]} position={[0, 0, 0]} material={piso} receiveShadow />
    <mesh geometry={G("bLabW", () => new THREE.PlaneGeometry(14, 5))} position={[0, 2.5, -2.2]} material={par} receiveShadow />
    <pointLight position={[0.6, 2.4, 1.2]} intensity={1.6 * luz} distance={8} decay={1.3} color="#AFC6FF" />
  </group>);
};
/** aparelho de laser de vidro: caixa num pé, lente verde que acende (k 0–1) */
export const AparelhoLaser: React.FC<{ p: Vec3; rotY?: number; k: number }> = ({ p, rotY = 0, k }) => (<group position={p} rotation={[0, rotY, 0]}>
  <mesh geometry={cil(0.02, 0.03, 0.9, 16)} position={[0, 0.45, 0]} material={lisaB(CB.metal, "pe", 0.25, 0.8)} castShadow />
  <mesh geometry={cil(0.12, 0.14, 0.02, 32)} position={[0, 0.01, 0]} material={lisaB("#3A4670", "base", 0.4, 0.5)} />
  <mesh geometry={caixa(0.16, 0.12, 0.26, 0.2)} position={[0, 0.96, 0]} material={vidroB("#BFD7FF", 0.5, "labCx", 0.15)} />
  <mesh geometry={caixa(0.1, 0.07, 0.2, 0.2)} position={[0, 0.96, 0]} material={lisaB("#2A3560", "labIn", 0.3, 0.8)} />
  <mesh geometry={cil(0.035, 0.035, 0.04, 24)} rotation={[PI / 2, 0, 0]} position={[0, 0.96, 0.14]} material={luzB("lente", CB.laser, 0.2 + 1.2 * k)} />
  {k > 0.01 ? <Halo3D p={[0, 0.96, 0.17]} r={0.08 * k} cor={CB.laser} a={0.6 * k} k="hLente" /> : null}
</group>);
/** a FOLHA fina de luz verde-laser: um plano vertical (largura w, altura h) que se abre com `k` (de baixo para cima) */
export const FolhaLaser: React.FC<{ c: Vec3; w: number; h: number; k: number; rotY?: number; op?: number }> = ({ c, w, h, k, rotY = 0, op = 0.42 }) => (k <= 0.003 ? null : <group position={c} rotation={[0, rotY, 0]}>
  <mesh geometry={G("bFolha", () => new THREE.PlaneGeometry(1, 1))} position={[0, (h * k) / 2 - h / 2, 0]} scale={[w, h * k, 1]} material={aditivo("folha", texLamina(), CB.laser, op * Math.min(1, k * 1.5))} renderOrder={6} />
  <mesh geometry={G("bFolhaL", () => new THREE.PlaneGeometry(1, 1))} position={[0, h * k - h / 2 - 0.003, 0]} rotation={[PI / 2, 0, 0]} scale={[w * 0.9, 0.006, 1]} material={aditivo("folhaL", texLamina(), CB.laser, 0.5 * k)} renderOrder={6} />
</group>);
/** câmera de maquete num tripé, apontada para −x local; `rec` pisca a luzinha (sem números) */
export const CameraTripe: React.FC<{ p: Vec3; rotY?: number; rec?: number }> = ({ p, rotY = 0, rec = 0 }) => (<group position={p} rotation={[0, rotY, 0]}>
  {[0, 1, 2].map((k) => { const a = (2 * PI * k) / 3, pe: Vec3 = [0.22 * Math.cos(a), 0, 0.22 * Math.sin(a)], topo: Vec3 = [0, 1.0, 0], m: Vec3 = [(pe[0] + topo[0]) / 2, 0.5, (pe[2] + topo[2]) / 2];
    return <mesh key={k} geometry={cil(0.012, 0.016, 1.03, 10)} position={m} quaternion={quatDe([topo[0] - pe[0], 1, topo[2] - pe[2]])} material={lisaB("#2B3355", "tripe", 0.4, 0.6)} castShadow />; })}
  <mesh geometry={caixa(0.2, 0.14, 0.12, 0.2)} position={[0, 1.08, 0]} material={lisaB("#39447A", "camC", 0.3, 0.8)} castShadow />
  <mesh geometry={cil(0.045, 0.05, 0.1, 24)} rotation={[0, 0, PI / 2]} position={[-0.14, 1.08, 0]} material={vidroB("#AFC6FF", 0.7, "camL", 0.3)} />
  <mesh geometry={bola(12)} position={[0.06, 1.16, 0.04]} scale={0.012} material={luzB("rec", CB.coral, 0.3 + 1.2 * rec)} />
</group>);

// ---------- régua de vidro (0–1,5 m, marca a cada 0,1 m) ----------
export const Regua: React.FC<{ p: Vec3; acende: number; topo?: number; rotY?: number }> = ({ p, acende, topo = 0, rotY = 0 }) => (<group position={p} rotation={[0, rotY, 0]}>
  <mesh geometry={caixa(0.09, 1.62, 0.025, 0.2)} position={[0, 0.81, 0]} material={vidroB("#CFE6FF", 0.28, "regua", 0.1)} />
  {Array.from({ length: 16 }, (_, i) => { const y = i * 0.1, k = c01((acende * 15.6 - i) / 1.2), grande = i % 5 === 0, ult = i === 15;
    return <mesh key={i} geometry={caixa(1, 1, 1, 0.3)} position={[grande ? -0.01 : 0.0, y + 0.005, 0.016]} scale={[ult ? 0.12 : grande ? 0.07 : 0.04, ult ? 0.014 : 0.008, 0.01]} material={luzB(`marca${i}`, ult ? CB.coral : CB.mant, 0.15 + 1.1 * k + (ult ? 0.6 * topo : 0), 0.35 + 0.65 * k)} />; })}
  {topo > 0.01 ? <Halo3D p={[0, 1.505, 0.03]} r={0.16 * topo} cor={CB.coral} a={0.6 * topo} k="hTopo" /> : null}
</group>);

// ---------- relógio fantasma: anel de 12 marcas de vidro + 2 ponteiros (sem números) ----------
export const RelogioFantasma: React.FC<{ p: Vec3; r: number; min: number; hora?: number; rot?: Vec3; op?: number; s?: number }> = ({ p, r, min, hora = 0.2, rot = [0, 0, 0], op = 1, s = 1 }) => (s <= 0.002 ? null : <group position={p} rotation={rot} scale={s}>
  <mesh geometry={G("bRelAnel", () => new THREE.TorusGeometry(1, 0.025, 10, 96))} scale={r} material={vidroB("#DDEBFF", 0.45 * op, "relA", 0.3)} />
  {Array.from({ length: 12 }, (_, i) => { const a = (2 * PI * i) / 12; return <mesh key={i} geometry={caixa(1, 1, 1, 0.3)} position={[0.86 * r * Math.sin(a), 0.86 * r * Math.cos(a), 0]} rotation={[0, 0, -a]} scale={[0.025 * r, (i % 3 === 0 ? 0.16 : 0.09) * r, 0.02 * r]} material={vidroB("#EAF3FF", 0.75 * op, "relM", 0.45)} />; })}
  <group rotation={[0, 0, -2 * PI * min]}><mesh geometry={caixa(1, 1, 1, 0.3)} position={[0, 0.36 * r, 0.02 * r]} scale={[0.04 * r, 0.74 * r, 0.02 * r]} material={vidroB("#FFFFFF", 0.9 * op, "relP", 0.6)} /></group>
  <group rotation={[0, 0, -2 * PI * hora]}><mesh geometry={caixa(1, 1, 1, 0.3)} position={[0, 0.24 * r, 0.03 * r]} scale={[0.06 * r, 0.5 * r, 0.02 * r]} material={vidroB("#CFE0FF", 0.85 * op, "relH", 0.5)} /></group>
  <mesh geometry={bola(16)} position={[0, 0, 0.04 * r]} scale={0.05 * r} material={vidroB("#FFFFFF", 0.9 * op, "relC", 0.5)} />
</group>);

// ---------- banheiro de casa ----------
export const CASA = { parede: -1.0, privada: [0, 0, -0.6] as Vec3, pia: [0.95, 0, -0.75] as Vec3, copo: [0.7, 0.865, -0.86] as Vec3, armarinho: [0.95, 1.42, -0.94] as Vec3, janela: [-1.0, 1.5, -0.985] as Vec3, relogio: [-0.2, 1.75, -0.985] as Vec3 } as const;
const texAzulejo = () => pinta("bAzulejo", 512, 512, (g) => { g.fillStyle = CB.rejunte; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const r = g.createLinearGradient(i * 64, j * 64, i * 64 + 64, j * 64 + 64); r.addColorStop(0, "#DCE4EE"); r.addColorStop(1, "#C6D1DE"); g.fillStyle = r; g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); } }, { rep: true });
const texPiso = () => pinta("bPisoC", 256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#7F8BA0" : "#97A3B6"; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = "rgba(40,50,70,0.5)"; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }, { rep: true });
const texCeu = () => pinta("bCeuJan", 256, 256, (g) => { const r = g.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, "#BFE3FF"); r.addColorStop(1, "#E9F5FF"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
export type CasaP = {
  /** porta do armarinho 0 fechada … 1 aberta; janela 0 fechada … 1 aberta; o copo com a escova no lugar (null = escondido) */
  armario?: number; janela?: number; copo?: Vec3 | null; copoS?: number; escovaNoArmario?: number; mentaArm?: number; mentaJan?: number;
  /** pingos coral na borda da pia, no chão e no copo */ pingos?: { p: Vec3; k: number }[]; semPia?: boolean; luz?: number;
};
export const Copo: React.FC<{ p: Vec3; s?: number; pingo?: number; escovas?: number }> = ({ p, s = 1, pingo = 0, escovas = 2 }) => (s <= 0.002 ? null : <group position={p} scale={s}>
  <mesh geometry={cil(0.035, 0.03, 0.1, 28, true)} position={[0, 0.05, 0]} material={vidroB("#DDEBFF", 0.45, "copo", 0.12)} />
  <mesh geometry={cil(0.03, 0.03, 0.006, 28)} position={[0, 0.003, 0]} material={vidroB("#DDEBFF", 0.6, "copoF", 0.12)} />
  {escovas >= 1 ? <Escova p={[0.008, 0.2, 0.004]} dir={[0.18, -1, 0.05]} L={0.17} s={0.95} k="copo1" /> : null}
  {escovas >= 2 ? <Escova p={[-0.012, 0.19, -0.006]} dir={[-0.2, -1, -0.06]} L={0.16} s={0.95} cor="#F29FB8" k="copo2" /> : null}
  {pingo > 0.003 ? <><mesh geometry={bola(14)} position={[0.01, 0.2, 0.03]} scale={0.009 * pingo} material={luzB("pgCopo", CB.coral, 1.2)} /><Halo3D p={[0.01, 0.2, 0.035]} r={0.05 * pingo} cor={CB.coral} a={0.6 * pingo} k="hPgCopo" /></> : null}
</group>);
export const BanheiroCasa: React.FC<CasaP> = ({ armario = 0, janela = 0, copo = CASA.copo, copoS = 1, escovaNoArmario = 0, mentaArm = 0, mentaJan = 0, pingos = [], semPia = false, luz = 1 }) => {
  const az = mat("bAzM", () => { const t = texAzulejo(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 4); return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.25 }); });
  const azL = mat("bAzML", () => { const t = texAzulejo().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 4); t.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.25, color: "#C8D2E0" }); });
  const pi = mat("bPisoM", () => { const t = texPiso(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 6); return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.4, clearcoat: 0.4 }); });
  const L = loucaM(), A = CASA.armarinho, J = CASA.janela;
  return (<group>
    <mesh geometry={G("bParCasa", () => new THREE.PlaneGeometry(6, 3.2))} position={[0.2, 1.6, CASA.parede]} material={az} receiveShadow />
    <mesh geometry={G("bParCasaL", () => new THREE.PlaneGeometry(5, 3.2))} rotation={[0, PI / 2, 0]} position={[-1.75, 1.6, 1.4]} material={azL} receiveShadow />
    <mesh geometry={G("bPisoCasa", () => new THREE.PlaneGeometry(6, 6))} rotation={[-PI / 2, 0, 0]} position={[0.2, 0, 1.6]} material={pi} receiveShadow />
    {/* faixa de rodapé */}
    <mesh geometry={caixa(6, 0.08, 0.02, 0.2)} position={[0.2, 0.04, CASA.parede + 0.01]} material={lisaB("#7D8AA3", "rodape", 0.4, 0.4)} />
    {/* pia de coluna */}
    {!semPia ? <group position={CASA.pia}>
      <mesh geometry={cil(0.07, 0.1, 0.74, 28)} position={[0, 0.37, -0.08]} material={L} castShadow />
      <mesh geometry={caixa(0.62, 0.1, 0.42, 0.25)} position={[0, 0.81, 0]} material={L} castShadow receiveShadow />
      <mesh geometry={G("bCuba", () => new THREE.SphereGeometry(1, 40, 20, 0, 2 * PI, 0, PI / 2))} rotation={[PI, 0, 0]} position={[0, 0.865, 0.02]} scale={[0.2, 0.08, 0.14]} material={lisaB("#CBD5E2", "cuba", 0.2, 1)} />
      <mesh geometry={cil(0.014, 0.014, 0.16, 12)} position={[0, 0.94, -0.16]} material={lisaB(CB.metal, "torn", 0.12, 1)} />
      <mesh geometry={cil(0.011, 0.011, 0.11, 12)} rotation={[PI / 2, 0, 0]} position={[0, 1.01, -0.11]} material={lisaB(CB.metal, "torn", 0.12, 1)} />
    </group> : null}
    {copo ? <Copo p={copo} s={copoS} pingo={pingos.find((q) => q.p === CASA.copo)?.k ?? 0} /> : null}
    {/* espelho com armarinho: a porta (espelho) gira na dobradiça da esquerda */}
    <group position={A}>
      <mesh geometry={caixa(0.52, 0.62, 0.12, 0.08)} position={[0, 0, 0]} material={lisaB("#AEB9CB", "arm", 0.35, 0.6)} castShadow />
      <mesh geometry={caixa(0.46, 0.012, 0.09, 0.2)} position={[0, -0.02, 0.01]} material={lisaB("#E9EEF4", "armPrat", 0.3, 0.6)} />
      {escovaNoArmario > 0.003 ? <group position={[0.08, -0.01, 0.0]} scale={escovaNoArmario}><Copo p={[0, 0, 0]} s={0.95} /></group> : null}
      <group position={[-0.26, 0, 0.065]} rotation={[0, -1.75 * c01(armario), 0]}>
        <mesh geometry={caixa(0.52, 0.62, 0.02, 0.1)} position={[0.26, 0, 0]} material={lisaB("#C6CFDC", "armP", 0.3, 0.8)} castShadow />
        <mesh geometry={G("bEspArm", () => new THREE.PlaneGeometry(0.46, 0.56))} position={[0.26, 0, 0.0115]} material={mat("bEspM", () => new THREE.MeshPhysicalMaterial({ color: "#9FB6CC", roughness: 0.06, metalness: 0.6, clearcoat: 1, emissive: new THREE.Color("#7F98B4"), emissiveIntensity: 0.15 }))} />
        {mentaArm > 0.003 ? <mesh geometry={G("bArmMenta", () => new THREE.TorusGeometry(1, 0.012, 8, 4))} rotation={[0, 0, PI / 4]} position={[0.26, 0, 0.014]} scale={[0.41, 0.41 * (0.62 / 0.52) * 1.0, 1]} material={luzB("armM", CB.menta, 0.9 * mentaArm, Math.min(1, 1.4 * mentaArm))} /> : null}
      </group>
    </group>
    {/* a janela: moldura, céu e a folha que abre para fora (gira na dobradiça da esquerda) */}
    <group position={J}>
      <mesh geometry={G("bCeu", () => new THREE.PlaneGeometry(0.5, 0.62))} position={[0, 0, -0.005]} material={mat("bCeuM", () => new THREE.MeshBasicMaterial({ map: texCeu(), toneMapped: false, color: "#C9DDF0" }))} />
      {[[0, 0.33, 0.6, 0.05], [0, -0.33, 0.6, 0.05], [-0.28, 0, 0.05, 0.7], [0.28, 0, 0.05, 0.7]].map(([x, y, w, h], i) => <mesh key={i} geometry={caixa(w, h, 0.06, 0.2)} position={[x, y, 0.02]} material={lisaB("#E9EEF4", "molJ", 0.35, 0.5)} castShadow />)}
      <group position={[-0.25, 0, 0.03]} rotation={[0, 1.35 * c01(janela), 0]}>
        <mesh geometry={caixa(0.5, 0.62, 0.015, 0.1)} position={[0.25, 0, 0]} material={vidroB("#DDEBFF", 0.3, "folhaJ", 0.1)} />
        <mesh geometry={caixa(0.035, 0.62, 0.03, 0.2)} position={[0.25, 0, 0]} material={lisaB("#E9EEF4", "molJ", 0.35, 0.5)} />
        {mentaJan > 0.003 ? <mesh geometry={G("bJanMenta", () => new THREE.TorusGeometry(1, 0.012, 8, 4))} rotation={[0, 0, PI / 4]} position={[0.25, 0, 0.012]} scale={[0.4, 0.4 * 1.24, 1]} material={luzB("janM", CB.menta, 0.9 * mentaJan, Math.min(1, 1.4 * mentaJan))} /> : null}
      </group>
    </group>
    {pingos.filter((q) => q.p !== CASA.copo).map((q, i) => q.k > 0.003 ? <group key={i} position={q.p}><mesh geometry={G("bPingoC", () => new THREE.CircleGeometry(1, 32))} rotation={[-PI / 2, 0, 0]} position={[0, 0.003, 0]} scale={0.022 * (0.4 + 0.6 * q.k)} material={luzB(`pgC${i}`, CB.coral, 0.6 + 0.6 * q.k, Math.min(1, q.k * 1.2))} /><Halo3D p={[0, 0.012, 0]} r={0.06 * q.k} cor={CB.coral} a={0.55 * q.k} k={`hPgC${i}`} /></group> : null)}
    <pointLight position={[0.3, 2.6, 0.8]} intensity={2.0 * luz} distance={7} decay={1.2} color="#E4ECFF" />
  </group>);
};
/** o feixe de luz da janela: lâmina inclinada (aditiva, borda suave); `k` entra em rampa */
export const FEIXE = { de: [-1.0, 1.5, -0.95] as Vec3, ate: [0.25, 0.25, 0.4] as Vec3, larg: 0.55 } as const;
export const Feixe: React.FC<{ k: number; op?: number }> = ({ k, op = 0.2 }) => {
  if (k <= 0.003) return null;
  const d: Vec3 = [FEIXE.ate[0] - FEIXE.de[0], FEIXE.ate[1] - FEIXE.de[1], FEIXE.ate[2] - FEIXE.de[2]], L = Math.hypot(...d), q = quatDe([-d[0], -d[1], -d[2]]);
  const m: Vec3 = [FEIXE.de[0] + d[0] / 2, FEIXE.de[1] + d[1] / 2, FEIXE.de[2] + d[2] / 2];
  return (<group position={m} quaternion={q}>
    {[0, 1, 2].map((j) => <mesh key={j} geometry={G("bFeixeP", () => new THREE.PlaneGeometry(1, 1))} rotation={[0, (j * PI) / 3, 0]} scale={[FEIXE.larg, L, 1]} material={aditivo(`feixe${j}`, texFeixe(), "#FFF3D6", op * k)} renderOrder={5} />)}
  </group>);
};
/** distância (m) de um ponto ao eixo do feixe (para acender as gotinhas dentro dele) */
export const noFeixe = (p: Vec3) => { const a = FEIXE.de, b = FEIXE.ate, ab: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ap: Vec3 = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], L2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2, u = c01((ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / L2), c: Vec3 = [a[0] + u * ab[0], a[1] + u * ab[1], a[2] + u * ab[2]]; return Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]); };

// ---------- banheiro compartilhado: bancada com pias e prateleira com 10 escovas em copos de vidro ----------
export const CORES_ESC = ["#6FA8FF", "#F29FB8", "#FFC94D", "#8FE07A", "#B99CFF", "#FF9E6B", "#6FD6E8", "#E8E8F0", "#F27A7A", "#9EC0D9"];
export const PRAT = { y: 1.12, z: -0.82, x0: -0.82, dx: 0.18 } as const;
export const COMPART_CONTAMINADAS = [0, 2, 3, 5, 7, 8];
export const BanheiroCompartilhado: React.FC<{ contorno: number[]; t: number }> = ({ contorno, t }) => {
  const az = mat("bAzM2", () => { const c = pinta("bAzulejo2", 256, 256, (g) => { g.fillStyle = "#9AA9BE"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#CDD7E4" : "#C3CFDE"; g.fillRect(i * 64 + 2, j * 32 + 2, 60, 28); } }, { rep: true }).clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(12, 8); c.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ map: c, roughness: 0.4, clearcoat: 0.4 }); });
  const L = loucaM();
  return (<group>
    <mesh geometry={G("bParComp", () => new THREE.PlaneGeometry(8, 3.4))} position={[0, 1.7, -1.0]} material={az} receiveShadow />
    <mesh geometry={G("bPisoComp", () => new THREE.PlaneGeometry(8, 5))} rotation={[-PI / 2, 0, 0]} position={[0, 0, 1.2]} material={lisaB("#7A879C", "pisoComp", 0.5, 0.3)} receiveShadow />
    {/* bancada com 4 cubas */}
    <mesh geometry={caixa(3.6, 0.06, 0.5, 0.2)} position={[0, 0.84, -0.72]} material={lisaB("#E3E8EF", "banc", 0.25, 0.8)} castShadow receiveShadow />
    <mesh geometry={caixa(3.6, 0.78, 0.04, 0.2)} position={[0, 0.42, -0.5]} material={lisaB("#8F9DB4", "bancF", 0.4, 0.4)} />
    {[-1.35, -0.45, 0.45, 1.35].map((x, i) => <group key={i} position={[x, 0, -0.72]}>
      <mesh geometry={G("bCuba2", () => new THREE.SphereGeometry(1, 32, 16, 0, 2 * PI, 0, PI / 2))} rotation={[PI, 0, 0]} position={[0, 0.875, 0.02]} scale={[0.2, 0.08, 0.15]} material={lisaB("#C7D2E0", "cuba2", 0.2, 1)} />
      <mesh geometry={cil(0.012, 0.012, 0.14, 10)} position={[0, 0.94, -0.17]} material={lisaB(CB.metal, "torn", 0.12, 1)} />
      <mesh geometry={caixa(0.5, 0.6, 0.02, 0.05)} position={[0, 1.72, -0.27]} material={mat("bEspComp", () => new THREE.MeshPhysicalMaterial({ color: "#8FA6BE", roughness: 0.08, metalness: 0.5, clearcoat: 1, emissive: new THREE.Color("#6F87A4"), emissiveIntensity: 0.12 }))} />
      <mesh geometry={cil(0.06, 0.08, 0.8, 20)} position={[0, 0.4, -0.6]} material={L} />
    </group>)}
    {/* prateleira de vidro com as dez escovas */}
    <mesh geometry={caixa(2.0, 0.025, 0.16, 0.3)} position={[PRAT.x0 + 4.5 * PRAT.dx, PRAT.y, PRAT.z]} material={vidroB("#DDEBFF", 0.5, "prat", 0.12)} />
    {CORES_ESC.map((c, i) => { const x = PRAT.x0 + i * PRAT.dx, k = contorno[i] ?? 0, bal = 0.04 * Math.sin((2 * PI * t) / 1.1 + i);
      return (<group key={i} position={[x, PRAT.y + 0.013, PRAT.z]}>
        <mesh geometry={cil(0.035, 0.03, 0.11, 24, true)} position={[0, 0.055, 0]} material={vidroB("#DDEBFF", 0.42, "copoC", 0.12)} />
        <mesh geometry={cil(0.03, 0.03, 0.006, 24)} position={[0, 0.003, 0]} material={vidroB("#DDEBFF", 0.6, "copoF", 0.12)} />
        <Escova p={[0.004, 0.21, 0.004]} dir={[0.12 * (i % 2 ? 1 : -1) + bal * k, -1, 0.04]} L={0.18} s={1} cor={c} contorno={k} k={`c${i}`} />
      </group>);
    })}
    <pointLight position={[0, 2.5, 0.8]} intensity={2.2} distance={7} decay={1.2} color="#E4ECFF" />
  </group>);
};

// ---------- cerdas em macro (unidade = mm: cerda = coluna de 0,2 mm de raio) e bactérias em bastonete ----------
export const CERDAS = { n: 13, passo: 0.5, h: 6 } as const;
export const posCerda = (i: number, j: number): Vec3 => [(i - (CERDAS.n - 1) / 2) * CERDAS.passo + 0.08 * (hash(i * 31 + j, 71) - 0.5), CERDAS.h * (0.94 + 0.06 * hash(i * 31 + j, 72)), -j * CERDAS.passo + 0.08 * (hash(i * 31 + j, 73) - 0.5)];
export const Cerdas: React.FC<{ acesa?: number }> = ({ acesa = 0 }) => {
  const g = cil(0.17, 0.2, 1, 18), topo = bola(16), m = lisaB("#EEF2F8", "cerda", 0.3, 0.9), mt = lisaB("#F7F9FC", "cerdaT", 0.25, 1);
  const ids: [number, number][] = []; for (let i = 0; i < CERDAS.n; i++) for (let j = 0; j < 12; j++) ids.push([i, j]);
  return (<group>
    {ids.map(([i, j]) => { const p = posCerda(i, j); return <group key={`${i}_${j}`}><mesh geometry={g} position={[p[0], p[1] / 2, p[2]]} scale={[1, p[1], 1]} material={m} /><mesh geometry={topo} position={[p[0], p[1], p[2]]} scale={[0.17, 0.12, 0.17]} material={mt} /></group>; })}
    <mesh geometry={caixa(CERDAS.n * CERDAS.passo + 1.5, 1.2, 12 * CERDAS.passo + 1.5, 0.15)} position={[0, -0.6, -2.75]} material={vidroB("#6FA8FF", 0.85, "cabecaEsc", 0.25 + 0.3 * acesa)} />
  </group>);
};
/** bactérias = bastonetes lisos marrom-dourado com contorno coral (sem rosto), grudados nas pontas das cerdas */
export const BACT = Array.from({ length: 26 }, (_, i) => { const ci = Math.floor(hash(i, 81) * CERDAS.n), cj = Math.floor(hash(i, 82) * 7); const p = posCerda(ci, cj); const a = 2 * PI * hash(i, 83); return { p: [p[0] + 0.2 * Math.cos(a), p[1] - 0.15 - 0.6 * hash(i, 84), p[2] + 0.2 * Math.sin(a)] as Vec3, rot: [0.6 * (hash(i, 85) - 0.5), a, PI / 2 + 0.5 * (hash(i, 86) - 0.5)] as Vec3, s: 0.85 + 0.3 * hash(i, 87), atraso: 0.4 * hash(i, 88) }; });
export const Bacteria: React.FC<{ p: Vec3; rot: Vec3; s: number; mexe: number; k: string; contorno?: number }> = ({ p, rot, s, mexe, k, contorno = 1 }) => (s <= 0.002 ? null : <group position={p} rotation={[rot[0] + 0.12 * mexe, rot[1], rot[2] + 0.1 * mexe]} scale={s}>
  <mesh geometry={G("bBact", () => new THREE.CapsuleGeometry(0.09, 0.3, 8, 18))} scale={[1, 1 + 0.04 * mexe, 1]} material={mat("bBactM", () => new THREE.MeshPhysicalMaterial({ color: CB.bact, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color(CB.bact), emissiveIntensity: 0.12 }))} />
  {contorno > 0.01 ? <mesh geometry={G("bBactC", () => new THREE.CapsuleGeometry(0.108, 0.32, 8, 18))} material={mat(`bBactCM`, () => new THREE.MeshBasicMaterial({ color: CB.coral, side: THREE.BackSide }))} /> : null}
</group>);
/** lupa de vidro: aro, lente transmissiva e cabo */
export const Lupa: React.FC<{ p: Vec3; r: number; rot?: Vec3 }> = ({ p, r, rot = [0, 0, 0] }) => (<group position={p} rotation={rot}>
  <mesh geometry={G("bLupaAro", () => new THREE.TorusGeometry(1, 0.07, 12, 64))} scale={r} material={lisaB("#C9D4E4", "lupaAro", 0.15, 1)} />
  <mesh geometry={G("bLupaL", () => new THREE.SphereGeometry(1, 40, 20))} scale={[r * 0.96, r * 0.96, r * 0.16]} material={vidroTB("#F2F8FF", "lupa", { thickness: r * 0.3, ior: 1.5, transmission: 0.95 })} />
  <mesh geometry={cil(0.06, 0.07, 1, 16)} position={[0, -r - 0.5 * r * 1.4, 0]} scale={[r, r * 1.4, r]} material={lisaB("#39447A", "lupaCabo", 0.35, 0.6)} />
</group>);

// ---------- setas ----------
/** seta curva de luz ao longo de pontos (cresce com k); coral (jatos) ou menta (ar) */
export const SetaCurva: React.FC<{ pts: Vec3[]; k: number; cor: string; r?: number; ch: string; op?: number }> = ({ pts, k, cor, r = 0.01, ch, op = 1 }) => {
  if (k <= 0.003) return null;
  const c = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), q = Math.max(2, Math.round(c01(k) * 30));
  const g = G(`bSeta${ch}_${q}_${r}`, () => { const sp = c.getSpacedPoints(60).slice(0, Math.max(2, Math.round((q / 30) * 60) + 1)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), sp.length * 2, r, 10, false); });
  const u = c01((q / 30)), pf = c.getPointAt(Math.min(1, u)), tg = c.getTangentAt(Math.min(0.999, Math.max(0.001, u)));
  const m = luzB(`seta${ch}`, cor, 0.9, op);
  return (<group>
    <mesh geometry={g} material={m} renderOrder={7} />
    <mesh geometry={G("bSetaCone", () => new THREE.ConeGeometry(1, 1, 20))} position={[pf.x, pf.y, pf.z]} quaternion={quatDe([tg.x, tg.y, tg.z])} scale={[r * 2.8, r * 5, r * 2.8]} material={m} renderOrder={7} />
    <Halo3D p={[pf.x, pf.y, pf.z]} r={r * 7} cor={cor} a={0.4 * op} k={`hSeta${ch}`} />
  </group>);
};
/** linha pontilhada menta entre dois pontos (os pontos aparecem em sequência com k) */
export const Pontilhada: React.FC<{ de: Vec3; ate: Vec3; k: number; n?: number; r?: number }> = ({ de, ate, k, n = 22, r = 0.012 }) => (k <= 0.003 ? null : <group>
  {Array.from({ length: n }, (_, i) => { const u = i / (n - 1), s = c01((k * (n + 3) - i) / 3); if (s <= 0.003) return null; return <mesh key={i} geometry={bola(12)} position={[mix(de[0], ate[0], u), mix(de[1], ate[1], u), mix(de[2], ate[2], u)]} scale={r * s} material={luzB("pont", CB.menta, 0.9)} renderOrder={7} />; })}
</group>);
