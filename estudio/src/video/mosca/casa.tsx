// A casa do Short "mosca": a cozinha bege (ladrilho, rodapé, mesa e cadeiras de madeira clara, bancada com pia e
// torneira, janela com o retângulo de sol, geladeira, porta, lustre), o prato com o pão (terreno poroso em macro),
// o chinelo (sola com sulcos) e a fileira dos vinte amanheceres. Unidade = cm; chão em y = 0; norte = −z.
// Nada aqui é âmbar (cor reservada ao corpo da mosca).
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, hash, mix } from "../papel/base";
import { Cx, G, Inst, Pc, SOL, Seg, bola, casca, cascaI, cil, cor, cx, fbm, liso, mat, pinta } from "./base";

export const PISO = "#EADFC6", PAREDE = "#F2EAD6", TETO = "#F8F2E3", MADEIRA = "#E7D9B8", MADEIRA_S = "#CDBB93", PEDRA = "#F2ECDC", INOX = "#E9E6DB", BRANCO = "#F5F0E3", PELE = "#E6CDA4", BORRACHA = "#5E5348";
export const MESA_Y = 75.5, PRATO: Vec3 = [-40, MESA_Y, 30], PAO_Y = MESA_Y + 0.4 + 1.3; // topo da fatia de pão

// ---------- texturas pintadas ----------
const texPiso = () => pinta("piso", 2048, 2048, (g, r) => {
  g.fillStyle = PISO; g.fillRect(0, 0, 2048, 2048);
  for (let i = 0; i < 70; i++) { const x = r() * 2048, y = r() * 2048, q = 60 + r() * 260, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, `rgba(${r() < 0.5 ? "255,250,235" : "190,170,130"},0.10)`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
  for (let i = 0; i < 26000; i++) { const s = 1 + r() * r() * 7; g.fillStyle = r() < 0.6 ? `rgba(150,124,88,${0.05 + r() * 0.2})` : `rgba(255,251,238,${0.2 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * 2048, r() * 2048, s, s * (0.5 + r() * 0.5), r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "#C9BB9C"; g.lineWidth = 30; g.strokeRect(0, 0, 2048, 2048); g.strokeStyle = "rgba(120,98,70,0.35)"; g.lineWidth = 3; g.strokeRect(16, 16, 2016, 2016);
}, true);
const texPisoRelevo = () => pinta("pisoR", 1024, 1024, (g, r) => {
  g.fillStyle = "#C8C8C8"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { const v = 170 + Math.floor(r() * 70); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * 1024, r() * 1024, 1 + r() * 3, 1 + r() * 3); }
  g.strokeStyle = "#5A5A5A"; g.lineWidth = 15; g.strokeRect(0, 0, 1024, 1024); g.strokeStyle = "#E8E8E8"; g.lineWidth = 4; g.strokeRect(12, 12, 1000, 1000);
}, true, false);
const texMadeira = () => pinta("madeira", 512, 512, (g, r) => {
  g.fillStyle = MADEIRA; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 170; i++) { const x = r() * 512, w = r() * 26 - 13; g.strokeStyle = r() < 0.75 ? `rgba(160,132,92,${0.06 + r() * 0.16})` : `rgba(255,250,232,${0.15 + r() * 0.2})`; g.lineWidth = 0.8 + r() * 2.4; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + w, 170, x - w, 340, x + w * 0.4, 512); g.stroke(); }
  for (let i = 0; i < 3; i++) { const x = r() * 512, y = r() * 512; for (let k = 5; k > 0; k--) { g.strokeStyle = `rgba(150,120,82,${0.1 + 0.03 * k})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, k * 3, k * 6.5, 0, 0, 7); g.stroke(); } }
}, true);
const texParede = () => pinta("parede", 512, 512, (g, r) => {
  g.fillStyle = PAREDE; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? `rgba(170,150,115,${0.03 + r() * 0.07})` : `rgba(255,253,244,${0.15 + r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 2); }
}, true);
const texTeto = () => pinta("teto", 512, 512, (g, r) => {
  g.fillStyle = TETO; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) { g.fillStyle = r() < 0.55 ? `rgba(150,128,96,${0.04 + r() * 0.09})` : `rgba(255,253,244,${0.15 + r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 1 + r() * 3); }
  const gr = g.createRadialGradient(256, 256, 40, 256, 256, 370); gr.addColorStop(0, "rgba(255,252,240,0.22)"); gr.addColorStop(1, "rgba(120,98,70,0.2)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(92,72,50,0.62)"; g.lineWidth = 5; g.strokeRect(0, 0, 512, 512); g.strokeStyle = "rgba(255,252,240,0.6)"; g.lineWidth = 2.5; g.strokeRect(6, 6, 500, 500);
}, true);
const texPao = () => pinta("pao", 1024, 1024, (g, r) => {
  g.fillStyle = "#F2E8CB"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const s = 2 + r() * r() * 22; g.fillStyle = `rgba(${r() < 0.7 ? "196,172,128" : "255,250,232"},${0.12 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, s, s * (0.55 + r() * 0.45), r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(170,146,104,${0.05 + r() * 0.12})`; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
}, true);
const texRotulo = () => pinta("rotulo", 512, 704, (g, r) => {
  g.fillStyle = "#FBF6E8"; g.fillRect(0, 0, 512, 704); g.fillStyle = N.petroleo; g.fillRect(0, 0, 512, 150); g.fillRect(0, 640, 512, 64);
  g.fillStyle = "#FBF6E8"; g.font = "bold 92px sans-serif"; g.textAlign = "center"; g.fillText("BISCOITO", 256, 108);
  g.fillStyle = N.tinta; g.font = "bold 54px sans-serif"; g.fillText("ÁGUA E SAL", 256, 232); g.font = "30px sans-serif"; g.fillText("crocante · 200 g", 256, 280);
  for (let k = 0; k < 3; k++) { const x = 96 + k * 160, y = 400 + (k % 2) * 22; g.fillStyle = "#EAD9AE"; g.strokeStyle = N.tintaL; g.lineWidth = 5; g.beginPath(); g.roundRect(x - 62, y - 62, 124, 124, 16); g.fill(); g.stroke(); g.fillStyle = N.tintaL; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x - 34 + (i % 3) * 34, y - 34 + Math.floor(i / 3) * 34, 4.5, 0, 7); g.fill(); } }
  g.fillStyle = N.tintaL; g.font = "20px sans-serif"; for (let i = 0; i < 5; i++) g.fillText(["ingredientes: farinha de trigo, água,", "sal, fermento e gordura vegetal.", "contém glúten. conservar em local", "seco e fresco. validade no fundo", "da embalagem. indústria brasileira"][i], 256, 520 + i * 24);
  void r;
});
const mMad = () => mat("mad", () => new THREE.MeshStandardMaterial({ map: texMadeira(), roughness: 0.72 }));
const mMadS = () => mat("madS", () => new THREE.MeshStandardMaterial({ map: texMadeira(), color: "#E3D6BC", roughness: 0.8 }));

