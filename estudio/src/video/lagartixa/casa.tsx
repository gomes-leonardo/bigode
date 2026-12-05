// A sala bege do Short "lagartixa", à noite, com a lâmpada de teto acesa (halo âmbar) e os insetos em volta dela.
// Unidade = cm. Sala: x −220..220, y 0..260 (teto), z 0..380; a parede da lagartixa é a do fundo (z = 0).
// `Palco` monta a cena: em "parede" a sala é girada para que a PAREDE vire o chão do palco (y = 0, câmera colada nela,
// na altura do olho da lagartixa); em "sala" a gravidade é a de verdade (planos abertos, teto e piso).
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaM, Cx, G, Inst, Pc, Seg, bola, casca, cor, liso, mat, pinta, type Pov } from "../mosca/base";
import { materialMadeira, materialMadeiraS, texturaParede, texturaPiso } from "../cachorro/quarto";
import { hash } from "../papel/base";
import { CORAL } from "./bicho";

export const SALA = { x0: -220, x1: 220, teto: 260, z1: 380 };
export const LAMP: Vec3 = [10, 221, 150];
/** onde a lagartixa mora na parede do fundo */
export const W0: Vec3 = [-40, 150, 0];
export const ARM = { x0: 96, x1: 196, z0: 5, z1: 62, alt: 206 };
export const AMBAR = "#FFC46B", NOITE = "#22335C";
const tx = (base: THREE.CanvasTexture, rx: number, ry: number, k: string, c = "#FFFFFF") => mat(`lgtx${k}_${rx}_${ry}`, () => { const a = base.clone(); a.repeat.set(rx, ry); a.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: a, roughness: 0.95, color: c }); });
const plano = (w: number, h: number) => G(`lg-pl${w}_${h}`, () => new THREE.PlaneGeometry(w, h));
const texJanela = () => pinta("lg-janela", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#16223F"); gr.addColorStop(1, "#33487A"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,246,220,${0.4 + r() * 0.5})`; g.beginPath(); g.arc(r() * 256, r() * 170, 0.8 + r() * 1.3, 0, 7); g.fill(); }
  const mg = g.createRadialGradient(182, 62, 0, 182, 62, 46); mg.addColorStop(0, "rgba(246,236,206,0.55)"); mg.addColorStop(1, "rgba(246,236,206,0)"); g.fillStyle = mg; g.fillRect(120, 0, 136, 130);
  g.fillStyle = "#F5ECD2"; g.beginPath(); g.arc(182, 62, 17, 0, 7); g.fill();
  g.fillStyle = "#101A30"; for (let i = 0; i < 7; i++) { const x = i * 40 - 8, h = 30 + r() * 46; g.fillRect(x, 256 - h, 34, h); }
});
const texTv = () => pinta("lg-tv", 256, 128, (g) => { g.fillStyle = "#241D19"; g.fillRect(0, 0, 256, 128); const rg = g.createRadialGradient(70, 30, 0, 70, 30, 80); rg.addColorStop(0, "rgba(255,214,150,0.4)"); rg.addColorStop(1, "rgba(255,214,150,0)"); g.fillStyle = rg; g.fillRect(0, 0, 256, 128); });

