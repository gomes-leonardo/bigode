// Kit "anatomia" (Short respirar pela boca): a CABEÇA DE VIDRO EM CORTE LATERAL (sagital) paramétrica — pele de vidro
// azulada, crânio fino, maxilar + palato (céu da boca) marfim-azulado, MANDÍBULA que gira em volta da articulação, incisivos
// pérola de vidro, LÍNGUA rosa (encostada no palato ↔ caída no assoalho, com o VÃO escuro-quente), cavidade, VIA AÉREA
// de vidro azul-céu (canal da garganta que endireita), CORRENTE DE AR de partículas instanciadas, contornos fantasma MENTA,
// halos CORAL, SALIVA, RACHADURAS, ANÉIS DE RONCO; o CRÂNIO de vidro de criança/adulto com FAIXAS DE CRESCIMENTO e o
// CADEADO; as ARCADAS EM FERRADURA (de cima, estreitando; de baixo, apinhando); a CABEÇA FRONTAL com OLHEIRAS lilás; o
// QUARTO e a SALA de maquete; o GABINETE azul-petróleo desfocado; a RÉGUA, o Z de vidro e as ETIQUETAS (placas de vidro).
// Metros (cabeça ≈ 0,38 m: maquete). Tudo é função fechada dos parâmetros/quadro e de semente fixa: nada guarda estado.
import React from "react";
import * as THREE from "three";
import { G, Inst, bola, c01, hash, mat, mix, mixCor } from "../banho/base";
import { Halo3D, acende, caixa, cil, matE } from "../pele/base";
import type { Vec3 } from "../Planeta3D";

export const CA = {
  lingua: "#E27D8E", linguaF: "#B85468", linguaL: "#F4B3BF", linguaSeca: "#C98A93",
  osso: "#DCE6EE", ossoF: "#A9BAC8", perola: "#F3F6FD",
  pele: "#9CC4E0", peleL: "#D6ECF8", vidroR: "#E8F6FF",
  vao: "#2A0D12", vaoL: "#5A1C24",
  coral: "#FF7A66", coralL: "#FFC2B4", coralF: "#E2563F",
  menta: "#5FE0B6", mentaL: "#BDF5E2", mentaF: "#2FB88C",
  ceu: "#9ED6F7", ceuL: "#D8EFFC", ceuF: "#5DB4EA",
  lilas: "#8A6FB0", lilasF: "#5E4682",
  petroleo: "#14232E", petroleoL: "#22394A", petroleoE: "#0E1A23",
  mant: "#F7DC72", mantL: "#FFF1B8", traco: "#2A1C12", creme: "#F3E6CF",
  lua: "#9FC2F2", madeira: "#6B4E3A", lencol: "#C9D8EC", tela: "#BFE3FF",
} as const;
/** períodos (quadros) que dividem 2100: 10, 12, 14, 15, 20, 21, 25, 28, 30, 35, 42, 50, 60, 70, 75, 84, 100, 105, 140, 150, 175, 210, 300, 350, 420, 525, 700 */
export const per = (q: number) => q / 60;
export const ondaA = (t: number, q: number, fase = 0) => Math.sin((2 * Math.PI * t) / per(q) + fase);
const sst = (a: number, b: number, x: number) => { const k = c01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
type P2 = [number, number];

// ---------------------------------------------------------------------------------------------------------------------
// geometria auxiliar
// ---------------------------------------------------------------------------------------------------------------------
/** curva fechada/aberta suave por Catmull-Rom (pontos 2D) */
export const suave = (pts: P2[], n: number, fechado = true): P2[] => {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], 0)), fechado, "centripetal");
  return c.getSpacedPoints(n).slice(0, fechado ? n : n + 1).map((v) => [v.x, v.y]);
};
const area = (p: P2[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const ccw = (p: P2[]) => (area(p) < 0 ? [...p].reverse() : p);
/** desloca a curva fechada para dentro (d > 0) pelas normais */
export const deslocaDentro = (p0: P2[], d: number): P2[] => {
  const p = ccw(p0), n = p.length;
  return p.map((a, i) => { const b = p[(i + 1) % n], z = p[(i - 1 + n) % n], tx = b[0] - z[0], ty = b[1] - z[1], L = Math.hypot(tx, ty) || 1; return [a[0] - (ty / L) * d, a[1] + (tx / L) * d] as P2; });
};
const shape = (pts: P2[], furos: P2[][] = []) => {
  const s = new THREE.Shape(ccw(pts).map((q) => new THREE.Vector2(q[0], q[1])));
  furos.forEach((h) => { const hc = [...ccw(h)].reverse(); s.holes.push(new THREE.Path(hc.map((q) => new THREE.Vector2(q[0], q[1])))); });
  return s;
};
/** extrusão com a face da frente em z = z0 (bisel arredondado) */
export const extrude = (pts: P2[], prof: number, bis = 0.003, furos: P2[][] = [], z0 = 0, segs = 3) => {
  const g = new THREE.ExtrudeGeometry(shape(pts, furos), { depth: Math.max(0.0005, prof - 2 * bis), bevelEnabled: bis > 0, bevelThickness: bis, bevelSize: bis * 0.9, bevelSegments: segs, curveSegments: 2, steps: 1 });
  g.translate(0, 0, z0 - prof + bis); g.computeVertexNormals(); return g;
};
/** geometria refeita só quando a chave muda (descartada depois) */
export const useGeo = <T extends THREE.BufferGeometry>(chave: string, f: () => T): T => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = React.useMemo(f, [chave]);
  React.useEffect(() => () => g.dispose(), [g]);
  return g;
};
const chaveDe = (...v: unknown[]) => JSON.stringify(v, (_, x) => (typeof x === "number" ? +x.toFixed(5) : x));
/** tubo fino ao longo de pontos 3D */
export const Linha3D: React.FC<{ pts: Vec3[]; r: number; cor: string; a?: number; luz?: number; k: string; ate?: number; fechado?: boolean; ordem?: number }> = ({ pts, r, cor, a = 1, luz = 1.2, k, ate = 1, fechado = false, ordem = 6 }) => {
  const n = Math.max(2, Math.round(pts.length * c01(ate)));
  const usa = pts.slice(0, n);
  const g = useGeo(chaveDe("l3", k, usa, r, fechado), () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(usa.map((p) => new THREE.Vector3(...p)), fechado && ate >= 1, "centripetal"), Math.max(8, usa.length * 3), r, 8, fechado && ate >= 1));
  if (a <= 0.003 || ate <= 0.003) return null;
  const m = acende(matE(`l3${k}`, cor, { transparent: true, depthWrite: false, roughness: 0.15, clearcoat: 1 }), luz, cor, cor, Math.min(1, a));
  return <mesh geometry={g} material={m} renderOrder={ordem} />;
};

