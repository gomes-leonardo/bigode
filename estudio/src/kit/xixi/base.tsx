// Kit "xixi" (Short segurar o xixi): cores reservadas desta peça, materiais de vidro, o PALCO escuro-quente e a BEXIGA DE
// VIDRO (balão liso rosado transmissivo, ior 1,5, transmissão 0,9, parede com espessura, dois tubinhos em cima e um embaixo)
// com o LÍQUIDO ÂMBAR (superfície que balança: geometria montada a cada quadro a partir do nível, da inclinação e das ondas,
// tudo função fechada do quadro), o BRILHO DE BORDA que corre pelo vidro (fresnel + faixa), o corte lateral (metade de trás
// + face do líquido) e as GOTAS âmbar instanciadas. Metros. Nada guarda estado entre quadros.
import React from "react";
import * as THREE from "three";
import { G, Inst, bola, c01, hash, mat, mix, mixCor, pinta, std } from "../banho/base";
import type { Vec3 } from "../Planeta3D";

export const CX = {
  ambar: "#F2C94C", ambarL: "#FBE39A", ambarF: "#B9861A", // o xixi (líquido e gotas)
  germe: "#9BC53D", coral: "#FF7A66", coralF: "#E2563F", menta: "#5FE0B6", mentaF: "#2FB88C", ceu: "#9ED6F7",
  lilas: "#B9A3E3", lilasL: "#E2D8F7", lilasF: "#6E58A8", // o cérebro
  rosa: "#F7B8C8", rosaV: "#F0668C", rosaP: "#F2D3D8", rosaE: "#B83E62", rosaEL: "#E07A98", // bexiga, fibras, rim
  perola: "#F3F6FD", latao: "#D9A441", lataoL: "#F3D27E", lataoF: "#9C7020", mant: "#F7DC72",
  creme: "#F3E6CF", cremeF: "#D9C3A2", bege: "#E3CBA4", begeF: "#B8996E", marrom: "#2A1C12", madeira: "#6B4428", porta: "#5E3820",
  concreto: "#9C968E", concretoF: "#77716A", fundo: "#1E140D", parede: "#3A281C", piso: "#4A3121",
} as const;

/** períodos (s) que dividem os 2880 quadros do vídeo (a 60 fps): 30, 48, 60, 96, 120, 160, 240, 288, 480 quadros */
export const PER = { p30: 0.5, p48: 0.8, p60: 1, p96: 1.6, p120: 2, p160: 160 / 60, p240: 4, p288: 4.8, p480: 8 } as const;
export const onda = (t: number, per: number, fase = 0) => Math.sin((2 * Math.PI * t) / per + fase);

