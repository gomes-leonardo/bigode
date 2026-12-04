// Cenário do Short "banho": a TRAMA do lençol em macro (fios do tamanho de cordas, tela simples de urdume × trama, com
// torção de algodão em relevo e penugem), o campo distante, o travesseiro-montanha, o despertador digital 3D, a
// luminária e a cama vista de cima. Unidade ≈ meio raio de fio (um fio tem ~3,8 de largura; o passo da trama é 4,4).
// Luz lateral de luminária (baixa, vinda da esquerda) para o relevo; à noite a cena vai para bege-escuro, nunca preto.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, hash, useT } from "../papel/base";
import { CenaM, G, Inst, Pc, Seg, bola, casca, cil, cor, cx, fbm, liso, mat, pinta, type Pov } from "../mosca/base";
import { texturaPiso, materialMadeira } from "../cachorro/quarto";

export const LIMAO = "#B9E61F", LIMAO_L = "#E4F88E"; // RESERVADA: só as bactérias (cor de código; bactéria real é incolor)
export const MEL = "#E9A63A", MEL_L = "#F9DA94", MEL_S = "#9A6417"; // suor e óleo = mel translúcido
export const CREME = "#F0E4C6", CREME_S = "#D9C39A"; // ácaros
export const FIO = "#F8F1E0", PELE = "#EDC7A6", PELE_S = "#D2A683", SEPIA = "#8A7355";
export const PASSO = 4.4, RH = 1.9, RV = 1.45, AMP = 1.45, NT = 30;
const X0 = (-(NT - 1) / 2) * PASSO;
export const MEIO = (NT * PASSO) / 2, TOPO = AMP + RV;

