// Kit "garganta" (Short da úvula, "a campainha da garganta"): maquetes 3D de VIDRO ROSA LISO, estilizadas, sem realismo
// médico e sem nojo. Peças:
//  · BOCA3D — a boca e a garganta vistas de frente (cavidade elipsoidal rosa, céu da boca em arco, a ÚVULA = gota alongada
//    pendurada no centro, língua lisa, dentes pérola, o túnel escuro da garganta atrás da úvula). A úvula balança, sobe,
//    incha por degraus (contorno coral), encolhe até zero; pontinhos de glândulas no macro; GOTINHAS de saliva azul-claras
//    instanciadas; a mucosa empalidece para AREIA com rachadinhas finas e poeirinhas secas.
//  · CORTECABECA — corte lateral (sagital) de uma cabeça de vidro: o caminho do nariz, o palato mole e a úvula que SOBEM e
//    fecham o nariz com uma TAMPA de contorno menta, o GOLE de água azul-clara descendo; a úvula inchada estreitando o ar.
//  · LANTERNA de vidro com luz quente; VITRINE com oito pedestais e cabeças de mamíferos de vidro (formas genéricas; só os
//    dois BABUÍNOS têm cara de macaco); FEIXE de luz; LABORATÓRIO (bancada, modelo de vidro da úvula, painel de quadros
//    de vidro menta/tracejados coral); PÓLEN espinhoso; ONDAS DE RONCO; COPO vazio com uma gota; HOSPITAL de maquete
//    (placa com cruz menta, porta de vidro deslizante, luz quente); ESPELHO de banheiro de maquete.
// Tudo é função fechada dos parâmetros (que vêm do quadro) e de semente fixa: nada guarda estado entre quadros.
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CameraLivre3D, type Cam } from "../nanquim3d";
import type { Vec3 } from "../Planeta3D";
import { G, Inst, bola, c01, hash, mat, mix, mixCor, pinta, quatCam } from "../banho/base";
import { Halo3D, acende, caixa, cil, matE } from "../pele/base";
import { Linha3D, extrude, suave, anatomia, deslocaDentro, useGeo } from "../anatomia/base";
import { lisaB, vidroB, luzB } from "../banheiro/base";

export { G, Inst, bola, c01, hash, mat, mix, mixCor, pinta, quatCam, Halo3D, acende, caixa, cil, matE, Linha3D };
export const PI = Math.PI;
type P2 = [number, number];

// ---------- cores reservadas (nunca trocam de dono) ----------
export const CG = {
  noite: "#0E1630", noiteE: "#0B1024", noiteL: "#1C2A55",
  /** a úvula e a garganta (sempre) */ rosa: "#F7A8B8", rosaF: "#D9798F", rosaL: "#FCD6DE", mucosa: "#F3B3C1", mucosaF: "#C97287", fundo: "#4A1426", fundoE: "#22070F",
  lingua: "#EA8C9E", linguaF: "#C2667A",
  /** água e saliva */ agua: "#8FD3F4", aguaF: "#4E9FD0", aguaL: "#D6F0FC",
  /** garganta seca */ areia: "#E8D5B0", areiaF: "#A88A5E", areiaE: "#7E6440",
  /** bactéria */ bact: "#B07A3A",
  /** alerta, inchaço, lacunas */ coral: "#E0533F", coralL: "#F4A08F",
  /** textos de apoio, pólen, palavra falada */ mant: "#FFD45C", mantF: "#D9A21C",
  /** função, proteção, dica */ menta: "#A8F0C6", mentaF: "#3FAF7E",
  perola: "#F3F6FD", quente: "#FFC27A", quenteL: "#FFE3B8", vidro: "#C9D6EE", vidroL: "#E4ECFA", traco: "#2A1C12",
} as const;

// ---------- materiais ----------
const fis = (k: string, o: THREE.MeshPhysicalMaterialParameters) => mat(`gg${k}`, () => new THREE.MeshPhysicalMaterial(o)) as THREE.MeshPhysicalMaterial;
/** vidro rosa liso (opaco, brilho de vidro: clearcoat + sheen) */
export const vidroRosa = (k: string, cor: string = CG.rosa) => fis(`vr${k}`, { color: cor, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.8, sheenColor: new THREE.Color(CG.rosaL), sheenRoughness: 0.3, emissive: new THREE.Color(cor), emissiveIntensity: 0.08 });
export const matDente = () => fis("dente", { color: "#EEF1F8", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.5, sheenColor: new THREE.Color("#FFFFFF") });
export const matVidroP = (k: string, cor: string = CG.vidro, op = 0.35) => fis(`vp${k}`, { color: cor, transparent: true, opacity: op, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(cor), emissiveIntensity: 0.12 });
const texGrad = (k: string, paradas: [number, string][], w = 8, h = 256, vertical = true) => pinta(k, vertical ? w : h, vertical ? h : w, (g) => { const gr = vertical ? g.createLinearGradient(0, 0, 0, h) : g.createLinearGradient(0, 0, h, 0); paradas.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, vertical ? w : h, vertical ? h : w); });

