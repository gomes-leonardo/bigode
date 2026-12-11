// Aderços 3D do kit "sono": TRONCO de vidro com ESTÔMAGO rosa e ESÔFAGO (ácido limão com superfície que balança, sempre
// nivelado pela gravidade do mundo), RATO de vidro, CÉREBRO lilás com CANAIS de limpeza (líquido azul-céu correndo por UV
// animado) e ~40 pontos de LIXO instanciados, OMBRO de vidro (osso pérola, cavidade marfim, cartilagem coral), CORTE do
// tronco deitado sobre o colchão, BRAÇO de vidro com faíscas manteiga, RELÓGIO DE CICLO (anel, onda, sino), FITA DA NOITE,
// GANGORRA, PERNAS dobradas com a linha do quadril, setas, X, visto, interrogação e o 6 de vidro. Metros; função do quadro.
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../Planeta3D";
import { Inst } from "../banho/base";
import { Cerebro } from "../xixi/props";
import { GeoViva, ajustaBrilho, matBrilho } from "../xixi/base";
import { CS, G, Halo3D, PER, acende, bola, c01, caixa, capsula, cil, hash, mat, matE, matVidroS, mix, mixCor, onda, std } from "./base";

const PI = Math.PI;
const V = (v: Vec3) => new THREE.Vector3(...v);
const curva = (pts: Vec3[], fechada = false, tensao = 0.5) => new THREE.CatmullRomCurve3(pts.map(V), fechada, "catmullrom", tensao);
/** tubo desenhado só até a fração `ate` (0–1) */
export const TuboAte: React.FC<{ g: THREE.TubeGeometry; ate: number; m: THREE.Material; ordem?: number; seg: number }> = ({ g, ate, m, ordem = 0, seg }) => {
  const n = g.index!.count, s = Math.floor(seg * c01(ate));
  return s <= 0 ? null : <mesh geometry={g} material={m} renderOrder={ordem} ref={(mm) => { if (mm) mm.geometry.setDrawRange(0, Math.floor((n * s) / seg)); }} />;
};
const matLima = () => mat("limaAcido", () => new THREE.MeshPhysicalMaterial({ color: CS.lima, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color(CS.limaF), emissiveIntensity: 0.38, sheen: 0.5, sheenColor: new THREE.Color(CS.limaL), side: THREE.DoubleSide }));

// =====================================================================================================================
// TRONCO DE VIDRO deitado (corpo ao longo de x, cabeça em −x) com ESTÔMAGO e ESÔFAGO. `giro` gira em volta do eixo do
// corpo (0 = deitado do lado DIREITO: o estômago fica em cima da boca do tubo; π = lado ESQUERDO: o estômago fica embaixo).
// O ácido é montado a cada quadro no referencial do mundo (o nível fica sempre horizontal).
// =====================================================================================================================
const EST = { c: [0.07, 0.1, 0] as Vec3, a: [0.14, 0.088, 0.075] as Vec3 };
export const BOCA: Vec3 = [-0.045, 0.05, 0];
const CURVA_ESOF = curva([BOCA, [-0.12, 0.018, 0], [-0.24, 0.004, 0], [-0.36, 0.0, 0], [-0.47, 0.012, 0]]);
export const GARGANTA: Vec3 = [-0.5, 0.02, 0];
const geoEsof = (r: number, k: string) => G(`esof${k}`, () => new THREE.TubeGeometry(CURVA_ESOF, 80, r, 12, false));
export type TroncoP = { p: Vec3; s?: number; giro: number; incl?: number; t: number; nivel: number; balanco?: number; esof?: number; bordaCoral?: number; menta?: number; seca?: number; gota?: number; chave: string; brilho?: number };
export const Tronco: React.FC<TroncoP> = ({ p, s = 1, giro, incl = 0.16, t, nivel, balanco = 0, esof = 0, bordaCoral = 0, menta = 0, seca = 0, gota = -1, chave, brilho = 0 }) => {
  const R = new THREE.Matrix4().makeRotationZ(incl).multiply(new THREE.Matrix4().makeRotationX(giro));
  const mCasca = acende(mat(`troncoCasca${chave}`, () => new THREE.MeshPhysicalMaterial({ color: CS.ceu, transparent: true, opacity: 0.22, roughness: 0.05, clearcoat: 1, metalness: 0, depthWrite: false, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CS.ceu), emissiveIntensity: 0.12 })) as THREE.MeshPhysicalMaterial, 0.12 + 0.5 * menta + 0.4 * brilho, mixCor(CS.ceu, CS.menta, menta));
  const mEst = mat("estomagoCasca", () => new THREE.MeshPhysicalMaterial({ color: CS.rosa, transparent: true, opacity: 0.4, roughness: 0.08, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color(CS.rosaF), emissiveIntensity: 0.15 }));
  const mBorda = mat(`esofBorda${chave}`, () => new THREE.MeshBasicMaterial({ color: CS.coral, transparent: true, opacity: 0.5, depthWrite: false })) as THREE.MeshBasicMaterial; mBorda.opacity = 0.55 * bordaCoral;
  // o ácido no estômago (referencial do mundo): elipsoide girado, cortado pelo plano do nível (com balanço e ondas)
  const nq = Math.round(nivel * 400) / 400, kq = `${chave}_${nq}_${giro.toFixed(3)}_${incl.toFixed(3)}_${balanco.toFixed(3)}_${Math.round(t * 60)}`;
  const monta = () => {
    const g = new THREE.SphereGeometry(1, 40, 28), pa = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(), ws: THREE.Vector3[] = [];
    let y0 = 9, y1 = -9;
    for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const w = new THREE.Vector3(EST.c[0] + 0.93 * EST.a[0] * v.x, EST.c[1] + 0.93 * EST.a[1] * v.y, EST.c[2] + 0.93 * EST.a[2] * v.z).applyMatrix4(R); ws.push(w); y0 = Math.min(y0, w.y); y1 = Math.max(y1, w.y); }
    const cw = new THREE.Vector3(...EST.c).applyMatrix4(R), L = mix(y0, y1, nq);
    ws.forEach((w, i) => { const sup = L + balanco * 0.32 * (w.x - cw.x) + 0.004 * Math.sin(40 * w.x + (2 * PI * t) / PER.p48) + 0.003 * Math.sin(33 * w.z - (2 * PI * t) / PER.p96); pa.setXYZ(i, w.x, Math.min(w.y, sup), w.z); });
    g.computeVertexNormals(); return g;
  };
  const gp = gota >= 0 && gota <= 1 ? (() => { const a = new THREE.Vector3(-0.47, 0.012, 0), b = new THREE.Vector3(...GARGANTA).add(new THREE.Vector3(-0.08, 0.05, 0)); const q = a.lerp(b, gota); q.y += 0.07 * Math.sin(PI * gota); return q.applyMatrix4(R); })() : null;
  return (<group position={p} scale={s}>
    <group rotation={[0, 0, incl]}><group rotation={[giro, 0, 0]}>
      {/* corpo de vidro: tronco, pescoço e cabeça */}
      <mesh geometry={capsula(0.175, 0.44)} material={mCasca} position={[0.06, 0, 0]} rotation={[0, 0, PI / 2]} scale={[1, 1, 0.8]} />
      <mesh geometry={cil(0.065, 0.075, 0.18, 32, true)} material={mCasca} position={[-0.41, 0.01, 0]} rotation={[0, 0, PI / 2]} />
      <mesh geometry={bola(40)} material={mCasca} position={[-0.6, 0.03, 0]} scale={[0.13, 0.14, 0.12]} />
      {/* estômago (saco rosa) e esôfago (tubo fino) */}
      <mesh geometry={bola(40)} material={mEst} position={EST.c} scale={EST.a} />
      <mesh geometry={geoEsof(0.02, "c")} material={mEst} />
      <TuboAte g={geoEsof(0.012, "a")} ate={esof} m={matLima()} seg={80} />
      {bordaCoral > 0.003 ? <TuboAte g={geoEsof(0.021, "b")} ate={esof} m={mBorda} seg={80} ordem={2} /> : null}
      {/* a boca do esôfago: anel que fica seco e brilha em menta */}
      <mesh geometry={G("bocaAnel", () => new THREE.TorusGeometry(0.024, 0.006, 10, 32))} material={acende(matE(`boca${chave}`, CS.rosaF), 1.4 * seca, CS.menta, mixCor(CS.rosaF, CS.menta, seca))} position={BOCA} rotation={[0, PI / 2 - 0.5, 0]} />
      <Halo3D p={BOCA} r={0.09} cor={CS.menta} a={0.7 * seca} k={`boca${chave}`} />
    </group></group>
    {nq > 0.004 ? <GeoViva chave={kq} monta={monta} material={matLima()} /> : null}
    {gp ? <mesh geometry={bola(16)} material={matLima()} position={[gp.x, gp.y, gp.z]} scale={0.016} /> : null}
  </group>);
};

