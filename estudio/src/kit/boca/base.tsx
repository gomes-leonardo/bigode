// Kit "boca" (Short palito de dente): cores reservadas, o PALITO DE MADEIRA (fibras, ponta fina, farpinhas, pode estalar e
// soltar uma LASCA), os INCISIVOS DE VIDRO (coroa pérola com transmissão 0,15, raiz marfim-amarelada fosca), a GENGIVA
// estilizada e lisa (rosa-salmão; amassada = borda branca-rosada; riscos coral; inflamada = vermelho-inflamado, inchada;
// recua em degraus e abre o vão), as BACTÉRIAS verde-germe instanciadas (esferas e bastonetes com cílios), o CORREDOR da
// fenda, a SUPERFÍCIE da gengiva com fendas, a MESA DE ALMOÇO de maquete (toalha xadrez terracota e creme, prato, copo,
// guardanapo, pote de palitos, janela quente), CALENDÁRIO de 3 folhas, CUBO DE GELO, SETA CIRCULAR de vidro coral,
// COMIDA de maquete (milho, fibra de carne, folhinha verde-folha), FIO DENTAL menta e ETIQUETAS 3D de vidro.
// Metros (dente ≈ 0,10 m: maquete). Tudo é função fechada do quadro/tempo e de semente fixa: nada guarda estado.
import React from "react";
import * as THREE from "three";
import { G, Inst, bola, c01, hash, mat, mix, mixCor, pinta, quatCam } from "../banho/base";
import type { Cam } from "../nanquim3d";
import type { Vec3 } from "../Planeta3D";
import { Halo3D } from "../pele/base";