// ---------- o retângulo de sol: vidraças projetadas no chão pela direção do sol + o feixe no ar ----------
const JAN = { x0: -95, x1: 15, y0: 115, y1: 205, z: -200 };
const VIDROS: [number, number, number, number][] = [[-93, -41.5, 117, 158.5], [-38.5, 13, 117, 158.5], [-93, -41.5, 161.5, 203], [-38.5, 13, 161.5, 203]];
const noChao = (x: number, y: number): Vec3 => [x - (SOL[0] / SOL[1]) * y * -1 - 2 * (SOL[0] / SOL[1]) * y, 0.08, JAN.z - (SOL[2] / SOL[1]) * y];
const geoSol = () => G("solchao", () => {
  const pos: number[] = []; VIDROS.forEach(([a, b, c, d]) => { const p = [noChao(a, c), noChao(b, c), noChao(b, d), noChao(a, d)]; [0, 2, 1, 0, 3, 2].forEach((i) => pos.push(...p[i])); });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
});
const geoFeixe = () => G("feixe", () => {
  const pos: number[] = [];
  VIDROS.forEach(([a, b, c, d]) => { const w: Vec3[] = [[a, c, JAN.z + 1], [b, c, JAN.z + 1], [b, d, JAN.z + 1], [a, d, JAN.z + 1]], f = [noChao(a, c), noChao(b, c), noChao(b, d), noChao(a, d)]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; [w[i], w[j], f[j], w[i], f[j], f[i]].forEach((p) => pos.push(...p)); } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
});
/** onde o feixe de sol passa: fração 0 (na janela) .. 1 (no chão) → ponto no ar */
export const noFeixe = (u: number, v: number, s: number): Vec3 => { const x = mix(JAN.x0 + 3, JAN.x1 - 3, u), y = mix(JAN.y0 + 3, JAN.y1 - 3, v), f = noChao(x, y); return [mix(x, f[0], s), mix(y, f[1], s), mix(JAN.z, f[2], s)]; };
const corVidro = (dia: number) => { const q = Math.round(c01(dia) * 40) / 40; return liso("#" + new THREE.Color("#4B4439").lerp(new THREE.Color("#FFF8DE"), q).getHexString()); };

/** janela (caixilho + vidro) centrada em x = `x`, na parede z = `z` */
const Janela: React.FC<{ x?: number; z?: number; dia: number }> = ({ x = -40, z = -200, dia }) => (
  <group position={[x, 0, z]}>
    <mesh geometry={cx(110, 90, 0.2)} material={corVidro(dia)} position={[0, 160, 0.5]} />
    {[[-58, 112, -53, 208], [53, 112, 58, 208], [-58, 203, 58, 208], [-58, 112, 58, 117]].map(([a, b, c, d], i) => <Cx key={i} a={[a, b, 0]} b={[c, d, 5]} m={cor(BRANCO, 0.6)} k={0.2} />)}
    <Cx a={[-1.5, 117, 0.4]} b={[1.5, 203, 3.4]} m={cor(BRANCO, 0.6)} k={0.15} /><Cx a={[-53, 158.5, 0.4]} b={[53, 161.5, 3.4]} m={cor(BRANCO, 0.6)} k={0.15} />
    <Cx a={[-60, 108, 0]} b={[60, 112, 8]} m={cor(BRANCO, 0.6)} k={0.2} />
  </group>
);
const Cadeira: React.FC<{ p: Vec3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cx a={[-20, 43, -20]} b={[20, 46, 20]} m={mMad()} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cx key={i} a={[a * 18.2 - 1.8, 0, b * 18.2 - 1.8]} b={[a * 18.2 + 1.8, b > 0 ? 88 : 43, b * 18.2 + 1.8]} m={mMad()} k={0.1} />)}
    <Cx a={[-17, 60, 17.4]} b={[17, 67, 19.2]} m={mMad()} k={0.1} /><Cx a={[-17, 76, 17.4]} b={[17, 85, 19.2]} m={mMad()} k={0.1} />
    {[-1, 1].map((a) => <Cx key={a} a={[a * 18.2 - 1, 18, -17]} b={[a * 18.2 + 1, 21, 17]} m={mMad()} k={0.08} />)}
  </group>
);
const geoPrato = () => G("prato", () => new THREE.LatheGeometry([[0, 0], [6, 0], [7.6, 0.3], [10.6, 1.3], [11.1, 1.5], [11.1, 1.75], [10.3, 1.65], [7.3, 0.62], [6, 0.4], [0, 0.4]].map(([x, y]) => new THREE.Vector2(x, y)), 64));
const geoTorneira = () => G("torneira", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-40, 92, -193], [-40, 110, -193], [-40, 121, -191], [-40, 124, -184], [-40, 120, -178], [-40, 113.5, -176.5]].map((p) => new THREE.Vector3(...p))), 60, 1.15, 14, false));
export const BICA: Vec3 = [-40, 113, -176.5]; // a boca da torneira (de onde a gota cai)
const MIG_G: [number, number, number][] = [[-136.6, 134, 0.5], [-143.2, 122, 0.3], [-143.4, 96, 0.42], [-136.2, 80, 0.6], [-142.8, 66, 0.34], [-135.8, 50, 0.5], [-142.2, 30, 0.38], [-136.6, 6, 0.55], [-131, -26, 0.4], [-127, -52, 0.5], [-143.3, 178, 0.45], [-136.4, 192, 0.3], [-142.6, 160, 0.36], [-104, -70, 0.5], [-92, -96, 0.4], [-80, -108, 0.55]];
const geoMigalha = () => G("migalha", () => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.72 + 0.5 * hash(Math.round(p.getX(i) * 50) + Math.round(p.getY(i) * 31), Math.round(p.getZ(i) * 17)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); } g.computeVertexNormals(); return g; });

