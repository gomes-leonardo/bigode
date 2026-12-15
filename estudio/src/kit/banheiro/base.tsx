// Kit "banheiro" (Short "Você dá descarga com a tampa aberta?"): maquete 3D em METROS (1:1), nada realista nem nojento.
// Cores reservadas (CB), materiais, a PRIVADA de porcelana lisa (bacia em torno, assento e tampa com dobradiça, botão de
// descarga, água azul-clara com redemoinho que afunda no ralo), as GOTINHAS verde-água instanciadas com semente fixa
// (jato com rastros, nuvem boiando, jatos pela fresta, gotas grandes caindo em arco) com cor por instância, a ESCOVA de
// dentes de vidro e a espuma. Tudo é função fechada do quadro (nada de estado entre quadros).
import React from "react";
import * as THREE from "three";
import { G, bola, c01, hash, mat, mix, mixCor, pinta } from "../banho/base";
import { Halo3D, caixa, cil, matE, acende } from "../sono/base";
import type { Vec3 } from "../Planeta3D";

export { G, bola, c01, hash, mat, mix, mixCor, pinta, Halo3D, caixa, cil, matE, acende };
export const PI = Math.PI;

// ---------- cores reservadas (nunca trocam de dono) ----------
export const CB = {
  noite: "#0E1630", noiteE: "#0B1024", noiteL: "#1C2A55",
  /** as gotinhas / a nuvem (sempre) */ gota: "#5FE3C0", gotaE: "#1E6E62", gotaL: "#CFFFF1",
  /** só a folha de laser */ laser: "#3DFF8F",
  /** contaminação e alerta */ coral: "#E0533F", coralL: "#F4A08F",
  /** textos de apoio e palavra falada */ mant: "#FFD45C",
  /** proteção e dica (tampa fechando, armarinho, janela, setas de ar, LEMBRA:) */ menta: "#A8F0C6", mentaF: "#3FAF7E",
  /** água limpa */ agua: "#8FD3F4", aguaF: "#4E9FD0", aguaE: "#2D6E9E",
  /** bactéria */ bact: "#B07A3A",
  louca: "#E6EAF0", loucaS: "#C9D1DC", azulejo: "#D2DBE6", rejunte: "#A9B6C6", piso: "#8E9AAD", metal: "#B9C2CE", vidro: "#CFE6FF",
} as const;

// ---------- materiais ----------
/** porcelana lisa (exposição controlada: cinza-azulado claro, nunca branco estourado) */
export const loucaM = (k = "") => mat(`bLouca${k}`, () => new THREE.MeshPhysicalMaterial({ color: CB.louca, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide })) as THREE.MeshPhysicalMaterial;
export const lisaB = (cor: string, k = "", r = 0.4, cc = 0.5) => mat(`bLisa${cor}${k}${r}`, () => new THREE.MeshPhysicalMaterial({ color: cor, roughness: r, clearcoat: cc, clearcoatRoughness: 0.25 })) as THREE.MeshPhysicalMaterial;
/** vidro barato (transparente, sem transmissão) */
export const vidroB = (cor: string, op: number, k: string, emis = 0.08) => mat(`bVid${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color(cor), emissiveIntensity: emis })) as THREE.MeshPhysicalMaterial;
/** vidro transmissivo (poucos por quadro) */
export const vidroTB = (cor: string, k: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => mat(`bTr${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transmission: 0.85, thickness: 0.02, ior: 1.45, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, ...o })) as THREE.MeshPhysicalMaterial;
/** luz (emissivo forte, ajustável por quadro): setas, contornos, pingos */
export const luzB = (k: string, cor: string, i: number, op = 1) => acende(matE(`bL${k}`, cor, { transparent: op < 1, depthWrite: op >= 1, roughness: 0.3, clearcoat: 1 }), i, cor, cor, op);
/** aditivo (folha de laser, feixe de luz): sem escrever profundidade */
export const aditivo = (k: string, tex: THREE.Texture, cor: string, op: number) => { const m = mat(`bAd${k}`, () => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })) as THREE.MeshBasicMaterial; m.color.set(cor); m.opacity = op; return m; };
/** gradiente de lâmina: núcleo fino no meio, borda suave (feather) nas pontas */
export const texLamina = () => pinta("bLamina", 256, 256, (g) => { const im = g.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const u = x / 255, v = y / 255, bx = Math.min(1, Math.min(u, 1 - u) / 0.18), by = Math.min(1, Math.min(v, 1 - v) / 0.22), a = bx * bx * (3 - 2 * bx) * by * by * (3 - 2 * by), i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * a); } g.putImageData(im, 0, 0); });
/** gradiente de feixe (mais forte perto da origem, borda lateral suave) */
export const texFeixe = () => pinta("bFeixe", 256, 256, (g) => { const im = g.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const u = x / 255, v = y / 255, bx = Math.exp(-(((u - 0.5) / 0.3) ** 4)), by = (1 - v) ** 0.8 * Math.min(1, v / 0.08), i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * bx * by); } g.putImageData(im, 0, 0); });

