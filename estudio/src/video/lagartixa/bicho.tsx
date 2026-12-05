// Atores do Short "lagartixa": a lagartixa-de-parede (corpo anelado com pele pintada, olho com pupila em fenda, patas
// com dedos em leque, língua, rabo que se solta e rabo novo), a MÃO humana (articulada, sem corpo e sem rosto) e a mão
// com o chinelo. Unidade = centímetro. A lagartixa é modelada no "palco": o chão y = 0 é a superfície em que ela anda
// (parede, teto ou piso), a cabeça aponta para +X. CORAL só na mão; MENTA só nos superpoderes. Three.js puro.
import React from "react";
import * as THREE from "three";
import type { Vec3 } from "../../kit/Planeta3D";
import { G, Inst, Pc, Seg, bola, casca, liso, mat, pinta } from "../mosca/base";
import { Chinelo } from "../mosca/casa";
import { Tubo } from "../cabelo/fio";
import { c01, hash, mix } from "../papel/base";
import { aro, sm, std } from "../pulmoes/base";

export const CORAL = "#FF6B57", CORAL_L = "#FFB3A6", CORAL_S = "#D9432F"; // RESERVADA: só a MÃO (borda de luz, sombra-alerta, etiqueta de perigo)
export const MENTA = "#2FD9A6", MENTA_L = "#A9F7DF", MENTA_S = "#12A67C"; // RESERVADA: só os superpoderes (pelinhos, grude, plano de quebra)
export const PELE = "#E8C6A2", PELE_S = "#C99F7A", UNHA = "#F6E4D0", LINGUA = "#F4B4BF";
export const SEPIA = "#8A7355", TINTA = "#2B1D14";

// ---------- vetores (arrays simples, sem alocar THREE) ----------
type V = Vec3;
export const ad = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const nz = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const xz = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const CIMA: V = [0, 1, 0];
const _m4 = new THREE.Matrix4(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
/** quaternion da base (x, y, z) */
export const quat = (x: V, y: V, z: V) => new THREE.Quaternion().setFromRotationMatrix(_m4.makeBasis(_a.set(...x), _b.set(...y), _c.set(...z)));
/** tabela suave (Catmull-Rom não uniforme) */
const tab = (pts: [number, number][]) => (s: number) => {
  let i = 0; while (i < pts.length - 2 && s > pts[i + 1][0]) i++;
  const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = x1 - x0, u = c01((s - x0) / h), u2 = u * u, u3 = u2 * u;
  const m0 = i > 0 ? (y1 - pts[i - 1][1]) / (x1 - pts[i - 1][0]) : (y1 - y0) / h, m1 = i < pts.length - 2 ? (pts[i + 2][1] - y0) / (pts[i + 2][0] - x0) : (y1 - y0) / h;
  return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * h * m1;
};

// ---------- corpo anelado: seção elíptica com a barriga achatada, reconstruído a cada quadro ----------
export type Anel = { p: V; f: V; w: number; h: number; v: number; /** achatamento da barriga (1 = redondo) */ b?: number };
const BARRIGA = 0.62;
export const Anelado: React.FC<{ aneis: Anel[]; ns?: number; m: THREE.Material; k?: THREE.Material | null; de?: number; ate?: number; sombra?: boolean; ordem?: number }> = ({ aneis, ns = 28, m, k = null, de = 0, ate, sombra = true, ordem = 0 }) => {
  const n = aneis.length;
  const g = React.useMemo(() => {
    const geo = new THREE.BufferGeometry(), nv = n * (ns + 1), idx: number[] = [];
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(nv * 2), 2));
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < ns; j++) { const a = i * (ns + 1) + j, b = a + ns + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    geo.setIndex(idx); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); return geo;
  }, [n, ns]);
  React.useEffect(() => () => g.dispose(), [g]);
  const P = g.attributes.position.array as Float32Array, Nn = g.attributes.normal.array as Float32Array, U = g.attributes.uv.array as Float32Array;
  for (let i = 0; i < n; i++) {
    const r = aneis[i], f = r.f, sd = nz(xz(f, CIMA)), up = xz(sd, f);
    for (let j = 0; j <= ns; j++) {
      const an = -Math.PI / 2 + (j / ns) * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an), hh = r.h * (sa < 0 ? r.b ?? BARRIGA : 1), o = (i * (ns + 1) + j) * 3;
      P[o] = r.p[0] + sd[0] * r.w * ca + up[0] * hh * sa; P[o + 1] = r.p[1] + sd[1] * r.w * ca + up[1] * hh * sa; P[o + 2] = r.p[2] + sd[2] * r.w * ca + up[2] * hh * sa;
      const nx = sd[0] * ca / r.w + up[0] * sa / hh, ny = sd[1] * ca / r.w + up[1] * sa / hh, nzz = sd[2] * ca / r.w + up[2] * sa / hh, nl = Math.hypot(nx, ny, nzz) || 1;
      Nn[o] = nx / nl; Nn[o + 1] = ny / nl; Nn[o + 2] = nzz / nl; const q = (i * (ns + 1) + j) * 2; U[q] = j / ns; U[q + 1] = r.v;
    }
  }
  g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.uv.needsUpdate = true;
  const i0 = Math.max(0, de), i1 = Math.min(n - 1, ate ?? n - 1); g.setDrawRange(i0 * ns * 6, Math.max(0, i1 - i0) * ns * 6);
  return (<><mesh geometry={g} material={m} castShadow={sombra} receiveShadow frustumCulled={false} renderOrder={ordem} />{k ? <mesh geometry={g} material={k} frustumCulled={false} /> : null}</>);
};