// =====================================================================================================================
// RATO DE VIDRO (liso, sem pelo): corpo ao longo de x (focinho em −x), deitado de LADO (`lado`) ou de BRUÇOS; o CÉREBRO lilás
// mora na cabeça (centro CAB_RATO no referencial do rato)
// =====================================================================================================================
export const CAB_RATO: Vec3 = [-0.2, 0.035, 0];
const CAUDA = curva([[0.15, -0.02, 0], [0.26, -0.05, 0.04], [0.36, -0.03, 0.1], [0.46, -0.06, 0.12], [0.55, -0.05, 0.06]]);
export const Rato: React.FC<{ p: Vec3; s?: number; rotY?: number; lado?: boolean; k: string; children?: React.ReactNode; op?: number }> = ({ p, s = 1, rotY = 0, lado = true, k, children, op = 0.28 }) => {
  const m = mat(`ratoM${k}`, () => new THREE.MeshPhysicalMaterial({ color: CS.ceu, transparent: true, opacity: op, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide, sheen: 0.8, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CS.ceu), emissiveIntensity: 0.14 }));
  return (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <group rotation={[lado ? PI / 2 : 0, 0, 0]} position={[0, lado ? 0.1 : 0.1, 0]}>
      <mesh geometry={bola(40)} material={m} scale={[0.17, 0.1, 0.105]} />
      <mesh geometry={bola(36)} material={m} position={CAB_RATO} scale={[0.1, 0.075, 0.075]} />
      <mesh geometry={bola(20)} material={m} position={[-0.3, 0.015, 0]} scale={[0.04, 0.03, 0.03]} />
      <mesh geometry={bola(12)} material={std(CS.rosaF, 0.4)} position={[-0.338, 0.018, 0]} scale={0.009} />
      {[-1, 1].map((l) => <mesh key={l} geometry={bola(24)} material={m} position={[-0.17, 0.09, l * 0.045]} scale={[0.04, 0.045, 0.014]} rotation={[l * 0.4, 0, 0.2]} />)}
      {[-1, 1].map((l) => <mesh key={`o${l}`} geometry={bola(12)} material={std(CS.noite, 0.2)} position={[-0.255, 0.05, l * 0.045]} scale={0.009} />)}
      <mesh geometry={G("caudaRato", () => new THREE.TubeGeometry(CAUDA, 40, 0.011, 8, false))} material={m} />
      {[[-0.08, 1], [-0.08, -1], [0.1, 1], [0.1, -1]].map(([x, l], i) => <mesh key={i} geometry={bola(12)} material={m} position={[x, -0.095, l * 0.055]} scale={[0.03, 0.018, 0.022]} />)}
      {children}
    </group>
  </group>);
};
/** bandeja de vidro (onde o rato dorme) */
export const Bandeja: React.FC<{ p: Vec3; s?: number }> = ({ p, s = 1 }) => (<group position={p} scale={s}>
  <mesh geometry={caixa(0.9, 0.03, 0.6, 0.4)} material={matVidroS(CS.ceuL, 0.25, "bandeja")} receiveShadow />
  <mesh geometry={G("bordaBandeja", () => new THREE.TorusGeometry(1, 0.012, 8, 64))} material={matVidroS(CS.ceuL, 0.35, "bandejaB")} rotation={[PI / 2, 0, 0]} scale={[0.44, 0.29, 1]} position={[0, 0.02, 0]} />
</group>);

