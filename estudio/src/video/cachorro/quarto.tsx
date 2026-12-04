// O quarto bege do Short "cachorro" (unidade = cm; norte = −z). Parede norte: porta (esquerda), relógio, cabeceira da
// cama de casal. Parede leste: a janela por onde entra o sol (a parede faz sombra de verdade: o retângulo de sol cai na
// cama e no piso). Em primeiro plano, perto da câmera: a caminha dele e o osso de brinquedo.
// Cores reservadas: CORAL = o cheiro de VOCÊ (mancha no lençol, fios); MENTA = o cheiro DELE (na caminha). Nada mais.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { Cx, G, Inst, Pc, Seg, bola, casca, cascaI, cil, cor, cx, fbm, liso, mat, pinta } from "../mosca/base";
import { c01, hash, mix } from "../papel/base";

export const CORAL = "#F2604E", MENTA = "#58CDA9";
export const PISO = "#E9D9B8", PAREDE = "#F1E7D0", MADEIRA = "#DDBE8C", MADEIRA_S = "#C9A671", LENCOL = "#F8F2E2", EDREDOM = "#E7D8BA", TECIDO = "#D2C4A9";
export const SALA = { x0: -185, x1: 200, z0: -220, z1: 190, teto: 250 };
export const CAMA = { x0: 10, x1: 170, z0: -218, z1: -18, topo: 47 };
const CX = CAMA.x0 + 40; // eixo do seu corpo (lado esquerdo da cama)
export const CAMINHA: Vec3 = [15, 0, 150], OSSO: Vec3 = [-30, 0, 168];
export const RELOGIO: Vec3 = [-62, 152, -218.4], PORTA = { x0: -177, x1: -99, alt: 204 }, JAN = { z0: -150, z1: 30, y0: 85, y1: 205 };
/** onde ele se enrola: o lugar do seu corpo, perto do travesseiro */
export const NINHO: Vec3 = [CX + 2, CAMA.topo - 1.6, -150];

