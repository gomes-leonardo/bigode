// O corpo da mosca visto por ela mesma: as duas patas da frente (sempre no rodapé do quadro, como jogo em primeira
// pessoa), a tromba com a esponja, e o corpo que só aparece na vista de quase 360°. ÂMBAR TRANSLÚCIDO = cor reservada.
// Tudo no "referencial do corpo": câmera na origem olhando −z, superfície em y = −2 (a escala real vem de <Preso esc>).
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, hash } from "../papel/base";
import { AMBAR, AMBAR_L, AMBAR_S, G, Inst, Pc, Seg, bola, casca, mat, pinta } from "./base";

const q2 = (x: number) => Math.round(x * 20) / 20;
/** âmbar translúcido (b = brilho próprio: no escuro só as patas aparecem); `id` separa materiais do HUD e do corpo */
export const mAmbar = (b = 0.2, id = "p", c: string = AMBAR, a = 0.9) => mat(`amb${id}${q2(b)}${c}${a}`, () => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: q2(b), roughness: 0.28, transparent: a < 1, opacity: a }));
const kA = (e = 0.024) => casca(e, AMBAR_S);
const V = (a: Vec3) => new THREE.Vector3(...a);
const bez = (a: Vec3, c: Vec3, b: Vec3, u: number): Vec3 => [0, 1, 2].map((i) => (1 - u) ** 2 * a[i] + 2 * u * (1 - u) * c[i] + u * u * b[i]) as Vec3;

export type Perna = { ponta: Vec3; torn: Vec3; joelho: Vec3 };
export type Pose = { e: Perna; d: Perna };
const perna = (s: number, ponta: Vec3, sobe = 0): Perna => ({ ponta, torn: [ponta[0] + s * 0.14, ponta[1] + 0.12 + sobe * 0.5, ponta[2] + 1.55], joelho: [s * 1.75, -0.45 + sobe * 0.4, ponta[2] + 2.6] });
/** andando: `fase` (rad) alterna as patas; `passo` = meia passada; `abre` = distância das pontas ao centro */
export const poseAnda = (fase: number, passo = 0.7, abre = 0.78, lado = 0): Pose => {
  const um = (s: number): Perna => { const f = fase + (s > 0 ? Math.PI : 0), sobe = Math.max(0, Math.sin(f)) * (passo > 0.01 ? 0.34 : 0); return perna(s, [s * abre + lado * passo * Math.cos(f), -2 + sobe, -3.4 + (1 - Math.abs(lado)) * passo * Math.cos(f)], sobe); };
  return { e: um(-1), d: um(1) };
};
/** voando: as patas da frente penduradas, balançando de leve */
export const poseVoo = (t: number): Pose => { const um = (s: number): Perna => { const b = 0.08 * Math.sin(t * 5 + s), p: Vec3 = [s * 0.62, -1.86 + b, -3.0 + 0.1 * Math.sin(t * 3.1 + s * 2)]; return { ponta: p, torn: [s * 0.92, -1.72 + b * 0.5, -1.6], joelho: [s * 1.7, -0.5, -0.5] }; }; return { e: um(-1), d: um(1) }; };
/** parada, esfregando uma pata na outra (a mosca à noite) */
export const poseEsfrega = (t: number, k = 1): Pose => { const a = 0.36 * Math.sin(t * 9.5) * k, m = 0.1 + 0.68 * (1 - k); return { e: { ponta: [-m, -1.9 + 0.05 * k, -3.05 + a], torn: [-0.95, -1.82, -1.62 + a * 0.3], joelho: [-1.75, -0.45, -0.55] }, d: { ponta: [m, -1.84 + 0.05 * k, -3.05 - a], torn: [0.95, -1.8, -1.62 - a * 0.3], joelho: [1.75, -0.45, -0.55] } }; };

