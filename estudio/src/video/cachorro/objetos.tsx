// Objetos de apoio do Short "cachorro": trajetória e X (L03), nariz humano (L06), scanner (L11), cabeça em fatia com o
// cérebro (L12), coroa e pó (L13–L14), o abraço em linha coral (L18) e fumaça coral em coluna.
// CORAL só no cheiro de você (fios, mancha, área do prazer ligada ao seu cheiro, abraço). Nada aqui é menta.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, hash, mix } from "../papel/base";
import { Cx, G, Inst, Pc, Seg, bola, casca, cil, cor, cx, liso, mat, pinta } from "../mosca/base";
import { CARAMELO, CARAMELO_S, CREME, FOCINHO } from "./cao";
import { CORAL, materialMadeiraS, texturaParede } from "./quarto";

const V = (p: Vec3) => new THREE.Vector3(...p);
const kb = (s: number) => casca(Math.max(0.02, Math.round(420 / s) / 1000));

// ---------- L03: a trajetória tracejada e o X ----------
/** tracejado de nanquim ao longo de `pts` (amostrados de ~4 em 4 cm); `ate` 0..1 = até onde já foi desenhado */
export const Trajetoria: React.FC<{ pts: Vec3[]; ate: number; larg?: number }> = ({ pts, ate, larg = 3.4 }) => {
  const n = pts.length - 1, fim = Math.max(1, Math.min(n, Math.round(ate * n))), a = pts[Math.max(0, fim - 2)], b = pts[fim];
  return (
    <group>
      <Inst g={cx(1, 0.5, 1)} m={liso(N.tinta)} n={n} sombra={false} f={(i, o) => { const p = pts[i], q = pts[i + 1], on = i < fim && i % 4 < 2; o.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); o.rotation.set(0, Math.atan2(q[0] - p[0], q[2] - p[2]), 0); o.scale.set(on ? larg : 0, 1, on ? Math.hypot(q[0] - p[0], q[2] - p[2]) * 1.05 : 0); }} />
      <group position={b} rotation={[0, Math.atan2(b[0] - a[0], b[2] - a[2]), 0]}><Pc g={G("setaTraj", () => { const g = new THREE.ConeGeometry(1, 1, 3); g.rotateX(Math.PI / 2); g.scale(1, 0.12, 1); return g; })} m={liso(N.tinta)} s={[larg * 2.6, 4, larg * 3.4]} sombra={false} /></group>
    </group>
  );
};
/** o X de nanquim que cai sobre a caminha: `k` 0 = no alto … 1 = bateu */
export const Xis: React.FC<{ p: Vec3; k: number; tam?: number }> = ({ p, k, tam = 62 }) => k <= 0 ? null : (
  <group position={[p[0], p[1] + 160 * (1 - k) ** 2, p[2]]} scale={1 + 0.9 * (1 - k)}>
    {[-1, 1].map((s) => <Pc key={s} g={cx(1, 1, 1)} m={liso(N.tinta)} r={[0, s * Math.PI / 4, 0]} s={[tam, 1.2, tam * 0.13]} sombra={false} />)}
  </group>
);

