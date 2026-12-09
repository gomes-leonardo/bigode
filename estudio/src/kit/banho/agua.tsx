// Kit "banho": a ÁGUA e o VAPOR em Three.js, tudo função fechada do quadro (f a 60 fps) + hash da semente.
// Jato: ~2500 "fios" instanciados (cápsula afinada alinhada com a velocidade), gravidade 9,8 m/s², vida 0,9 s, período
// de 90 quadros (divide os 2610 do vídeo: o jato do quadro 0 e o do último quadro estão em fase). ~40 gotas-herói em
// material físico transmissivo (ior 1,33, rugosidade 0,05). Respingos no chão/obstáculo, gotas que escorrem numa
// superfície e vapor em camadas (sprites de ruído pérola 15–35%, período de 435 quadros), nunca um bloco branco.
import React from "react";
import * as THREE from "three";
import type { Cam } from "../nanquim3d";
import type { Vec3 } from "../Planeta3D";
import { COR, G, alinha, bola, c01, hash, mat, mix, pinta, quatCam } from "./base";

export const FPS_B = 60, PER_AGUA = 90, VIDA = 54, PER_VAPOR = 435;
const GR = 9.8;

// ---------- material dos fios: centro céu, borda (fresnel) coral no quente / azul no morno ----------
const VS = `varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.0); vec4 mv = viewMatrix * p; vV = -mv.xyz;
  vN = normalize(mat3(viewMatrix) * mat3(modelMatrix) * mat3(instanceMatrix) * normal); vY = uv.y; gl_Position = projectionMatrix * mv; }`;
const FS = `uniform vec3 uCore; uniform vec3 uEdge; uniform float uA; varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ float fr = 1.0 - abs(dot(normalize(vN), normalize(vV))); vec3 c = mix(uCore, uEdge, smoothstep(0.3, 0.92, fr));
  c += vec3(0.32) * pow(1.0 - fr, 6.0); float tail = mix(0.35, 1.0, smoothstep(0.0, 0.55, vY));
  gl_FragColor = vec4(c, uA * (0.42 + 0.55 * fr) * tail);
  #include <colorspace_fragment>
}`;
const matFio = (k: string) => mat(`fio${k}`, () => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, uniforms: { uCore: { value: new THREE.Color(COR.ceu) }, uEdge: { value: new THREE.Color(COR.coral) }, uA: { value: 1 } } }));
const geoFio = () => G("fioG", () => new THREE.CylinderGeometry(1, 0.42, 1, 7, 1, true));
export const matGotaVidro = () => mat("gotaVidro", () => new THREE.MeshPhysicalMaterial({ color: "#EAF7FF", transmission: 1, ior: 1.33, roughness: 0.05, thickness: 0.012, metalness: 0, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.05, transparent: false }));
export const matGota = () => mat("gotaBrilho", () => new THREE.MeshPhysicalMaterial({ color: COR.ceu, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.88, emissive: new THREE.Color(COR.ceuE), emissiveIntensity: 0.18 }));

/** os 60 furos do chuveiro (disco de raio 0,11 m): 1 + 6 + 12 + 18 + 23, em coordenadas da face (x, z) em m */
export const FUROS: [number, number][] = (() => { const o: [number, number][] = [[0, 0]]; [[6, 0.024], [12, 0.047], [18, 0.07], [23, 0.092]].forEach(([n, r], a) => { for (let i = 0; i < n; i++) { const g = (2 * Math.PI * (i + 0.5 * a)) / n; o.push([r * Math.cos(g), r * Math.sin(g)]); } }); return o; })();