// =====================================================================================================================
// CÉREBRO QUE LIMPA: o cérebro lilás de vidro (kit xixi) + 7 CANAIS finos na superfície (líquido azul-céu correndo por UV)
// + ~40 pontos de LIXO cinza-marrom instanciados. `limpa` 0–1: os pontos descem pelos canais e saem pela base.
// =====================================================================================================================
const CANAIS = Array.from({ length: 7 }, (_, c) => { const ph = (c / 7) * 2 * PI + 0.35, pts: Vec3[] = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10, th = mix(0.12 * PI, 0.9 * PI, u), ph2 = ph + 0.25 * Math.sin(u * 3 + c); pts.push([0.86 * Math.sin(th) * Math.sin(ph2), 0.74 * Math.cos(th), 1.1 * Math.sin(th) * Math.cos(ph2)]); }
  pts.push([0.25 * Math.sin(ph), -0.92, 0.32 * Math.cos(ph)], [0.08 * Math.sin(ph), -1.25, 0.1 * Math.cos(ph)]);
  return curva(pts); });
const VSF = `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vV = -mv.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }`;
const FSF = `uniform float uT; uniform float uA; uniform vec3 uC1; uniform vec3 uC2; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){ float x = fract(vUv.x * 9.0 - uT); float s = smoothstep(0.0, 0.25, x) * (1.0 - smoothstep(0.35, 0.7, x)); float fr = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.5);
  vec3 c = mix(uC1, uC2, s); gl_FragColor = vec4(c * (0.75 + 0.6 * s), uA * (0.5 + 0.35 * s + 0.25 * fr));
  #include <colorspace_fragment>
}`;
const matFluxo = (k: string) => mat(`fluxo${k}`, () => new THREE.ShaderMaterial({ vertexShader: VSF, fragmentShader: FSF, transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uA: { value: 1 }, uC1: { value: new THREE.Color(CS.ceuF) }, uC2: { value: new THREE.Color(CS.ceuL) } } })) as THREE.ShaderMaterial;
export type CerebroLimpoP = { p: Vec3; s?: number; rot?: Vec3; t: number; fase: number; canais?: number; limpa?: number; lixo?: number; menta?: number; pulso?: number; k: string; semente?: number; transmissivo?: boolean; nLixo?: number };
export const CerebroLimpo: React.FC<CerebroLimpoP> = ({ p, s = 1, rot = [0, 0, 0], t, fase, canais = 1, limpa = 0, lixo = 1, menta = 0, pulso = 0, k, semente = 1, transmissivo = true, nLixo = 40 }) => {
  const mF = matFluxo(k); mF.uniforms.uT.value = fase; mF.uniforms.uA.value = c01(canais);
  const mB = matBrilho(`cer${k}`); ajustaBrilho(mB, CS.menta, 1.4 * menta, -9, 0.03, 1);
  const mL = mat("lixoM", () => new THREE.MeshStandardMaterial({ color: CS.lixo, roughness: 0.75 }));
  return (<group position={p} rotation={rot} scale={s}>
    <Cerebro p={[0, 0, 0]} pulso={pulso} transmissivo={transmissivo} />
    {canais > 0.003 ? CANAIS.map((c, i) => <mesh key={i} geometry={G(`canal${i}`, () => new THREE.TubeGeometry(c, 90, 0.026, 8, false))} material={mF} renderOrder={4} />) : null}
    {menta > 0.003 ? <mesh geometry={bola(40)} material={mB} scale={[0.9, 0.78, 1.14]} renderOrder={6} /> : null}
    <Inst g={bola(10)} m={mL} n={nLixo} sombra f={(i, o) => {
      const c = CANAIS[Math.floor(hash(i, semente) * 7)], u0 = 0.08 + 0.62 * hash(i, semente + 3), d0 = 0.6 * hash(i, semente + 7), q = c01((limpa - d0) / 0.4), e = q * q * (3 - 2 * q);
      const u = Math.min(1, u0 + (1.02 - u0) * e), pt = c.getPointAt(u), dir = pt.clone().normalize();
      const fl = 0.07 * (1 - e), ph = 2 * PI * hash(i, semente + 11);
      pt.addScaledVector(dir, 0.08 * (1 - e) + 0.04 * hash(i, 5)); pt.x += fl * Math.sin((2 * PI * t) / PER.p120 + ph); pt.y += fl * Math.cos((2 * PI * t) / PER.p160 + ph * 1.3); pt.z += fl * Math.sin((2 * PI * t) / PER.p96 + ph * 0.7);
      const sai = 1 - c01((u - 0.9) / 0.1), sz = (0.035 + 0.025 * hash(i, semente + 13)) * c01(lixo * 40 - i * 0.6) * sai;
      o.position.copy(pt); o.scale.setScalar(Math.max(0, sz));
    }} />
  </group>);
};