// ---------- L06: nariz humano (bege, simples; nenhum rosto) ----------
export const PELE = "#EBD3AB", PELE_S = "#D2B488";
/** nariz humano só (nenhum rosto): uma peça em cunha (ponte fina em cima, ponta larga embaixo), asas e narinas. Frente = +z */
const narizGeo = () => G("narizHumano", () => {
  const g = new THREE.SphereGeometry(1, 44, 40), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = (y + 1) / 2;
    const w = 1.15 + 1.25 * (1 - t) ** 1.6, d = 1.0 + 3.3 * Math.exp(-(((t - 0.24) / 0.2) ** 2)) + 0.9 * (1 - t);
    p.setXYZ(i, x * w, y * 4.6 + 1.4, (z > 0 ? z * d : z * 0.5) - 0.4 + 0.5 * Math.exp(-(((t - 0.24) / 0.2) ** 2))); }
  g.computeVertexNormals(); return g;
});
export const NarizHumano: React.FC = () => {
  const m = cor(PELE, 0.7), ms = cor(PELE_S, 0.8);
  return (
    <group>
      <Pc g={narizGeo()} m={m} k={casca(0.11)} />
      {[-1, 1].map((s) => <Pc key={s} g={bola(24)} m={m} k={kb(12)} p={[s * 1.85, -1.25, 0.75]} r={[0, s * 0.3, s * 0.2]} s={[1.3, 1.25, 1.75]} />)}
      {[-1, 1].map((s) => <Pc key={`n${s}`} g={bola(16)} m={liso("#5E4230")} p={[s * 1.02, -2.62, 1.5]} r={[0.25, s * 0.5, 0]} s={[0.62, 0.34, 0.95]} sombra={false} />)}
      {[-1, 1].map((s) => <Pc key={`v${s}`} g={bola(10)} m={ms} p={[s * 2.55, -1.75, 0.2]} r={[0, 0, s * 0.5]} s={[0.22, 1.0, 0.8]} sombra={false} />)}
      <Pc g={bola(10)} m={liso("#FFF8E6", 0.7)} p={[-0.5, -0.1, 3.72]} r={[0, 0, 0.3]} s={[0.42, 0.75, 0.12]} sombra={false} />
    </group>
  );
};