/** orienta o eixo Y de um objeto ao longo de d */
const _Y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
export const quatDe = (d: Vec3) => { _d.set(...d); const L = _d.length() || 1; return new THREE.Quaternion().setFromUnitVectors(_Y, _d.multiplyScalar(1 / L)); };

// =====================================================================================================================
// INSTÂNCIAS COM COR (gotinhas): cada instância recebe posição, escala, estiramento ao longo de v e brilho (0–1,6)
// =====================================================================================================================
export type GotaOut = { p: Vec3; s: number; v: Vec3; est: number; b: number };
const _o = new THREE.Object3D(), _c = new THREE.Color(), _cE = new THREE.Color(), _cB = new THREE.Color(), _cL = new THREE.Color(), _v = new THREE.Vector3();
export const Gotas: React.FC<{ n: number; calc: (i: number, o: GotaOut) => void; seg?: number; cor?: string; ordem?: number; k: string }> = ({ n, calc, seg = 10, cor = CB.gota, ordem = 4, k }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const m = mat(`bGotaM${k}`, () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false })) as THREE.MeshBasicMaterial;
  const g = bola(seg);
  React.useLayoutEffect(() => {
    const im = ref.current; if (!im) return;
    _cE.set(CB.gotaE); _cB.set(cor); _cL.set(CB.gotaL);
    const o: GotaOut = { p: [0, 0, 0], s: 0, v: [0, 1, 0], est: 1, b: 1 };
    for (let i = 0; i < n; i++) {
      o.p = [0, 0, 0]; o.s = 0; o.v = [0, 1, 0]; o.est = 1; o.b = 1; calc(i, o);
      _o.position.set(...o.p); _o.quaternion.identity();
      if (o.est > 1.02) { _v.set(...o.v); const L = _v.length(); if (L > 1e-6) _o.quaternion.setFromUnitVectors(_Y, _v.multiplyScalar(1 / L)); _o.scale.set(o.s, o.s * o.est, o.s); }
      else _o.scale.set(o.s, o.s, o.s);
      _o.updateMatrix(); im.setMatrixAt(i, _o.matrix);
      const b = o.b; if (b <= 1) _c.copy(_cE).lerp(_cB, c01(b)); else _c.copy(_cB).lerp(_cL, c01((b - 1) / 0.6));
      im.setColorAt(i, _c);
    }
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[g, m, n]} frustumCulled={false} renderOrder={ordem} />;
};
/** envelope de vida (nasce crescendo, morre encolhendo: nada some de um quadro para o outro) */
export const vida = (u: number, a = 0.08, b = 0.2) => { const x = c01(u / a), y = c01((1 - u) / b); return x * x * (3 - 2 * x) * y * y * (3 - 2 * y); };
/** idade 0–1 de uma partícula com período P quadros (P divide 1650: o mesmo quadro do loop dá a mesma fase) */
export const idade = (fase: number, P: number, i: number, s = 1) => ((((fase + hash(i, s) * P) % P) + P) % P) / P;
export const PER_GOTA = [50, 55, 66, 75] as const;
export const cintila = (fase: number, i: number, a = 0.25) => 1 + a * Math.sin((2 * PI * fase) / 30 + 2 * PI * hash(i, 9));