// =====================================================================================================================
// OMBRO DE VIDRO em close: cabeça do osso (pérola), cavidade (marfim), cartilagem fina (acende em coral), contorno de vidro
// =====================================================================================================================
const matPerola = () => mat("perolaOsso", () => new THREE.MeshPhysicalMaterial({ color: CS.perola, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, transmission: 0.25, thickness: 0.2, ior: 1.4, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color("#DCE4F5"), emissiveIntensity: 0.12 }));
const matMarfim = () => mat("marfimOsso", () => new THREE.MeshPhysicalMaterial({ color: CS.marfim, roughness: 0.35, clearcoat: 0.6, sheen: 0.4, sheenColor: new THREE.Color("#FFFFFF") }));
export const Ombro: React.FC<{ p: Vec3; s?: number; desce: number; coral: number; fina?: number; k: string; t: number }> = ({ p, s = 1, desce, coral, fina = 0, k, t }) => {
  const dy = -0.014 * desce, br = coral * (0.8 + 0.2 * onda(t, PER.p30));
  const mC = acende(matE(`cart${k}`, CS.coralL, { transparent: true, opacity: 0.85, roughness: 0.2, side: THREE.DoubleSide }), 0.15 + 1.6 * br, CS.coral, mixCor(CS.coralL, CS.coral, coral));
  return (<group position={p} scale={s}>
    {/* contorno de vidro do ombro e do braço */}
    <mesh geometry={bola(48)} material={matVidroS(CS.ceu, 0.16, "ombroC")} scale={[0.25, 0.2, 0.2]} position={[0.02, 0.02, 0]} />
    <mesh geometry={capsula(0.1, 0.34)} material={matVidroS(CS.ceu, 0.16, "ombroB")} position={[0.17, -0.2, 0]} rotation={[0, 0, 0.7]} />
    <mesh geometry={capsula(0.03, 0.42)} material={matMarfim()} position={[-0.2, 0.16, -0.02]} rotation={[0, 0, 1.25]} castShadow />
    {/* cavidade (marfim) — uma concha aberta para baixo-direita */}
    <mesh geometry={G("cavidade", () => new THREE.SphereGeometry(0.118, 48, 24, 0, 2 * PI, 0, 0.36 * PI))} material={mat("cavidadeM", () => new THREE.MeshPhysicalMaterial({ color: CS.marfim, roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide }))} rotation={[0, 0, 0.75]} castShadow />
    {/* cartilagem: casca fina entre a cavidade e o osso */}
    <mesh geometry={G("cartilagem", () => new THREE.SphereGeometry(0.108, 48, 24, 0, 2 * PI, 0, 0.33 * PI))} material={mC} rotation={[0, 0, 0.75]} position={[0, dy * 0.5, 0]} scale={1 - 0.03 * fina} />
    <Halo3D p={[-0.06, 0.07, 0.08]} r={0.16 + 0.04 * br} cor={CS.coral} a={0.55 * br} k={`cart${k}`} />
    {/* cabeça do osso (pérola) + haste */}
    <group position={[0, dy, 0]}>
      <mesh geometry={bola(48)} material={matPerola()} scale={0.1} castShadow />
      <mesh geometry={cil(0.045, 0.04, 0.36, 32)} material={matPerola()} position={[0.12, -0.15, 0]} rotation={[0, 0, 0.7]} castShadow />
    </group>
  </group>);
};
/** X coral num pratinho de vidro */
export const XCoral: React.FC<{ p: Vec3; s: number; luz: number }> = ({ p, s, luz }) => s <= 0.001 ? null : (<group position={p} scale={s}>
  <mesh geometry={cil(0.11, 0.11, 0.012, 40)} material={matVidroS(CS.ceuL, 0.3, "pratoX")} rotation={[PI / 2, 0, 0]} />
  {[1, -1].map((l) => <mesh key={l} geometry={caixa(0.16, 0.035, 0.03, 0.4)} material={acende(matE("xCoral", CS.coral, { roughness: 0.3 }), 0.4 + 0.8 * luz, CS.coral)} rotation={[0, 0, l * PI / 4]} position={[0, 0, 0.02]} />)}
  <Halo3D p={[0, 0, 0.05]} r={0.18} cor={CS.coral} a={0.5 * luz} k="xcoral" />
</group>);
/** seta de pressão coral apontando para baixo (ponta em p) */
export const SetaPressao: React.FC<{ p: Vec3; s: number; luz?: number; k?: string }> = ({ p, s, luz = 1 }) => s <= 0.001 ? null : (<group position={p} scale={s}>
  <mesh geometry={G("setaPC", () => new THREE.ConeGeometry(0.035, 0.06, 24).translate(0, 0.03, 0))} material={acende(matE("setaP", CS.coral, { roughness: 0.3 }), 0.3 + 0.5 * luz, CS.coral)} rotation={[PI, 0, 0]} position={[0, 0.06, 0]} />
  <mesh geometry={cil(0.013, 0.013, 0.1, 16)} material={acende(matE("setaP", CS.coral, { roughness: 0.3 }), 0.3 + 0.5 * luz, CS.coral)} position={[0, 0.11, 0]} />
</group>);