// ---------- texturas ----------
const texPiso = () => pinta("qpiso", 1024, 1024, (g, r) => {
  g.fillStyle = PISO; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 8; i++) { const x = i * 128, tom = r(); g.fillStyle = `rgba(${tom < 0.5 ? "176,140,92" : "255,246,222"},${0.05 + r() * 0.12})`; g.fillRect(x, 0, 128, 1024);
    for (let k = 0; k < 46; k++) { const xx = x + r() * 128, w = r() * 14 - 7; g.strokeStyle = `rgba(150,112,66,${0.05 + r() * 0.13})`; g.lineWidth = 0.8 + r() * 2; g.beginPath(); g.moveTo(xx, 0); g.bezierCurveTo(xx + w, 340, xx - w, 680, xx + w * 0.5, 1024); g.stroke(); }
    g.fillStyle = "rgba(98,70,40,0.5)"; g.fillRect(x, 0, 2.5, 1024); g.fillStyle = "rgba(255,250,232,0.4)"; g.fillRect(x + 2.5, 0, 1.5, 1024);
    const o = r() * 1024; g.fillStyle = "rgba(98,70,40,0.45)"; g.fillRect(x, o, 128, 2.5); g.fillRect(x, (o + 520) % 1024, 128, 2.5); }
}, true);
const texParede = () => pinta("qparede", 512, 512, (g, r) => {
  g.fillStyle = PAREDE; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? `rgba(170,148,110,${0.03 + r() * 0.07})` : `rgba(255,253,244,${0.14 + r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 1 + r() * 2); }
}, true);
const texMadeira = () => pinta("qmad", 512, 512, (g, r) => {
  g.fillStyle = MADEIRA; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 170; i++) { const x = r() * 512, w = r() * 26 - 13; g.strokeStyle = r() < 0.75 ? `rgba(150,112,66,${0.06 + r() * 0.16})` : `rgba(255,246,222,${0.15 + r() * 0.2})`; g.lineWidth = 0.8 + r() * 2.4; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + w, 170, x - w, 340, x + w * 0.4, 512); g.stroke(); }
}, true);
const texTecido = (k: string, c: string, quilt = 0) => pinta(`qtec${k}`, 512, 512, (g, r) => {
  g.fillStyle = c; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += 4) { g.fillStyle = `rgba(150,124,84,${0.03 + r() * 0.05})`; g.fillRect(i, 0, 1.5, 512); g.fillStyle = `rgba(255,252,240,${0.05 + r() * 0.08})`; g.fillRect(0, i, 512, 1.5); }
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(140,112,72,${0.03 + r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 1.5); }
  if (quilt) { g.strokeStyle = "rgba(120,92,56,0.16)"; g.lineWidth = 5; for (let i = 0; i <= quilt; i++) { const p = (i * 512) / quilt; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.moveTo(0, p); g.lineTo(512, p); g.stroke(); } g.strokeStyle = "rgba(255,250,232,0.3)"; g.lineWidth = 3; for (let i = 0; i <= quilt; i++) { const p = (i * 512) / quilt + 4; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.moveTo(0, p); g.lineTo(512, p); g.stroke(); } }
}, true);
const texTapete = () => pinta("qtapete", 512, 512, (g, r) => {
  g.fillStyle = "#DCCBA8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += 6) { g.fillStyle = `rgba(120,94,58,${0.06 + r() * 0.08})`; g.fillRect(0, i, 512, 2.5); }
  for (let i = 0; i < 2400; i++) { g.fillStyle = r() < 0.5 ? `rgba(120,94,58,${0.05 + r() * 0.1})` : `rgba(255,248,226,${0.1 + r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 3 + r() * 5, 2); }
  g.strokeStyle = "rgba(108,80,48,0.55)"; g.lineWidth = 10; g.strokeRect(22, 22, 468, 468); g.strokeStyle = "rgba(255,248,226,0.6)"; g.lineWidth = 4; g.strokeRect(38, 38, 436, 436);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { g.strokeStyle = "rgba(108,80,48,0.3)"; g.lineWidth = 3; g.beginPath(); const x = 76 + i * 45, y = 76 + j * 45; g.moveTo(x, y - 13); g.lineTo(x + 13, y); g.lineTo(x, y + 13); g.lineTo(x - 13, y); g.closePath(); g.stroke(); }
}, false);
const lisoD = (c: string, a: number) => mat(`ld${c}_${Math.round(a * 40)}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: Math.round(a * 40) / 40, depthWrite: false, side: THREE.DoubleSide }));
const tx = (base: THREE.CanvasTexture, rx: number, ry: number, k: string) => mat(`tx${k}_${rx}_${ry}`, () => { const a = base.clone(); a.repeat.set(rx, ry); a.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: a, roughness: 0.95 }); });
const mMad = () => tx(texMadeira(), 1, 1, "mad"), mMadS = () => mat("qmadS", () => new THREE.MeshStandardMaterial({ map: texMadeira(), color: "#DDC9A6", roughness: 0.9 }));

// ---------- a cama: o relevo do lençol (com o formato do seu corpo), o edredom e os travesseiros ----------
const cap = (x: number, z: number, ax: number, az: number, bx: number, bz: number, r: number) => { const dx = bx - ax, dz = bz - az, u = c01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - ax - dx * u, z - az - dz * u); return c01(1 - d / r); };
const sua = (x: number) => x * x * (3 - 2 * x);
/** 0..1: o formato do seu corpo no lençol (cabeça no travesseiro da esquerda, tronco, pernas) */
export const corpo = (xw: number, z: number) => { const x = xw - CX; return Math.max(sua(cap(x, z, 0, -160, 2, -104, 26)), 0.8 * sua(cap(x, z, -7, -104, -11, -44, 13)), 0.8 * sua(cap(x, z, 9, -104, 15, -40, 13)), 0.7 * sua(cap(x, z, -24, -150, -30, -112, 9))); };
/** 0..1: a mancha do seu cheiro (um borrão só: cabeça, tronco e pernas juntos) */
export const manchaDe = (xw: number, z: number) => { const x = xw - CX; return Math.max(sua(cap(x, z, 0, -162, 2, -104, 31)), 0.85 * sua(cap(x, z, 2, -104, 3, -52, 27)), 0.6 * sua(cap(x, z, -22, -150, -27, -112, 15))); };
/** altura do lençol (y no mundo) */
export const lencolY = (x: number, z: number, desfeita = 1) => {
  const bx = Math.min(x - CAMA.x0, CAMA.x1 - x), bz = Math.min(z - CAMA.z0, CAMA.z1 - z), borda = c01(Math.min(bx, bz) / 7);
  return CAMA.topo - 4.5 * (1 - Math.sqrt(borda)) + desfeita * (2.4 * (fbm(x * 0.045 + 3, z * 0.045) - 0.45) + 1.1 * Math.sin(x * 0.21 + 2.2 * fbm(x * 0.03, z * 0.05 + 7)) * 0.6 - 3.0 * corpo(x, z));
};
const grade = (k: string, x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, f: (x: number, z: number) => number, extra?: (x: number, z: number) => number) => G(k, () => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute, m = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, f(x, z)); if (extra) m[i] = extra(x, z); }
  if (extra) g.setAttribute("m", new THREE.BufferAttribute(m, 1));
  g.computeVertexNormals(); return g;
});
/** edredom jogado para a direita e para os pés (cama desfeita) */
const edredomY = (x: number, z: number) => {
  const rolo = Math.exp(-(((x - (CX + 52 + 9 * Math.sin(z * 0.045))) / 9) ** 2)), dentro = c01((x - CX - 40) / 8), fx = Math.max(0, x - CAMA.x1 + 1), fz = Math.max(0, z - CAMA.z1 + 1), fora = Math.max(fx, fz);
  const gomo = 1.3 * Math.abs(Math.sin(x * 0.157) * Math.sin(z * 0.157)); const y = CAMA.topo + 2.2 + gomo + 7.5 * rolo + 5.5 * dentro * (fbm(x * 0.05 + 9, z * 0.05 + 2) - 0.2) + 3.2 * dentro * Math.sin(z * 0.16 + x * 0.05);
  return y - Math.min(34, fora * 2.6) - 2 * (1 - dentro);
};
/** edredom esticado (cama arrumada) */
const esticadoY = (x: number, z: number) => { const f = Math.max(Math.max(0, CAMA.x0 - x + 1), Math.max(0, x - CAMA.x1 + 1), Math.max(0, z - CAMA.z1 + 1)); return CAMA.topo + 3.2 + 1.2 * Math.abs(Math.sin(x * 0.157) * Math.sin(z * 0.157)) + 1.1 * (fbm(x * 0.06, z * 0.06) - 0.5) + 1.2 * c01(1 - Math.abs(z + 160) / 7) - Math.min(30, f * 2.6); };
const travesseiro = (k: string, dente: number) => G(`trav${k}`, () => {
  const g = new THREE.SphereGeometry(1, 48, 32), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sx = Math.sign(x) * Math.abs(x) ** 0.42, sz = Math.sign(z) * Math.abs(z) ** 0.42, m = Math.max(Math.abs(sx), Math.abs(sz));
    let yy = y * (1 - 0.62 * m ** 5) + 0.05 * Math.sin(sx * 9) * Math.sin(sz * 7) * (1 - m); if (dente && y > 0) yy -= dente * Math.exp(-((sx * sx + sz * sz * 1.6) / 0.16));
    p.setXYZ(i, sx * 31, yy * 8.5, sz * 21); }
  g.computeVertexNormals(); return g;
});
const mCoral = (a: number) => mat(`mancha${Math.round(a * 50)}`, () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new THREE.Color(CORAL) }, uA: { value: Math.round(a * 50) / 50 } },
  vertexShader: `attribute float m; varying float vM; varying vec3 vP; void main(){ vM = m; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, position.y + 0.55, position.z, 1.0); }`,
  fragmentShader: `uniform vec3 uC; uniform float uA; varying float vM; varying vec3 vP; void main(){ float n = 0.9 + 0.1 * sin(vP.x * 0.085 + 1.0) * sin(vP.z * 0.07 + 0.4); float m = smoothstep(0.0, 1.0, vM); gl_FragColor = vec4(uC, clamp((0.35 * vM + 0.65 * m) * uA * n, 0.0, 0.86)); }` }));

export type CamaP = { /** 1 = desfeita (com o formato do seu corpo), 0 = arrumada */ desfeita?: number; /** mancha coral do seu cheiro no lençol (0..1) */ mancha?: number; /** o travesseiro quica (cm) */ quica?: number; /** afundamento extra embaixo do cachorro: [x, z, cm] */ peso?: [number, number, number] };
export const Cama: React.FC<CamaP> = ({ desfeita = 1, mancha = 0, quica = 0 }) => {
  const mad = mMad(), d = desfeita > 0.5, len = mat("mlencol", () => new THREE.MeshStandardMaterial({ map: (() => { const a = texTecido("l", LENCOL).clone(); a.repeat.set(5, 6); a.needsUpdate = true; return a; })(), roughness: 1, side: THREE.DoubleSide }));
  const edr = mat("medredom", () => new THREE.MeshStandardMaterial({ map: (() => { const a = texTecido("e", EDREDOM, 4).clone(); a.repeat.set(2.6, 3.2); a.needsUpdate = true; return a; })(), roughness: 1, side: THREE.DoubleSide }));
  const fronha = mat("mfronha", () => new THREE.MeshStandardMaterial({ map: texTecido("f", "#FBF6E8"), roughness: 1 }));
  const gl = grade(`lencol${d ? 1 : 0}`, CAMA.x0, CAMA.x1, CAMA.z0, CAMA.z1, 110, 130, (x, z) => lencolY(x, z, d ? 1 : 0), manchaDe);
  const ge = d ? grade("edredomD", CX + 38, CAMA.x1 + 14, -176, CAMA.z1 + 14, 70, 110, edredomY) : grade("edredomA", CAMA.x0 - 13, CAMA.x1 + 13, -168, CAMA.z1 + 13, 90, 90, esticadoY);
  return (
    <group>
      {/* estrado, pés, colchão, cabeceira de ripas */}
      <Cx a={[CAMA.x0 - 3, 14, CAMA.z0]} b={[CAMA.x1 + 3, 24, CAMA.z1 + 3]} m={mad} k={0.3} />
      {[[CAMA.x0 - 1, CAMA.z1 - 4], [CAMA.x1 - 5, CAMA.z1 - 4], [CAMA.x0 - 1, CAMA.z0 + 2], [CAMA.x1 - 5, CAMA.z0 + 2]].map(([x, z], i) => <Cx key={i} a={[x, 0, z]} b={[x + 6, 14, z + 6]} m={mMadS()} k={0.25} />)}
      <Cx a={[CAMA.x0, 24, CAMA.z0 + 1]} b={[CAMA.x1, CAMA.topo - 3, CAMA.z1]} m={cor("#F3EBD8", 1)} k={0.3} />
      <Cx a={[CAMA.x0 - 5, 0, CAMA.z0 - 1.5]} b={[CAMA.x1 + 5, 112, CAMA.z0 + 3]} m={mad} k={0.35} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <Cx key={i} a={[CAMA.x0 + 3 + i * 22.4, 54, CAMA.z0 + 3]} b={[CAMA.x0 + 21 + i * 22.4, 106, CAMA.z0 + 5.2]} m={mMadS()} k={0.2} />)}
      <mesh geometry={gl} material={len} castShadow receiveShadow />
      {mancha > 0.01 && d ? <mesh geometry={gl} material={mCoral(mancha)} renderOrder={5} /> : null}
      <mesh geometry={ge} material={edr} castShadow receiveShadow />
      {/* travesseiros: o da esquerda guarda a marca da sua cabeça */}
      <Pc g={travesseiro("a", d ? 0.42 : 0)} m={fronha} k={casca(0.3)} p={[CX + (d ? 1 : 2), CAMA.topo + 6 + (d ? 0 : 1) + 0.6 * quica, -193]} r={[0, d ? 0.07 : 0, 0]} />
      <Pc g={travesseiro("b", 0)} m={fronha} k={casca(0.3)} p={[CX + (d ? 79 : 78), CAMA.topo + 7.5 + quica, d ? -188 : -193]} r={[d ? 0.12 : 0, d ? -0.32 : 0, d ? 0.1 : 0]} />
    </group>
  );
};

// ---------- a caminha dele e o osso ----------
export const Caminha: React.FC = () => {
  const aro = G("caminhaAro", () => { const g = new THREE.TorusGeometry(26, 8.5, 22, 64); g.rotateX(Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), baixa = Math.exp(-(((a - Math.PI / 2) / 0.55) ** 2)); p.setY(i, (p.getY(i) + 8.5) * (1 - 0.5 * baixa) * 0.92 + 0.5 * Math.sin(a * 9) * 0.6); } g.computeVertexNormals(); return g; });
  const almofada = G("caminhaAlm", () => { const g = new THREE.SphereGeometry(1, 40, 24), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); p.setXYZ(i, x * 24, Math.max(0, y) * 6.5 * (1 - 0.35 * r ** 3) + 0.8 * (fbm(x * 3 + 5, z * 3) - 0.5), z * 24); } g.computeVertexNormals(); return g; });
  const m1 = mat("mcaminha", () => new THREE.MeshStandardMaterial({ map: (() => { const a = texTecido("c", TECIDO).clone(); a.repeat.set(6, 2); a.needsUpdate = true; return a; })(), roughness: 1 }));
  const m2 = mat("malmof", () => new THREE.MeshStandardMaterial({ map: texTecido("a", "#F3EAD6", 3), roughness: 1 }));
  return (
    <group position={CAMINHA}>
      <Pc g={aro} m={m1} k={casca(0.32)} />
      <Pc g={almofada} m={m2} k={casca(0.25)} p={[0, 3.2, 0]} />
      <Pc g={G("caminhaBase", () => new THREE.CylinderGeometry(33, 34, 3.5, 48))} m={m1} k={casca(0.3)} p={[0, 1.75, 0]} />
    </group>
  );
};
export const Osso: React.FC<{ p?: Vec3; ry?: number }> = ({ p = OSSO, ry = 0.5 }) => {
  const m = cor("#F7F1E0", 0.6), k = casca(0.25);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Seg a={[-7, 2.6, 0]} b={[7, 2.6, 0]} r={1.9} m={m} k={k} junta={false} />
      {[-1, 1].map((s) => [-1, 1].map((q) => <Pc key={`${s}${q}`} g={bola(16)} m={m} k={k} p={[s * 8.2, 2.6, q * 1.9]} s={2.6} />))}
    </group>
  );
};

// ---------- o relógio de parede ----------
const texRelogio = () => pinta("qrelogio", 512, 512, (g) => {
  g.fillStyle = "#FBF6E9"; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, g5 = i % 5 === 0, r0 = g5 ? 196 : 220, r1 = 238; g.strokeStyle = "#3A2A1E"; g.lineWidth = g5 ? 10 : 3.5; g.beginPath(); g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); g.lineTo(256 + Math.sin(a) * r1, 256 - Math.cos(a) * r1); g.stroke(); }
  g.fillStyle = "#3A2A1E"; g.font = "bold 64px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; [[12, 0], [3, 1], [6, 2], [9, 3]].forEach(([n, i]) => { const a = (i / 4) * Math.PI * 2; g.fillText(String(n), 256 + Math.sin(a) * 150, 256 - Math.cos(a) * 150 + 4); });
}, false);
/** `hora` decimal (8 + 2/60 = 08:02) */
export const Relogio: React.FC<{ hora: number; p?: Vec3; s?: number; seg?: boolean }> = ({ hora, p = RELOGIO, s = 1, seg = false }) => {
  const m = ((hora % 1) * 60) / 60, h = (hora % 12) / 12, tinta = liso("#2E2118");
  return (
    <group position={p} scale={s}>
      <Pc g={G("relAro", () => new THREE.TorusGeometry(18, 2.1, 14, 56))} m={mMadS()} k={casca(0.3)} p={[0, 0, 1.6]} />
      <Pc g={cil(18, 18, 1.6, 56)} m={mMadS()} k={null} r={[Math.PI / 2, 0, 0]} p={[0, 0, 0.8]} />
      <mesh geometry={G("relFace", () => new THREE.CircleGeometry(17, 56))} material={mat("mrel", () => new THREE.MeshStandardMaterial({ map: texRelogio(), roughness: 0.7 }))} position={[0, 0, 1.75]} receiveShadow />
      <group position={[0, 0, 2.4]} rotation={[0, 0, -h * Math.PI * 2]}><Pc g={cx(1.5, 9.5, 0.5)} m={tinta} p={[0, 3.6, 0]} sombra={false} /></group>
      <group position={[0, 0, 2.9]} rotation={[0, 0, -m * Math.PI * 2]}><Pc g={cx(1.0, 14.5, 0.5)} m={tinta} p={[0, 5.8, 0]} sombra={false} /></group>
      {seg ? <group position={[0, 0, 3.1]} rotation={[0, 0, -((hora * 60) % 1) * Math.PI * 2]}><Pc g={cx(0.35, 17, 0.3)} m={liso("#9A6B3A")} p={[0, 6, 0]} sombra={false} /></group> : null}
      <Pc g={cil(1.3, 1.3, 1, 16)} m={liso("#B8935A")} r={[Math.PI / 2, 0, 0]} p={[0, 0, 3.2]} sombra={false} />
    </group>
  );
};

// ---------- o quarto ----------
export type QuartoP = CamaP & { /** hora do relógio */ hora?: number; /** porta: 0 fechada … 1 aberta */ porta?: number; /** sombra dos seus pés saindo (0 = perto da porta … 1 = já foi) */ pes?: number; /** luz do dia na janela (1 manhã … 0,3 fim de tarde) */ dia?: number; caminha?: boolean; cama?: boolean; /** false = sem teto (vista de cima); ele continua fazendo sombra */ teto?: boolean; /** ponteiro de segundos */ seg?: boolean };
export const Quarto: React.FC<QuartoP> = ({ hora = 8 + 2 / 60, porta = 0, pes = -1, dia = 1, caminha = true, cama = true, teto = true, seg = false, ...c }) => {
  const S = SALA, par = (rx: number, ry: number) => tx(texParede(), rx, ry, "par"), rod = cor("#F8F2E2", 0.6), mad = mMad(), ang = porta * 1.25;
  const ceu = liso("#" + new THREE.Color("#8E8170").lerp(new THREE.Color("#FFF9E3"), c01(dia)).getHexString());
  return (
    <group>
      <mesh geometry={G("qchao", () => new THREE.PlaneGeometry(S.x1 - S.x0, 640))} material={tx(texPiso(), 4.5, 8.1, "piso")} rotation={[-Math.PI / 2, 0, 0]} position={[(S.x0 + S.x1) / 2, 0, 20]} receiveShadow />
      <mesh geometry={G("qfora", () => new THREE.PlaneGeometry(1600, 1600))} material={cor("#E9DFC8", 1)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, 0]} receiveShadow />
      <mesh geometry={G("qtap", () => new THREE.PlaneGeometry(250, 190))} material={mat("mtapete", () => new THREE.MeshStandardMaterial({ map: texTapete(), roughness: 1 }))} rotation={[-Math.PI / 2, 0, 0]} position={[78, 0.35, -58]} receiveShadow />
      <Cx a={[-47, 0, -153]} b={[203, 0.34, 37]} m={cor("#CDBB96", 1)} k={0} sombra={false} />
      {/* parede norte com o vão da porta */}
      <Cx a={[PORTA.x1, 0, S.z0 - 6]} b={[S.x1, S.teto, S.z0]} m={par(3.2, 3)} k={0} sombra={false} />
      <Cx a={[S.x0, PORTA.alt, S.z0 - 6]} b={[PORTA.x1, S.teto, S.z0]} m={par(1, 0.6)} k={0} sombra={false} />
      <Cx a={[S.x0, 0, S.z0 - 6]} b={[PORTA.x0, PORTA.alt, S.z0]} m={par(0.1, 2.4)} k={0} sombra={false} />
      <Cx a={[PORTA.x1, 0, S.z0]} b={[S.x1, 9, S.z0 + 1.6]} m={rod} k={0.18} sombra={false} />
      {/* parede oeste, sul (só sombra) e teto */}
      <mesh geometry={G("qoeste", () => new THREE.PlaneGeometry(560, S.teto))} material={par(6, 3)} rotation={[0, Math.PI / 2, 0]} position={[S.x0, S.teto / 2, S.z0 + 280]} receiveShadow />
      <Cx a={[S.x0, 0, S.z0]} b={[S.x0 + 1.6, 9, S.z1]} m={rod} k={0.18} sombra={false} />
      <mesh geometry={G("qsul", () => new THREE.PlaneGeometry(S.x1 - S.x0 + 40, S.teto + 40))} material={mat("mqsul", () => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }))} position={[0, S.teto / 2, S.z1 + 2]} castShadow />
      <mesh geometry={G("qteto", () => new THREE.PlaneGeometry(S.x1 - S.x0 + 60, S.z1 - S.z0 + 60))} material={!teto ? mat("mqtetoS", () => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })) : mat("mqteto", () => { const a = texParede().clone(); a.repeat.set(4, 5); a.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: a, roughness: 1, shadowSide: THREE.DoubleSide }); })} visible={true} rotation={[Math.PI / 2, 0, 0]} position={[0, S.teto, (S.z0 + S.z1) / 2]} castShadow />
      <mesh geometry={G("qsulV", () => new THREE.PlaneGeometry(S.x1 - S.x0, S.teto))} material={par(3.9, 3)} rotation={[0, Math.PI, 0]} position={[(S.x0 + S.x1) / 2, S.teto / 2, 338]} receiveShadow />
      {/* parede leste com a janela (faz a sombra: o sol só entra pelo vão) */}
      {[[S.z0 - 6, JAN.z0, 0, S.teto], [JAN.z1, 340, 0, S.teto], [JAN.z0, JAN.z1, 0, JAN.y0], [JAN.z0, JAN.z1, JAN.y1, S.teto]].map(([a, b, y0, y1], i) => <Pc key={i} g={cx(8, y1 - y0, b - a)} m={par((b - a) / 100, (y1 - y0) / 85)} p={[S.x1 + 4, (y0 + y1) / 2, (a + b) / 2]} />)}
      <mesh geometry={G("qceu", () => new THREE.PlaneGeometry(340, 240))} material={ceu} rotation={[0, -Math.PI / 2, 0]} position={[S.x1 + 60, 150, -60]} />
      {[[JAN.z0 - 3, JAN.z1 + 3, JAN.y0 - 4, JAN.y0], [JAN.z0 - 3, JAN.z1 + 3, JAN.y1, JAN.y1 + 4], [JAN.z0 - 4, JAN.z0, JAN.y0, JAN.y1], [JAN.z1, JAN.z1 + 4, JAN.y0, JAN.y1], [-91.5, -88.5, JAN.y0, JAN.y1], [-31.5, -28.5, JAN.y0, JAN.y1], [JAN.z0, JAN.z1, 143.5, 146.5]].map(([a, b, y0, y1], i) => <Cx key={i} a={[S.x1 - 2.5, y0, a]} b={[S.x1 + 2.5, y1, b]} m={rod} k={0.2} sombra={i > 3} />)}
      <Cx a={[S.x1 - 9, JAN.y0 - 6, JAN.z0 - 8]} b={[S.x1 + 1, JAN.y0 - 3, JAN.z1 + 8]} m={rod} k={0.2} />
      {[JAN.z0 - 13, JAN.z1 + 13].map((z, i) => <mesh key={i} geometry={G("cortina", () => { const g = new THREE.PlaneGeometry(30, 150, 30, 6), p = g.attributes.position as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) p.setZ(k, 2.8 * Math.sin(p.getX(k) * 1.2) * (0.6 + 0.4 * (0.5 - p.getY(k) / 150))); g.rotateY(-Math.PI / 2); g.computeVertexNormals(); return g; })} material={mat("mcortina", () => new THREE.MeshStandardMaterial({ map: texTecido("k", "#F4ECD8"), roughness: 1, side: THREE.DoubleSide }))} position={[S.x1 - 7, 141, z]} castShadow receiveShadow />)}
      <Seg a={[S.x1 - 7, 218, JAN.z0 - 26]} b={[S.x1 - 7, 218, JAN.z1 + 26]} r={1.3} m={mMadS()} k={casca(0.2)} junta={false} />
      {/* porta (abre para dentro), corredor claro atrás, e a sombra dos seus pés */}
      {[[PORTA.x0 - 7, PORTA.x0, 0, PORTA.alt + 7], [PORTA.x1, PORTA.x1 + 7, 0, PORTA.alt + 7], [PORTA.x0, PORTA.x1, PORTA.alt, PORTA.alt + 7]].map(([a, b, y0, y1], i) => <Cx key={i} a={[a, y0, S.z0 - 1]} b={[b, y1, S.z0 + 2.2]} m={mad} k={0.25} />)}
      <mesh geometry={G("qcorredor", () => new THREE.PlaneGeometry(200, 300))} material={liso("#FFF8E4")} position={[(PORTA.x0 + PORTA.x1) / 2, 120, S.z0 - 70]} />
      <group position={[PORTA.x0, 0, S.z0 + 0.4]} rotation={[0, -ang, 0]}>
        <Cx a={[0, 0.6, -2]} b={[PORTA.x1 - PORTA.x0, PORTA.alt - 0.5, 2]} m={mMadS()} k={0.3} />
        {[[8, 12, 70, 96], [8, 108, 70, 192]].map(([a, y0, b, y1], i) => <Cx key={i} a={[a, y0, 2]} b={[b, y1, 2.9]} m={mad} k={0.18} sombra={false} />)}
        <Pc g={bola(14)} m={cor("#D8B46A", 0.3)} k={casca(0.2)} p={[PORTA.x1 - PORTA.x0 - 8, 98, 5.5]} s={[2.6, 2.6, 2.6]} /><Seg a={[PORTA.x1 - PORTA.x0 - 8, 98, 2]} b={[PORTA.x1 - PORTA.x0 - 8, 98, 5]} r={1} m={cor("#D8B46A", 0.3)} junta={false} />
      </group>
      {porta > 0.02 ? <mesh geometry={G("qluzporta", () => { const s = new THREE.Shape(); s.moveTo(PORTA.x0 + 2, 0); s.lineTo(PORTA.x1 - 2, 0); s.lineTo(PORTA.x1 + 46, 150); s.lineTo(PORTA.x0 + 30, 150); const g = new THREE.ShapeGeometry(s); g.rotateX(Math.PI / 2); return g; })} material={lisoD("#FFF6D8", 0.34 * c01(porta * 2.2))} position={[0, 0.5, S.z0 + 2]} scale={[1, 1, c01(porta * 1.6)]} renderOrder={3} /> : null}
      {pes >= 0 && pes < 1 ? [-1, 1].map((s) => <mesh key={s} geometry={G("qpe", () => { const sh = new THREE.Shape(); sh.absellipse(0, 0, 5.6, 13, 0, Math.PI * 2, false, 0); const g = new THREE.ShapeGeometry(sh, 24); g.rotateX(-Math.PI / 2); return g; })} material={lisoD("#5C4A3A", 0.5 * (1 - pes) * c01(porta * 3))} position={[(PORTA.x0 + PORTA.x1) / 2 + s * 10 + 14 * (1 - pes), 0.7, S.z0 + 8 + (1 - pes) * (34 + s * 9)]} rotation={[0, -0.25, 0]} scale={[1, 1, 1 + 1.6 * (1 - pes)]} renderOrder={4} />) : null}
      {/* relógio, quadro, criado-mudo com abajur */}
      <Relogio hora={hora} seg={seg} />
      <Cx a={[68, 142, S.z0]} b={[112, 198, S.z0 + 2.4]} m={mad} k={0.25} /><Cx a={[72, 146, S.z0 + 2.4]} b={[108, 194, S.z0 + 2.8]} m={cor("#F6EEDC", 1)} k={0} sombra={false} />
      <Pc g={bola(20)} m={liso("#DCC9A3")} p={[90, 163, S.z0 + 3]} s={[11, 7, 0.3]} sombra={false} /><Pc g={bola(16)} m={liso("#C8AE80")} p={[96, 176, S.z0 + 3.1]} s={[5, 5, 0.3]} sombra={false} />
      {/* prateleira embaixo do relógio: planta, livros e a guia dele pendurada */}
      <group position={[0, -40, 0]}>
      <Cx a={[-96, 134, S.z0]} b={[-30, 137.5, S.z0 + 15]} m={mad} k={0.25} />
      <Pc g={cil(5.5, 4.2, 9, 20)} m={cor("#EADCC0", 0.8)} k={casca(0.22)} p={[-84, 142, S.z0 + 8]} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <Pc key={i} g={bola(12)} m={cor("#A8A57A", 0.8)} k={casca(0.18)} p={[-84 + 5 * Math.sin(i * 2.3), 151 + 2.2 * (i % 3), S.z0 + 8 + 3.5 * Math.cos(i * 1.7)]} r={[0.5 * Math.sin(i), i, 0.6 * Math.cos(i * 2)]} s={[2.6, 5.2, 1]} />)}
      {[[-52, 12, "#D9C29A"], [-48.2, 14.5, "#BFA57A"], [-44, 11, "#E6D6B6"]].map(([x, h, c], i) => <Cx key={i} a={[(x as number) - 1.7, 137.5, S.z0 + 2]} b={[(x as number) + 1.7, 137.5 + (h as number), S.z0 + 12]} m={cor(c as string, 0.8)} k={0.16} />)}
      <Pc g={cil(1.1, 1.1, 5, 12)} m={cor("#D8B46A", 0.3)} k={casca(0.15)} r={[Math.PI / 2, 0, 0]} p={[-66, 128, S.z0 + 2.5]} />
      <Pc g={G("guia", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-66, 128, 4.5], [-71, 108, 3.4], [-67, 92, 3.2], [-62, 104, 3.4], [-66, 128, 4.8]].map(([x, y, z]) => new THREE.Vector3(x, y, S.z0 + z))), 48, 0.75, 8))} m={cor("#6E4B34", 0.7)} k={null} />
      </group>
      <Cx a={[176, 0, S.z0 + 2]} b={[198, 50, S.z0 + 38]} m={mad} k={0.3} /><Pc g={bola(10)} m={cor("#D8B46A", 0.3)} k={casca(0.15)} p={[187, 37, S.z0 + 39.5]} s={1.4} />
      <Seg a={[187, 50, S.z0 + 20]} b={[187, 68, S.z0 + 20]} r={1.4} m={mMadS()} k={casca(0.2)} junta={false} /><Pc g={cil(5, 6, 2, 24)} m={mMadS()} k={casca(0.2)} p={[187, 51, S.z0 + 20]} />
      <Pc g={G("cupula", () => new THREE.CylinderGeometry(7.5, 11.5, 15, 32, 1, true))} m={mat("mcupula", () => new THREE.MeshStandardMaterial({ map: texTecido("u", "#F7EFD9"), roughness: 1, side: THREE.DoubleSide, emissive: "#FFF1CC", emissiveIntensity: 0.12 }))} k={casca(0.25)} p={[187, 75, S.z0 + 20]} />
      {cama ? <Cama {...c} /> : null}
      {caminha ? <><Caminha /><Osso /></> : null}
    </group>
  );
};

// ---------- o mapa de cheiros: pontos que acendem um a um (coral na sua cama, menta na caminha dele) ----------
const PTS = Array.from({ length: 150 }, (_, i) => { let x = 0, z = 0, k = 0; do { x = CAMA.x0 + 6 + hash(i, 3 + k) * 148; z = CAMA.z0 + 14 + hash(i, 5 + k) * 180; k++; } while (hash(i, 9 + k) > 0.15 + corpo(x, z) && k < 30); return [x, z, 0.5 + 0.9 * corpo(x, z) + 0.5 * hash(i, 7)] as [number, number, number]; }).filter(([x]) => x < CX + 46);
const disco = () => G("discoCheiro", () => { const g = new THREE.CircleGeometry(1, 20); g.rotateX(-Math.PI / 2); return g; });
const mPonto = (c: string) => mat(`mponto${c}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, depthWrite: false, map: pinta("pontoA", 64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.55, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, false, false), alphaTest: 0.02 }));
/** `k` 0..1 = quanto do mapa já se desenhou (ponto a ponto, do travesseiro para os pés) */
export const MapaCheiro: React.FC<{ k: number; t: number; dele?: number; /** [x, z] de onde o mapa irradia (o focinho) */ centro?: [number, number]; tam?: number }> = ({ k, t, dele = 0, centro, tam = 1 }) => (
  <group>
    <Inst g={disco()} m={mPonto(CORAL)} n={PTS.length} sombra={false} ordem={8} f={(i, o) => { const [x, z, r] = PTS[i], em = (centro ? c01(Math.hypot(x - centro[0], z - centro[1]) / 130) : c01((z - CAMA.z0) / 200)) * 0.8 + 0.2 * hash(i, 1), a = c01((k - em) / 0.08); o.position.set(x, lencolY(x, z) + 0.6, z); o.scale.setScalar(tam * a * (2 - a) * r * (3.4 + 0.5 * Math.sin(t * 5 + i))); }} />
    {dele > 0.01 ? <Inst g={disco()} m={mPonto(MENTA)} n={26} sombra={false} ordem={8} f={(i, o) => { const a = hash(i, 2) * 6.28, r = Math.sqrt(hash(i, 4)) * 20; o.position.set(CAMINHA[0] + Math.cos(a) * r, 10.5 - 0.004 * r * r, CAMINHA[2] + Math.sin(a) * r); o.scale.setScalar(c01(dele * 1.4 - hash(i, 6) * 0.4) * (2.2 + 1.5 * hash(i, 8))); }} /> : null}
  </group>
);
export const texturaParede = texParede, texturaPiso = texPiso, materialMadeira = mMad, materialMadeiraS = mMadS;
export const cascaInk = cascaI, TINTA = N.tinta, misturaCor = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), c01(k)).getHexString(), mx = mix;
