// Kit "sono" (Short dormir de lado): cores reservadas, materiais de vidro azul-céu, a CENA NOTURNA (luz de lua azul-céu),
// o QUARTO DE MAQUETE (paredes azul-noite, janela com lua, cama de lençol bege com COLCHÃO que afunda num VINCO coral-pálido,
// travesseiro, cabeceira, mesinha com relógio e abajur manteiga, calendário de parede de 7 folhas), o BONECO DE VIDRO
// (deitado de lado / de costas / de bruços, gira em volta do eixo do corpo) e o Z de vidro do sono. Metros; cama ao longo
// de x (cabeceira à esquerda, x < 0). Tudo é função fechada do quadro: nada guarda estado entre quadros.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { CenaB, G, bola, c01, hash, mat, mix, mixCor, pinta, std, type CenaBP } from "../banho/base";
import type { Vec3 } from "../Planeta3D";
import { Spot } from "../xixi/base";

export const CS = {
  noite: "#1E2A44", noiteF: "#121A2E", noiteL: "#2E3E62", piso: "#1A2236", // o quarto
  ceu: "#9ED6F7", ceuF: "#5DB4EA", ceuL: "#D8EFFC", // lua, líquido de limpeza, bonecos de vidro
  coral: "#FF7A66", coralL: "#FFC2B4", coralF: "#E2563F", // dor, pressão, alerta
  lima: "#C8E04A", limaF: "#93AE1F", limaL: "#E6F39A", // o ácido do estômago
  lilas: "#B9A3E3", lilasL: "#E2D8F7", lilasF: "#6E58A8", // o cérebro
  lixo: "#8A7B6B", // o lixo do cérebro
  menta: "#5FE0B6", mentaF: "#2FB88C", // ok / seguro
  perola: "#F3F6FD", marfim: "#F2EAD3", // osso e brilhos / ossos
  mant: "#F7DC72", mantL: "#FFF1B8", // abajur, faíscas, interrogações
  bege: "#E3CBA4", begeL: "#F1E2C6", begeF: "#B8996E", // lençol, travesseiro, colchão
  rosa: "#F7C6D0", rosaF: "#E3909F", musculo: "#F07C9A", musculoF: "#C9506F",
  madeira: "#5A3E2B", madeiraF: "#3E2A1C", traco: "#2A1C12", papel: "#F6EEDC",
} as const;
/** períodos (s) que dividem os 2880 quadros do vídeo (a 60 fps) */
export const PER = { p30: 0.5, p48: 0.8, p60: 1, p96: 1.6, p120: 2, p160: 160 / 60, p240: 4, p288: 4.8, p480: 8 } as const;
export const onda = (t: number, per: number, fase = 0) => Math.sin((2 * Math.PI * t) / per + fase);
export const caixa = (w: number, h: number, d: number, rr = 0.2, seg = 4) => G(`scx${w}_${h}_${d}_${rr}_${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.min(w, h, d) * rr));
export const cil = (r0: number, r1: number, h: number, n = 32, aberto = false) => G(`scil${r0}_${r1}_${h}_${n}_${aberto}`, () => new THREE.CylinderGeometry(r0, r1, h, n, 1, aberto));
export const capsula = (r: number, L: number) => G(`scap${r}_${L}`, () => new THREE.CapsuleGeometry(r, L, 8, 20));

// ---------- materiais ----------
/** casca de vidro (transparente, sem transmissão; barato): bonecos, troncos, corte */
export const matVidroS = (cor: string = CS.ceu, op = 0.34, k = "") => mat(`sVidro${cor}${op}${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, metalness: 0, depthWrite: false, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(cor), emissiveIntensity: 0.12 }));
/** vidro transmissivo de verdade (ior 1,5): o que é opaco atrás/dentro aparece refratado (use pouco: ≤ 40 por quadro) */
export const matTrans = (cor: string, k = "", att = "#FFFFFF", esp = 0.05) => mat(`sTrans${cor}${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transmission: 0.92, ior: 1.5, roughness: 0.05, thickness: esp, attenuationColor: new THREE.Color(att), attenuationDistance: 0.8, clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1, metalness: 0 }));
/** material com emissivo ajustável por quadro (um por `k`) */
export const matE = (k: string, cor: string, base: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => mat(`sE${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, emissive: new THREE.Color(cor), emissiveIntensity: 0, roughness: 0.3, clearcoat: 0.6, ...base })) as THREE.MeshPhysicalMaterial;
export const acende = <T extends THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial>(m: T, i: number, emis?: string, cor?: string, op?: number): T => { m.emissiveIntensity = i; if (emis) m.emissive.set(emis); if (cor) m.color.set(cor); if (op !== undefined) m.opacity = op; return m; };
/** brilho macio (sprite aditivo com gradiente radial) — halo de lua, abajur, pontos de pressão */
const texHalo = () => pinta("haloS", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,0.55)"); r.addColorStop(0.6, "rgba(255,255,255,0.14)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export const Halo3D: React.FC<{ p: Vec3; r: number; cor: string; a: number; k: string }> = ({ p, r, cor, a, k }) => {
  if (a <= 0.003 || r <= 0) return null;
  const m = mat(`haloM${k}`, () => new THREE.SpriteMaterial({ map: texHalo(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })) as THREE.SpriteMaterial;
  m.color.set(cor); m.opacity = Math.min(1, a);
  return <sprite position={p} scale={[2 * r, 2 * r, 1]} material={m} />;
};

// ---------- a cena noturna ----------
/** CenaB com a luz de lua azul-céu (chave fria), ambiente azul-noite e fundo do quarto */
export const CenaNoite: React.FC<CenaBP & { quente?: number }> = ({ quente = 0, ...p }) => (
  <CenaB corChave={mixCor("#B9DCF7", "#FFE2A0", quente)} hemi={[mixCor("#8FB2E0", "#FFE9C4", quente), mixCor("#141B2C", "#3A2A1C", quente)]} corAmb={mixCor("#AFC6EA", "#FFE6C2", quente)} corRim={CS.ceuL} fundo={CS.noiteF} {...p} />
);

// =====================================================================================================================
// COLCHÃO: topo em grade que afunda (vinco ao longo de x numa faixa de z, ou uma covinha livre), lençol bege, o fundo do
// vinco tinge de coral-pálido e pode ACENDER em coral (camada aditiva por vértice). Unidades em metros.
// =====================================================================================================================
export type Vinco = { z: number; x0: number; x1: number; larg: number; prof: number; brilho?: number };
export type ColchaoP = { p?: Vec3; w?: number; d?: number; h?: number; vinco?: Vinco | null; covinha?: { x: number; z: number; r: number; prof: number } | null; cor?: string; corFundo?: string; chave: string; rot?: Vec3; transl?: boolean };
const NX = 64, NZ = 32;
export const Colchao: React.FC<ColchaoP> = ({ p = [0, 0, 0], w = 1.86, d = 0.96, h = 0.16, vinco = null, covinha = null, cor = CS.begeL, corFundo = CS.coralL, chave, rot = [0, 0, 0], transl = false }) => {
  const kv = vinco ? `${vinco.z.toFixed(3)}_${vinco.x0}_${vinco.x1}_${vinco.larg}_${vinco.prof.toFixed(4)}_${(vinco.brilho ?? 0).toFixed(3)}` : "-";
  const kc = covinha ? `${covinha.x.toFixed(3)}_${covinha.z.toFixed(3)}_${covinha.r}_${covinha.prof.toFixed(4)}` : "-";
  const geo = React.useMemo(() => {
    const pos: number[] = [], col: number[] = [], glow: number[] = [], idx: number[] = [];
    const cA = new THREE.Color(cor), cB = new THREE.Color(corFundo), cG = new THREE.Color(CS.coral), q = new THREE.Color();
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const u = i / NX, v = j / NZ, x = (u - 0.5) * w, z = (v - 0.5) * d;
      const bx = Math.min(u, 1 - u) * w, bz = Math.min(v, 1 - v) * d, borda = Math.min(1, Math.min(bx, bz) / 0.06), arred = -0.045 * (1 - Math.sin((Math.PI / 2) * borda));
      let dv = 0, fz = 0;
      if (vinco) { const lx = c01((x - vinco.x0) / 0.12) * c01((vinco.x1 - x) / 0.12); fz = Math.exp(-(((z - vinco.z) / vinco.larg) ** 2)) * (lx * lx * (3 - 2 * lx)); dv += vinco.prof * fz; }
      if (covinha) { const r2 = ((x - covinha.x) ** 2 + (z - covinha.z) ** 2) / covinha.r ** 2; const fc = Math.exp(-r2); dv += covinha.prof * fc; fz = Math.max(fz, fc * 0.6); }
      pos.push(x, h / 2 + arred - dv, z);
      const kf = c01(fz * (vinco ? Math.min(1, vinco.prof / 0.03) : 1)); q.copy(cA).lerp(cB, 0.85 * kf); col.push(q.r, q.g, q.b);
      const gb = (vinco?.brilho ?? 0) * kf; glow.push(cG.r * gb, cG.g * gb, cG.b * gb);
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const g2 = g.clone(); g2.setAttribute("color", new THREE.Float32BufferAttribute(glow, 3));
    return [g, g2];
  }, [kv, kc, w, d, h, cor, corFundo]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => () => { geo[0].dispose(); geo[1].dispose(); }, [geo]);
  const mTopo = transl ? mat(`colchaoTT${chave}`, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, transparent: true, opacity: 0.9, sheen: 0.8, sheenColor: new THREE.Color("#FFFFFF"), side: THREE.DoubleSide })) : mat("colchaoT", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.82, sheen: 0.9, sheenRoughness: 0.5, sheenColor: new THREE.Color("#FFF6E8"), side: THREE.DoubleSide }));
  const mGlow = mat("colchaoG", () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  return (<group position={p} rotation={rot}>
    <mesh geometry={geo[0]} material={mTopo} receiveShadow castShadow />
    {vinco && (vinco.brilho ?? 0) > 0.002 ? <mesh geometry={geo[1]} material={mGlow} renderOrder={3} /> : null}
    <mesh geometry={caixa(w - 0.01, h - 0.05, d - 0.01, 0.25)} material={std(CS.bege, 0.85)} position={[0, -0.025, 0]} receiveShadow castShadow />
  </group>);
};

