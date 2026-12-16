// Aderços do kit "unha": POTES de vidro transmissivo (gota azul-céu no fundo, mini unha na tampa, micróbios que sobem),
// LUPA, SALA do sofá (sofá bege, abajur manteiga, tapete, luz de TV azul-céu fora de quadro), RELÓGIO de parede + prova +
// caneta, LAPTOP (cursor e linhas), CALENDÁRIO de folhas que viram uma a uma (rotação contínua), CORTADOR de unhas, frasco
// de ESMALTE (líquido ocre), BOLINHA de apertar menta, TRILHO circular de vidro com 4 estações e POEIRA num feixe de luz.
// Tudo é função do quadro: quem chama passa o estado (0–1) de cada coisa. Metros.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { G, Inst, bola, c01, hash, mat, mix, mixCor, pinta, std } from "../banho/base";
import type { Vec3 } from "../Planeta3D";
import { CU, Microbios, PER, matCasca, matVidroT, onda, type Micro } from "./base";
import { geoUnha, matUnha } from "./dedo";
import { geoDente } from "./boca";

const caixa = (w: number, h: number, d: number, rr = 0.2) => G(`cx${w}_${h}_${d}_${rr}`, () => new RoundedBoxGeometry(w, h, d, 4, Math.min(w, h, d) * rr));
const cil = (r0: number, r1: number, h: number, n = 32) => G(`cil${r0}_${r1}_${h}_${n}`, () => new THREE.CylinderGeometry(r0, r1, h, n));