export type JatoCfg = {
  /** boca do jato (m) */ src: Vec3; /** altura máxima (m) */ H: number; /** raio da boca e abertura no topo (m) */ r0: number; abre: number;
  /** deslocamento no topo (m) */ deriva?: Vec3; /** 0–1 quantas gotinhas estão vivas */ dens: number; fase: number;
  /** tamanho (m) */ sMin?: number; sMax?: number; /** comprimento do rastro (×) */ rastro?: number; /** sopro lateral (m) */ turb?: number;
  /** curva de subida (expoente; > 1 = sai rápido e desacelera) */ curva?: number; /** brilho base e função extra de brilho */ b?: number; luz?: (p: Vec3) => number; semente?: number;
  /** velocidade do tempo (1 = normal) */ vel?: number;
};
/** JATO para cima com rastros curtos (S01, S02, S04, S12) */
export const jatoGota = (i: number, c: JatoCfg, o: GotaOut) => {
  const s0 = c.semente ?? 0, P = PER_GOTA[(i + s0) % 4], u = idade(c.fase * (c.vel ?? 1), P, i, 1 + s0);
  const vis = c01((c.dens - hash(i, 2 + s0)) / 0.12);
  if (vis <= 0) { o.s = 0; return; }
  const ex = c.curva ?? 1.8, alt = 0.55 + 0.45 * hash(i, 3 + s0), h = c.H * alt * (1 - (1 - u) ** ex), vy = c.H * alt * ex * (1 - u) ** (ex - 1);
  const a = 2 * PI * hash(i, 4 + s0), rr = c.r0 * Math.sqrt(hash(i, 5 + s0)) + c.abre * u * (0.35 + 0.65 * hash(i, 6 + s0));
  const tb = (c.turb ?? 0.02) * u * Math.sin(2 * PI * u * 2 + 2 * PI * hash(i, 7 + s0)), d = c.deriva ?? [0, 0, 0];
  o.p = [c.src[0] + rr * Math.cos(a) + d[0] * u * u + tb, c.src[1] + h, c.src[2] + rr * Math.sin(a) * 0.9 + d[2] * u * u + tb * 0.6];
  o.v = [c.abre * Math.cos(a) * 0.5 + 2 * d[0] * u, vy, c.abre * Math.sin(a) * 0.5 + 2 * d[2] * u];
  o.est = 1 + (c.rastro ?? 2.5) * c01(vy / (c.H * ex)) ** 1.2;
  o.s = mix(c.sMin ?? 0.003, c.sMax ?? 0.007, hash(i, 8 + s0)) * vis * vida(u, 0.06, 0.22) * cintila(c.fase, i);
  o.b = (c.b ?? 1) * (0.75 + 0.35 * hash(i, 10 + s0)) * (c.luz ? c.luz(o.p) : 1);
};
export type NuvemCfg = { c: Vec3; tam: Vec3; fase: number; dens: number; sMin?: number; sMax?: number; deriva?: number; luz?: (p: Vec3) => number; b?: number; semente?: number; dx?: number };
/** NUVEM boiando devagar (S06, S11): cada gotinha flutua num ciclo próprio (períodos que dividem 1650), nunca congelada */
export const nuvemGota = (i: number, c: NuvemCfg, o: GotaOut) => {
  const s0 = c.semente ?? 0, vis = c01((c.dens - hash(i, 21 + s0)) / 0.1);
  if (vis <= 0) { o.s = 0; return; }
  const P1 = [330, 550, 825, 1650][i % 4], P2 = [275, 330, 550][i % 3], f = c.fase, dv = c.deriva ?? 0.05;
  const x = c.c[0] + c.tam[0] * (hash(i, 22 + s0) - 0.5) + dv * Math.sin((2 * PI * f) / P1 + 6.28 * hash(i, 23 + s0)) + (c.dx ?? 0) * hash(i, 29 + s0);
  const y = c.c[1] + c.tam[1] * (hash(i, 24 + s0) - 0.5) + dv * 0.7 * Math.sin((2 * PI * f) / P2 + 6.28 * hash(i, 25 + s0));
  const z = c.c[2] + c.tam[2] * (hash(i, 26 + s0) - 0.5) + dv * Math.cos((2 * PI * f) / P1 + 6.28 * hash(i, 27 + s0));
  o.p = [x, y, z];
  o.s = mix(c.sMin ?? 0.0025, c.sMax ?? 0.005, hash(i, 28 + s0)) * vis * cintila(f, i, 0.3);
  o.b = (c.b ?? 1) * (c.luz ? c.luz(o.p) : 1);
};