// ---------- deformação do lençol (a mesma conta no shader e no JS): afundar (alguém deita) e onda (você se vira) ----------
const U = { dip: { value: new THREE.Vector4(0, 0, 0, 1) }, onda: { value: new THREE.Vector4(0, 1, 0, 0) }, mancha: { value: new THREE.Vector4(0, 0, 0, 0) } };
const GLSL = `uniform vec4 uDip; uniform vec4 uOnda; float desl(vec2 q){ vec2 d = q - uDip.xy; float w = q.x - uOnda.x - 6.0 * sin(q.y * 0.045); float zz = (q.y - uOnda.w) / 30.0; return -uDip.z * exp(-dot(d, d) / (uDip.w * uDip.w)) + uOnda.z * exp(-w * w / (uOnda.y * uOnda.y)) * exp(-zz * zz); }`;
/** deslocamento vertical do lençol em (x, z) com os valores do quadro atual */
export const desl = (x: number, z: number) => { const d = U.dip.value, o = U.onda.value, dx = x - d.x, dz = z - d.y, w = x - o.x - 6 * Math.sin(z * 0.045), zz = (z - o.w) / 30; return -d.z * Math.exp(-(dx * dx + dz * dz) / (d.w * d.w)) + o.z * Math.exp(-(w * w) / (o.y * o.y)) * Math.exp(-zz * zz); };
export const injeta = <T extends THREE.Material>(m: T, mancha = true): T => {
  m.onBeforeCompile = (s) => {
    s.uniforms.uDip = U.dip; s.uniforms.uOnda = U.onda; s.uniforms.uMancha = U.mancha;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${GLSL}\nvarying vec3 vLocal;`).replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.y += desl(position.xz); vLocal = transformed;");
    if (mancha) s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 uMancha; varying vec3 vLocal; float kMancha(){ float dm = length(vLocal.xz - uMancha.xy) + 4.0 * sin(vLocal.x * 0.31 + vLocal.z * 0.17) + 2.6 * sin(vLocal.z * 0.53 - vLocal.x * 0.22); return uMancha.w * (1.0 - smoothstep(uMancha.z * 0.8, uMancha.z, dm)) * step(0.01, uMancha.z); }")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.95, 0.70, 0.30), kMancha() * 0.85);")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.16, kMancha());");
  };
  return m;
};

/** altura do topo do tecido em (x, z), em repouso (sem afundar) */
export const yTopo = (x: number, z: number) => {
  const j = Math.round((z - X0) / PASSO), dz = z - (X0 + j * PASSO), i = Math.round((x - X0) / PASSO), dx = x - (X0 + i * PASSO);
  const yw = Math.abs(dz) < RH ? AMP * Math.cos((Math.PI * (x - X0)) / PASSO) * (j % 2 ? -1 : 1) + RV * Math.sqrt(1 - (dz / RH) ** 2) : -9;
  const yf = Math.abs(dx) < RH ? -AMP * Math.cos((Math.PI * (z - X0)) / PASSO) * (i % 2 ? -1 : 1) + RV * Math.sqrt(1 - (dx / RH) ** 2) : -9;
  return Math.max(yw, yf, -AMP);
};
/** topo do tecido já com a deformação do quadro */
export const yT = (x: number, z: number) => yTopo(x, z) + desl(x, z);
/** centro (x ou z) do fio mais próximo */
export const fioPerto = (v: number) => X0 + Math.round((v - X0) / PASSO) * PASSO;
/** [x, z] do cruzamento (i, j) contado a partir do centro; `cima` diz se o urdume (fio ao longo de x) passa por cima */
export const cruz = (i: number, j: number): [number, number] => [X0 + (i + NT / 2) * PASSO, X0 + (j + NT / 2) * PASSO];

// ---------- texturas ----------
const texTorcao = () => pinta("btorcao", 256, 256, (g, r) => {
  g.fillStyle = "#EDEDED"; g.fillRect(0, 0, 256, 256);
  for (let k = -4; k < 8; k++) { // 4 cabos torcidos: faixas diagonais com miolo claro e borda escura (o sulco entre os cabos)
    const x = k * 64, gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, "#C6C2BA"); gr.addColorStop(0.14, "#EEECE7"); gr.addColorStop(0.5, "#FFFFFF"); gr.addColorStop(0.86, "#EEECE7"); gr.addColorStop(1, "#C6C2BA");
    g.save(); g.transform(1, 0, 1, 1, 0, 0); g.fillStyle = gr; g.fillRect(x - 256, 0, 64, 256); g.fillRect(x, 0, 64, 256); g.restore();
  }
  for (let i = 0; i < 900; i++) { const x = r() * 256, y = r() * 256, L = 10 + r() * 26; g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.5)" : "rgba(120,110,100,0.16)"; g.lineWidth = 0.6 + r() * 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y + L * (0.8 + 0.4 * r())); g.stroke(); }
}, true);
/** a trama vista de longe (um bloco 2×2 de fios), para o campo distante, o travesseiro e a cama aberta */
export const texLonge = () => pinta("blonge", 128, 128, (g) => {
  const im = g.createImageData(128, 128);
  for (let v = 0; v < 128; v++) for (let u = 0; u < 128; u++) {
    const x = X0 - PASSO / 2 + (u / 128) * 2 * PASSO, z = X0 - PASSO / 2 + (v / 128) * 2 * PASSO, h = yTopo(x, z), hx = yTopo(x + 0.25, z), k = c01(0.42 + 0.5 * ((h + AMP) / (TOPO + AMP)) - 0.5 * (hx - h)), o = (v * 128 + u) * 4;
    im.data[o] = 255 * k; im.data[o + 1] = 252 * k; im.data[o + 2] = 244 * k; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}, true);
const SEGS: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg" };
/** visor de 7 segmentos "HH:MM" (marrom-escuro com dígitos creme: nem verde-limão nem mel) */
const texHora = (h: string, on = true) => pinta(`bhora${h}${on}`, 512, 224, (g) => {
  g.fillStyle = "#241B14"; g.fillRect(0, 0, 512, 224);
  const dw = 88, dh = 150, e = 17, y0 = 37, xs = [30, 136, 288, 394], L = on ? "#FFF1C4" : "#B9AA8A";
  const seg = (x: number, y: number, w: number, hh: number, s: boolean) => { g.fillStyle = s ? L : "#35291F"; g.beginPath(); g.roundRect(x, y, w, hh, e / 2); g.fill(); };
  [h[0], h[1], h[3], h[4]].forEach((d, i) => { const x = xs[i], s = SEGS[d] ?? "";
    seg(x + e * 0.7, y0, dw - e * 1.4, e, s.includes("a")); seg(x + dw - e, y0 + e * 0.7, e, dh / 2 - e, s.includes("b")); seg(x + dw - e, y0 + dh / 2 + e * 0.3, e, dh / 2 - e, s.includes("c")); seg(x + e * 0.7, y0 + dh - e, dw - e * 1.4, e, s.includes("d"));
    seg(x, y0 + dh / 2 + e * 0.3, e, dh / 2 - e, s.includes("e")); seg(x, y0 + e * 0.7, e, dh / 2 - e, s.includes("f")); seg(x + e * 0.7, y0 + dh / 2 - e / 2, dw - e * 1.4, e, s.includes("g")); });
  g.fillStyle = L; [84, 140].forEach((y) => { g.beginPath(); g.arc(256, y, 11, 0, 7); g.fill(); });
});
const texCeu = (lamp: boolean) => pinta(`bceu${lamp}`, 1024, 512, (g) => {
  const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, "#E6D8BA"); v.addColorStop(0.42, "#F1E6CD"); v.addColorStop(0.5, "#F4EAD3"); v.addColorStop(0.56, "#E2D3B4"); v.addColorStop(1, "#CDBC9A"); g.fillStyle = v; g.fillRect(0, 0, 1024, 512);
  if (lamp) [900, -124].forEach((x) => { const q = g.createRadialGradient(x, 236, 0, x, 236, 300); q.addColorStop(0, "rgba(255,243,206,0.95)"); q.addColorStop(0.35, "rgba(255,238,196,0.5)"); q.addColorStop(1, "rgba(255,238,196,0)"); g.fillStyle = q; g.fillRect(x - 300, 0, 600, 512); });
});

// ---------- a trama: um fio = tubo achatado que sobe e desce; todos numa malha só ----------
const geoTrama = () => G("btrama", () => {
  const SP = 8, NS = (NT + 1) * SP, NR = 12, nV = 2 * NT * (NS + 1) * (NR + 1), pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), uv = new Float32Array(nV * 2), col = new Float32Array(nV * 3), idx: number[] = [];
  let o = 0;
  for (let fam = 0; fam < 2; fam++) for (let n = 0; n < NT; n++) {
    const c0 = X0 + n * PASSO, sg = (n % 2 ? -1 : 1) * (fam ? -1 : 1), rr = 0.94 + 0.12 * hash(n, 7 + fam), tom = 0.93 + 0.07 * hash(n, 31 + fam), base = o;
    for (let s = 0; s <= NS; s++) {
      const a = X0 - PASSO + (s / NS) * (NT + 1) * PASSO, ph = (Math.PI * (a - X0)) / PASSO, y = sg * AMP * Math.cos(ph), dy = (-sg * AMP * Math.PI * Math.sin(ph)) / PASSO, tl = Math.hypot(1, dy), lat = 0.2 * Math.sin(a * 0.19 + n * 1.7 + fam), re = rr * (1 + 0.05 * Math.sin(a * 1.31 + n * 2.3));
      for (let k = 0; k <= NR; k++) {
        const an = (k / NR) * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an), n1x = -dy / tl, n1y = 1 / tl; // n1 = para cima, perpendicular ao fio; n2 = de lado
        const ax = a + ca * RV * re * n1x, ay = y + ca * RV * re * n1y, lt = c0 + lat + sa * RH * re, nx = (ca / RV) * n1x, ny = (ca / RV) * n1y, nl = sa / RH, nn = Math.hypot(nx, ny, nl);
        if (fam === 0) { pos.set([ax, ay, lt], o * 3); nor.set([nx / nn, ny / nn, nl / nn], o * 3); } else { pos.set([lt, ay, ax], o * 3); nor.set([nl / nn, ny / nn, nx / nn], o * 3); }
        uv.set([a / 5.2 + n * 0.37, k / NR], o * 2); col.set([tom, tom * 0.995, tom * 0.975], o * 3); o++;
      }
    }
    for (let s = 0; s < NS; s++) for (let k = 0; k < NR; k++) { const a = base + s * (NR + 1) + k, b = a + NR + 1; if (fam === 0) idx.push(a, a + 1, b, a + 1, b + 1, b); else idx.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), MEIO * 2); return g;
});
const mFio = () => mat("bfio", () => injeta(new THREE.MeshStandardMaterial({ color: FIO, map: texTorcao(), bumpMap: texTorcao(), bumpScale: 0.22, roughness: 0.92, vertexColors: true })));
const mFioProf = () => mat("bfioP", () => injeta(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), false));
const mFioK = () => mat("bfioK", () => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uDip: U.dip, uOnda: U.onda, uC: { value: new THREE.Color(SEPIA) } },
  vertexShader: `${GLSL}\nvoid main(){ vec3 p = position + normal * 0.06; p.y += desl(position.xz); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
  fragmentShader: `uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 1.0);\n#include <colorspace_fragment>\n}` }));