// ---------- potes ----------
export const POTE = { r: 0.034, h: 0.085 } as const;
/** micróbio i (de `n`) dentro de um pote: sobe de baixo para cima com `enche` 0→1 */
export const microNoPote = (i: number, n: number, enche: number, t: number, sem = 0): Micro | null => {
  const hf = (i + 0.5) / n, s = c01((enche * 1.25 - hf * 1.0) / 0.22);
  if (s <= 0.001) return null;
  const a = hash(i, sem) * 6.283 + t * 0.35 * (hash(i, sem + 9) - 0.5), rr = POTE.r * 0.72 * Math.sqrt(hash(i, sem + 1)), y = 0.008 + hf * (POTE.h - 0.02) + 0.003 * onda(t, PER.p178, i);
  return { p: [rr * Math.cos(a), y, rr * Math.sin(a)], r: 0.0042 + 0.0018 * hash(i, sem + 2), tipo: hash(i, sem + 3) > 0.6 ? 1 : 0, dir: [Math.cos(a * 3), 0.6, Math.sin(a * 2)], s: s < 1 ? 1 - (1 - s) ** 3 : 1, fase: i };
};
export const Pote: React.FC<{ p: Vec3; enche?: number; brilho?: number; t: number; s?: number; sem?: number; nMicro?: number; chave?: string; vidro?: boolean }> = ({ p, enche = 0, brilho = 0, t, s = 1, sem = 0, nMicro = 26, chave = "a", vidro = true }) => {
  if (s <= 0.001) return null;
  return (<group position={p} scale={s}>
    <mesh geometry={cil(POTE.r, POTE.r * 0.96, POTE.h, 48)} material={vidro ? matVidroT("pote") : matCasca("#E9F4F8", 0.25, "pote")} position={[0, POTE.h / 2, 0]} castShadow receiveShadow />
    <mesh geometry={bola(20)} material={mat("gotaPote", () => new THREE.MeshPhysicalMaterial({ color: CU.ceu, roughness: 0.08, clearcoat: 1, emissive: new THREE.Color(CU.ceuE), emissiveIntensity: 0.15 }))} position={[0, 0.006, 0]} scale={[0.017, 0.0045, 0.017]} />
    <mesh geometry={cil(POTE.r * 1.06, POTE.r * 1.06, 0.012, 48)} material={std(CU.begeF, 0.45, 0.35)} position={[0, POTE.h + 0.006, 0]} castShadow receiveShadow />
    <mesh geometry={geoUnha({ livre: 0.25 })} material={matUnha("tampa")} position={[0, POTE.h + 0.0122, 0.006]} rotation={[-Math.PI / 2, 0, 0]} scale={0.85} castShadow />
    {enche > 0.001 ? <Microbios n={nMicro} m={(i) => microNoPote(i, nMicro, enche, t, sem)} t={t} cilios={6} brilho={0.25 + 0.55 * brilho} /> : null}
    {brilho > 0.001 ? <pointLight position={[0, POTE.h * 0.5, 0]} color={CU.germeL} intensity={0.02 * brilho} distance={0.25} decay={2} /> : null}
  </group>);
};
export const Lupa: React.FC<{ p: Vec3; rot?: Vec3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => s <= 0.001 ? null : (<group position={p} rotation={rot} scale={s}>
  <mesh geometry={cil(0.03, 0.03, 0.004, 48)} material={matVidroT("lupa")} rotation={[Math.PI / 2, 0, 0]} />
  <mesh geometry={G("lupaAro", () => new THREE.TorusGeometry(0.031, 0.0028, 12, 64))} material={std(CU.marrom, 0.4)} castShadow />
  <mesh geometry={cil(0.0035, 0.0035, 0.06, 16)} material={std(CU.marrom, 0.4)} position={[0.026, -0.048, 0]} rotation={[0, 0, 0.55]} castShadow />
</group>);
export const Bancada: React.FC<{ p?: Vec3; w?: number; d?: number; cor?: string }> = ({ p = [0, 0, 0], w = 2, d = 1, cor = "#4A3121" }) => (<group position={p}>
  <mesh geometry={caixa(w, 0.04, d, 0.05)} material={std(cor, 0.6)} position={[0, -0.02, 0]} receiveShadow castShadow />
  <mesh geometry={G("paredeB", () => new THREE.PlaneGeometry(1, 1))} material={std(CU.parede, 0.9)} position={[0, 0.6, -d / 2]} scale={[w * 1.6, 1.4, 1]} receiveShadow />
</group>);

// ---------- sala do sofá ----------
export const SOFA = { assento: 0.46, x: 0, z: 0 } as const;
const texMadeira = () => pinta("madeiraSala", 512, 512, (g, r) => { g.fillStyle = "#4E3220"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#563724" : "#472D1C"; g.fillRect(0, i * 32, 512, 30); g.fillStyle = "rgba(20,10,5,0.5)"; g.fillRect(0, i * 32 + 30, 512, 2); for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(255,220,170,0.035)"; g.fillRect(r() * 512, i * 32 + r() * 28, 40 + r() * 160, 2); } } }, { rep: true });
const texParede = () => pinta("paredeSala", 256, 256, (g, r) => { g.fillStyle = "#3D2A1D"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,230,190" : "15,8,4"},0.03)`; g.fillRect(r() * 256, r() * 256, 3, 3); } }, { rep: true });
export const Sala: React.FC<{ tv?: number; abajur?: number }> = ({ tv = 0, abajur = 1 }) => {
  const piso = mat("pisoSala", () => { const t = texMadeira().clone(); t.repeat.set(4, 4); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }); });
  const par = mat("paredeSalaM", () => { const t = texParede().clone(); t.repeat.set(6, 3); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); });
  const tecido = std(CU.bege, 0.85), tecidoF = std("#CDB28A", 0.85);
  return (<group>
    <mesh geometry={G("pisoS", () => new THREE.PlaneGeometry(12, 12))} material={piso} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    <mesh geometry={G("paredeS", () => new THREE.PlaneGeometry(12, 4))} material={par} position={[0, 2, -1.1]} receiveShadow />
    <mesh geometry={G("paredeS2", () => new THREE.PlaneGeometry(8, 4))} material={par} position={[-2.6, 2, 2.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow />
    <mesh geometry={G("tapete", () => new THREE.CircleGeometry(1.3, 48))} material={std("#7A4B34", 0.95)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0.75]} scale={[1.2, 0.8, 1]} receiveShadow />
    {/* sofá */}
    <group position={[SOFA.x, 0, SOFA.z]}>
      <mesh geometry={caixa(2.0, 0.22, 0.85, 0.25)} material={tecidoF} position={[0, 0.17, 0]} castShadow receiveShadow />
      {[-0.48, 0.48].map((x) => <mesh key={x} geometry={caixa(0.94, 0.17, 0.78, 0.35)} material={tecido} position={[x, 0.36, 0.03]} castShadow receiveShadow />)}
      <mesh geometry={caixa(2.0, 0.62, 0.24, 0.3)} material={tecido} position={[0, 0.6, -0.33]} castShadow receiveShadow />
      {[-1.08, 1.08].map((x) => <mesh key={x} geometry={caixa(0.22, 0.52, 0.85, 0.35)} material={tecidoF} position={[x, 0.36, 0]} castShadow receiveShadow />)}
      <mesh geometry={caixa(0.42, 0.34, 0.14, 0.4)} material={std("#B98C64", 0.9)} position={[0.72, 0.6, -0.17]} rotation={[0.25, 0, -0.12]} castShadow />
    </group>
    {/* abajur de chão (luz manteiga de cima) */}
    <group position={[-1.55, 0, -0.55]}>
      <mesh geometry={cil(0.16, 0.16, 0.03)} material={std(CU.marrom, 0.5, 0.2)} position={[0, 0.015, 0]} castShadow />
      <mesh geometry={cil(0.014, 0.014, 1.45, 12)} material={std(CU.marrom, 0.5, 0.2)} position={[0, 0.74, 0]} castShadow />
      <mesh geometry={G("cupula", () => new THREE.CylinderGeometry(0.16, 0.26, 0.3, 40, 1, true))} material={mat("cupulaM", () => new THREE.MeshStandardMaterial({ color: CU.mant, emissive: new THREE.Color(CU.mant), emissiveIntensity: 0.9, side: THREE.DoubleSide, roughness: 0.8 }))} position={[0, 1.5, 0]} />
      <pointLight position={[0, 1.42, 0]} color="#FFD98A" intensity={2.2 * abajur} distance={6} decay={1.6} castShadow={false} />
    </group>
    {/* mesinha + caneca */}
    <group position={[1.5, 0, -0.35]}>
      <mesh geometry={caixa(0.5, 0.5, 0.45, 0.06)} material={std("#5E3D27", 0.6)} position={[0, 0.25, 0]} castShadow receiveShadow />
      <mesh geometry={cil(0.045, 0.04, 0.1)} material={std(CU.creme, 0.4)} position={[0.05, 0.55, 0.05]} castShadow />
    </group>
    {/* quadro na parede */}
    <mesh geometry={caixa(0.7, 0.5, 0.03, 0.1)} material={std("#2F2017", 0.6)} position={[0.35, 1.55, -1.08]} />
    <mesh geometry={G("quadroP", () => new THREE.PlaneGeometry(0.6, 0.4))} material={std("#8A6A4A", 0.9)} position={[0.35, 1.55, -1.06]} />
    {/* a TV está fora de quadro, na frente do sofá: só a luz azul-céu piscando */}
    <pointLight position={[0.2, 1.0, 2.6]} color={CU.ceu} intensity={0.9 * tv} distance={6} decay={1.4} />
  </group>);
};
/** a luz da TV: soma de senos lentos (nunca um flash; períodos que dividem 2670 quadros) entre 0,55 e 1 */
export const luzTV = (t: number) => 0.78 + 0.12 * onda(t, PER.p89, 0.4) + 0.08 * onda(t, 30 / 60, 1.1) + 0.04 * onda(t, 15 / 60, 2.0);

// ---------- relógio, prova, caneta, mesa ----------
export const Relogio: React.FC<{ p: Vec3; seg: number; min?: number; hora?: number; s?: number; gota?: number }> = ({ p, seg, min = 0.62, hora = 0.27, s = 1, gota = -1 }) => s <= 0.001 ? null : (<group position={p} scale={s}>
  <mesh geometry={cil(0.17, 0.17, 0.03, 64)} material={std(CU.bege, 0.6)} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow />
  <mesh geometry={G("aroRel", () => new THREE.TorusGeometry(0.175, 0.018, 16, 72))} material={std(CU.marrom, 0.45, 0.2)} position={[0, 0, 0.012]} castShadow />
  {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <mesh key={i} geometry={caixa(i % 3 ? 0.008 : 0.012, i % 3 ? 0.022 : 0.034, 0.004, 0.2)} material={std(CU.marrom, 0.5)} position={[0.142 * Math.sin(a), 0.142 * Math.cos(a), 0.017]} rotation={[0, 0, -a]} />; })}
  <mesh geometry={caixa(0.014, 0.085, 0.004, 0.3)} material={std(CU.marrom, 0.5)} position={[0.042 * Math.sin(hora * 6.283), 0.042 * Math.cos(hora * 6.283), 0.021]} rotation={[0, 0, -hora * 6.283]} castShadow />
  <mesh geometry={caixa(0.01, 0.12, 0.004, 0.3)} material={std(CU.marrom, 0.5)} position={[0.06 * Math.sin(min * 6.283), 0.06 * Math.cos(min * 6.283), 0.025]} rotation={[0, 0, -min * 6.283]} castShadow />
  <mesh geometry={caixa(0.0045, 0.15, 0.003, 0.3)} material={mat("ponteiroSeg", () => new THREE.MeshStandardMaterial({ color: CU.coral, emissive: new THREE.Color(CU.coral), emissiveIntensity: 0.25, roughness: 0.4 }))} position={[0.055 * Math.sin(seg * 6.283), 0.055 * Math.cos(seg * 6.283), 0.029]} rotation={[0, 0, -seg * 6.283]} castShadow />
  <mesh geometry={cil(0.009, 0.009, 0.012, 20)} material={std(CU.coral, 0.4)} position={[0, 0, 0.029]} rotation={[Math.PI / 2, 0, 0]} />
  <mesh geometry={G("vidroRel", () => new THREE.SphereGeometry(0.17, 48, 16, 0, Math.PI * 2, 0, 0.42))} material={matCasca("#E8F2F6", 0.12, "rel")} position={[0, 0, -0.105]} rotation={[Math.PI / 2, 0, 0]} />
  {gota >= 0 ? <mesh geometry={bola(18)} material={mat("gotaSuor", () => new THREE.MeshPhysicalMaterial({ color: CU.ceu, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.92, emissive: new THREE.Color(CU.ceuE), emissiveIntensity: 0.2 }))} position={[0.05, mix(0.2, -0.1, gota), 0.06 - 0.02 * c01(gota * 3)]} scale={[0.011 * c01(gota * 10), 0.016 * c01(gota * 10), 0.009 * c01(gota * 10)]} /> : null}
</group>);
const texProva = () => pinta("prova", 512, 700, (g) => { g.fillStyle = "#F2E8D2"; g.fillRect(0, 0, 512, 700); g.fillStyle = "#2A1C12"; g.fillRect(40, 40, 260, 26); for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(42,28,18,0.55)"; g.fillRect(40, 120 + i * 46, 430, 5); g.fillStyle = "rgba(42,28,18,0.35)"; g.beginPath(); g.arc(30, 122 + i * 46, 6, 0, 7); g.fill(); } });
export const Mesa: React.FC<{ p: Vec3; tremeCaneta?: number }> = ({ p, tremeCaneta = 0 }) => (<group position={p}>
  <mesh geometry={caixa(1.6, 0.05, 0.8, 0.05)} material={std("#5E3D27", 0.6)} position={[0, -0.025, 0]} castShadow receiveShadow />
  <mesh geometry={G("provaG", () => new THREE.PlaneGeometry(0.21, 0.29))} material={mat("provaM", () => new THREE.MeshStandardMaterial({ map: texProva(), roughness: 0.9 }))} position={[0, 0.002, 0.05]} rotation={[-Math.PI / 2, 0, 0.08]} receiveShadow />
  <group position={[0.02 + tremeCaneta, 0.008, 0.06]} rotation={[0, 0.6, Math.PI / 2]}>
    <mesh geometry={cil(0.0055, 0.0055, 0.14, 14)} material={std(CU.marrom, 0.4)} castShadow />
    <mesh geometry={cil(0.0055, 0.0005, 0.02, 14)} material={std(CU.bege, 0.3, 0.4)} position={[0, -0.08, 0]} castShadow />
  </group>
</group>);

// ---------- laptop ----------
export const Laptop: React.FC<{ p: Vec3; rot?: Vec3; linhas?: number; cursor?: number; luz?: number }> = ({ p, rot = [0, 0, 0], linhas = 0, cursor = 1, luz = 0 }) => {
  const tela = mat("telaLap", () => new THREE.MeshStandardMaterial({ color: "#1B1D24", emissive: new THREE.Color("#2B2E3A"), emissiveIntensity: 1, roughness: 0.3 }));
  tela.emissiveIntensity = 0.6 + 0.6 * luz;
  return (<group position={p} rotation={rot}>
    <mesh geometry={caixa(0.34, 0.016, 0.24, 0.3)} material={std(CU.bege, 0.5, 0.2)} position={[0, 0.008, 0]} castShadow receiveShadow />
    <group position={[0, 0.016, -0.115]} rotation={[-0.22, 0, 0]}>
      <mesh geometry={caixa(0.34, 0.23, 0.01, 0.3)} material={std(CU.bege, 0.5, 0.2)} position={[0, 0.115, 0]} castShadow />
      <mesh geometry={G("telaG", () => new THREE.PlaneGeometry(0.3, 0.19))} material={tela} position={[0, 0.118, 0.0056]} />
      {[0, 1, 2, 3].map((i) => { const k = c01(linhas - i); return k > 0.001 ? <mesh key={i} geometry={caixa(0.2, 0.009, 0.002, 0.3)} material={mat(`linhaLap${i % 2}`, () => new THREE.MeshBasicMaterial({ color: i % 2 ? "#E8E2D0" : CU.mant }))} position={[-0.115 + 0.1 * k * [1, 0.8, 0.9, 0.6][i], 0.18 - i * 0.026, 0.007]} scale={[k * [1, 0.8, 0.9, 0.6][i], 1, 1]} /> : null; })}
      <mesh geometry={caixa(0.006, 0.014, 0.002, 0.2)} material={mat("cursorLap", () => new THREE.MeshBasicMaterial({ color: CU.mant, transparent: true }))} position={[-0.115 + 0.2 * [0, 1, 0.8, 0.9, 0.6][Math.min(4, Math.floor(linhas + 0.0001))] + 0.008, 0.18 - Math.min(3, Math.floor(linhas)) * 0.026, 0.0075]} onUpdate={(m) => { (m.material as THREE.MeshBasicMaterial).opacity = cursor; }} ref={(m) => { if (m) (m.material as THREE.MeshBasicMaterial).opacity = cursor; }} />
    </group>
    <pointLight position={[0, 0.16, 0.12]} color="#FFE2A0" intensity={0.25 + 0.8 * luz} distance={1.2} decay={2} />
  </group>);
};

// ---------- calendário: 7 folhas que viram uma a uma (9 quadros cada, rotação contínua em volta da dobra de cima) ----------
const texFolha = (n: number) => pinta(`folhaCal${n}`, 256, 320, (g) => { g.fillStyle = "#F3EAD6"; g.fillRect(0, 0, 256, 320); g.fillStyle = CU.marrom; g.fillRect(0, 0, 256, 46); g.font = "bold 150px Oswald, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#3A2A1E"; g.fillText(String(n), 128, 190); g.fillStyle = "rgba(42,28,18,0.35)"; g.fillRect(40, 285, 176, 6); });
export const Calendario: React.FC<{ p: Vec3; vira: number[]; s?: number }> = ({ p, vira, s = 1 }) => {
  if (s <= 0.001) return null;
  const W = 0.3, H = 0.375;
  return (<group position={p} scale={s}>
    <mesh geometry={caixa(W + 0.03, H + 0.05, 0.012, 0.1)} material={std("#6B4A30", 0.6)} position={[0, -H / 2 + 0.01, -0.008]} castShadow receiveShadow />
    <mesh geometry={G("folhaBase", () => new THREE.PlaneGeometry(W, H))} material={mat("folhaBase8", () => new THREE.MeshStandardMaterial({ map: texFolha(8), roughness: 0.9 }))} position={[0, -H / 2, 0]} receiveShadow />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => { const k = c01(vira[i] ?? 0), ang = -Math.PI * 0.97 * k, folga = 0.0012 * (7 - i) + 0.0012;
      return (<group key={i} position={[0, 0, folga + (k > 0.5 ? 0.0012 * i : 0)]} rotation={[ang, 0, 0]}>
        <mesh geometry={G("folhaG", () => { const g = new THREE.PlaneGeometry(W, H, 1, 6); g.translate(0, -H / 2, 0); return g; })} material={mat(`folhaCal${i}`, () => new THREE.MeshStandardMaterial({ map: texFolha(i + 1), roughness: 0.9, side: THREE.DoubleSide }))} castShadow receiveShadow />
      </group>); })}
    <mesh geometry={cil(0.006, 0.006, W + 0.02, 12)} material={std(CU.marrom, 0.4, 0.3)} rotation={[0, 0, Math.PI / 2]} position={[0, 0.004, 0.004]} />
  </group>);
};
/** quanto a folha i virou no tempo t (a 1ª começa em t0; cada uma leva 9 quadros e começa quando a anterior termina) */
export const viraFolhas = (t: number, t0: number, q = 9) => Array.from({ length: 7 }, (_, i) => { const a = t0 + (i * q) / 60, k = c01((t - a) / (q / 60)); return k * k * (3 - 2 * k); });

// ---------- cortador, esmalte, bolinha ----------
export const Cortador: React.FC<{ p: Vec3; rot?: Vec3; abre: number; s?: number; material?: THREE.Material }> = ({ p, rot = [0, 0, 0], abre, s = 1, material }) => {
  if (s <= 0.001) return null;
  const metal = material ?? mat("cortadorM", () => new THREE.MeshStandardMaterial({ color: "#D8C2A0", roughness: 0.28, metalness: 0.75 }));
  return (<group position={p} rotation={rot} scale={s}>
    <mesh geometry={caixa(0.058, 0.0035, 0.013, 0.4)} material={metal} position={[0.029, -0.0045, 0]} castShadow receiveShadow />
    <group position={[0.058, -0.0045, 0]} rotation={[0, 0, 0.16 + 0.22 * abre]}><mesh geometry={caixa(0.058, 0.0035, 0.013, 0.4)} material={metal} position={[-0.029, 0, 0]} castShadow /></group>
    <group position={[0.052, 0.006, 0]} rotation={[0, 0, -0.05 - 0.75 * abre]}><mesh geometry={caixa(0.07, 0.003, 0.011, 0.4)} material={metal} position={[-0.035, 0.003, 0]} castShadow /><mesh geometry={cil(0.003, 0.003, 0.014, 16)} material={metal} rotation={[Math.PI / 2, 0, 0]} /></group>
    <mesh geometry={caixa(0.004, 0.0036 + 0.009 * abre, 0.013, 0.2)} material={metal} position={[0.0015, -0.0045 + (0.0036 + 0.009 * abre) / 2, 0]} castShadow />
  </group>);
};
export const Esmalte: React.FC<{ p: Vec3; tampa: number; pincel?: Vec3 | null; pincelRot?: Vec3; s?: number }> = ({ p, tampa, pincel = null, pincelRot = [0, 0, 0], s = 1 }) => {
  if (s <= 0.001) return null;
  const liq = mat("esmLiq", () => new THREE.MeshPhysicalMaterial({ color: CU.ocre, roughness: 0.15, clearcoat: 1, emissive: new THREE.Color("#7A5410"), emissiveIntensity: 0.15 }));
  const tampaM = std(CU.bege, 0.35, 0.3);
  const Pinc = () => (<group><mesh geometry={cil(0.009, 0.009, 0.05, 24)} material={tampaM} position={[0, 0.025, 0]} castShadow /><mesh geometry={cil(0.0016, 0.0016, 0.045, 10)} material={std(CU.marrom, 0.4)} position={[0, -0.022, 0]} /><mesh geometry={cil(0.0032, 0.0008, 0.012, 12)} material={liq} position={[0, -0.05, 0]} /></group>);
  return (<group position={p} scale={s}>
    <mesh geometry={caixa(0.042, 0.05, 0.042, 0.35)} material={matVidroT("frasco")} position={[0, 0.025, 0]} castShadow receiveShadow />
    <mesh geometry={caixa(0.034, 0.034, 0.034, 0.35)} material={liq} position={[0, 0.019, 0]} />
    <mesh geometry={cil(0.008, 0.009, 0.008, 20)} material={matVidroT("frasco")} position={[0, 0.053, 0]} />
    {pincel ? <group position={pincel} rotation={pincelRot}><Pinc /></group> : <group position={[0, 0.06 + 0.05 * tampa, 0]} rotation={[0, 0, -0.5 * tampa]}><Pinc /></group>}
  </group>);
};
export const Bolinha: React.FC<{ p: Vec3; aperta?: number; brilho?: number; s?: number }> = ({ p, aperta = 0, brilho = -1, s = 1 }) => {
  if (s <= 0.001) return null;
  const a = aperta, R = 0.035;
  const m = mat("bolinhaM", () => new THREE.MeshPhysicalMaterial({ color: CU.menta, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3, sheen: 0.8, sheenColor: new THREE.Color("#DFFFF0") }));
  return (<group position={p} scale={s}>
    <group position={[0, R * (1 - 0.35 * a), 0]} scale={[R * (1 + 0.2 * a), R * (1 - 0.35 * a), R * (1 + 0.2 * a)]}>
      <mesh geometry={bola(40)} material={m} castShadow receiveShadow />
      {brilho >= 0 && brilho <= 1 ? <mesh geometry={bola(16)} material={mat("bolinhaBri", () => new THREE.MeshBasicMaterial({ color: "#E9FFF6", transparent: true, opacity: 0.9 }))} position={[mix(-0.75, 0.75, brilho), 0.42 + 0.1 * Math.sin(brilho * 3.14), 0.55 * Math.cos((brilho - 0.5) * 1.6)]} scale={[0.14 * Math.sin(brilho * 3.14) + 0.02, 0.05, 0.05]} /> : null}
    </group>
  </group>);
};

// ---------- trilho circular de vidro (S13) ----------
export const TRILHO = { R: 0.6 } as const;
export const Trilho: React.FC<{ acende: number[]; t: number; unhaU: number; lasca?: number; nova?: number; mordida?: number; su?: number }> = ({ acende, t, unhaU, lasca = 0, nova = 1, mordida = 0, su = 1 }) => {
  const est = [0, 1, 2, 3].map((i) => (i / 4) * Math.PI * 2 + Math.PI / 2);
  const ped = (i: number) => mat(`pedestal${i}`, () => new THREE.MeshStandardMaterial({ color: CU.bege, roughness: 0.5, emissive: new THREE.Color(CU.mant), emissiveIntensity: 0 }));
  const ang = unhaU * Math.PI * 2 + Math.PI / 2;
  return (<group>
    <mesh geometry={G("trilhoT", () => new THREE.TorusGeometry(TRILHO.R, 0.022, 20, 160))} material={matCasca("#E2F0F6", 0.5, "tri")} rotation={[Math.PI / 2, 0, 0]} />
    {est.map((a, i) => { const k = c01(acende[i] ?? 0), m = ped(i); m.emissiveIntensity = 0.75 * k; const x = TRILHO.R * Math.cos(a), z = TRILHO.R * Math.sin(a);
      return (<group key={i} position={[x, -0.05, z]}>
        <mesh geometry={cil(0.075, 0.085, 0.03, 40)} material={m} castShadow receiveShadow />
        <group position={[0, 0.07, 0]} scale={0.6 + 0.4 * k} rotation={[0, -a + Math.PI / 2, 0]}>
          {i === 0 ? (<group><mesh geometry={bola(24)} material={std(CU.marrom, 0.5)} position={[0, 0.03 + 0.02 * onda(t, PER.p89, 0), 0]} scale={0.032} castShadow /><mesh geometry={cil(0.008, 0.008, 0.09, 10)} material={std(CU.marrom, 0.5)} position={[0.03, -0.02, 0]} rotation={[0, 0, 0.6]} castShadow /></group>) : null}
          {i === 1 ? (<group scale={3.2} position={[0, 0.0, 0]}><group position={[0, 0.0005 + 0.004 * (1 - mordida), 0]}><mesh geometry={geoDente()} material={std(CU.perola, 0.3)} scale={[0.0086, 0.0108, 0.0073]} castShadow /></group><group position={[0, -0.0005 - 0.004 * (1 - mordida), 0.0015]} rotation={[0, 0, Math.PI]}><mesh geometry={geoDente()} material={std(CU.perola, 0.3)} scale={[0.0062, 0.0092, 0.0055]} castShadow /></group></group>) : null}
          {i === 2 ? <mesh geometry={geoUnha({ livre: 0.35, v: 0.8 * lasca + 0.2, roida: 0.6 })} material={matUnha("est")} rotation={[-1.2, 0, 0]} scale={2.6} castShadow /> : null}
          {i === 3 ? <mesh geometry={geoUnha({ livre: 0.05 + 0.4 * nova })} material={matUnha("est")} rotation={[-1.2, 0, 0]} scale={2.6} castShadow /> : null}
        </group>
      </group>); })}
    <group position={[TRILHO.R * Math.cos(ang), 0.03, TRILHO.R * Math.sin(ang)]} rotation={[0, -ang, 0]}>
      {su > 0.001 ? <mesh geometry={geoUnha({ livre: 0.35 })} material={matUnha("trilho")} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} scale={2.4 * su} castShadow /> : null}
    </group>
  </group>);
};