// =====================================================================================================================
// CORTE DE FRENTE do tronco deitado de lado: a fatia de vidro (largura de ombro a ombro na vertical), costelas e coluna
// marfim, os dois ombros (pérola) e a cartilagem do ombro de BAIXO que afina; o resto do corpo some em profundidade
// =====================================================================================================================
const formaPeito = (rx: number, ry: number) => { const s = new THREE.Shape(); s.absellipse(0, 0, rx, ry, 0, 2 * PI, false, 0); return s; };
export const CorteTronco: React.FC<{ p: Vec3; s?: number; afunda: number; cart: number; coral: number; k: string; t: number }> = ({ p, s = 1, afunda, cart, coral, k, t }) => {
  const br = coral * (0.85 + 0.15 * onda(t, PER.p30));
  const mC = acende(matE(`cartC${k}`, CS.coralL, { roughness: 0.2, transparent: true, opacity: 0.9, side: THREE.DoubleSide }), 0.2 + 1.5 * br, CS.coral, mixCor(CS.coralL, CS.coral, coral));
  return (<group position={p} scale={s}>
    <mesh geometry={G("peitoFatia", () => new THREE.ExtrudeGeometry(formaPeito(0.2, 0.37), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 64 }))} material={matVidroS(CS.ceu, 0.3, "fatia")} />
    <mesh geometry={G("peitoCorpo", () => new THREE.ExtrudeGeometry(formaPeito(0.2, 0.37), { depth: 0.9, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -0.9))} material={matVidroS(CS.ceu, 0.09, "corpoF")} />
    {/* costelas e coluna */}
    {[0, 1, 2].map((i) => <mesh key={i} geometry={G("costela", () => new THREE.TorusGeometry(1, 0.06, 10, 64))} material={matMarfim()} position={[0, 0, 0.03 - i * 0.12]} scale={[0.15, 0.22, 0.14]} castShadow />)}
    <mesh geometry={caixa(0.06, 0.06, 0.05, 0.3)} material={matMarfim()} position={[0.16, 0, 0.03]} castShadow />
    <mesh geometry={caixa(0.04, 0.09, 0.03, 0.3)} material={matMarfim()} position={[-0.16, 0, 0.03]} />
    {/* ombro de cima */}
    <mesh geometry={bola(32)} material={matPerola()} position={[0, 0.31, 0.03]} scale={0.06} castShadow />
    {/* ombro de BAIXO: cavidade, cartilagem que afina e o osso que afunda */}
    <mesh geometry={G("cavC", () => new THREE.SphereGeometry(0.078, 40, 20, 0, 2 * PI, 0, 0.4 * PI))} material={mat("cavidadeM2", () => new THREE.MeshPhysicalMaterial({ color: CS.marfim, roughness: 0.35, side: THREE.DoubleSide }))} position={[0, -0.3, 0.03]} />
    <mesh geometry={G("cartC", () => new THREE.SphereGeometry(0.07, 40, 20, 0, 2 * PI, 0, 0.38 * PI))} material={mC} position={[0, -0.3 - 0.006 * afunda, 0.03]} scale={[1, 1 - 0.55 * cart, 1]} />
    <mesh geometry={bola(32)} material={matPerola()} position={[0, -0.32 - 0.015 * afunda, 0.03]} scale={0.058} castShadow />
    <Halo3D p={[0, -0.3, 0.12]} r={0.13} cor={CS.coral} a={0.55 * br} k={`corteH${k}`} />
  </group>);
};

// =====================================================================================================================
// BRAÇO DE VIDRO esticado (ao longo de x, ombro em −x) com a mão caída para fora do colchão; fica pálido e formiga
// =====================================================================================================================
export const Braco: React.FC<{ p: Vec3; s?: number; palido: number; treme?: number; faiscas: number[]; t: number }> = ({ p, s = 1, palido, treme = 0, faiscas, t }) => {
  const cor = mixCor(CS.ceu, "#D2DAE2", palido), m = acende(mat("bracoM", () => new THREE.MeshPhysicalMaterial({ color: CS.ceu, transparent: true, opacity: 0.55, roughness: 0.06, clearcoat: 1, depthWrite: true, sheen: 0.7, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(CS.ceu), emissiveIntensity: 0.2 })) as THREE.MeshPhysicalMaterial, 0.2 * (1 - 0.7 * palido), cor, cor, 0.55 - 0.15 * palido);
  const dedos: [number, number][] = [[-0.03, 0.0], [-0.01, 0.0], [0.01, 0.0], [0.03, 0.0]];
  return (<group position={p} scale={s}>
    <mesh geometry={capsula(0.06, 0.36)} material={m} position={[-0.3, 0.06, 0]} rotation={[0, 0, PI / 2]} castShadow />
    <mesh geometry={capsula(0.05, 0.32)} material={m} position={[0.06, 0.05, 0.02]} rotation={[0, 0.06, PI / 2]} castShadow />
    {/* punho e mão caída para fora (gira para baixo na borda) */}
    <group position={[0.26, 0.05, 0.03]} rotation={[0, 0, -1.0]}>
      <mesh geometry={bola(28)} material={m} position={[0.07, 0, 0]} scale={[0.075, 0.03, 0.06]} castShadow />
      {dedos.map(([z], i) => <group key={i} position={[0.14, 0, z * 1.6]} rotation={[0, 0, -0.25 + 0.18 * treme * Math.sin(i * 1.7 + t * 31)]}><mesh geometry={capsula(0.011, 0.06)} material={m} position={[0.035, 0, 0]} rotation={[0, 0, PI / 2]} /></group>)}
      <mesh geometry={capsula(0.012, 0.045)} material={m} position={[0.06, 0.01, -0.07]} rotation={[0.6, 0, PI / 2]} />
    </group>
    {/* as faíscas (formigamento): 12 estrelinhas manteiga */}
    {faiscas.map((k, i) => { if (k <= 0.003) return null; const u = hash(i, 4), x = mix(0.0, 0.42, u), y = 0.06 - 0.25 * c01((x - 0.26) / 0.16) + 0.05 * (hash(i, 7) - 0.5), z = 0.03 + 0.09 * (hash(i, 9) - 0.5) + 0.05;
      return <group key={i} position={[x, y, z]} rotation={[0, 0, t * 3 + i]}><mesh geometry={G("faisca", () => new THREE.OctahedronGeometry(1, 0))} material={mat("faiscaM", () => new THREE.MeshBasicMaterial({ color: CS.mantL }))} scale={[0.022 * k, 0.006 * k, 0.006 * k]} /><mesh geometry={G("faisca", () => new THREE.OctahedronGeometry(1, 0))} material={mat("faiscaM", () => new THREE.MeshBasicMaterial({ color: CS.mantL }))} scale={[0.006 * k, 0.022 * k, 0.006 * k]} /><Halo3D p={[0, 0, 0]} r={0.05 * k} cor={CS.mant} a={0.8 * k} k={`fa${i}`} /></group>; })}
  </group>);
};