const gFibra = () => G("bfibra", () => { const g = new THREE.CylinderGeometry(0.012, 0.04, 1, 4, 3); g.translate(0, 0.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.22 * p.getY(i) ** 2); return g; });
const NFIB = 1500;
/** a trama de algodão: fios + contorno fino + penugem */
export const Trama: React.FC<{ fibras?: boolean }> = ({ fibras = true }) => (
  <>
    <mesh geometry={geoTrama()} material={mFio()} customDepthMaterial={mFioProf()} castShadow receiveShadow frustumCulled={false} />
    <mesh geometry={geoTrama()} material={mFioK()} frustumCulled={false} />
    {fibras ? <Inst g={gFibra()} m={cor("#FCF8EE", 0.95)} n={NFIB} sombra={false} f={(i, o) => {
      const x = (hash(i, 1) - 0.5) * 2 * MEIO * 0.92, z = (hash(i, 2) - 0.5) * 2 * MEIO * 0.92, eixo = i % 2, xx = eixo ? fioPerto(x) + (hash(i, 3) - 0.5) * 2.4 : x, zz = eixo ? z : fioPerto(z) + (hash(i, 3) - 0.5) * 2.4, L = 1 + 2.4 * hash(i, 4) ** 2;
      o.position.set(xx, yT(xx, zz) - 0.15, zz); o.rotation.set((hash(i, 5) - 0.5) * 1.9, hash(i, 6) * 6.28, (hash(i, 7) - 0.5) * 1.9); o.scale.set(1, L, 1);
    }} /> : null}
  </>
);