export type CozinhaP = { dia?: number; sol?: number; feixe?: number; embalagem?: boolean; children?: React.ReactNode };
/** a cozinha inteira. `dia` = brilho da janela (1 = manhã, 0 = noite); `sol` = retângulo de sol no chão; `feixe` = feixe no ar */
export const Cozinha: React.FC<CozinhaP> = ({ dia = 1, sol = 1, feixe = 0, embalagem = true, children }) => {
  const piso = mat("mpiso", () => { const a = texPiso().clone(), b = texPisoRelevo().clone(); [a, b].forEach((t) => { t.repeat.set(10, 520 / 30); t.needsUpdate = true; }); return new THREE.MeshStandardMaterial({ map: a, bumpMap: b, bumpScale: 0.7, roughness: 0.72 }); });
  const parede = (rx: number, ry: number) => mat(`mpar${rx}_${ry}`, () => { const a = texParede().clone(); a.repeat.set(rx, ry); a.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: a, roughness: 1 }); });
  const mad = mMad(), madS = mMadS(), branco = cor(BRANCO, 0.5), inox = cor(INOX, 0.3), pedra = cor(PEDRA, 0.5), rod = cor("#F6F0E0", 0.6);
  return (
    <group>
      <mesh geometry={G("chao", () => new THREE.PlaneGeometry(300, 520))} material={piso} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 60]} receiveShadow />
      <mesh geometry={G("teto", () => new THREE.PlaneGeometry(300, 520))} material={mat("mteto2", () => { const a = texTeto().clone(); a.repeat.set(5, 26 / 3); a.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: a, color: "#FFFBEF", roughness: 1 }); })} rotation={[Math.PI / 2, 0, 0]} position={[0, 260, 60]} receiveShadow />
      <mesh geometry={G("parN", () => new THREE.PlaneGeometry(300, 260))} material={parede(5, 4)} position={[0, 130, -200]} receiveShadow />
      <mesh geometry={G("parN", () => new THREE.PlaneGeometry(300, 260))} material={parede(5, 4)} position={[0, 130, 320]} rotation={[0, Math.PI, 0]} receiveShadow />
      <mesh geometry={G("parL", () => new THREE.PlaneGeometry(520, 260))} material={parede(8, 4)} position={[-150, 130, 60]} rotation={[0, Math.PI / 2, 0]} receiveShadow />
      <mesh geometry={G("parL", () => new THREE.PlaneGeometry(520, 260))} material={parede(8, 4)} position={[150, 130, 60]} rotation={[0, -Math.PI / 2, 0]} receiveShadow />
      {/* rodapés */}
      <Cx a={[-150, 0, -140]} b={[-148.2, 9, 320]} m={madS} k={0.14} /><Cx a={[-150, 9, -140]} b={[-148.7, 10.6, 320]} m={mad} k={0.1} /><Cx a={[-150, 0, -140]} b={[-147.7, 1.4, 320]} m={mad} k={0.08} />
      <Cx a={[-150, 0, 318.5]} b={[150, 8, 320]} m={rod} k={0.1} /><Cx a={[148.5, 0, -134]} b={[150, 8, 36]} m={rod} k={0.1} /><Cx a={[148.5, 0, 134]} b={[150, 8, 320]} m={rod} k={0.1} />
      {/* armário da bancada, portas, puxadores, tampo com a cuba da pia */}
      <Cx a={[-150, 0, -200]} b={[72, 10, -146]} m={cor(MADEIRA_S, 0.9)} /><Cx a={[-150, 10, -200]} b={[72, 88, -140]} m={mad} />
      {[[-148, -94], [-92, -38], [-36, 18], [20, 70]].map(([a, b], i) => <group key={i}><Cx a={[a, 13, -140]} b={[b, 85, -138.4]} m={mad} k={0.1} /><Cx a={[b - 16, 79, -138.4]} b={[b - 4, 80.3, -137]} m={inox} k={0.06} /></group>)}
      <Cx a={[-150, 88, -200]} b={[-65, 92, -137]} m={pedra} /><Cx a={[-15, 88, -200]} b={[74, 92, -137]} m={pedra} /><Cx a={[-65, 88, -200]} b={[-15, 92, -190]} m={pedra} k={0.08} /><Cx a={[-65, 88, -146]} b={[-15, 92, -137]} m={pedra} k={0.08} />
      <Cx a={[-65, 74, -190]} b={[-15, 75, -146]} m={inox} k={0} />{[[-65, -190, -64, -146], [-16, -190, -15, -146], [-65, -190, -15, -189], [-65, -147, -15, -146]].map(([a, b, c, d], i) => <Cx key={i} a={[a, 75, b]} b={[c, 90.5, d]} m={inox} k={0} />)}
      <Pc g={geoTorneira()} m={inox} k={casca(0.14)} /><Pc g={cil(2.4, 2.8, 2.4, 20)} m={inox} k={casca(0.12)} p={[-40, 93.2, -193]} /><Pc g={cil(0.7, 0.7, 6, 10)} m={inox} k={casca(0.1)} p={[-36, 97, -193]} r={[0, 0, -0.5]} />
      <Janela dia={dia} />
      <Cx a={[25, 140, -200]} b={[72, 215, -168]} m={mad} /><Cx a={[26.5, 142, -168]} b={[47.8, 213, -166.6]} m={mad} k={0.1} /><Cx a={[49.2, 142, -168]} b={[70.5, 213, -166.6]} m={mad} k={0.1} />
      {/* fruteira na bancada */}
      <Pc g={G("fruteira", () => new THREE.LatheGeometry([[0, 0], [5, 0], [6, 0.6], [11, 5.5], [11.6, 6], [10.8, 6.1], [5.6, 1.2], [0, 1]].map(([x, y]) => new THREE.Vector2(x, y)), 40))} m={cor("#EFE7D3", 0.4)} k={casca(0.12)} p={[42, 92, -168]} />
      {[[38.5, 97.8, -169, "#DAD4A8"], [45.5, 97.6, -167, "#E2CCA4"], [42, 98.4, -172, "#CEC89C"], [42.5, 102.5, -168.5, "#DDD3AC"]].map(([x, y, z, c], i) => <Pc key={i} g={bola(20)} m={cor(c as string, 0.5)} k={casca(0.035)} p={[x as number, y as number, z as number]} s={3.9} />)}
      {/* geladeira */}
      <Cx a={[78, 0, -200]} b={[148, 185, -134]} m={branco} k={0.16} /><Cx a={[79, 2, -134]} b={[147, 118, -131]} m={branco} k={0.14} /><Cx a={[79, 121, -134]} b={[147, 184, -131]} m={branco} k={0.14} />
      <Cx a={[84, 58, -131]} b={[86.4, 110, -128]} m={inox} k={0.1} /><Cx a={[84, 128, -131]} b={[86.4, 172, -128]} m={inox} k={0.1} />
      {/* porta (parede leste) */}
      <Cx a={[146, 0, 34]} b={[150, 214, 40]} m={rod} /><Cx a={[146, 0, 130]} b={[150, 214, 136]} m={rod} /><Cx a={[146, 210, 34]} b={[150, 216, 136]} m={rod} />
      <Cx a={[147.6, 0, 40]} b={[149.4, 210, 130]} m={mad} /><Cx a={[147, 18, 50]} b={[147.6, 98, 120]} m={madS} k={0.1} /><Cx a={[147, 108, 50]} b={[147.6, 196, 120]} m={madS} k={0.1} /><Pc g={bola(16)} m={inox} k={casca(0.035)} p={[145.4, 100, 123]} s={2.2} />
      {/* mesa e cadeiras */}
      <Cx a={[-128, 72, -10]} b={[20, MESA_Y, 70]} m={mad} k={0.14} />
      {[[-123, -6, 15, -4], [-123, 64, 15, 66], [-123, -6, -121, 66], [13, -6, 15, 66]].map(([a, b, c, d], i) => <Cx key={i} a={[a, 63, b]} b={[c, 72, d]} m={madS} k={0.1} />)}
      {[[-127, -9], [-127, 61], [12, -9], [12, 61]].map(([x, z], i) => <Cx key={i} a={[x, 0, z]} b={[x + 7, 72, z + 7]} m={mad} k={0.12} />)}
      <Cadeira p={[-40, 0, 108]} /><Cadeira p={[50, 0, 30]} ry={Math.PI / 2} />
      {/* lustre, lixeira */}
      <Pc g={cil(7, 7, 1.6, 28)} m={cor("#F1EADA", 0.6)} k={casca(0.1)} p={[-40, 259.2, 30]} />
      <Pc g={G("plafon", () => new THREE.SphereGeometry(13, 36, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2))} m={cor("#FBF7EC", 0.35)} k={casca(0.14)} p={[-58, 260, 236]} s={[1, 0.5, 1]} /><Pc g={cil(14.5, 14.5, 1.4, 36)} m={cor("#E5DDCB", 0.5)} k={casca(0.1)} p={[-58, 259.3, 236]} />
      {[-112, 10, 122].map((x) => <Cx key={x} a={[x - 4.5, 252.5, -200]} b={[x + 4.5, 260, 320]} m={mad} k={0.14} />)}
      {[5.5, 9.6, 13.6].map((rr, i) => <Pc key={rr} g={G(`aba${i}`, () => { const g = new THREE.TorusGeometry(rr, 0.16, 6, 56); g.rotateX(Math.PI / 2); return g; })} m={liso("#B9A98A")} p={[-40, 188 + [9.3, 6.2, 2.7][i], 30]} sombra={false} />)}
      <mesh geometry={G("halo", () => new THREE.CircleGeometry(17, 48))} material={mat("mhalo", () => new THREE.MeshBasicMaterial({ map: pinta("halo", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 8, 128, 128, 128); gr.addColorStop(0, "rgba(255,250,225,1)"); gr.addColorStop(0.35, "rgba(255,244,205,0.5)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, false), transparent: true, depthWrite: false, side: THREE.DoubleSide }))} rotation={[Math.PI / 2, 0, 0]} position={[-40, 190.2, 30]} renderOrder={6} />
      <Pc g={bola(20)} m={liso("#FFF8DC")} k={casca(0.12)} p={[-40, 191.5, 30]} s={3.4} sombra={false} /><Pc g={cil(1.6, 1.6, 4, 14)} m={cor("#CFC7B2", 0.5)} k={casca(0.08)} p={[-40, 196.5, 30]} />
      <Seg a={[-40, 260, 30]} b={[-40, 200, 30]} r={0.8} m={cor(N.tintaL, 0.8)} junta={false} sombra={false} />
      <Pc g={G("lustre", () => new THREE.LatheGeometry([[2, 12], [6, 10.4], [14, 3.4], [18.4, 0], [17.4, 0], [13.4, 2.8], [5.4, 9.4], [2, 11]].map(([x, y]) => new THREE.Vector2(x, y)), 48))} m={mat("mlustre", () => new THREE.MeshStandardMaterial({ color: "#EADFC6", roughness: 0.6, side: THREE.DoubleSide }))} k={casca(0.16)} p={[-40, 188, 30]} />
      <Pc g={cil(13, 11, 34, 28)} m={cor("#DDD6C4", 0.6)} k={casca(0.14)} p={[116, 17, 222]} /><Pc g={cil(13.6, 13.6, 2, 28)} m={cor("#CFC7B2", 0.5)} k={casca(0.12)} p={[116, 35, 222]} />
      {/* embalagem caída perto do armário (o rótulo que a mosca não consegue ler) */}
      {embalagem ? <group position={[-85, 0, -125]} rotation={[0, 0.2, 0]}><Pc g={cx(16, 22, 6)} m={[cor("#F3ECD9", 0.7), cor("#F3ECD9", 0.7), cor("#E9E0C9", 0.7), cor("#E9E0C9", 0.7), mat("mrot", () => new THREE.MeshStandardMaterial({ map: texRotulo(), roughness: 0.6 })), cor("#F3ECD9", 0.7)]} k={casca(0.1)} p={[0, 11, 0]} /></group> : null}
      {/* migalhas no chão */}
      <Inst g={geoMigalha()} m={cor("#DCC9A0", 1)} k={cascaI(0.035)} n={190} f={(i, o) => {
        const gr = MIG_G[i]; if (gr) { o.position.set(gr[0], gr[2] * 0.55, gr[1]); o.scale.setScalar(gr[2]); } else { const s = 0.05 + 0.16 * hash(i, 3) ** 2; o.position.set(-148 + 80 * hash(i, 5) ** 1.5, s * 0.5, -120 + 330 * hash(i, 7)); o.scale.setScalar(s); }
        o.rotation.set(hash(i, 9) * 6, hash(i, 11) * 6, 0); }} />
      {/* o retângulo de sol no chão e o feixe no ar */}
      {sol > 0.01 ? <mesh geometry={geoSol()} material={mat(`msol${Math.round(sol * 30)}`, () => new THREE.MeshBasicMaterial({ color: "#FFF7DA", transparent: true, opacity: 0.55 * sol, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }))} renderOrder={3} /> : null}
      {feixe > 0.01 ? <mesh geometry={geoFeixe()} material={mat(`mfeixe${Math.round(feixe * 30)}`, () => new THREE.MeshBasicMaterial({ color: "#FFF8E0", transparent: true, opacity: 0.12 * feixe, depthWrite: false, side: THREE.DoubleSide }))} renderOrder={20} /> : null}
      {children}
    </group>
  );
};

// ---------- o prato com o pão: fatia + terreno poroso em macro (com a cratera da saliva) ----------
const LT = 7, NT = 230;
const geoTerreno = () => G("terreno", () => {
  const g = new THREE.PlaneGeometry(LT, LT, NT, NT); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, n = p.count, base = new Float32Array(n), occ = new Float32Array(n), poros = Array.from({ length: 190 }, (_, i) => { const r = 0.06 + 0.3 * hash(i, 41) ** 2; return [(hash(i, 43) - 0.5) * 6.4, (hash(i, 47) - 0.5) * 6.4, r]; });
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), z = p.getZ(i), f = c01((LT / 2 - Math.max(Math.abs(x), Math.abs(z))) / 0.7); let h = 0.085 * fbm(x * 2.1 + 3, z * 2.1) + 0.04 * fbm(x * 7.3, z * 7.3 + 2) + 0.012 * fbm(x * 23, z * 23), o = 0;
    for (const [px, pz, r] of poros) { const d = Math.hypot(x - px, z - pz); if (d < r) { const k = 1 - c01((d - 0.3 * r) / (0.7 * r)); const s = k * k * (3 - 2 * k); h -= 0.62 * r * s; o += s * r * 3.2; } }
    base[i] = h * f * f * (3 - 2 * f); occ[i] = c01(o) * f; p.setY(i, base[i]);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.userData = { base, occ, chave: "" }; return g;
});
/** aplica a cratera (raio R, fundura D) em volta de (cx, cz) no terreno e escurece os poros */
const esculpe = (g: THREE.BufferGeometry, cxz: [number, number], R: number, D: number) => {
  const chave = `${R.toFixed(3)}_${D.toFixed(3)}`; if (g.userData.chave === chave) return; g.userData.chave = chave;
  const p = g.attributes.position, col = g.attributes.color, { base, occ } = g.userData as { base: Float32Array; occ: Float32Array };
  for (let i = 0; i < p.count; i++) {
    const d = Math.hypot(p.getX(i) - cxz[0], p.getZ(i) - cxz[1]); let y = base[i], m = 0;
    if (R > 0.001 && d < R * 1.7) { const k = 1 - c01((d - 0.3 * R) / (0.75 * R)), s = k * k * (3 - 2 * k); y = mix(y, -D, s) + 0.12 * D * Math.exp(-(((d - R * 1.05) / (R * 0.22)) ** 2)); m = c01(1.25 - d / (R * 1.25)); }
    p.setY(i, y); const v = 1 - 0.42 * occ[i] - 0.2 * m; col.setXYZ(i, v, v * (1 - 0.03 * occ[i]), v * (1 - 0.1 * occ[i] - 0.06 * m));
  }
  p.needsUpdate = true; col.needsUpdate = true; g.computeVertexNormals();
};
const geoFatia = () => G("fatia", () => {
  const s = new THREE.Shape(), q = 4.8; s.moveTo(-q, -q + 1); s.quadraticCurveTo(-q, -q, -q + 1, -q); s.lineTo(q - 1, -q); s.quadraticCurveTo(q, -q, q, -q + 1); s.lineTo(q, q - 2.2); s.bezierCurveTo(q + 0.9, q - 1.2, q + 0.4, q + 0.6, q - 1.6, q); s.bezierCurveTo(1.6, q + 0.5, -1.6, q + 0.5, -q + 1.6, q); s.bezierCurveTo(-q - 0.4, q + 0.6, -q - 0.9, q - 1.2, -q, q - 2.2); s.lineTo(-q, -q + 1);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: false, curveSegments: 14 }); g.rotateX(-Math.PI / 2); return g;
});
/** `cratera` = [raio, fundura] da poça em volta de `em` (coordenadas do terreno, cm a partir do centro da fatia) */
export const PratoPao: React.FC<{ cratera?: [number, number]; em?: [number, number]; children?: React.ReactNode }> = ({ cratera = [0, 0], em = [0, 0], children }) => {
  const t = geoTerreno(), miolo = mat("mmiolo", () => { const a = texPao().clone(); a.repeat.set(1, 1); a.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: a, vertexColors: true, roughness: 1 }); });
  React.useLayoutEffect(() => esculpe(t, em, cratera[0], cratera[1]));
  return (
    <group position={PRATO}>
      <Pc g={geoPrato()} m={cor("#F7F3E8", 0.35)} k={casca(0.08)} />
      <group position={[0, 0.4, 0]}>
        <Pc g={geoFatia()} m={[mat("mfatia", () => new THREE.MeshStandardMaterial({ map: texPao(), roughness: 1 })), cor("#CDB78D", 1)]} k={casca(0.05)} />
        <mesh geometry={t} material={miolo} position={[0, 1.3 + 0.012, 0]} castShadow receiveShadow />
        <group position={[0, 1.3, 0]}>{children}</group>
      </group>
    </group>
  );
};