const geoPelo = () => G("pelo", () => { const g = new THREE.ConeGeometry(0.013, 1, 5); g.translate(0, 0.5, 0); return g; });
const _Y = new THREE.Vector3(0, 1, 0);
/** uma pata: fêmur (fora do quadro), tíbia com pelos, tarso de 5 gomos, garras e almofadas. `pulso` 0..1 = sinal subindo */
const Pata: React.FC<{ s: number; pn: Perna; b: number; id: string; pulso?: number }> = ({ s, pn, b, id, pulso = -1 }) => {
  const m = mAmbar(b, id), k = kA(), meio: Vec3 = [(pn.torn[0] + pn.ponta[0]) / 2, Math.max(pn.torn[1], pn.ponta[1]) + 0.2, (pn.torn[2] + pn.ponta[2]) / 2];
  const pts = [0, 0.3, 0.52, 0.7, 0.86, 1].map((u) => bez(pn.torn, meio, pn.ponta, u)), raios = [0.118, 0.106, 0.094, 0.084, 0.076];
  const segs: [Vec3, Vec3, number][] = [[pn.joelho, pn.torn, 0.14], ...raios.map((r, i): [Vec3, Vec3, number] => [pts[i], pts[i + 1], r])];
  const dir = V(pn.ponta).sub(V(pts[4])).normalize(), lat = new THREE.Vector3().crossVectors(dir, _Y).normalize();
  const pp = (u: number): Vec3 => (u < 0.72 ? bez(pn.ponta, meio, pn.torn, u / 0.72) : (V(pn.torn).lerp(V(pn.joelho), (u - 0.72) / 0.28).toArray() as Vec3));
  return (
    <group>
      <Seg a={[s * 0.85, -0.35, 0.7]} b={pn.joelho} r={0.19} r2={0.16} m={m} k={k} />
      <Seg a={pn.joelho} b={pn.torn} r={0.15} r2={0.125} m={m} k={k} />
      {raios.map((r, i) => <Seg key={i} a={pts[i]} b={pts[i + 1]} r={r * 0.84} r2={r * 1.08} m={m} k={k} />)}
      {[-1, 1].map((a) => { const p0 = V(pn.ponta), p1 = p0.clone().addScaledVector(dir, 0.2).addScaledVector(lat, a * 0.085).add(new THREE.Vector3(0, -0.06, 0)), pa = p0.clone().addScaledVector(dir, 0.06).addScaledVector(lat, a * 0.07);
        return <group key={a}><Seg a={pn.ponta} b={p1.toArray() as Vec3} r={0.036} r2={0.006} m={mAmbar(b, id, AMBAR_S, 1)} junta={false} /><Pc g={bola(12)} m={mAmbar(b + 0.1, id, AMBAR_L, 0.92)} k={kA(0.014)} p={[pa.x, pa.y - 0.035, pa.z]} s={[0.07, 0.04, 0.1]} /></group>; })}
      <Inst g={geoPelo()} m={mAmbar(b, id, "#B0701F", 1)} n={40} sombra={false} f={(i, o) => {
        const j = i % segs.length, [a, c, r] = segs[j], u = hash(i, 3 + (s > 0 ? 7 : 0)), d = V(c).sub(V(a)).normalize(), e1 = new THREE.Vector3().crossVectors(d, _Y).normalize(), e2 = new THREE.Vector3().crossVectors(d, e1), th = hash(i, 11) * 6.283;
        const n = e1.multiplyScalar(Math.cos(th)).addScaledVector(e2, Math.sin(th)); o.position.copy(V(a).lerp(V(c), u)).addScaledVector(n, r * 0.8); o.quaternion.setFromUnitVectors(_Y, n.addScaledVector(d, 0.9).normalize()); o.scale.set(1, (j ? 0.1 : 0.2) + 0.12 * hash(i, 17), 1); }} />
      {pulso >= 0 && pulso <= 1 ? <Pc g={bola(14)} m={mat("pulsoA", () => new THREE.MeshBasicMaterial({ color: "#FFE9B0", transparent: true, opacity: 0.85, depthWrite: false }))} p={pp(pulso)} s={[0.12, 0.12, 0.2]} sombra={false} ordem={30} /> : null}
    </group>
  );
};
/** as duas patas da frente. `pulsos` = [esq, dir] posição do sinal (0 = ponta … 1 = joelho; −1 = sem) */
export const Patas: React.FC<{ pose: Pose; b?: number; id?: string; pulsos?: [number, number] }> = ({ pose, b = 0.2, id = "p", pulsos = [-1, -1] }) => (
  <group><Pata s={-1} pn={pose.e} b={b} id={id} pulso={pulsos[0]} /><Pata s={1} pn={pose.d} b={b} id={id} pulso={pulsos[1]} /></group>
);
/** luzes próprias do HUD (só acendem na passada das patas) */
export const LuzHud: React.FC<{ f?: number }> = ({ f = 1 }) => {
  const ref = React.useRef<THREE.DirectionalLight>(null), alvo = React.useMemo(() => new THREE.Object3D(), []);
  React.useLayoutEffect(() => { if (ref.current) ref.current.target = alvo; }, [alvo]);
  return (<><ambientLight intensity={Math.PI * 0.62 * f} /><primitive object={alvo} position={[0, -2, -3]} /><directionalLight ref={ref} position={[1.6, 4, -0.5]} intensity={Math.PI * 0.85 * f} /></>);
};