// ---------- L11: o scanner de ressonância ----------
const texTubo = () => pinta("ctubo", 512, 256, (g, r) => { g.fillStyle = "#EFE3C8"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? `rgba(160,134,92,${0.03 + r() * 0.05})` : `rgba(255,253,244,${0.1 + r() * 0.16})`; g.fillRect(r() * 512, r() * 256, 2 + r() * 9, 1 + r() * 2); } }, true);
/** eixo do tubo em z; centro do túnel em y = 95; a mesa entra pelo lado +z */
export const Scanner: React.FC<{ anel: number; luz?: number }> = ({ anel, luz = 1 }) => {
  const corpo = G("scannerCorpo", () => { const pts = [[36, 62], [36, -62], [41, -67], [86, -67], [94, -59], [94, 59], [86, 67], [41, 67], [36, 62]].map(([r, y]) => new THREE.Vector2(r, y)); const g = new THREE.LatheGeometry(pts, 72); g.rotateX(Math.PI / 2); return g; });
  const mt = mat("mscanner", () => new THREE.MeshStandardMaterial({ map: texTubo(), roughness: 0.55, side: THREE.DoubleSide }));
  return (
    <group>
      <group position={[0, 95, 0]}>
        <Pc g={corpo} m={mt} k={casca(0.5)} />
        {[-67.5, 67.5].map((z) => <Pc key={z} g={G("scannerAro", () => new THREE.TorusGeometry(40, 2.2, 14, 72))} m={cor("#D2BE96", 0.5)} k={casca(0.25)} p={[0, 0, z]} />)}
        {[-1, 1].map((s) => <Pc key={s} g={cx(10, 3, 1.4)} m={cor("#C9B48A", 0.5)} k={casca(0.2)} p={[s * 62, 52, -67.6]} />)}
        <Pc g={cil(4.2, 4.2, 1.6, 24)} m={liso("#FFF3C4")} k={casca(0.2)} r={[Math.PI / 2, 0, 0]} p={[70, 40, -67.6]} sombra={false} />
        {/* o anel de leitura: uma faixa de luz creme que corre por dentro do túnel */}
        <Pc g={G("scannerAnel", () => new THREE.TorusGeometry(34.6, 1.7, 12, 72))} m={liso("#FFF3C4")} p={[0, 0, anel]} sombra={false} />
        <Pc g={G("scannerHalo", () => { const g = new THREE.CylinderGeometry(35.2, 35.2, 13, 72, 1, true); g.rotateX(Math.PI / 2); return g; })} m={mat("mhalo", () => new THREE.MeshBasicMaterial({ color: "#FFF3C4", transparent: true, opacity: 0.38, side: THREE.BackSide, depthWrite: false }))} p={[0, 0, anel]} sombra={false} />
        <pointLight position={[0, 6, anel]} intensity={luz * 5200} distance={90} decay={2} color="#FFF1CC" />
      </group>
      <Cx a={[-78, 0, -64]} b={[78, 7, 64]} m={cor("#D8C7A2", 0.7)} k={0.4} />
      {/* a mesa e o pedestal */}
      <Cx a={[-21, 55, -58]} b={[21, 62, 190]} m={cor("#F4EBD6", 0.6)} k={0.3} />
      <Cx a={[-17, 62, -40]} b={[17, 63.4, 176]} m={cor("#DCCBA6", 0.9)} k={0.2} />
      <Cx a={[-15, 0, 84]} b={[15, 55, 176]} m={cor("#E3D5B6", 0.7)} k={0.35} />
    </group>
  );
};
/** sala do exame: piso claro, parede do fundo e lateral (bege), com sombra */
export const Sala: React.FC<{ fundoZ?: number; ladoX?: number }> = ({ fundoZ = 260, ladoX = 240 }) => {
  const par = mat("msalapar", () => { const a = texturaParede().clone(); a.repeat.set(5, 3); a.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: a, roughness: 1 }); });
  const piso = mat("msalapiso", () => new THREE.MeshStandardMaterial({ roughness: 0.8, map: pinta("csalapiso", 512, 512, (g, r) => { g.fillStyle = "#EADFC6"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(150,124,84,${0.02 + r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 1.5); } g.strokeStyle = "rgba(120,96,60,0.35)"; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); }, true) }));
  piso.map!.repeat.set(9, 9);
  return (
    <group>
      <mesh geometry={G("salaPiso", () => new THREE.PlaneGeometry(900, 900))} material={piso} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      <mesh geometry={G("salaFundo", () => new THREE.PlaneGeometry(900, 320))} material={par} rotation={[0, Math.PI, 0]} position={[0, 160, fundoZ]} receiveShadow />
      <mesh geometry={G("salaLado", () => new THREE.PlaneGeometry(900, 320))} material={par} rotation={[0, -Math.PI / 2, 0]} position={[ladoX, 160, 0]} receiveShadow />
      <Cx a={[-450, 0, fundoZ - 1.6]} b={[ladoX, 10, fundoZ]} m={cor("#F8F2E2", 0.6)} k={0.2} sombra={false} />
      <Cx a={[ladoX - 1.6, 0, -450]} b={[ladoX, 10, fundoZ]} m={cor("#F8F2E2", 0.6)} k={0.2} sombra={false} />
    </group>
  );
};
/** a amostra de cheiro: haste com gaze na ponta (apontando para −z a partir de `p`) */
export const Amostra: React.FC<{ p: Vec3; coral?: number; haste?: Vec3; s?: number }> = ({ p, coral = 0, haste = [9, -3, 26], s = 1 }) => (
  <group position={p}>
    <Seg a={[0, 0, 0]} b={haste} r={0.34} m={materialMadeiraS()} k={casca(0.1)} junta={false} />
    <Pc g={bola(18)} m={cor("#FBF6E8", 1)} k={kb(8)} s={[1.9 * s, 1.5 * s, 2.3 * s]} />
    {coral > 0.01 ? <Pc g={bola(14)} m={liso(CORAL, 0.55 * coral)} s={[2.5 * s, 2.0 * s, 2.9 * s]} sombra={false} ordem={9} /> : null}
  </group>
);