// =====================================================================================================================
// RELÓGIO DE CICLO: disco de vidro, anel azul-céu que se completa (`anel` 0–1), ponteiro pérola, ONDA de sono atrás
// (`onda` = amplitude 0–1, `fase` = deslocamento), SINO de vidro pequeno que balança e acende
// =====================================================================================================================
const anelGeo = (a: number) => { const q = Math.max(1, Math.round(a * 120)); return G(`anelC${q}`, () => new THREE.TorusGeometry(0.36, 0.024, 12, Math.max(4, q), (q / 120) * 2 * PI)); };
const ondaGeo = (amp: number, fase: number) => { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 60; i++) { const u = i / 60, x = mix(-0.95, 0.95, u); pts.push(new THREE.Vector3(x, 0.06 + amp * 0.26 * Math.sin(2 * PI * (u * 1.5 - fase)) * Math.sin(PI * u) ** 0.6, -0.18)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.018, 10, false); };
const SINO = G("sinoV", () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector2(0.012 + 0.05 * Math.pow(u, 1.6), -0.09 * u)); } return new THREE.LatheGeometry(pts, 32); });
export const RelogioCiclo: React.FC<{ p: Vec3; s?: number; anel: number; luzAnel?: number; ondaAmp: number; ondaFase: number; sino: number; sinoLuz: number; t: number }> = ({ p, s = 1, anel, luzAnel = 1, ondaAmp, ondaFase, sino, sinoLuz, t }) => {
  const kq = `${Math.round(ondaAmp * 200)}_${Math.round(ondaFase * 240)}`;
  return (<group position={p} scale={s}>
    <mesh geometry={cil(0.45, 0.45, 0.04, 72)} material={matVidroS(CS.ceuL, 0.2, "relC")} rotation={[PI / 2, 0, 0]} />
    <mesh geometry={G("aroRel", () => new THREE.TorusGeometry(0.45, 0.028, 16, 96))} material={matVidroS(CS.ceu, 0.5, "relA")} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * PI; return <mesh key={i} geometry={caixa(0.016, i % 3 ? 0.04 : 0.07, 0.012, 0.3, 1)} material={std(CS.perola, 0.3)} position={[0.41 * Math.sin(a), 0.41 * Math.cos(a), 0.03]} rotation={[0, 0, -a]} />; })}
    {anel > 0.004 ? <mesh geometry={anelGeo(anel)} material={acende(matE("anelCeu", CS.ceu, { roughness: 0.2 }), 0.6 + 0.9 * luzAnel, CS.ceu)} rotation={[0, 0, PI / 2]} scale={[-1, 1, 1]} position={[0, 0, 0.03]} /> : null}
    <mesh geometry={G("pontCiclo", () => new THREE.BoxGeometry(0.018, 0.3, 0.01).translate(0, 0.14, 0))} material={std(CS.perola, 0.25)} position={[0, 0, 0.05]} rotation={[0, 0, -2 * PI * anel]} />
    <mesh geometry={cil(0.03, 0.03, 0.02, 24)} material={std(CS.perola, 0.25)} rotation={[PI / 2, 0, 0]} position={[0, 0, 0.055]} />
    <GeoViva chave={kq} monta={() => ondaGeo(ondaAmp, ondaFase)} material={acende(matE("ondaSono", CS.ceu, { transparent: true, opacity: 0.85, roughness: 0.1 }), 0.55, CS.ceu)} />
    <group position={[0.42, 0.62, 0.02]} rotation={[0, 0, 0.35 * sino]}>
      <mesh geometry={cil(0.004, 0.004, 0.09, 6)} material={std(CS.perola, 0.3)} position={[0, 0.045, 0]} />
      <mesh geometry={SINO} material={acende(matE("sinoM", CS.ceuL, { transparent: true, opacity: 0.75, roughness: 0.05, side: THREE.DoubleSide }), 0.2 + 1.4 * sinoLuz, CS.ceu)} />
      <mesh geometry={bola(12)} material={std(CS.perola, 0.3)} position={[0.01 * Math.sin(t * 20) * sino, -0.085, 0]} scale={0.014} />
      <Halo3D p={[0, -0.05, 0.03]} r={0.12} cor={CS.ceu} a={0.6 * sinoLuz} k="sino" />
    </group>
  </group>);
};

// =====================================================================================================================
// FITA DA NOITE: fita horizontal de vidro (x 0…3), 9 marcas de hora (sem números), lua no começo e sol no fim, 3 PINOS
// que acendem (`pinos`, 0–1 cada)
// =====================================================================================================================
export const FITA = { L: 3, marcas: [0.95, 1.6, 2.25] } as const;
export const FitaNoite: React.FC<{ p: Vec3; s?: number; pinos: number[]; t: number }> = ({ p, s = 1, pinos, t }) => (<group position={p} scale={s}>
  <mesh geometry={caixa(FITA.L + 0.2, 0.05, 0.34, 0.45)} material={matVidroS(CS.ceu, 0.32, "fita")} position={[FITA.L / 2, 0, 0]} receiveShadow />
  <mesh geometry={caixa(FITA.L + 0.2, 0.012, 0.06, 0.4)} material={acende(matE("fitaLinha", CS.ceu), 0.5, CS.ceu)} position={[FITA.L / 2, 0.03, 0.15]} />
  {Array.from({ length: 9 }, (_, i) => <mesh key={i} geometry={caixa(0.014, 0.05, 0.08, 0.3, 1)} material={std(CS.perola, 0.3)} position={[0.15 + (i * (FITA.L - 0.3)) / 8, 0.045, 0.14]} />)}
  <mesh geometry={bola(24)} material={acende(matE("luaFita", CS.ceuL), 1.1, CS.ceu)} position={[-0.12, 0.16, 0]} scale={0.08} />
  <Halo3D p={[-0.12, 0.16, 0.05]} r={0.2} cor={CS.ceu} a={0.5} k="luaFita" />
  <group position={[FITA.L + 0.12, 0.16, 0]}>
    <mesh geometry={bola(24)} material={acende(matE("solFita", CS.mant), 1.0, CS.mant)} scale={0.075} />
    {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 2 * PI + 0.2 * onda(t, PER.p240); return <mesh key={i} geometry={caixa(0.05, 0.012, 0.012, 0.3, 1)} material={acende(matE("solFita", CS.mant), 1.0, CS.mant)} position={[0.12 * Math.cos(a), 0.12 * Math.sin(a), 0]} rotation={[0, 0, a]} />; })}
  </group>
  {FITA.marcas.map((x, i) => { const k = c01(pinos[i] ?? 0); return (<group key={i} position={[x, 0.025, -0.1]}>
    <mesh geometry={cil(0.006, 0.006, 0.22, 8)} material={std(CS.perola, 0.3)} position={[0, 0.11, 0]} />
    <mesh geometry={bola(20)} material={acende(matE(`pino${i}`, CS.ceuL), 0.15 + 1.3 * k, CS.mant, mixCor(CS.ceuL, CS.mant, k))} position={[0, 0.23, 0]} scale={0.035 * (1 + 0.25 * Math.sin(PI * c01(k * 1.2)))} />
    <Halo3D p={[0, 0.23, 0.03]} r={0.12} cor={CS.mant} a={0.6 * k} k={`pino${i}`} />
  </group>); })}
