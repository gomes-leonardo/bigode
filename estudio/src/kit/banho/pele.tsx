// Kit "banho": a PELE em 3D. (1) MACRO: cilindro creme #F3E6CF (rugosidade 0,55) do antebraço com retalhos por cima
// (manchas coral com opacidade animada, rachaduras coral que CRESCEM, riscos de coceira) e flocos translúcidos.
// (2) CORTE: blocos arredondados em 3 camadas bege/rosa (bolo), a "capinha" de óleo = lâmina translúcida ocre-dourada
// #D9A441 com brilho que corre, e esferas azul-céu = a água da pele. (3) TAPETE: a capinha vista de cima, com buracos
// que abrem (máscara com ordem de abertura + limiar animado). Sem células, sem sangue, nada realista.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Vec3 } from "../Planeta3D";
import { COR, G, Inst, bola, c01, hash, mat, mix, mixCor, pinta } from "./base";

// ---------- material com recorte animado: a textura `corte` guarda em R a ORDEM (0–1) de cada pixel ----------
/** modo 1 = mostra só os pixels de ordem ≤ k (cresce); modo −1 = some com os pixels de ordem ≤ k (buracos abrem) */
export const comCorte = <T extends THREE.Material>(m: T, corte: THREE.Texture, modo: 1 | -1): T & { userData: { k: { value: number } } } => {
  const k = { value: 0 };
  m.userData.k = k;
  m.onBeforeCompile = (s) => {
    s.uniforms.uK = k; s.uniforms.uCorte = { value: corte };
    s.fragmentShader = s.fragmentShader.replace("void main() {", "uniform float uK; uniform sampler2D uCorte;\nvoid main() {").replace("#include <map_fragment>", `#include <map_fragment>
      { vec4 cc = texture2D(uCorte, vMapUv); ${modo === 1 ? "if (cc.a < 0.5 || cc.r > uK) discard;" : "if (cc.a > 0.5 && cc.r <= uK) discard;"} }`);
  };
  m.customProgramCacheKey = () => `corte${modo}`;
  return m as T & { userData: { k: { value: number } } };
};