// ---------------------------------------------------------------------------------------------------------------------
// materiais
// ---------------------------------------------------------------------------------------------------------------------
export const matPele = (k: string) => mat(`aPele${k}`, () => new THREE.MeshPhysicalMaterial({ color: CA.pele, transparent: true, opacity: 0.5, transmission: 0.2, thickness: 0.02, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, ior: 1.4, sheen: 0.6, sheenColor: new THREE.Color(CA.peleL), emissive: new THREE.Color(CA.ceuF), emissiveIntensity: 0.08, depthWrite: false, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial;
export const matOsso = (k: string) => mat(`aOsso${k}`, () => new THREE.MeshPhysicalMaterial({ color: CA.osso, roughness: 0.5, clearcoat: 0.3, sheen: 0.4, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CA.menta), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;
export const matOssoVidro = (k: string) => mat(`aOssoV${k}`, () => new THREE.MeshPhysicalMaterial({ color: CA.osso, transparent: true, opacity: 0.72, transmission: 0.1, roughness: 0.4, clearcoat: 0.6, emissive: new THREE.Color(CA.menta), emissiveIntensity: 0, depthWrite: true })) as THREE.MeshPhysicalMaterial;
export const matDente = (k: string) => mat(`aDente${k}`, () => new THREE.MeshPhysicalMaterial({ color: CA.perola, transmission: 0.15, thickness: 0.01, roughness: 0.25, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.5, sheenColor: new THREE.Color(CA.ceuL), emissive: new THREE.Color(CA.coral), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;
export const matLingua = (k: string) => mat(`aLingua${k}`, () => new THREE.MeshPhysicalMaterial({ color: CA.lingua, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15, sheen: 0.7, sheenColor: new THREE.Color("#FFD9E0"), emissive: new THREE.Color(CA.lingua), emissiveIntensity: 0 })) as THREE.MeshPhysicalMaterial;
export const matVao = (k: string) => mat(`aVao${k}`, () => new THREE.MeshStandardMaterial({ color: CA.vao, roughness: 0.9, emissive: new THREE.Color(CA.vaoL), emissiveIntensity: 0.35 })) as THREE.MeshStandardMaterial;
export const matVidroA = (cor: string, op: number, k: string, emis = 0.15) => mat(`aVidro${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, emissive: new THREE.Color(cor), emissiveIntensity: emis, depthWrite: false, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial;

// =====================================================================================================================
// A CABEÇA EM CORTE LATERAL — perfil olhando para +x; a face do corte em z = 0 (a câmera olha de +z). Origem perto da boca.
// =====================================================================================================================
export const ATM: P2 = [-0.075, 0.016]; // a articulação da mandíbula (pivô)
/** contorno da pele (anti-horário a partir da nuca) */
const PELE0: P2[] = [[-0.085, -0.2], [-0.093, -0.09], [-0.128, -0.015], [-0.165, 0.06], [-0.152, 0.14], [-0.07, 0.192], [0.025, 0.18], [0.072, 0.12], [0.082, 0.075], [0.074, 0.058], [0.083, 0.046], [0.112, 0.017], [0.096, 0.008], [0.079, 0.009], [0.085, 0.0], [0.08, -0.0045], [0.066, -0.0055], [0.081, -0.008], [0.084, -0.016], [0.073, -0.028], [0.082, -0.046], [0.072, -0.064], [0.035, -0.072], [0.004, -0.077], [0.006, -0.12], [0.012, -0.2]];
/** peso de "pertence à mandíbula" de um ponto (lábio de baixo, queixo, embaixo do queixo) */
export const pesoMand = (p: P2) => sst(-0.002, -0.0085, p[1]) * sst(-0.02, 0.02, p[0]) * sst(-0.125, -0.085, p[1]);
/** os parâmetros da cabeça */
export type CabP = {
  /** giro da mandíbula (graus, sentido horário = abre e vai para trás/baixo) */ ang?: number;
  /** recuo extra do queixo (m) e alongamento do rosto (m) */ rec?: number; alo?: number;
  /** língua: 0 encostada no palato … 1 caída no assoalho */ lingua?: number;
  /** céu da boca mais alto 0–1 */ alto?: number;
  /** cabeça projetada para frente 0–1 (o canal da garganta endireita) */ frente?: number;
  /** canal da garganta 0 curvo/estreito … 1 reto/largo */ canal?: number;
};
type Mat2 = { c: number; s: number };
const gira = (p: P2, o: P2, r: Mat2): P2 => { const x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * r.c + y * r.s, o[1] - x * r.s + y * r.c]; };
/** transforma um ponto pela mandíbula com peso w */
export const mandibula = (p: P2, w: number, q: CabP): P2 => {
  if (w <= 0) return p;
  const a = ((q.ang ?? 0) * Math.PI) / 180, r = { c: Math.cos(a), s: Math.sin(a) }, g = gira(p, ATM, r);
  const t: P2 = [g[0] - (q.rec ?? 0), g[1] - (q.alo ?? 0)];
  return [mix(p[0], t[0], w), mix(p[1], t[1], w)];
};
/** cabeça projetada para frente: tudo acima do pescoço desliza para frente e levanta um pouco o queixo */
const frenteP = (p: P2, k: number): P2 => {
  if (k <= 0) return p;
  const w = sst(-0.16, -0.06, p[1]), a = (-7 * k * Math.PI) / 180, g = gira(p, [-0.05, -0.1], { c: Math.cos(a), s: Math.sin(a) });
  return [mix(p[0], g[0] + 0.026 * k, w), mix(p[1], g[1] + 0.004 * k, w)];
};
// língua (pontos correspondentes: encostada no palato × caída no assoalho)
const LINGUA_CIMA: P2[] = [[0.056, 0.0005], [0.046, 0.0042], [0.03, 0.0072], [0.01, 0.0098], [-0.012, 0.0102], [-0.032, 0.0066], [-0.047, -0.004], [-0.054, -0.022], [-0.052, -0.045], [-0.042, -0.066], [-0.02, -0.058], [0.008, -0.047], [0.034, -0.035], [0.05, -0.017]];
const LINGUA_BAIXO: P2[] = [[0.052, -0.0215], [0.043, -0.0165], [0.028, -0.0145], [0.01, -0.0148], [-0.01, -0.0165], [-0.03, -0.0215], [-0.049, -0.031], [-0.059, -0.044], [-0.056, -0.06], [-0.044, -0.074], [-0.02, -0.066], [0.008, -0.056], [0.032, -0.044], [0.047, -0.031]];
/** o palato: linha de baixo (frente → trás), com a abóbada `alto` */
const palatoBaixo = (alto: number): P2[] => [[0.06, 0.0045], [0.048, 0.0085 + 0.002 * alto], [0.03, 0.0115 + 0.007 * alto], [0.01, 0.0128 + 0.011 * alto], [-0.012, 0.0125 + 0.009 * alto], [-0.032, 0.009 + 0.004 * alto], [-0.048, 0.0015], [-0.06, -0.008], [-0.064, -0.016]];
const MAND0: P2[] = [[0.061, -0.0165], [0.07, -0.024], [0.075, -0.044], [0.064, -0.061], [0.03, -0.066], [-0.02, -0.064], [-0.062, -0.058], [-0.077, -0.044], [-0.084, -0.018], [-0.083, 0.004], [-0.077, 0.019], [-0.069, 0.014], [-0.067, 0.002], [-0.06, -0.006], [-0.054, -0.004], [-0.05, -0.02], [-0.03, -0.031], [0.0, -0.033], [0.03, -0.028], [0.05, -0.021]];
const INC_CIMA: P2[] = [[0.0675, -0.0015], [0.0705, 0.002], [0.0715, 0.009], [0.068, 0.016], [0.063, 0.017], [0.0605, 0.01], [0.0615, 0.003]];
const INC_BAIXO: P2[] = [[0.0628, -0.0012], [0.0655, -0.005], [0.066, -0.012], [0.0635, -0.0205], [0.0588, -0.0205], [0.0575, -0.012], [0.0592, -0.004]];
export type Anat = ReturnType<typeof anatomia>;
/** todas as formas e âncoras da cabeça para os parâmetros q (função pura) */
export const anatomia = (q: CabP) => {
  const L = q.lingua ?? 0, fr = q.frente ?? 0, cn = q.canal ?? 0;
  const F = (p: P2) => frenteP(p, fr);
  const M = (p: P2, w = 1) => F(mandibula(p, w, q));
  const pele0 = suave(PELE0, 220, true), pele = pele0.map((p) => M(p, pesoMand(p)));
  const fantasma = pele0.filter((p) => pesoMand(p) > 0.25 && p[0] > 0.0).map(F); // o jeito certo do queixo (sem giro)
  const queixoFant = F([0.082, -0.046]);
  const mand = suave(MAND0, 120, true).map((p) => M(p));
  const incB = INC_BAIXO.map((p) => M(p)), incC = INC_CIMA.map(F);
  const pal = palatoBaixo(q.alto ?? 0);
  const palB = suave(pal, 40, false).map(F);
  const palCima: P2[] = [[0.072, 0.028], [0.074, 0.016], ...pal, [-0.068, -0.012], [-0.062, 0.004], [-0.04, 0.024], [0.0, 0.03], [0.04, 0.029]];
  const maxilar = suave(palCima, 90, true).map(F);
  const wl = (p: P2) => L * sst(-0.065, 0.0, p[0]) * 0.95;
  const lingua0 = LINGUA_CIMA.map((a, i) => [mix(a[0], LINGUA_BAIXO[i][0], L), mix(a[1], LINGUA_BAIXO[i][1], L)] as P2);
  const lingua = suave(lingua0, 120, true).map((p) => M(p, wl(p)));
  const dorso = suave(lingua0.slice(0, 7), 30, false).map((p) => M(p, wl(p)));
  const cav0: P2[] = [[0.062, 0.006], [0.03, 0.014], [-0.01, 0.016], [-0.045, 0.012], [-0.07, 0.0], [-0.076, -0.04], [-0.072, -0.12], [-0.046, -0.12], [-0.048, -0.075], [-0.03, -0.062], [0.01, -0.052], [0.04, -0.04], [0.058, -0.022]];
  const cavidade = suave(cav0, 100, true).map((p) => M(p, sst(-0.003, -0.03, p[1]) * sst(-0.06, -0.02, p[0])));
  // via aérea: nariz → nasofaringe → garganta (o meio da garganta curvo e estreito; com `canal`, reta e larga)
  const garganta: P2[] = [[0.094, 0.012], [0.06, 0.03], [0.0, 0.036], [-0.05, 0.03], [-0.072, 0.012], [mix(-0.07, -0.074, cn), -0.02], [mix(-0.056, -0.07, cn), -0.055], [mix(-0.064, -0.067, cn), -0.09], [-0.064, -0.13], [-0.062, -0.2]].map((p) => F(p as P2));
  const rGarg = mix(0.0045, 0.0075, cn) * (1 - 0.25 * L);
  // caminho do ar pela BOCA: da frente dos lábios, entre os dentes, por cima da língua e garganta abaixo
  const bocaMeio = F([(incC[0][0] + incB[0][0]) / 2 + 0.002, (incC[0][1] + incB[0][1]) / 2]);
  const topoLingua = dorso[12] ?? dorso[0];
  const arBoca: P2[] = [[bocaMeio[0] + 0.05, bocaMeio[1] - 0.004], [bocaMeio[0] + 0.02, bocaMeio[1]], bocaMeio, [mix(topoLingua[0], 0.03, 0.5), (topoLingua[1] + pal[2][1]) / 2], [-0.02, (dorso[18]?.[1] ?? 0) + 0.006], [-0.052, -0.012], garganta[6], garganta[7], garganta[8], garganta[9]];
  const queixo = M([0.08, -0.047], 1), gonio = M([-0.074, -0.05], 1), atm = F(ATM);
  return { pele, fantasma, queixoFant, mand, incB, incC, maxilar, palB, lingua, dorso, cavidade, garganta, rGarg, arBoca, queixo, gonio, atm, bocaMeio };
};
const v3 = (p: P2, z = 0): Vec3 => [p[0], p[1], z];
export const pts3 = (p: P2[], z = 0) => p.map((a) => v3(a, z));

export type CabecaVidroP = CabP & {
  k: string;
  /** cores/brilhos */ corLingua?: string; brilhoLingua?: number; contato?: number; vao?: number; halo?: number; fantasma?: number;
  pele?: number; osso?: number; seca?: number; brilhoPal?: number;
  /** mostra só os ossos (crânio): sem língua/cavidade/pele cheia */ ossos?: boolean;
  /** brilho menta nos ossos (faixas, contorno) */ brilhoOsso?: number;
};
/** a cabeça de vidro em corte (partes fixas; efeitos à parte usam `anatomia`) */
export const CabecaVidro: React.FC<CabecaVidroP & { a?: Anat }> = ({ k, a: a0, corLingua = CA.lingua, brilhoLingua = 0, contato = 0, vao = 0, halo = 0, fantasma = 0, pele = 1, osso = 1, seca = 0, brilhoPal = 0, brilhoOsso = 0, ...q }) => {
  const a = a0 ?? anatomia(q);
  const kq = chaveDe(q);
  const gPele = useGeo(`pele${k}${kq}`, () => extrude(a.pele, 0.11, 0.006, [deslocaDentro(a.pele, 0.0065)], 0, 4));
  const gFundo = useGeo(`fundo${k}${kq}`, () => extrude(a.pele, 0.012, 0.004, [], -0.1));
  const gCav = useGeo(`cav${k}${kq}`, () => extrude(a.cavidade, 0.03, 0.004, [], -0.035));
  const gMax = useGeo(`max${k}${kq}`, () => extrude(a.maxilar, 0.05, 0.003, [], -0.0004));
  const gMand = useGeo(`mand${k}${kq}`, () => extrude(a.mand, 0.06, 0.003, [], -0.0004));
  const gLing = useGeo(`lin${k}${kq}`, () => extrude(a.lingua, 0.05, 0.007, [], 0.0, 5));
  const gIC = useGeo(`ic${k}${kq}`, () => extrude(suave(a.incC, 30), 0.012, 0.0018, [], 0.001));
  const gIB = useGeo(`ib${k}${kq}`, () => extrude(suave(a.incB, 30), 0.012, 0.0018, [], 0.0008));
  const mLing = matLingua(k); mLing.color.set(mixCor(corLingua, CA.linguaSeca, seca)); mLing.emissive.set(corLingua); mLing.emissiveIntensity = 0.05 + 0.5 * brilhoLingua; mLing.roughness = mix(0.32, 0.85, seca); mLing.clearcoat = mix(1, 0.05, seca);
  const mO = acende(matOsso(k), 0.6 * brilhoOsso + 0.25 * brilhoPal, brilhoPal > brilhoOsso ? CA.coral : CA.menta);
  const mP = matPele(k); mP.opacity = 0.5 * pele;
  const mF = matVidroA(CA.pele, 0.1 * pele, `fundo${k}`, 0.05);
  const mV = matVao(k); mV.emissive.set(mixCor(CA.vaoL, CA.coral, 0.6 * vao)); mV.emissiveIntensity = 0.35 + 0.6 * vao;
  return (<group>
    {pele > 0.01 ? <mesh geometry={gPele} material={mP} renderOrder={9} /> : null}
    {pele > 0.01 ? <mesh geometry={gFundo} material={mF} renderOrder={1} /> : null}
    {pele > 0.01 ? <Linha3D pts={pts3(a.pele, 0.0015)} r={0.0007} cor={CA.vidroR} a={0.75 * pele} luz={0.9} k={`peleR${k}`} fechado ordem={10} /> : null}
    <mesh geometry={gCav} material={mV} />
    <mesh geometry={gMax} material={mO} castShadow receiveShadow />
    <mesh geometry={gMand} material={mO} castShadow receiveShadow scale={[1, 1, osso]} />
    <mesh geometry={gIC} material={matDente(k)} castShadow />
    <mesh geometry={gIB} material={matDente(k)} castShadow />
    <mesh geometry={gLing} material={mLing} castShadow receiveShadow />
    <Linha3D pts={pts3(a.dorso.slice(2, 26), 0.0025)} r={0.0011} cor={CA.menta} a={contato} luz={1.6} k={`cont${k}`} />
    <Linha3D pts={pts3(a.fantasma, 0.004)} r={0.0009} cor={CA.menta} a={fantasma} luz={1.5} k={`fant${k}`} />
    <Halo3D p={[a.queixo[0] - 0.004, a.queixo[1], 0.01]} r={0.034} cor={CA.coral} a={0.55 * halo} k={`hq${k}`} />
    <Halo3D p={[a.gonio[0] + 0.01, a.gonio[1], 0.01]} r={0.03} cor={CA.coralF} a={0.35 * halo} k={`hg${k}`} />
  </group>);
};

/** a via aérea (canal de vidro azul-céu) */
export const ViaAerea: React.FC<{ a: Anat; k: string; brilho?: number }> = ({ a, k, brilho = 0 }) => {
  const g = useGeo(chaveDe("va", k, a.garganta, a.rGarg), () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a.garganta.map((p) => new THREE.Vector3(p[0], p[1], -0.012))), 90, a.rGarg, 14, false));
  const m = matVidroA(CA.ceu, 0.28 + 0.15 * brilho, `va${k}`, 0.25); m.opacity = 0.28 + 0.2 * brilho; m.emissiveIntensity = 0.25 + 0.6 * brilho;
  return <mesh geometry={g} material={m} renderOrder={7} />;
};
/** a corrente de ar: partículas instanciadas ao longo de um caminho (semente fixa; posição em função fechada do tempo) */
export const CorrenteAr: React.FC<{ caminho: (P2 | Vec3)[]; t: number; n?: number; perQ?: number; a?: number; r?: number; z?: number; esp?: number; k: string; ate?: number; acel?: number }> = ({ caminho, t, n = 150, perQ = 70, a = 1, r = 0.0013, z = 0.004, esp = 0.006, k, ate = 1, acel = 1 }) => {
  const curva = React.useMemo(() => new THREE.CatmullRomCurve3(caminho.map((p) => new THREE.Vector3(p[0], p[1], p.length > 2 ? (p as Vec3)[2] : z)), false, "centripetal"), [chaveDe(caminho, z)]); // eslint-disable-line react-hooks/exhaustive-deps
  if (a <= 0.003) return null;
  const m = mat(`ar${k}`, () => new THREE.MeshBasicMaterial({ color: CA.ceuF, transparent: true, opacity: 0.9, depthWrite: false })) as THREE.MeshBasicMaterial;
  m.opacity = 0.85 * Math.min(1, a);
  const v = new THREE.Vector3(), tg = new THREE.Vector3();
  return <Inst g={bola(8)} m={m} n={n} ordem={12} f={(i, o) => {
    const u = (((t * acel) / per(perQ) + hash(i, 3)) % 1 + 1) % 1;
    if (u > ate) { o.scale.setScalar(0); return; }
    curva.getPointAt(u, v); curva.getTangentAt(u, tg);
    const off = (hash(i, 5) - 0.5) * 2 * esp, offz = (hash(i, 7) - 0.5) * 2 * esp;
    o.position.set(v.x - tg.y * off, v.y + tg.x * off, v.z + offz);
    o.scale.set(r * (0.6 + 0.8 * hash(i, 9)) * 2.2, r * (0.6 + 0.8 * hash(i, 9)), r * (0.6 + 0.8 * hash(i, 9)));
    o.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tg);
    const fade = Math.sin(Math.PI * Math.min(1, u / Math.max(0.05, ate)));
    o.scale.multiplyScalar(0.35 + 0.65 * fade);
  }} />;
};
/** anel de ar/ronco (toro de vidro) */
export const Anel: React.FC<{ p: Vec3; R: number; a: number; cor?: string; rot?: Vec3; k: string; esp?: number }> = ({ p, R, a, cor = CA.ceu, rot = [0, Math.PI / 2, 0], k, esp = 0.08 }) => {
  if (a <= 0.003 || R <= 0) return null;
  const m = acende(matE(`anel${k}`, cor, { transparent: true, depthWrite: false, roughness: 0.1, clearcoat: 1 }), 1.1, cor, cor, Math.min(1, a));
  return <mesh geometry={G(`anelG${esp}`, () => new THREE.TorusGeometry(1, esp, 10, 64))} material={m} position={p} rotation={rot} scale={R} renderOrder={11} />;
};
/** gotas de saliva (azul-céu brilhante) sobre uma linha; `s` 0–1 encolhe */
export const Saliva: React.FC<{ sobre: P2[]; s: number; t: number; k: string; n?: number; z?: number }> = ({ sobre, s, t, k, n = 26, z = 0.004 }) => {
  if (s <= 0.003) return null;
  const m = mat(`sal${k}`, () => new THREE.MeshPhysicalMaterial({ color: CA.ceuL, transparent: true, opacity: 0.85, roughness: 0.02, clearcoat: 1, emissive: new THREE.Color(CA.ceu), emissiveIntensity: 0.5, depthWrite: false }));
  return <Inst g={bola(12)} m={m} n={n} ordem={13} f={(i, o) => {
    const j = Math.floor(hash(i, 11) * (sobre.length - 1)), p = sobre[j], q = sobre[Math.min(sobre.length - 1, j + 1)], u = hash(i, 13);
    const r = 0.0018 * (0.5 + hash(i, 17)) * s * (1 + 0.06 * Math.sin((2 * Math.PI * t) / per(42) + 6 * hash(i, 19)));
    o.position.set(mix(p[0], q[0], u), mix(p[1], q[1], u) + 0.0008, z + 0.016 * (hash(i, 23) - 0.5)); o.scale.set(r * 1.3, r, r * 1.3);
  }} />;
};
/** rachaduras coral finas (linhas que se desenham) sobre a língua */
export const Rachaduras: React.FC<{ sobre: P2[]; k: number; chave: string }> = ({ sobre, k, chave }) => (k <= 0.003 ? null : <group>
  {[0.2, 0.38, 0.55, 0.72].map((u, i) => { const j = Math.floor(u * (sobre.length - 2)), p = sobre[j], q = sobre[j + 1], tx = q[0] - p[0], ty = q[1] - p[1], L = Math.hypot(tx, ty) || 1, nx = -ty / L, ny = tx / L;
    const pts: Vec3[] = [0, 1, 2, 3].map((s) => [p[0] + nx * (-0.001 - 0.0022 * s) + (s % 2 ? 0.0012 : -0.0008), p[1] + ny * (-0.001 - 0.0022 * s), 0.0032 + 0.003 * hash(i, s)]);
    return <Linha3D key={i} pts={pts} r={0.00045} cor={CA.coral} a={c01(k * 1.4 - 0.1 * i)} ate={c01(k * 1.5 - 0.12 * i)} luz={1.4} k={`rach${chave}${i}`} />; })}
</group>);

// =====================================================================================================================
// O CRÂNIO DE VIDRO (perfil olhando para +x): calota fina, órbita, nariz, maxilar com fileira de dentes, mandíbula que gira
// na articulação (pino de vidro), FAIXAS DE CRESCIMENTO menta, o maxilar curto (atrás do contorno fantasma) e o CADEADO.
// `crianca` 0–1: calota relativamente maior, face menor, dentes de leite.
// =====================================================================================================================
const CALOTA0: P2[] = [[-0.098, -0.025], [-0.14, 0.02], [-0.158, 0.08], [-0.14, 0.145], [-0.07, 0.184], [0.02, 0.17], [0.066, 0.118], [0.074, 0.076], [0.064, 0.064], [0.05, 0.04], [0.02, 0.034], [-0.04, 0.03], [-0.082, 0.004]];
const ORBITA: P2 = [0.045, 0.065];
export type CranioP = { k: string; ang?: number; crianca?: number; cresce?: number; faixas?: number; faixasSeq?: number; maxAvanco?: number; maxFant?: number; mandFant?: number; pino?: number; brilhoOsso?: number; rec?: number; alo?: number; coralQ?: number };
export const cranio = (p: CranioP) => {
  const cr = p.crianca ?? 0, face = mix(1, 0.72, cr) * (1 + 0.15 * (p.cresce ?? 0) * cr), cal = 1;
  const F = (q: P2): P2 => [q[0] * face, q[1] * face + (1 - face) * 0.03]; // a face encolhe em direção à base do crânio
  const C = (q: P2): P2 => [q[0] * cal, q[1] * cal];
  const calota = suave(CALOTA0, 160, true).map(C);
  const av = (p.maxAvanco ?? 1) * 0.012 - 0.012; // 0 = maxilar curto (12 mm atrás); 1 = do tamanho certo
  const maxilarPts: P2[] = [[0.066 + av, 0.004], [0.07 + av, 0.02], [0.074 + av, 0.032], [0.05, 0.04], [0.0, 0.034], [-0.05, 0.026], [-0.06, 0.012], [-0.03, 0.008], [0.0, 0.006], [0.04, 0.004]];
  const maxilar = suave(maxilarPts, 70, true).map(F);
  const maxFant = suave([[0.066, 0.004], [0.07, 0.02], [0.074, 0.032], [0.05, 0.04]], 30, false).map(F);
  const q: CabP = { ang: p.ang ?? 0, rec: p.rec ?? 0, alo: p.alo ?? 0 };
  const mand = suave(MAND0, 120, true).map((x) => F(mandibula(x, 1, q)));
  const mandFant = suave(MAND0.slice(0, 8), 40, false).map(F);
  // dentes (perfil): de cima no maxilar e de baixo na mandíbula, da frente para trás
  const nD = cr > 0.5 ? 5 : 7;
  const dentesC = Array.from({ length: nD }, (_, i) => { const x = 0.064 + av - i * (cr > 0.5 ? 0.019 : 0.014), w = i < 2 ? 0.0055 : i < 4 ? 0.0065 : 0.009; return { c: F([x, 0.0005]), w: w * face * (cr > 0.5 ? 0.85 : 1), h: (i < 2 ? 0.014 : 0.01) * face * (cr > 0.5 ? 0.8 : 1) }; });
  const dentesB = Array.from({ length: nD }, (_, i) => { const x = 0.061 - i * (cr > 0.5 ? 0.019 : 0.014), w = i < 2 ? 0.005 : i < 4 ? 0.0062 : 0.0088; return { c: F(mandibula([x, -0.0185], 1, q)), w: w * face * (cr > 0.5 ? 0.85 : 1), h: (i < 2 ? 0.013 : 0.0095) * face * (cr > 0.5 ? 0.8 : 1) }; });
  const atm = F(ATM), queixo = F(mandibula([0.074, -0.046], 1, q)), queixoFant = F([0.074, -0.046]);
  // faixas de crescimento: sutura coronal, entre maxilar e crânio, côndilo e ramo, sínfise do queixo
  const faixas: P2[][] = [
    suave([[0.0, 0.175], [-0.01, 0.13], [-0.02, 0.09], [-0.03, 0.05]], 24, false).map(C),
    suave([[0.07, 0.036], [0.04, 0.044], [0.0, 0.04], [-0.04, 0.032]], 24, false).map(F),
    suave([[-0.083, 0.012], [-0.086, -0.01], [-0.085, -0.03]], 18, false).map((x) => F(mandibula(x, 1, q))),
    suave([[0.072, -0.03], [0.074, -0.044], [0.066, -0.058]], 18, false).map((x) => F(mandibula(x, 1, q))),
  ];
  return { calota, maxilar, maxFant, mand, mandFant, dentesC, dentesB, atm, queixo, queixoFant, faixas, face, orbita: F(ORBITA) };
};
export const Cranio: React.FC<CranioP & { t?: number }> = (p) => {
  const c = cranio(p), k = p.k, kq = chaveDe(p.ang, p.crianca, p.cresce, p.maxAvanco, p.rec, p.alo);
  const gCal = useGeo(`cal${k}${kq}`, () => extrude(c.calota, 0.1, 0.005, [deslocaDentro(c.calota, 0.008)], 0, 3));
  const gFundo = useGeo(`calF${k}${kq}`, () => extrude(c.calota, 0.01, 0.003, [], -0.1));
  const orb = suave([[c.orbita[0] + 0.017 * c.face, c.orbita[1]], [c.orbita[0], c.orbita[1] + 0.017 * c.face], [c.orbita[0] - 0.017 * c.face, c.orbita[1]], [c.orbita[0], c.orbita[1] - 0.015 * c.face]], 40, true);
  const gOrb = useGeo(`orb${k}${kq}`, () => extrude(orb, 0.05, 0.003, [deslocaDentro(orb, 0.004)], -0.02));
  const gMax = useGeo(`cmax${k}${kq}`, () => extrude(c.maxilar, 0.07, 0.004, [], 0));
  const gMand = useGeo(`cmand${k}${kq}`, () => extrude(c.mand, 0.07, 0.004, [], 0));
  const mO = acende(matOssoVidro(k), 0.12 + 0.6 * (p.brilhoOsso ?? 0), CA.menta);
  const mC = matVidroA(CA.osso, 0.16, `calF${k}`, 0.08);
  const mD = matDente(k);
  const fx = p.faixas ?? 0, seq = p.faixasSeq ?? -1;
  return (<group>
    <mesh geometry={gCal} material={mO} castShadow receiveShadow renderOrder={2} />
    <mesh geometry={gFundo} material={mC} renderOrder={1} />
    <mesh geometry={gOrb} material={mO} />
    <mesh geometry={gMax} material={mO} castShadow receiveShadow />
    <mesh geometry={gMand} material={mO} castShadow receiveShadow />
    {c.dentesC.map((d, i) => <mesh key={`c${i}`} geometry={caixa(1, 1, 1, 0.35, 3)} material={mD} position={[d.c[0], d.c[1] - d.h / 2 - 0.001, -0.02 - 0.012 * (i % 2)]} scale={[d.w, d.h, 0.012]} castShadow />)}
    {c.dentesB.map((d, i) => <mesh key={`b${i}`} geometry={caixa(1, 1, 1, 0.35, 3)} material={mD} position={[d.c[0], d.c[1] + d.h / 2 + 0.001, -0.02 - 0.012 * (i % 2)]} scale={[d.w, d.h, 0.012]} castShadow />)}
    {fx > 0.003 ? c.faixas.map((f, i) => { const s = seq < 0 ? 1 : Math.exp(-(((seq * 4 - i - 0.5) / 0.7) ** 2)) * 1.4; return <Linha3D key={i} pts={pts3(f, 0.004)} r={0.0016} cor={CA.menta} a={fx * Math.min(1, 0.55 + 0.45 * s)} luz={0.9 + 1.2 * s} k={`fx${k}${i}`} />; }) : null}
    {(p.maxFant ?? 0) > 0.003 ? <Linha3D pts={pts3(c.maxFant, 0.006)} r={0.0009} cor={CA.menta} a={p.maxFant!} luz={1.5} k={`mxf${k}`} /> : null}
    {(p.mandFant ?? 0) > 0.003 ? <Linha3D pts={pts3(c.mandFant, 0.006)} r={0.0009} cor={CA.menta} a={p.mandFant!} luz={1.5} k={`mdf${k}`} /> : null}
    {(p.pino ?? 0) > 0.003 ? <mesh geometry={cil(0.0035, 0.0035, 0.09, 20)} rotation={[Math.PI / 2, 0, 0]} position={[c.atm[0], c.atm[1], -0.03]} scale={[p.pino!, 1, p.pino!]} material={matVidroA(CA.ceuL, 0.6, `pino${k}`, 0.5)} /> : null}
    {(p.coralQ ?? 0) > 0.003 ? <Halo3D p={[c.queixo[0], c.queixo[1], 0.01]} r={0.03} cor={CA.coral} a={0.55 * p.coralQ!} k={`cq${k}`} /> : null}
  </group>);
};
/** cadeado de vidro menta (corpo + alça que fecha: `fecha` 0 aberta … 1 fechada) */
/** contorno (frente e baixo) da mandíbula do crânio para um giro `ang` (contorno fantasma coral/menta) */
export const contornoMand = (p: CranioP) => cranio(p).mand.filter((q) => q[0] > -0.03 && q[1] < -0.01);
export const Cadeado: React.FC<{ p: Vec3; s: number; fecha: number; brilho?: number; k: string }> = ({ p, s, fecha, brilho = 0, k }) => {
  if (s <= 0.002) return null;
  const m = acende(matE(`cad${k}`, CA.menta, { transparent: true, opacity: 0.85, roughness: 0.1, clearcoat: 1, transmission: 0.2 }), 0.35 + 0.8 * brilho, CA.menta, CA.menta, 0.85);
  return (<group position={p} scale={s}>
    <mesh geometry={caixa(0.03, 0.024, 0.012, 0.25, 3)} material={m} />
    <mesh geometry={G("cadAlca", () => new THREE.TorusGeometry(0.0095, 0.0022, 10, 32, Math.PI))} material={m} position={[0, 0.012 + 0.009 * (1 - fecha), 0]} />
    <mesh geometry={cil(0.0022, 0.0022, 0.009 * (1 - fecha) + 0.001, 10)} material={m} position={[0.0095, 0.012 + 0.0045 * (1 - fecha), 0]} />
    <mesh geometry={cil(0.0022, 0.0022, 0.009 * (1 - fecha) + 0.001, 10)} material={m} position={[-0.0095, 0.012 + 0.0045 * (1 - fecha), 0]} />
    <mesh geometry={bola(10)} material={matVidroA(CA.petroleo, 0.8, `cadF${k}`, 0)} position={[0, -0.001, 0.0062]} scale={[0.0028, 0.0028, 0.0008]} />
  </group>);
};

// =====================================================================================================================
// A ARCADA EM FERRADURA: dentes de vidro pérola ao longo de uma parábola no plano XZ (frente em +z), osso alveolar e, na
// de cima, o CÉU DA BOCA em abóbada (sobe em +y). `larg` encolhe a largura; `apinha` 0–1 faz os dentes da frente
// avançarem, girarem e se sobreporem; `alto` sobe a abóbada.
// =====================================================================================================================
export const ARCADA = { W: 0.05, D: 0.06, n: 14 } as const;
const curvaArcada = (larg: number) => (u: number): [number, number, number] => {
  // u ∈ [−1, 1]: −1 = último molar da esquerda, 0 = meio da frente; retorna x, z e ângulo da tangente
  const W = ARCADA.W * larg, a = Math.abs(u), x = Math.sign(u) * W * Math.sin((a * Math.PI) / 2) ** 0.9, z = ARCADA.D * (1 - a ** 1.6) - ARCADA.D;
  const e = 0.001, x2 = Math.sign(u + e) * W * Math.sin((Math.abs(u + e) * Math.PI) / 2) ** 0.9, z2 = ARCADA.D * (1 - Math.abs(u + e) ** 1.6) - ARCADA.D;
  return [x, z, Math.atan2(x2 - x, z2 - z)];
};
export type DenteArc = { x: number; z: number; ang: number; w: number; d: number; h: number; tipo: number };
export const dentesArcada = (larg: number, apinha = 0): DenteArc[] => {
  const f = curvaArcada(larg), n = ARCADA.n, out: DenteArc[] = [];
  for (let i = 0; i < n; i++) {
    const u = -1 + (2 * (i + 0.5)) / n, [x, z, ang] = f(u), a = Math.abs(u), tipo = a < 0.3 ? 0 : a < 0.45 ? 1 : a < 0.7 ? 2 : 3;
    const s = Math.sign(u) || 1, j = i % 2 ? 1 : -1, ordem = Math.abs(i - (n - 1) / 2), frente = tipo <= 1 ? c01(apinha * 2.2 - 0.3 * ordem) : 0;
    const dx = frente * (-s * 0.0045 * (1 - a)), dz = frente * (0.003 * j + 0.0025), dang = frente * (0.55 * j + 0.25 * s);
    out.push({ x: x + dx, z: z + dz, ang: ang + dang, w: [0.0085, 0.0078, 0.0082, 0.0105][tipo], d: [0.0065, 0.0075, 0.0085, 0.0105][tipo], h: [0.011, 0.012, 0.0095, 0.008][tipo], tipo });
  }
  return out;
};
export const Arcada3D: React.FC<{ larg?: number; apinha?: number; alto?: number; cima?: boolean; k: string; halos?: number; fantasma?: number; brilhoAbobada?: number; t?: number }> = ({ larg = 1, apinha = 0, alto = 0, cima = true, k, halos = 0, fantasma = 0, brilhoAbobada = 0 }) => {
  const ds = dentesArcada(larg, apinha), sy = cima ? -1 : 1, mD = matDente(k), f = curvaArcada(larg);
  const mA = matOsso(`arcA${k}`); mA.side = THREE.DoubleSide;
  // o osso alveolar (ferradura) e a abóbada do céu da boca
  const kq = chaveDe(larg, alto, cima);
  const gOsso = useGeo(`arO${k}${kq}`, () => {
    const pts: THREE.Vector3[] = []; for (let i = 0; i <= 60; i++) { const [x, z] = f(-1 + (2 * i) / 60); pts.push(new THREE.Vector3(x, 0, z)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.0085, 16, false);
  });
  const gAbob = useGeo(`arA${k}${kq}`, () => {
    const nu = 36, nv = 18, pos: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const v = j / nv, u = -0.92 + (1.84 * i) / nu, [x, z] = f(u);
      const h = (0.012 + 0.03 * alto) * Math.pow(1 - v * v, 0.8) * sst(0, 0.016, -z);
      pos.push(x * v, 0.004 + h, z);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  });
  const mO = acende(mA, 0.4 * brilhoAbobada, CA.coral);
  return (<group>
    <mesh geometry={gOsso} material={matOsso(`arcO${k}`)} castShadow receiveShadow />
    {cima ? <mesh geometry={gAbob} material={mO} castShadow receiveShadow /> : null}
    {ds.map((d, i) => <group key={i} position={[d.x, sy * (0.006 + d.h / 2), d.z]} rotation={[0, d.ang, 0]}>
      <mesh geometry={caixa(1, 1, 1, 0.4, 3)} material={mD} scale={[d.w, d.h, d.d]} castShadow receiveShadow />
    </group>)}
    {halos > 0.003 ? ds.slice(0, -1).map((d, i) => { const e = ds[i + 1]; if (d.tipo > 1 || e.tipo > 1) return null; return <Halo3D key={i} p={[(d.x + e.x) / 2, sy * 0.016, (d.z + e.z) / 2 + 0.002]} r={0.007} cor={CA.coral} a={0.6 * halos} k={`ah${k}${i}`} />; }) : null}
    {fantasma > 0.003 ? <Linha3D pts={Array.from({ length: 25 }, (_, i) => { const u = -0.9 + (1.8 * i) / 24, [x] = f(u), h = 0.012 * Math.sin(Math.PI * (u + 1) / 2) ** 0.4; return [x, 0.004 + h, -ARCADA.D * 0.55] as Vec3; })} r={0.0007} cor={CA.menta} a={fantasma} luz={1.5} k={`afn${k}`} /> : null}
  </group>);
};

// =====================================================================================================================
// A CABEÇA FRONTAL DE VIDRO (S16): crânio-casca de vidro, olhos de vidro, OLHEIRAS lilás (meias-luas), boca entreaberta.
// Origem no meio dos olhos; frente = +z.
// =====================================================================================================================
export const CabecaFrontal: React.FC<{ olheiras: number; pulsoOlh?: number; k: string; t: number }> = ({ olheiras, pulsoOlh = 0, k, t }) => {
  const mP = matPele(`fr${k}`); mP.opacity = 0.42;
  const mOlho = mat(`olho${k}`, () => new THREE.MeshPhysicalMaterial({ color: CA.vidroR, transmission: 0.3, thickness: 0.01, roughness: 0.05, clearcoat: 1, ior: 1.5, emissive: new THREE.Color(CA.ceuL), emissiveIntensity: 0.12 }));
  const mPup = mat(`pup${k}`, () => new THREE.MeshStandardMaterial({ color: CA.petroleoE, roughness: 0.2 }));
  const ol = c01(olheiras);
  const mL = acende(matE(`olh${k}`, CA.lilas, { transparent: true, depthWrite: false, roughness: 0.5 }), 0.3 + 0.5 * pulsoOlh, CA.lilas, mixCor("#B8A6D6", CA.lilasF, ol), Math.min(1, 0.95 * ol));
  const lua = G("meiaLua", () => { const s = new THREE.Shape(); s.absarc(0, 0, 1, Math.PI * 1.08, Math.PI * 1.92, false); s.absarc(0, 0.35, 0.86, Math.PI * 1.9, Math.PI * 1.1, true); const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3 }); g.computeVertexNormals(); return g; });
  const resp = 0.002 * Math.sin((2 * Math.PI * t) / per(84));
  return (<group>
    <mesh geometry={bola(48)} material={mP} scale={[0.1, 0.13, 0.105]} position={[0, 0.02, -0.035]} renderOrder={9} />
    <mesh geometry={bola(40)} material={matVidroA(CA.pele, 0.14, `frN${k}`, 0.08)} scale={[0.072, 0.09, 0.06]} position={[0, -0.045, -0.01]} renderOrder={8} />
    {[-1, 1].map((s) => <group key={s} position={[0.035 * s, 0, 0.055]}>
      <mesh geometry={bola(32)} material={mOlho} scale={0.017} />
      <mesh geometry={bola(20)} material={mPup} scale={[0.0065, 0.0065, 0.003]} position={[0, 0, 0.0158]} />
      <mesh geometry={lua} material={mL} position={[0, -0.006, 0.006]} scale={[0.02 * (1 + 0.06 * pulsoOlh), 0.017 * (1 + 0.06 * pulsoOlh), 0.03]} renderOrder={12} />
    </group>)}
    <mesh geometry={G("narizF", () => new THREE.ConeGeometry(1, 2, 24))} material={matVidroA(CA.peleL, 0.35, `nar${k}`, 0.1)} position={[0, -0.03, 0.07]} rotation={[0.35, 0, 0]} scale={[0.009, 0.012, 0.009]} />
    <mesh geometry={bola(32)} material={matVao(`frB${k}`)} position={[0, -0.075 + resp, 0.058]} scale={[0.022, 0.0085, 0.006]} />
    <mesh geometry={G("labio", () => new THREE.TorusGeometry(1, 0.22, 10, 48))} material={matVidroA(CA.linguaL, 0.55, `lab${k}`, 0.15)} position={[0, -0.075 + resp, 0.061]} scale={[0.024, 0.011, 0.012]} />
  </group>);
};

// =====================================================================================================================
// GABINETE azul-petróleo (fundo dos macros; vai desfocado em CSS): parede, prateleiras escuras e luzinhas frias.
// =====================================================================================================================
export const Gabinete: React.FC<{ t: number; luz?: number }> = ({ t, luz = 1 }) => {
  const mP = mat("gabP", () => new THREE.MeshStandardMaterial({ color: CA.petroleo, roughness: 0.9 }));
  const mS = mat("gabS", () => new THREE.MeshStandardMaterial({ color: "#0B141B", roughness: 0.7 }));
  const mL = mat("gabL", () => new THREE.MeshBasicMaterial({ color: "#BFE6FF", transparent: true, opacity: 0.9 })) as THREE.MeshBasicMaterial;
  mL.opacity = 0.9 * luz;
  return (<group>
    <mesh geometry={G("gabParede", () => new THREE.PlaneGeometry(12, 8))} material={mP} position={[0, 0, -2.6]} />
    {[-1.2, -0.4, 0.4, 1.2].map((y, i) => <mesh key={i} geometry={caixa(5, 0.05, 0.4, 0.2, 2)} material={mS} position={[0, y, -2.3]} />)}
    {[-1.7, -0.6, 0.6, 1.7].map((x, i) => <mesh key={i} geometry={caixa(0.07, 4, 0.4, 0.2, 2)} material={mS} position={[x, 0, -2.3]} />)}
    {Array.from({ length: 30 }, (_, i) => { const x = -2.2 + 4.4 * hash(i, 41), y = -1.5 + 3 * hash(i, 43), z = -2.05 - 0.4 * hash(i, 47), b = 0.55 + 0.45 * Math.sin((2 * Math.PI * t) / per([140, 175, 210, 300][i % 4]) + 6 * hash(i, 49));
      return <mesh key={i} geometry={bola(10)} material={mL} position={[x, y, z]} scale={0.018 + 0.03 * hash(i, 51) * b} />; })}
    <pointLight position={[0, 0.4, -1.6]} intensity={0.8 * luz} color="#7FB8E0" distance={0} decay={0} />
  </group>);
};

// =====================================================================================================================
// QUARTO DE MAQUETE À NOITE (S02): piso, parede, janela com luz azul-lua, cama, travesseiro, coberta, criado-mudo com
// abajur apagado e relógio (mostrador abstrato, sem números). A cama fica com o colchão em y = CAMA.h, de x −0,7 a 0,7.
// =====================================================================================================================
export const CAMA = { h: 0.5, x0: -0.75, x1: 0.75, z: 0 } as const;
export const Quarto: React.FC<{ t: number }> = ({ t }) => {
  const m = (c: string, r = 0.8) => mat(`q${c}${r}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r }));
  const lua = mat("qLua", () => new THREE.MeshBasicMaterial({ color: "#9FC2F2" }));
  const rel = mat("qRel", () => new THREE.MeshBasicMaterial({ color: "#5FB0E8", transparent: true, opacity: 0.8 })) as THREE.MeshBasicMaterial;
  rel.opacity = 0.65 + 0.15 * Math.sin((2 * Math.PI * t) / per(60));
  return (<group>
    <mesh geometry={G("qPiso", () => new THREE.PlaneGeometry(8, 8))} material={m("#2B3442", 0.9)} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    <mesh geometry={G("qParede", () => new THREE.PlaneGeometry(8, 5))} material={m("#33425A", 0.95)} position={[0, 2.5, -0.9]} receiveShadow />
    <mesh geometry={G("qJan", () => new THREE.PlaneGeometry(0.9, 0.75))} material={lua} position={[-0.6, 1.55, -0.89]} />
    <mesh geometry={caixa(1.0, 0.06, 0.06, 0.2, 2)} material={m("#1E2633")} position={[-0.6, 1.55, -0.86]} />
    <mesh geometry={caixa(0.06, 0.85, 0.06, 0.2, 2)} material={m("#1E2633")} position={[-0.6, 1.55, -0.86]} />
    <mesh geometry={caixa(1.62, 0.3, 1.0, 0.1, 3)} material={m(CA.madeira, 0.6)} position={[0, 0.2, CAMA.z]} castShadow receiveShadow />
    <mesh geometry={caixa(0.08, 0.8, 1.02, 0.2, 3)} material={m(CA.madeira, 0.6)} position={[CAMA.x0 - 0.06, 0.45, CAMA.z]} castShadow />
    <mesh geometry={caixa(1.55, 0.14, 0.95, 0.25, 4)} material={m("#DDE6F2", 0.85)} position={[0, 0.42, CAMA.z]} castShadow receiveShadow />
    <mesh geometry={caixa(0.36, 0.11, 0.62, 0.45, 5)} material={m("#F2F5FA", 0.9)} position={[CAMA.x0 + 0.24, CAMA.h + 0.03, CAMA.z - 0.05]} castShadow receiveShadow />
    <mesh geometry={caixa(0.95, 0.07, 0.98, 0.35, 4)} material={m("#5E7BA6", 0.85)} position={[0.25, CAMA.h + 0.005, CAMA.z + 0.0]} castShadow receiveShadow />
    <mesh geometry={caixa(0.4, 0.5, 0.4, 0.1, 2)} material={m("#4A3A2E", 0.7)} position={[CAMA.x0 - 0.42, 0.25, CAMA.z - 0.2]} castShadow receiveShadow />
    <mesh geometry={cil(0.03, 0.05, 0.08, 16)} material={m("#C9C2B5", 0.5)} position={[CAMA.x0 - 0.5, 0.54, CAMA.z - 0.25]} />
    <mesh geometry={cil(0.008, 0.008, 0.22, 8)} material={m("#C9C2B5", 0.5)} position={[CAMA.x0 - 0.5, 0.67, CAMA.z - 0.25]} />
    <mesh geometry={cil(0.06, 0.1, 0.12, 20, true)} material={m("#E8DCC6", 0.9)} position={[CAMA.x0 - 0.5, 0.8, CAMA.z - 0.25]} />
    <mesh geometry={caixa(0.16, 0.08, 0.06, 0.25, 3)} material={m("#11161E", 0.4)} position={[CAMA.x0 - 0.33, 0.54, CAMA.z - 0.1]} />
    <mesh geometry={G("qRelT", () => new THREE.PlaneGeometry(0.12, 0.04))} material={rel} position={[CAMA.x0 - 0.33, 0.54, CAMA.z - 0.069]} />
    <mesh geometry={G("qTapete", () => new THREE.CircleGeometry(0.7, 40))} material={m("#3E4E6A", 0.95)} rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.003, 0.85]} receiveShadow />
  </group>);
};
/** o Z de vidro (sono) */
export const ZVidro: React.FC<{ p: Vec3; s: number; a: number; giro?: number; k: string }> = ({ p, s, a, giro = 0, k }) => {
  if (s <= 0.002 || a <= 0.003) return null;
  const g = G("zG", () => { const sh = new THREE.Shape([[-0.5, 0.5], [0.5, 0.5], [0.5, 0.32], [-0.18, -0.32], [0.5, -0.32], [0.5, -0.5], [-0.5, -0.5], [-0.5, -0.32], [0.18, 0.32], [-0.5, 0.32]].map(([x, y]) => new THREE.Vector2(x, y))); const e = new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3 }); e.translate(0, 0, -0.09); e.computeVertexNormals(); return e; });
  const m = acende(matE(`z${k}`, CA.ceuL, { transparent: true, depthWrite: false, roughness: 0.05, clearcoat: 1, transmission: 0.2 }), 0.6, CA.ceu, CA.ceuL, Math.min(1, a) * 0.85);
  return <mesh geometry={g} material={m} position={p} rotation={[0, 0.3, giro]} scale={s} renderOrder={12} />;
};

// =====================================================================================================================
// SALA DE MAQUETE (S11): piso, parede, escrivaninha, notebook com tela fria acesa, cadeira, luminária. Tampo em y = MESA_S.h.
// =====================================================================================================================
export const MESA_S = { h: 0.74, x: 0.55, z: 0 } as const;
export const Sala: React.FC<{ t: number }> = ({ t }) => {
  const m = (c: string, r = 0.8) => mat(`s${c}${r}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r }));
  const tela = mat("sTela", () => new THREE.MeshBasicMaterial({ color: CA.tela })) as THREE.MeshBasicMaterial;
  tela.color.set(mixCor("#A9D6F7", "#CFEAFF", 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / per(150))));
  return (<group>
    <mesh geometry={G("sPiso", () => new THREE.PlaneGeometry(8, 8))} material={m("#2C3540", 0.9)} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    <mesh geometry={G("sParede", () => new THREE.PlaneGeometry(8, 5))} material={m("#2F4050", 0.95)} position={[0, 2.5, -0.8]} receiveShadow />
    <mesh geometry={caixa(1.1, 0.05, 0.62, 0.2, 2)} material={m(CA.madeira, 0.55)} position={[MESA_S.x, MESA_S.h - 0.025, MESA_S.z]} castShadow receiveShadow />
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} geometry={caixa(0.045, MESA_S.h - 0.05, 0.045, 0.2, 2)} material={m("#3A2C22", 0.6)} position={[MESA_S.x + sx * 0.5, (MESA_S.h - 0.05) / 2, MESA_S.z + sz * 0.26]} castShadow />))}
    <mesh geometry={caixa(0.36, 0.018, 0.25, 0.2, 2)} material={m("#9AA6B4", 0.35)} position={[MESA_S.x - 0.15, MESA_S.h + 0.009, MESA_S.z]} castShadow />
    <group position={[MESA_S.x - 0.02, MESA_S.h + 0.018, MESA_S.z]} rotation={[0, 0, 0.32]}>
      <mesh geometry={caixa(0.016, 0.24, 0.25, 0.2, 2)} material={m("#8C98A6", 0.35)} position={[0, 0.12, 0]} castShadow />
      <mesh geometry={G("sTelaG", () => new THREE.PlaneGeometry(0.21, 0.2))} material={tela} position={[-0.0085, 0.12, 0]} rotation={[0, -Math.PI / 2, 0]} />
    </group>
    <pointLight position={[MESA_S.x - 0.3, MESA_S.h + 0.15, MESA_S.z]} intensity={0.9} color="#9FD2FF" distance={1.6} decay={1} />
    <mesh geometry={cil(0.02, 0.06, 0.03, 16)} material={m("#C9D0DA", 0.4)} position={[MESA_S.x + 0.38, MESA_S.h + 0.015, MESA_S.z - 0.18]} />
    <mesh geometry={cil(0.008, 0.008, 0.35, 8)} material={m("#C9D0DA", 0.4)} position={[MESA_S.x + 0.38, MESA_S.h + 0.19, MESA_S.z - 0.18]} />
    <mesh geometry={bola(16)} material={mat("sLamp", () => new THREE.MeshBasicMaterial({ color: "#DDEFFF" }))} position={[MESA_S.x + 0.32, MESA_S.h + 0.36, MESA_S.z - 0.18]} scale={[0.05, 0.03, 0.05]} />
  </group>);
};
export const CadeiraS: React.FC<{ p: Vec3; assento: number }> = ({ p, assento }) => {
  const m = mat("cadS", () => new THREE.MeshStandardMaterial({ color: "#46586A", roughness: 0.7 }));
  return (<group position={p}>
    <mesh geometry={caixa(0.4, 0.05, 0.4, 0.2, 2)} material={m} position={[0, assento - 0.025, 0]} castShadow receiveShadow />
    <mesh geometry={caixa(0.05, 0.45, 0.4, 0.2, 2)} material={m} position={[-0.19, assento + 0.22, 0]} castShadow />
    <mesh geometry={cil(0.02, 0.02, assento - 0.05, 8)} material={m} position={[0, (assento - 0.05) / 2, 0]} />
    <mesh geometry={cil(0.16, 0.16, 0.02, 20)} material={m} position={[0, 0.01, 0]} />
  </group>);
};

/** régua de vidro coral (vertical, de y0 a y1) com marquinhas; `dif` destaca o trecho a mais */
export const Regua: React.FC<{ x: number; y0: number; y1: number; yBase: number; s: number; k: string }> = ({ x, y0, y1, yBase, s, k }) => {
  if (s <= 0.003) return null;
  const mR = matVidroA(CA.coralL, 0.45, `reg${k}`, 0.25), mC = acende(matE(`regC${k}`, CA.coral, { roughness: 0.2 }), 1.1, CA.coral, CA.coral);
  const h = y0 - y1, n = 10;
  return (<group scale={[s, s, s]} position={[x * (1 - s), 0, 0]}>
    <mesh geometry={caixa(0.008, 1, 0.004, 0.3, 2)} material={mR} position={[x, (y0 + y1) / 2, 0.012]} scale={[1, h, 1]} />
    {Array.from({ length: n + 1 }, (_, i) => <mesh key={i} geometry={caixa(1, 1, 1, 0.3, 2)} material={mR} position={[x + 0.004, mix(y0, y1, i / n), 0.013]} scale={[i % 5 ? 0.006 : 0.011, 0.0012, 0.003]} />)}
    {yBase > y1 + 0.0005 ? <mesh geometry={caixa(1, 1, 1, 0.3, 2)} material={mC} position={[x, (yBase + y1) / 2, 0.0135]} scale={[0.01, Math.max(0.001, yBase - y1), 0.005]} /> : null}
  </group>);
};