// ---------- a tromba: tubo em dois lances + esponja de dois gomos ----------
const texEsponja = () => pinta("esponja", 256, 128, (g) => { g.fillStyle = AMBAR_L; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#B77A25"; g.lineWidth = 2.2; for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(i * 8.53 + 4, 26); g.lineTo(i * 8.53 + 4, 128); g.stroke(); } }, true);
/** `alvo` = centro da esponja encostada na superfície; `sobe` = quanto está levantada; `aperto` amassa; `gole` ≥ 0 = bolhas subindo.
 *  O tubo entra pelo canto de baixo à direita (a base fica fora do quadro) para não tapar a esponja nem a poça. */
export const Tromba: React.FC<{ alvo: Vec3; sobe?: number; aperto?: number; gole?: number; b?: number }> = ({ alvo, sobe = 0, aperto = 0, gole = -1, b = 0.22 }) => {
  const B0: Vec3 = [1.7, -1.15, 0.7], B: Vec3 = [1.15, -1.5, -0.75], pad: Vec3 = [alvo[0], alvo[1] + sobe, alvo[2] + sobe * 0.35], K: Vec3 = [pad[0] + 0.3, pad[1] + 0.5 - 0.12 * aperto, pad[2] + 0.62], topo: Vec3 = [pad[0], pad[1] + 0.08, pad[2] + 0.03];
  const m = mAmbar(b, "t"), k = kA(0.022), esp = mat(`esp${q2(b)}`, () => new THREE.MeshStandardMaterial({ map: texEsponja(), emissive: AMBAR_L, emissiveIntensity: q2(b) * 0.6, roughness: 0.6, transparent: true, opacity: 0.95 })), sq = 1 + 0.38 * aperto;
  const meio = (u: number): Vec3 => [mix3(B[0], K[0], u), mix3(B[1], K[1], u) + 0.12 * Math.sin(u * Math.PI), mix3(B[2], K[2], u)], us = [0, 0.25, 0.5, 0.75, 1];
  return (
    <group>
      <Seg a={B0} b={B} r={0.2} r2={0.17} m={m} k={k} junta={false} />
      {us.slice(0, 4).map((u, i) => <Seg key={i} a={meio(u)} b={meio(us[i + 1])} r={0.17 - 0.012 * i} r2={0.172 - 0.012 * i} m={m} k={k} />)}
      <Seg a={K} b={topo} r={0.13} r2={0.115} m={m} k={k} />
      {[-1, 1].map((s2) => <Pc key={s2} g={bola(22)} m={esp} k={kA(0.02)} p={[pad[0] + s2 * 0.2 * sq, pad[1] + 0.02, pad[2]]} s={[0.33 * sq, 0.17 * (1 - 0.5 * aperto), 0.4 * sq]} />)}
      {gole >= 0 ? [0, 0.5].map((o) => { const u = (gole + o) % 1, p = u < 0.25 ? V(topo).lerp(V(K), u / 0.25) : V(meio(1 - (u - 0.25) / 0.75)); return <Pc key={o} g={bola(14)} m={m} k={k} p={p.toArray() as Vec3} s={0.2 + 0.04 * Math.sin(u * 3.14)} />; }) : null}
    </group>
  );
};
const mix3 = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- o corpo (só na vista de quase 360°): tórax, abdômen listrado, asas com borda âmbar, patas do meio e de trás ----------
const geoAsa = () => G("asa", () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.9, 0.5, 1.5, 2.4, 1.0, 4.6); s.bezierCurveTo(0.7, 5.3, -0.3, 5.2, -0.5, 4.3); s.bezierCurveTo(-0.9, 2.6, -0.6, 0.8, 0, 0); const g = new THREE.ShapeGeometry(s, 24); g.rotateX(Math.PI / 2); return g; });
const geoBordaAsa = () => G("asab", () => new THREE.TubeGeometry(new THREE.CubicBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.9, 0, 0.5), new THREE.Vector3(1.5, 0, 2.4), new THREE.Vector3(1.0, 0, 4.6)), 30, 0.07, 8, false));
export const CorpoMosca: React.FC<{ b?: number; bate?: number }> = ({ b = 0.2, bate = 0 }) => {
  const m = mAmbar(b, "c"), k = kA(0.03), escuro = mat("torax", () => new THREE.MeshStandardMaterial({ color: "#5A4A3C", roughness: 0.7 })), listra = mat("abd", () => new THREE.MeshStandardMaterial({ map: pinta("abd", 64, 256, (g) => { g.fillStyle = "#6A5846"; g.fillRect(0, 0, 64, 256); g.fillStyle = "#3F3229"; for (let i = 0; i < 6; i++) g.fillRect(0, 30 + i * 40, 64, 14); }), roughness: 0.6 }));
  const asa = mat("asa", () => new THREE.MeshBasicMaterial({ color: "#FBF6E6", transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }));
  return (
    <group>
      <Pc g={bola(28)} m={escuro} k={casca(0.04)} p={[0, -0.8, 2.3]} s={[0.95, 0.85, 1.2]} />
      <Pc g={bola(28)} m={listra} k={casca(0.04)} p={[0, -1.0, 4.5]} s={[0.9, 0.8, 1.6]} r={[Math.PI / 2, 0, 0]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <group position={[s * 0.6, 0.0, 1.9]} rotation={[0.1 + 0.25 * bate, s * (0.42 + 0.5 * bate), s * -0.12]} scale={[s, 1, 1]}>
            <mesh geometry={geoAsa()} material={asa} renderOrder={12} /><mesh geometry={geoBordaAsa()} material={m} /><mesh geometry={geoBordaAsa()} material={k} />
            {[0.25, 0.5, 0.75].map((u) => <Seg key={u} a={[0.1, 0, 0.2]} b={[1.0 - u * 1.4, 0, 4.2 + u * 0.6]} r={0.022} m={mAmbar(b, "c", "#B0701F", 1)} junta={false} sombra={false} />)}
          </group>
          <Seg a={[s * 0.8, -1.1, 2.0]} b={[s * 2.7, -0.3, 1.9]} r={0.2} r2={0.16} m={m} k={k} /><Seg a={[s * 2.7, -0.3, 1.9]} b={[s * 3.5, -1.95, 2.1]} r={0.15} r2={0.1} m={m} k={k} /><Seg a={[s * 3.5, -1.95, 2.1]} b={[s * 4.25, -2, 1.5]} r={0.09} r2={0.06} m={m} k={k} />
          <Seg a={[s * 0.8, -1.15, 2.8]} b={[s * 2.3, -0.2, 3.9]} r={0.2} r2={0.16} m={m} k={k} /><Seg a={[s * 2.3, -0.2, 3.9]} b={[s * 2.9, -1.95, 5.4]} r={0.15} r2={0.1} m={m} k={k} /><Seg a={[s * 2.9, -1.95, 5.4]} b={[s * 3.2, -2, 6.3]} r={0.09} r2={0.06} m={m} k={k} />
        </group>
      ))}
    </group>
  );
};