// ---------- o que fica em volta: campo distante de trama, colchão por baixo, travesseiro-montanha, céu do quarto ----------
const gLonge = () => G("blongeG", () => { const R = 2300, h = MEIO + PASSO * 0.5, s = new THREE.Shape([new THREE.Vector2(-R, -R), new THREE.Vector2(R, -R), new THREE.Vector2(R, R), new THREE.Vector2(-R, R)]); s.holes.push(new THREE.Path([new THREE.Vector2(-h, -h), new THREE.Vector2(-h, h), new THREE.Vector2(h, h), new THREE.Vector2(h, -h)])); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; });
const mLonge = () => mat("blongeM", () => { const t = texLonge().clone(); t.repeat.set(1 / (2 * PASSO), 1 / (2 * PASSO)); t.needsUpdate = true; return injeta(new THREE.MeshStandardMaterial({ color: FIO, map: t, bumpMap: t, bumpScale: 2.5, roughness: 0.95, side: THREE.DoubleSide })); });
const mTrav = () => mat("btravM", () => { const t = texLonge().clone(); t.repeat.set(220, 90); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ color: "#FCF8EC", bumpMap: t, bumpScale: 1.2, roughness: 0.95 }); });
export const TRAV: Vec3 = [-40, -46, -600];
const Fundo: React.FC<{ lamp: boolean; trav: boolean }> = ({ lamp, trav }) => (
  <>
    <mesh geometry={G("bceuG", () => new THREE.SphereGeometry(2400, 48, 24))} material={mat(`bceuM${lamp}`, () => new THREE.MeshBasicMaterial({ map: texCeu(lamp), side: THREE.BackSide, depthWrite: false }))} renderOrder={-5} />
    <mesh geometry={G("bcolchao", () => { const g = new THREE.PlaneGeometry(4600, 4600); g.rotateX(-Math.PI / 2); return g; })} material={liso("#A8936F")} position={[0, -16, 0]} />
    {trav ? <mesh geometry={bola(48)} material={mTrav()} position={TRAV} scale={[480, 96, 170]} receiveShadow /> : null}
  </>
);