// =====================================================================================================================
// BOCA3D — a boca e a garganta de frente. Unidade "u" (a boca tem ~1,2 u de largura). A abertura da boca fica em z = 0;
// a garganta afunda para −z. A cavidade é um elipsoide (BackSide) com um furo macio no fundo onde começa o túnel.
// =====================================================================================================================
export const BOCA = { c: [0, 0, -0.55] as Vec3, r: [0.62, 0.5, 0.95] as Vec3, furo: 0.2, arco: { y: -0.1, z: -1.05, R: 0.4, r: 0.07 }, uv: { L: 0.36 }, lingua: { c: [0, -0.43, -0.55] as Vec3, r: [0.5, 0.2, 0.82] as Vec3 }, tunel: { z0: -1.42, z1: -3.2, rx: 0.17, ry: 0.15 } };
/** o pivô da úvula (no topo do arco do céu da boca) */
export const PIVO_UV: Vec3 = [0, BOCA.arco.y + BOCA.arco.R, BOCA.arco.z];
export type Gotinha = { p: Vec3; s: number; alonga?: number };
export type BocaEstado = {
  t: number;
  /** balanço da úvula (rad, em volta do eixo z: esquerda-direita) e a subida (0–1: gira para trás e para cima) */ ang?: number; sobe?: number;
  /** inchaço (1 = normal … 2 = inchada), contorno coral 0–1, escala de saída (1 = presente … 0 = sumiu) e vibração (rad) */ esc?: number; coral?: number; s?: number; vibra?: number;
  /** pontinhos de glândulas 0–1, garganta seca 0–1, rachadinhas 0–1, poeirinhas (s desde que começam; < 0 = nenhuma) */ glandulas?: number; seca?: number; racha?: number; poeira?: number;
  /** gotinhas de saliva (azul-claras) */ gotas?: Gotinha[];
  /** brilho rosa da úvula (pulso) */ brilho?: number;
  /** sem dentes (planos de dentro da garganta) */ dentes?: boolean;
  /** ONDA DE COR na garganta inteira (mucosa, céu da boca, língua): 0 = nada … 1 = toda na cor `flashCor` */ flash?: number; flashCor?: string;
};
/** perfil da gota alongada (y de 0 no topo até −1 na ponta; raio relativo ao comprimento) */
const PERFIL_UV: P2[] = (() => { const p: P2[] = []; for (let i = 0; i <= 40; i++) { const u = i / 40, y = -u; const bulbo = 0.235 * Math.sin(PI * Math.max(0, Math.min(1, (u - 0.18) / 0.82)) ** 0.8) * (u > 0.18 ? 1 : 0), haste = 0.16 * (1 - u * 0.6); let r = Math.max(haste * (u < 0.35 ? 1 : 1 - (u - 0.35) / 0.4), bulbo); if (u > 0.93) r *= Math.sqrt(Math.max(0, (1 - u) / 0.07)); p.push([Math.max(0.0001, r), y]); } p[40] = [0.0001, -1]; return p; })();
/** raio da úvula (em L) na altura relativa u (0 topo … 1 ponta) */
export const raioUv = (u: number) => { const i = Math.min(39, Math.floor(c01(u) * 40)), f = c01(u) * 40 - i; return mix(PERFIL_UV[i][0], PERFIL_UV[i + 1][0], f); };
export const geoUvula = () => G("ggUvula", () => new THREE.LatheGeometry([new THREE.Vector2(0.0001, 0.0), ...PERFIL_UV.map(([r, y]) => new THREE.Vector2(r, y))], 48));
export const geoUvulaC = () => G("ggUvulaC", () => new THREE.LatheGeometry([new THREE.Vector2(0.0001, 0.012), ...PERFIL_UV.map(([r, y], i) => new THREE.Vector2(r * 1.13 + (i === 40 ? 0 : 0.012), y * 1.03 + 0.012))], 48));
/** transformação da úvula: onde fica um ponto (u ∈ 0–1 ao longo, φ em volta, 0 = de frente) no mundo da boca */
export const pontoUvula = (e: BocaEstado, u: number, phi = 0, fora = 1.0): Vec3 => {
  const L = BOCA.uv.L, esc = e.esc ?? 1, s = e.s ?? 1, sy = (1 + 0.45 * (esc - 1)) * s, sxz = esc * s, r = raioUv(u) * L * fora;
  let x = r * Math.sin(phi) * sxz, y = -u * L * sy, z = r * Math.cos(phi) * sxz;
  const a = -(e.sobe ?? 0) * 1.05, cy = Math.cos(a), sa = Math.sin(a); [y, z] = [y * cy - z * sa, y * sa + z * cy];
  const b = (e.ang ?? 0) + (e.vibra ?? 0), cb = Math.cos(b), sb = Math.sin(b); [x, y] = [x * cb - y * sb, x * sb + y * cb];
  return [PIVO_UV[0] + x, PIVO_UV[1] + y, PIVO_UV[2] + z];
};
/** a ponta da úvula */
export const pontaUvula = (e: BocaEstado) => pontoUvula(e, 0.985, 0, 0);
const geoCavidade = () => G("ggCav", () => { const g = new THREE.SphereGeometry(1, 72, 54); g.rotateX(-PI / 2); return g; });
const alphaFuro = () => pinta("ggFuro", 8, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); const f = BOCA.furo / PI; gr.addColorStop(0, "#000000"); gr.addColorStop(f * 0.78, "#000000"); gr.addColorStop(f * 1.12, "#FFFFFF"); gr.addColorStop(1, "#FFFFFF"); g.fillStyle = gr; g.fillRect(0, 0, 8, 512); }, { cor: false });
/** o "céu" do arco: a cortina do palato mole entre o teto e o arco (forma 2D extrudada fina) */
const geoCortina = () => G("ggCortina", () => {
  const s = Math.sqrt(1 - ((BOCA.arco.z - BOCA.c[2]) / BOCA.r[2]) ** 2) * 0.985, ex = BOCA.r[0] * s, ey = BOCA.r[1] * s, n = 40, out: P2[] = [];
  for (let i = 0; i <= n; i++) { const a = mix(-0.12, PI + 0.12, i / n); out.push([ex * Math.cos(a), ey * Math.sin(a)]); }
  for (let i = n; i >= 0; i--) { const a = mix(-0.12, PI + 0.12, i / n); out.push([BOCA.arco.R * Math.cos(a) * 1.0, BOCA.arco.y + BOCA.arco.R * Math.sin(a)]); }
  return extrude(out, 0.05, 0.012, [], 0.025, 3);
});
const geoArco = () => G("ggArco", () => { const g = new THREE.TorusGeometry(BOCA.arco.R, BOCA.arco.r, 18, 90, PI + 0.5); g.rotateZ(-0.25); return g; });
const geoTunel = () => G("ggTunel", () => { const L = BOCA.tunel.z0 - BOCA.tunel.z1, g = new THREE.CylinderGeometry(1, 1, L, 48, 8, true); g.rotateX(PI / 2); g.translate(0, 0, (BOCA.tunel.z0 + BOCA.tunel.z1) / 2); return g; });
const texTunel = () => texGrad("ggTunelT", [[0, CG.mucosaF], [0.25, "#9A4A62"], [0.65, CG.fundo], [1, CG.fundoE]], 8, 256, false);
/** dentes: arcos de cima e de baixo na boca (pérola) */
const DENTES = (() => { const L: { p: Vec3; rot: number; w: number; h: number; cima: boolean }[] = []; [true, false].forEach((cima) => { for (let i = 0; i < 8; i++) { const a = mix(-0.95, 0.95, i / 7), w = 0.13 - 0.025 * Math.abs(a); L.push({ p: [0.5 * Math.sin(a), cima ? 0.36 - 0.05 * a * a : -0.31 + 0.05 * a * a, 0.04 - 0.36 * (1 - Math.cos(a))], rot: -a, w, h: cima ? 0.12 : 0.1, cima }); } }); return L; })();
/** rachadinhas finas da mucosa seca (pontos sobre o elipsoide, na parte de trás e nos lados) */
const RACHAS: Vec3[][] = Array.from({ length: 16 }, (_, i) => {
  const th0 = 0.35 + 0.95 * hash(i, 11), ph0 = 2 * PI * hash(i, 12), pts: Vec3[] = [];
  for (let j = 0; j < 6; j++) { const th = th0 + 0.07 * j * (hash(i, 13) < 0.5 ? 1 : -1) + 0.03 * (hash(i * 7 + j, 14) - 0.5), ph = ph0 + 0.09 * j + 0.08 * (hash(i * 7 + j, 15) - 0.5); const z = -Math.cos(th), r = Math.sin(th); pts.push([BOCA.c[0] + BOCA.r[0] * 0.975 * r * Math.cos(ph), BOCA.c[1] + BOCA.r[1] * 0.975 * r * Math.sin(ph), BOCA.c[2] + BOCA.r[2] * 0.975 * z]); }
  return pts;
}).filter((pts) => pts[0][1] > -0.28);
export const Boca3D: React.FC<{ e: BocaEstado; k: string }> = ({ e, k }) => {
  const seca = c01(e.seca ?? 0), s = e.s ?? 1, esc = e.esc ?? 1;
  const mCav = fis(`cav${k}`, { color: CG.mucosa, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.6, sheenColor: new THREE.Color(CG.rosaL), side: THREE.BackSide, transparent: true, alphaMap: alphaFuro(), depthWrite: true, emissive: new THREE.Color(CG.mucosaF), emissiveIntensity: 0.1 });
  mCav.color.set(mixCor(CG.mucosa, CG.areia, seca)); mCav.emissive.set(mixCor(CG.mucosaF, CG.areiaF, seca)); mCav.roughness = mix(0.3, 0.75, seca); mCav.clearcoat = mix(1, 0.1, seca);
  const mCor = fis(`cor${k}`, { color: CG.mucosa, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.6, sheenColor: new THREE.Color(CG.rosaL), emissive: new THREE.Color(CG.mucosaF), emissiveIntensity: 0.12 });
  mCor.color.set(mixCor("#EFA3B4", CG.areia, seca)); mCor.emissive.set(mixCor(CG.mucosaF, CG.areiaF, seca)); mCor.roughness = mix(0.25, 0.75, seca); mCor.clearcoat = mix(1, 0.1, seca);
  const mArco = fis(`arco${k}`, { color: "#E995A8", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.7, sheenColor: new THREE.Color(CG.rosaL), emissive: new THREE.Color(CG.rosaF), emissiveIntensity: 0.1 });
  mArco.color.set(mixCor("#E995A8", CG.areiaF, seca * 0.8)); mArco.roughness = mix(0.2, 0.7, seca); mArco.clearcoat = mix(1, 0.1, seca);
  const mLing = fis(`lin${k}`, { color: CG.lingua, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.7, sheenColor: new THREE.Color("#FFD9E0"), emissive: new THREE.Color(CG.linguaF), emissiveIntensity: 0.08 });
  mLing.color.set(mixCor(CG.lingua, "#D9B48E", seca * 0.85)); mLing.roughness = mix(0.22, 0.75, seca); mLing.clearcoat = mix(1, 0.1, seca);
  const fl = c01(e.flash ?? 0), fc = e.flashCor ?? CG.coral;
  mArco.emissive.set(CG.rosaF); mLing.emissive.set(CG.linguaF); // valores de criação (a onda de cor abaixo não acumula entre quadros)
  if (fl > 0) { const fx = (m: THREE.MeshPhysicalMaterial) => { m.color.set(mixCor(`#${m.color.getHexString()}`, fc, fl)); m.emissive.set(mixCor(`#${m.emissive.getHexString()}`, fc, fl * 0.6)); }; fx(mCav); fx(mCor); fx(mArco); fx(mLing); }
  const mTun = fis(`tun${k}`, { color: "#FFFFFF", map: texTunel(), roughness: 0.4, clearcoat: 0.6, side: THREE.BackSide, emissive: new THREE.Color("#2A0A14"), emissiveIntensity: 0.2 });
  const mUv = vidroRosa(`uv${k}`); mUv.color.set(mixCor(CG.rosa, "#E9C9B4", seca * 0.8)); mUv.emissiveIntensity = 0.08 + 0.35 * (e.brilho ?? 0);
  const mC = acende(matE(`uvc${k}`, CG.coral, { transparent: true, side: THREE.BackSide, depthWrite: false, roughness: 0.4 }), 0.9, CG.coral, CG.coral, 0.85 * c01(e.coral ?? 0));
  const b = (e.ang ?? 0) + (e.vibra ?? 0), sy = (1 + 0.45 * (esc - 1)) * s, sxz = esc * s;
  const gl = c01(e.glandulas ?? 0) * s;
  const rachar = c01(e.racha ?? 0);
  return (<group>
    <mesh geometry={geoCavidade()} position={BOCA.c} scale={BOCA.r} material={mCav} renderOrder={-2} />
    <mesh geometry={geoTunel()} position={[0, 0, 0]} scale={[BOCA.tunel.rx, BOCA.tunel.ry, 1]} material={mTun} />
    <mesh geometry={G("ggTunelFim", () => new THREE.CircleGeometry(1, 40))} position={[0, 0, BOCA.tunel.z1 + 0.01]} scale={[BOCA.tunel.rx, BOCA.tunel.ry, 1]} material={fis("tunFim", { color: CG.fundoE, roughness: 1 })} />
    <mesh geometry={G("ggLabio", () => new THREE.TorusGeometry(1, 0.11, 14, 60))} position={[0, 0, BOCA.tunel.z0 - 0.02]} scale={[BOCA.tunel.rx * 1.02, BOCA.tunel.ry * 1.02, 0.45]} material={mCor} />
    <mesh geometry={geoCortina()} position={[0, 0, BOCA.arco.z]} material={mCor} />
    <mesh geometry={geoArco()} position={[0, BOCA.arco.y, BOCA.arco.z + 0.01]} material={mArco} />
    <mesh geometry={bola(40)} position={BOCA.lingua.c} scale={BOCA.lingua.r} material={mLing} />
    {/* a úvula */}
    {s > 0.002 ? <group position={PIVO_UV} rotation={[0, 0, b]}>
      <group rotation={[-(e.sobe ?? 0) * 1.05, 0, 0]} scale={[sxz * BOCA.uv.L, sy * BOCA.uv.L, sxz * BOCA.uv.L]}>
        <mesh geometry={geoUvula()} material={mUv} />
        {(e.coral ?? 0) > 0.003 ? <mesh geometry={geoUvulaC()} material={mC} renderOrder={3} /> : null}
        {gl > 0.003 ? <Inst g={bola(10)} m={fis("gland", { color: CG.rosaL, roughness: 0.15, clearcoat: 1, emissive: new THREE.Color(CG.rosaL), emissiveIntensity: 0.25 })} n={46} f={(i, o) => { const u = 0.28 + 0.62 * hash(i, 31), ph = (hash(i, 32) - 0.5) * 2.4, r = raioUv(u) * 0.995; o.position.set(r * Math.sin(ph), -u, r * Math.cos(ph)); o.scale.setScalar(gl * (0.011 + 0.008 * hash(i, 33))); }} /> : null}
      </group>
    </group> : null}
    {e.dentes !== false ? DENTES.map((d, i) => <mesh key={i} geometry={caixa(d.w, d.h, 0.08, 0.35)} position={d.p} rotation={[0, d.rot, 0]} material={matDente()} />) : null}
    {e.gotas && e.gotas.length ? <Inst g={bola(16)} m={fis("gota", { color: CG.agua, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.92, emissive: new THREE.Color(CG.aguaF), emissiveIntensity: 0.25, sheen: 0.6, sheenColor: new THREE.Color(CG.aguaL) })} n={e.gotas.length} f={(i, o) => { const g = e.gotas![i]; o.position.set(...g.p); o.scale.set(g.s, g.s * (g.alonga ?? 1.25), g.s); }} ordem={4} /> : null}
    {rachar > 0.003 ? RACHAS.map((pts, i) => <Linha3D key={i} pts={pts} r={0.0042} cor={CG.areiaE} a={0.85 * c01(rachar * 1.4 - 0.25 * hash(i, 4))} luz={0.05} k={`racha${k}${i}`} ate={c01(rachar * 1.5 - 0.3 * hash(i, 5))} ordem={1} />) : null}
    {(e.poeira ?? -1) >= 0 ? <Inst g={bola(8)} m={fis("poeira", { color: CG.areia, roughness: 0.9, emissive: new THREE.Color(CG.areia), emissiveIntensity: 0.35 })} n={90} f={(i, o) => { const tp = e.poeira! - 0.25 * hash(i, 41), v = c01(tp / 0.35); const x0 = (hash(i, 42) - 0.5) * 0.9, y0 = -0.3 + 0.2 * hash(i, 43), z0 = -0.4 - 0.9 * hash(i, 44); o.position.set(x0 + 0.05 * Math.sin(3 * Math.max(0, tp) + i), y0 + 0.12 * Math.max(0, tp) * (0.6 + hash(i, 45)), z0 + 0.03 * Math.max(0, tp)); o.scale.setScalar(v * (0.006 + 0.006 * hash(i, 46))); }} /> : null}
  </group>);
};
/** luzes da boca: hemisfério rosado, lanterna quente (ponto) e um preenchimento frio fraco */
export const LuzesBoca: React.FC<{ lant: Vec3; i?: number; frio?: Vec3; quente?: number }> = ({ lant, i = 1, frio = [0.3, 0.4, 1.2], quente = 1 }) => (<>
  <hemisphereLight args={["#FFE8EE", "#3A1626", Math.PI * 0.42]} />
  <ambientLight intensity={Math.PI * 0.1} color="#FFE6EA" />
  <pointLight position={lant} intensity={2.6 * i * quente} distance={0} decay={1.1} color={CG.quenteL} />
  <pointLight position={frio} intensity={0.55} distance={0} decay={0.8} color="#B9CCFF" />
</>);
/** a cena da boca (canvas cheio, fundo noite, sem sombras) */
export const CenaBoca: React.FC<{ cam: Cam; lant: Vec3; i?: number; children: React.ReactNode; w?: number; h?: number; fundo?: string | null; frio?: Vec3 }> = ({ cam, lant, i = 1, children, w = 1080, h = 1920, fundo = CG.noite, frio }) => (
  <AbsoluteFill style={{ backgroundColor: fundo ?? undefined }}>
    <ThreeCanvas width={w} height={h} flat camera={{ position: [0, 0, 5], fov: 30, near: 0.01, far: 60 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}>
      <CameraLivre3D cam={cam} />
      <LuzesBoca lant={lant} i={i} frio={frio} />
      {children}
    </ThreeCanvas>
  </AbsoluteFill>
);

// =====================================================================================================================
// CORTECABECA — corte sagital de uma cabeça de vidro (perfil olhando para +x; o corte em z = 0, a câmera olha de +z).
// Usa os contornos da cabeça do kit "anatomia" (metros, cabeça ≈ 0,38 m) com MATERIAIS NOVOS: casca de vidro pérola,
// palato marfim, língua rosa, o CAMINHO DO NARIZ (tubo de vidro claro) e a FARINGE (tubo rosa translúcido). O palato mole
// com a úvula é uma aba recalculada por quadro: pendurada (sobe = 0) → levantada fechando o nariz (sobe = 1).
// =====================================================================================================================
export const CORTE = (() => {
  const a = anatomia({ lingua: 0.55 });
  const nariz: Vec3[] = [[0.097, 0.016, 0], [0.082, 0.03, 0], [0.05, 0.041, 0], [0.0, 0.045, 0], [-0.04, 0.041, 0], [-0.066, 0.031, 0], [-0.082, 0.014, 0]];
  const faringe: Vec3[] = [[-0.07, 0.033, 0], [-0.083, 0.014, 0], [-0.084, -0.012, 0], [-0.08, -0.045, 0], [-0.074, -0.08, 0], [-0.066, -0.13, 0], [-0.056, -0.2, 0]];
  // o gole: dos lábios, por cima da língua, passando atrás da úvula levantada, garganta abaixo
  const gole: Vec3[] = [[0.1, 0.0, 0.004], [0.072, 0.002, 0.004], [0.045, 0.006, 0.004], [0.015, 0.007, 0.004], [-0.02, 0.004, 0.004], [-0.048, -0.006, 0.004], [-0.068, -0.022, 0.004], [-0.079, -0.045, 0.004], [-0.076, -0.08, 0.004], [-0.068, -0.13, 0.004], [-0.058, -0.2, 0.004]];
  return { a, nariz, faringe, gole, raiz: [-0.06, -0.009] as P2 };
})();
export type CorteEstado = {
  /** palato mole + úvula: 0 pendurada … 1 levantada, fechando o nariz */ sobe: number;
  /** tampa menta 0–1 (contorno + disco no fechamento) */ tampa?: number;
  /** inchaço da úvula 1–2,3 (encosta na língua) e contorno coral 0–1 */ esc?: number; coral?: number;
  /** o gole: posição ao longo do caminho (0 = nos lábios … 1 = garganta abaixo); null = sem gole */ gole?: number | null; goleS?: number;
  /** brilho do caminho do nariz 0–1 (livre) */ narizLivre?: number;
  t: number;
};
/** a aba do palato mole + úvula: linha central (raiz → ponta) e meia-largura em cada ponto */
export const abaPalato = (sobe: number, esc = 1) => {
  const R = CORTE.raiz, n = 26;
  const C: P2 = [mix(-0.07, -0.072, sobe), mix(-0.016, 0.006, sobe)], T: P2 = [mix(-0.074 - 0.002 * (esc - 1), -0.0835, sobe), mix(-0.033 - 0.017 * (esc - 1), 0.016, sobe)];
  const pts: P2[] = [], hw: number[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, x = (1 - u) ** 2 * R[0] + 2 * u * (1 - u) * C[0] + u * u * T[0], y = (1 - u) ** 2 * R[1] + 2 * u * (1 - u) * C[1] + u * u * T[1]; pts.push([x, y]); const bul = u > 0.55 ? Math.sin(PI * Math.min(1, (u - 0.55) / 0.45) ** 0.85) : 0; hw.push((0.0034 * (1 - 0.45 * u) + 0.0032 * bul * (1 + 1.1 * (esc - 1))) * (u > 0.96 ? Math.sqrt(Math.max(0.02, (1 - u) / 0.04)) : 1)); }
  return { pts, hw, ponta: T };
};
const contornoAba = (pts: P2[], hw: number[]): P2[] => {
  const L: P2[] = [], Rr: P2[] = [];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], n = Math.hypot(tx, ty) || 1, nx = -ty / n, ny = tx / n; L.push([p[0] + nx * hw[i], p[1] + ny * hw[i]]); Rr.push([p[0] - nx * hw[i], p[1] - ny * hw[i]]); });
  return [...L, ...Rr.reverse()];
};
const matCasca = () => fis("casca", { color: "#BFD0EE", transparent: true, opacity: 0.42, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color("#7E95C8"), emissiveIntensity: 0.12, depthWrite: false, side: THREE.DoubleSide });
export const CorteCabeca: React.FC<{ e: CorteEstado; k: string }> = ({ e, k }) => {
  const a = CORTE.a, esc = e.esc ?? 1;
  const gPele = useGeo(`ggPele${k}`, () => extrude(a.pele, 0.11, 0.006, [deslocaDentro(a.pele, 0.0065)], 0.0, 4));
  const gFundo = useGeo(`ggFundo${k}`, () => extrude(a.pele, 0.012, 0.004, [], -0.1));
  const gCav = useGeo(`ggCavC${k}`, () => extrude(a.cavidade, 0.03, 0.004, [], -0.035));
  const gMax = useGeo(`ggMax${k}`, () => extrude(a.maxilar, 0.05, 0.003, [], -0.0004));
  const gLing = useGeo(`ggLing${k}`, () => extrude(a.lingua, 0.05, 0.007, [], 0.0, 5));
  const gIC = useGeo(`ggIC${k}`, () => extrude(suave(a.incC, 30), 0.012, 0.0018, [], 0.001));
  const gIB = useGeo(`ggIB${k}`, () => extrude(suave(a.incB, 30), 0.012, 0.0018, [], 0.0008));
  const gNar = useGeo(`ggNar${k}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(CORTE.nariz.map((p) => new THREE.Vector3(p[0], p[1], -0.006)), false, "centripetal"), 80, 0.0058, 16, false));
  const gFar = useGeo(`ggFar${k}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(CORTE.faringe.map((p) => new THREE.Vector3(p[0], p[1], -0.012)), false, "centripetal"), 80, 0.0105, 18, false));
  const ab = abaPalato(e.sobe, esc), qa = (x: number) => Math.round(x * 200) / 200;
  const gAba = useGeo(`ggAba${k}${qa(e.sobe)}_${qa(esc)}`, () => extrude(contornoAba(ab.pts, ab.hw), 0.026, 0.0022, [], 0.003, 3));
  const mNar = matVidroP(`nar${k}`, CG.vidroL, 0.5); mNar.emissiveIntensity = 0.12 + 0.35 * (e.narizLivre ?? 0);
  const mFar = fis(`far${k}`, { color: CG.mucosa, transparent: true, opacity: 0.55, roughness: 0.12, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color(CG.mucosaF), emissiveIntensity: 0.15, sheen: 0.6, sheenColor: new THREE.Color(CG.rosaL) });
  const mAba = vidroRosa(`aba${k}`);
  const tampa = c01(e.tampa ?? 0), coral = c01(e.coral ?? 0);
  // o fechamento: entre a ponta levantada e a parede de trás da faringe
  const fech: Vec3 = [-0.0855, 0.016, 0.002];
  const bolo = e.gole;
  const cGole = React.useMemo(() => new THREE.CatmullRomCurve3(CORTE.gole.map((p) => new THREE.Vector3(...p)), false, "centripetal"), []);
  return (<group>
    <mesh geometry={gFundo} material={fis("fundoC", { color: "#16224A", transparent: true, opacity: 0.85, roughness: 0.5, depthWrite: false })} renderOrder={1} />
    <mesh geometry={gCav} material={fis("cavC", { color: "#3A1222", roughness: 0.9, emissive: new THREE.Color("#5A1C30"), emissiveIntensity: 0.35 })} />
    <mesh geometry={gMax} material={fis("max", { color: "#E9E3D4", roughness: 0.4, clearcoat: 0.6, sheen: 0.4, sheenColor: new THREE.Color("#FFFFFF") })} />
    <mesh geometry={gLing} material={fis("lingC", { color: CG.lingua, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.7, sheenColor: new THREE.Color("#FFD9E0"), emissive: new THREE.Color(CG.linguaF), emissiveIntensity: 0.08 })} />
    <mesh geometry={gIC} material={matDente()} />
    <mesh geometry={gIB} material={matDente()} />
    <mesh geometry={gFar} material={mFar} renderOrder={6} />
    <mesh geometry={gNar} material={mNar} renderOrder={7} />
    <mesh geometry={gAba} material={mAba} />
    {coral > 0.003 ? <Linha3D pts={contornoAba(ab.pts, ab.hw.map((h) => h + 0.0009)).filter((_, i, arr) => i > arr.length * 0.2 && i < arr.length * 0.8).map((p) => [p[0], p[1], 0.0035] as Vec3)} r={0.0008} cor={CG.coral} a={coral} luz={1.4} k={`abaC${k}`} /> : null}
    {tampa > 0.003 ? <group>
      <Linha3D pts={ab.pts.filter((_, i) => i % 2 === 0).map((p, i, arr) => [p[0], p[1] + ab.hw[i * 2] + 0.0006, 0.0035] as Vec3)} r={0.0008} cor={CG.menta} a={tampa} luz={1.6} k={`tampaL${k}`} />
      <mesh geometry={G("ggTampaAnel", () => new THREE.TorusGeometry(1, 0.11, 12, 60))} position={fech} rotation={[PI / 2, 0, 0.15]} scale={0.0105 * (0.6 + 0.4 * tampa)} material={luzB(`tampa${k}`, CG.menta, 1.3, tampa)} renderOrder={9} />
      <mesh geometry={G("ggTampaDisco", () => new THREE.CircleGeometry(1, 48))} position={fech} rotation={[PI / 2, 0, 0.15]} scale={0.0105 * (0.6 + 0.4 * tampa)} material={acende(matE(`tampaD${k}`, CG.menta, { transparent: true, depthWrite: false, side: THREE.DoubleSide }), 0.8, CG.menta, CG.menta, 0.35 * tampa)} renderOrder={8} />
      <Halo3D p={fech} r={0.02} cor={CG.menta} a={0.45 * tampa} k={`tampaH${k}`} />
    </group> : null}
    {bolo !== null && bolo !== undefined && bolo > -0.2 && bolo < 1.2 ? Array.from({ length: 6 }, (_, i) => { const u = bolo - i * 0.028, s = (e.goleS ?? 1) * (1 - 0.12 * i) * c01((u + 0.06) / 0.06) * c01((1.06 - u) / 0.06); if (s <= 0.003) return null; const p = cGole.getPointAt(c01(u)); return <mesh key={i} geometry={bola(24)} position={[p.x, p.y, p.z]} scale={[0.0072 * s, 0.0062 * s, 0.0085 * s]} material={fis("goleM", { color: CG.agua, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.9, emissive: new THREE.Color(CG.aguaF), emissiveIntensity: 0.3, sheen: 0.6, sheenColor: new THREE.Color(CG.aguaL) })} renderOrder={8} />; }) : null}
    <mesh geometry={gPele} material={matCasca()} renderOrder={9} />
    <Linha3D pts={a.pele.filter((_, i) => i % 2 === 0).map((p) => [p[0], p[1], 0.0015] as Vec3)} r={0.0007} cor={CG.vidroL} a={0.7} luz={0.9} k={`peleR${k}`} fechado ordem={10} />
  </group>);
};
/** ponto do caminho do gole */
export const noGole = (u: number): Vec3 => { const c = new THREE.CatmullRomCurve3(CORTE.gole.map((p) => new THREE.Vector3(...p)), false, "centripetal"), p = c.getPointAt(c01(u)); return [p.x, p.y, p.z]; };