const texBranco = () => pinta("branco", 4, 4, (g) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 4, 4); });
// ---------- MACRO: antebraço ----------
export const PELE_R = 0.04;
const texPoros = () => pinta("poros", 512, 512, (g, r) => {
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, q = 40 + r() * 90, rg = g.createRadialGradient(x, y, 0, x, y, q); rg.addColorStop(0, `rgba(232,200,170,${0.12 + r() * 0.1})`); rg.addColorStop(1, "rgba(232,200,170,0)"); g.fillStyle = rg; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { g.setTransform(1, 0, 0, 1, ox, oy); g.fillRect(x - q, y - q, 2 * q, 2 * q); } g.setTransform(1, 0, 0, 1, 0, 0); }
  // linhas finas de pele (losangos suaves) e poros
  g.strokeStyle = "rgba(176,128,88,0.16)"; g.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) { const y0 = r() * 512, a = (r() - 0.5) * 0.9; g.beginPath(); for (let x = -20; x < 540; x += 16) { const y = y0 + x * a + 4 * Math.sin(x * 0.05 + i); if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 700; i++) { const x = r() * 512, y = r() * 512, q = 0.8 + r() * 1.8; g.fillStyle = r() > 0.5 ? "rgba(150,104,66,0.2)" : "rgba(255,250,240,0.7)"; g.beginPath(); g.arc(x, y, q, 0, 6.283); g.fill(); }
}, { rep: true });
const texPorosB = () => pinta("porosB", 512, 512, (g, r) => { g.fillStyle = "#C0C0C0"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "#9A9A9A" : "#E0E0E0"; g.beginPath(); g.arc(r() * 512, r() * 512, 0.8 + r() * 2.2, 0, 6.283); g.fill(); } }, { rep: true, cor: false });
/** manchas: 3 pontos (`n3`) ou uma placa grande (`placa`) */
const texManchas = (tipo: "tres" | "placa" | "suave") => pinta(`manchas${tipo}`, 512, 1024, (g, r) => {
  g.clearRect(0, 0, 512, 1024);
  const pts: [number, number, number][] = tipo === "tres" ? [[180, 430, 110], [330, 560, 95], [220, 650, 85]] : tipo === "placa" ? [[256, 540, 190]] : Array.from({ length: 9 }, () => [60 + r() * 392, 200 + r() * 620, 70 + r() * 80] as [number, number, number]);
  for (const [x, y, q] of pts) for (let k = 0; k < (tipo === "placa" ? 22 : 7); k++) { const xx = x + (r() - 0.5) * q * 0.8, yy = y + (r() - 0.5) * q * 1.1, qq = q * (0.45 + r() * 0.55), rg = g.createRadialGradient(xx, yy, 0, xx, yy, qq); rg.addColorStop(0, tipo === "placa" ? "rgba(226,72,58,0.62)" : `rgba(255,122,102,${tipo === "suave" ? 0.32 : 0.55})`); rg.addColorStop(0.6, tipo === "placa" ? "rgba(236,92,74,0.38)" : "rgba(255,150,130,0.26)"); rg.addColorStop(1, "rgba(255,170,150,0)"); g.fillStyle = rg; g.fillRect(xx - qq, yy - qq, 2 * qq, 2 * qq); }
});
/** rachaduras: R = ordem de crescimento ao longo de cada traço */
const texRachas = (grossa: boolean) => pinta(`rachas${grossa}`, 512, 1024, (g, r) => {
  g.clearRect(0, 0, 512, 1024); g.lineCap = "round";
  const traco = (x: number, y: number, a: number, n: number, o0: number, w: number) => { for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.9; const x2 = x + Math.cos(a) * 26, y2 = y + Math.sin(a) * 26, o = Math.min(1, o0 + (i / n) * 0.55); g.strokeStyle = `rgb(${Math.round(o * 255)},0,0)`; g.lineWidth = w * (1 - (0.5 * i) / n); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); if (r() < 0.22 && n > 6) traco(x2, y2, a + (r() > 0.5 ? 1 : -1) * (0.7 + r() * 0.6), Math.floor(n / 2), o, w * 0.7); x = x2; y = y2; } };
  for (let i = 0; i < 9; i++) traco(80 + r() * 350, 180 + r() * 660, r() * 6.283, 12 + Math.floor(r() * 8), 0.02 + (i / 9) * 0.4, grossa ? 13 : 6);
}, { cor: false });
const patchG = (raio: number) => G(`patch${raio}`, () => new THREE.CylinderGeometry(raio, raio, 0.1, 64, 32, true, -0.75, 1.5));