export const CB = {
  madeira: "#D9B98A", madeiraF: "#B48D5A", madeiraL: "#F1DDB8", madeiraE: "#8A6A40",
  perola: "#F3F6FD", marfim: "#E3D08A", marfimF: "#C9B46A",
  gengiva: "#E9858C", gengivaL: "#F7D3D3", gengivaF: "#C9656E", inflamado: "#D9444F",
  coral: "#FF7A66", coralL: "#FFC2B4", coralF: "#E2563F",
  germe: "#9BC53D", germeF: "#6E9424", germeL: "#CFE78F",
  menta: "#5FE0B6", mentaL: "#BDF5E2", mentaF: "#2FB88C",
  gelo: "#BFE6F5", ceu: "#9ED6F7", ceuL: "#D8EFFC",
  terracota: "#B5573A", creme: "#F3E6CF", mant: "#F7DC72", mantL: "#FFF1B8", traco: "#2A1C12",
  folha: "#2F6B3A", milho: "#F2C230", carne: "#7A4A2E", interior: "#3A1517", interiorL: "#6A2A30",
  parede: "#E8D2B0", piso: "#8C6A4A", janela: "#FFE2A8",
} as const;
/** períodos (s) que dividem 1980 quadros a 60 fps */
export const PERB = { p30: 0.5, p36: 0.6, p44: 44 / 60, p45: 0.75, p55: 55 / 60, p60: 1, p66: 1.1, p90: 1.5, p99: 1.65, p110: 110 / 60, p132: 2.2, p165: 2.75, p180: 3, p198: 3.3, p220: 220 / 60, p330: 5.5, p396: 6.6, p660: 11 } as const;
export const ondaB = (t: number, per: number, fase = 0) => Math.sin((2 * Math.PI * t) / per + fase);
const V3 = (p: Vec3) => new THREE.Vector3(p[0], p[1], p[2]);
const sst = (a: number, b: number, x: number) => { const k = c01((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// ---------- materiais ----------
export const matF = (k: string, cor: string, base: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => mat(`bc${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, emissive: new THREE.Color(cor), emissiveIntensity: 0, ...base })) as THREE.MeshPhysicalMaterial;
export const liga = <T extends THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial>(m: T, i: number, emis?: string, cor?: string, op?: number): T => { m.emissiveIntensity = i; if (emis) m.emissive.set(emis); if (cor) m.color.set(cor); if (op !== undefined) m.opacity = op; return m; };
export const matVidroB = (cor: string, op: number, k: string, emis = 0.12) => mat(`bcVidro${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, emissive: new THREE.Color(cor), emissiveIntensity: emis, depthWrite: false, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial;
/** a coroa: pérola com translucidez suave (transmissão 0,15, rugosidade 0,25) */
export const matCoroa = (k = "a") => mat(`bcCoroa${k}`, () => new THREE.MeshPhysicalMaterial({ color: CB.perola, transmission: 0.15, thickness: 0.02, roughness: 0.25, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.5, sheenColor: new THREE.Color(CB.ceuL), emissive: new THREE.Color(CB.perola), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;
/** a raiz: marfim-amarelado fosco, sem brilho de esmalte */
export const matRaiz = (k = "a") => mat(`bcRaiz${k}`, () => new THREE.MeshPhysicalMaterial({ color: CB.marfim, roughness: 0.88, clearcoat: 0, sheen: 0, emissive: new THREE.Color(CB.coral), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;

// =====================================================================================================================
// O PALITO DE MADEIRA: eixo +Y local, da ponta (y = 0) até a outra ponta (y = L); raio R no meio; as duas pontas afinam em
// 22% do comprimento. Fibras = textura de listras longitudinais (claras e escuras); `brilho` acende as fibras (emissivo).
// `corte` (m) remove o trecho da ponta (o palito que estalou); `farpas` desenha farpinhas minúsculas perto da ponta.
// =====================================================================================================================
const texFibras = (emis: boolean) => pinta(`bcFibras${emis}`, 256, 512, (g, r) => {
  g.fillStyle = emis ? "#000000" : CB.madeira; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) {
    const x = r() * 256, w = 1 + r() * 3.5, claro = r() > 0.5;
    g.fillStyle = emis ? (claro ? `rgba(255,236,190,${0.35 + 0.5 * r()})` : "rgba(0,0,0,0)") : claro ? `rgba(246,226,186,${0.35 + 0.4 * r()})` : `rgba(140,100,55,${0.25 + 0.35 * r()})`;
    g.fillRect(x, 0, w, 512);
  }
  if (!emis) for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(120,85,45,${0.15 + 0.2 * r()})`; g.fillRect(r() * 256, r() * 512, 1.5, 20 + r() * 80); }
}, { rep: true, cor: !emis });
export const perfilPalito = (L: number, R: number, y: number) => { const e = 0.22 * L, a = c01(y / e), b = c01((L - y) / e); const f = (k: number) => 0.06 + 0.94 * Math.pow(Math.sin((Math.PI / 2) * k), 0.85); return R * Math.min(f(a), f(b)); };
const geoPalito = (L: number, R: number, corte: number) => G(`bcPalito${L}_${R}_${corte.toFixed(4)}`, () => {
  const pts: THREE.Vector2[] = [], n = 64, y0 = corte;
  pts.push(new THREE.Vector2(0, y0));
  for (let i = 0; i <= n; i++) { const y = y0 + ((L - y0) * i) / n; pts.push(new THREE.Vector2(perfilPalito(L, R, y), y)); }
  pts.push(new THREE.Vector2(0, L));
  const g = new THREE.LatheGeometry(pts, 20); g.computeVertexNormals(); return g;
});
export const matMadeira = (k: string) => mat(`bcMadeira${k}`, () => new THREE.MeshPhysicalMaterial({ map: texFibras(false), roughness: 0.7, emissive: new THREE.Color("#FFE6B0"), emissiveMap: texFibras(true), emissiveIntensity: 0, sheen: 0.3, sheenColor: new THREE.Color(CB.madeiraL) })) as THREE.MeshPhysicalMaterial;
export type PalitoMP = { p: Vec3; /** direção da ponta para o cabo */ dir: Vec3; L?: number; R?: number; brilho?: number; corte?: number; farpas?: number; k?: string; s?: number; giro?: number;
  /** faixa de brilho que corre ao longo da haste (0 = ponta … 1 = cabo; < 0 sem) */ corre?: number };
export const quatDir = (dir: Vec3, giro = 0) => { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), V3(dir).normalize()); return q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), giro)); };
export const PalitoMadeira: React.FC<PalitoMP> = ({ p, dir, L = 0.42, R = 0.0068, brilho = 0, corte = 0, farpas = 1, k = "a", s = 1, giro = 0, corre = -1 }) => {
  if (s <= 0.001) return null;
  const q = quatDir(dir, giro), m = liga(matMadeira(k), 0.04 + 0.9 * brilho);
  return (<group position={p} quaternion={q} scale={s}>
    <mesh geometry={geoPalito(L, R, corte)} material={m} castShadow />
    {farpas > 0 && corte < 0.01 ? [0, 1, 2].map((i) => { const y = 0.022 + 0.017 * i, r = perfilPalito(L, R, y), a = 1.1 + 2.2 * i; return (
      <mesh key={i} geometry={G("bcFarpa", () => new THREE.ConeGeometry(0.0007, 0.009, 4))} material={m} position={[r * Math.cos(a) * 0.92, y, r * Math.sin(a) * 0.92]} rotation={[0.9 * Math.sin(a), 0, -0.9 * Math.cos(a)]} scale={farpas} />); }) : null}
    {corre >= 0 && corre <= 1 ? [0, 1, 2].map((i) => { const y = corte + (L * 0.5 - corte) * c01(corre - 0.06 * i); return <Halo3D key={i} p={[0, y, 0]} r={0.016 - 0.003 * i} cor={CB.mantL} a={0.55 * Math.sin(Math.PI * c01(corre)) * (1 - 0.25 * i)} k={`pc${k}${i}`} />; }) : null}
  </group>);
};
/** a farpinha solta (gira em câmera lenta) */
export const Farpa: React.FC<{ p: Vec3; rot: Vec3; s?: number; k?: string }> = ({ p, rot, s = 1, k = "a" }) => s <= 0.001 ? null : (
  <mesh geometry={G("bcFarpaSolta", () => new THREE.ConeGeometry(0.0011, 0.012, 4))} material={matMadeira(k)} position={p} rotation={rot} scale={s} castShadow />
);
/** a LASCA fina de madeira (cunha achatada, ponta para −Y) */
export const Lasca: React.FC<{ p: Vec3; rot: Vec3; s?: number; k?: string }> = ({ p, rot, s = 1, k = "a" }) => s <= 0.001 ? null : (
  <mesh geometry={G("bcLasca", () => { const g = new THREE.ConeGeometry(0.0034, 0.034, 5); g.rotateX(Math.PI); g.scale(1, 1, 0.38); return g; })} material={matMadeira(k)} position={p} rotation={rot} scale={s} castShadow />
);

// =====================================================================================================================
// OS INCISIVOS DE VIDRO: a coroa sobe de y = 0 (colo) até y = HC (borda), larga em cima e estreita no colo; a raiz desce
// do colo até −LR, afinando. Origem no colo, frente = +z.
// =====================================================================================================================
export const DENTE = { HC: 0.1, W: 0.075, D: 0.03, LR: 0.13, colo: 0.62 } as const;
const geoCoroa = () => G("bcCoroaG", () => {
  const { HC, W, D, colo } = DENTE;
  // caixa arredondada com muitos segmentos, deformada: larga em cima, fina na borda, frente convexa
  const g = new THREE.BoxGeometry(1, 1, 1, 18, 24, 10), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    // arredonda a seção (quadrado → superelipse de expoente 4)
    const den = Math.pow(x ** 4 + z ** 4, 0.25);
    if (den > 1e-9) { const k = Math.max(Math.abs(x), Math.abs(z)) / den; x *= k; z *= k; }
    const v = y + 0.5; // 0 colo … 1 borda
    const wx = mix(colo, 1, sst(0, 0.6, v)) * (1 - 0.1 * Math.pow(c01((v - 0.86) / 0.14), 2));
    const dz = mix(1, 0.4, Math.pow(v, 1.1));
    // cantos da borda levemente redondos (monótono em v: 9·0,08 < 1, nada dobra sobre si)
    const topo = 1 - 0.08 * Math.pow(Math.min(1, Math.abs(2 * x)), 4) * Math.pow(Math.min(v, 1), 8);
    p.setXYZ(i, x * W * wx, Math.min(v, 1) * HC * topo - 0.002, z * D * dz + 0.004 * Math.sin(Math.PI * v) * (1 - 4 * x * x));
  }
  g.computeVertexNormals(); return g;
});
const geoRaiz = () => G("bcRaizG", () => {
  const { LR, W, colo } = DENTE, r0 = (W * colo) / 2, pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector2(Math.max(0.0015, r0 * Math.pow(1 - u, 0.6) * (1 - 0.05 * u)), 0.003 - u * LR)); }
  pts.push(new THREE.Vector2(0, -LR - 0.002));
  const g = new THREE.LatheGeometry(pts.reverse(), 28); g.scale(1, 1, (DENTE.D * 0.95) / (W * colo)); g.computeVertexNormals(); return g;
});
export type DenteP = { p: Vec3; rot?: Vec3; s?: number; brilho?: number; raizBrilho?: number; k?: string; coroa?: boolean };
/** um incisivo: coroa pérola de vidro + raiz marfim fosca. `brilho` = brilho de borda pérola; `raizBrilho` = pulso coral da raiz */
export const Dente: React.FC<DenteP> = ({ p, rot = [0, 0, 0], s = 1, brilho = 0, raizBrilho = 0, k = "a", coroa = true }) => s <= 0.001 ? null : (
  <group position={p} rotation={rot} scale={s}>
    {coroa ? <mesh geometry={geoCoroa()} material={liga(matCoroa(k), 0.08 + 0.5 * brilho)} castShadow receiveShadow /> : null}
    <mesh geometry={geoRaiz()} material={liga(matRaiz(k), 0.35 * raizBrilho)} castShadow receiveShadow />
  </group>
);
/** onde ficam os incisivos da fileira (centros dos colos; x) */
export const XS_DENTES = [-0.12, -0.04, 0.04, 0.12];
export const XS_PAPILAS = [-0.08, 0, 0.08];

// =====================================================================================================================
// A GENGIVA: bloco extrudado (frente lisa em z = +ZG) cujo contorno de cima faz o festão: margem `m` no meio de cada
// dente e PAPILA (pontinha entre dois dentes) subindo `hp` nos vãos. Por papila (x = −0,08, 0, +0,08): altura, amassado,
// inflamação. Cor por vértice (rosa-salmão → branca-rosada no amassado → vermelho-inflamado). Recuo = margem e papila descem.
// =====================================================================================================================
export const ZG = 0.034;
export type Papila = { /** altura da papila acima da margem (m) */ hp: number; /** amassado 0–1 (afunda e embranquece) */ amassa?: number; /** inflamação 0–1 (incha, vermelho) */ infl?: number; /** pulso do inchaço (−1…1) */ pulso?: number };
export type GengivaP = { m: number; papilas: [Papila, Papila, Papila]; larg?: number; fundo?: number; brilho?: number; ondula?: { x: number; y: number; t: number; a: number } | null; menta?: number; k?: string; xMin?: number; xMax?: number };
const coresGeng = { s: new THREE.Color(), b: new THREE.Color(), w: new THREE.Color(), i: new THREE.Color(), m: new THREE.Color(), c: new THREE.Color() };
export const topoGengiva = (x: number, m: number, papilas: GengivaP["papilas"]) => {
  let y = m;
  XS_PAPILAS.forEach((xp, i) => {
    const pp = papilas[i], inf = pp.infl ?? 0, sig = 0.017 * (1 + 0.25 * inf), g = Math.exp(-(((x - xp) / sig) ** 2));
    const am = pp.amassa ?? 0, afunda = am * 0.011 * Math.exp(-(((x - xp) / 0.008) ** 2));
    y = Math.max(y, m + pp.hp * (1 + 0.2 * inf + 0.03 * inf * (pp.pulso ?? 0)) * g - afunda);
  });
  return y;
};
export const Gengiva: React.FC<GengivaP> = ({ m, papilas, larg = 0.17, fundo = -0.16, brilho = 0, ondula = null, menta = 0, k = "a", xMin, xMax }) => {
  const x0 = xMin ?? -larg, x1 = xMax ?? larg;
  const chave = JSON.stringify([m, papilas, x0, x1, fundo, ondula, menta].map((v) => (typeof v === "number" ? +v.toFixed(5) : v)));
  const geo = React.useMemo(() => {
    const sh = new THREE.Shape(), n = 160, bev = 0.008;
    sh.moveTo(x0 + bev, fundo);
    for (let i = 0; i <= n; i++) { const x = x0 + bev + ((x1 - x0 - 2 * bev) * i) / n, ends = Math.min(c01((x - x0 - bev) / 0.02), c01((x1 - bev - x) / 0.02)); sh.lineTo(x, mix(m - 0.02, topoGengiva(x, m, papilas), Math.sqrt(ends)) - bev); }
    sh.lineTo(x1 - bev, fundo); sh.lineTo(x0 + bev, fundo);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 2 * ZG - 2 * 0.012, bevelEnabled: true, bevelThickness: 0.012, bevelSize: bev, bevelSegments: 5, curveSegments: 4, steps: 1 });
    g.translate(0, 0, -(ZG - 0.012));
    const p = g.attributes.position as THREE.BufferAttribute, cor = new Float32Array(p.count * 3);
    coresGeng.s.set(CB.gengiva); coresGeng.w.set(CB.gengivaL); coresGeng.i.set(CB.inflamado); coresGeng.m.set(CB.mentaL); coresGeng.b.set(CB.gengivaF);
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      coresGeng.c.copy(coresGeng.s);
      // a base escurece um pouco embaixo (volume)
      coresGeng.c.lerp(coresGeng.b, 0.35 * c01((m - 0.03 - y) / 0.1));
      XS_PAPILAS.forEach((xp, j) => {
        const pp = papilas[j], inf = pp.infl ?? 0, am = pp.amassa ?? 0, gx = Math.exp(-(((x - xp) / 0.024) ** 2));
        if (inf > 0) { const gy = c01((y - (m - 0.04)) / 0.04); coresGeng.c.lerp(coresGeng.i, inf * gx * (0.4 + 0.6 * gy)); z *= 1 + 0.22 * inf * gx * gy * (1 + 0.15 * (pp.pulso ?? 0)); }
        if (am > 0) { const top = topoGengiva(xp, m, papilas), d = Math.hypot((x - xp) / 0.013, (y - top) / 0.011); coresGeng.c.lerp(coresGeng.w, am * Math.exp(-d * d) * 0.95); }
      });
      if (ondula) { const d = Math.hypot(x - ondula.x, y - ondula.y); z += (z > 0 ? 1 : 0) * ondula.a * Math.sin(d * 900 - ondula.t * 14) * Math.exp(-d / 0.012); }
      if (menta > 0) coresGeng.c.lerp(coresGeng.m, 0.18 * menta * c01((y - (m - 0.03)) / 0.05));
      p.setZ(i, z); cor[3 * i] = coresGeng.c.r; cor[3 * i + 1] = coresGeng.c.g; cor[3 * i + 2] = coresGeng.c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(cor, 3)); g.computeVertexNormals();
    return g;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);
  React.useEffect(() => () => geo.dispose(), [geo]);
  const mt = mat(`bcGengiva${k}`, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.6, sheenColor: new THREE.Color("#FFD9DC"), emissive: new THREE.Color(CB.coral), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;
  mt.emissiveIntensity = 0.12 * brilho;
  return <mesh geometry={geo} material={mt} castShadow receiveShadow />;
};
/** a fileira de incisivos + a gengiva (origem: o colo no meio da fileira) */
export type ArcadaP = GengivaP & { dentes?: number[]; brilhoDente?: number; raizBrilho?: number[]; treme?: number; kd?: string };
export const Arcada: React.FC<ArcadaP> = ({ dentes = XS_DENTES, brilhoDente = 0, raizBrilho = [], treme = 0, kd = "a", ...g }) => (<group>
  {dentes.map((x, i) => <Dente key={i} p={[x + treme * 0.0012 * Math.sin(97 * i + 61 * treme), 0, 0]} rot={[0, -0.6 * x, 0]} brilho={brilhoDente} raizBrilho={raizBrilho[i] ?? 0} k={kd} />)}
  <Gengiva {...g} />
</group>);
/** ponto do topo da papila n (0, 1, 2), na frente da gengiva */
export const pontaPapila = (g: GengivaP, n = 1): Vec3 => [XS_PAPILAS[n], topoGengiva(XS_PAPILAS[n], g.m, g.papilas), 0];

/** riscos coral finos na frente da gengiva (desenhados do início ao fim por `k` 0–1); `largo` engrossa (fenda) */
export type Risco = { a: [number, number]; b: [number, number] };
export const Riscos: React.FC<{ riscos: Risco[]; k: number; z?: number; brilho?: number; largo?: number; chave: string }> = ({ riscos, k, z = ZG + 0.0006, brilho = 1, largo = 1, chave }) => {
  const m = liga(matF(`risco${chave}`, CB.coral, { roughness: 0.25, clearcoat: 1 }), 0.6 + 0.9 * brilho);
  return (<group>{riscos.map((r, i) => {
    const kk = c01(k * 1.2 - i * 0.1); if (kk <= 0.001) return null;
    const a = new THREE.Vector3(r.a[0], r.a[1], z), b = new THREE.Vector3(r.b[0], r.b[1], z), c = a.clone().lerp(b, kk * 0.5), L = a.distanceTo(b) * kk;
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    return (<group key={i}>
      <mesh geometry={G("bcRiscoG", () => new THREE.CapsuleGeometry(1, 1, 4, 8))} material={m} position={[c.x, c.y, c.z]} rotation={[0, 0, ang - Math.PI / 2]} scale={[0.0009 * largo, Math.max(0.0001, L / 2), 0.0005]} />
      <Halo3D p={[c.x, c.y, c.z + 0.002]} r={0.006 + L * 0.5} cor={CB.coral} a={0.28 * brilho * kk} k={`rh${chave}${i}`} />
    </group>);
  })}</group>);
};

/** a gotinha de saliva azul-céu (escorre) */
export const Gota: React.FC<{ p: Vec3; s: number; k?: string }> = ({ p, s, k = "a" }) => s <= 0.001 ? null : (
  <mesh geometry={G("bcGota", () => { const g = new THREE.SphereGeometry(1, 16, 12); const q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const y = q.getY(i); if (y > 0) q.setY(i, y * 1.6); } g.computeVertexNormals(); return g; })} material={matVidroB(CB.ceuL, 0.55, `gota${k}`, 0.3)} position={p} scale={s} renderOrder={8} />
);

// =====================================================================================================================
// SUPERFÍCIE DA GENGIVA (macro de cima): placa rosa lisa e úmida com ondas suaves; FENDAS = riscos que se abrem: miolo
// escuro-quente com borda coral brilhando (estilizado, sem sangue).
// =====================================================================================================================
export const SuperficieGengiva: React.FC<{ w?: number; k?: string }> = ({ w = 1.4, k = "a" }) => {
  const g = G(`bcSup${w}`, () => {
    const g = new THREE.PlaneGeometry(w, w, 140, 140); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute, cor = new Float32Array(p.count * 3), c = new THREE.Color(), a = new THREE.Color(CB.gengiva), b = new THREE.Color(CB.gengivaF), l = new THREE.Color("#F4A4A8");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = 0.006 * Math.sin(x * 9 + 1.3) * Math.cos(z * 7) + 0.004 * Math.sin(x * 23 + z * 17) + 0.0015 * Math.sin(x * 61 - z * 47);
      p.setY(i, h); c.copy(a).lerp(b, c01(0.5 - h * 60)).lerp(l, c01(h * 90)); cor.set([c.r, c.g, c.b], 3 * i);
    }
    g.setAttribute("color", new THREE.BufferAttribute(cor, 3)); g.computeVertexNormals(); return g;
  });
  return <mesh geometry={g} material={mat(`bcSupM${k}`, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.5, sheenColor: new THREE.Color("#FFD9DC") }))} receiveShadow />;
};
const texFenda = () => pinta("bcFendaT", 256, 256, (g) => {
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, "#1A0708"); r.addColorStop(0.55, "#3A1517"); r.addColorStop(0.82, "#7A2A30"); r.addColorStop(1, "rgba(122,42,48,0)");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
});
/** fenda (elipse no plano XZ, comprida em x): `abre` 0 = risco fino, 1 = fenda aberta */
export const Fenda: React.FC<{ p: Vec3; L: number; abre: number; brilho: number; rotY?: number; k: string; ate?: number }> = ({ p, L, abre, brilho, rotY = 0, k, ate = 1 }) => {
  if (ate <= 0.001) return null;
  const larg = mix(0.0016, 0.012, abre) * (L / 0.12), Lx = L * ate;
  const mBorda = liga(matF(`fendaB${k}`, CB.coral, { roughness: 0.2, clearcoat: 1 }), 0.5 + 1.2 * brilho);
  return (<group position={p} rotation={[0, rotY, 0]}>
    <mesh geometry={G("bcFendaD", () => new THREE.CircleGeometry(0.5, 48).rotateX(-Math.PI / 2))} material={mat(`bcFendaM`, () => new THREE.MeshBasicMaterial({ map: texFenda(), transparent: true, depthWrite: false }))} position={[0, 0.0012, 0]} scale={[Lx, 1, larg * 1.25]} renderOrder={4} />
    <mesh geometry={G("bcFendaAro", () => new THREE.TorusGeometry(0.5, 0.035, 8, 64).rotateX(-Math.PI / 2))} material={mBorda} position={[0, 0.0016, 0]} scale={[Lx * 1.02, 1, larg * 1.3 + 0.0012]} />
    <Halo3D p={[0, 0.004, 0]} r={Lx * 0.55} cor={CB.coral} a={0.22 + 0.35 * brilho} k={`fh${k}`} />
  </group>);
};

// =====================================================================================================================
// O CORREDOR DA FENDA: tubo ao longo de −z (boca em z = 0), paredes rosa escuras-quentes, lisas e úmidas, com anéis
// suaves; a abertura brilha (luz quente de fora).
// =====================================================================================================================
export const CORREDOR = { R: 0.26, L: 3.2 } as const;
export const Corredor: React.FC<{ luz?: number; k?: string }> = ({ luz = 1, k = "a" }) => {
  const g = G("bcCorredor", () => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 120; i++) { const u = i / 120, y = -u * CORREDOR.L; pts.push(new THREE.Vector2(CORREDOR.R * (1 + 0.06 * Math.sin(u * 46) + 0.1 * Math.sin(u * 7 + 1)) * (1 - 0.25 * u), y)); }
    const g = new THREE.LatheGeometry(pts, 64); g.rotateX(-Math.PI / 2); // eixo Y → −z
    const p = g.attributes.position as THREE.BufferAttribute, cor = new Float32Array(p.count * 3), c = new THREE.Color(), a = new THREE.Color("#B04A58"), b = new THREE.Color(CB.interior), l = new THREE.Color("#D96F7C");
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i), ang = Math.atan2(p.getY(i), p.getX(i)); c.copy(a).lerp(b, c01(-z / 2.4)).lerp(l, 0.25 * c01(0.5 + 0.5 * Math.sin(ang * 5 + z * 9))); cor.set([c.r, c.g, c.b], 3 * i); }
    g.setAttribute("color", new THREE.BufferAttribute(cor, 3)); g.computeVertexNormals(); return g;
  });
  const m = mat(`bcCorrM${k}`, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.BackSide, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15, emissive: new THREE.Color("#5A1A22"), emissiveIntensity: 0.4 })) as THREE.MeshPhysicalMaterial;
  m.emissiveIntensity = 0.25 + 0.35 * luz;
  return (<group>
    <mesh geometry={g} material={m} />
    {/* a abertura: disco quente brilhante (luz de fora), sem ser tela branca */}
    <mesh geometry={G("bcBoca", () => new THREE.CircleGeometry(CORREDOR.R * 1.3, 48))} material={mat("bcBocaM", () => new THREE.MeshBasicMaterial({ map: pinta("bcBocaT", 256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "#FFD9B8"); r.addColorStop(0.5, "#F4A08C"); r.addColorStop(1, "#B04A58"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }) }))} position={[0, 0, 0.25]} rotation={[0, Math.PI, 0]} />
    <Halo3D p={[0, 0, 0.1]} r={0.5} cor="#FFC8A8" a={0.35 * luz} k="bocaH" />
    <pointLight position={[0, 0, 0.05]} intensity={2.2 * luz} distance={2.5} decay={1.4} color="#FFD0B0" />
  </group>);
};

// =====================================================================================================================
// BACTÉRIAS verde-germe: esferas e bastonetes com 10 cílios finos cada, instanciados (posição, pulso e giro em função
// fechada do tempo e da semente). `estado(i)` devolve {p, s, rot, alonga} de cada uma; a divisão é feita pela cena.
// =====================================================================================================================
export type Bact = { p: Vec3; s: number; giro: number; incl: number; bast: boolean; alonga?: number };
const NCIL = 10;
export const Bacterias: React.FC<{ itens: Bact[]; t: number; k?: string }> = ({ itens, t, k = "a" }) => {
  const mB = mat(`bcGerme${k}`, () => new THREE.MeshPhysicalMaterial({ color: CB.germe, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.2, emissive: new THREE.Color(CB.germeF), emissiveIntensity: 0.35, sheen: 0.6, sheenColor: new THREE.Color(CB.germeL) }));
  const mC = mat(`bcCilio${k}`, () => new THREE.MeshStandardMaterial({ color: CB.germeL, roughness: 0.5, emissive: new THREE.Color(CB.germeF), emissiveIntensity: 0.3 }));
  const esf = itens.map((b, i) => [b, i] as const).filter(([b]) => !b.bast), bas = itens.map((b, i) => [b, i] as const).filter(([b]) => b.bast);
  const o2 = new THREE.Object3D();
  const pose = (b: Bact, i: number, o: THREE.Object3D) => { o.position.set(...b.p); o.rotation.set(b.incl, b.giro, 0.3 * Math.sin(i)); };
  return (<group>
    <Inst g={bola(18)} m={mB} n={Math.max(1, esf.length)} f={(j, o) => { const e = esf[j]; if (!e) { o.scale.setScalar(0); return; } const [b, i] = e; pose(b, i, o); const al = b.alonga ?? 0; o.scale.set(b.s * (1 - 0.25 * al), b.s * (1 + 0.9 * al), b.s * (1 - 0.25 * al)); }} />
    <Inst g={G("bcBast", () => new THREE.CapsuleGeometry(0.55, 1.6, 6, 14))} m={mB} n={Math.max(1, bas.length)} f={(j, o) => { const e = bas[j]; if (!e) { o.scale.setScalar(0); return; } const [b, i] = e; pose(b, i, o); o.scale.setScalar(b.s); }} />
    <Inst g={G("bcCil", () => { const g = new THREE.CylinderGeometry(0.06, 0.03, 1, 4); g.translate(0, 0.5, 0); return g; })} m={mC} n={itens.length * NCIL} f={(j, o) => {
      const i = Math.floor(j / NCIL), c = j % NCIL, b = itens[i]; if (!b || b.s <= 0.0001) { o.scale.setScalar(0); return; }
      pose(b, i, o2); o2.scale.setScalar(b.s); o2.updateMatrix();
      const a = (2 * Math.PI * c) / NCIL + 0.3 * Math.sin(i), el = b.bast ? 0 : (c % 2 ? 0.6 : -0.6), sw = 0.35 * Math.sin((2 * Math.PI * t) / PERB.p30 + c + i);
      const r = b.bast ? 0.55 : 1, dirV = new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el) + (b.bast ? (c / NCIL - 0.5) * 1.6 : 0) * 0, Math.sin(a) * Math.cos(el));
      const base = new THREE.Vector3(dirV.x * r, b.bast ? (c / NCIL - 0.5) * 1.6 : dirV.y * r, dirV.z * r).applyMatrix4(o2.matrix);
      o.position.copy(base);
      const d = new THREE.Vector3(dirV.x, b.bast ? 0 : dirV.y, dirV.z).applyQuaternion(o2.quaternion).normalize();
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), sw));
      o.scale.set(b.s * 0.9, b.s * 0.85, b.s * 0.9);
    }} />
  </group>);
};

// =====================================================================================================================
// A MESA DE ALMOÇO DE MAQUETE: toalha xadrez terracota e creme, prato com restos, copo, guardanapo, pote de palitos;
// parede creme-quente com janela de luz quente; piso. Tampo em y = MESA.h; o centro do tampo em (0, h, 0).
// =====================================================================================================================
export const MESA = { h: 0.42, w: 1.1, d: 0.7, parede: -0.9, janela: { c: [0.35, 0.95, -0.89] as Vec3, w: 0.7, h: 0.6 } } as const;
const texXadrez = () => pinta("bcXadrez", 512, 512, (g) => {
  g.fillStyle = CB.creme; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(181,87,58,0.55)"; g.fillRect(i * 64, 0, 32, 512); g.fillRect(0, i * 64, 512, 32); }
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = "rgba(160,70,45,0.6)"; g.fillRect(i * 64, j * 64, 32, 32); }
}, { rep: true });
export const POTE: Vec3 = [-0.36, MESA.h, -0.12];
export const PRATO: Vec3 = [0.05, MESA.h, 0.02];
export const COPO: Vec3 = [0.34, MESA.h, -0.14];
export const Mesa: React.FC<{ t: number; luz?: number; fiapo?: number; pilha?: number; caiPilha?: number; sobe?: number; janela?: boolean; k?: string }> = ({ t, luz = 1, fiapo = 0, pilha = 0, caiPilha = -1, sobe = 0, janela = true, k = "a" }) => {
  const { h, w, d } = MESA, mT = mat("bcToalha", () => { const tx = texXadrez().clone(); tx.repeat.set(3, 2); tx.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }); });
  const mL = mat("bcToalhaL", () => { const tx = texXadrez().clone(); tx.repeat.set(3, 0.4); tx.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85 }); });
  const mPorc = mat("bcPorc", () => new THREE.MeshPhysicalMaterial({ color: "#FBF7EF", roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06 }));
  const mJ = liga(matF("janela", CB.janela, { roughness: 1 }), 0.6 + 0.8 * luz);
  return (<group>
    {/* parede, janela de luz quente e piso */}
    <mesh geometry={G("bcParede", () => new THREE.PlaneGeometry(5, 3))} material={mat("bcParedeM", () => new THREE.MeshStandardMaterial({ color: CB.parede, roughness: 0.9 }))} position={[0, 1.3, MESA.parede]} receiveShadow />
    {janela ? <group>
      <mesh geometry={G("bcJanela", () => new THREE.PlaneGeometry(1, 1))} material={mJ} position={[MESA.janela.c[0], MESA.janela.c[1], MESA.janela.c[2]]} scale={[MESA.janela.w, MESA.janela.h, 1]} />
      {[[0, 0.31, 0.74, 0.03], [0, -0.31, 0.74, 0.03], [0.36, 0, 0.03, 0.64], [-0.36, 0, 0.03, 0.64], [0, 0, 0.74, 0.02], [0, 0, 0.02, 0.6]].map(([x, y, sw, sh], i) => <mesh key={i} geometry={G("bcCaixilho", () => new THREE.BoxGeometry(1, 1, 0.02))} material={mat("bcCaixM", () => new THREE.MeshStandardMaterial({ color: "#7A5A3C", roughness: 0.6 }))} position={[MESA.janela.c[0] + x, MESA.janela.c[1] + y, MESA.janela.c[2] + 0.01]} scale={[sw, sh, 1]} />)}
      <Halo3D p={[MESA.janela.c[0], MESA.janela.c[1], MESA.janela.c[2] + 0.1]} r={0.6} cor="#FFD79A" a={0.35 * luz} k="janH" />
    </group> : null}
    <mesh geometry={G("bcPiso", () => new THREE.PlaneGeometry(5, 4))} material={mat("bcPisoM", () => new THREE.MeshStandardMaterial({ color: CB.piso, roughness: 0.7 }))} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.8]} receiveShadow />
    {/* a mesa: tampo com toalha (caindo nos lados) e pés */}
    <mesh geometry={G("bcTampo", () => new THREE.BoxGeometry(w, 0.02, d))} material={mT} position={[0, h - 0.01, 0]} castShadow receiveShadow />
    <mesh geometry={G("bcSaiaF", () => new THREE.BoxGeometry(w, 0.12, 0.006))} material={mL} position={[0, h - 0.07, d / 2]} castShadow />
    <mesh geometry={G("bcSaiaL", () => new THREE.BoxGeometry(0.006, 0.12, d))} material={mL} position={[-w / 2, h - 0.07, 0]} castShadow />
    <mesh geometry={G("bcSaiaL", () => new THREE.BoxGeometry(0.006, 0.12, d))} material={mL} position={[w / 2, h - 0.07, 0]} castShadow />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} geometry={G("bcPe", () => new THREE.BoxGeometry(0.04, h - 0.13, 0.04))} material={mat("bcPeM", () => new THREE.MeshStandardMaterial({ color: "#6E4E32", roughness: 0.6 }))} position={[a * (w / 2 - 0.06), (h - 0.13) / 2, b * (d / 2 - 0.06)]} castShadow />)}
    {/* o prato vazio com restos */}
    <group position={PRATO}>
      <mesh geometry={G("bcPrato", () => { const pts = [[0, 0.002], [0.12, 0.002], [0.15, 0.012], [0.175, 0.022], [0.18, 0.02], [0.155, 0.008], [0.12, 0.006], [0, 0.006]].map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(pts, 48); })} material={mPorc} castShadow receiveShadow />
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} geometry={bola(8)} material={mat(`bcResto${i % 3}`, () => new THREE.MeshStandardMaterial({ color: ["#F4EEDC", "#5A3A22", "#C98A3A"][i % 3], roughness: 0.6 }))} position={[0.09 * (hash(i, 3) - 0.5) + 0.03, 0.01, 0.09 * (hash(i, 5) - 0.5)]} scale={[0.008 + 0.004 * hash(i, 7), 0.004, 0.005 + 0.003 * hash(i, 9)]} />)}
      {/* o fiapo de comida (balança) */}
      <group position={[0.05, 0.008, 0.03]} rotation={[0, 0.6, 0.25 * fiapo]}>
        <mesh geometry={G("bcFiapo", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0.015, 0.012, 0.004], [0.03, 0.016, -0.004], [0.045, 0.01, 0]].map((q) => new THREE.Vector3(...(q as Vec3)))), 20, 0.0016, 6))} material={mat("bcFiapoM", () => new THREE.MeshStandardMaterial({ color: "#3F7A3C", roughness: 0.5 }))} />
      </group>
      {/* garfo deitado */}
      <mesh geometry={G("bcGarfo", () => new THREE.BoxGeometry(0.17, 0.004, 0.014))} material={mat("bcGarfoM", () => new THREE.MeshPhysicalMaterial({ color: "#C9D0DA", metalness: 0.8, roughness: 0.25 }))} position={[0.0, 0.01, 0.13]} rotation={[0, 0.25, 0]} castShadow />
    </group>
    {/* copo de vidro com um pouco de água */}
    <group position={COPO}>
      <mesh geometry={G("bcCopo", () => new THREE.CylinderGeometry(0.04, 0.034, 0.13, 32, 1, true))} material={matVidroB(CB.ceuL, 0.28, "copo", 0.08)} position={[0, 0.065, 0]} renderOrder={6} />
      <mesh geometry={G("bcCopoAgua", () => new THREE.CylinderGeometry(0.037, 0.034, 0.05, 32))} material={matVidroB(CB.ceu, 0.35, "copoA", 0.12)} position={[0, 0.026, 0]} renderOrder={5} />
    </group>
    {/* guardanapo dobrado */}
    <mesh geometry={G("bcGuard", () => new THREE.BoxGeometry(0.12, 0.012, 0.12))} material={mat("bcGuardM", () => new THREE.MeshStandardMaterial({ color: "#F7F1E3", roughness: 0.9 }))} position={[0.3, h + 0.006, 0.18]} rotation={[0, 0.4, 0]} castShadow />
    {/* pote de palitos */}
    <PotePalitos p={POTE} t={t} pilha={pilha} cai={caiPilha} sobe={sobe} k={k} />
  </group>);
};
/** o pote de palitos (cerâmica) + pilha de palitos usados ao lado (`pilha` 0–1) + 1 palito caindo na pilha (`cai` 0–1)
 *  + 1 palito subindo e raspando a borda do pote (`sobe` 0–1; 0 = nem aparece fora dos outros) */
export const PotePalitos: React.FC<{ p: Vec3; t: number; pilha?: number; cai?: number; sobe?: number; k?: string }> = ({ p, pilha = 0, cai = -1, sobe = 0, k = "a" }) => (<group position={p}>
  {sobe > 0 ? <PalitoMadeira p={[0.026 - 0.004 * sobe, 0.012 + 0.075 * sobe, 0.006]} dir={[-0.2 - 0.1 * sobe, 1, 0.05]} L={0.13} R={0.0026} farpas={1} k={`sobe${k}`} /> : null}
  <mesh geometry={G("bcPote", () => new THREE.CylinderGeometry(0.038, 0.034, 0.08, 28))} material={mat("bcPoteM", () => new THREE.MeshPhysicalMaterial({ color: CB.terracota, roughness: 0.4, clearcoat: 0.6 }))} position={[0, 0.04, 0]} castShadow receiveShadow />
  {Array.from({ length: 11 }, (_, i) => { const a = 2 * Math.PI * hash(i, 11), r = 0.022 * Math.sqrt(hash(i, 13)); return <PalitoMadeira key={i} p={[r * Math.cos(a), 0.012, r * Math.sin(a)]} dir={[0.12 * Math.cos(a), 1, 0.12 * Math.sin(a)]} L={0.13} R={0.0024} farpas={0} k={`pote${k}`} />; })}
  {/* a pilha de palitos usados (deitados ao lado do pote; crescem de escala 0) */}
  {Array.from({ length: 7 }, (_, i) => { const s = c01(pilha * 7 - i); return <PalitoMadeira key={`u${i}`} p={[0.06 + 0.018 * hash(i, 21), 0.003 + 0.0045 * (i % 3), 0.05 + 0.03 * hash(i, 23)]} dir={[Math.cos(0.4 + 1.2 * hash(i, 25)), 0.02, Math.sin(0.4 + 1.2 * hash(i, 25))]} L={0.13} R={0.0024} farpas={0} s={s} k={`pilha${k}`} />; })}
  {cai >= 0 && cai <= 1.5 ? <PalitoMadeira p={[0.07, 0.006 + 0.16 * Math.max(0, 1 - cai) ** 2, 0.085]} dir={[Math.cos(0.9 + 1.4 * c01(cai)), 0.5 * (1 - c01(cai)) + 0.02, Math.sin(0.9 + 1.4 * c01(cai))]} L={0.13} R={0.0024} farpas={0} k={`cai${k}`} /> : null}
</group>);
/** a cadeira (o Palito senta de frente para a câmera, ao lado da mesa) */
export const Cadeira: React.FC<{ p: Vec3; rotY?: number; assento: number }> = ({ p, rotY = 0, assento }) => {
  const m = mat("bcCadM", () => new THREE.MeshStandardMaterial({ color: "#8A6440", roughness: 0.55 }));
  return (<group position={p} rotation={[0, rotY, 0]}>
    <mesh geometry={G("bcCadAss", () => new THREE.BoxGeometry(0.3, 0.025, 0.26))} material={m} position={[0, assento, 0]} castShadow receiveShadow />
    <mesh geometry={G("bcCadEnc", () => new THREE.BoxGeometry(0.3, 0.32, 0.025))} material={m} position={[0, assento + 0.17, -0.12]} castShadow />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} geometry={G("bcCadPe", () => new THREE.BoxGeometry(0.022, 1, 0.022))} material={m} position={[a * 0.13, assento / 2, b * 0.11]} scale={[1, assento, 1]} castShadow />)}
  </group>);
};

// ---------- calendário de maquete: 3 folhas viradas uma de cada vez (rotação contínua em volta da borda de cima) ----------
const texFolhaB = (k: number) => pinta(`bcFolhaCal${k}`, 256, 320, (g) => {
  g.fillStyle = "#FBF4E4"; g.fillRect(0, 0, 256, 320); g.fillStyle = [CB.terracota, "#8A5A3A", "#5E7A52", "#C98A3A"][k % 4]; g.fillRect(0, 0, 256, 70);
  g.fillStyle = "rgba(42,28,18,0.22)"; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.fillRect(14 + c * 33, 92 + r * 44, 26, 34);
  g.fillStyle = "rgba(255,255,255,0.55)"; g.fillRect(90, 24, 76, 22);
});
export const Calendario3: React.FC<{ p: Vec3; rotY?: number; s?: number; vira: [number, number, number] }> = ({ p, rotY = 0, s = 1, vira }) => {
  const w = 0.2, h = 0.25;
  return s <= 0.001 ? null : (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <mesh geometry={G("bcCalBloco", () => new THREE.BoxGeometry(w, h, 0.03))} material={mat("bcCalLado", () => new THREE.MeshStandardMaterial({ color: "#E9DFC9", roughness: 0.8 }))} position={[0, h / 2, -0.017]} castShadow />
    <mesh geometry={G("bcCalFolha", () => new THREE.PlaneGeometry(w, h))} material={mat("bcCalF3", () => new THREE.MeshStandardMaterial({ map: texFolhaB(3), roughness: 0.7 }))} position={[0, h / 2, 0.0005]} />
    {[0, 1, 2].map((i) => (
      <group key={i} position={[0, h, 0.002 + 0.0015 * (3 - i)]} rotation={[-Math.PI * 0.97 * vira[i], 0, 0]}>
        <mesh geometry={G("bcCalFolha", () => new THREE.PlaneGeometry(w, h))} material={mat(`bcCalF${i}`, () => new THREE.MeshStandardMaterial({ map: texFolhaB(i), roughness: 0.7, side: THREE.DoubleSide }))} position={[0, -h / 2, 0]} />
      </group>))}
    {[-0.05, 0.05].map((x) => <mesh key={x} geometry={G("bcCalAro", () => new THREE.TorusGeometry(0.012, 0.003, 8, 20))} material={mat("bcAro", () => new THREE.MeshPhysicalMaterial({ color: "#C9D0DA", metalness: 0.9, roughness: 0.2 }))} position={[x, h, 0.004]} />)}
  </group>);
};

// ---------- o cubo de gelo de vidro azul-gelo ----------
export const CuboGelo: React.FC<{ p: Vec3; s?: number; rot?: Vec3; brilho?: number }> = ({ p, s = 1, rot = [0.2, 0.5, 0.1], brilho = 0 }) => s <= 0.001 ? null : (
  <group position={p} rotation={rot} scale={s}>
    <mesh geometry={G("bcGelo", () => { const g = new THREE.BoxGeometry(0.05, 0.05, 0.05, 6, 6, 6); const q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(q, i), c = v.clone().clampScalar(-0.019, 0.019), d = v.clone().sub(c); if (d.length() > 0) d.setLength(0.006); q.setXYZ(i, c.x + d.x, c.y + d.y, c.z + d.z); } g.computeVertexNormals(); return g; })} material={liga(matVidroB(CB.gelo, 0.62, "gelo", 0.2), 0.2 + 0.4 * brilho)} renderOrder={9} castShadow />
    <Halo3D p={[0.01, 0.015, 0.02]} r={0.03} cor={CB.ceuL} a={0.3 + 0.3 * brilho} k="geloH" />
  </group>
);
/** anel de alerta coral que se expande (k 0→1) no plano perpendicular a `normal` */
export const AnelAlerta: React.FC<{ p: Vec3; k: number; R: number; normal?: Vec3; chave: string }> = ({ p, k, R, normal = [0, 0, 1], chave }) => {
  if (k <= 0 || k >= 1) return null;
  const m = liga(matVidroB(CB.coral, 0.8, `anel${chave}`, 1.2), 1.4, CB.coral, CB.coral, 0.85 * (1 - k) ** 1.2);
  return <mesh geometry={G("bcAnel", () => new THREE.TorusGeometry(1, 0.035, 8, 72))} material={m} position={p} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), V3(normal).normalize())} scale={R * (0.25 + 0.75 * Math.sqrt(k))} renderOrder={12} />;
};

// ---------- a seta circular de vidro coral (o ciclo) ----------
export const SetaCircular: React.FC<{ p: Vec3; s: number; giro?: number; quat?: THREE.Quaternion; R?: number }> = ({ p, s, giro = 0, quat, R = 0.09 }) => s <= 0.001 ? null : (
  <group position={p} quaternion={quat} scale={s}>
    <group rotation={[0, 0, giro]}>
      <mesh geometry={G(`bcSetaArco${R}`, () => new THREE.TorusGeometry(R, R * 0.14, 14, 80, Math.PI * 1.62))} material={matVidroB(CB.coral, 0.75, "seta", 0.55)} renderOrder={9} />
      <mesh geometry={G(`bcSetaPonta${R}`, () => new THREE.ConeGeometry(R * 0.32, R * 0.5, 20))} material={matVidroB(CB.coral, 0.8, "setaP", 0.6)} position={[R * Math.cos(Math.PI * 1.62), R * Math.sin(Math.PI * 1.62), 0]} rotation={[0, 0, Math.PI * 1.62]} renderOrder={9} />
    </group>
    <Halo3D p={[0, 0, 0]} r={R * 1.6} cor={CB.coral} a={0.22} k="setaH" />
  </group>
);

// ---------- comida de maquete ----------
export const Milho: React.FC<{ p: Vec3; rot?: Vec3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => s <= 0.001 ? null : (
  <mesh geometry={G("bcMilho", () => { const g = new THREE.SphereGeometry(1, 20, 14); const q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const y = q.getY(i); q.setXYZ(i, q.getX(i) * (1 - 0.3 * Math.max(0, -y)), y * 1.15, q.getZ(i) * 0.7); } g.computeVertexNormals(); return g; })} material={mat("bcMilhoM", () => new THREE.MeshPhysicalMaterial({ color: CB.milho, roughness: 0.3, clearcoat: 0.8 }))} position={p} rotation={rot} scale={0.011 * s} castShadow />
);
export const FibraCarne: React.FC<{ p: Vec3; rot?: Vec3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => s <= 0.001 ? null : (
  <group position={p} rotation={rot} scale={s}>
    {[0, 1, 2].map((i) => <mesh key={i} geometry={G(`bcCarne${i}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 6 }, (_, j) => new THREE.Vector3(-0.022 + 0.0088 * j, 0.0025 * Math.sin(j * 1.7 + i), 0.002 * (i - 1) + 0.0015 * Math.cos(j * 2.1 + i)))), 24, 0.0019, 6))} material={mat("bcCarneM", () => new THREE.MeshStandardMaterial({ color: CB.carne, roughness: 0.65 }))} castShadow />)}
  </group>
);
export const Folhinha: React.FC<{ p: Vec3; rot?: Vec3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => s <= 0.001 ? null : (
  <mesh geometry={G("bcFolhinha", () => { const sh = new THREE.Shape(); sh.moveTo(0, -0.016); sh.quadraticCurveTo(0.012, 0, 0, 0.016); sh.quadraticCurveTo(-0.012, 0, 0, -0.016); const g = new THREE.ShapeGeometry(sh, 16); const q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) q.setZ(i, 0.004 * Math.cos(q.getX(i) * 140)); g.computeVertexNormals(); return g; })} material={mat("bcFolhaM", () => new THREE.MeshPhysicalMaterial({ color: CB.folha, roughness: 0.4, clearcoat: 0.6, side: THREE.DoubleSide }))} position={p} rotation={rot} scale={s} castShadow />
);

// ---------- o fio dental menta (tubo fino por uma lista de pontos) ----------
export const FioDental: React.FC<{ pts: Vec3[]; brilho?: number; k?: string }> = ({ pts, brilho = 0, k = "a" }) => {
  const geo = React.useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V3)), 120, 0.0011, 6), [JSON.stringify(pts.map((p) => p.map((v) => +v.toFixed(5))))]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} material={liga(matF(`fio${k}`, CB.menta, { roughness: 0.3, clearcoat: 1 }), 0.35 + 0.8 * brilho)} castShadow />;
};