// ---------- materiais ----------
/** vidro rosado transmissivo (ior 1,5, transmissão 0,9): o que está dentro (opaco) aparece refratado */
export const matVidroRosa = (k = "a", cor: string = CX.rosa) => mat(`vRosa${k}${cor}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transmission: 0.9, ior: 1.5, roughness: 0.05, thickness: 0.03, attenuationColor: new THREE.Color("#F5A3B8"), attenuationDistance: 0.6, clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1, metalness: 0 }));
/** vidro incolor transmissivo (copo medidor, escala, sino, balança, placa) */
export const matVidro = (k = "a", cor = "#FFFFFF") => mat(`vIncolor${k}${cor}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transmission: 0.95, ior: 1.5, roughness: 0.04, thickness: 0.01, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 1, metalness: 0 }));
/** casca de vidro (transparente, sem transmissão): a parede vista por DENTRO, os cortes, as camadas da frente */
export const matCasca = (cor: string, op = 0.3, lado: THREE.Side = THREE.DoubleSide, k = "") => mat(`xCasca${cor}${op}${lado}${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.05, metalness: 0, depthWrite: false, side: lado, sheen: 0.5, sheenColor: new THREE.Color("#FFFFFF") }));
/** o líquido âmbar (opaco para aparecer através do vidro transmissivo; leve brilho próprio) */
export const matAmbar = (k = "a", brilho = 0.22) => mat(`ambar${k}${brilho}`, () => new THREE.MeshPhysicalMaterial({ color: CX.ambar, roughness: 0.1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.6, sheenColor: new THREE.Color(CX.ambarL), emissive: new THREE.Color(CX.ambarF), emissiveIntensity: brilho, side: THREE.DoubleSide }));

// ---------- brilho de borda (fresnel + uma faixa que corre pelo vidro), aditivo, sem bloom ----------
const VSB = `varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vec4 mv = viewMatrix * p; vV = -mv.xyz; vN = normalize(normalMatrix * normal); vY = position.y; gl_Position = projectionMatrix * mv; }`;
const FSB = `uniform vec3 uCor; uniform float uI; uniform float uY; uniform float uW; uniform float uF; varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ float fr = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.6); float fx = exp(-pow((vY - uY) / uW, 2.0));
  float a = uI * (uF * fr + 1.3 * fx * (0.25 + fr)); gl_FragColor = vec4(uCor * a, 1.0);
  #include <colorspace_fragment>
}`;
/** material aditivo do brilho de borda (um por uso: `k`); quem chama ajusta os uniforms a cada quadro */
export const matBrilho = (k: string) => mat(`brilhoBorda${k}`, () => new THREE.ShaderMaterial({ vertexShader: VSB, fragmentShader: FSB, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uCor: { value: new THREE.Color(CX.perola) }, uI: { value: 0 }, uY: { value: -9 }, uW: { value: 0.03 }, uF: { value: 0.35 } } }));
export const ajustaBrilho = (m: THREE.ShaderMaterial, cor: string, i: number, y: number, w: number, fr = 0.35) => { m.uniforms.uCor.value.set(cor); m.uniforms.uI.value = i; m.uniforms.uY.value = y; m.uniforms.uW.value = w; m.uniforms.uF.value = fr; };

// =====================================================================================================================
// BEXIGA: perfil de balão (polar), raio 0,14 m e meia-altura 0,15 m; boca embaixo (raio 0,022) que vira o tubo de saída
// =====================================================================================================================
export const BX = { R: 0.14, Ry: 0.15, rBoca: 0.022, parede: 0.94 } as const;
const TH0 = Math.asin(BX.rBoca / (BX.R * 0.88)); // ângulo da boca (perto do polo de baixo)
/** ponto do perfil no ângulo θ (0 = embaixo, π = em cima): [raio, y] */
export const perfil = (th: number, esc = 1): [number, number] => [esc * BX.R * Math.sin(th) * (1 - 0.12 * Math.cos(th)), -esc * BX.Ry * Math.cos(th)];
export const Y_FUNDO = perfil(TH0)[1], Y_TOPO = BX.Ry;
/** y do líquido para um nível 0–1 (0 = fundo, 1 = topo) */
export const yNivel = (n: number) => mix(Y_FUNDO + 0.004, Y_TOPO * BX.parede - 0.006, c01(n));
/** θ do perfil interno em que y = yL (busca binária) */
const thDeY = (y: number, esc: number) => { let a = TH0, b = Math.PI; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (perfil(m, esc)[1] < y) a = m; else b = m; } return (a + b) / 2; };
const PERFIL_EXT = (() => { const p: THREE.Vector2[] = [new THREE.Vector2(BX.rBoca, Y_FUNDO - 0.012)]; for (let i = 0; i <= 64; i++) { const th = TH0 + ((Math.PI - TH0) * i) / 64, [r, y] = perfil(th); p.push(new THREE.Vector2(Math.max(r, i === 64 ? 0.0001 : 0), y)); } return p; })();
const geoCasca = (corte: boolean, esc = 1) => G(`bexCasca${corte}${esc}`, () => { const pts = PERFIL_EXT.map((v) => new THREE.Vector2(v.x * esc, v.y * esc)); return corte ? new THREE.LatheGeometry(pts, 48, Math.PI / 2, Math.PI) : new THREE.LatheGeometry(pts, 72); });
/** os tubinhos: dois em cima (saem dos ombros e sobem curvando) e o de saída embaixo */
export const CURVA_TUBO = (lado: number) => new THREE.CatmullRomCurve3([new THREE.Vector3(lado * 0.075, 0.118, -0.012), new THREE.Vector3(lado * 0.1, 0.16, -0.02), new THREE.Vector3(lado * 0.12, 0.215, -0.03), new THREE.Vector3(lado * 0.125, 0.27, -0.035)]);
const geoTuboCima = (lado: number) => G(`bexTubo${lado}`, () => new THREE.TubeGeometry(CURVA_TUBO(lado), 24, 0.0135, 16, false));
const geoTuboBaixo = () => G("bexTuboB", () => new THREE.CylinderGeometry(BX.rBoca * 0.95, BX.rBoca * 0.9, 0.07, 24, 1, true));

type Onda = { tx: number; tz: number; amp: number; t: number };
/** a geometria do líquido: corpo (revolução do perfil interno até o nível) + tampa com inclinação e ondas */
const montaLiquido = (nivel: number, o: Onda, corte: boolean, esc: number) => {
  const yL = yNivel(nivel) * esc, eI = BX.parede * esc, A = corte ? 25 : 48, phi0 = corte ? Math.PI / 2 : 0, dphi = corte ? Math.PI : 2 * Math.PI;
  const thL = thDeY(yL, eI), K = 22, pos: number[] = [], idx: number[] = [];
  const sup = (x: number, z: number, r: number) => yL + o.tx * x + o.tz * z + o.amp * esc * (Math.sin(18 * x / esc + 6.283 * o.t / 0.8) * 0.6 + Math.sin(15 * z / esc - 6.283 * o.t / 1.6 + 1.3) * 0.4) * c01(r / (0.03 * esc));
  // corpo: anéis do fundo até o nível
  for (let i = 0; i <= K; i++) {
    const th = mix(TH0 + 0.01, thL, i / K), [r, y] = perfil(th, eI);
    for (let j = 0; j <= A; j++) { const ph = phi0 + (dphi * j) / A, x = r * Math.sin(ph), z = r * Math.cos(ph); pos.push(x, i === K ? sup(x, z, r) : Math.min(y, sup(x, z, r) - 0.0005), z); }
  }
  for (let i = 0; i < K; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + A + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  // fundo: leque até o eixo
  const cF = pos.length / 3; pos.push(0, perfil(TH0 + 0.01, eI)[1], 0); for (let j = 0; j < A; j++) idx.push(cF, j + 1, j);
  // tampa: 4 anéis concêntricos + centro
  const rL = perfil(thL, eI)[0], c0 = pos.length / 3; pos.push(0, sup(0, 0, 0), 0);
  for (let q = 1; q <= 4; q++) for (let j = 0; j <= A; j++) { const ph = phi0 + (dphi * j) / A, rr = (rL * q) / 4, x = rr * Math.sin(ph), z = rr * Math.cos(ph); pos.push(x, sup(x, z, rr), z); }
  for (let j = 0; j < A; j++) idx.push(c0, c0 + 1 + j, c0 + 2 + j);
  for (let q = 1; q < 4; q++) for (let j = 0; j < A; j++) { const a = c0 + 1 + (q - 1) * (A + 1) + j, b = a + A + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  // face do corte (plano z = 0, virada para +z): faixa entre −r(y) e +r(y)
  if (corte) { const f0 = pos.length / 3; for (let i = 0; i <= K; i++) { const th = mix(TH0 + 0.01, thL, i / K), [r, y] = perfil(th, eI), yy = i === K ? sup(0, 0, r) : y; pos.push(-r, yy, 0.0004, r, yy, 0.0004); } for (let i = 0; i < K; i++) { const a = f0 + 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
/** malha que monta a geometria a cada mudança e descarta a anterior (sem vazar memória) */
export const GeoViva: React.FC<{ chave: string; monta: () => THREE.BufferGeometry; material: THREE.Material; sombra?: boolean; recebe?: boolean; ordem?: number }> = ({ chave, monta, material, sombra = false, recebe = false, ordem = 0 }) => {
  const g = React.useMemo(monta, [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => () => g.dispose(), [g]);
  return <mesh geometry={g} material={material} castShadow={sombra} receiveShadow={recebe} renderOrder={ordem} />;
};

export type BexigaP = {
  /** posição, escala (1 = 0,30 m de altura) e rotação */ p?: Vec3; s?: number; rot?: Vec3;
  /** nível do líquido 0–1 */ nivel: number;
  /** tempo (s): ondas da superfície (períodos 0,8 s e 1,6 s, dividem 2880 quadros) */ t: number;
  /** balanço da superfície (inclinação, rad) e amplitude das ondas (m na escala 1) */ incl?: [number, number]; ondas?: number;
  /** esticada 0–1 (incha e alonga), tremor (deslocamento x em m), aperto 0–1 (a parede se contrai) */ estica?: number; treme?: number; aperta?: number;
  /** brilho de borda: intensidade, altura da faixa (y local, −0,15…0,15) e cor */ brilho?: number; faixa?: number; corBrilho?: string;
  /** corte lateral (metade de trás, aberta para a câmera em +z) */ corte?: boolean;
  /** sem os tubinhos / sem a casca interna / material da casca (vidro transmissivo ou casca transparente) */ tubos?: boolean; interna?: boolean; transmissivo?: boolean;
  /** cor da parede (rosa) e da casca interna; chave do material do líquido */ cor?: string; chave?: string;
  /** afundamento da parede (martelo): direção local [x, y, z] normalizada e profundidade (m) */ amassa?: { d: Vec3; k: number } | null;
  children?: React.ReactNode;
};
/** a BEXIGA DE VIDRO com o líquido âmbar */
export const Bexiga: React.FC<BexigaP> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], nivel, t, incl = [0, 0], ondas = 0.0012, estica = 0, treme = 0, aperta = 0, brilho = 0, faixa = -9, corBrilho = CX.perola, corte = false, tubos = true, interna = true, transmissivo = true, cor = CX.rosa, chave = "a", amassa = null, children }) => {
  const sx = 1 + 0.1 * estica - 0.06 * aperta, sy = 1 + 0.045 * estica - 0.03 * aperta;
  const o: Onda = { tx: incl[0], tz: incl[1], amp: ondas, t };
  const nq = Math.round(nivel * 2000) / 2000, kq = `${nq}_${o.tx.toFixed(4)}_${o.tz.toFixed(4)}_${(t * 60).toFixed(0)}_${corte}`;
  const mBr = matBrilho(`bex${chave}`); ajustaBrilho(mBr, corBrilho, brilho, faixa, 0.028, 0.4);
  const casca = corte ? matCasca(cor, 0.34, THREE.DoubleSide, "corte") : transmissivo ? matVidroRosa("bex", cor) : matCasca(cor, 0.42, THREE.FrontSide, "frente");
  const geoA = amassa && amassa.k > 1e-5 ? amassaGeo(amassa.d, amassa.k) : null;
  return (<group position={p} rotation={rot} scale={s}>
    <group position={[treme, 0, 0]} scale={[sx, sy, sx]}>
      {geoA ? <GeoViva chave={`am${amassa!.k.toFixed(5)}${amassa!.d.join()}`} monta={geoA} material={casca} /> : <mesh geometry={geoCasca(corte)} material={casca} />}
      {interna && !corte ? <mesh geometry={geoCasca(false, 0.965)} material={matCasca(cor, 0.3, THREE.BackSide, "int")} /> : null}
      {brilho > 0.002 ? <mesh geometry={geoCasca(corte, 1.006)} material={mBr} renderOrder={8} /> : null}
      {nivel > 0.002 ? <GeoViva chave={kq} monta={() => montaLiquido(nivel, o, corte, 1)} material={matAmbar(chave)} /> : null}
      {corte ? <BordaCorte /> : null}
      {children}
    </group>
    {tubos ? (<group position={[treme * 0.6, 0, 0]}>
      <mesh geometry={geoTuboCima(-1)} material={corte ? matCasca(cor, 0.4, THREE.DoubleSide, "tubo") : matVidroRosa("tubo", cor)} />
      <mesh geometry={geoTuboCima(1)} material={corte ? matCasca(cor, 0.4, THREE.DoubleSide, "tubo") : matVidroRosa("tubo", cor)} />
      <mesh geometry={geoTuboBaixo()} material={corte ? matCasca(cor, 0.4, THREE.DoubleSide, "tubo") : matVidroRosa("tubo", cor)} position={[0, Y_FUNDO - 0.045, 0]} />
    </group>) : null}
  </group>);
};
/** a borda do corte (a espessura da parede vista de frente): um tubo fino rosa seguindo o perfil dos dois lados */
const BordaCorte: React.FC = () => (<>{[-1, 1].map((l) => <mesh key={l} geometry={G(`bordaCorte${l}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(PERFIL_EXT.filter((_, i) => i % 3 === 0 || i === PERFIL_EXT.length - 1).map((v) => new THREE.Vector3(l * v.x, v.y, 0))), 96, 0.0035, 8, false))} material={std(CX.rosaEL, 0.3)} />)}</>);
/** a casca com uma "covinha" (o martelo de borracha): os vértices perto da direção `d` afundam até `k` m (sem rachar) */
const amassaGeo = (d: Vec3, k: number) => () => {
  const g = geoCasca(false).clone(), pa = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(), dn = new THREE.Vector3(...d).normalize();
  for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const L = v.length() || 1, c = v.dot(dn) / L, w = Math.exp(-((1 - c) / 0.05)); v.addScaledVector(dn, -k * w); pa.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
};