export type PeleMacroP = {
  /** 0 creme → 1 rosa */ rosa?: number; /** manchas 3 pontos / placa / suaves */ m3?: number; placa?: number; suave?: number;
  /** rachaduras crescendo (0–1) e "repuxa" (traço grosso por cima) */ rachas?: number; repuxa?: number;
  /** 0 com brilho úmido → 1 fosco */ fosco?: number; /** creme hidratante por cima (brilho manteiga) */ creme?: number;
  p?: Vec3; rot?: Vec3; comp?: number;
};
/** antebraço: eixo = y do grupo; o retalho de detalhe fica virado para +z (−0,75…0,75 rad, 10 cm de altura) */
export const PeleMacro: React.FC<PeleMacroP> = ({ rosa = 0, m3 = 0, placa = 0, suave = 0, rachas = 0, repuxa = 0, fosco = 0, creme = 0, p = [0, 0, 0], rot = [0, 0, 0], comp = 0.5 }) => {
  const base = mat("peleBase", () => { const m = texPoros().clone(), b = texPorosB().clone(); m.repeat.set(5, 6); b.repeat.set(5, 6); m.needsUpdate = b.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ map: m, bumpMap: b, bumpScale: 0.6, roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color("#FFE9D6"), clearcoat: 0.3, clearcoatRoughness: 0.35 }); });
  base.color.set(mixCor(mixCor(COR.creme, COR.rosa, rosa), "#D9C3A3", fosco * 0.7)); base.roughness = mix(0.55, 0.92, fosco); base.clearcoat = mix(0.3, 0, fosco) + 0.5 * creme; base.sheen = mix(0.4, 0.05, fosco);
  const camada = (k: string, tex: THREE.Texture, a: number, dr: number, cor = "#FFFFFF") => a > 0.005 ? <mesh geometry={patchG(PELE_R + dr)} material={mat(`pm${k}`, () => new THREE.MeshBasicMaterial({ map: tex, color: cor, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }))} material-opacity={c01(a)} renderOrder={1} /> : null;
  const racha = (k: string, grossa: boolean, kk: number, dr: number) => { if (kk <= 0.005) return null; const m = mat(`rc${k}`, () => comCorte(new THREE.MeshBasicMaterial({ color: COR.coralF, map: texBranco(), transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 }), texRachas(grossa), 1)); m.userData.k.value = kk; return <mesh geometry={patchG(PELE_R + dr)} material={m} renderOrder={2} />; };
  return (
    <group position={p} rotation={rot}>
      <mesh geometry={G(`braco${comp}`, () => new THREE.CylinderGeometry(PELE_R, PELE_R * 1.03, comp, 96, 1, false))} material={base} castShadow receiveShadow />
      {camada("s", texManchas("suave"), suave, 0.0004)}
      {camada("3", texManchas("tres"), m3, 0.0006)}
      {camada("p", texManchas("placa"), placa, 0.0008)}
      {racha("f", false, rachas, 0.001)}
      {racha("g", true, repuxa, 0.0012)}
    </group>
  );
};
/** flocos de pele translúcidos: presos na borda da placa (levanta 0–1) e depois soltos caindo (cai: tempo em s desde que soltam) */
export const Flocos: React.FC<{ n?: number; levanta: number; cai: number; centro?: Vec3; raio?: number; q?: number; esc?: number }> = ({ n = 46, levanta, cai, centro = [0, 0, PELE_R], raio = 0.012, q = 1, esc = 1 }) => (
  <Inst g={G("floco", () => new RoundedBoxGeometry(1, 0.12, 0.8, 1, 0.05))} m={mat("flocoM", () => new THREE.MeshPhysicalMaterial({ color: "#FBF1E2", roughness: 0.5, transmission: 0.35, thickness: 0.001, transparent: true, opacity: 0.92, side: THREE.DoubleSide }))} n={n} sombra
    f={(i, o) => {
      const a = (i / n) * 6.283 + hash(i, 3) * 0.4, rr = raio * (0.85 + 0.3 * hash(i, 4)), solta = hash(i, 5) < 0.55 * q, dt = Math.max(0, cai - hash(i, 6) * 0.6);
      const x = centro[0] + Math.cos(a) * rr, y = centro[1] + Math.sin(a) * rr * 1.3, lev = c01(levanta * 1.3 - hash(i, 7) * 0.3), s = esc * (0.0022 + 0.0016 * hash(i, 8));
      const g = solta && dt > 0 ? dt : 0, cx = x + Math.cos(a) * 0.004 * g + 0.0015 * Math.sin(g * 5 + i) * g, cy = y - 0.03 * g * g - 0.004 * g, cz = centro[2] + 0.0006 + lev * 0.0012 + 0.006 * g;
      o.position.set(cx, cy, cz); o.rotation.set(Math.PI / 2 - lev * 0.9 * Math.sin(a) - g * 2.2, lev * 0.9 * Math.cos(a) + g * 1.3, a); o.scale.set(s, s, s);
    }} />
);