export type JatoP = {
  f: number; cab: Vec3; /** direção do jato (normal da face do chuveiro, para fora) */ dir: Vec3;
  /** fios (≤ 2500) */ n?: number; /** furos ativos (12 → 60 quando "engrossa") */ furos?: number;
  /** 1 = quente (denso, borda coral); 0 = morno (ralo, limpo, borda azul) */ quente?: number;
  /** altura do chão (m) e obstáculo esférico (cabeça) */ chao?: number; obst?: { c: Vec3; r: number } | null;
  vel?: number; abre?: number; /** opacidade geral */ a?: number; herois?: number; respingos?: number;
  /** recorte por profundidade: só desenha o que fica de um lado do plano z = zc (camada da frente/de trás do Palito) */ lado?: "tudo" | "frente" | "tras"; zc?: number;
  semente?: number; /** escala do fio (macro: fios mais curtos e finos) */ escFio?: number;
};
type Traj = { p0: Vec3; v0: Vec3; off: number; sHit: number; hit: Vec3; r: number };
const base = (d: Vec3): [Vec3, Vec3, Vec3] => { const n = new THREE.Vector3(...d).normalize(), a = Math.abs(n.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), u = new THREE.Vector3().crossVectors(a, n).normalize(), w = new THREE.Vector3().crossVectors(n, u); return [[n.x, n.y, n.z], [u.x, u.y, u.z], [w.x, w.y, w.z]]; };
const pos = (t: Traj, s: number): Vec3 => [t.p0[0] + t.v0[0] * s, t.p0[1] + t.v0[1] * s - 0.5 * GR * s * s, t.p0[2] + t.v0[2] * s];
const dentro = (p: Vec3, o: { c: Vec3; r: number }) => (p[0] - o.c[0]) ** 2 + (p[1] - o.c[1]) ** 2 + (p[2] - o.c[2]) ** 2 < o.r * o.r;
const trajetorias = (N: number, cab: Vec3, dir: Vec3, vel: number, abre: number, chao: number, obst: { c: Vec3; r: number } | null, s0: number): Traj[] => {
  const [n, u, w] = base(dir);
  return Array.from({ length: N }, (_, j) => {
    const h = FUROS[j % 60], jx = (hash(j, s0 + 1) - 0.5) * 0.05, jz = (hash(j, s0 + 2) - 0.5) * 0.05;
    const p0: Vec3 = [cab[0] + u[0] * h[0] + w[0] * h[1], cab[1] + u[1] * h[0] + w[1] * h[1], cab[2] + u[2] * h[0] + w[2] * h[1]];
    const ox = h[0] * abre + jx, oz = h[1] * abre + jz, sp = vel * (0.85 + 0.3 * hash(j, s0 + 3));
    const d: Vec3 = [n[0] + u[0] * ox + w[0] * oz, n[1] + u[1] * ox + w[1] * oz, n[2] + u[2] * ox + w[2] * oz], L = Math.hypot(...d);
    const t: Traj = { p0, v0: [(d[0] / L) * sp, (d[1] / L) * sp, (d[2] / L) * sp], off: Math.floor(hash(j, s0 + 4) * PER_AGUA), sHit: VIDA / FPS_B, hit: [0, 0, 0], r: 0.0022 + 0.0016 * hash(j, s0 + 5) };
    const vy = t.v0[1], dy = p0[1] - chao, sF = dy > 0 ? (vy + Math.sqrt(vy * vy + 2 * GR * dy)) / GR : 0;
    let sh = Math.min(sF, t.sHit);
    if (obst) { for (let s = 0.004; s < sh; s += 0.008) if (dentro(pos(t, s), obst)) { let a = s - 0.008, b = s; for (let k = 0; k < 6; k++) { const m = (a + b) / 2; if (dentro(pos(t, m), obst)) b = m; else a = m; } sh = b; break; } }
    t.sHit = sh; t.hit = pos(t, sh); return t;
  });
};