// ---------- despertador digital 3D e luminária ----------
/** despertador: caixa creme, visor marrom com dígitos de 7 segmentos (12 de largura por 6 de altura, frente em +z) */
export const Despertador: React.FC<{ h: string; p?: Vec3; ry?: number; s?: number; vib?: number; on?: boolean }> = ({ h, p = [0, 0, 0], ry = 0, s = 1, vib = 0, on = true }) => {
  const t = useT(), k = casca(0.09), kf = casca(0.06);
  return (
    <group position={[p[0] + vib * 0.25 * s * Math.sin(t * 83), p[1] + vib * 0.12 * s * Math.abs(Math.sin(t * 61)), p[2]]} rotation={[0, ry, vib * 0.045 * Math.sin(t * 97)]} scale={s}>
      <Pc g={cx(12.6, 6.4, 4.2)} m={cor("#EFE4CB", 0.6)} k={k} p={[0, 3.9, 0]} />
      <Pc g={cx(11, 4.8, 0.3)} m={cor("#3A2C21", 0.5)} k={null} p={[0, 3.9, 2.05]} sombra={false} />
      <mesh geometry={G("bvisor", () => new THREE.PlaneGeometry(10.4, 4.5))} material={mat(`bvisorM${h}${on}`, () => new THREE.MeshBasicMaterial({ map: texHora(h, on) }))} position={[0, 3.9, 2.22]} />
      <Pc g={cx(5, 0.7, 2.6)} m={cor("#DCCBA6", 0.6)} k={kf} p={[0, 7.4 - vib * 0.15 * Math.abs(Math.sin(t * 61)), 0]} />
      {[-4.4, 4.4].map((x) => <Pc key={x} g={cil(0.9, 0.7, 0.8, 12)} m={cor("#CDB98F", 0.7)} k={kf} p={[x, 0.4, 0.4]} />)}
    </group>
  );
};
/** luminária de cabeceira: cúpula que acende (creme-quente) num pé fino */
export const Luminaria: React.FC<{ p?: Vec3; s?: number; on?: number }> = ({ p = [0, 0, 0], s = 1, on = 1 }) => (
  <group position={p} scale={s}>
    <Pc g={cil(3.2, 3.8, 0.9, 20)} m={cor("#C9B48A", 0.6)} k={casca(0.08)} p={[0, 0.45, 0]} />
    <Pc g={cil(0.45, 0.45, 8, 10)} m={cor("#C9B48A", 0.6)} k={casca(0.08)} p={[0, 4.6, 0]} />
    <Pc g={cil(3.4, 5.6, 6.2, 28)} m={on > 0.5 ? liso("#FFF4D2") : cor("#D8C9A6", 0.9)} k={casca(0.09)} p={[0, 11, 0]} sombra={false} />
    {on > 0.5 ? <mesh geometry={bola(20)} material={liso("#FFF1C4", 0.22)} position={[0, 11, 0]} scale={11} renderOrder={3} /> : null}
  </group>
);

/** ponto do mundo que cai no pixel (sx, sy) a uma distância D da câmera (para pôr o despertador sempre no canto da cena) */
export const desproj = (pov: Pov, sx: number, sy: number, D: number): Vec3 => {
  const yaw = pov.yaw ?? 0, pt = pov.pitch ?? 0, cp = Math.cos(pt), f: Vec3 = [-Math.sin(yaw) * cp, Math.sin(pt), -Math.cos(yaw) * cp], n = Math.hypot(f[2], f[0]) || 1, r: Vec3 = [-f[2] / n, 0, f[0] / n];
  const u: Vec3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], k = 960 / Math.tan(((pov.fov ?? 60) * Math.PI) / 360), a = (sx - 540) / k, b = (960 - sy) / k;
  return [pov.p[0] + (f[0] + r[0] * a + u[0] * b) * D, pov.p[1] + (f[1] + r[1] * a + u[1] * b) * D, pov.p[2] + (f[2] + r[2] * a + u[2] * b) * D];
};