// ---------- a pele pintada (u = volta do corpo a partir da barriga, v = do focinho ao rabo) ----------
export const LG = 11.4, S_PESC = 2.0, S_OMBRO = 2.55, S_MEIO = 3.9, S_QUADRIL = 5.55, S_CORTE = 6.7, NR = 92;
const TW = 1024, TH = 2048, py = (s: number) => (s / LG) * TH;
const texPele = () => pinta("lg-pele", TW, TH, (g, r) => {
  const gr = g.createLinearGradient(0, 0, TW, 0); [[0, "#F9EEDF"], [0.15, "#F7E6D4"], [0.27, "#EFD2BD"], [0.4, "#E4C4A8"], [0.5, "#DEBC9E"], [0.6, "#E4C4A8"], [0.73, "#EFD2BD"], [0.85, "#F7E6D4"], [1, "#F9EEDF"]].forEach(([a, c]) => gr.addColorStop(a as number, c as string));
  g.fillStyle = gr; g.fillRect(0, 0, TW, TH);
  // rosado translúcido nas bochechas, no pescoço e nos flancos
  [[0.27, 1.5, 150, 0.3], [0.73, 1.5, 150, 0.3], [0.3, 3.9, 260, 0.3], [0.7, 3.9, 260, 0.3], [0.5, 0.6, 120, 0.16]].forEach(([u, s, q, a]) => { const x = u * TW, y = py(s), rg = g.createRadialGradient(x, y, 0, x, y, q); rg.addColorStop(0, `rgba(238,160,146,${a * 0.75})`); rg.addColorStop(1, "rgba(240,150,138,0)"); g.fillStyle = rg; g.fillRect(x - q, y - q, 2 * q, 2 * q); });
  // faixas escuras em V no dorso e anéis no rabo
  for (let b = 0; b < 13; b++) { const s = b < 6 ? 2.3 + b * 0.72 : 6.9 + (b - 6) * 0.62, y0 = py(s), forte = b < 6 ? 0.16 : 0.24; g.strokeStyle = `rgba(128,88,60,${forte})`; g.lineWidth = b < 6 ? 46 : 38; g.lineCap = "round"; g.beginPath();
    for (let x = 0.2 * TW; x <= 0.8 * TW; x += 16) { const d = Math.abs(x / TW - 0.5) * 2, y = y0 + (b < 6 ? 70 * d : 0) + 14 * Math.sin(x * 0.05 + b); if (x === 0.2 * TW) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
  // manchas e tubérculos
  for (let i = 0; i < 520; i++) { const x = (0.18 + r() * 0.64) * TW, y = r() * TH, a = 8 + r() * 30; g.fillStyle = `rgba(${r() < 0.7 ? "140,98,68" : "250,232,210"},${0.07 + r() * 0.16})`; g.beginPath(); g.ellipse(x, y, a, a * (0.5 + r() * 0.5), r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 2600; i++) { const x = (0.16 + r() * 0.68) * TW, y = py(1.7) + r() * (TH - py(1.7)), a = 1.4 + r() * 2.2; g.fillStyle = "rgba(255,244,226,0.34)"; g.beginPath(); g.arc(x, y, a, 0, 7); g.fill(); g.fillStyle = "rgba(120,84,58,0.12)"; g.beginPath(); g.arc(x + a * 0.5, y + a * 0.6, a * 0.8, 0, 7); g.fill(); }
  // escamas miúdas (pontilhado) no corpo todo
  for (let i = 0; i < 16000; i++) { g.fillStyle = r() < 0.5 ? "rgba(120,86,60,0.10)" : "rgba(255,246,230,0.16)"; g.fillRect(r() * TW, r() * TH, 2 + r() * 3, 2 + r() * 3); }
  // boca (linha escura dos dois lados, fecha no focinho), queixo claro, narinas e ouvidos
  const boca = (u: number, sinal: number) => { g.strokeStyle = "rgba(92,58,40,0.9)"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(u * TW + sinal * 40, py(0.02)); g.bezierCurveTo(u * TW + sinal * 10, py(0.5), u * TW - sinal * 6, py(1.1), u * TW + sinal * 22, py(1.62)); g.stroke();
    g.strokeStyle = "rgba(255,240,224,0.55)"; g.lineWidth = 5; g.beginPath(); g.moveTo(u * TW + sinal * 40 - sinal * 9, py(0.06)); g.bezierCurveTo(u * TW + sinal * 1, py(0.5), u * TW - sinal * 15, py(1.1), u * TW + sinal * 13, py(1.6)); g.stroke(); };
  boca(0.2, 1); boca(0.8, -1);
  [0.43, 0.57].forEach((u) => { g.fillStyle = "rgba(70,44,30,0.9)"; g.beginPath(); g.ellipse(u * TW, py(0.2), 13, 7, 0, 0, 7); g.fill(); });
  [0.3, 0.7].forEach((u) => { g.fillStyle = "rgba(80,50,36,0.75)"; g.beginPath(); g.ellipse(u * TW, py(1.86), 15, 11, 0, 0, 7); g.fill(); });
});
const texRelevo = () => pinta("lg-relevo", 512, 1024, (g, r) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 5200; i++) { const x = (0.14 + r() * 0.72) * 512, y = 90 + r() * 934, a = 1 + r() * 1.8; g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.3})`; g.beginPath(); g.arc(x, y, a, 0, 7); g.fill(); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(r() * 512, r() * 1024, 2, 2); }
}, false, false);
/** rabo regenerado: mais liso e de outra cor (cinza-rosado uniforme, sem anéis nem tubérculos) */
const texNovo = () => pinta("lg-novo", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 256, 0); [[0, "#F1DFD0"], [0.25, "#D9B7A6"], [0.5, "#CDA896"], [0.75, "#D9B7A6"], [1, "#F1DFD0"]].forEach(([a, c]) => gr.addColorStop(a as number, c as string)); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 70; i++) { const x = r() * 256; g.strokeStyle = `rgba(150,110,96,${0.05 + r() * 0.1})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + r() * 12 - 6, 512); g.stroke(); }
});
const mPeleG = () => mat("lg-mpele", () => new THREE.MeshStandardMaterial({ map: texPele(), bumpMap: texRelevo(), bumpScale: 1.4, roughness: 0.5, emissive: new THREE.Color("#F0A894"), emissiveIntensity: 0.06 }));
const mNovo = () => mat("lg-mnovo", () => new THREE.MeshStandardMaterial({ map: texNovo(), roughness: 0.3, emissive: new THREE.Color("#F0A894"), emissiveIntensity: 0.1 }));
const mMembro = () => std("lg-membro", "#E6C0A6", 0.55, { emissive: new THREE.Color("#F0A894"), emissiveIntensity: 0.1 });
const mAlmofada = () => std("lg-almofada", "#F3DCC8", 0.5);
export const mMenta = (e = 0.85) => mat(`lg-menta${e}`, () => new THREE.MeshStandardMaterial({ color: MENTA, roughness: 0.35, emissive: new THREE.Color(MENTA), emissiveIntensity: e }));
export const haloMenta = (a = 0.22) => mat(`lg-haloM${a}`, () => new THREE.MeshBasicMaterial({ color: MENTA, transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending }));