// =====================================================================================================================
// A PRIVADA (origem no chão, embaixo do centro da bacia; frente = +z). Bacia oval em torno, assento e tampa com dobradiça.
// =====================================================================================================================
export const PRIV = { aro: 0.425, agua: 0.3, dobradica: [0, 0.445, -0.235] as Vec3, botao: [0, 0.83, -0.33] as Vec3, sx: 0.86, sz: 1.18, tampaAbre: 1.62 } as const;
/** perfil (r, y) da bacia: pé, barriga, aro e a parede de dentro até o fundo */
const PERFIL: [number, number][] = [[0.0, 0.0], [0.125, 0.0], [0.13, 0.015], [0.118, 0.11], [0.12, 0.2], [0.15, 0.28], [0.185, 0.35], [0.203, 0.4], [0.205, 0.42], [0.196, PRIV.aro], [0.178, 0.42], [0.165, 0.395], [0.14, 0.35], [0.11, 0.315], [0.085, 0.28], [0.055, 0.22], [0.03, 0.19], [0.0, 0.185]];
const geoBacia = () => G("bBacia", () => new THREE.LatheGeometry(PERFIL.map(([r, y]) => new THREE.Vector2(r, y)), 96));
/** raio de dentro da bacia na altura y (m, antes do achatamento oval) */
export const raioDentro = (y: number) => { const ins = PERFIL.slice(10); for (let i = 0; i < ins.length - 1; i++) { const [r0, y0] = ins[i], [r1, y1] = ins[i + 1]; if (y <= y0 && y >= y1) return mix(r0, r1, (y0 - y) / (y0 - y1)); } return 0.05; };
/** textura da água: espiral azul-clara com faixas brancas (o redemoinho gira a malha) */
const texAgua = () => pinta("bAgua", 512, 512, (g) => {
  const r = g.createRadialGradient(256, 256, 10, 256, 256, 256); r.addColorStop(0, CB.aguaE); r.addColorStop(0.35, CB.aguaF); r.addColorStop(1, CB.agua); g.fillStyle = r; g.fillRect(0, 0, 512, 512);
  g.lineCap = "round"; for (let b = 0; b < 5; b++) { g.beginPath(); for (let k = 0; k <= 120; k++) { const u = k / 120, a = (2 * PI * b) / 5 + u * 5.2, rr = 18 + 230 * u; const x = 256 + rr * Math.cos(a), y = 256 + rr * Math.sin(a); if (k) g.lineTo(x, y); else g.moveTo(x, y); } g.strokeStyle = `rgba(235,250,255,${0.55})`; g.lineWidth = 7; g.stroke(); }
});
/** o funil do redemoinho (raio 1, profundidade 1 no centro) */
const geoFunil = () => G("bFunil", () => { const pts: THREE.Vector2[] = []; for (let k = 0; k <= 30; k++) { const r = k / 30; pts.push(new THREE.Vector2(Math.max(0.001, r), -((1 - r) ** 2.6))); } const g = new THREE.LatheGeometry(pts, 72); const uv = g.attributes.uv as THREE.BufferAttribute, p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); uv.setXY(i, 0.5 + x * 0.5, 0.5 + z * 0.5); } return g; });
export type PrivadaP = {
  p?: Vec3; rotY?: number;
  /** 0 fechada … 1 aberta (encostada na caixa) */ tampa?: number; assento?: number; semTampa?: boolean; semCaixa?: boolean;
  /** água: giro (rad), funil 0–1 (o redemoinho afunda), brilho do contorno menta na tampa 0–1, botão apertado 0–1 */
  giro?: number; funil?: number; menta?: number; botao?: number; botaoLuz?: number;
  /** pingos coral no assento (u, v na borda; brilho 0–1) */ pingos?: { a: number; k: number }[];
};
export const Privada: React.FC<PrivadaP> = ({ p = [0, 0, 0], rotY = 0, tampa = 1, assento = 1, semTampa = false, semCaixa = false, giro = 0, funil = 0, menta = 0, botao = 0, botaoLuz = 0, pingos = [] }) => {
  const L = loucaM(), yA = PRIV.agua - 0.03 * funil, rA = raioDentro(yA) * 0.98;
  const mAgua = mat("bAguaM", () => new THREE.MeshPhysicalMaterial({ map: texAgua(), roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.94, emissive: new THREE.Color(CB.aguaF), emissiveIntensity: 0.12 })) as THREE.MeshPhysicalMaterial;
  const angT = -PRIV.tampaAbre * c01(tampa), angA = -PRIV.tampaAbre * c01(assento) * 0.985;
  const D = PRIV.dobradica;
  return (<group position={p} rotation={[0, rotY, 0]}>
    <group scale={[PRIV.sx, 1, PRIV.sz]}>
      <mesh geometry={geoBacia()} material={L} castShadow receiveShadow />
      {/* a água: disco que afunda num funil e gira */}
      <mesh geometry={geoFunil()} position={[0, yA, 0]} rotation={[0, giro, 0]} scale={[rA, 0.004 + 0.07 * funil, rA]} material={mAgua} />
    </group>
    {/* o cano de trás que liga na caixa */}
    {!semCaixa ? <>
      <mesh geometry={caixa(0.2, 0.2, 0.14, 0.3)} position={[0, 0.33, -0.21]} material={L} castShadow />
      <mesh geometry={caixa(0.44, 0.38, 0.18, 0.12)} position={[0, 0.63, -0.33]} material={L} castShadow receiveShadow />
      <mesh geometry={caixa(0.46, 0.035, 0.2, 0.3)} position={[0, 0.83, -0.33]} material={L} castShadow />
      {/* botão de descarga (duplo, liso), afunda quando apertado e acende menta-claro */}
      <mesh geometry={cil(0.045, 0.045, 0.02, 32)} position={[PRIV.botao[0], PRIV.botao[1] + 0.012 - 0.008 * botao, PRIV.botao[2]]} material={acende(matE("bBotao", CB.metal, { roughness: 0.2, clearcoat: 1, metalness: 0.3 }), 0.4 * botaoLuz, CB.agua)} />
      <mesh geometry={G("bBotaoAnel", () => new THREE.TorusGeometry(0.047, 0.006, 8, 40))} rotation={[PI / 2, 0, 0]} position={[PRIV.botao[0], PRIV.botao[1] + 0.012, PRIV.botao[2]]} material={lisaB(CB.loucaS, "anelB", 0.2, 1)} />
    </> : null}
    {/* assento (anel liso) com dobradiça atrás */}
    {!semTampa ? <>
      <group position={D} rotation={[angA, 0, 0]}>
        <mesh geometry={G("bAssento", () => new THREE.TorusGeometry(1, 0.16, 16, 72))} rotation={[PI / 2, 0, 0]} position={[0, 0.006, 0.235]} scale={[0.178, 0.205, 0.14 / 0.16 * 0.14]} material={L} castShadow />
        {pingos.map((q, i) => q.k > 0.003 ? <Pingo key={i} p={[0.178 * Math.cos(q.a), 0.03, 0.235 + 0.205 * Math.sin(q.a)]} k={q.k} r={0.018} k2={`as${i}`} /> : null)}
      </group>
      <group position={D} rotation={[angT, 0, 0]}>
        <mesh geometry={cil(1, 1, 1, 72)} position={[0, 0.028, 0.245]} scale={[0.2, 0.022, 0.255]} material={L} castShadow receiveShadow />
        {menta > 0.003 ? <mesh geometry={G("bTampaAnel", () => new THREE.TorusGeometry(1, 0.035, 10, 96))} rotation={[PI / 2, 0, 0]} position={[0, 0.03, 0.245]} scale={[0.203, 0.258, 0.4]} material={luzB("tampaM", CB.menta, 0.9 * menta, Math.min(1, menta * 1.4))} /> : null}
      </group>
    </> : null}
  </group>);
};
/** pingo coral que acende onde a gota tocou (disco + halo; rampa de 8 quadros no `k`) */
export const Pingo: React.FC<{ p: Vec3; k: number; r?: number; k2: string; normal?: Vec3 }> = ({ p, k, r = 0.02, k2, normal = [0, 1, 0] }) => (k <= 0.003 ? null : <group position={p} quaternion={quatDe(normal)}>
  <mesh geometry={G("bPingo", () => new THREE.CircleGeometry(1, 32))} rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 0]} scale={r * (0.4 + 0.6 * k)} material={luzB(`pg${k2}`, CB.coral, 0.6 + 0.6 * k, Math.min(1, k * 1.2))} />
  <Halo3D p={[0, 0.01, 0]} r={r * 2.6 * k} cor={CB.coral} a={0.55 * k} k={`hPg${k2}`} />