// =====================================================================================================================
// LANTERNA de vidro (corpo de vidro azulado, aro, lente quente que acende) + cone de luz aditivo. Eixo +y = para onde aponta.
// =====================================================================================================================
const texCone = () => pinta("ggCone", 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.55, "rgba(255,255,255,0.25)"); gr.addColorStop(1, "rgba(255,255,255,0.9)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, "rgba(0,0,0,1)"); h.addColorStop(0.3, "rgba(0,0,0,0)"); h.addColorStop(0.7, "rgba(0,0,0,0)"); h.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = h; g.fillRect(0, 0, 64, 256); });
export const Lanterna: React.FC<{ p: Vec3; dir: Vec3; L: number; luz: number; cone?: number; coneL?: number; k: string }> = ({ p, dir, L, luz, cone = 1, coneL = 3, k }) => {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()), r = L * 0.17;
  const mLente = acende(matE(`lente${k}`, CG.quenteL, { roughness: 0.15, clearcoat: 1 }), 0.15 + 1.6 * luz, CG.quente, mixCor("#C9B9A0", CG.quenteL, luz));
  const mCone = mat(`ggConeM${k}`, () => new THREE.MeshBasicMaterial({ map: texCone(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, color: CG.quente })) as THREE.MeshBasicMaterial;
  mCone.opacity = 0.5 * luz * cone;
  return (<group position={p} quaternion={q}>
    <mesh geometry={cil(1, 0.92, 1, 32)} scale={[r, L * 0.78, r]} position={[0, -L * 0.39, 0]} material={fis("lantCorpo", { color: "#AFC3E6", transparent: true, opacity: 0.75, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, sheen: 0.7, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color("#5E78B0"), emissiveIntensity: 0.15 })} />
    <mesh geometry={cil(1, 1, 1, 32)} scale={[r * 1.35, L * 0.22, r * 1.35]} position={[0, L * 0.11, 0]} material={fis("lantCab", { color: "#C9D6EE", transparent: true, opacity: 0.85, roughness: 0.08, clearcoat: 1, sheen: 0.7, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color("#7E95C8"), emissiveIntensity: 0.2 })} />
    <mesh geometry={G("ggLantAro", () => new THREE.TorusGeometry(1, 0.12, 12, 48))} rotation={[PI / 2, 0, 0]} scale={r * 1.32} position={[0, L * 0.22, 0]} material={lisaB("#E4ECFA", "lantAro", 0.2, 1)} />
    <mesh geometry={G("ggLente", () => new THREE.CircleGeometry(1, 40))} rotation={[-PI / 2, 0, 0]} scale={r * 1.2} position={[0, L * 0.222, 0]} material={mLente} />
    {[0.18, 0.42, 0.66].map((u) => <mesh key={u} geometry={G("ggLantFriso", () => new THREE.TorusGeometry(1, 0.05, 8, 40))} rotation={[PI / 2, 0, 0]} scale={r * 1.01} position={[0, -L * u, 0]} material={lisaB("#E4ECFA", "lantFriso", 0.25, 1)} />)}
    {luz * cone > 0.003 ? <mesh geometry={G("ggConeG", () => { const g = new THREE.CylinderGeometry(1, 0.18, 1, 40, 1, true); g.translate(0, 0.5, 0); return g; })} scale={[coneL * 0.35, coneL, coneL * 0.35]} position={[0, L * 0.22, 0]} material={mCone} renderOrder={12} /> : null}
    {luz > 0.003 ? <Halo3D p={[0, L * 0.24, 0]} r={r * 3.2} cor={CG.quente} a={0.65 * luz} k={`lantH${k}`} /> : null}
  </group>);
};

// =====================================================================================================================
// VITRINE DE MAMÍFEROS (S05): base escura, oito pedestais e oito cabeças de vidro de boca aberta, viradas para +z.
// Formas genéricas (orelhas e focinhos variados); os dois BABUÍNOS têm a cara de macaco (rosto em coração achatado,
// sobrancelha saliente, olhos de frente, focinho comprido com narinas na ponta, juba dos lados). Uma úvula minúscula
// rosa com anel menta só nos babuínos.
// =====================================================================================================================
export const VITRINE = { n: 8, dx: 1.05, y: 1.0, babuinos: [4, 6] as number[] } as const;
export const posCabeca = (i: number): Vec3 => [(i - (VITRINE.n - 1) / 2) * VITRINE.dx, VITRINE.y + 0.33, 0];
const TIPOS = [
  { orelha: "ponta", focinho: 0.42, larg: 0.9, cor: "#C9D6EE" }, { orelha: "redonda", focinho: 0.3, larg: 1.05, cor: "#D3DCEF" }, { orelha: "longa", focinho: 0.55, larg: 0.85, cor: "#C3D1EC" }, { orelha: "redonda", focinho: 0.22, larg: 0.95, cor: "#D0D9EE" },
  { orelha: "babuino", focinho: 0.5, larg: 1, cor: "#D6CFE6" }, { orelha: "ponta", focinho: 0.34, larg: 1.0, cor: "#C9D6EE" }, { orelha: "babuino", focinho: 0.5, larg: 1, cor: "#D6CFE6" }, { orelha: "longa", focinho: 0.4, larg: 0.92, cor: "#CBD6EE" },
] as const;
const matCabeca = (i: number) => fis(`cabV${i}`, { color: TIPOS[i].cor, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.7, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color("#7E95C8"), emissiveIntensity: 0.1, transparent: true, opacity: 0.94 });
/** a boca aberta de cada cabeça: centro (mundo) */
export const bocaCabeca = (i: number): Vec3 => { const p = posCabeca(i), f = TIPOS[i].focinho; return [p[0], p[1] - 0.1, p[2] + 0.18 + f * 0.55]; };
export const CabecaAnimal: React.FC<{ i: number; luz: number; uv: number; anel: number; s?: number }> = ({ i, luz, uv, anel, s = 1 }) => {
  const T = TIPOS[i], m = matCabeca(i), bab = T.orelha === "babuino", f = T.focinho, p = posCabeca(i);
  const mD = acende(fis(`bocaD${i}`, { color: "#3A1222", roughness: 0.7, emissive: new THREE.Color("#5A1C30"), emissiveIntensity: 0.25 }), 0.25 + 0.9 * luz, mixCor("#5A1C30", "#E08A70", luz));
  return (<group position={p} scale={s}>
    {/* crânio */}
    <mesh geometry={bola(40)} scale={[0.33 * T.larg, bab ? 0.3 : 0.31, 0.32]} material={m} />
    {/* focinho: mandíbula de cima e de baixo abertas, o interior escuro */}
    <group position={[0, -0.08, 0.16]}>
      <mesh geometry={bola(32)} position={[0, 0.03, f * 0.5]} scale={[bab ? 0.16 : 0.15, 0.08, f * 0.55 + 0.05]} rotation={[-0.22, 0, 0]} material={m} />
      <mesh geometry={bola(32)} position={[0, -0.12, f * 0.45]} scale={[bab ? 0.14 : 0.13, 0.05, f * 0.5 + 0.04]} rotation={[0.3, 0, 0]} material={m} />
      <mesh geometry={bola(28)} position={[0, -0.05, f * 0.38]} scale={[0.115, 0.075, f * 0.42]} material={mD} />
      {bab ? <>{[-1, 1].map((q) => <mesh key={q} geometry={bola(12)} position={[q * 0.04, 0.07, f * 0.5 + 0.12 + 0.03]} scale={[0.022, 0.016, 0.012]} material={fis("narina", { color: "#5B4A72", roughness: 0.5 })} />)}</> : <mesh geometry={bola(16)} position={[0, 0.07, f * 0.5 + 0.13]} scale={[0.045, 0.032, 0.03]} material={fis("trufa", { color: "#5B6A92", roughness: 0.3, clearcoat: 1 })} />}
    </group>
    {/* olhos */}
    {[-1, 1].map((q) => <mesh key={q} geometry={bola(16)} position={bab ? [q * 0.085, 0.05, 0.27] : [q * 0.2 * T.larg, 0.07, 0.2]} scale={0.035} material={fis("olhoV", { color: "#1A2040", roughness: 0.1, clearcoat: 1 })} />)}
    {bab ? (<>
      {/* rosto em coração achatado, sobrancelha saliente e juba dos lados */}
      <mesh geometry={bola(32)} position={[0, -0.02, 0.2]} scale={[0.22, 0.22, 0.12]} material={m} />
      <mesh geometry={cil(0.5, 0.5, 1, 20)} position={[0, 0.115, 0.27]} rotation={[0, 0, PI / 2]} scale={[0.05, 0.26, 0.05]} material={m} />
      {[-1, 1].map((q) => <group key={q}>
        {[0, 1, 2].map((j) => <mesh key={j} geometry={G("ggJuba", () => new THREE.ConeGeometry(1, 1, 16))} position={[q * (0.3 + 0.02 * j), 0.05 - 0.12 * j, 0.0]} rotation={[0, 0, q * (1.9 + 0.25 * j)]} scale={[0.07, 0.22, 0.07]} material={m} />)}
        <mesh geometry={bola(20)} position={[q * 0.27, 0.12, -0.02]} scale={[0.05, 0.07, 0.03]} material={m} />
      </group>)}
    </>) : T.orelha === "ponta" ? [-1, 1].map((q) => <mesh key={q} geometry={G("ggOrelhaP", () => new THREE.ConeGeometry(1, 1, 24))} position={[q * 0.2 * T.larg, 0.3, -0.02]} rotation={[0, 0, -q * 0.35]} scale={[0.09, 0.2, 0.05]} material={m} />)
      : T.orelha === "longa" ? [-1, 1].map((q) => <mesh key={q} geometry={bola(24)} position={[q * 0.16, 0.36, -0.04]} rotation={[0, 0, -q * 0.25]} scale={[0.055, 0.2, 0.035]} material={m} />)
        : [-1, 1].map((q) => <mesh key={q} geometry={bola(24)} position={[q * 0.25 * T.larg, 0.25, -0.03]} scale={[0.09, 0.09, 0.035]} material={m} />)}
    {/* a úvula minúscula e o anel menta (só nos babuínos) */}
    {bab && uv > 0.003 ? <group position={[0, -0.075, 0.16 + f * 0.24]}>
      <group scale={[0.035 * uv, 0.06 * uv, 0.035 * uv]}><mesh geometry={geoUvula()} material={acende(vidroRosa(`uvB${i}`), 0.25 + 0.5 * uv)} /></group>
      <mesh geometry={G("ggAnelB", () => new THREE.TorusGeometry(1, 0.1, 12, 60))} position={[0, -0.035, 0.03]} scale={0.055 * (0.5 + 0.5 * uv) * (1 + 0.18 * anel)} material={luzB(`anelB${i}`, CG.menta, 1.1 + 0.9 * anel, Math.min(1, uv))} renderOrder={9} />
      <Halo3D p={[0, -0.035, 0.04]} r={0.12 * (1 + 0.3 * anel)} cor={CG.menta} a={0.35 * uv * (1 + 0.6 * anel)} k={`anelBH${i}`} />
    </group> : null}
    {/* luz do feixe dentro da boca */}
    {luz > 0.003 ? <pointLight position={[0, -0.02, 0.32 + f * 0.5]} intensity={0.9 * luz} distance={0.9} decay={1.4} color={CG.quenteL} /> : null}
  </group>);
};
export const Vitrine: React.FC<{ s?: number }> = ({ s = 1 }) => (<group scale={s}>
  <mesh geometry={caixa(9.6, 0.25, 2.2, 0.2)} position={[0, 0.125, -0.2]} material={fis("vitBase", { color: "#141D3E", roughness: 0.35, clearcoat: 0.6 })} receiveShadow />
  <mesh geometry={caixa(9.8, 3.2, 0.12, 0.2)} position={[0, 1.6, -1.35]} material={fis("vitFundo", { color: "#111A38", roughness: 0.5, clearcoat: 0.3 })} />
  {Array.from({ length: VITRINE.n }, (_, i) => { const p = posCabeca(i); return <group key={i}>
    <mesh geometry={cil(0.26, 0.3, 1, 40)} position={[p[0], 0.25 + (VITRINE.y - 0.25) / 2 - 0.02, 0]} scale={[1, VITRINE.y - 0.25, 1]} material={fis("ped", { color: "#1C2852", roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.1 })} />
    <mesh geometry={cil(0.3, 0.3, 0.05, 40)} position={[p[0], VITRINE.y - 0.02, 0]} material={fis("pedTopo", { color: "#2B3C74", roughness: 0.25, clearcoat: 1 })} />
    <mesh geometry={G("ggPedAnel", () => new THREE.TorusGeometry(1, 0.03, 8, 64))} rotation={[PI / 2, 0, 0]} position={[p[0], VITRINE.y + 0.006, 0]} scale={0.3} material={acende(matE("pedAnel", "#3A5296", { roughness: 0.3 }), 0.5)} />
  </group>; })}
</group>);
/** o feixe de luz que varre as bocas: cone aditivo de `de` até `ate` */
export const Feixe: React.FC<{ de: Vec3; ate: Vec3; r: number; a: number; k: string }> = ({ de, ate, r, a, k }) => {
  if (a <= 0.003) return null;
  const d = new THREE.Vector3(ate[0] - de[0], ate[1] - de[1], ate[2] - de[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const m = mat(`ggFeixe${k}`, () => new THREE.MeshBasicMaterial({ map: texCone(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, color: CG.quenteL })) as THREE.MeshBasicMaterial; m.opacity = 0.42 * a;
  return (<group position={de} quaternion={q}>
    <mesh geometry={G("ggFeixeG", () => { const g = new THREE.CylinderGeometry(1, 0.08, 1, 40, 1, true); g.translate(0, 0.5, 0); return g; })} scale={[r, L, r]} material={m} renderOrder={12} />
  </group>);
};

// =====================================================================================================================
// LABORATÓRIO (S06, S07): bancada escura, o MODELO DE VIDRO DA ÚVULA num pedestal que gira, o PAINEL de quadros de vidro
// (dois acesos em menta; vários vazios com contorno tracejado coral que pulsa; um pode acender tracejado menta).
// =====================================================================================================================
export const LAB = { banca: { y: 0.9, w: 3.2, d: 1.3 }, modelo: [-0.55, 0.9, 0.15] as Vec3, painel: { c: [0.35, 1.95, -0.75] as Vec3, cols: 4, lins: 3, q: 0.36, gap: 0.1 } } as const;
export const quadroPos = (i: number): Vec3 => { const P = LAB.painel, c = i % P.cols, l = Math.floor(i / P.cols), passo = P.q + P.gap; return [P.c[0] + (c - (P.cols - 1) / 2) * passo, P.c[1] + ((P.lins - 1) / 2 - l) * passo, P.c[2] + 0.04]; };
/** os dois quadros PREENCHIDOS (engolir, saliva) */
export const CHEIOS = [0, 5];
export const Bancada: React.FC = () => (<group>
  <mesh geometry={caixa(LAB.banca.w, 0.12, LAB.banca.d, 0.25)} position={[0, LAB.banca.y - 0.06, 0]} material={fis("banca", { color: "#18224A", roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.1 })} receiveShadow />
  <mesh geometry={caixa(LAB.banca.w - 0.2, LAB.banca.y - 0.12, LAB.banca.d - 0.2, 0.08)} position={[0, (LAB.banca.y - 0.12) / 2, 0]} material={fis("bancaPe", { color: "#111936", roughness: 0.6 })} />
  <mesh geometry={caixa(LAB.banca.w, 0.012, 0.03, 0.3)} position={[0, LAB.banca.y + 0.001, LAB.banca.d / 2 - 0.02]} material={acende(matE("bancaFriso", "#3A5296"), 0.6)} />
</group>);
export const ModeloUvula: React.FC<{ giro: number; brilho?: number; s?: number }> = ({ giro, brilho = 0, s = 1 }) => (<group position={LAB.modelo} scale={s}>
  <mesh geometry={cil(0.16, 0.2, 0.08, 40)} position={[0, 0.04, 0]} material={fis("modBase", { color: "#2B3C74", roughness: 0.25, clearcoat: 1 })} />
  <mesh geometry={cil(0.02, 0.02, 0.62, 16)} position={[0, 0.39, 0]} material={lisaB("#C9D6EE", "modHaste", 0.2, 1)} />
  <group position={[0, 0.72, 0]} rotation={[0, giro, 0]}>
    <mesh geometry={G("ggModArco", () => new THREE.TorusGeometry(0.2, 0.035, 16, 60, PI))} position={[0, -0.17, 0]} material={vidroRosa("modArco", "#E995A8")} />
    <group scale={[0.24, 0.3, 0.24]} position={[0, 0.03, 0]}><mesh geometry={geoUvula()} material={acende(vidroRosa("modUv"), 0.1 + 0.4 * brilho)} /></group>
  </group>
</group>);
const tracejado = (i: number, n = 12) => { const P = LAB.painel, h = P.q / 2, L: { p: Vec3; rot: number; w: number }[] = []; for (let l = 0; l < 4; l++) for (let j = 0; j < n / 4; j++) { const u = (j + 0.5) / (n / 4), a = mix(-h, h, u); const c = quadroPos(i); const pp: Vec3 = l === 0 ? [c[0] + a, c[1] + h, c[2]] : l === 1 ? [c[0] + h, c[1] - a, c[2]] : l === 2 ? [c[0] - a, c[1] - h, c[2]] : [c[0] - h, c[1] + a, c[2]]; L.push({ p: pp, rot: l % 2 ? PI / 2 : 0, w: (P.q / (n / 4)) * 0.55 }); } return L; };
/** o painel: `vazio(i)` = pulso coral 0–1 dos quadros vazios; `hip(i)` = tracejado menta 0–1 (hipótese); `cheio` = acende os dois menta */
export const Painel: React.FC<{ cheio: number; pulso: (i: number) => number; hip: (i: number) => number; s?: number }> = ({ cheio, pulso, hip, s = 1 }) => {
  const P = LAB.painel, W = P.cols * (P.q + P.gap) + 0.2, H = P.lins * (P.q + P.gap) + 0.2;
  return (<group scale={s}>
    <mesh geometry={caixa(W, H, 0.08, 0.15)} position={[P.c[0], P.c[1], P.c[2] - 0.04]} material={fis("painel", { color: "#141D3E", roughness: 0.35, clearcoat: 0.8 })} />
    <mesh geometry={caixa(0.05, P.c[1] - LAB.banca.y, 0.05, 0.3)} position={[P.c[0], (P.c[1] + LAB.banca.y) / 2 - H / 4, P.c[2] - 0.1]} material={fis("painelHaste", { color: "#1C2852", roughness: 0.3 })} />
    {Array.from({ length: P.cols * P.lins }, (_, i) => {
      const c = quadroPos(i), ch = CHEIOS.includes(i), k = ch ? cheio : 0, pu = ch ? 0 : pulso(i), hp = ch ? 0 : hip(i);
      return (<group key={i}>
        <mesh geometry={caixa(P.q, P.q, 0.05, 0.2)} position={c} material={ch ? acende(matE(`qd${i}`, CG.menta, { transparent: true, opacity: 0.9, roughness: 0.15, clearcoat: 1 }), 0.05 + 1.1 * k, CG.menta, mixCor("#2E3F6E", CG.menta, k), 0.35 + 0.6 * k) : vidroB("#3A4C80", 0.35, "qdVazio", 0.08)} />
        {ch && k > 0.003 ? <Halo3D p={[c[0], c[1], c[2] + 0.06]} r={0.36} cor={CG.menta} a={0.35 * k} k={`qdH${i}`} /> : null}
        {!ch ? tracejado(i).map((d, j) => <mesh key={j} geometry={caixa(1, 1, 1, 0.4)} position={[d.p[0], d.p[1], d.p[2] + 0.03]} rotation={[0, 0, d.rot]} scale={[d.w, 0.018, 0.012]} material={hp > 0.5 ? luzB(`trM${i}`, CG.menta, 0.6 + 1.0 * hp, 1) : luzB(`trC${i}`, CG.coral, 0.25 + 0.9 * pu, 0.45 + 0.55 * pu)} />) : null}
      </group>);
    })}
  </group>);
};

// =====================================================================================================================
// CAUSAS (S08): PÓLEN espinhoso amarelo, ONDAS DE RONCO em arco, COPO vazio de vidro com uma gota solitária.
// =====================================================================================================================
export const Polen: React.FC<{ p: Vec3; s: number; giro?: number }> = ({ p, s, giro = 0 }) => s <= 0.002 ? null : (<group position={p} scale={s} rotation={[giro, giro * 0.7, 0]}>
  <mesh geometry={G("ggPolenB", () => new THREE.IcosahedronGeometry(1, 3))} material={fis("polen", { color: CG.mant, roughness: 0.35, clearcoat: 0.8, sheen: 0.5, sheenColor: new THREE.Color("#FFF1B8"), emissive: new THREE.Color(CG.mantF), emissiveIntensity: 0.15 })} />
  <Inst g={G("ggEspinho", () => { const g = new THREE.ConeGeometry(0.16, 0.5, 10); g.translate(0, 1.12, 0); return g; })} m={fis("polenE", { color: "#FFE08A", roughness: 0.3, clearcoat: 1, emissive: new THREE.Color(CG.mantF), emissiveIntensity: 0.12 })} n={42} f={(i, o) => { const y = 1 - (2 * (i + 0.5)) / 42, r = Math.sqrt(1 - y * y), a = i * 2.399963; o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a))); }} />
</group>);
/** ondas de som em arco (pérola), viajando de `p` na direção `dir` (k = idade 0–1 de cada onda) */
export const OndasRonco: React.FC<{ p: Vec3; t: number; t0: number; n?: number; dist?: number; vida?: number; k: string }> = ({ p, t, t0, n = 4, dist = 0.9, vida = 0.7, k }) => (<group position={p}>
  {Array.from({ length: n }, (_, i) => { const u = (t - t0 - i * 0.12) / vida; if (u <= 0 || u >= 1) return null; const e = 1 - (1 - u) ** 2, op = Math.sin(PI * u) ** 1.1;
    return <mesh key={i} position={[0, 0, dist * e]} rotation={[0, 0, PI / 2 - 0.9]} scale={0.12 + 0.35 * e} geometry={G("ggOndaR", () => new THREE.TorusGeometry(1, 0.045, 10, 60, 1.8))} material={acende(matE(`ronco${k}${i}`, CG.perola, { transparent: true, depthWrite: false, roughness: 0.3 }), 0.9, "#DDE6FF", CG.perola, 0.8 * op)} renderOrder={6} />; })}
</group>);
export const CopoVazio: React.FC<{ p: Vec3; s: number; giro?: number; gota?: number }> = ({ p, s, giro = 0, gota = 1 }) => s <= 0.002 ? null : (<group position={p} scale={s} rotation={[0.25, giro, 0.12]}>
  <mesh geometry={G("ggCopo", () => new THREE.LatheGeometry([[0.0, -0.5], [0.32, -0.5], [0.34, -0.46], [0.4, 0.5], [0.37, 0.5], [0.31, -0.44], [0.0, -0.44]].map(([x, y]) => new THREE.Vector2(x, y)), 48))} material={matVidroP("copo", "#DDE8FA", 0.42)} renderOrder={5} />
  <mesh geometry={G("ggCopoBorda", () => new THREE.TorusGeometry(0.385, 0.018, 10, 60))} rotation={[PI / 2, 0, 0]} position={[0, 0.5, 0]} material={lisaB("#E4ECFA", "copoBorda", 0.1, 1)} />
  <mesh geometry={bola(20)} position={[0.05, -0.4, 0.04]} scale={[0.07 * gota, 0.055 * gota, 0.07 * gota]} material={fis("gotaCopo", { color: CG.agua, roughness: 0.05, clearcoat: 1, emissive: new THREE.Color(CG.aguaF), emissiveIntensity: 0.35 })} />
</group>);

// =====================================================================================================================
// HOSPITAL DE MAQUETE (S10): fachada azul-noite, janelas mornas, marquise, PLACA de vidro com a CRUZ menta (sem texto) e a
// PORTA de vidro que desliza; luz quente saindo pela porta.
// =====================================================================================================================
export const HOSP = { porta: [0, 0.62, 0.62] as Vec3, placa: [0, 1.62, 0.72] as Vec3 } as const;
const JANELAS = Array.from({ length: 18 }, (_, i) => ({ x: (i % 6 - 2.5) * 0.48, y: 2.2 + Math.floor(i / 6) * 0.55, on: hash(i, 7) }));
export const Hospital: React.FC<{ cruz: number; abre: number; quente: number; t: number }> = ({ cruz, abre, quente, t }) => (<group>
  <mesh geometry={caixa(3.4, 3.9, 1.1, 0.06)} position={[0, 1.95, 0]} material={fis("hospF", { color: "#1D2A58", roughness: 0.45, clearcoat: 0.4 })} />
  {JANELAS.map((j, i) => <mesh key={i} geometry={caixa(0.3, 0.32, 0.04, 0.2)} position={[j.x, j.y, 0.56]} material={acende(matE(`jan${i % 3}`, "#FFC98A", { roughness: 0.3 }), 0.25 + 0.25 * j.on + 0.05 * Math.sin(2 * PI * t / 1.5 + i), "#FFB86A", mixCor("#3A3F5A", "#FFD7A0", 0.5 + 0.3 * j.on))} />)}
  {/* marquise */}
  <mesh geometry={caixa(1.9, 0.08, 0.6, 0.3)} position={[0, 1.38, 0.82]} material={fis("marq", { color: "#2B3C74", roughness: 0.3, clearcoat: 1 })} />
  {/* vão da porta, interior quente */}
  <mesh geometry={caixa(1.2, 1.24, 0.05, 0.1)} position={[0, 0.62, 0.54]} material={acende(matE("hospDentro", CG.quente, { roughness: 0.5 }), 0.15 + 1.1 * quente, CG.quente, mixCor("#3A2A2A", CG.quenteL, quente))} />
  <mesh geometry={caixa(1.36, 1.34, 0.1, 0.15)} position={[0, 0.67, 0.565]} material={fis("batente", { color: "#33447E", roughness: 0.3, clearcoat: 1 })} />
  {/* folhas de vidro que deslizam */}
  {[-1, 1].map((q) => <group key={q} position={[q * (0.3 + 0.55 * abre), 0.62, 0.64]}>
    <mesh geometry={caixa(0.58, 1.2, 0.03, 0.15)} material={matVidroP("portaV", "#CFE0F5", 0.32)} renderOrder={5} />
    <mesh geometry={caixa(0.03, 0.32, 0.04, 0.3)} position={[-q * 0.23, 0, 0.03]} material={lisaB("#E4ECFA", "puxador", 0.2, 1)} />
  </group>)}
  {quente > 0.003 ? <pointLight position={[0, 0.7, 1.1]} intensity={2.2 * quente} distance={4} decay={1.4} color={CG.quenteL} /> : null}
  {quente > 0.003 ? <Halo3D p={[0, 0.65, 0.75]} r={0.9} cor={CG.quente} a={0.35 * quente} k="portaH" /> : null}
  {/* a placa de vidro com a cruz menta */}
  <group position={HOSP.placa}>
    <mesh geometry={caixa(0.62, 0.62, 0.06, 0.2)} material={matVidroP("placa", "#C9D6EE", 0.45)} renderOrder={5} />
    <mesh geometry={caixa(0.4, 0.13, 0.05, 0.3)} position={[0, 0, 0.04]} material={luzB("cruz", CG.menta, 0.1 + 1.6 * cruz)} />
    <mesh geometry={caixa(0.13, 0.4, 0.05, 0.3)} position={[0, 0, 0.04]} material={luzB("cruz", CG.menta, 0.1 + 1.6 * cruz)} />
    {cruz > 0.003 ? <Halo3D p={[0, 0, 0.1]} r={0.55} cor={CG.menta} a={0.45 * cruz} k="cruzH" /> : null}
    {cruz > 0.003 ? <pointLight position={[0, 0, 0.4]} intensity={0.8 * cruz} distance={2} decay={1.5} color={CG.menta} /> : null}
  </group>
  {/* calçada */}
  <mesh geometry={caixa(4.6, 0.08, 2.2, 0.3)} position={[0, -0.04, 1.4]} material={fis("calcada", { color: "#202C5A", roughness: 0.5, clearcoat: 0.4 })} />
</group>);

// =====================================================================================================================
// ESPELHO DE BANHEIRO DE MAQUETE (S11): moldura pérola de cantos redondos e uma prateleira de vidro embaixo, centrada em
// `c`, de frente para −z (a câmera olha de dentro do espelho para o Palito). Reflexos em faixas diagonais suaves.
// =====================================================================================================================
const texReflexo = () => pinta("ggRefl", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0.3, "rgba(255,255,255,0)"); gr.addColorStop(0.42, "rgba(255,255,255,0.5)"); gr.addColorStop(0.47, "rgba(255,255,255,0)"); gr.addColorStop(0.55, "rgba(255,255,255,0.3)"); gr.addColorStop(0.62, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
export const Espelho: React.FC<{ c: Vec3; w: number; h: number; reflexo?: number }> = ({ c, w, h, reflexo = 1 }) => {
  const b = 0.09, m = fis("moldura", { color: "#DCE4F4", roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color("#7E95C8"), emissiveIntensity: 0.1 });
  const mr = mat("ggReflM", () => new THREE.MeshBasicMaterial({ map: texReflexo(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#BFD4FF" })) as THREE.MeshBasicMaterial; mr.opacity = 0.22 * reflexo;
  return (<group position={c}>
    <mesh geometry={caixa(w + 2 * b, b, 0.06, 0.4)} position={[0, h / 2 + b / 2, 0]} material={m} />
    <mesh geometry={caixa(w + 2 * b, b, 0.06, 0.4)} position={[0, -h / 2 - b / 2, 0]} material={m} />
    <mesh geometry={caixa(b, h, 0.06, 0.4)} position={[-w / 2 - b / 2, 0, 0]} material={m} />
    <mesh geometry={caixa(b, h, 0.06, 0.4)} position={[w / 2 + b / 2, 0, 0]} material={m} />
    <mesh geometry={caixa(w * 0.8, 0.035, 0.22, 0.4)} position={[0, -h / 2 - b - 0.05, -0.1]} material={matVidroP("prat", "#CFE0F5", 0.5)} renderOrder={5} />
    {reflexo > 0.003 ? <mesh geometry={G("ggReflP", () => new THREE.PlaneGeometry(1, 1))} scale={[w, h, 1]} rotation={[0, PI, 0]} material={mr} renderOrder={14} /> : null}
  </group>);
};