// ---------- etiqueta 3D: placa de vidro com texto bold condensada (sempre de frente para a câmera) ----------
const texEtqVidro = (txt: string) => pinta(`bcEtq${txt}`, 512, 128, (g) => {
  g.fillStyle = "rgba(243,246,253,0.92)"; g.beginPath(); g.roundRect(4, 4, 504, 120, 30); g.fill(); g.lineWidth = 7; g.strokeStyle = CB.traco; g.stroke();
  g.fillStyle = CB.traco; g.font = "700 80px Oswald, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 68, 460);
});
export const ETQ = { w: 0.084, h: 0.021 } as const;
export const EtiquetaVidro: React.FC<{ p: Vec3; texto: string; s: number; cam: Cam; ancora?: Vec3 }> = ({ p, texto, s, cam, ancora }) => s <= 0.001 ? null : (<group>
  <group position={p} quaternion={quatCam(cam)} scale={s}>
    <mesh geometry={G("bcEtqV", () => new THREE.BoxGeometry(ETQ.w, ETQ.h, 0.003))} material={matVidroB(CB.perola, 0.4, "etq", 0.3)} renderOrder={14} />
    <mesh geometry={G("bcEtqP", () => new THREE.PlaneGeometry(ETQ.w, ETQ.h))} material={mat(`bcEtqT${texto}`, () => new THREE.MeshBasicMaterial({ map: texEtqVidro(texto), transparent: true, depthWrite: false }))} position={[0, 0, 0.0018]} renderOrder={15} />
  </group>
  {ancora ? (() => { const a = V3(ancora), b = V3(p), c = a.clone().lerp(b, 0.5), L = a.distanceTo(b); return <mesh geometry={G("bcEtqFio", () => new THREE.CylinderGeometry(0.0005, 0.0005, 1, 5))} material={mat("bcEtqFioM", () => new THREE.MeshStandardMaterial({ color: CB.traco }))} position={[c.x, c.y, c.z]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())} scale={[1, L * s, 1]} />; })() : null}