// ---------- CORTE: bolo de 3 camadas + capinha de óleo + esferas de água ----------
const texBrilho = () => pinta("brilhoOleo", 512, 64, (g) => { g.fillStyle = "#000000"; g.fillRect(0, 0, 512, 64); const lg = g.createLinearGradient(180, 0, 330, 0); lg.addColorStop(0, "rgba(255,240,200,0)"); lg.addColorStop(0.5, "rgba(255,244,214,1)"); lg.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = lg; g.fillRect(0, 0, 512, 64); }, { rep: true });
export const matOleo = (k = "a") => mat(`oleo${k}`, () => { const t = texBrilho().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ color: COR.oleo, emissive: new THREE.Color("#FFE7A8"), emissiveMap: t, emissiveIntensity: 0.0, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.74, depthWrite: false }); });
/** o brilho que corre pela lâmina (0–1 = posição) */
export const correBrilho = (m: THREE.MeshPhysicalMaterial, pos: number, forca: number) => { if (m.emissiveMap) { m.emissiveMap.offset.set(-pos * 1.6 + 0.8, 0); } m.emissiveIntensity = forca; };
export const CORTE = { w: 1.6, d: 0.7, h1: 0.5, h2: 0.28, h3: 0.16 } as const;
export type CorteP = { f: number; t: number; altura?: number; fosco?: number; oleo?: number; brilho?: number; brilhoF?: number; pulso?: number; treme?: number;
  /** esferas: presas (0) → subindo pelas 3 falhas (sobe 0–1, em fila) */ esferas?: number; sobe?: number; falhas?: number; selo?: number; creme?: number };
export const PeleCorte: React.FC<CorteP> = ({ f, t, altura = 1, fosco = 0, oleo = 1, brilho = 0, brilhoF = 0, pulso = 0, treme = 0, esferas = 14, sobe = 0, falhas = 0, selo = 0, creme = 0 }) => {
  const { w, d, h1, h2, h3 } = CORTE, H2 = h2 * mix(1, 0.85, 1 - altura) / 1, h2e = h2 * (0.85 + 0.15 * altura), h3e = h3 * (0.85 + 0.15 * altura), y3 = h1 + h2e, yTop = y3 + h3e;
  const corMeio = mixCor(COR.rosa, "#D8C09C", fosco), corTopo = mixCor("#F7E5CB", "#D9C6A6", fosco);
  const camada = (k: string, h: number, y: number, c: string, r: number) => <mesh position={[0, y + h / 2, 0]} geometry={G(`cam${k}`, () => new RoundedBoxGeometry(w, 1, d, 4, 0.05))} scale={[1, h, 1]} material={mat(`camM${k}`, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, sheen: 0.5, sheenColor: new THREE.Color("#FFF0DE") }))} material-color={c} castShadow receiveShadow />;
  const mo = matOleo("c"); correBrilho(mo, brilho, brilhoF); void H2;
  const ond = treme * 0.012 * Math.sin(t * 38), pul = 1 + 0.02 * pulso;
  // falhas: 3 cortes na lâmina (a lâmina vira 4 pedaços)
  const fx = [-0.42, 0.05, 0.5], gap = 0.07 * c01(falhas);
  const pedacos: [number, number][] = gap > 0.001 ? [[-w / 2, fx[0] - gap / 2], [fx[0] + gap / 2, fx[1] - gap / 2], [fx[1] + gap / 2, fx[2] - gap / 2], [fx[2] + gap / 2, w / 2]] : [[-w / 2, w / 2]];
  return (
    <group>
      {camada("1", h1, 0, mixCor("#E3CBA4", "#CDB38C", fosco), 0.7)}
      {camada("2", h2e, h1, corMeio, 0.6)}
      {camada("3", h3e, y3, corTopo, 0.55)}
      {oleo > 0.01 ? pedacos.map(([a, b], i) => <mesh key={i} position={[(a + b) / 2, yTop + 0.012 + ond * Math.sin(i * 2 + (a + b) * 3), 0]} rotation={[0, 0, ond * 0.4 * Math.cos(t * 31 + i)]} geometry={G(`oleoP${(b - a).toFixed(3)}`, () => new RoundedBoxGeometry(b - a + 0.02, 0.024, d + 0.02, 2, 0.01))} scale={[pul, 1, pul]} material={mo} material-opacity={0.74 * oleo} renderOrder={3} />) : null}
      {creme > 0.01 ? <mesh position={[0, yTop + 0.03 + 0.25 * (1 - creme), 0]} geometry={G("cremeL", () => new RoundedBoxGeometry(w + 0.03, 0.03, d + 0.03, 2, 0.012))} material={mat("cremeLM", () => new THREE.MeshPhysicalMaterial({ color: COR.oleoL, emissive: new THREE.Color(COR.mant), emissiveIntensity: 0.25, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.85, depthWrite: false }))} material-opacity={0.85 * c01(creme * 1.5)} renderOrder={4} /> : null}
      <Inst g={bola(20)} m={mat("esferaAgua", () => new THREE.MeshPhysicalMaterial({ color: COR.ceu, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, emissive: new THREE.Color(COR.ceuE), emissiveIntensity: 0.15 }))} n={16}
        f={(i, o) => {
          if (i >= esferas) { o.scale.set(0, 0, 0); return; }
          const x0 = -w / 2 + 0.12 + (i / 15) * (w - 0.24), y0 = y3 + h3e * (0.3 + 0.4 * hash(i, 2)), z = d / 2 - 0.02 + 0.015 * hash(i, 3);
          // em fila para a falha mais perto e para cima
          const alvo = fx[i % 3], ordem = Math.floor(i / 3) / 5, k = c01((sobe - ordem * 0.55) / 0.45), kk = k * k * (3 - 2 * k);
          const x = mix(x0, alvo, c01(kk * 1.6)), y = y0 + Math.max(0, kk * 1.6 - 0.6) * 0.9, r = 0.032 * (1 - 0.25 * c01(kk * 1.6 - 0.4)) * (1 + 0.04 * Math.sin(f * 0.21 + i));
          o.position.set(x, y, z); o.scale.set(r, r, r);
        }} />
      {selo > 0.01 ? null : null}
    </group>
  );
};