// ---------- a cena macro ----------
export const SOL_LAMP: Vec3 = [-0.66, 0.78, 0.42], SOL_JANELA: Vec3 = [0.72, 0.5, 0.48];
/** desfoque de faixa: o fundo (alto do quadro) ou o que está colado na lente (rodapé) */
export const Desfoque: React.FC<{ y0?: number; y1?: number; forca?: number; fade?: number; cima?: boolean }> = ({ y0 = 0, y1 = 1920, forca = 7, fade = 0.3, cima = false }) => {
  const m = cima ? `linear-gradient(to bottom, black 0%, black ${Math.round((1 - fade) * 100)}%, transparent 100%)` : `linear-gradient(to bottom, transparent 0%, black ${Math.round(fade * 100)}%, black 100%)`;
  return <div style={{ position: "absolute", left: 0, top: y0, width: 1080, height: y1 - y0, backdropFilter: `blur(${forca}px)`, WebkitBackdropFilter: `blur(${forca}px)`, maskImage: m, WebkitMaskImage: m }} />;
};
export type MundoP = {
  pov: Pov; /** 0 = luminária acesa … 1 = noite (bege-escuro) */ noite?: number; /** 0..1 luz da janela de manhã */ manha?: number;
  /** afundar: [x, z, profundidade, raio] */ dip?: [number, number, number, number]; /** onda: [x da crista, largura, altura, z do meio] */ onda?: [number, number, number, number]; /** mancha de mel: [x, z, raio, força] */ mancha?: [number, number, number, number];
  /** respiração do lençol (padrão: liga à noite) */ resp?: number; /** despertador ao fundo: hora + pixel onde ele fica + largura em px */ rel?: { h: string; em?: [number, number]; larg?: number; vib?: number; D?: number } | null;
  /** luminária ao fundo: pixel onde fica */ lamp?: [number, number] | null; lampOn?: number; vivo?: number; area?: number; alvo?: Vec3; /** desfoque do fundo: [até y, força] */ longe?: [number, number] | null; /** desfoque do rodapé: [de y, força] */ perto?: [number, number] | null;
  trama?: boolean; fibras?: boolean; trav?: boolean; sobre?: React.ReactNode; fora?: React.ReactNode; children?: React.ReactNode;
};
export const respira = (t: number, r: number) => r * 0.85 * Math.sin(t * 1.55);
export const Mundo: React.FC<MundoP> = ({ pov: pv, noite = 0, manha = 0, dip, onda, mancha, resp, rel = null, lamp = null, lampOn, vivo = 1, area = 70, alvo, longe = null, perto = null, trama = true, fibras = true, trav = true, sobre, fora, children }) => {
  const t = useT(), r = resp ?? (noite > 0.5 ? 1 : 0), on = lampOn ?? (noite > 0.5 ? 0 : 1);
  U.dip.value.set(...(dip ?? [0, 0, 0, 1])); U.onda.value.set(onda?.[0] ?? 0, onda?.[1] ?? 1, onda?.[2] ?? 0, onda?.[3] ?? 0); U.mancha.value.set(...(mancha ?? [0, 0, 0, 0]));
  const pov: Pov = vivo ? { ...pv, p: [pv.p[0] + vivo * 0.3 * Math.sin(t * 1.7), pv.p[1] + vivo * 0.2 * Math.sin(t * 2.3 + 1), pv.p[2]] } : pv;
  const k = 960 / Math.tan(((pov.fov ?? 60) * Math.PI) / 360), D = rel?.D ?? 330, pr = rel ? desproj(pov, rel.em?.[0] ?? 800, rel.em?.[1] ?? 650, D) : null, pl = lamp ? desproj(pov, lamp[0], lamp[1], 400) : null;
  const sol: Vec3 = [SOL_LAMP[0] + (SOL_JANELA[0] - SOL_LAMP[0]) * manha, SOL_LAMP[1] + (SOL_JANELA[1] - SOL_LAMP[1]) * manha, SOL_LAMP[2] + (SOL_JANELA[2] - SOL_LAMP[2]) * manha];
  return (
    <CenaM pov={pov} sol={sol} alvo={alvo ?? [pov.p[0], 0, pov.p[2] - area * 0.5]} area={area} dist={area * 3} amb={0.6 - 0.06 * noite + 0.06 * manha} dir={1.05 - 0.3 * noite + 0.4 * manha * noite + 0.15 * manha} fundo="#EFE6CF" sobre={<>
      {noite > 0.01 ? <div style={{ position: "absolute", inset: 0, backgroundColor: "#C7B99B", mixBlendMode: "multiply", opacity: 0.62 * noite * (1 - manha) }} /> : null}
      {longe ? <Desfoque y0={0} y1={longe[0]} forca={longe[1]} fade={0.34} cima /> : null}
      {perto ? <Desfoque y0={perto[0]} forca={perto[1]} fade={0.4} /> : null}
      {sobre}
    </>}>
      <directionalLight position={[40, 60, 200]} intensity={Math.PI * 0.16} />
      <Fundo lamp={on > 0.5} trav={trav} />
      <group position={[0, respira(t, r), 0]} rotation={[r * 0.003 * Math.sin(t * 1.55 + 0.8), 0, r * 0.002 * Math.sin(t * 1.55)]}>
        {trama ? <Trama fibras={fibras} /> : null}
        <mesh geometry={gLonge()} material={mLonge()} position={[0, 0.9, 0]} receiveShadow />
        {children}
      </group>
      {rel && pr ? <Despertador h={rel.h} p={pr} ry={Math.atan2(pov.p[0] - pr[0], pov.p[2] - pr[2])} s={((rel.larg ?? 300) * D) / k / 12.6} vib={rel.vib ?? 0} /> : null}
      {pl ? <Luminaria p={pl} s={(280 * 400) / k / 11.2} on={on} /> : null}
      {fora}
    </CenaM>
  );
};