</group>);

// =====================================================================================================================
// GANGORRA de vidro: o prancha gira (`ang`, rad, + = desce à direita); bloco de músculo grosso à esquerda (ombro alto),
// fino à direita (ombro baixo) e um 3º bloco menor (`bloco3`) que pisca em coral (`coral3`)
// =====================================================================================================================
export const Gangorra: React.FC<{ p: Vec3; s?: number; ang: number; bloco3: number; coral3: number }> = ({ p, s = 1, ang, bloco3, coral3 }) => {
  const mM = mat("musculoM", () => new THREE.MeshPhysicalMaterial({ color: CS.musculo, roughness: 0.3, clearcoat: 0.8, sheen: 0.5, sheenColor: new THREE.Color("#FFD0DC") }));
  return (<group position={p} scale={s}>
    <mesh geometry={G("fulcro", () => new THREE.CylinderGeometry(0.0, 0.2, 0.3, 3, 1))} material={matVidroS(CS.ceu, 0.45, "fulcro")} position={[0, 0.15, 0]} rotation={[0, PI / 6, 0]} castShadow />
    <mesh geometry={caixa(0.6, 0.04, 0.4, 0.3)} material={matVidroS(CS.ceuL, 0.25, "baseG")} position={[0, 0.01, 0]} receiveShadow />
    <group position={[0, 0.31, 0]} rotation={[0, 0, -ang]}>
      <mesh geometry={caixa(1.7, 0.045, 0.3, 0.3)} material={matVidroS(CS.ceu, 0.5, "prancha")} castShadow receiveShadow />
      <mesh geometry={caixa(0.34, 0.3, 0.24, 0.18)} material={mM} position={[-0.6, 0.175, 0]} castShadow />
      <mesh geometry={bola(32)} material={matPerola()} position={[-0.6, 0.41, 0]} scale={0.085} castShadow />
      <mesh geometry={caixa(0.34, 0.07, 0.24, 0.3)} material={mM} position={[0.6, 0.06, 0]} castShadow />
      <mesh geometry={bola(32)} material={matPerola()} position={[0.6, 0.15, 0]} scale={0.06} castShadow />
      {bloco3 > 0.002 ? <mesh geometry={caixa(0.16, 0.1, 0.16, 0.25)} material={acende(matE("bloco3", CS.musculo, { roughness: 0.3, clearcoat: 0.8 }), 1.3 * coral3, CS.coral, mixCor(CS.musculo, CS.coral, 0.6 * coral3))} position={[0.36, 0.075, 0]} scale={bloco3} castShadow /> : null}
      <Halo3D p={[0.36, 0.1, 0.12]} r={0.16} cor={CS.coral} a={0.55 * coral3} k="bloco3" />
    </group>
  </group>);
};

// =====================================================================================================================
// PERNAS DE VIDRO deitadas de lado (vistas de frente-cima): quadril, as duas coxas para a frente (+z), joelhos dobrados;
// `cai` 0–1 = o joelho de cima cai sobre o de baixo; `trav` 0–1 = o travesseiro entra entre os joelhos; a LINHA do quadril
// (coluna → quadril → joelho de cima) curva em coral quando torce e fica reta em menta quando alinha (`alinha`)
// =====================================================================================================================
export const Pernas: React.FC<{ p: Vec3; s?: number; cai: number; alinha: number; t: number }> = ({ p, s = 1, cai, alinha, t }) => {
  const m = matVidroS(CS.ceu, 0.42, "pernas"), yS = 0.27, yI = 0.08;
  const yJ = mix(yS, 0.14, cai), xJ = 0.42, zJ = 0.38, quadS: Vec3 = [0, yS, 0], joeS: Vec3 = [xJ, yJ, zJ], torS = 0.12 * cai;
  const seg = (a: Vec3, b: Vec3, r: number, k: string) => { const A = V(a), Bv = V(b), L = A.distanceTo(Bv), mid = A.clone().add(Bv).multiplyScalar(0.5), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), Bv.clone().sub(A).normalize()); return <mesh key={k} geometry={capsula(r, L)} material={m} position={[mid.x, mid.y, mid.z]} quaternion={q} castShadow />; };
  const pLinha: Vec3[] = [[-0.62, (yS + yI) / 2 + 0.005, 0.0], [-0.3, (yS + yI) / 2 + 0.004 * Math.sin(t), 0.0], [0, mix(yS, yS - 0.02, cai) - 0.03, torS * 0.4], [xJ * 0.55, mix(yS, yJ, 0.6), zJ * 0.55], joeS];
  const pReta: Vec3[] = [[-0.62, (yS + yI) / 2 + 0.005, 0.0], [-0.3, (yS + yI) / 2, 0.0], [0, (yS + yI) / 2, 0.0], [xJ * 0.55, (yS + yI) / 2, zJ * 0.55 * 0.4], [xJ, (yS + yI) / 2, zJ * 0.4]];
  const linha = pLinha.map((q, i) => [mix(q[0], pReta[i][0], alinha), mix(q[1], pReta[i][1], alinha), mix(q[2], pReta[i][2], alinha)] as Vec3);
  const kq = `${cai.toFixed(3)}_${alinha.toFixed(3)}`, corL = mixCor(CS.coral, CS.menta, alinha);
  return (<group position={p} scale={s}>
    <mesh geometry={capsula(0.15, 0.5)} material={matVidroS(CS.ceu, 0.28, "troncoP")} position={[-0.45, (yS + yI) / 2, 0]} rotation={[0, 0, PI / 2]} scale={[1, 1, 0.85]} />
    <mesh geometry={bola(40)} material={matVidroS(CS.ceu, 0.32, "quadril")} position={[0, (yS + yI) / 2, 0]} scale={[0.15, 0.17, 0.13]} />
    {seg([0, yI, 0.02], [xJ, yI, zJ], 0.062, "cI")}{seg([xJ, yI, zJ], [xJ + 0.32, yI, zJ - 0.18], 0.05, "pI")}
    {seg(quadS, joeS, 0.062, "cS")}{seg(joeS, [xJ + 0.32, mix(yS, yI + 0.08, cai), zJ - 0.18], 0.05, "pS")}
    <GeoViva chave={kq} monta={() => new THREE.TubeGeometry(curva(linha), 80, 0.016, 10, false)} material={acende(matE("linhaQ", CS.coral, { roughness: 0.3 }), 1.1, corL, corL)} />
  </group>);
};