// ---------- TAPETE: a capinha vista de cima, com buracos que abrem ----------
const texBuracos = () => pinta("buracos", 1024, 1024, (g, r) => {
  g.clearRect(0, 0, 1024, 1024);
  // ordem: os primeiros 10 buracos abrem cedo (0,05–0,35); depois a renda (0,4–1)
  const furos: [number, number, number, number][] = [];
  for (let i = 0; i < 10; i++) furos.push([140 + r() * 744, 140 + r() * 744, 50 + r() * 40, 0.05 + (i / 10) * 0.3]);
  for (let i = 0; i < 70; i++) furos.push([60 + r() * 904, 60 + r() * 904, 22 + r() * 40, 0.4 + r() * 0.58]);
  for (const [x, y, q, o] of furos) for (let s = 10; s >= 1; s--) { const rr = (q * s) / 10, oo = Math.min(1, o + ((s - 1) / 9) * 0.22); g.fillStyle = `rgb(${Math.round(oo * 255)},0,0)`; g.beginPath(); g.ellipse(x, y, rr * (1 + 0.15 * Math.sin(x)), rr, x * 0.01, 0, 6.283); g.fill(); }
}, { cor: false });
export const Tapete: React.FC<{ t: number; buracos: number; escala?: number; brilho?: number; oleo?: number; p?: Vec3 }> = ({ t, buracos, escala = 1, brilho = 0, oleo = 1, p = [0, 0, 0] }) => {
  const m = mat("tapeteM", () => { const tx = texBrilho().clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.needsUpdate = true; return comCorte(new THREE.MeshPhysicalMaterial({ color: COR.oleo, map: texBranco(), emissive: new THREE.Color("#FFE7A8"), emissiveMap: tx, emissiveIntensity: 0, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }), texBuracos(), -1); });
  m.userData.k.value = buracos; (m.emissiveMap as THREE.Texture).offset.set(-brilho * 1.6 + 0.8, 0); m.emissiveIntensity = 0.35 * Math.sin(Math.PI * c01(brilho)); m.opacity = 0.8 * oleo;
  return <mesh position={p} rotation={[-Math.PI / 2, 0, 0.04 * Math.sin(t * 0.7)]} scale={[escala, escala, 1]} geometry={G("tapeteG", () => new THREE.PlaneGeometry(1, 1, 1, 1))} material={m} renderOrder={3} />;
};