// ---------- insetos ----------
const ESCURO = "#4A3A2E", ASA = "#F3E8D0";
/** os insetos que orbitam a lâmpada: cada um é um ponto 3D com sombra (mariposas maiores, mosquitos miúdos) */
export const Insetos: React.FC<{ t: number; c?: Vec3; n?: number; k?: number; s?: number }> = ({ t, c = [LAMP[0], LAMP[1] - 3, LAMP[2]], n = 16, k = 1, s = 1 }) => {
  const pos = (i: number, o: THREE.Object3D) => { const R = 9 + 24 * hash(i, 11), w = (1.2 + 2.6 * hash(i, 12)) * (i % 2 ? 1 : -1), a = hash(i, 13) * 6.283 + t * w, inc = (hash(i, 14) - 0.5) * 1.6; o.position.set(c[0] + R * Math.cos(a), c[1] + R * Math.sin(a) * Math.sin(inc) + 3 * Math.sin(t * 5 + i), c[2] + R * Math.sin(a) * Math.cos(inc)); o.rotation.set(0, -a - (w > 0 ? Math.PI / 2 : -Math.PI / 2), 0); return i % 3 === 0 ? 1.7 : 0.8; };
  return k <= 0.01 ? null : (<group>
    <Inst g={bola(10)} m={cor(ESCURO, 0.8)} n={n} f={(i, o) => { const e = pos(i, o) * s * k; o.scale.set(0.85 * e, 0.38 * e, 0.38 * e); }} />
    {[-1, 1].map((l) => <Inst key={l} g={bola(8)} m={liso(ASA, 0.85)} n={n} sombra={false} f={(i, o) => { const e = pos(i, o) * s * k, bate = Math.sin(t * 46 + i * 1.7) * 0.9; o.rotateX(l * (0.5 + bate)); o.translateZ(l * 0.62 * e); o.scale.set(0.62 * e, 0.03 * e, 0.72 * e); }} />)}
  </group>);
};
/** mosquito de perto (corpo fino, asas claras, pernas compridas); ~2 cm */
export const Mosquito: React.FC<{ p: Vec3; s?: number; t: number; ry?: number }> = ({ p, s = 1, t, ry = 0 }) => { const m = cor(ESCURO, 0.7), k = casca(0.035); return (
  <group position={p} rotation={[0, ry, 0.12 * Math.sin(t * 5)]} scale={s}>
    <Pc g={bola(14)} m={m} k={k} s={[0.34, 0.3, 0.3]} p={[0.2, 0, 0]} /><Pc g={bola(14)} m={m} k={k} s={[0.22, 0.2, 0.2]} p={[0.68, 0.05, 0]} /><Seg a={[-0.1, 0, 0]} b={[-1.2, -0.2, 0]} r={0.16} r2={0.07} m={cor("#7A6248", 0.7)} k={k} />
    <Seg a={[0.82, 0.02, 0]} b={[1.45, -0.28, 0]} r={0.03} m={m} junta={false} />
    {[-1, 1].map((l) => <Pc key={l} g={bola(12)} m={liso(ASA, 0.7)} k={casca(0.02)} p={[-0.25, 0.38, l * 0.5]} r={[l * (0.6 + 0.5 * Math.sin(t * 60)), 0, 0]} s={[0.85, 0.02, 0.26]} sombra={false} />)}
    {[-1, 1].flatMap((l) => [0, 1, 2].map((j) => { const x = 0.35 - j * 0.3, a: Vec3 = [x, -0.1, l * 0.2], b: Vec3 = [x + 0.25 - j * 0.3, 0.45, l * 0.95], c2: Vec3 = [x + 0.35 - j * 0.5, -0.95, l * 1.5]; return <group key={`${l}${j}`}><Seg a={a} b={b} r={0.03} m={m} junta={false} /><Seg a={b} b={c2} r={0.025} m={m} junta={false} /></group>; }))}
  </group>); };