// ---------- setas, visto, interrogação e o 6 ----------
/** seta curva menta (meia-volta) que cresce (`k`) — raio r, de `a0` a `a1` (rad), plano xz */
export const SetaCurva: React.FC<{ p: Vec3; r: number; a0: number; a1: number; k: number; luz: number; chave: string }> = ({ p, r, a0, a1, k, luz, chave }) => {
  if (k <= 0.003) return null;
  const pts: THREE.Vector3[] = []; for (let i = 0; i <= 30; i++) { const a = mix(a0, a1, i / 30); pts.push(new THREE.Vector3(r * Math.cos(a), 0, r * Math.sin(a))); }
  const g = G(`setaCurva${chave}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.022, 10, false)), mm = acende(matE(`setaC${chave}`, CS.menta, { roughness: 0.3 }), 0.3 + 0.9 * luz, CS.menta);
  const af = mix(a0, a1, c01(k)), d = Math.sign(a1 - a0), tg = new THREE.Vector3(-Math.sin(af) * d, 0, Math.cos(af) * d), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg);
  return (<group position={p}>
    <TuboAte g={g} ate={k} m={mm} seg={60} />
    <mesh geometry={G("pontaSeta", () => new THREE.ConeGeometry(0.055, 0.1, 20))} material={mm} position={[r * Math.cos(af), 0, r * Math.sin(af)]} quaternion={q} scale={Math.min(1, k * 4)} />
  </group>);
};
const CURVA_VISTO = curva([[-0.11, 0.0, 0], [-0.035, -0.075, 0], [0.13, 0.11, 0]], false, 0.1);
export const Visto3D: React.FC<{ p: Vec3; s: number; rot?: Vec3; k?: number }> = ({ p, s, rot = [0, 0, 0], k = 1 }) => s <= 0.001 ? null : (<group position={p} scale={s} rotation={rot}>
  <TuboAte g={G("vistoTubo", () => new THREE.TubeGeometry(CURVA_VISTO, 40, 0.026, 10, false))} ate={k} m={acende(matE("vistoM", CS.menta, { roughness: 0.3 }), 0.9, CS.menta)} seg={40} />
  <Halo3D p={[0, 0, 0.05]} r={0.25} cor={CS.menta} a={0.45} k="visto3d" />
</group>);
const CURVA_INT = curva([[-0.1, 0.22, 0], [-0.07, 0.32, 0], [0.02, 0.36, 0], [0.1, 0.3, 0], [0.09, 0.2, 0], [0.01, 0.13, 0], [0.0, 0.04, 0]]);
export const Interrogacao: React.FC<{ p: Vec3; s: number; rotY?: number }> = ({ p, s, rotY = 0 }) => s <= 0.001 ? null : (<group position={p} scale={s} rotation={[0, rotY, 0]}>
  <mesh geometry={G("intTubo", () => new THREE.TubeGeometry(CURVA_INT, 60, 0.032, 14, false))} material={acende(matE("intM", CS.mant, { transparent: true, opacity: 0.85, roughness: 0.05, clearcoat: 1 }), 0.55, CS.mant)} />
  <mesh geometry={bola(24)} material={acende(matE("intM", CS.mant, { transparent: true, opacity: 0.85, roughness: 0.05, clearcoat: 1 }), 0.55, CS.mant)} position={[0, -0.07, 0]} scale={0.04} />
  <Halo3D p={[0, 0.15, 0.06]} r={0.35} cor={CS.mant} a={0.35} k="int" />
</group>);
const CURVA_6 = curva([[0.1, 0.3, 0], [0.0, 0.31, 0], [-0.1, 0.22, 0], [-0.135, 0.06, 0], [-0.12, -0.12, 0], [-0.03, -0.205, 0], [0.08, -0.18, 0], [0.13, -0.08, 0], [0.08, 0.02, 0], [-0.03, 0.03, 0], [-0.115, -0.04, 0]]);
export const Seis: React.FC<{ p: Vec3; s: number; rotY: number; luz?: number }> = ({ p, s, rotY, luz = 0.4 }) => s <= 0.001 ? null : (<group position={p} scale={s} rotation={[0, rotY, 0]}>
  <mesh geometry={G("seisTubo", () => new THREE.TubeGeometry(CURVA_6, 90, 0.045, 16, false))} material={acende(matE("seisM", CS.ceuL, { transparent: true, opacity: 0.8, roughness: 0.04, clearcoat: 1 }), 0.4 + 0.6 * luz, CS.ceu)} castShadow />
</group>);