// ---------- L12: a cabeça em fatia (corte no meio, visto de lado) com o cérebro ----------
const texCerebro = () => pinta("ccerebro", 512, 384, (g, r) => {
  g.fillStyle = "#EBD9B6"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "rgba(150,112,70,0.75)"; g.lineCap = "round";
  for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = 110 + r() * 110, x = 256 + Math.cos(a) * d * 1.15, y = 192 + Math.sin(a) * d * 0.8, w = 20 + r() * 34; g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + Math.cos(a + 1.3) * w, y + Math.sin(a + 1.3) * w, x + Math.cos(a) * w * 0.8, y + Math.sin(a) * w * 0.8, x + Math.cos(a - 0.9) * w * 1.3, y + Math.sin(a - 0.9) * w * 1.3); g.stroke(); }
  g.fillStyle = "rgba(255,250,236,0.9)"; g.beginPath(); g.ellipse(250, 200, 120, 56, -0.08, 0, 7); g.fill();
  g.strokeStyle = "rgba(150,112,70,0.55)"; g.lineWidth = 5; g.beginPath(); g.ellipse(250, 196, 96, 34, -0.08, Math.PI, 2 * Math.PI); g.stroke();
  g.fillStyle = "rgba(226,206,168,0.9)"; g.beginPath(); g.ellipse(262, 216, 46, 22, 0.1, 0, 7); g.fill();
}, false);
const meia = (k: string) => G(`meia${k}`, () => new THREE.SphereGeometry(1, 40, 28, Math.PI / 2, Math.PI)); // metade x ≥ 0 … (longe da câmera em −x)
const discoX = () => G("discoX", () => { const g = new THREE.CircleGeometry(1, 56); g.rotateY(-Math.PI / 2); return g; });
/** cabeça de perfil cortada no plano x = 0 (a câmera fica em −x; o focinho aponta para −z). `acesa` 0..1 = a área do prazer
 *  acende em coral; `pulso` = batida (escala) */