</group>);

// ---------- poeira e brilho (instanciados, semente fixa; períodos que dividem 1980 quadros) ----------
export const PoeiraB: React.FC<{ c: Vec3; tam: Vec3; t: number; n?: number; r?: number; k: string; a?: number; cor?: string }> = ({ c, tam, t, n = 30, r = 0.002, k, a = 0.4, cor = CB.mantL }) => {
  const m = mat(`poeiraB${k}`, () => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.5, depthWrite: false })) as THREE.MeshBasicMaterial;
  m.opacity = a;
  return <Inst g={bola(8)} m={m} n={n} ordem={3} f={(i, o) => {
    const ph = 2 * Math.PI * hash(i, 31), w = (2 * Math.PI) / PERB.p660;
    o.position.set(c[0] + tam[0] * (hash(i, 33) - 0.5) + 0.06 * tam[0] * Math.sin(w * t + ph), c[1] + tam[1] * (hash(i, 35) - 0.5) + 0.08 * tam[1] * Math.sin(w * 2 * t + ph * 1.3), c[2] + tam[2] * (hash(i, 37) - 0.5) + 0.05 * tam[2] * Math.cos(w * 3 * t + ph));
    o.scale.setScalar(r * (0.5 + hash(i, 39)) * (0.75 + 0.25 * Math.sin((2 * Math.PI * t) / PERB.p99 + ph)));
  }} />;
};
/** fundo escuro-quente do interior da boca (atrás dos dentes, para o vão aparecer escuro) */
export const FundoBoca: React.FC<{ z?: number; luz?: number }> = ({ z = -0.12, luz = 1 }) => (
  <mesh geometry={G("bcFundoBoca", () => new THREE.PlaneGeometry(1.4, 1.0))} material={liga(matF("fundoBoca", CB.interior, { roughness: 0.5, clearcoat: 0.6 }), 0.25 * luz, CB.interiorL)} position={[0, 0.02, z]} receiveShadow />
);
export { Halo3D, c01, hash, mix, mixCor };
export type { Vec3 };