// ---------- a cama inteira vista de cima (plano aberto): o lençol afunda com o peso de quem deita; nenhum corpo ----------
const capD = (x: number, z: number, ax: number, az: number, bx: number, bz: number, r: number) => { const dx = bx - ax, dz = bz - az, u = c01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - ax - dx * u, z - az - dz * u), k = c01(1 - d / r); return k * k * (3 - 2 * k); };
const corpoD = (x: number, z: number) => Math.max(capD(x, z, 0, -50, 0, 0, 40), 0.85 * capD(x, z, 0, 0, 2, 70, 34));
const yCama = (x: number, z: number, k: number) => 46 + 2.4 * (fbm(x * 0.045 + 3, z * 0.03) - 0.5) + (0.5 + 1.6 * k * corpoD(x * 0.8, z * 0.86) * (1 - corpoD(x, z))) * Math.sin(x * 0.26 + 3 * fbm(z * 0.05, 1) + z * 0.05) - 8.5 * k * corpoD(x, z) - 9 * c01((Math.abs(x) - 68) / 8) ** 2 - 9 * c01((z - 92) / 8) ** 2;
const grade = (key: string, x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, f: (x: number, z: number) => number) => G(key, () => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i))); g.computeVertexNormals(); return g;
});
const mLencol = () => mat("blencolM", () => { const t = texLonge().clone(); t.repeat.set(70, 92); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ color: "#F4EEDF", bumpMap: t, bumpScale: 0.25, roughness: 0.95 }); });
const mEdredom = () => mat("bedredomM", () => { const t = texLonge().clone(); t.repeat.set(40, 22); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ color: "#E6D6B6", bumpMap: t, bumpScale: 0.3, roughness: 0.95 }); });
const mPiso = () => mat("bpisoM", () => { const t = texturaPiso().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); });
/** uma cama (cabeceira em −z): k = quanto o lençol afundou (0..1) */
export const Cama: React.FC<{ k: number; p?: Vec3 }> = ({ k, p = [0, 0, 0] }) => {
  const q = Math.round(c01(k) * 16), kq = q / 16, M = materialMadeira(), ink = casca(0.5);
  return (
    <group position={p}>
      <Pc g={cx(160, 22, 208)} m={cor("#EADFC6", 0.95)} k={ink} p={[0, 25, 0]} />
      <Pc g={cx(168, 14, 214)} m={M} k={ink} p={[0, 8, 0]} />
      <Pc g={cx(172, 84, 8)} m={M} k={ink} p={[0, 42, -108]} />
      <mesh geometry={grade(`bcamaL${q}`, -78, 78, -102, 102, 78, 102, (x, z) => yCama(x, z, kq))} material={mLencol()} castShadow receiveShadow />
      <mesh geometry={grade(`bcamaE${q}`, -79, 79, 18, 103, 52, 30, (x, z) => yCama(x, z, kq) + 3.2 + 1.2 * Math.sin(z * 0.2 + x * 0.03))} material={mEdredom()} castShadow receiveShadow />
      <Seg a={[-79, yCama(-70, 18, kq) + 3.4, 18]} b={[79, yCama(70, 18, kq) + 3.4, 18]} r={3} m={mEdredom()} k={casca(0.14)} junta={false} />
      <Pc g={G(`btravG${q}`, () => { const g = new THREE.SphereGeometry(1, 40, 24); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), e = (Math.abs(x) ** 2.6 + Math.abs(z) ** 2.6) ** (1 / 2.6) || 1, s = Math.min(1, 1 / e) ** 0.35; a.setXYZ(i, x * (0.75 + 0.3 * s), y > 0 ? y * (1 - 0.62 * kq * Math.exp(-(x * x + z * z) / 0.16)) : y, z * (0.75 + 0.3 * s)); } g.computeVertexNormals(); return g; })} m={cor("#FFFCF3", 0.95)} k={casca(0.014)} p={[0, 50, -76]} s={[46, 9, 24]} />
    </group>
  );
};
export type QuartoCimaP = { pov: Pov; k?: number | [number, number]; duas?: boolean; noite?: number; manha?: number; h?: string; vib?: number; sobre?: React.ReactNode; children?: React.ReactNode };
/** o quarto visto de cima: cama(s), criado-mudo com luminária e despertador, piso de madeira */
export const QuartoCima: React.FC<QuartoCimaP> = ({ pov, k = 0, duas = false, noite = 0, manha = 0, h = "00:00", vib = 0, sobre, children }) => {
  const ks = Array.isArray(k) ? k : [k, k], xs = duas ? [-66, 66] : [0];
  return (
    <CenaM pov={pov} sol={manha > 0.5 ? SOL_JANELA : [-0.82, 0.36, 0.3]} alvo={[0, 40, 0]} area={duas ? 300 : 230} dist={600} amb={0.52 - 0.1 * noite} dir={1.0 - 0.4 * noite + 0.3 * manha} fundo="#EFE6CF" sobre={<>
      {noite > 0.01 ? <div style={{ position: "absolute", inset: 0, backgroundColor: "#C7B99B", mixBlendMode: "multiply", opacity: 0.62 * noite * (1 - manha) }} /> : null}{sobre}</>}>
      <directionalLight position={[60, 300, 200]} intensity={Math.PI * 0.2} />
      <mesh geometry={G("bpisoG", () => { const g = new THREE.PlaneGeometry(3000, 3000); g.rotateX(-Math.PI / 2); return g; })} material={mPiso()} receiveShadow />
      <Pc g={cx(3000, 300, 10)} m={cor("#F1E7D0", 0.95)} p={[0, 150, -118]} sombra={false} />
      {xs.map((x, i) => <group key={x} scale={[duas ? 0.72 : 1, 1, 1]} position={[x, 0, 0]}><Cama k={ks[i]} /></group>)}
      {xs.map((x) => (
        <group key={x} position={[x + (duas ? 0 : 0), 0, 0]}>
          <Pc g={cx(44, 44, 40)} m={materialMadeira()} k={casca(0.5)} p={[duas ? 0 : 116, 22, -90]} s={duas ? 0 : 1} />
          {duas ? null : <><Luminaria p={[124, 44, -98]} s={2.3} on={noite > 0.5 ? 0 : 1} /><Despertador h={h} p={[106, 44, -80]} ry={0.2} s={1.7} vib={vib} /></>}
        </group>
      ))}
      {children}
    </CenaM>
  );
};
export { N as TINTA_N };