export const CabecaFatia: React.FC<{ acesa: number; pulso: number; orelha?: number }> = ({ acesa, pulso, orelha = 0.6 }) => {
  const pelo = mat("fatiaPelo", () => new THREE.MeshStandardMaterial({ color: CARAMELO, roughness: 0.9, side: THREE.DoubleSide })), creme = mat("fatiaCreme", () => new THREE.MeshStandardMaterial({ color: CREME, roughness: 0.9, side: THREE.DoubleSide }));
  const carne = cor("#EDD3A6", 1), osso = cor("#FFF9EA", 1), k = casca(0.045);
  const area = "#" + new THREE.Color("#D9C39C").lerp(new THREE.Color(CORAL), c01(acesa)).getHexString();
  return (
    <group>
      {/* metade de lá: pelo, focinho, queixo, orelha, pescoço */}
      <Pc g={meia("a")} m={pelo} k={k} s={[8.2, 7.8, 8.6]} />
      <Pc g={meia("a")} m={creme} k={kb(4.7)} p={[0, -2.1, -8.6]} s={[4.7, 4.0, 6.6]} />
      <Pc g={meia("a")} m={creme} k={kb(3.5)} p={[0, -4.9, -7.4]} s={[3.5, 1.7, 5.2]} />
      <Pc g={meia("a")} m={mat("fatiaNariz", () => new THREE.MeshStandardMaterial({ color: FOCINHO, roughness: 0.35, side: THREE.DoubleSide }))} k={kb(4)} p={[0, -0.7, -14.5]} s={[2.6, 2.0, 1.8]} />
      <Seg a={[2.5, -3, 6]} b={[3.5, -15, 14]} r={5.4} r2={6.4} m={pelo} k={casca(0.3)} junta={false} />
      <group position={[4.6, 5.2, 3.2]} rotation={[0.75 - 0.5 * orelha, 0, -0.3]}><Pc g={bola(18)} m={cor(CARAMELO_S, 0.9)} k={kb(3.2)} p={[0, 5.2, 0]} r={[0, 0.4, 0]} s={[3.6, 6.6, 1.3]} /></group>
      {/* a face do corte: aro de pelo, carne clara, crânio (com aro), cavidade do nariz */}
      <Pc g={discoX()} m={cor(CARAMELO_S, 1)} p={[-0.05, 0, 0]} s={[1, 7.8, 8.6]} sombra={false} />
      <Pc g={discoX()} m={cor("#D2B88A", 1)} p={[-0.05, -2.1, -8.6]} s={[1, 4.0, 6.6]} sombra={false} />
      <Pc g={discoX()} m={cor("#D2B88A", 1)} p={[-0.05, -4.9, -7.4]} s={[1, 1.7, 5.2]} sombra={false} />
      <Pc g={discoX()} m={carne} p={[-0.1, 0, 0]} s={[1, 7.1, 7.9]} sombra={false} />
      <Pc g={discoX()} m={carne} p={[-0.1, -2.1, -8.4]} s={[1, 3.45, 6.2]} sombra={false} />
      <Pc g={discoX()} m={carne} p={[-0.1, -4.9, -7.2]} s={[1, 1.25, 4.8]} sombra={false} />
      <Pc g={discoX()} m={cor(FOCINHO, 0.5)} p={[-0.15, -0.7, -14.5]} s={[1, 2.0, 1.8]} sombra={false} />
      <Pc g={discoX()} m={cor("#B4935F", 1)} p={[-0.2, 1.0, 0.9]} s={[1, 6.2, 7.2]} sombra={false} />
      <Pc g={discoX()} m={osso} p={[-0.25, 1.0, 0.9]} s={[1, 5.8, 6.8]} sombra={false} />
      <Pc g={discoX()} m={cor("#C4A272", 1)} p={[-0.3, -1.0, -9.4]} r={[0.12, 0, 0]} s={[1, 1.25, 5.6]} sombra={false} />
      <Pc g={discoX()} m={cor("#C4A272", 1)} p={[-0.3, 0.2, -4.6]} r={[-0.35, 0, 0]} s={[1, 1.1, 2.2]} sombra={false} />
      {[0, 1, 2].map((i) => <Pc key={i} g={discoX()} m={cor("#E6CFA4", 1)} p={[-0.34, -0.75 - 0.25 * i, -11.6 + 2.2 * i]} r={[0.12, 0, 0]} s={[1, 0.3, 1.5]} sombra={false} />)}
      {/* o cérebro (meio volume saindo do corte), cerebelo, tronco e bulbo do cheiro */}
      <Pc g={G("cerebroMeio", () => { const g = new THREE.SphereGeometry(1, 40, 28, Math.PI / 2, Math.PI); g.rotateY(Math.PI); return g; })} m={mat("mcerebro", () => new THREE.MeshStandardMaterial({ map: texCerebro(), roughness: 0.8 }))} k={kb(5)} p={[-0.3, 1.5, 1.1]} s={[1.5, 4.1, 5.3]} />
      <Pc g={discoX()} m={mat("mcerebroF", () => new THREE.MeshStandardMaterial({ map: texCerebro(), roughness: 0.9 }))} p={[-1.82, 1.5, 1.1]} s={[1, 3.9, 5.1]} sombra={false} />
      <Pc g={bola(20)} m={cor("#E2CDA4", 0.8)} k={kb(2)} p={[-0.6, -1.6, 5.4]} s={[1.3, 1.7, 2.0]} />
      <Seg a={[-0.5, -1.4, 3.2]} b={[-0.5, -5.2, 5.2]} r={0.95} r2={0.8} m={cor("#EBD9B6", 0.8)} k={casca(0.1)} junta={false} />
      <Pc g={bola(18)} m={cor("#E7D2A8", 0.8)} k={kb(1.5)} p={[-0.9, 0.3, -4.4]} s={[1.0, 0.85, 1.5]} />
      {/* a área do prazer (núcleo caudado): pequena, no meio do cérebro */}
      <Pc g={bola(22)} m={mat(`marea${area}`, () => new THREE.MeshStandardMaterial({ color: area, roughness: 0.5, emissive: CORAL, emissiveIntensity: 0 }))} k={kb(1)} p={[-1.9, 1.9, -0.3]} r={[0.5, 0, 0]} s={[0.55 * (1 + pulso), 0.62 * (1 + pulso), 1.05 * (1 + pulso)]} />
      {acesa > 0.02 ? [0, 1, 2].map((i) => <Pc key={i} g={discoX()} m={liso(CORAL, c01(acesa) * [0.34, 0.2, 0.1][i])} p={[-2.6 - 0.1 * i, 1.9, -0.3]} s={(1.6 + 1.5 * i) * (1 + 1.6 * pulso)} sombra={false} ordem={12 + i} />) : null}
    </group>
  );
};
/** fio coral (linha cheia, brilho por fora) ao longo de uma curva; `ate` 0..1 */
export const FioCoral: React.FC<{ id: string; pts: Vec3[]; ate: number; r?: number; brilho?: number; cor?: string; ns?: number; halo?: number }> = ({ id, pts, ate, r = 0.22, brilho = 0.3, cor: c = CORAL, ns: NS = 120, halo = 2.6 }) => {
  const g1 = G(`fio${id}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), NS, r, 8, false)), g2 = G(`fioB${id}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), NS, r * halo, 8, false));
  React.useLayoutEffect(() => { const n = Math.round(c01(ate) * NS) * 8 * 6; g1.setDrawRange(0, n); g2.setDrawRange(0, n); });
  if (ate <= 0.001) return null;
  return <group><mesh geometry={g1} material={liso(c)} renderOrder={14} frustumCulled={false} /><mesh geometry={g2} material={liso(c, brilho)} renderOrder={15} frustumCulled={false} /></group>;
};