// ---------- o chinelo: sola de borracha com sulcos (vista de baixo), pé ou mão por cima ----------
const CONT: [number, number][] = [[0, 13.5], [2.8, 13.2], [4.2, 11.5], [4.4, 8], [4.0, 3], [4.3, -2], [5.1, -7], [5.2, -10.5], [4.2, -12.8], [2.2, -13.5], [0, -13.6], [-2.6, -13.5], [-4.6, -12.5], [-5.4, -10], [-5.2, -6], [-4.4, -1], [-4.2, 4], [-4.5, 8.5], [-4.2, 11.6], [-2.8, 13.2]];
const contorno = () => new THREE.CatmullRomCurve3(CONT.map(([x, z]) => new THREE.Vector3(x, 0, z)), true).getPoints(120);
const dentro = (x: number, z: number, pts: THREE.Vector3[], folga: number) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if (a.z > z !== b.z > z && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) c = !c; } if (!c) return false; return pts.every((p) => Math.hypot(p.x - x, p.z - z) > folga); };
const SULCOS = (() => { let v: [number, number, number][] | null = null; return () => { if (!v) { const pts = contorno(); v = []; for (let iz = 0; iz < 27; iz++) for (let ix = 0; ix < 11; ix++) { const z = -12.6 + iz * 0.97, x = -5.2 + ix * 1.04 + (iz % 2) * 0.0; if (dentro(x, z, pts, 0.55) && Math.hypot(x / 2.5, (z - 2.5) / 1.5) > 1.1) v.push([x, z, (ix + iz) % 2 ? 0.62 : -0.62]); } } return v; }; })();
export const Chinelo: React.FC<{ p: Vec3; r?: Vec3; pe?: boolean; mao?: boolean; ordem?: THREE.EulerOrder }> = ({ p, r = [0, 0, 0], pe = false, mao = false }) => {
  const sola = G("sola", () => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(contorno().map((q) => new THREE.Vector2(q.x, -q.z))), { depth: 1.6, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; });
  const aro = G("solaaro", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(contorno().map((q) => new THREE.Vector3(q.x * 0.965, -0.1, q.z * 0.985)), true), 160, 0.2, 8, true));
  const s = SULCOS(), pele = cor(PELE, 0.8);
  return (
    <group position={p} rotation={r}>
      <Pc g={sola} m={cor(BORRACHA, 0.95)} k={casca(0.07)} />
      <Pc g={aro} m={cor("#716458", 0.9)} k={casca(0.035)} />
      <Inst g={cx(1.42, 0.3, 0.3)} m={cor("#75685B", 0.9)} k={cascaI(0.03)} n={s.length} f={(i, o) => { o.position.set(s[i][0], -0.14, s[i][1]); o.rotation.set(0, s[i][2], 0); }} />
      <Pc g={cil(1, 1, 0.16, 36)} m={cor("#6B5F53", 0.8)} k={casca(0.03)} p={[0, -0.08, 2.5]} s={[2.3, 1, 1.3]} />
      {[-0.7, 0, 0.7].map((x) => <Pc key={x} g={cx(0.16, 0.1, 1.5)} m={cor("#85776A", 0.8)} p={[x, -0.2, 2.5]} sombra={false} />)}
      {pe ? [-1, 1].map((a) => <Pc key={a} g={G(`tira${a}`, () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.8, -6.6), new THREE.Vector3(a * 3.4, 6.9, -3.5), new THREE.Vector3(a * 4.25, 0.6, 3.4)), 24, 0.48, 10, false))} m={cor("#7A6C5E", 0.8)} k={casca(0.03)} />) : null}
      {pe ? <>
        <Pc g={bola(28)} m={pele} k={casca(0.045)} p={[0, 3.2, 1.4]} s={[4.2, 2.3, 10.2]} /><Pc g={bola(22)} m={pele} k={casca(0.045)} p={[0, 4.6, 8.6]} s={[3.6, 3.6, 4.4]} />
        {[-3.4, -1.7, -0.1, 1.5, 3.0].map((x, i) => <Pc key={i} g={bola(14)} m={pele} k={casca(0.04)} p={[x, 2.5 - 0.12 * i, -9.6 + 0.45 * i * (i - 1) * 0.5]} s={[i ? 0.78 : 1.15, i ? 0.72 : 0.95, i ? 1.5 : 1.9]} />)}
        <Seg a={[0, 5, 9]} b={[0, 52, 11]} r={3.5} r2={4.6} m={pele} k={casca(0.05)} junta={false} />
      </> : null}
      {mao ? <>
        {[0, 1, 2, 3].map((i) => <group key={i} position={[-4.4, 0.5, 4.5 + i * 2.25]} rotation={[0, 0, 0.5]}><Pc g={G("dedo", () => { const g = new THREE.CapsuleGeometry(0.95, 3.6, 6, 14); g.rotateZ(Math.PI / 2); return g; })} m={pele} k={casca(0.06)} p={[0.4, -0.6, 0]} /></group>)}
        <group position={[4.3, 0.4, 6]} rotation={[0, 0.3, -0.5]}><Pc g={G("dedao", () => { const g = new THREE.CapsuleGeometry(1.15, 3.2, 6, 14); g.rotateZ(Math.PI / 2); return g; })} m={pele} k={casca(0.06)} p={[-0.5, -0.6, 0]} /></group>
        <Pc g={bola(20)} m={pele} k={casca(0.07)} p={[0, 3.4, 9]} s={[5.2, 2.6, 5.6]} /><Seg a={[0, 3.6, 12]} b={[2, 22, 44]} r={3.4} r2={4.2} m={pele} k={casca(0.07)} />
      </> : null}
    </group>
  );
};