// ---------- gota d'água (pia e saliva) ----------
/** gota: `r` raio, `estica` alonga para cima (pingando), `cor` do líquido */
export const Gota: React.FC<{ p: Vec3; r: number; estica?: number; a?: number; cor?: string; k?: number }> = ({ p, r, estica = 0, a = 0.62, cor: c = "#F6FAF4", k = 0.05 }) => {
  const f = a / 0.62, b = (id: string, cc: string, o: number) => mat(`gota${id}${cc}${Math.round(o * 50)}`, () => new THREE.MeshBasicMaterial({ color: cc, transparent: true, opacity: o, depthWrite: false }));
  return (
    <group position={p} scale={[r * (1 - 0.12 * estica), r * (1 + estica), r * (1 - 0.12 * estica)]}>
      <mesh geometry={bola(28)} material={b("c", c, 0.66 * f)} renderOrder={24} castShadow />
      <mesh geometry={bola(28)} material={casca(k, "#5B4534")} />
      <mesh geometry={bola(20)} material={b("s", "#6F6250", 0.24 * f)} position={[0.03, 0.16, 0]} scale={0.86} renderOrder={25} />
      <mesh geometry={bola(14)} material={b("k", "#FFFFFF", 0.85 * f)} position={[0.1, -0.5, 0.5]} scale={[0.5, 0.26, 0.3]} renderOrder={26} />
      <mesh geometry={bola(12)} material={b("l", "#FFFFFF", 0.96 * f)} position={[-0.36, 0.42, 0.62]} scale={[0.19, 0.3, 0.12]} renderOrder={27} />
    </group>
  );
};

// ---------- trilha de cheiro: fios de fumaça (tubos ondulados com riscos correndo) ----------
/** fios finos de fumaça ao longo de `pts` (da fonte até o nariz), abrindo no meio e fechando nas pontas. `ate` 0..1 = quanto
 *  da trilha já chegou; `t` faz o cheiro correr */