// ---------- gotas âmbar ----------
export type Gota = { p: Vec3; r: number; alonga?: number; dir?: Vec3; s?: number };
/** gotas âmbar instanciadas (esferas alongadas na direção do movimento) */
export const GotasAmbar: React.FC<{ n: number; g: (i: number) => Gota | null; chave?: string; sombra?: boolean }> = ({ n, g, chave = "g", sombra = false }) => (
  <Inst g={bola(18)} m={matAmbar(`gota${chave}`, 0.3)} n={n} sombra={sombra} f={(i, o) => { const q = g(i); if (!q || (q.s ?? 1) <= 0.001) { o.scale.set(0, 0, 0); return; } const s = (q.s ?? 1) * q.r, al = q.alonga ?? 1; o.position.set(...q.p); if (q.dir) { const v = new THREE.Vector3(...q.dir).normalize(); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); } o.scale.set(s / Math.sqrt(al), s * al, s / Math.sqrt(al)); }} />
);

// =====================================================================================================================
// PALCO escuro-quente: piso com poça de luz manteiga pintada, parede curva ao fundo (ciclorama) e um spot manteiga
// =====================================================================================================================
const texPiso = () => pinta("pisoPalcoX", 512, 512, (g) => { const r = g.createRadialGradient(256, 256, 10, 256, 256, 256); r.addColorStop(0, "#6A4A30"); r.addColorStop(0.45, "#4A3121"); r.addColorStop(1, "#1E140D"); g.fillStyle = r; g.fillRect(0, 0, 512, 512); });
const texCiclo = () => pinta("cicloPalcoX", 256, 512, (g) => { const r = g.createLinearGradient(0, 512, 0, 0); r.addColorStop(0, "#3E2A1C"); r.addColorStop(0.5, "#2A1C12"); r.addColorStop(1, "#160E09"); g.fillStyle = r; g.fillRect(0, 0, 256, 512); });
export const Palco: React.FC<{ raio?: number; luz?: number; alvo?: Vec3; corLuz?: string; chao?: boolean; y?: number }> = ({ raio = 3, luz = 1, alvo = [0, 0, 0], corLuz = "#FFE7A8", chao = true, y = 0 }) => (<group>
  {chao ? <mesh geometry={G("pisoPalco", () => new THREE.CircleGeometry(1, 64))} material={mat("pisoPalcoM", () => new THREE.MeshStandardMaterial({ map: texPiso(), roughness: 0.55, metalness: 0.05 }))} rotation={[-Math.PI / 2, 0, 0]} position={[alvo[0], y, alvo[2]]} scale={raio} receiveShadow /> : null}
  <mesh geometry={G("cicloPalco", () => new THREE.CylinderGeometry(1, 1, 1, 64, 1, true, Math.PI * 0.55, Math.PI * 0.9))} material={mat("cicloPalcoM", () => new THREE.MeshStandardMaterial({ map: texCiclo(), roughness: 0.95, side: THREE.BackSide }))} position={[alvo[0], y + raio * 0.6, alvo[2]]} scale={[raio * 1.1, raio * 1.3, raio * 1.1]} rotation={[0, Math.PI, 0]} receiveShadow />
  {luz > 0.001 ? <Spot pos={[alvo[0] - raio * 0.15, y + raio * 0.9, alvo[2] + raio * 0.25]} alvo={alvo} ang={0.42} forca={raio * raio * 1.6 * luz} cor={corLuz} /> : null}
</group>);
/** spot com alvo (o alvo é atualizado a cada quadro: a luz não depende de estar na cena) */
export const Spot: React.FC<{ pos: Vec3; alvo: Vec3; ang?: number; pen?: number; forca: number; cor?: string; sombra?: boolean }> = ({ pos, alvo, ang = 0.4, pen = 0.9, forca, cor = "#FFE7A8", sombra = false }) => {
  const ref = React.useRef<THREE.SpotLight>(null);
  React.useLayoutEffect(() => { const l = ref.current; if (!l) return; l.target.position.set(...alvo); l.target.updateMatrixWorld(); });
  return <spotLight ref={ref} position={pos} angle={ang} penumbra={pen} intensity={forca} distance={0} decay={2} color={cor} castShadow={sombra} />;
};
export { c01, hash, mix, mixCor };