/** o jato do chuveiro: fios + gotas-herói transmissivas + respingos */
export const Jato: React.FC<JatoP> = ({ f, cab, dir, n = 2500, furos = 60, quente = 1, chao = 0, obst = null, vel = 2.3, abre = 2.4, a = 1, herois = 40, respingos = 260, lado = "tudo", zc = 0, semente = 0, escFio = 1 }) => {
  const chave = `${cab.join()}|${dir.join()}|${vel}|${abre}|${chao}|${obst ? obst.c.join() + obst.r : ""}|${semente}`;
  const T = React.useMemo(() => trajetorias(2500, cab, dir, vel, abre, chao, obst, semente), [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  const H = React.useMemo(() => trajetorias(40, cab, dir, vel * 0.95, abre * 0.8, chao, obst, semente + 50), [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  const m = matFio(`${semente}${lado}`); (m.uniforms.uEdge.value as THREE.Color).set(COR.coral).lerp(new THREE.Color(COR.ceuE), 1 - quente); m.uniforms.uA.value = a * mix(0.7, 1, quente);
  const vivos = Math.round(n * mix(0.5, 1, quente));
  const ok = (p: Vec3) => lado === "tudo" || (lado === "frente" ? p[2] > zc : p[2] <= zc);
  const fio = (i: number, o: THREE.Object3D) => {
    const t = T[i]; if (i >= vivos || i % 60 >= furos) { o.scale.set(0, 0, 0); return; }
    const s = ((f + t.off) % PER_AGUA) / FPS_B; if (s >= VIDA / FPS_B || s >= t.sHit) { o.scale.set(0, 0, 0); return; }
    const p = pos(t, s); if (!ok(p)) { o.scale.set(0, 0, 0); return; }
    const vx = t.v0[0], vy = t.v0[1] - GR * s, vz = t.v0[2], sp = Math.hypot(vx, vy, vz), L = escFio * Math.min(0.03 + sp * 0.034, Math.max(0.004, (t.sHit - s) * sp + 0.03));
    const nasce = c01(s / 0.06);
    o.position.set(p[0] - (vx / sp) * L * 0.5, p[1] - (vy / sp) * L * 0.5, p[2] - (vz / sp) * L * 0.5); alinha(o, vx, vy, vz); o.scale.set(t.r * nasce * escFio, L * nasce, t.r * nasce * escFio);
  };
  const heroi = (i: number, o: THREE.Object3D) => {
    const t = H[i]; if (i >= herois) { o.scale.set(0, 0, 0); return; }
    const s = ((f + t.off) % PER_AGUA) / FPS_B; if (s >= VIDA / FPS_B || s >= t.sHit) { o.scale.set(0, 0, 0); return; }
    const p = pos(t, s); if (!ok(p)) { o.scale.set(0, 0, 0); return; }
    const vy = t.v0[1] - GR * s, r = 0.0042 + 0.0042 * hash(i, 77); o.position.set(...p); alinha(o, t.v0[0], vy, t.v0[2]); o.scale.set(r, r * 1.45, r);
  };
  const resp = (k: number, o: THREE.Object3D) => {
    if (vivos < 1) { o.scale.set(0, 0, 0); return; } const j = (k * 37) % vivos, t = T[j]; if (k >= respingos || j % 60 >= furos || t.sHit >= VIDA / FPS_B - 0.01) { o.scale.set(0, 0, 0); return; }
    const s = ((f + t.off) % PER_AGUA) / FPS_B, d = s - t.sHit; if (d < 0 || d > 0.2) { o.scale.set(0, 0, 0); return; }
    const g = hash(k, 91) * 6.283, hv = 0.35 + 0.55 * hash(k, 92), up = 0.5 + 0.7 * hash(k, 93);
    const p: Vec3 = [t.hit[0] + Math.cos(g) * hv * d, t.hit[1] + up * d - 0.5 * GR * d * d + 0.004, t.hit[2] + Math.sin(g) * hv * d]; if (!ok(p)) { o.scale.set(0, 0, 0); return; }
    const r = (0.0016 + 0.0018 * hash(k, 94)) * (1 - d / 0.24) * Math.max(escFio, 0.4); o.position.set(...p); o.scale.set(r, r * 1.3, r);
  };
  return (<>
    <Inst2 g={geoFio()} m={m} n={2500} f={fio} ordem={3} />
    {herois > 0 ? <Inst2 g={bola(16)} m={matGotaVidro()} n={40} f={heroi} ordem={2} /> : null}
    {respingos > 0 ? <Inst2 g={bola(8)} m={matGota()} n={respingos} f={resp} ordem={2} /> : null}
  </>);
};
const Inst2: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; n: number; f: (i: number, o: THREE.Object3D) => void; ordem?: number }> = ({ g, m, n, f, ordem = 0 }) => {
  const a = React.useRef<THREE.InstancedMesh>(null), o = React.useMemo(() => new THREE.Object3D(), []);
  React.useLayoutEffect(() => { const im = a.current; if (!im) return; for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); f(i, o); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; });
  return <instancedMesh ref={a} args={[g, m, n]} frustumCulled={false} renderOrder={ordem} />;
};

// ---------- gotas que escorrem numa superfície plana (pele em close, espelho, azulejo) ----------
export type EscorreP = { t: number; o: Vec3; u: Vec3; d: Vec3; n: Vec3; w: number; h: number; q?: number; r?: number; vel?: number; semente?: number; a?: number; afasta?: number };
/** `o` = canto de cima-esquerda; `u` = direita; `d` = para baixo (no plano); `n` = normal (para fora) */
export const Escorre: React.FC<EscorreP> = ({ t, o, u, d, n, w, h, q = 14, r = 0.004, vel = 1, semente = 0, a = 1, afasta = 0.0015 }) => {
  const gota = (i: number, ob: THREE.Object3D, rastro: boolean) => {
    if (i >= q || a <= 0.01) { ob.scale.set(0, 0, 0); return; }
    const x = (0.05 + 0.9 * hash(i, semente + 1)) * w, rr = r * (0.6 + 0.8 * hash(i, semente + 2)) * a, ritmo = (0.5 + 0.7 * hash(i, semente + 3)) * vel, ph = hash(i, semente + 4) * 5;
    const qq = t * ritmo + ph, deg = Math.floor(qq) + (fr => fr * fr * (3 - 2 * fr))(c01((qq - Math.floor(qq) - 0.45) / 0.55)), passo = h * (0.16 + 0.1 * hash(i, semente + 5));
    const y = ((deg * passo) % (h * 1.15)) - h * 0.08, borda = c01(Math.min(y + h * 0.08, h - y) / (h * 0.1));
    const yy = rastro ? y - passo * 0.45 : y, L = rastro ? passo * 0.9 : rr * 1.5;
    ob.position.set(o[0] + u[0] * x + d[0] * yy + n[0] * afasta, o[1] + u[1] * x + d[1] * yy + n[1] * afasta, o[2] + u[2] * x + d[2] * yy + n[2] * afasta); alinha(ob, d[0], d[1], d[2]);
    const s = rastro ? rr * 0.38 * borda : rr * borda; ob.scale.set(s, rastro ? L * 0.5 * borda : L, s * 0.55);
  };
  return (<>
    <Inst2 g={bola(14)} m={matGota()} n={q} f={(i, ob) => gota(i, ob, false)} ordem={2} />
    <Inst2 g={bola(10)} m={mat("rastro", () => new THREE.MeshPhysicalMaterial({ color: COR.ceu, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.4, depthWrite: false }))} n={q} f={(i, ob) => gota(i, ob, true)} ordem={1} />
  </>);
};

// ---------- vapor em camadas ----------
const texVapor = () => pinta("vaporT", 256, 256, (g, r) => {
  g.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = r() * 70, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.8, q = 34 + r() * 52, rg = g.createRadialGradient(x, y, 0, x, y, q); rg.addColorStop(0, `rgba(255,255,255,${0.16 + r() * 0.14})`); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); }
  const m = g.getImageData(0, 0, 256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const k = (y * 256 + x) * 4, dx = (x - 128) / 128, dy = (y - 128) / 128, e = c01(1 - Math.hypot(dx, dy)); m.data[k + 3] = Math.round(m.data[k + 3] * Math.min(1, e * 2.2)); } g.putImageData(m, 0, 0);
});
const VSV = `attribute float aA; varying vec2 vUv; varying float vA; void main(){ vUv = uv; vA = aA; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`;
const FSV = `uniform sampler2D uT; uniform vec3 uC; varying vec2 vUv; varying float vA; void main(){ vec4 t = texture2D(uT, vUv); gl_FragColor = vec4(uC, t.a * vA);
  #include <colorspace_fragment>
}`;
export type VaporP = { f: number; cam: Cam; c: Vec3; tam: Vec3; n?: number; dens?: number; esc?: number; sobe?: number; semente?: number; cor?: string; ordem?: number };
/** vapor pérola: `n` (≤ 30) sprites de ruído subindo devagar numa caixa `tam` em volta de `c`; `dens` 0–1 */
export const Vapor: React.FC<VaporP> = ({ f, cam, c, tam, n = 30, dens = 1, esc = 1, sobe = 1, semente = 0, cor = COR.perola, ordem = 5 }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null), o = React.useMemo(() => new THREE.Object3D(), []);
  const g = G("vaporG", () => { const p = new THREE.PlaneGeometry(1, 1); p.setAttribute("aA", new THREE.InstancedBufferAttribute(new Float32Array(30), 1)); return p; });
  const m = React.useMemo(() => new THREE.ShaderMaterial({ vertexShader: VSV, fragmentShader: FSV, transparent: true, depthWrite: false, uniforms: { uT: { value: texVapor() }, uC: { value: new THREE.Color(cor) } } }), [cor]);
  const geo = React.useMemo(() => { const p = g.clone(); p.setAttribute("aA", new THREE.InstancedBufferAttribute(new Float32Array(30), 1)); return p; }, [g]);
  const q = quatCam(cam);
  React.useLayoutEffect(() => {
    const im = ref.current; if (!im) return; const aA = geo.getAttribute("aA") as THREE.InstancedBufferAttribute;
    for (let i = 0; i < 30; i++) {
      const fase = ((f / PER_VAPOR + hash(i, semente + 1)) % 1 + 1) % 1, vis = i < n ? Math.sin(Math.PI * fase) ** 1.4 : 0;
      const x = c[0] + (hash(i, semente + 2) - 0.5) * tam[0] + 0.06 * Math.sin((2 * Math.PI * f) / PER_VAPOR * 2 + i), y = c[1] - tam[1] / 2 + fase * tam[1] * sobe, z = c[2] + (hash(i, semente + 3) - 0.5) * tam[2];
      const s = esc * (0.35 + 0.5 * hash(i, semente + 4)) * (0.7 + 0.6 * fase) * Math.max(tam[0], tam[1]) * 0.45;
      o.position.set(x, y, z); o.quaternion.copy(q); o.rotateZ(hash(i, semente + 5) * 6.28 + fase * 0.6); o.scale.set(s, s, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      aA.setX(i, vis * dens * (0.15 + 0.2 * hash(i, semente + 6)) * 2.4);
    }
    im.instanceMatrix.needsUpdate = true; aA.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, m, 30]} frustumCulled={false} renderOrder={ordem} />;
};