/** mariposa de perto (corpo felpudo, duas asas triangulares bege); ~3 cm */
export const Mariposa: React.FC<{ p: Vec3; s?: number; t: number; ry?: number }> = ({ p, s = 1, t, ry = 0 }) => {
  const asa = G("lg-asaM", () => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.6, 0.5, 1.7, 0.9, 2.1, 0.5); sh.bezierCurveTo(2.0, -0.4, 1.1, -1.25, 0.2, -1.1); sh.bezierCurveTo(0.05, -0.6, 0, -0.3, 0, 0); const g = new THREE.ShapeGeometry(sh, 10); g.rotateX(-Math.PI / 2); return g; });
  const mAsa = mat("lg-mAsaM", () => new THREE.MeshStandardMaterial({ map: pinta("lg-asaT", 128, 128, (g, r) => { g.fillStyle = "#E4D2B0"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(150,112,72,${0.1 + r() * 0.25})`; g.beginPath(); g.arc(r() * 128, r() * 128, 3 + r() * 9, 0, 7); g.fill(); } g.strokeStyle = "rgba(120,88,54,0.55)"; g.lineWidth = 5; g.strokeRect(6, 6, 116, 116); }), roughness: 0.9, side: THREE.DoubleSide }));
  const bate = 0.25 + 0.75 * Math.sin(t * 30);
  return (<group position={p} rotation={[0, ry, 0]} scale={s}>
    <Pc g={bola(16)} m={cor("#B79B76", 0.95)} k={casca(0.035)} s={[0.95, 0.36, 0.36]} /><Pc g={bola(12)} m={cor("#8E7556", 0.9)} k={casca(0.035)} p={[0.95, 0.06, 0]} s={0.28} />
    {[-1, 1].map((l) => <Seg key={l} a={[1.1, 0.2, l * 0.12]} b={[1.7, 0.75, l * 0.5]} r={0.025} m={cor(ESCURO)} junta={false} />)}
    {[-1, 1].map((l) => <group key={l} rotation={[l * -bate, 0, 0]} scale={[1, 1, l]}><mesh geometry={asa} material={mAsa} position={[-0.2, 0.2, 0.15]} rotation={[0, 0.25, 0]} castShadow /></group>)}
  </group>);
};
/** aranha pequena pendurada por um fio; ~2 cm */
export const Aranha: React.FC<{ p: Vec3; s?: number; t: number; fio?: number }> = ({ p, s = 1, t, fio = 30 }) => { const m = cor("#5E4A3A", 0.7), k = casca(0.035); return (
  <group position={p} scale={s}>
    <Seg a={[0, 0.3, 0]} b={[0, fio, 0]} r={0.018} m={liso("#FFF8E6", 0.8)} junta={false} sombra={false} />
    <Pc g={bola(16)} m={m} k={k} p={[0, -0.25, 0]} s={[0.52, 0.6, 0.52]} /><Pc g={bola(14)} m={cor("#7A614A", 0.7)} k={k} p={[0, 0.42, 0]} s={0.34} />
    {[-1, 1].flatMap((l) => [0, 1, 2, 3].map((j) => { const a = (j - 1.5) * 0.5 + 0.06 * Math.sin(t * 7 + j + l), y0 = 0.42, kx = l * Math.cos(a), kz = Math.sin(a); return <group key={`${l}${j}`}><Seg a={[kx * 0.25, y0, kz * 0.25]} b={[kx * 1.05, y0 + 0.6, kz * 1.05]} r={0.045} m={m} junta={false} /><Seg a={[kx * 1.05, y0 + 0.6, kz * 1.05]} b={[kx * 1.55, y0 - 0.75, kz * 1.55]} r={0.04} r2={0.02} m={m} /></group>; }))}
  </group>); };

// ---------- a sala ----------
export type SalaP = { /** lâmpada: 0 apagada … 1 acesa */ luz?: number; /** insetos em volta da lâmpada (0..1) */ insetos?: number; t?: number; teto?: boolean };
export const Lampada: React.FC<{ luz?: number }> = ({ luz = 1 }) => (
  <group position={LAMP}>
    <Seg a={[0, 39, 0]} b={[0, 15, 0]} r={0.35} m={cor("#5E5044", 0.8)} junta={false} sombra={false} />
    <mesh geometry={G("lg-cupula", () => new THREE.CylinderGeometry(6, 16, 14, 36, 1, true))} material={mat(`lg-cupulaM${luz > 0.5}`, () => new THREE.MeshStandardMaterial({ color: "#F6E9CC", roughness: 0.8, side: THREE.DoubleSide, emissive: new THREE.Color(AMBAR), emissiveIntensity: luz > 0.5 ? 0.45 : 0 }))} position={[0, 8, 0]} />
    <mesh geometry={G("lg-cupulaK", () => new THREE.CylinderGeometry(6, 16, 14, 36, 1, true))} material={casca(0.3)} position={[0, 8, 0]} />
    <Pc g={bola(20)} m={luz > 0.5 ? liso("#FFF3C8") : cor("#EFE6D2", 0.3)} k={casca(0.12)} s={4} sombra={false} />
    {luz > 0.02 ? [[9, 0.34], [17, 0.2], [30, 0.11], [52, 0.06]].map(([r, a], i) => <mesh key={i} geometry={bola(24)} material={mat(`lg-halo${i}`, () => new THREE.MeshBasicMaterial({ color: AMBAR, transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending }))} scale={r * (0.4 + 0.6 * luz)} renderOrder={5} />) : null}
    <pointLight color="#FFD49A" intensity={Math.PI * 1500 * luz} decay={2} distance={0} position={[0, -3, 0]} />
  </group>
);
export const Sala: React.FC<SalaP> = ({ luz = 1, insetos = 0, t = 0, teto = true }) => {
  const S = SALA, par = (rx: number, ry: number) => tx(texturaParede(), rx, ry, "par"), rod = cor("#F8F2E2", 0.6), mad = materialMadeira(), madS = materialMadeiraS(), tec = cor("#D9C9AC", 1), tecL = cor("#E9DCC2", 1);
  return (
    <group>
      <mesh geometry={plano(440, 260)} material={par(4.4, 2.6)} position={[0, 130, 0]} receiveShadow />
      <mesh geometry={plano(440, 380)} material={tx(texturaPiso(), 5.1, 4.7, "piso")} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 190]} receiveShadow />
      {teto ? <mesh geometry={plano(440, 380)} material={tx(texturaParede(), 4.4, 3.8, "teto", "#FFFBF0")} rotation={[Math.PI / 2, 0, 0]} position={[0, S.teto, 190]} receiveShadow /> : null}
      <mesh geometry={plano(380, 260)} material={par(3.8, 2.6)} rotation={[0, Math.PI / 2, 0]} position={[S.x0, 130, 190]} receiveShadow />
      <mesh geometry={plano(380, 260)} material={par(3.8, 2.6)} rotation={[0, -Math.PI / 2, 0]} position={[S.x1, 130, 190]} receiveShadow />
      <mesh geometry={plano(440, 260)} material={par(4.4, 2.6)} rotation={[0, Math.PI, 0]} position={[0, 130, S.z1]} receiveShadow />
      <Cx a={[S.x0, 0, 0]} b={[S.x1, 9, 1.6]} m={rod} k={0.18} sombra={false} /><Cx a={[S.x0, 0, 0]} b={[S.x0 + 1.6, 9, S.z1]} m={rod} k={0.18} sombra={false} /><Cx a={[S.x1 - 1.6, 0, 0]} b={[S.x1, 9, S.z1]} m={rod} k={0.18} sombra={false} /><Cx a={[S.x0, 0, S.z1 - 1.6]} b={[S.x1, 9, S.z1]} m={rod} k={0.18} sombra={false} />
      {/* janela azul-noite na parede da frente, com cortinas */}
      <mesh geometry={plano(150, 124)} material={mat("lg-mjan", () => new THREE.MeshBasicMaterial({ map: texJanela() }))} rotation={[0, Math.PI, 0]} position={[-30, 152, S.z1 - 0.6]} />
      {[[-108, -102, 88, 216], [42, 48, 88, 216], [-108, 48, 88, 94], [-108, 48, 210, 216], [-32, -28, 94, 210], [-102, 42, 150, 153]].map(([x0, x1, y0, y1], i) => <Cx key={i} a={[x0, y0, S.z1 - 4]} b={[x1, y1, S.z1 - 0.4]} m={rod} k={0.22} sombra={false} />)}
      {[-124, 64].map((x, i) => <mesh key={i} geometry={G("lg-cortina", () => { const g = new THREE.PlaneGeometry(34, 150, 30, 4), p = g.attributes.position as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) p.setZ(k, 2.6 * Math.sin(p.getX(k) * 1.15)); g.computeVertexNormals(); return g; })} material={mat("lg-mcortina", () => new THREE.MeshStandardMaterial({ color: "#F1E6CE", roughness: 1, side: THREE.DoubleSide }))} rotation={[0, Math.PI, 0]} position={[x - 0, 150, S.z1 - 8]} />)}
      <Seg a={[-150, 228, S.z1 - 8]} b={[90, 228, S.z1 - 8]} r={1.2} m={madS} k={casca(0.2)} junta={false} sombra={false} />
      {/* sofá embaixo da janela */}
      <Cx a={[-132, 10, 288]} b={[52, 40, 372]} m={tec} k={0.3} /><Cx a={[-132, 40, 352]} b={[52, 90, 374]} m={tec} k={0.3} /><Cx a={[-146, 10, 286]} b={[-130, 62, 374]} m={tec} k={0.3} /><Cx a={[50, 10, 286]} b={[66, 62, 374]} m={tec} k={0.3} />
      {[-128, -38].map((x) => <Cx key={x} a={[x, 40, 292]} b={[x + 86, 52, 352]} m={tecL} k={0.3} />)}{[-126, -36].map((x) => <Cx key={x} a={[x, 52, 336]} b={[x + 82, 88, 354]} m={tecL} k={0.3} />)}
      {[[-140, 292], [60, 292], [-140, 368], [60, 368]].map(([x, z], i) => <Seg key={i} a={[x, 0, z]} b={[x, 10, z]} r={2} m={madS} k={casca(0.2)} junta={false} />)}
      <mesh geometry={plano(210, 150)} material={cor("#DCCBA8", 1)} rotation={[-Math.PI / 2, 0, 0]} position={[-30, 0.3, 215]} receiveShadow />
      <Cx a={[-82, 30, 190]} b={[8, 34, 246]} m={mad} k={0.25} />{[[-77, 195], [3, 195], [-77, 241], [3, 241]].map(([x, z], i) => <Seg key={i} a={[x, 0, z]} b={[x, 30, z]} r={1.8} m={madS} k={casca(0.2)} junta={false} />)}
      {/* TV desligada na parede direita */}
      <Cx a={[172, 0, 160]} b={[216, 44, 300]} m={mad} k={0.3} /><Cx a={[203, 52, 170]} b={[208, 128, 290]} m={cor("#3B2F28", 0.5)} k={0.3} /><Cx a={[196, 44, 215]} b={[212, 52, 245]} m={cor("#3B2F28", 0.5)} k={0.2} />
      <mesh geometry={plano(112, 68)} material={mat("lg-mtv", () => new THREE.MeshStandardMaterial({ map: texTv(), roughness: 0.25 }))} rotation={[0, -Math.PI / 2, 0]} position={[202.8, 90, 230]} />
      {/* armário encostado na parede do fundo, com a fresta escura atrás */}
      <Cx a={[ARM.x0, 0, ARM.z0]} b={[ARM.x1, ARM.alt, ARM.z1]} m={mad} k={0.3} />
      <Cx a={[(ARM.x0 + ARM.x1) / 2 - 0.5, 6, ARM.z1]} b={[(ARM.x0 + ARM.x1) / 2 + 0.5, ARM.alt - 6, ARM.z1 + 0.4]} m={cor("#8E7350", 1)} k={0} sombra={false} />
      {[-1, 1].map((l) => <Pc key={l} g={bola(12)} m={cor("#D8B46A", 0.3)} k={casca(0.15)} p={[(ARM.x0 + ARM.x1) / 2 + l * 6, 104, ARM.z1 + 2]} s={1.8} />)}
      <Cx a={[-176, 148, 0]} b={[-122, 214, 2.2]} m={madS} k={0.25} /><Cx a={[-171, 153, 2.2]} b={[-127, 209, 2.6]} m={cor("#EFE3C8", 1)} k={0} sombra={false} />
      <Lampada luz={luz} />
      {insetos > 0.01 ? <Insetos t={t} k={insetos} /> : null}
    </group>
  );
};

// ---------- remendos de detalhe para os planos macro (a textura da sala fica borrada a 2 cm) ----------
const texFade = () => pinta("lg-fade", 256, 256, (g) => { const rg = g.createRadialGradient(128, 128, 30, 128, 128, 127); rg.addColorStop(0, "#FFFFFF"); rg.addColorStop(0.6, "#FFFFFF"); rg.addColorStop(1, "#000000"); g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); }, false, false);
const texReboco = () => pinta("lg-reboco", 1024, 1024, (g, r) => {
  g.fillStyle = "#F1E7D0"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 1024, q = 40 + r() * 120, rg = g.createRadialGradient(x, y, 0, x, y, q); rg.addColorStop(0, i % 2 ? "rgba(255,252,240,0.35)" : "rgba(205,186,150,0.2)"); rg.addColorStop(1, "rgba(241,231,208,0)"); g.fillStyle = rg; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
  for (let i = 0; i < 14000; i++) { g.fillStyle = r() < 0.5 ? `rgba(168,146,108,${0.04 + r() * 0.1})` : `rgba(255,253,244,${0.2 + r() * 0.3})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 0.8 + r() * 2.6, 0, 7); g.fill(); }
  for (let i = 0; i < 26; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = "rgba(150,126,90,0.16)"; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + r() * 60 - 30, y + r() * 60, x + r() * 80 - 40, y + 60 + r() * 60, x + r() * 100 - 50, y + 130 + r() * 80); g.stroke(); }
}, true);
const texRebocoR = () => pinta("lg-rebocoR", 512, 512, (g, r) => { g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { const x = r() * 512, y = r() * 512, q = 3 + r() * 9, rg = g.createRadialGradient(x, y, 0, x, y, q); rg.addColorStop(0, r() < 0.6 ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.3)"); rg.addColorStop(1, "rgba(128,128,128,0)"); g.fillStyle = rg; g.fillRect(x - q, y - q, 2 * q, 2 * q); } }, true, false);
const texTaco = () => pinta("lg-taco", 1024, 1024, (g, r) => {
  g.fillStyle = "#E9D9B8"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4; i++) { const x = i * 256; g.fillStyle = `rgba(${r() < 0.5 ? "176,140,92" : "255,246,222"},${0.06 + r() * 0.1})`; g.fillRect(x, 0, 256, 1024); for (let k = 0; k < 90; k++) { const xx = x + r() * 256, w = r() * 20 - 10; g.strokeStyle = `rgba(150,112,66,${0.06 + r() * 0.14})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(xx, 0); g.bezierCurveTo(xx + w, 340, xx - w, 680, xx + w * 0.5, 1024); g.stroke(); }
    g.fillStyle = "rgba(98,70,40,0.55)"; g.fillRect(x, 0, 4, 1024); g.fillStyle = "rgba(255,250,232,0.45)"; g.fillRect(x + 4, 0, 2.5, 1024); }
}, true);
/** remendo fino sobre a superfície do palco (y = 0): reboco liso da parede/teto ou taco do piso, com borda que some */
export const Remendo: React.FC<{ tipo?: "reboco" | "taco"; r?: number; p?: Vec3; ry?: number }> = ({ tipo = "reboco", r = 26, p = [0, 0, 0], ry = 0 }) => (
  <mesh geometry={plano(2, 2)} rotation={[-Math.PI / 2, 0, ry]} position={[p[0], p[1] + 0.006, p[2]]} scale={r} receiveShadow renderOrder={1}
    material={mat(`lg-rem${tipo}${r}`, () => { const a = (tipo === "reboco" ? texReboco() : texTaco()).clone(); a.repeat.set(tipo === "reboco" ? r / 3.2 : r / 21.6, tipo === "reboco" ? r / 3.2 : r / 21.6); a.needsUpdate = true; const m = new THREE.MeshStandardMaterial({ map: a, alphaMap: texFade(), transparent: true, depthWrite: false, roughness: 0.92 });
      if (tipo === "reboco") { const b = texRebocoR().clone(); b.repeat.copy(a.repeat); b.needsUpdate = true; m.bumpMap = b; m.bumpScale = 0.7; } return m; })} />
);
/** a sombra-alerta da mão na parede: silhueta escura com borda CORAL (decalque sobre a superfície do palco) */
const texSombraMao = () => pinta("lg-sombraMao", 512, 512, (g) => {
  const des = () => { g.beginPath(); g.ellipse(256, 335, 92, 104, 0, 0, 7); g.fill(); g.fillRect(200, 400, 112, 112); g.lineCap = "round"; g.lineWidth = 46; ([[200, 255, 168, 100], [246, 240, 240, 62], [292, 246, 306, 88], [332, 272, 366, 146]] as number[][]).forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); g.lineWidth = 54; g.beginPath(); g.moveTo(180, 335); g.lineTo(92, 250); g.stroke(); };
  g.clearRect(0, 0, 512, 512); g.filter = "blur(14px)"; g.fillStyle = CORAL; g.strokeStyle = CORAL; g.globalAlpha = 0.9; g.save(); g.translate(256, 256); g.scale(1.07, 1.07); g.translate(-256, -256); des(); g.restore();
  g.filter = "blur(5px)"; g.globalAlpha = 1; g.fillStyle = "#3A2A22"; g.strokeStyle = "#3A2A22"; des(); g.filter = "none";
});
/** a sombra-alerta da mão com o chinelo: oval comprido (o chinelo) + punho, com a mesma borda CORAL */
const texSombraChinelo = () => pinta("lg-sombraChinelo", 512, 512, (g) => {
  const des = () => { g.beginPath(); g.ellipse(256, 215, 96, 190, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(256, 400, 120, 70, 0, 0, 7); g.fill(); g.fillRect(196, 420, 120, 92); };
  g.clearRect(0, 0, 512, 512); g.filter = "blur(16px)"; g.fillStyle = CORAL; g.globalAlpha = 0.9; g.save(); g.translate(256, 256); g.scale(1.08, 1.06); g.translate(-256, -256); des(); g.restore(); g.filter = "blur(7px)"; g.globalAlpha = 1; g.fillStyle = "#3A2A22"; des(); g.filter = "none";
});
export const SombraMao: React.FC<{ p: Vec3; s: number; a?: number; ry?: number; chinelo?: boolean; sx?: number }> = ({ p, s, a = 0.6, ry = 0, chinelo = false, sx = 1 }) => s <= 0.01 ? null : (
  <mesh geometry={plano(2, 2)} rotation={[-Math.PI / 2, 0, ry]} position={[p[0], p[1] + 0.012, p[2]]} scale={[s * sx, s, 1]} renderOrder={2} material={mat(`lg-msombra${chinelo}${Math.round(a * 20)}`, () => new THREE.MeshBasicMaterial({ map: chinelo ? texSombraChinelo() : texSombraMao(), transparent: true, opacity: a, depthWrite: false }))} />
);

// ---------- o palco ----------
export const SOL_PAREDE: Vec3 = [0.29, 0.86, -0.41], SOL_SALA: Vec3 = [0.12, 0.9, 0.3];
export type PalcoP = { pov: Pov; /** "parede": a parede do fundo vira o chão do palco, com o ponto `w` na origem; "sala": gravidade de verdade */ em?: "parede" | "sala"; w?: Vec3; /** gira a sala em volta da normal da parede (rad) */ giro?: number;
  sol?: Vec3; area?: number; alvo?: Vec3; amb?: number; dir?: number; sala?: SalaP; /** raio do remendo de reboco na origem (0 = sem) */ reboco?: number; sobre?: React.ReactNode; children?: React.ReactNode };
export const Palco: React.FC<PalcoP> = ({ pov, em = "parede", w = W0, giro = 0, sol, area = 30, alvo = [0, 0, 0], amb = 0.53, dir = 0.68, sala = {}, reboco = 26, sobre, children }) => (
  <CenaM pov={pov} sol={sol ?? (em === "parede" ? SOL_PAREDE : SOL_SALA)} alvo={alvo} area={area} dist={area * 3} amb={amb} dir={dir} fundo="#EFE6CF" sobre={sobre}>
    {em === "parede" ? <group rotation={[0, giro, 0]}><group rotation={[-Math.PI / 2, 0, 0]}><group position={[-w[0], -w[1], -w[2]]}><Sala {...sala} /></group></group></group> : <Sala {...sala} />}
    <directionalLight position={[12, 30, 100]} intensity={Math.PI * 0.2} />
    {em === "parede" && reboco > 0 ? <Remendo r={reboco} /> : null}
    {children}
  </CenaM>
);
/** coloca atores do palco (y = 0 é a superfície) no teto da sala de verdade, no ponto (x, z), girados de `ry` */
export const NoTeto: React.FC<{ x: number; z: number; ry?: number; children?: React.ReactNode }> = ({ x, z, ry = 0, children }) => <group position={[x, SALA.teto, z]} rotation={[Math.PI, 0, 0]}><group rotation={[0, ry, 0]}>{children}</group></group>;
/** idem na parede do fundo (z = 0), no ponto (x, y); `rz` gira em volta da normal (0 = cabeça para +X da sala) */
export const NaParede: React.FC<{ x: number; y: number; rz?: number; children?: React.ReactNode }> = ({ x, y, rz = 0, children }) => <group position={[x, y, 0]} rotation={[Math.PI / 2, 0, 0]}><group rotation={[0, rz, 0]}>{children}</group></group>;