export const Trilha: React.FC<{ id: string; pts: Vec3[]; r?: number; fios?: number; ate?: number; t: number; a?: number; onda?: number; cor?: string; perto?: number; larg?: number }> = ({ id, pts, r = 0.55, fios = 9, ate = 1, t, a = 0.5, onda = 5, cor: c = "#8F7F68", perto = 6, larg = 2.6 }) => {
  const NS = 150;
  // fumaça de verdade: borda macia (some onde o tubo fica de perfil), riscos correndo e sumindo perto do olho — nunca vira faixa chapada
  const m = React.useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uCor: { value: new THREE.Color(c) }, uA: { value: a }, uT: { value: 0 }, uPerto: { value: perto }, uLarg: { value: larg } },
    vertexShader: `uniform float uLarg; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position + normal * uLarg * smoothstep(0.0, 0.42, uv.x), 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCor; uniform float uA; uniform float uT; uniform float uPerto; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ float d = length(vV); float borda = pow(abs(dot(normalize(vN), normalize(vV))), 1.3);
        float x = vUv.x * 46.0 - uT * 3.2; float risco = 0.5 + 0.3 * sin(x + 1.7 * sin(vUv.x * 13.0 + vUv.y * 6.283)) + 0.2 * sin(x * 2.3 + 2.0 * sin(vUv.x * 29.0));
        float pontas = smoothstep(0.0, 0.05, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x)); float longe = smoothstep(uPerto, uPerto * 3.4, d);
        gl_FragColor = vec4(uCor, min(0.7, uA * 1.1 * borda * (0.15 + 1.1 * risco) * pontas * longe)); }`,
  }), [c]);
  m.uniforms.uA.value = a; m.uniforms.uT.value = t; m.uniforms.uPerto.value = perto; m.uniforms.uLarg.value = larg;
  const gs = Array.from({ length: fios }, (_, j) => G(`tr4${id}_${j}_${onda}_${r}_${pts[2][1]}`, () => {
    const base = new THREE.CatmullRomCurve3(pts.map(V)), cs: THREE.Vector3[] = [], rho = onda * (0.25 + 0.75 * hash(j, 5)), f0 = j * 2.4, gira = (hash(j, 7) - 0.5) * 7;
    for (let i = 0; i <= 64; i++) { const u = i / 64, p = base.getPoint(u), tg = base.getTangent(u), e1 = new THREE.Vector3().crossVectors(tg, _Y).normalize(), e2 = new THREE.Vector3().crossVectors(tg, e1), env = Math.sin(Math.PI * u) ** 0.7, an = f0 + gira * u;
      cs.push(p.addScaledVector(e1, env * (rho * Math.cos(an) + 0.5 * Math.sin(u * 19 + j))).addScaledVector(e2, env * (rho * Math.sin(an) + 0.5 * Math.cos(u * 15 + j * 1.7)))); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cs), NS, r * (0.6 + 0.8 * hash(j, 9)), 10, false);
  }));
  React.useLayoutEffect(() => { gs.forEach((g) => g.setDrawRange(0, Math.round(c01(ate) * NS) * 10 * 6)); });
  return <group>{gs.map((g, j) => <mesh key={j} geometry={g} material={m} renderOrder={18} frustumCulled={false} />)}</group>;
};

/** anel de contato (o "sinal" de gosto) deitado na superfície: cresce e some */
export const Anel: React.FC<{ p: Vec3; k: number; r?: number }> = ({ p, k, r = 0.5 }) => (k <= 0 || k >= 1 ? null : (
  <group position={p} rotation={[-Math.PI / 2, 0, 0]} scale={r * (0.25 + 1.1 * k)}>
    <mesh geometry={G("anel", () => new THREE.RingGeometry(0.87, 1, 48))} material={mat(`anel${Math.round(k * 12)}`, () => new THREE.MeshBasicMaterial({ color: "#FFFBEA", transparent: true, opacity: 0.95 * (1 - Math.round(k * 12) / 12), depthWrite: false, side: THREE.DoubleSide }))} renderOrder={22} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <mesh key={i} geometry={G("tic", () => new THREE.PlaneGeometry(0.07, 0.3))} material={mat(`anel${Math.round(k * 12)}`, () => new THREE.MeshBasicMaterial({ color: "#FFFBEA" }))} position={[Math.cos(i * 0.785) * 1.35, Math.sin(i * 0.785) * 1.35, 0]} rotation={[0, 0, i * 0.785 + Math.PI / 2]} renderOrder={22} />)}
  </group>
));