// ---------- poeira no feixe de luz (S12) ----------
export const Poeira: React.FC<{ t: number; c: Vec3; tam: Vec3; n?: number; o?: number }> = ({ t, c, tam, n = 90, o = 1 }) => (<>
  <Inst g={bola(6)} m={mat("poeira", () => new THREE.MeshBasicMaterial({ color: "#FFE9B0", transparent: true, opacity: 0.75 }))} n={n} f={(i, ob) => { const x = c[0] + (hash(i, 31) - 0.5) * tam[0] + 0.02 * onda(t, PER.p445, i), y = c[1] + (((hash(i, 32) + t * 0.012 * (0.5 + hash(i, 35))) % 1) - 0.5) * tam[1], z = c[2] + (hash(i, 33) - 0.5) * tam[2] + 0.015 * onda(t, PER.p267, i * 2); ob.position.set(x, y, z); const s = (0.0012 + 0.0016 * hash(i, 34)) * o; ob.scale.set(s, s, s); }} />
</>);
export const Feixe: React.FC<{ p: Vec3; rot: Vec3; comp: number; r0: number; r1: number; a?: number }> = ({ p, rot, comp, r0, r1, a = 0.06 }) => (
  <mesh geometry={G(`feixe${comp}${r0}${r1}`, () => { const g = new THREE.CylinderGeometry(r0, r1, comp, 40, 1, true); g.translate(0, -comp / 2, 0); return g; })} material={mat(`feixeM${a}`, () => new THREE.MeshBasicMaterial({ color: "#FFE3A0", transparent: true, opacity: a, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }))} position={p} rotation={rot} />
);
export { mixCor };