// ---------- o olho: sem pálpebra, lente transparente, pupila vertical em fenda (shader; polo +Y = para fora) ----------
const mOlho = (id: string) => mat(`lg-olho-${id}`, () => new THREE.ShaderMaterial({
  uniforms: { uPup: { value: 0.3 }, uLuz: { value: new THREE.Vector3(0.3, 0.8, 0.5) }, uBrilho: { value: 1 }, uRef: { value: new THREE.Vector4(0, 0, 0.3, 0) }, uSujo: { value: 0 },
    uC1: { value: new THREE.Color("#B48A55") }, uC2: { value: new THREE.Color("#F1DDAA") }, uVeia: { value: new THREE.Color("#5E3D22") }, uPreto: { value: new THREE.Color("#120C09") }, uClaro: { value: new THREE.Color("#FFF3D2") }, uCoral: { value: new THREE.Color(CORAL) }, uSombra: { value: new THREE.Color("#3A2A22") } },
  vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uPup; uniform vec3 uLuz; uniform float uBrilho; uniform vec4 uRef; uniform float uSujo; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uVeia; uniform vec3 uPreto; uniform vec3 uClaro; uniform vec3 uCoral; uniform vec3 uSombra;
  varying vec3 vP; varying vec3 vN; varying vec3 vV;
  float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y); }
  void main(){ vec3 p = normalize(vP); vec2 q = p.xz; float rr = length(q);
    float fib = nn(q * 5.0) * 0.55 + nn(q * 13.0 + 4.0) * 0.45; vec3 col = mix(uC1, uC2, fib);
    float v1 = nn(q * 8.0 + 3.0), v2 = nn(q * 15.0 + 9.0); float veia = max(1.0 - smoothstep(0.0, 0.04, abs(v1 - 0.5)), 0.6 * (1.0 - smoothstep(0.0, 0.05, abs(v2 - 0.5))));
    col = mix(col, uVeia, 0.6 * veia); col *= mix(1.0, 0.45, smoothstep(0.74, 0.99, rr));
    float a = uPup * 0.34 * (1.0 + 0.2 * sin(q.y * 24.0) * (1.0 - uPup)) + 0.014; float d = (q.x * q.x) / (a * a) + (q.y * q.y) / (0.62 * 0.62);
    float pup = (1.0 - smoothstep(0.8, 1.0, d)) * step(0.0, p.y);
    col = mix(col, uClaro, 0.55 * (1.0 - smoothstep(1.0, 1.7, d)) * step(0.0, p.y)); col = mix(col, uPreto, pup);
    vec3 Nn = normalize(vN), V = normalize(vV), L = normalize((viewMatrix * vec4(uLuz, 0.0)).xyz);
    col *= 0.66 + 0.34 * max(dot(Nn, L), 0.0);
    if (uRef.w > 0.001) { vec2 r = (q - uRef.xy) / uRef.z; r = vec2(r.x * 0.82 - r.y * 0.57, r.x * 0.57 + r.y * 0.82);
      float sd = length(max(abs(r) - vec2(0.26, 0.74), 0.0)) - 0.2; float m = 1.0 - smoothstep(-0.03, 0.05, sd);
      col = mix(col, uSombra, 0.8 * m * uRef.w); col = mix(col, uCoral, 0.9 * uRef.w * (1.0 - smoothstep(0.0, 0.1, abs(sd)))); }
    vec3 H = normalize(L + V); float s1 = pow(max(dot(Nn, H), 0.0), 40.0);
    float cat = 1.0 - smoothstep(0.085, 0.12, length(q - vec2(0.27, 0.36))), cat2 = 1.0 - smoothstep(0.03, 0.05, length(q - vec2(0.42, 0.14)));
    col = mix(col, uClaro, uBrilho * max(cat, 0.8 * cat2)); col += uBrilho * uClaro * (0.5 * smoothstep(0.4, 0.8, s1) + 0.12 * (1.0 - smoothstep(0.1, 0.34, length(q - vec2(0.27, 0.36)))));
    float fr = pow(1.0 - max(dot(Nn, V), 0.0), 2.5); col = mix(col, uClaro, 0.3 * fr * (0.35 + 0.65 * uBrilho));
    col = mix(col, col * 0.8 + vec3(0.09, 0.075, 0.05), uSujo);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }` }));
export type OlhoP = { /** largura da fenda: 0,12 = risco fino … 1 = dilatada */ pupila?: number; /** brilho do reflexo da lâmpada (0..1) */ brilho?: number; /** reflexo da mão no olho: [x, y, tamanho, força] no plano do olho (−1..1) */ reflexo?: [number, number, number, number]; /** olho empoeirado (0..1) */ sujo?: number };

// ---------- pose e espinha ----------
export type Pose = {
  /** fase da ondulação da corrida (rad) e amplitude (0..1) */ onda?: number; amp?: number;
  /** curvatura do corpo (rad; + vira a cabeça para a esquerda, −Z) */ curva?: number; /** giro só da cabeça (rad) */ olha?: number; /** cabeça erguida (cm) */ ergue?: number;
  /** rabo enrolado (rad) e esticado pela mão (0..1) */ rabo?: number; estica?: number;
  /** ciclo do passo (voltas) e quanto anda (0 = parada … 1 = corrida) */ passo?: number; anda?: number; /** leque dos dedos (1 = aberto) */ abre?: number; /** corpo colado à superfície (0..1) */ agacha?: number;
};
const fW = tab([[0, 0.05], [0.05, 0.2], [0.16, 0.31], [0.45, 0.43], [0.95, 0.6], [1.42, 0.69], [1.95, 0.5], [2.5, 0.62], [3.8, 0.82], [5.0, 0.68], [5.7, 0.5], [6.4, 0.41], [7.5, 0.35], [9, 0.24], [10.5, 0.11], [LG, 0.015]]);
const fH = tab([[0, 0.05], [0.05, 0.16], [0.16, 0.25], [0.45, 0.33], [0.95, 0.43], [1.42, 0.47], [1.95, 0.36], [2.5, 0.4], [3.8, 0.47], [5.0, 0.42], [5.7, 0.36], [6.4, 0.33], [7.5, 0.29], [9, 0.2], [10.5, 0.1], [LG, 0.015]]);
const fLift = tab([[0, 0.44], [1.2, 0.4], [2.0, 0.27], [2.7, 0.13], [3.9, 0.06], [5.5, 0.08], [6.7, 0.05], [9, 0.02], [LG, 0]]);
const SS = Array.from({ length: NR }, (_, i) => LG * (i / (NR - 1)) ** 1.12);
export const I_CORTE = SS.findIndex((s) => s >= S_CORTE);
const I_MEIO = SS.findIndex((s) => s >= S_MEIO);
export type Espinha = { an: Anel[]; em: (s: number) => { p: V; f: V; sd: V; w: number; h: number } };
/** `novo` > 0: do corte para trás é o rabo regenerado (mais curto e roliço), crescido até a fração `novo` */
export const espinha = (o: Pose = {}, novo = -1): Espinha => {
  const { onda = 0, amp = 0, curva = 0, olha = 0, ergue = 0, rabo = 0, estica = 0, agacha = 0 } = o;
  const th = SS.map((s) => {
    const noRabo = s > S_CORTE, ur = noRabo ? (s - S_CORTE) / (LG - S_CORTE) : 0;
    return amp * (0.1 + 0.045 * Math.abs(s - S_MEIO) + 0.32 * ur) * Math.sin(onda - 1.15 * s) * (1 - 0.85 * estica * (noRabo ? 1 : 0)) + curva * Math.max(-1, Math.min(1, (S_MEIO - s) / 3.5)) + olha * sm(S_PESC + 0.5, S_PESC - 0.4, s) + rabo * ur ** 1.4 * (1 - estica);
  });
  const ps: V[] = SS.map(() => [0, 0, 0]);
  const passoS = (i: number) => { const ds = SS[i] - SS[i - 1]; if (SS[i] <= S_CORTE) return ds; return ds * (novo >= 0 ? 0.8 * Math.max(0.02, novo) : 1 + 0.14 * estica); };
  for (let i = I_MEIO + 1; i < NR; i++) { const t = (th[i] + th[i - 1]) / 2, ds = passoS(i); ps[i] = [ps[i - 1][0] - Math.cos(t) * ds, 0, ps[i - 1][2] + Math.sin(t) * ds]; }
  for (let i = I_MEIO - 1; i >= 0; i--) { const t = (th[i] + th[i + 1]) / 2, ds = SS[i + 1] - SS[i]; ps[i] = [ps[i + 1][0] + Math.cos(t) * ds, 0, ps[i + 1][2] - Math.sin(t) * ds]; }
  const wC = fW(S_CORTE), hC = fH(S_CORTE);
  const an: Anel[] = SS.map((s, i) => {
    let w = fW(s), h = fH(s);
    if (novo >= 0 && s > S_CORTE) { const u = (s - S_CORTE) / (LG - S_CORTE), k = (1 - u) ** 0.75 * (0.55 + 0.45 * novo) * sm(0, 0.12, novo); w = Math.max(0.012, wC * k * 1.02); h = Math.max(0.012, hC * k * 1.04); }
    const b = mix(0.9, BARRIGA, sm(1.5, 2.7, s)), y = h * b + fLift(s) * (1 - 0.7 * agacha) + ergue * sm(S_PESC + 0.9, 0.4, s);
    return { p: [ps[i][0], y, ps[i][2]], f: [Math.cos(th[i]), 0, -Math.sin(th[i])], w, h, v: 1 - s / LG, b };
  });
  const em = (s: number) => { let i = 0; while (i < NR - 2 && SS[i + 1] < s) i++; const u = c01((s - SS[i]) / (SS[i + 1] - SS[i])), a = an[i], b = an[i + 1], f = nz([mix(a.f[0], b.f[0], u), 0, mix(a.f[2], b.f[2], u)]);
    return { p: [mix(a.p[0], b.p[0], u), mix(a.p[1], b.p[1], u), mix(a.p[2], b.p[2], u)] as V, f, sd: nz(xz(f, CIMA)), w: mix(a.w, b.w, u), h: mix(a.h, b.h, u) }; };
  return { an, em };
};
/** onde fica o olho (centro, eixo para fora e eixo da fenda) no referencial da lagartixa; lado +1 = direito (+Z) */
export const olhoEm = (e: Espinha, lado: number) => { const q = e.em(1.2), o = nz(ad(ad([0, 0.42, 0], q.sd, lado * 0.86), q.f, 0.28)), c = ad(ad(q.p, q.sd, lado * q.w * 0.6), CIMA, q.h * 0.5), l = nz(ad(CIMA, o, -o[1])); return { c, o, l, r: 0.31 }; };

// ---------- a lagartixa ----------
const PATAS: { s: number; lado: number; frente: boolean; fase: number }[] = [{ s: S_OMBRO, lado: 1, frente: true, fase: 0 }, { s: S_OMBRO, lado: -1, frente: true, fase: 0.5 }, { s: S_QUADRIL, lado: 1, frente: false, fase: 0.5 }, { s: S_QUADRIL, lado: -1, frente: false, fase: 0 }];
const fr1 = (x: number) => x - Math.floor(x);
export type LagartixaP = {
  pose?: Pose; olho?: OlhoP; id?: string; /** contorno de nanquim (cm) */ tinta?: number;
  /** "sem" = rabo solto (só o toco); número 0..1 = rabo novo crescendo */ rabo?: "inteiro" | "sem" | number;
  /** linha menta do plano de quebra na base do rabo (0..1) */ linha?: number; /** broto menta no toco (0..1) */ broto?: number;
  /** almofadas dos dedos acesas em menta (0..1) */ menta?: number; /** direção da luz (para o olho) */ luz?: Vec3;
  /** língua: k = quanto saiu (0..1); alvo "focinho" (lambe) ou "olho" (limpa o olho direito; varre −1..1) */ lingua?: { k: number; alvo?: "focinho" | "olho"; varre?: number };
  /** patas correndo no vazio (0..1): os pés não tocam a superfície */ vazio?: number; /** só os olhos brilham (plano escuro): 0..1 */ escuro?: number;
};
export const Lagartixa: React.FC<LagartixaP> = ({ pose = {}, olho = {}, id = "a", tinta = 0.022, rabo = "inteiro", linha = 0, broto = 0, menta = 0, luz = [0.3, 0.8, 0.5], lingua, vazio = 0, escuro = 0 }) => {
  const novo = typeof rabo === "number" ? rabo : -1, e = React.useMemo(() => espinha(pose, novo), [JSON.stringify(pose), novo]), k = tinta > 0 ? casca(tinta) : null;
  const { passo = 0, anda = 0, abre = 1 } = pose, mo = mOlho(id), u = mo.uniforms;
  u.uPup.value = olho.pupila ?? 0.3; u.uBrilho.value = olho.brilho ?? 1; u.uSujo.value = olho.sujo ?? 0; u.uLuz.value.set(...luz); const rf = olho.reflexo ?? [0, 0, 0.3, 0]; u.uRef.value.set(...rf);
  const corte = e.an[I_CORTE], mb = mMembro(), pad = menta > 0.02 ? mMenta(0.4 + 0.6 * menta) : mAlmofada();
  return (
    <group>
      <Anelado aneis={e.an} m={mPeleG()} k={k} ate={rabo === "inteiro" ? undefined : I_CORTE} />
      {novo >= 0 ? <Anelado aneis={e.an} m={mNovo()} k={k} de={I_CORTE} ns={20} /> : null}
      {rabo === "sem" ? <Pc g={bola(16)} m={std("lg-toco", "#E7A9A0", 0.6)} k={k} p={corte.p} r={[0, Math.atan2(-corte.f[2], corte.f[0]), 0]} s={[0.07, corte.h * 0.82, corte.w * 0.9]} sombra={false} /> : null}
      {linha > 0.01 ? <group position={[corte.p[0], corte.p[1] - corte.h * 0.16, corte.p[2]]} rotation={[0, Math.atan2(-corte.f[2], corte.f[0]) + Math.PI / 2, 0]} scale={[corte.w * 1.06, corte.h * 0.86, 1]}>
        <mesh geometry={G("lg-anel", () => new THREE.TorusGeometry(1, 0.075, 10, 40))} material={mMenta(1)} scale={[1, 1, 0.9]} /><mesh geometry={G("lg-anelH", () => new THREE.TorusGeometry(1, 0.26, 10, 40))} material={haloMenta(0.3 * linha)} />
      </group> : null}
      {broto > 0.01 ? <group position={ad(corte.p, corte.f, -0.1 - 0.25 * broto)}><Pc g={bola(16)} m={mMenta(1)} s={[0.12 + 0.3 * broto, 0.1 + 0.16 * broto, 0.1 + 0.16 * broto]} r={[0, Math.atan2(-corte.f[2], corte.f[0]), 0]} sombra={false} /><Pc g={bola(14)} m={haloMenta(0.2)} s={0.3 + 0.28 * broto} sombra={false} ordem={3} /></group> : null}
      {/* olhos */}
      {[1, -1].map((lado) => { const o = olhoEm(e, lado), q = quat(xz(o.o, o.l), o.o, o.l); return (
        <group key={lado} position={o.c} quaternion={q}>
          <mesh geometry={G("lg-olhoG", () => new THREE.SphereGeometry(1, 48, 32))} material={mo} scale={o.r} />
          {tinta > 0 ? <mesh geometry={bola(24)} material={casca(tinta * 0.9)} scale={o.r} /> : null}
          <mesh geometry={G("lg-aro", () => new THREE.TorusGeometry(1, 0.2, 10, 36))} material={mb} rotation={[Math.PI / 2, 0, 0]} position={[0, o.r * 0.1, 0]} scale={o.r * 1.0} castShadow />
          {escuro > 0.01 ? <mesh geometry={bola(14)} material={mat("lg-olhoBrilho", () => new THREE.MeshBasicMaterial({ color: "#FFE9B0", transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending }))} scale={o.r * (1.08 + 0.12 * escuro)} renderOrder={4} /> : null}
        </group>); })}
      {/* patas: ombro → cotovelo → pé, cinco dedos em leque com almofada */}
      {PATAS.map((pt, i) => {
        const q = e.em(pt.s), ph = fr1(passo + pt.fase), A = 0.6 * anda, B = 0.32 * anda, x = ph < 0.5 ? A * (1 - 4 * ph) : A * (-1 + 4 * (ph - 0.5)), dy = ph < 0.5 ? 0 : B * Math.sin(Math.PI * (ph - 0.5) * 2);
        const ombro = ad(ad(q.p, q.sd, pt.lado * q.w * 0.78), CIMA, -0.05), base = ad(ad([q.p[0], 0, q.p[2]], q.f, (pt.frente ? 0.58 : -0.32) + x), q.sd, pt.lado * (q.w + (pt.frente ? 0.92 : 1.0)));
        const pe: V = [base[0], 0.045 + dy + vazio * (0.5 + 0.25 * Math.sin(passo * 6.283 + i)), base[2]], d = Math.hypot(pe[0] - ombro[0], pe[1] - ombro[1], pe[2] - ombro[2]);
        const n = nz(ad(ad(CIMA, q.f, pt.frente ? -0.4 : 0.5), q.sd, pt.lado * 0.3)), cot = ad([(ombro[0] + pe[0]) / 2, (ombro[1] + pe[1]) / 2, (ombro[2] + pe[2]) / 2], n, Math.sqrt(Math.max(0.03, 0.72 * 0.72 - (d / 2) ** 2)));
        const be = pt.frente ? 0.5 : 1.3, ax = nz(ad([q.f[0] * Math.cos(be), 0, q.f[2] * Math.cos(be)], q.sd, pt.lado * Math.sin(be))), pp = xz(CIMA, ax), leque = abre * (1 - 0.5 * (dy / (B || 1))) * (1 - 0.4 * vazio);
        return (<group key={i}>
          <Seg a={ombro} b={cot} r={0.19} r2={0.14} m={mb} k={k} /><Seg a={cot} b={pe} r={0.14} r2={0.1} m={mb} k={k} />
          <Pc g={bola(12)} m={mb} k={k} p={pe} s={[0.17, 0.09, 0.17]} />
          {[0, 1, 2, 3, 4].map((j) => { const a = (j - 2) * 0.6 * leque, dd = ad([ax[0] * Math.cos(a), 0, ax[2] * Math.cos(a)], pp, Math.sin(a)), lt = [0.33, 0.42, 0.46, 0.42, 0.34][j], tip = ad(pe, dd, lt), md = ad(pe, dd, lt * 0.74);
            return (<group key={j}><Seg a={pe} b={tip} r={0.05} r2={0.045} m={mb} k={k} junta={false} /><Pc g={bola(12)} m={pad} k={menta > 0.02 ? null : k} p={[md[0], pe[1] - 0.005, md[2]]} r={[0, Math.atan2(-dd[2], dd[0]), 0]} s={[0.19, 0.055, 0.115]} />
              {menta > 0.02 ? <Pc g={bola(10)} m={haloMenta(0.22)} p={[md[0], pe[1], md[2]]} s={0.22 + 0.2 * menta} sombra={false} ordem={3} /> : null}</group>); })}
        </group>);
      })}
      {lingua && lingua.k > 0.01 ? <Lingua e={e} {...lingua} /> : null}
    </group>
  );
};
const Lingua: React.FC<{ e: Espinha; k: number; alvo?: "focinho" | "olho"; varre?: number }> = ({ e, k, alvo = "focinho", varre = 0 }) => {
  const pts = React.useMemo(() => {
    const c = new THREE.CubicBezierCurve3(), V3 = (p: V) => new THREE.Vector3(...p);
    if (alvo === "focinho") { const b = e.em(0.12), t = e.em(0.42); const b0 = ad(b.p, CIMA, -0.06); c.v0 = V3(b0); c.v1 = V3(ad(b0, b.f, 0.6)); c.v2 = V3(ad(ad(b0, b.f, 0.55), CIMA, 0.5)); c.v3 = V3(ad(ad(t.p, CIMA, t.h + 0.07), t.sd, 0.3 * varre)); }
    else { const b = e.em(0.45), o = olhoEm(e, 1), b0 = ad(ad(b.p, b.sd, b.w * 0.85), CIMA, -0.08), fim = ad(ad(o.c, o.o, o.r * 0.97), o.l, o.r * 0.75 * varre); c.v0 = V3(b0); c.v1 = V3(ad(ad(b0, b.sd, 0.75), b.f, 0.25)); c.v2 = V3(ad(ad(fim, o.o, 0.45), b.sd, 0.25)); c.v3 = V3(fim); }
    return c.getPoints(22).map((p) => p.toArray() as V);
  }, [e, alvo, varre]);
  return <Tubo pts={pts} r={(u) => 0.085 + 0.05 * Math.sin(Math.PI * Math.min(1, u * 1.05)) + 0.03 * u} ns={10} m={std("lg-lingua", LINGUA, 0.35)} k={casca(0.014)} ate={c01(k)} />;
};

/** o rabo solto: mesma pele do rabo, continua se mexendo sozinho (fase) */
export const RaboSolto: React.FC<{ fase: number; enrola?: number; forca?: number; tinta?: number; faiscas?: number; t?: number; /** "ponta": a ponta fica na origem (presa nos dedos) */ preso?: "base" | "ponta" }> = ({ fase, enrola = 0.6, forca = 1, tinta = 0.022, faiscas = 0, t = 0, preso = "base" }) => {
  const an = React.useMemo(() => {
    const out: Anel[] = []; let p: V = [0, 0, 0], thA = 0;
    for (let i = I_CORTE; i < NR; i++) { const s = SS[i], u = (s - S_CORTE) / (LG - S_CORTE), th = enrola * u ** 1.2 + forca * (0.25 + 0.75 * u) * 0.95 * Math.sin(fase - 4.2 * u), w = fW(s), h = fH(s);
      if (i > I_CORTE) { const tm = (th + thA) / 2, ds = SS[i] - SS[i - 1]; p = [p[0] - Math.cos(tm) * ds, 0, p[2] + Math.sin(tm) * ds]; } thA = th;
      out.push({ p: [p[0], h * BARRIGA + 0.02, p[2]], f: [Math.cos(th), 0, -Math.sin(th)], w, h, v: 1 - s / LG }); }
    if (preso === "ponta") { const u = out[out.length - 1].p, dx = u[0], dz = u[2]; out.forEach((r) => { r.p = [r.p[0] - dx, r.p[1], r.p[2] - dz]; }); }
    return out;
  }, [fase, enrola, forca, preso]);
  const a0 = an[0];
  return (<group>
    <Anelado aneis={an} m={mPeleG()} k={tinta > 0 ? casca(tinta) : null} />
    <Pc g={bola(16)} m={std("lg-toco", "#E7A9A0", 0.6)} k={tinta > 0 ? casca(tinta) : null} p={a0.p} r={[0, Math.atan2(-a0.f[2], a0.f[0]), 0]} s={[0.07, a0.h * 0.82, a0.w * 0.9]} sombra={false} />
    {faiscas > 0.01 ? <Inst g={bola(8)} m={mMenta(1)} n={14} sombra={false} f={(i, o) => { const j = Math.min(an.length - 1, 1 + Math.floor(hash(i, 3) * (an.length - 2))), r = an[j], pis = c01(Math.sin(t * 11 + i * 2.4) * 0.5 + 0.5) ** 3 * faiscas; o.position.set(r.p[0], r.p[1] + r.h * 0.9, r.p[2] + (hash(i, 5) - 0.5) * r.w); o.scale.setScalar(0.02 + 0.07 * pis); }} /> : null}
    {faiscas > 0.01 ? <Inst g={bola(8)} m={haloMenta(0.3)} n={14} sombra={false} ordem={3} f={(i, o) => { const j = Math.min(an.length - 1, 1 + Math.floor(hash(i, 3) * (an.length - 2))), r = an[j], pis = c01(Math.sin(t * 11 + i * 2.4) * 0.5 + 0.5) ** 3 * faiscas; o.position.set(r.p[0], r.p[1] + r.h * 0.9, r.p[2] + (hash(i, 5) - 0.5) * r.w); o.scale.setScalar(0.24 * pis); }} /> : null}
  </group>);
};
/** comprimento do rabo solto (cm) */
export const L_RABO = LG - S_CORTE;

// ---------- a MÃO (sem corpo, sem rosto): pele bege com borda de luz CORAL ----------
const mPele = () => std("lg-mao", PELE, 0.72), rim = () => aro(2.1, 0.95, CORAL), mUnha = () => std("lg-unha", UNHA, 0.35);
const Carne: React.FC<{ a: V; b: V; r: number; r2?: number; fan?: number; junta?: boolean }> = ({ a, b, r, r2 = r, fan = 0, junta = true }) => fan > 0
  ? <Seg a={a} b={b} r={r} r2={r2} m={liso(PELE_S, fan)} junta={junta} sombra={false} />
  : (<><Seg a={a} b={b} r={r} r2={r2} m={mPele()} k={casca(0.07)} junta={junta} /><Seg a={a} b={b} r={r * 1.005} r2={r2 * 1.005} m={rim()} junta={junta} sombra={false} /></>);
const Massa: React.FC<{ p: V; s: V; r?: V; fan?: number }> = ({ p, s, r, fan = 0 }) => fan > 0 ? <Pc g={bola(20)} m={liso(PELE_S, fan)} p={p} s={s} r={r} sombra={false} /> : (<><Pc g={bola(24)} m={mPele()} k={casca(0.07)} p={p} s={s} r={r} /><Pc g={bola(24)} m={rim()} p={p} s={s} r={r} sombra={false} /></>);
const DEDOS: { b: V; l: [number, number, number]; r: number; yaw: number }[] = [
  { b: [4.4, 0, -3.2], l: [3.9, 2.4, 2.1], r: 0.95, yaw: -0.14 }, { b: [4.9, 0.1, -1.05], l: [4.4, 2.8, 2.3], r: 0.98, yaw: -0.04 },
  { b: [4.7, 0, 1.15], l: [4.1, 2.6, 2.2], r: 0.93, yaw: 0.06 }, { b: [4.1, -0.1, 3.15], l: [3.2, 2.0, 1.9], r: 0.82, yaw: 0.18 },
];
/** mão aberta/fechando: dedos para +X, dorso para +Y, palma para −Y, polegar do lado −Z. `fecha` 0..1 (número ou por dedo: polegar, indicador…mínimo) */
export const Mao: React.FC<{ fecha?: number | number[]; fan?: number; braco?: number }> = ({ fecha = 0, fan = 0, braco = 46 }) => {
  const fc = (i: number) => (typeof fecha === "number" ? fecha : fecha[i] ?? 0);
  return (<group>
    <Massa p={[0, 0, 0]} s={[5.1, 1.75, 4.7]} fan={fan} /><Massa p={[-1.6, -0.7, -3.2]} s={[3.1, 1.5, 2.1]} r={[0, 0.5, 0]} fan={fan} /><Massa p={[3.6, 0.25, 0]} s={[1.9, 1.45, 4.5]} fan={fan} />
    <Carne a={[-4.3, 0.1, 0]} b={[-4.3 - braco, 3 + braco * 0.1, 1]} r={3.0} r2={4.3} fan={fan} />
    {DEDOS.map((d, i) => { const f = fc(i + 1), cs = [0.1 + 1.15 * f, 0.12 + 1.5 * f, 0.1 + 1.05 * f]; let a = 0, p = d.b; const seg: React.ReactNode[] = [];
      d.l.forEach((L, j) => { a += cs[j]; const dir: V = [Math.cos(a) * Math.cos(d.yaw), -Math.sin(a), Math.cos(a) * Math.sin(d.yaw)], q = ad(p, dir, L), rr = d.r * (1 - 0.08 * j);
        seg.push(<Carne key={j} a={p} b={q} r={rr} r2={rr * 0.93} fan={fan} />);
        if (j === 2) { seg.push(<Massa key="p" p={q} s={[rr * 0.92, rr * 0.92, rr * 0.92]} fan={fan} />); if (!fan) seg.push(<Pc key="u" g={bola(14)} m={mUnha()} k={casca(0.04)} p={ad(ad(p, dir, L * 0.62), [Math.sin(a) * Math.cos(d.yaw), Math.cos(a), Math.sin(a) * Math.sin(d.yaw)], rr * 0.7)} r={[0, -d.yaw, -a]} s={[rr * 0.8, rr * 0.3, rr * 0.7]} sombra={false} />); }
        p = q; });
      return <group key={i}>{seg}</group>; })}
    {(() => { const f = fc(0), yaw = -0.95 + 0.75 * f, cs = [0.2 + 0.35 * f, 0.25 + 0.7 * f]; let a = 0, p: V = [-0.6, -0.5, -4.3]; const seg: React.ReactNode[] = [];
      [3.6, 3.0].forEach((L, j) => { a += cs[j]; const dir: V = [Math.cos(a) * Math.cos(yaw), -Math.sin(a), Math.cos(a) * Math.sin(yaw)], q = ad(p, dir, L), rr = 1.2 - 0.15 * j; seg.push(<Carne key={j} a={p} b={q} r={rr} r2={rr * 0.9} fan={fan} />);
        if (j === 1) { seg.push(<Massa key="p" p={q} s={[rr * 0.9, rr * 0.9, rr * 0.9]} fan={fan} />); if (!fan) seg.push(<Pc key="u" g={bola(14)} m={mUnha()} k={casca(0.04)} p={ad(ad(p, dir, L * 0.6), [Math.sin(a) * Math.cos(yaw), Math.cos(a), Math.sin(a) * Math.sin(yaw)], rr * 0.68)} r={[0, -yaw, -a]} s={[rr * 0.8, rr * 0.3, rr * 0.72]} sombra={false} />); }
        p = q; });
      return <group>{seg}</group>; })()}
  </group>);
};
/** a mão segurando o chinelo pelo calcanhar: a sola (com sulcos) fica para −Y, o bico para −Z, o braço sai para +Z e para cima */
export const MaoChinelo: React.FC<{ fan?: number }> = ({ fan = 0 }) => (
  <group>
    {fan > 0 ? <Pc g={bola(20)} m={liso("#6E6258", fan)} p={[0, 0.7, 0]} s={[5, 0.9, 13.4]} sombra={false} /> : (<>
      <Chinelo p={[0, 0, 0]} />
      {[-1, 1].map((a) => <Pc key={a} g={G(`lg-tira${a}`, () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 1.5, -6.6), new THREE.Vector3(a * 3.2, 4.2, -3.5), new THREE.Vector3(a * 4.2, 1.5, 3.2)), 24, 0.46, 10, false))} m={std("lg-tira", "#77828C", 0.7)} k={casca(0.05)} />)}
    </>)}
    {[0, 1, 2, 3].map((i) => { const z = 4.4 + i * 2.15, r = 0.98 - 0.05 * i; return (<group key={i}><Carne a={[-1.4, 2.7, z]} b={[-4.7, 2.75, z]} r={r} fan={fan} /><Carne a={[-4.7, 2.75, z]} b={[-5.85, 0.85, z]} r={r} r2={r * 0.95} fan={fan} /><Carne a={[-5.85, 0.85, z]} b={[-4.7, -0.75, z]} r={r * 0.95} r2={r * 0.88} fan={fan} /><Massa p={[-4.7, -0.75, z]} s={[r * 0.86, r * 0.86, r * 0.86]} fan={fan} />
      {!fan ? <Pc g={bola(14)} m={mUnha()} k={casca(0.04)} p={[-4.95, -1.15, z]} r={[0, 0, 0.9]} s={[r * 0.75, r * 0.28, r * 0.68]} sombra={false} /> : null}</group>); })}
    <Carne a={[1.4, 2.8, 5.6]} b={[4.5, 2.75, 4.9]} r={1.2} fan={fan} /><Carne a={[4.5, 2.75, 4.9]} b={[5.7, 0.8, 4.5]} r={1.15} r2={1.02} fan={fan} /><Massa p={[5.7, 0.8, 4.5]} s={[1.0, 1.0, 1.0]} fan={fan} />
    <Massa p={[-0.2, 3.5, 8.2]} s={[5.0, 1.7, 5.2]} fan={fan} /><Massa p={[-1.8, 3.9, 5.4]} s={[3.6, 1.2, 2.2]} fan={fan} />
    <Carne a={[0, 3.7, 12]} b={[2.5, 28, 52]} r={3.1} r2={4.4} fan={fan} />
  </group>
);

/** poeira do golpe/da corrida: bolinhas claras que se espalham rente à superfície (k = 0..1) */
export const Po: React.FC<{ p?: V; k: number; n?: number; r?: number; s?: number; alt?: number }> = ({ p = [0, 0, 0], k, n = 40, r = 9, s = 1, alt = 0.25 }) => k <= 0 || k >= 1 ? null : (
  <group position={p}>
    <Inst g={bola(8)} m={liso("#FFF8E6", 0.75)} n={n} sombra={false} ordem={2} f={(i, o) => { const a = hash(i, 71) * 6.283, d = r * (0.25 + 0.75 * hash(i, 72)) * (1 - (1 - k) ** 2.2), y = alt * r * hash(i, 73) * Math.sin(Math.PI * Math.min(1, k * 1.15)); o.position.set(Math.cos(a) * d, 0.05 + y, Math.sin(a) * d); o.scale.setScalar(s * (0.1 + 0.3 * hash(i, 74)) * (1 - k) ** 0.7 * (0.5 + k)); }} />
    <Inst g={bola(8)} m={liso("#CDB998", 0.6)} n={Math.round(n * 0.6)} sombra={false} ordem={2} f={(i, o) => { const a = hash(i, 81) * 6.283, d = r * 1.15 * (0.3 + 0.7 * hash(i, 82)) * (1 - (1 - k) ** 2.6), y = alt * 1.6 * r * hash(i, 83) * Math.sin(Math.PI * Math.min(1, k * 1.1)); o.position.set(Math.cos(a) * d, 0.04 + y, Math.sin(a) * d); o.scale.setScalar(s * (0.04 + 0.1 * hash(i, 84)) * (1 - k) ** 0.5); }} />
  </group>
);