// ---------- a fileira dos vinte amanheceres: a mesma janela vinte vezes numa parede comprida ----------
export const FILEIRA = { n: 20, passo: 128 };
export const Fileira: React.FC<{ aceso?: number; forca?: number; base?: number }> = ({ aceso = -1, forca = 1, base = 0 }) => {
  const L = FILEIRA.n * FILEIRA.passo + 1000, xm = L / 2 - 800, pedra = cor(PEDRA, 0.5);
  return (
    <group>
      <mesh geometry={G("fchao", () => new THREE.PlaneGeometry(L, 600))} material={cor(PISO, 0.8)} rotation={[-Math.PI / 2, 0, 0]} position={[xm, 0, 100]} receiveShadow />
      <mesh geometry={G("fpar", () => new THREE.PlaneGeometry(L, 260))} material={cor(PAREDE, 1)} position={[xm, 130, -200]} receiveShadow />
      <mesh geometry={G("fteto", () => new THREE.PlaneGeometry(L, 600))} material={cor(TETO, 1)} rotation={[Math.PI / 2, 0, 0]} position={[xm, 260, 100]} />
      <Cx a={[-800, 0, -200]} b={[L - 800, 10, -146]} m={cor(MADEIRA_S, 0.9)} k={0} /><Cx a={[-800, 10, -200]} b={[L - 800, 88, -140]} m={mMad()} k={0.12} /><Cx a={[-800, 88, -200]} b={[L - 800, 92, -137]} m={pedra} k={0.12} />
      {Array.from({ length: FILEIRA.n }, (_, i) => { const x = i * FILEIRA.passo, on = i === aceso ? forca : 0; /* x = 0 → a janela da cozinha (centro em −40) */ return (
        <group key={i}>
          <Janela x={x - 40} dia={Math.max(on, base)} />
          <Cx a={[x - 103, 13, -140]} b={[x - 41, 85, -138.4]} m={mMad()} k={0.1} /><Cx a={[x - 39, 13, -140]} b={[x + 23, 85, -138.4]} m={mMad()} k={0.1} />
          {on > 0.02 ? <group position={[x, 0, 0]}>
            <mesh geometry={geoFeixe()} material={mat(`mfx${Math.round(on * 20)}`, () => new THREE.MeshBasicMaterial({ color: "#FFF8E0", transparent: true, opacity: 0.11 * on, depthWrite: false, side: THREE.DoubleSide }))} renderOrder={20} />
            <mesh geometry={geoSol()} material={mat(`msx${Math.round(on * 20)}`, () => new THREE.MeshBasicMaterial({ color: "#FFF7DA", transparent: true, opacity: 0.6 * on, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }))} renderOrder={3} />
            <pointLight color="#FFF4D2" position={[-40, 150, -150]} intensity={40000 * on} distance={520} decay={2} />
          </group> : null}
        </group>); })}
    </group>
  );
};
export const poeiraGeo = () => bola(8);
export { liso };