// =====================================================================================================================
// QUARTO DE MAQUETE: piso e paredes azul-noite, janela com LUA azul-céu, cama (estrutura de madeira, colchão com vinco,
// travesseiro bege, cabeceira), mesinha atrás da cabeceira com RELÓGIO (ponteiros) e ABAJUR manteiga com cordinha,
// calendário de parede (componente à parte). Cama: x −0,95…0,95 (cabeceira em x −1), z −0,5…0,5, topo do colchão y 0,45.
// =====================================================================================================================
export const QUARTO = { yColchao: 0.45, parede: -1.25, janela: [-0.3, 1.05, -1.24] as Vec3, lua: [-0.2, 1.17, -1.13] as Vec3, travesseiro: [-0.66, 0.5, 0.02] as Vec3, relogio: [-0.25, 0.62, -0.98] as Vec3, abajur: [-0.62, 0.62, -0.98] as Vec3, calendario: [0.78, 1.18, -1.22] as Vec3 } as const;
/** cabeça do Palito deitado no travesseiro (centro, m) e diâmetro da cabeça no mundo (m) */
export const CAB_CAMA: Vec3 = [-0.62, 0.86, 0.06];
export const DW = 0.5;
const texParede = () => pinta("paredeS", 256, 512, (g, r) => { const l = g.createLinearGradient(0, 0, 0, 512); l.addColorStop(0, "#1A2440"); l.addColorStop(1, "#263454"); g.fillStyle = l; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(255,255,255,${0.012 + 0.012 * r()})`; g.fillRect(r() * 256, 0, 2 + 3 * r(), 512); } }, { rep: true });
/** parede azul-petróleo #1E3A4A (Short mosquito) */
const texParedeP = () => pinta("paredeSP", 256, 512, (g, r) => { const l = g.createLinearGradient(0, 0, 0, 512); l.addColorStop(0, "#1A3442"); l.addColorStop(1, "#21414F"); g.fillStyle = l; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(255,255,255,${0.012 + 0.012 * r()})`; g.fillRect(r() * 256, 0, 2 + 3 * r(), 512); } }, { rep: true });
const texPiso = () => pinta("pisoS", 512, 512, (g, r) => { g.fillStyle = "#1C2438"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(0,0,0,${0.18 + 0.1 * r()})`; g.fillRect(0, i * 57, 512, 3); } for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(160,190,230,${0.02 + 0.03 * r()})`; g.lineWidth = 1 + 2 * r(); const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 8 * (r() - 0.5), 340, y + 8 * (r() - 0.5), 512, y); g.stroke(); } }, { rep: true });
const texCeuJanela = () => pinta("ceuJanS", 256, 256, (g, r) => { const l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(0, "#0E1A36"); l.addColorStop(1, "#2B4472"); g.fillStyle = l; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(220,236,255,${0.3 + 0.6 * r()})`; const s = 1 + 1.6 * r(); g.fillRect(r() * 256, r() * 200, s, s); } });
const texCeuManha = () => pinta("ceuManS", 256, 256, (g) => { const l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(0, "#F9D98A"); l.addColorStop(1, "#FFF1C9"); g.fillStyle = l; g.fillRect(0, 0, 256, 256); });
const texMostradorS = () => pinta("mostradorS", 256, 256, (g) => { g.fillStyle = "#FBF3E3"; g.beginPath(); g.arc(128, 128, 126, 0, 2 * Math.PI); g.fill(); g.strokeStyle = CS.traco; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.lineWidth = i % 3 ? 5 : 11; g.beginPath(); g.moveTo(128 + 98 * Math.sin(a), 128 - 98 * Math.cos(a)); g.lineTo(128 + 116 * Math.sin(a), 128 - 116 * Math.cos(a)); g.stroke(); } });

/** relógio de cabeceira (ponteiros: `min` e `hora` em voltas); `brilho` = pulso manteiga no mostrador quando o minuto troca */
export const RelogioCabeceira: React.FC<{ p: Vec3; min: number; hora: number; brilho?: number; s?: number; rotY?: number }> = ({ p, min, hora, brilho = 0, s = 1, rotY = 0 }) => (<group position={p} scale={s} rotation={[0, rotY, 0]}>
  <mesh geometry={cil(0.09, 0.09, 0.05, 48)} material={std(CS.ceuF, 0.35)} rotation={[Math.PI / 2, 0, 0]} castShadow />
  <mesh geometry={G("faceRelS", () => new THREE.CircleGeometry(0.078, 48))} material={acende(matE("faceRel", "#FFFFFF", { map: texMostradorS(), roughness: 0.5 }), 0.15 + 0.9 * brilho, CS.mant)} position={[0, 0, 0.026]} />
  <mesh geometry={G("pMinS", () => new THREE.BoxGeometry(0.006, 0.064, 0.003).translate(0, 0.026, 0))} material={std(CS.traco, 0.4)} position={[0, 0, 0.03]} rotation={[0, 0, -2 * Math.PI * min]} />
  <mesh geometry={G("pHoraS", () => new THREE.BoxGeometry(0.009, 0.044, 0.003).translate(0, 0.017, 0))} material={std(CS.traco, 0.4)} position={[0, 0, 0.033]} rotation={[0, 0, -2 * Math.PI * hora]} />
  {[-1, 1].map((l) => <mesh key={l} geometry={bola(10)} material={std(CS.ceuF, 0.35)} position={[l * 0.055, -0.088, 0]} scale={0.016} />)}
</group>);
/** abajur manteiga (base, haste, cúpula que acende, cordinha). `luz` 0–1; `puxa` 0–1 desce a cordinha */
export const Abajur: React.FC<{ p: Vec3; luz: number; puxa?: number }> = ({ p, luz, puxa = 0 }) => {
  const mC = acende(matE("cupula", CS.mantL, { roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.95 }), 0.15 + 1.6 * luz, CS.mant);
  return (<group position={p}>
    <mesh geometry={cil(0.07, 0.085, 0.03, 32)} material={std(CS.madeira, 0.5)} position={[0, 0.015, 0]} castShadow />
    <mesh geometry={cil(0.012, 0.012, 0.32, 12)} material={std(CS.madeiraF, 0.5)} position={[0, 0.17, 0]} castShadow />
    <mesh geometry={cil(0.09, 0.15, 0.17, 40, true)} material={mC} position={[0, 0.36, 0]} />
    <mesh geometry={bola(16)} material={acende(matE("lampada", "#FFFFFF"), 0.3 + 2.5 * luz, CS.mantL)} position={[0, 0.33, 0]} scale={0.035} />
    <mesh geometry={cil(0.003, 0.003, 0.16 + 0.03 * puxa, 6)} material={std(CS.traco, 0.6)} position={[0.08, 0.2 - 0.015 * puxa, 0.05]} />
    <mesh geometry={bola(10)} material={std(CS.mant, 0.4)} position={[0.08, 0.115 - 0.03 * puxa, 0.05]} scale={0.012} />
    {luz > 0.002 ? <pointLight position={[0, 0.36, 0.05]} intensity={2.2 * luz} distance={0} decay={2} color={CS.mant} /> : null}
    <Halo3D p={[0, 0.36, 0.06]} r={0.55} cor={CS.mant} a={0.55 * luz} k="abajur" />
  </group>);
};
export type QuartoP = {
  t: number; vinco?: Vinco | null; lua?: number; abajur?: number; puxa?: number; manha?: number;
  relogio?: { min: number; hora: number; brilho?: number }; covinha?: ColchaoP["covinha"]; semCama?: boolean; semTravesseiro?: boolean; children?: React.ReactNode;
  /** cor das paredes: "noite" (azul-noite, padrão) ou "petroleo" (#1E3A4A) */ tom?: "noite" | "petroleo";
};
export const Quarto: React.FC<QuartoP> = ({ t, vinco = null, lua = 1, abajur = 0, puxa = 0, manha = 0, relogio = { min: 0.62, hora: 0.53 }, covinha = null, semCama = false, semTravesseiro = false, children, tom = "noite" }) => {
  const Q = QUARTO, texP = tom === "petroleo" ? texParedeP : texParede, kP = tom === "petroleo" ? "paredeQMP" : "paredeQM", yC = Q.yColchao, brLua = 0.85 + 0.15 * onda(t, PER.p120);
  const mJan = acende(matE("janelaCeu", "#FFFFFF", { map: texCeuJanela(), roughness: 1 }), 0.55 * (1 - manha), "#3A5C9A");
  return (<group>
    {/* piso e paredes */}
    <mesh geometry={G("pisoQ", () => new THREE.PlaneGeometry(9, 9))} material={mat("pisoQM", () => new THREE.MeshStandardMaterial({ map: texPiso(), roughness: 0.75 }))} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    <mesh geometry={G("paredeQ", () => new THREE.PlaneGeometry(9, 3.2))} material={mat(kP, () => new THREE.MeshStandardMaterial({ map: texP(), roughness: 0.95 }))} position={[0, 1.6, Q.parede]} receiveShadow />
    <mesh geometry={G("paredeQE", () => new THREE.PlaneGeometry(6, 3.2))} material={mat(kP, () => new THREE.MeshStandardMaterial({ map: texP(), roughness: 0.95 }))} position={[-2.3, 1.6, 1.75]} rotation={[0, Math.PI / 2, 0]} receiveShadow />
    <mesh geometry={caixa(9, 0.1, 0.04, 0.2, 2)} material={std(CS.noiteL, 0.8)} position={[0, 0.05, Q.parede + 0.02]} />
    {/* janela: vidro com céu, moldura, a LUA e o halo */}
    <group position={Q.janela}>
      <mesh geometry={G("vidroJan", () => new THREE.PlaneGeometry(0.86, 0.66))} material={manha > 0.002 ? mixJanela(manha) : mJan} />
      {[[0, 0.35, 0.96, 0.05], [0, -0.35, 0.96, 0.06], [-0.455, 0, 0.05, 0.75], [0.455, 0, 0.05, 0.75], [0, 0, 0.025, 0.66], [0, 0, 0.86, 0.025]].map(([x, y, w, h], i) => <mesh key={i} geometry={caixa(w, h, 0.05, 0.3, 2)} material={std(CS.noiteL, 0.6)} position={[x, y, 0.02]} castShadow />)}
      <mesh geometry={caixa(1.02, 0.04, 0.14, 0.3, 2)} material={std(CS.noiteL, 0.6)} position={[0, -0.38, 0.06]} castShadow />
    </group>
    {lua > 0.002 ? <>
      <mesh geometry={bola(32)} material={acende(matE("lua", CS.ceuL, { roughness: 0.9 }), (1.1 + 0.4 * brLua) * lua * (1 - manha), CS.ceu)} position={Q.lua} scale={0.1} />
      <Halo3D p={[Q.lua[0], Q.lua[1], Q.lua[2] + 0.2]} r={0.62 * (0.94 + 0.06 * brLua)} cor={CS.ceu} a={0.6 * lua * (1 - manha)} k="lua" />
      <Spot pos={[Q.lua[0] + 0.1, Q.lua[1] + 0.3, Q.lua[2] + 0.5]} alvo={[0.1, 0.3, 0.4]} ang={0.8} pen={1} forca={7 * lua * (1 - manha)} cor={CS.ceu} />
    </> : null}
    {manha > 0.002 ? <><Halo3D p={[Q.janela[0], Q.janela[1], Q.janela[2] + 0.15]} r={0.9} cor={CS.mant} a={0.55 * manha} k="sol" /><pointLight position={[Q.janela[0], Q.janela[1] + 0.2, Q.janela[2] + 0.4]} intensity={5 * manha} distance={0} decay={2} color={CS.mant} /></> : null}
    {/* mesinha atrás da cabeceira: relógio e abajur */}
    <mesh geometry={caixa(0.8, 0.52, 0.32, 0.08)} material={std(CS.madeira, 0.55)} position={[-0.35, 0.26, -1.03]} castShadow receiveShadow />
    <RelogioCabeceira p={Q.relogio} min={relogio.min} hora={relogio.hora} brilho={relogio.brilho ?? 0} />
    <Abajur p={[Q.abajur[0], 0.52, Q.abajur[2]]} luz={abajur} puxa={puxa} />
    {/* a cama */}
    {semCama ? null : (<group>
      <mesh geometry={caixa(1.96, 0.22, 1.04, 0.12)} material={std(CS.madeira, 0.55)} position={[0, 0.2, 0]} castShadow receiveShadow />
      {[[-0.9, -0.44], [0.9, -0.44], [-0.9, 0.44], [0.9, 0.44]].map(([x, z], i) => <mesh key={i} geometry={cil(0.035, 0.03, 0.1, 12)} material={std(CS.madeiraF, 0.5)} position={[x, 0.05, z]} />)}
      <mesh geometry={caixa(0.08, 0.72, 1.08, 0.25)} material={std(CS.madeira, 0.5)} position={[-1.0, 0.5, 0]} castShadow receiveShadow />
      <mesh geometry={caixa(0.08, 0.34, 1.08, 0.25)} material={std(CS.madeira, 0.5)} position={[1.0, 0.33, 0]} castShadow receiveShadow />
      <Colchao p={[0, yC - 0.08, 0]} vinco={vinco} covinha={covinha} chave="quarto" />
      {semTravesseiro ? null : <Travesseiro p={Q.travesseiro} />}
    </group>)}
    {children}
  </group>);
};
const mixJanela = (k: number) => acende(matE("janelaManha", "#FFFFFF", { map: texCeuManha(), roughness: 1 }), 0.6 * k, CS.mant);
export const Travesseiro: React.FC<{ p: Vec3; s?: number; rot?: Vec3; cor?: string }> = ({ p, s = 1, rot = [0, 0, 0], cor = CS.begeL }) => (
  <mesh geometry={G("travesseiroS", () => { const g = new RoundedBoxGeometry(0.4, 0.13, 0.74, 6, 0.06), pa = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const k = 1 - 0.35 * ((2 * v.z) / 0.74) ** 2; pa.setY(i, v.y * Math.max(0.4, k)); } g.computeVertexNormals(); return g; })}
    material={mat(`travM${cor}`, () => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color("#FFFFFF") }))} position={p} rotation={rot} scale={s} castShadow receiveShadow />
);

// =====================================================================================================================
// CALENDÁRIO de parede: bloco de 7 folhas de papel; cada folha tem a lua e uma cama vista de cima com o vinco (sem números).
// `vira` 0–7 = quantas folhas já viraram (fração = a folha girando para cima, em volta da borda de cima); `coral` acende o
// vinco desenhado em todas as folhas.
// =====================================================================================================================
const texFolha = (coral: boolean) => pinta(`folhaCal${coral}`, 256, 320, (g) => {
  g.fillStyle = CS.papel; g.fillRect(0, 0, 256, 320); g.fillStyle = "#3E5585"; g.fillRect(0, 0, 256, 56);
  g.fillStyle = CS.ceuL; g.beginPath(); g.arc(128, 28, 16, 0, 2 * Math.PI); g.fill(); g.fillStyle = "#3E5585"; g.beginPath(); g.arc(136, 22, 14, 0, 2 * Math.PI); g.fill();
  g.fillStyle = "#7A5A40"; g.beginPath(); g.roundRect(36, 92, 184, 196, 14); g.fill(); g.fillStyle = "#F1E2C6"; g.beginPath(); g.roundRect(46, 102, 164, 176, 10); g.fill();
  g.fillStyle = "#FFFFFF"; g.beginPath(); g.roundRect(70, 108, 116, 36, 12); g.fill();
  const gr = g.createLinearGradient(160, 0, 205, 0); gr.addColorStop(0, "rgba(255,194,180,0)"); gr.addColorStop(0.5, coral ? "rgba(255,122,102,1)" : "rgba(232,170,150,0.9)"); gr.addColorStop(1, "rgba(255,194,180,0)");
  g.fillStyle = gr; g.beginPath(); g.roundRect(150, 150, 60, 122, 24); g.fill();
  g.strokeStyle = CS.traco; g.lineWidth = 4; g.strokeRect(2, 2, 252, 316);
});
export const Calendario: React.FC<{ p: Vec3; s?: number; rot?: Vec3; vira: number; coral: number; n?: number }> = ({ p, s = 1, rot = [0, 0, 0], vira, coral, n = 7 }) => {
  const W = 0.34, H = 0.425;
  const mF = mat("folhaCalM", () => new THREE.MeshStandardMaterial({ map: texFolha(false), roughness: 0.85, side: THREE.DoubleSide }));
  const mC = mat("folhaCalC", () => new THREE.MeshBasicMaterial({ map: texFolha(true), transparent: true, depthWrite: false, side: THREE.DoubleSide })) as THREE.MeshBasicMaterial;
  mC.opacity = c01(coral);
  const geo = G("folhaCalG", () => new THREE.PlaneGeometry(W, H).translate(0, -H / 2, 0));
  return (<group position={p} rotation={rot} scale={s}>
    <mesh geometry={caixa(W + 0.04, 0.035, 0.03, 0.3, 2)} material={std("#3E5585", 0.5)} position={[0, 0.012, 0.0]} castShadow />
    <mesh geometry={caixa(W + 0.02, H + 0.02, 0.012, 0.1, 2)} material={std("#D9CDB4", 0.8)} position={[0, -H / 2, -0.008]} castShadow />
    {Array.from({ length: n }, (_, i) => {
      const k = c01(vira - i), z = 0.002 + 0.0012 * (n - i), giro = -Math.PI * 0.92 * k;
      if (k >= 0.999) return null;
      return (<group key={i} position={[0, 0, z]} rotation={[giro, 0, 0]}>
        <mesh geometry={geo} material={mF} castShadow />
        {coral > 0.003 ? <mesh geometry={geo} material={mC} position={[0, 0, 0.0005]} /> : null}
      </group>);
    })}
  </group>);
};

// =====================================================================================================================
// BONECO DE VIDRO (azul-céu): deitado ao longo de x (cabeça em −x), altura 1 = 0,9 m. Pose "lado" (joelhos e braços para
// a frente, +z), "costas" (reto, braços ao lado), "brucos" (braços dobrados para cima). `giro` = rotação em volta do eixo
// do corpo (π = o outro lado). `luz` acende em manteiga (ou na cor `corLuz`).
// =====================================================================================================================
export type PoseBoneco = "lado" | "costas" | "brucos";
type Parte = { a: Vec3; b: Vec3; r: number };
const PARTES: Record<PoseBoneco, { cab: Vec3; partes: Parte[] }> = {
  lado: { cab: [-0.4, 0, 0.02], partes: [
    { a: [-0.28, 0, 0.0], b: [0.02, 0, 0.0], r: 0.075 }, { a: [0.02, 0, 0.0], b: [0.1, 0, 0.0], r: 0.07 },
    { a: [0.1, 0.035, 0.0], b: [0.26, 0.035, 0.12], r: 0.04 }, { a: [0.26, 0.035, 0.12], b: [0.44, 0.035, 0.08], r: 0.034 },
    { a: [0.1, -0.035, 0.0], b: [0.27, -0.035, 0.1], r: 0.04 }, { a: [0.27, -0.035, 0.1], b: [0.45, -0.035, 0.05], r: 0.034 },
    { a: [-0.24, 0.05, 0.02], b: [-0.12, 0.06, 0.13], r: 0.03 }, { a: [-0.12, 0.06, 0.13], b: [-0.3, 0.05, 0.17], r: 0.026 },
    { a: [-0.24, -0.05, 0.02], b: [-0.12, -0.05, 0.12], r: 0.03 }, { a: [-0.12, -0.05, 0.12], b: [-0.29, -0.05, 0.12], r: 0.026 },
  ] },
  costas: { cab: [-0.42, 0, 0], partes: [
    { a: [-0.3, 0, 0], b: [0.02, 0, 0], r: 0.078 }, { a: [0.02, 0, 0], b: [0.1, 0, 0], r: 0.072 },
    { a: [0.1, 0, 0.05], b: [0.45, 0, 0.06], r: 0.038 }, { a: [0.1, 0, -0.05], b: [0.45, 0, -0.06], r: 0.038 },
    { a: [-0.25, 0, 0.1], b: [0.0, 0, 0.13], r: 0.028 }, { a: [-0.25, 0, -0.1], b: [0.0, 0, -0.13], r: 0.028 },
  ] },
  brucos: { cab: [-0.42, 0, 0], partes: [
    { a: [-0.3, 0, 0], b: [0.02, 0, 0], r: 0.078 }, { a: [0.02, 0, 0], b: [0.1, 0, 0], r: 0.072 },
    { a: [0.1, 0, 0.05], b: [0.45, 0, 0.07], r: 0.038 }, { a: [0.1, 0, -0.05], b: [0.45, 0, -0.07], r: 0.038 },
    { a: [-0.25, 0, 0.1], b: [-0.4, 0, 0.2], r: 0.028 }, { a: [-0.4, 0, 0.2], b: [-0.55, 0, 0.12], r: 0.025 },
    { a: [-0.25, 0, -0.1], b: [-0.4, 0, -0.2], r: 0.028 }, { a: [-0.4, 0, -0.2], b: [-0.55, 0, -0.12], r: 0.025 },
  ] },
};
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
export const BonecoVidro: React.FC<{ p: Vec3; s?: number; pose?: PoseBoneco; giro?: number; rotY?: number; luz?: number; corLuz?: string; cor?: string; op?: number; k: string; sombra?: boolean }> = ({ p, s = 1, pose = "lado", giro = 0, rotY = 0, luz = 0, corLuz = CS.mant, cor = CS.ceu, op = 0.5, k, sombra = false }) => {
  if (s <= 0.0005) return null;
  const P = PARTES[pose];
  const m = acende(mat(`bonecoM${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.7, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(cor), emissiveIntensity: 0.15, depthWrite: true })) as THREE.MeshPhysicalMaterial, 0.15 + 1.1 * luz, mixCor(cor, corLuz, Math.min(1, luz * 1.4)), mixCor(cor, corLuz, Math.min(1, luz * 1.2)), Math.min(1, op + 0.4 * luz));
  // de lado, o corpo fica de pé no eixo y (largura em y); a altura do centro sobre o colchão: 0,08 (lado) / 0,07 (costas)
  return (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <group rotation={[giro + (pose === "lado" ? Math.PI / 2 : 0), 0, 0]}>
      <mesh geometry={bola(24)} material={m} position={P.cab} scale={0.085} castShadow={sombra} />
      {P.partes.map((q, i) => { _a.set(...q.a); _b.set(...q.b); const L = _a.distanceTo(_b), mid = _a.clone().add(_b).multiplyScalar(0.5), d = _b.clone().sub(_a).normalize(), qt = new THREE.Quaternion().setFromUnitVectors(_Y, d);
        return <mesh key={i} geometry={capsula(q.r, Math.max(0.001, L))} material={m} position={[mid.x, mid.y, mid.z]} quaternion={qt} castShadow={sombra} />; })}
    </group>
  </group>);
};