</group>);

// =====================================================================================================================
// A ESCOVA DE DENTES (vidro azul, cabeça com cerdas brancas) e a espuma em bolinhas. Unidade livre (escala por `s`).
// =====================================================================================================================
export const Escova: React.FC<{ p: Vec3; dir: Vec3; L?: number; s?: number; cor?: string; contorno?: number; k: string; cerdas?: string }> = ({ p, dir, L = 1, s = 1, cor = "#6FA8FF", contorno = 0, k, cerdas = "#F4F7FB" }) => {
  if (s <= 0.002) return null;
  return (<group position={p} quaternion={quatDe(dir)} scale={s}>
    <mesh geometry={G("bEscCabo", () => new THREE.CapsuleGeometry(0.045, 0.82, 8, 20))} position={[0, 0.5 * L, 0]} scale={[1, L, 0.75]} material={vidroB(cor, 0.78, `cabo${cor}`, 0.22)} />
    <mesh geometry={caixa(0.11, 0.2, 0.05, 0.4)} position={[0, 0.02, 0]} material={vidroB(cor, 0.85, `cab${cor}`, 0.2)} />
    <mesh geometry={caixa(0.1, 0.18, 0.06, 0.3)} position={[0, 0.02, 0.05]} material={lisaB(cerdas, `cerd${cerdas}`, 0.7, 0)} />
    {contorno > 0.003 ? <>
      <mesh geometry={G("bEscCaboC", () => new THREE.CapsuleGeometry(0.062, 0.86, 8, 20))} position={[0, 0.5 * L, 0]} scale={[1, L, 0.8]} material={luzB(`ct${k}`, CB.coral, 0.9 * contorno, 0.55 * contorno)} />
      <Halo3D p={[0, 0.05, 0.06]} r={0.22 * contorno} cor={CB.coral} a={0.6 * contorno} k={`hEsc${k}`} />
    </> : null}
  </group>);
};
/** espuma: bolinhas brancas lisas em volta de um ponto (raio R), crescem com `k` e respiram com a fase */
export const Espuma: React.FC<{ c: Vec3; R: number; k: number; fase: number; n?: number; achata?: number }> = ({ c, R, k, fase, n = 26, achata = 0.6 }) => (k <= 0.003 ? null : <group>
  {Array.from({ length: n }, (_, i) => { const a = 2 * PI * hash(i, 61), rr = R * Math.sqrt(hash(i, 62)), s = R * (0.16 + 0.22 * hash(i, 63)) * k * (1 + 0.08 * Math.sin((2 * PI * fase) / 15 + 6.28 * hash(i, 64)));
    return <mesh key={i} geometry={bola(14)} position={[c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a) * achata, c[2] + R * 0.3 * hash(i, 65)]} scale={s} material={lisaB("#F6F8FB", "espuma", 0.35, 0.8)} />; })}
</group>);