// ---------- L13–L14: a coroa dourada e o pó ----------
const OURO = "#E6B93F";
/** `racha` 0..1 abre a coroa em duas; `po` 0..1 desfaz em pó */
export const Coroa: React.FC<{ racha?: number; po?: number; t?: number }> = ({ racha = 0, po = 0, t = 0 }) => {
  const m = mat("mouro", () => new THREE.MeshStandardMaterial({ color: OURO, roughness: 0.32, metalness: 0.35, side: THREE.DoubleSide })), NSEG = 10;
  const seg = G("coroaSeg", () => { const g = new THREE.CylinderGeometry(4.3, 4.0, 2.6, 6, 1, true, 0, (Math.PI * 2) / NSEG); return g; });
  const some = 1 - c01(po * 1.25);
  return (
    <group>
      {some > 0.01 ? Array.from({ length: NSEG }, (_, i) => { const a = ((i + 0.5) / NSEG) * Math.PI * 2, lado = i < NSEG / 2 ? 1 : -1, cai = c01(po * 1.4 - hash(i, 3) * 0.3);
        return (
          <group key={i} position={[lado * 1.6 * racha + Math.sin(a) * 2.5 * cai, -5 * cai * cai, Math.cos(a) * 2.5 * cai]} rotation={[0.5 * cai * (hash(i, 5) - 0.5), 0, lado * (-0.3 * racha - 0.9 * cai)]} scale={some}>
            <Pc g={seg} m={m} k={casca(0.16)} r={[0, (i / NSEG) * Math.PI * 2, 0]} />
            {i % 2 === 0 ? <><Pc g={G("coroaPonta", () => new THREE.ConeGeometry(1.25, 3.2, 4))} m={m} k={casca(0.14)} p={[Math.sin(a) * 4.15, 2.7, Math.cos(a) * 4.15]} r={[0, a, 0]} /><Pc g={bola(10)} m={m} k={kb(0.6)} p={[Math.sin(a) * 4.15, 4.5, Math.cos(a) * 4.15]} s={0.62} /></> : <Pc g={bola(10)} m={liso("#FFF2C0")} k={kb(0.5)} p={[Math.sin(a) * 4.25, 0, Math.cos(a) * 4.25]} s={0.5} sombra={false} />}
          </group>
        ); }) : null}
      {racha > 0.02 && some > 0.01 ? <Pc g={cx(0.22, 3.4, 0.5)} m={liso(N.tinta)} p={[0, 0.2, 4.35]} r={[0, 0, 0.2]} s={[1 + 3 * racha, 1, 1]} sombra={false} /> : null}
      {po > 0.01 ? <Inst g={cx(1, 1, 1)} m={m} n={90} sombra={false} f={(i, o) => { const a = hash(i, 1) * 6.283, r0 = 3 + 1.6 * hash(i, 2), u = c01(po * 1.5 - hash(i, 4) * 0.5), r = r0 + 9 * u * hash(i, 6), y = 1 + 3 * hash(i, 7) + 9 * u * (0.5 - hash(i, 8)) - 16 * u * u; o.position.set(Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.set(t * 6 + i, i, t * 4); o.scale.setScalar(u <= 0 || u >= 1 ? 0 : (0.25 + 0.5 * hash(i, 9)) * (1 - u * 0.7)); }} /> : null}
    </group>
  );
};

// ---------- L18: o abraço em linha coral (só linha, sem rosto) ----------
// Visto da frente e do alto: os ombros ficam atrás dele (lado do travesseiro), os cotovelos abrem para os lados e as
// mãos se encontram na frente. Cada braço é um contorno aberto no ombro: borda de dentro → dedos → borda de fora.
const LARG_BRACO: [number, number][] = [[0, 6.6], [0.4, 5.3], [0.8, 3.7], [0.87, 5.2], [0.9, 5.2]];
const largEm = (u: number) => { for (let i = 1; i < LARG_BRACO.length; i++) if (u <= LARG_BRACO[i][0]) { const [u0, w0] = LARG_BRACO[i - 1], [u1, w1] = LARG_BRACO[i]; return w0 + (w1 - w0) * ((u - u0) / (u1 - u0)); } return 5.2; };
const NB_BRACO = 40;
const DEDOS = [6.4, 8.2, 7.8, 6.0];
const contornoBraco = (c: Vec3, lado: number, ap: number): Vec3[] => {
  const a = 1 - 0.1 * ap, Q = (x: number, y: number, z: number) => new THREE.Vector3(c[0] + lado * x * a, c[1] + y, c[2] + z * a);
  const om = Q(15, 21, -35), co = Q(40, 12, -5), pu = Q(22, 7, 31), po = Q(5, 7.5, 37.5);
  const cv = new THREE.CatmullRomCurve3([om, om.clone().lerp(co, 0.55), co, co.clone().lerp(pu, 0.5), pu, po]), UF = 0.9, NB = NB_BRACO;
  const lat = (u: number) => { const tg = cv.getTangent(u); return new THREE.Vector3(-tg.z, 0, tg.x).normalize().multiplyScalar(lado); }; // aponta para dentro (para ele)
  const dentro: Vec3[] = [], fora: Vec3[] = [];
  for (let i = 0; i <= NB; i++) { const u = (UF * i) / NB, p = cv.getPoint(u), n = lat(u), w = largEm(u), dedao = 3.4 * Math.exp(-(((u - 0.855) / 0.02) ** 2));
    dentro.push([p.x + n.x * (w + dedao), p.y + 1.2, p.z + n.z * (w + dedao)]); fora.push([p.x - n.x * w, p.y - 0.4, p.z - n.z * w]); }
  const pf = cv.getPoint(UF), tg = cv.getTangent(UF).setY(0).normalize(), n = lat(UF), w = largEm(UF), hw = 0.215 * w, dedos: Vec3[] = [];
  const D = (l: number, e: number): Vec3 => [pf.x + n.x * l + tg.x * e, pf.y + 0.4 - 0.16 * e, pf.z + n.z * l + tg.z * e];
  DEDOS.forEach((L, i) => { const l = w * (0.75 - 0.5 * i); dedos.push(D(l + hw, 0.6), D(l + hw * 0.92, L * 0.72), D(l, L), D(l - hw * 0.92, L * 0.72), D(l - hw, 0.6)); });
  return [...dentro, ...dedos, ...fora.reverse()];
};
/** véu entre a borda de dentro e a de fora (faixa) + a mão: só para o contorno ler como braço */
const veuBraco = (id: string, pts: Vec3[]) => G(`veu${id}`, () => {
  const pos: number[] = [], idx: number[] = [], n = NB_BRACO + 1, nd = pts.length - 2 * n; pts.forEach((q) => pos.push(q[0], q[1] - 0.25, q[2]));
  for (let i = 0; i < NB_BRACO; i++) { const a = i, b = i + 1, c = pts.length - 1 - i, d = pts.length - 2 - i; idx.push(a, b, c, b, d, c); }
  for (let j = 0; j < nd + 1; j++) idx.push(NB_BRACO, NB_BRACO + j, NB_BRACO + j + 1);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
});
const mVeu = (a: number) => mat(`mveu${Math.round(a * 50)}`, () => new THREE.MeshBasicMaterial({ color: CORAL, transparent: true, opacity: Math.round(a * 50) / 50, depthWrite: false, side: THREE.DoubleSide }));
/** `k` 0..1 = quanto do abraço já se desenhou; `aperta` 0..1 fecha os braços */
export const Abraco: React.FC<{ c: Vec3; k: number; aperta?: number }> = ({ c, k, aperta = 0 }) => {
  const q = Math.round(aperta * 12) / 12, a = 1 - 0.1 * q, Q = (x: number, y: number, z: number): Vec3 => [c[0] + x * a, c[1] + y, c[2] + z * a], bracos = [-1, 1].map((lado) => contornoBraco(c, lado, q));
  const ombros: Vec3[] = [bracos[0][bracos[0].length - 1], Q(-14, 25.5, -42.5), Q(-6.5, 27.2, -45), Q(0, 26.2, -45.6), Q(6.5, 27.2, -45), Q(14, 25.5, -42.5), bracos[1][bracos[1].length - 1]];
  const peito: Vec3[] = [bracos[0][0], Q(-6, 18.4, -29.5), Q(0, 17.6, -29), Q(6, 18.4, -29.5), bracos[1][0]];
  const kb2 = c01((k - 0.12) / 0.88), iP = Math.round(NB_BRACO * (0.8 / 0.9)), iC = Math.round(NB_BRACO * (0.4 / 0.9));
  return (
    <group>
      <FioCoral id={`ombros${q}`} pts={ombros} ate={c01(k * 3)} r={0.42} brilho={0.2} halo={2.2} />
      <FioCoral id={`peito${q}`} pts={peito} ate={c01(k * 3)} r={0.42} brilho={0.2} halo={2.2} />
      {bracos.map((pts, i) => { const L = pts.length - 1, m = (a2: Vec3, b2: Vec3, u: number): Vec3 => [a2[0] + (b2[0] - a2[0]) * u, a2[1] + (b2[1] - a2[1]) * u + 0.2, a2[2] + (b2[2] - a2[2]) * u];
        return (
          <group key={i}>
            {k > 0.3 ? <mesh geometry={veuBraco(`${i}_${q}`, pts)} material={mVeu(0.2 * c01((k - 0.3) / 0.6))} renderOrder={13} frustumCulled={false} /> : null}
            <FioCoral id={`abraco${i}_${q}`} pts={pts} ate={kb2} r={0.42} brilho={0.2} halo={2.2} ns={420} />
            {/* punho da manga e dobra do cotovelo: dois riscos curtos atravessando o braço */}
            <FioCoral id={`punho${i}_${q}`} pts={[m(pts[iP], pts[L - iP], 0.04), m(pts[iP], pts[L - iP], 0.5), m(pts[iP], pts[L - iP], 0.96)]} ate={c01((k - 0.55) * 4)} r={0.3} brilho={0.15} halo={2} ns={24} />
            <FioCoral id={`cot${i}_${q}`} pts={[m(pts[iC], pts[L - iC], 0.04), m(pts[iC], pts[L - iC], 0.3), m(pts[iC], pts[L - iC], 0.55)]} ate={c01((k - 0.4) * 4)} r={0.3} brilho={0.15} halo={2} ns={24} />
          </group>
        ); })}
    </group>
  );
};
export const misto = mix;