// ---------- Z de vidro (sono) ----------
const curvaZ = new THREE.CatmullRomCurve3([[-0.05, 0.05, 0], [0.05, 0.05, 0], [-0.05, -0.05, 0], [0.05, -0.05, 0]].map((v) => new THREE.Vector3(...(v as Vec3))), false, "catmullrom", 0.02);
export const ZVidro: React.FC<{ p: Vec3; s: number; op?: number; k: string }> = ({ p, s, op = 1, k }) => s <= 0.001 || op <= 0.003 ? null : (
  <mesh geometry={G("zVidro", () => new THREE.TubeGeometry(curvaZ, 48, 0.011, 10, false))} material={acende(mat(`zM${k}`, () => new THREE.MeshPhysicalMaterial({ color: CS.ceuL, transparent: true, opacity: 0.8, roughness: 0.05, clearcoat: 1, emissive: new THREE.Color(CS.ceu), emissiveIntensity: 0.5, depthWrite: false })) as THREE.MeshPhysicalMaterial, 0.5, undefined, undefined, 0.85 * op)} position={p} scale={s} />
);
export { G, bola, c01, hash, mat, mix, mixCor, pinta, std };

// ---------- PALCO azul-noite (planos de fenômeno): piso com poça de luz de lua, ciclorama escuro, spot azul-céu ----------
const texPisoP = () => pinta("pisoPalcoS", 512, 512, (g) => { const r = g.createRadialGradient(256, 256, 10, 256, 256, 256); r.addColorStop(0, "#3A5482"); r.addColorStop(0.45, "#22314F"); r.addColorStop(1, "#111829"); g.fillStyle = r; g.fillRect(0, 0, 512, 512); });
const texCicloP = () => pinta("cicloPalcoS", 256, 512, (g) => { const r = g.createLinearGradient(0, 512, 0, 0); r.addColorStop(0, "#22314F"); r.addColorStop(0.55, "#172238"); r.addColorStop(1, "#0D1322"); g.fillStyle = r; g.fillRect(0, 0, 256, 512); });
export const PalcoNoite: React.FC<{ raio?: number; luz?: number; alvo?: Vec3; y?: number; cor?: string }> = ({ raio = 3, luz = 1, alvo = [0, 0, 0], y = 0, cor = CS.ceuL }) => (<group>
  <mesh geometry={G("pisoPalcoN", () => new THREE.CircleGeometry(1, 64))} material={mat("pisoPalcoNM", () => new THREE.MeshStandardMaterial({ map: texPisoP(), roughness: 0.55, metalness: 0.05 }))} rotation={[-Math.PI / 2, 0, 0]} position={[alvo[0], y, alvo[2]]} scale={raio} receiveShadow />
  <mesh geometry={G("cicloPalcoN", () => new THREE.CylinderGeometry(1, 1, 1, 64, 1, true, Math.PI * 0.55, Math.PI * 0.9))} material={mat("cicloPalcoNM", () => new THREE.MeshStandardMaterial({ map: texCicloP(), roughness: 0.95, side: THREE.BackSide }))} position={[alvo[0], y + raio * 0.6, alvo[2]]} scale={[raio, raio * 1.2, raio]} />
  {luz > 0.001 ? <Spot pos={[alvo[0] - raio * 0.15, y + raio * 0.9, alvo[2] + raio * 0.25]} alvo={alvo} ang={0.42} forca={raio * raio * 1.4 * luz} cor={cor} /> : null}
</group>);
