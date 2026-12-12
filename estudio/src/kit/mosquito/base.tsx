// Kit "mosquito" (Short "Por que você não sente o mosquito te picar?"): cores reservadas, o MOSQUITO estilizado (corpo
// marrom-acinzentado #3B3330, cabeça com olhos escuros, antenas, palpos, tórax, ABDÔMEN translúcido que incha e fica
// vermelho-escuro, ASAS de vidro azul-céu que batem, seis pernas finas que dobram no pouso), a PROBÓSCIDE (bainha externa
// translúcida que dobra para trás e fica de fora + o fascículo de SEIS AGULHAS branco-pérola que entram juntas na pele e
// se abrem em leque curto; uma é o canal da saliva, outra o do sangue), as GOTAS DE SALIVA azul-céu com as partículas
// manteiga da substância, o VASO SANGUÍNEO de vidro com sangue correndo e as PLAQUINHAS, as TERMINAÇÕES NERVOSAS
// (fios pérola com pontinhas receptoras, pulsos coral de dor e capuzes manteiga), a POEIRA instanciada, o BRAÇO macro em
// creme e o fundo desfocado do quarto azul-petróleo com a luz quente do abajur. Metros. Função fechada do quadro.
// O mosquito tem origem no PONTO DE ENTRADA da probóscide na pele (y = 0), corpo para +x, lado da câmera = +z.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { G, Inst, bola, c01, hash, mat, mix, mixCor, pinta } from "../banho/base";
import type { Vec3 } from "../Planeta3D";

export const CM = {
  mosq: "#3B3330", mosqL: "#6A5C55", mosqF: "#241E1C", olho: "#120D0C", // o mosquito
  ceu: "#9ED6F7", ceuL: "#D8EFFC", ceuF: "#5DB4EA", // saliva, asas de vidro, brilhos de borda
  sangue: "#7A1220", sangueL: "#A82634", sangueF: "#4A0911", // o sangue (só no vaso, nas agulhas e no abdômen)
  plaq: "#F4E6D8", // plaquinhas (discos claros)
  perola: "#F3F6FD", // agulhas, nervos, brilhos
  mant: "#F7DC72", mantL: "#FFF1B8", // a substância, destaques
  coral: "#FF7A66", coralL: "#FFC2B4", // dor
  menta: "#5FE0B6", mentaL: "#B8F3DE", mentaF: "#2FB88C", // anestesia
  petroleo: "#1E3A4A", petroleoF: "#10222C", petroleoL: "#2D5568", // o quarto
  pessego: "#F3C9A8", derme: "#F4C4CC", creme: "#F3E6CF", cremeF: "#DCCAA9", traco: "#2A1C12",
} as const;
/** períodos (s) que dividem os 1620 quadros do vídeo a 60 fps (1620 = 2²·3⁴·5) */
export const PERM = { p6: 6 / 60, p10: 10 / 60, p12: 0.2, p15: 0.25, p18: 0.3, p20: 1 / 3, p27: 0.45, p30: 0.5, p36: 0.6, p45: 0.75, p54: 0.9, p60: 1, p90: 1.5, p108: 1.8, p135: 2.25, p162: 2.7, p180: 3, p270: 4.5, p324: 5.4, p405: 6.75, p540: 9 } as const;
export const ondaM = (t: number, per: number, fase = 0) => Math.sin((2 * Math.PI * t) / per + fase);
const V = (a: Vec3) => new THREE.Vector3(...a);

// ---------- materiais ----------
export const matM = (k: string, cor: string, base: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => mat(`mq${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, emissive: new THREE.Color(cor), emissiveIntensity: 0, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15, ...base })) as THREE.MeshPhysicalMaterial;
export const liga = <T extends THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial>(m: T, i: number, emis?: string, cor?: string, op?: number): T => { m.emissiveIntensity = i; if (emis) m.emissive.set(emis); if (cor) m.color.set(cor); if (op !== undefined) m.opacity = op; return m; };
/** casca de vidro (transparente, sem transmissão) */
export const matVidroM = (cor: string, op: number, k: string, emis = 0.14) => mat(`mqVidro${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, metalness: 0, depthWrite: false, side: THREE.DoubleSide, sheen: 0.7, sheenColor: new THREE.Color("#FFFFFF"), emissive: new THREE.Color(cor), emissiveIntensity: emis })) as THREE.MeshPhysicalMaterial;
const matCorpo = () => mat("mqCorpo", () => new THREE.MeshPhysicalMaterial({ color: CM.mosq, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.18, sheen: 0.8, sheenColor: new THREE.Color("#B9A79C"), sheenRoughness: 0.4 }));
const matPerna = (k: string, cor: string) => mat(`mqPerna${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.4, clearcoat: 0.8, sheen: 0.6, sheenColor: new THREE.Color("#C9B9AE") }));
const texHalo = () => pinta("haloMq", 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,0.55)"); r.addColorStop(0.6, "rgba(255,255,255,0.14)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
/** brilho macio (sprite aditivo) */
export const HaloM: React.FC<{ p: Vec3; r: number; cor: string; a: number; k: string; frente?: boolean }> = ({ p, r, cor, a, k, frente = true }) => {
  if (a <= 0.003 || r <= 0) return null;
  const m = mat(`haloMq${k}${frente}`, () => new THREE.SpriteMaterial({ map: texHalo(), transparent: true, depthWrite: false, depthTest: !frente, blending: THREE.AdditiveBlending })) as THREE.SpriteMaterial;
  m.color.set(cor); m.opacity = Math.min(1, a);
  return <sprite position={p} scale={[2 * r, 2 * r, 1]} material={m} renderOrder={frente ? 30 : 8} />;
};
/** véu macio (sprite NORMAL, não aditivo): a anestesia menta em volta da picada */
const texVeu = () => pinta("veuMq", 256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "rgba(255,255,255,0.85)"); r.addColorStop(0.45, "rgba(255,255,255,0.45)"); r.addColorStop(0.8, "rgba(255,255,255,0.1)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
export const VeuM: React.FC<{ p: Vec3; r: number; a: number; k: string; cor?: string; esc?: [number, number] }> = ({ p, r, a, k, cor = CM.menta, esc = [1, 1] }) => {
  if (a <= 0.003 || r <= 0) return null;
  const m = mat(`veuMq${k}`, () => new THREE.SpriteMaterial({ map: texVeu(), transparent: true, depthWrite: false, depthTest: true })) as THREE.SpriteMaterial;
  m.color.set(cor); m.opacity = Math.min(1, a);
  return <sprite position={p} scale={[2 * r * esc[0], 2 * r * esc[1], 1]} material={m} renderOrder={9} />;
};

// ---------- tubos ao longo de um caminho ----------
/** tubo recalculado só quando o caminho muda (chave = pontos arredondados) */
export const TuboM: React.FC<{ pts: Vec3[]; r: number; m: THREE.Material; ordem?: number; radial?: number; sombra?: boolean }> = ({ pts, r, m, ordem = 0, radial = 10, sombra = false }) => {
  const k = pts.map((q) => q.map((v) => v.toFixed(4)).join(",")).join(";") + `_${r.toFixed(5)}_${radial}`;
  const g = React.useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), Math.max(10, pts.length * 5), r, radial, false), [k]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => () => g.dispose(), [g]);
  return <mesh geometry={g} material={m} renderOrder={ordem} castShadow={sombra} />;
};
/** ponto a uma fração `u` (0–1) de uma polilinha */
export const aoLongo = (pts: Vec3[], u: number): Vec3 => {
  const L: number[] = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + V(pts[i]).distanceTo(V(pts[i - 1])));
  const alvo = c01(u) * L[L.length - 1]; for (let i = 1; i < pts.length; i++) if (L[i] >= alvo) { const k = (alvo - L[i - 1]) / (L[i] - L[i - 1] || 1); return [mix(pts[i - 1][0], pts[i][0], k), mix(pts[i - 1][1], pts[i][1], k), mix(pts[i - 1][2], pts[i][2], k)]; }
  return pts[pts.length - 1];
};
/** recorta a polilinha da fração u0 até u1 */
export const trecho = (pts: Vec3[], u0: number, u1: number, n = 10): Vec3[] => Array.from({ length: n + 1 }, (_, i) => aoLongo(pts, mix(u0, u1, i / n)));

// =====================================================================================================================
// GEOMETRIA DO MOSQUITO (unidades locais = metros na escala s = 1; origem = entrada da probóscide na pele)
// =====================================================================================================================
const RAD = Math.PI / 180;
/** a probóscide sobe da pele inclinada 15° para +x: base na cabeça */
export const PROBO = { L: 0.24, inc: 15 * RAD } as const;
export const BASE_PROBO: Vec3 = [PROBO.L * Math.sin(PROBO.inc), PROBO.L * Math.cos(PROBO.inc), 0];
export const CABECA: Vec3 = [0.088, 0.272, 0];
export const TORAX: Vec3 = [0.17, 0.345, 0];
const ABD_RAIZ: Vec3 = [0.215, 0.37, 0], ABD_ANG = 35 * RAD, ABD_L = 0.2, ABD_R = 0.05;
/** centro do abdômen (para a luz/halo) */
export const ABDOMEN: Vec3 = [ABD_RAIZ[0] + ABD_L * Math.cos(ABD_ANG), ABD_RAIZ[1] + ABD_L * Math.sin(ABD_ANG), 0];
/** as 6 pernas: raiz no tórax, joelho alto, pé na pele; lado +z (câmera) com os pés quase no plano do corpo */
const PERNAS: { raiz: Vec3; joelho: Vec3; pe: Vec3; voo: Vec3 }[] = [
  { raiz: [0.145, 0.31, 0.022], joelho: [0.06, 0.4, 0.03], pe: [-0.085, 0.0, 0.012], voo: [0.08, 0.12, 0.05] },
  { raiz: [0.17, 0.305, 0.026], joelho: [0.2, 0.43, 0.045], pe: [0.2, 0.0, 0.016], voo: [0.17, 0.1, 0.06] },
  { raiz: [0.195, 0.31, 0.022], joelho: [0.33, 0.46, 0.04], pe: [0.43, 0.0, 0.012], voo: [0.27, 0.12, 0.05] },
  { raiz: [0.145, 0.31, -0.022], joelho: [0.05, 0.41, -0.1], pe: [-0.06, 0.0, -0.17], voo: [0.07, 0.12, -0.07] },
  { raiz: [0.17, 0.305, -0.026], joelho: [0.2, 0.44, -0.15], pe: [0.22, 0.0, -0.23], voo: [0.17, 0.1, -0.08] },
  { raiz: [0.195, 0.31, -0.022], joelho: [0.34, 0.47, -0.13], pe: [0.45, 0.0, -0.18], voo: [0.28, 0.12, -0.07] },
];
const caminhoPerna = (q: (typeof PERNAS)[number], dobra: number, afunda: number): Vec3[] => {
  const pe: Vec3 = [mix(q.voo[0], q.pe[0], dobra), mix(q.voo[1], q.pe[1] - afunda, dobra), mix(q.voo[2], q.pe[2], dobra)];
  const j: Vec3 = [mix(mix(q.raiz[0], q.voo[0], 0.4), q.joelho[0], dobra), mix(q.raiz[1] + 0.03, q.joelho[1] - 0.04 * dobra * (1 - dobra) * 4, dobra), mix(mix(q.raiz[2], q.voo[2], 0.5), q.joelho[2], dobra)];
  const tor: Vec3 = [mix(j[0], pe[0], 0.62), mix(j[1], pe[1], 0.62) + 0.035 * dobra, mix(j[2], pe[2], 0.62)];
  return [q.raiz, j, tor, pe];
};
/** abdômen: torno com anéis de segmento */
const geoAbd = () => G("mqAbd", () => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 60; i++) { const s = i / 60, r = Math.pow(Math.sin(Math.PI * s), 0.7) * (1 + 0.07 * Math.cos(2 * Math.PI * 7 * s)) * (1 - 0.35 * s); pts.push(new THREE.Vector2(Math.max(0.001, r), s)); }
  const g = new THREE.LatheGeometry(pts, 36); g.rotateZ(-Math.PI / 2); return g; // eixo ao longo de +x, de 0 a 1
});
/** asa: elipse alongada com nervuras (textura com alfa), raiz em x = 0, ponta em x = 1 */
const texAsa = () => pinta("asaMq", 512, 128, (g) => {
  g.clearRect(0, 0, 512, 128); g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(256, 64, 252, 60, 0, 0, 2 * Math.PI); g.fill();
  g.strokeStyle = "rgba(60,90,120,0.9)"; g.lineWidth = 3; for (const y of [30, 50, 70, 92]) { g.beginPath(); g.moveTo(6, 64); g.quadraticCurveTo(250, y, 500, 64 + (y - 64) * 0.4); g.stroke(); }
  g.lineWidth = 5; g.strokeStyle = "rgba(255,255,255,0.95)"; g.beginPath(); g.ellipse(256, 64, 250, 58, 0, 0, 2 * Math.PI); g.stroke();
});
const geoAsa = () => G("mqAsa", () => { const g = new THREE.PlaneGeometry(1, 0.26, 1, 1); g.translate(0.5, 0, 0); return g; });

export type MosquitoP = {
  p: Vec3; s?: number; k: string;
  /** asa: ângulo da batida (rad) e borrão de vidro (0–1) */ asa?: number; borrao?: number; ampAsa?: number;
  /** pernas: 0 = voando (penduradas), 1 = pousado */ dobra?: number;
  /** abdômen cheio de sangue 0–1 e pulso extra */ cheio?: number; pulsoAbd?: number;
  /** luz que percorre o corpo 0–1 (−1 = nada) */ luz?: number;
  /** sangue passando pela cabeça 0–1 */ cabecaSangue?: number;
  /** giro do corpo em volta de y (rad), inclinação extra (rad, nariz para baixo) */ giro?: number; incl?: number;
  /** corpo erguido acima dos pés (m locais): antes de a probóscide descer */ ergue?: number;
  sombra?: boolean;
};
/** o MOSQUITO (corpo, cabeça, asas, pernas). A probóscide é o <Probo>, no mesmo ponto/escala. */
export const Mosquito: React.FC<MosquitoP> = ({ p, s = 1, k, asa = 0, borrao = 0, ampAsa = 1, dobra = 1, cheio = 0, pulsoAbd = 0, luz = -1, cabecaSangue = 0, giro = 0, incl = 0, ergue = 0, sombra = true }) => {
  if (s <= 0.0005) return null;
  const mC = matCorpo(), sw = 1 + 0.62 * cheio + 0.07 * pulsoAbd;
  const corCasca = mixCor(CM.mosqL, CM.sangueL, c01(cheio * 1.2));
  const mCasca = liga(matM(`casca${k}`, CM.mosqL, { transparent: true, opacity: 0.62, roughness: 0.18, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide, sheen: 0.8, sheenColor: new THREE.Color("#FFE0D8") }), 0.08 + 0.25 * cheio + 0.2 * pulsoAbd, CM.sangueL, corCasca, mix(0.92, 0.6, c01(cheio * 2)));
  const mSang = liga(matM(`sangAbd${k}`, CM.sangue, { roughness: 0.25, clearcoat: 1 }), 0.25 + 0.3 * pulsoAbd, CM.sangueL);
  const mOlho = mat("mqOlho", () => new THREE.MeshPhysicalMaterial({ color: CM.olho, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.5, sheenColor: new THREE.Color("#6E8CA8") }));
  const mAsa = mat("mqAsaM", () => new THREE.MeshPhysicalMaterial({ color: CM.ceu, map: texAsa(), transparent: true, opacity: 0.85, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color(CM.ceu), emissiveIntensity: 0.22, alphaTest: 0.02 }));
  const mAsaG = liga(mat(`mqAsaG${k}`, () => new THREE.MeshPhysicalMaterial({ color: CM.ceuL, map: texAsa(), transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color(CM.ceu), emissiveIntensity: 0.3 })) as THREE.MeshPhysicalMaterial, 0.3, undefined, undefined, 0.32 * borrao);
  const mF = matPerna("f", CM.mosq), mT = matPerna("t", CM.mosqL);
  const raizAsa: Vec3 = [0.165, 0.41, 0];
  const asaG = (lado: number, a: number, mm: THREE.Material, kk: string) => (
    <group key={kk} position={raizAsa} rotation={[0, 0, 0.2]}>
      <group rotation={[lado * (0.32 + a), lado * -0.38, 0]}>
        <mesh geometry={geoAsa()} material={mm} scale={[0.34, 0.3, 0.3]} rotation={[Math.PI / 2, 0, 0]} renderOrder={12} />
      </group>
    </group>
  );
  const A = 0.55 * ampAsa;
  const luzP = luz >= 0 && luz <= 1 ? aoLongo([CABECA, TORAX, ABDOMEN, [ABD_RAIZ[0] + 2 * ABD_L * Math.cos(ABD_ANG) * 0.95, ABD_RAIZ[1] + 2 * ABD_L * Math.sin(ABD_ANG) * 0.95, 0]], luz) : null;
  return (<group position={[p[0], p[1] + ergue * s, p[2]]} rotation={[0, giro, -incl]} scale={s}>
    {/* cabeça, olhos compostos, antenas, palpos */}
    <mesh geometry={bola(28)} material={mC} position={CABECA} scale={[0.046, 0.042, 0.042]} castShadow={sombra} />
    {[1, -1].map((l) => <mesh key={l} geometry={bola(24)} material={mOlho} position={[CABECA[0] - 0.012, CABECA[1] + 0.006, l * 0.026]} scale={[0.03, 0.034, 0.024]} />)}
    {[1, -1].map((l) => <TuboM key={`an${l}`} pts={[[CABECA[0] - 0.03, CABECA[1] + 0.02, l * 0.012], [CABECA[0] - 0.07, CABECA[1] + 0.08, l * 0.03], [CABECA[0] - 0.09, CABECA[1] + 0.15, l * 0.045]]} r={0.0035} m={mF} />)}
    {[1, -1].map((l) => [0.25, 0.45, 0.65, 0.85].map((u, i) => { const q = aoLongo([[CABECA[0] - 0.03, CABECA[1] + 0.02, l * 0.012], [CABECA[0] - 0.07, CABECA[1] + 0.08, l * 0.03], [CABECA[0] - 0.09, CABECA[1] + 0.15, l * 0.045]], u); return <mesh key={`pl${l}${i}`} geometry={bola(8)} material={mT} position={q} scale={[0.012 * (1 - 0.5 * u), 0.004, 0.012 * (1 - 0.5 * u)]} />; }))}
    {[1, -1].map((l) => <TuboM key={`pa${l}`} pts={[[CABECA[0] - 0.02, CABECA[1] - 0.03, l * 0.014], [BASE_PROBO[0] - 0.01, BASE_PROBO[1] - 0.05, l * 0.018]]} r={0.005} m={mF} />)}
    {cabecaSangue > 0.003 ? <HaloM p={[CABECA[0], CABECA[1], 0.05]} r={0.07} cor={CM.sangueL} a={0.7 * cabecaSangue} k={`cabS${k}`} frente={false} /> : null}
    {/* tórax com faixa clara */}
    <mesh geometry={bola(32)} material={mC} position={TORAX} rotation={[0, 0, 0.45]} scale={[0.085, 0.072, 0.062]} castShadow={sombra} />
    <mesh geometry={bola(20)} material={matPerna("faixa", "#8E7F76")} position={[TORAX[0] - 0.01, TORAX[1] + 0.052, 0]} rotation={[0, 0, 0.45]} scale={[0.055, 0.02, 0.022]} />
    {/* abdômen: casca translúcida em anéis + o sangue dentro */}
    <group position={ABD_RAIZ} rotation={[0, 0, ABD_ANG]}>
      {cheio > 0.004 ? <mesh geometry={bola(24)} material={mSang} position={[ABD_L * (0.95 - 0.05 * cheio), 0, 0]} scale={[ABD_L * (0.35 + 0.6 * cheio), ABD_R * sw * 0.82 * Math.sqrt(c01(cheio * 1.4)), ABD_R * sw * 0.8 * Math.sqrt(c01(cheio * 1.4))]} renderOrder={10} /> : null}
      <mesh geometry={geoAbd()} material={mCasca} scale={[2 * ABD_L, ABD_R * sw, ABD_R * sw]} renderOrder={11} castShadow={sombra} />
    </group>
    {/* asas */}
    {[1, -1].map((l) => asaG(l, A * asa * l * l, mAsa, `a${l}`))}
    {borrao > 0.01 ? [1, -1].flatMap((l) => [-1, 1].map((e) => asaG(l, A * 1.1 * e, mAsaG, `g${l}${e}`))) : null}
    {/* pernas */}
    {PERNAS.map((q, i) => { const c = caminhoPerna(q, dobra, ergue); return (<group key={i}>
      <TuboM pts={[c[0], c[1]]} r={0.0055} m={mF} sombra={sombra} />
      <TuboM pts={[c[1], c[2]]} r={0.0045} m={mT} sombra={sombra} />
      <TuboM pts={[c[2], c[3]]} r={0.0034} m={mF} sombra={sombra} />
      <mesh geometry={bola(10)} material={mF} position={c[1]} scale={0.0062} />
    </group>); })}
    {luzP ? <HaloM p={[luzP[0], luzP[1] + 0.03, 0.06]} r={0.06} cor={CM.mantL} a={0.85 * Math.sin(Math.PI * luz)} k={`luzC${k}`} /> : null}
  </group>);
};
/** onde fica um ponto local do mosquito no mundo (mesma transformação do <Mosquito>) */
export const noMosquito = (p: Vec3, s: number, loc: Vec3, giro = 0): Vec3 => { const v = V(loc).multiplyScalar(s).applyAxisAngle(new THREE.Vector3(0, 1, 0), giro); return [p[0] + v.x, p[1] + v.y, p[2] + v.z]; };

// =====================================================================================================================
// A PROBÓSCIDE: bainha (lábio) + fascículo de 6 agulhas. Acima da pele as agulhas vão da base (cabeça) até a entrada,
// juntas; abaixo da pele descem no plano do corte (z ≥ 0) e abrem em leque curto no fim.
// =====================================================================================================================
export const N_AGULHA = 6, AG_SALIVA = 2, AG_SANGUE = 3;
export type ProboP = {
  p: Vec3; s?: number; k: string;
  /** a bainha dobra para trás (0 reta, cobrindo as agulhas; 1 dobrada e de fora) */ dobra?: number;
  /** a ponta da bainha afunda na pele (covinha), m locais */ afunda?: number;
  /** profundidade das agulhas abaixo da pele (m locais) e leque 0–1 */ prof?: number; leque?: number;
  /** procurando caminho: deslocamento lateral (m locais) */ mexe?: number;
  /** inclinação das agulhas sob a pele (rad, + = para +x) */ incl?: number;
  /** a agulha da saliva com contorno manteiga 0–1; o canal do sangue cheio 0–1 + fase dos pulsos (0–1) */ salivaK?: number; sangue?: number; faseSangue?: number;
  /** brilho pérola que percorre a probóscide de cima para baixo (0–1; −1 = nada) e brilho nas pontas 0–1 */ brilho?: number; pontas?: number;
  /** sem a bainha / sem a parte acima da pele */ semBainha?: boolean; semAcima?: boolean;
  /** aparece da escala 0 (entrada de plano) */ esc?: number;
  /** probóscide erguida junto com o corpo (m locais): a ponta fica acima da pele */ ergue?: number;
};
/** os caminhos (mundo) das 6 agulhas: [acima da pele (base → entrada), abaixo (entrada → ponta)] */
export const caminhosAgulhas = (o: { p: Vec3; s?: number; prof?: number; leque?: number; mexe?: number; incl?: number }) => {
  const { p, s = 1, prof = 0.05, leque = 0, mexe = 0, incl = -0.12 } = o;
  const base = noMosquito(p, s, BASE_PROBO), E: Vec3 = [p[0], p[1], p[2]];
  const ax = V(base).sub(V(E)).normalize(), perp = new THREE.Vector3(ax.y, -ax.x, 0).normalize();
  const spread = [-16, -9, -3, 3, 9, 16].map((g) => g * RAD);
  return Array.from({ length: N_AGULHA }, (_, i) => {
    const off = (i - 2.5) * 0.0062 * s, dz = (0.0015 + 0.004 * ((i * 5) % 3) / 2) * s;
    const ac: Vec3[] = [0, 0.33, 0.66, 1].map((u) => { const b2 = V(base).lerp(V(E), u).add(perp.clone().multiplyScalar(off * (0.6 + 0.4 * u))); return [b2.x, b2.y, b2.z + dz]; });
    const ab: Vec3[] = []; const n = 10, d = Math.max(0.0005, prof * s);
    for (let j = 0; j <= n; j++) {
      const u = j / n, y = -d * u, fan = leque * c01((u - 0.55) / 0.45), ang = incl + spread[i] * fan * 1.0;
      const lat = mexe * s * Math.sin(Math.PI * u * 0.9) * u;
      const x = E[0] + off * (1 - 0.3 * u) + Math.tan(incl) * d * u + Math.sin(ang - incl) * d * 0.45 * fan * (u - 0.55) + lat;
      ab.push([x, E[1] + y, E[2] + dz]);
    }
    return { acima: ac, abaixo: ab, todo: [...ac.slice(0, -1), ...ab] as Vec3[] };
  });
};
const geoPontaAg = () => G("mqPontaAg", () => new THREE.ConeGeometry(1, 1, 12));
export const Probo: React.FC<ProboP> = ({ p, s = 1, k, dobra = 0, afunda = 0, prof = 0.05, leque = 0, mexe = 0, incl = -0.12, salivaK = 0, sangue = 0, faseSangue = 0, brilho = -1, pontas = 0, semBainha = false, semAcima = false, esc = 1, ergue = 0 }) => {
  if (esc <= 0.001) return null;
  const p0 = p; p = [p[0], p[1] + ergue * s, p[2]];
  const ag = caminhosAgulhas({ p, s, prof: ergue > 0.0005 ? 0.0001 : prof * esc, leque, mexe, incl }), r = 0.0028 * s;
  const mAg = liga(matM("agulha", CM.perola, { roughness: 0.18, clearcoat: 1, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF") }), 0.12 + 0.35 * pontas, CM.perola);
  const mSal = liga(matM("agulhaSal", CM.perola, { roughness: 0.18, clearcoat: 1 }), 0.15 + 0.85 * salivaK, CM.mant, mixCor(CM.perola, CM.mantL, salivaK));
  const mCont = liga(matVidroM(CM.mant, 0.6, "contSal", 0.9), 1.1, CM.mant, CM.mant, 0.62 * salivaK);
  const mCanal = matVidroM(CM.ceuL, 0.5, "canalSangue", 0.1);
  const mSg = liga(matM("sgAg", CM.sangue, { roughness: 0.25, clearcoat: 1 }), 0.45, CM.sangueL);
  const base = noMosquito(p, s, BASE_PROBO), E = p; void p0;
  // bainha: da base até a ponta (perto da entrada), em curva que dobra para trás (+x, o lado do corpo)
  const ax = V(base).sub(V(E)).normalize(), perp = new THREE.Vector3(ax.y, -ax.x, 0).normalize();
  const bainha: Vec3[] = Array.from({ length: 13 }, (_, i) => {
    const u = i / 12, tip = V(E).add(ax.clone().multiplyScalar(-afunda * s + 0.1 * s * dobra)).add(perp.clone().multiplyScalar(0.045 * s * dobra));
    const reto = V(base).lerp(tip, u), bojo = perp.clone().multiplyScalar(0.1 * s * dobra * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 1.3);
    return [reto.x + bojo.x, reto.y + bojo.y, reto.z + bojo.z + 0.002 * s];
  });
  const mBain = liga(matM("bainha", CM.mosqL, { transparent: true, opacity: 0.5, roughness: 0.2, clearcoat: 1, depthWrite: false, sheen: 0.7, sheenColor: new THREE.Color("#E9DCD3") }), 0.05, CM.mosqL, undefined, mix(0.45, 0.85, dobra));
  const gl = brilho >= 0 && brilho <= 1 ? aoLongo([base, E], brilho) : null;
  return (<group>
    {ag.map((q, i) => { const pts = semAcima ? q.abaixo : q.todo, fim = q.abaixo[q.abaixo.length - 1], ant = q.abaixo[q.abaixo.length - 2], dir = V(fim).sub(V(ant)).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const m = i === AG_SALIVA ? mSal : i === AG_SANGUE && sangue > 0 ? mCanal : mAg;
      return (<group key={i}>
        <TuboM pts={pts} r={i === AG_SANGUE && sangue > 0 ? r * 1.25 : r} m={m} ordem={i === AG_SANGUE && sangue > 0 ? 14 : 0} />
        <mesh geometry={geoPontaAg()} material={m} position={[fim[0] + dir.x * 2.6 * r, fim[1] + dir.y * 2.6 * r, fim[2]]} quaternion={quat} scale={[r * 1.05, 5.5 * r, r * 1.05]} />
        {i === AG_SALIVA && salivaK > 0.01 ? <TuboM pts={pts} r={r * 2.1} m={mCont} ordem={13} radial={8} /> : null}
        {pontas > 0.01 ? <HaloM p={[fim[0] + dir.x * 6 * r, fim[1] + dir.y * 6 * r, fim[2] + 0.004 * s]} r={0.012 * s} cor={CM.perola} a={0.85 * pontas} k={`pt${k}${i}`} /> : null}
      </group>);
    })}
    {/* o sangue subindo pelo canal: uma coluna vermelho-escura + 3 pulsos */}
    {sangue > 0.004 ? (() => { const pts = semAcima ? ag[AG_SANGUE].abaixo.slice().reverse() : ag[AG_SANGUE].todo.slice().reverse(), ate = c01(sangue);
      return (<group>
        <TuboM pts={trecho(pts, 0, ate, 16)} r={r * 0.85} m={mSg} ordem={12} />
        {[0, 1, 2].map((j) => { const u = ((faseSangue + j / 3) % 1) * ate; return <mesh key={j} geometry={bola(12)} material={mSg} position={aoLongo(pts, u)} scale={r * 1.35} renderOrder={12} />; })}
      </group>); })() : null}
    {!semBainha && !semAcima ? <TuboM pts={bainha} r={0.0105 * s} m={mBain} ordem={15} radial={14} /> : null}
    {!semBainha && !semAcima ? <mesh geometry={bola(14)} material={mBain} position={bainha[bainha.length - 1]} scale={0.0115 * s} renderOrder={15} /> : null}
    {gl ? <HaloM p={[gl[0], gl[1], gl[2] + 0.015 * s]} r={0.03 * s} cor={CM.perola} a={0.95 * Math.sin(Math.PI * brilho)} k={`gl${k}`} /> : null}
  </group>);
};
/** ponta (mundo) de uma agulha */
export const pontaAgulha = (o: Parameters<typeof caminhosAgulhas>[0], i: number): Vec3 => { const a = caminhosAgulhas(o)[i].abaixo; return a[a.length - 1]; };

// =====================================================================================================================
// SALIVA: gotinhas translúcidas azul-céu; dentro, partículas amarelo-manteiga (a substância)
// =====================================================================================================================
export type Gota = { p: Vec3; r: number; a?: number; part?: number; brilhoPart?: number; semente?: number };
const geoGota = () => G("mqGota", () => new THREE.SphereGeometry(1, 24, 16));
export const GotasSaliva: React.FC<{ gotas: Gota[]; t: number; k: string }> = ({ gotas, t, k }) => {
  const mG = matVidroM(CM.ceu, 0.55, `gota${k}`, 0.35), mN = matVidroM(CM.ceuL, 0.8, "gotaN", 0.6);
  const mP = liga(matM("partSub", CM.mant, { roughness: 0.3 }), 1.25, CM.mant);
  const parts: { p: Vec3; r: number }[] = [];
  gotas.forEach((g, gi) => { const sm = g.semente ?? gi; for (let i = 0; i < 6; i++) { const fr = c01((g.part ?? 0) * 6 - i); if (fr <= 0) continue; const ang = 2 * Math.PI * hash(i, sm) + t * (0.8 + hash(i, sm + 3)), rr = g.r * 0.55 * Math.sqrt(hash(i, sm + 7)); parts.push({ p: [g.p[0] + rr * Math.cos(ang), g.p[1] + rr * Math.sin(ang) * 0.8, g.p[2] + g.r * 0.4], r: g.r * 0.16 * fr }); } });
  return (<group>
    {gotas.map((g, i) => g.r <= 0.0005 ? null : (<group key={i}>
      <mesh geometry={geoGota()} material={mG} position={g.p} scale={g.r} renderOrder={16} />
      <mesh geometry={bola(10)} material={mN} position={[g.p[0] - g.r * 0.35, g.p[1] + g.r * 0.4, g.p[2] + g.r * 0.75]} scale={g.r * 0.18} renderOrder={17} />
    </group>))}
    {parts.length ? <Inst g={bola(10)} m={mP} n={parts.length} f={(i, o) => { o.position.set(...parts[i].p); o.scale.setScalar(Math.max(1e-5, parts[i].r)); }} ordem={18} /> : null}
    {gotas.map((g, i) => (g.brilhoPart ?? 0) > 0.01 ? <HaloM key={`h${i}`} p={[g.p[0], g.p[1], g.p[2] + g.r]} r={g.r * 1.5} cor={CM.mant} a={0.45 * (g.brilhoPart ?? 0)} k={`gh${k}${i}`} /> : null)}
  </group>);
};
/** partículas soltas da substância (manteiga), com brilho */
export const Particulas: React.FC<{ pts: { p: Vec3; r: number }[]; k: string; brilho?: number }> = ({ pts, k, brilho = 1 }) => {
  const mP = liga(matM(`partS${k}`, CM.mant, { roughness: 0.3 }), 1.1 + 0.4 * brilho, CM.mant);
  return (<group>
    {pts.length ? <Inst g={bola(12)} m={mP} n={pts.length} f={(i, o) => { o.position.set(...pts[i].p); o.scale.setScalar(Math.max(1e-5, pts[i].r)); }} ordem={18} /> : null}
    {pts.map((q, i) => q.r > 0.001 ? <HaloM key={i} p={[q.p[0], q.p[1], q.p[2] + q.r]} r={q.r * 3} cor={CM.mant} a={0.35 * brilho} k={`ph${k}${i}`} /> : null)}
  </group>);
};

// =====================================================================================================================
// VASO SANGUÍNEO de vidro (ao longo de x) com o sangue correndo; células vermelhas e PLAQUINHAS (discos claros)
// =====================================================================================================================
const texSangue = () => pinta("sangueMq", 256, 64, (g) => { const l = g.createLinearGradient(0, 0, 256, 0); for (let i = 0; i <= 8; i++) l.addColorStop(i / 8, i % 2 ? "#8E1626" : "#6A0E1A"); g.fillStyle = l; g.fillRect(0, 0, 256, 64); g.fillStyle = "rgba(255,160,160,0.12)"; g.fillRect(0, 8, 256, 8); }, { rep: true });
export type VasoP = { c: Vec3; R: number; L: number; t: number; k: string; vel?: number; esc?: number; plaq?: number; junta?: number; separa?: number; saliva?: number; pulso?: number; nCel?: number };
export const Vaso: React.FC<VasoP> = ({ c, R, L, t, k, vel = 0.12, esc = 1, plaq = 0, junta = 0, separa = 0, saliva = 0, pulso = 0, nCel = 26 }) => {
  if (esc <= 0.001) return null;
  const mV = matVidroM(CM.ceuL, 0.22, `vaso${k}`, 0.08);
  const mS = mat(`sangueV${k}`, () => { const tx = texSangue().clone(); tx.needsUpdate = true; tx.repeat.set(L / 0.12, 1); return new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.3, clearcoat: 0.6, emissive: new THREE.Color(CM.sangueF), emissiveIntensity: 0.25, transparent: true, opacity: 0.9 }); }) as THREE.MeshPhysicalMaterial;
  if (mS.map) mS.map.offset.x = -((t * vel) / 0.12) % 1;
  mS.emissiveIntensity = 0.25 + 0.3 * pulso;
  const mCel = liga(matM("celula", CM.sangueL, { roughness: 0.3 }), 0.3, CM.sangue);
  const mPl = liga(matM("plaq", CM.plaq, { roughness: 0.35, clearcoat: 0.6 }), 0.35, CM.plaq);
  const mSal = matVidroM(CM.ceu, 0.5, `salV${k}`, 0.45);
  const r = R * esc, x0 = c[0] - L / 2;
  // ponto do aglomerado (onde as plaquinhas se juntam)
  const xa = c[0] + 0.02;
  return (<group>
    <mesh geometry={G(`vasoCas${R}_${L}`, () => new THREE.CylinderGeometry(R, R, L, 40, 1, true))} material={mV} position={c} rotation={[0, 0, Math.PI / 2]} scale={[esc, 1, esc]} renderOrder={20} />
    <mesh geometry={G(`vasoSg${R}_${L}`, () => new THREE.CylinderGeometry(R * 0.86, R * 0.86, L, 32, 1, true))} material={mS} position={c} rotation={[0, 0, Math.PI / 2]} scale={[esc, 1, esc]} renderOrder={4} />
    <Inst g={G("celG", () => new THREE.SphereGeometry(1, 14, 10))} m={mCel} n={nCel} ordem={5} f={(i, o) => {
      const u = (((hash(i, 2) * L + t * vel * (0.85 + 0.3 * hash(i, 4))) % L) + L) % L, ang = 2 * Math.PI * hash(i, 6), rr = r * 0.55 * Math.sqrt(hash(i, 8));
      o.position.set(x0 + u, c[1] + rr * Math.sin(ang), c[2] + rr * Math.cos(ang)); o.rotation.set(t * 2 + i, i, 0); o.scale.set(r * 0.2, r * 0.2, r * 0.07);
    }} />
    {plaq > 0.003 ? <Inst g={G("plaqG", () => new THREE.CylinderGeometry(1, 1, 0.35, 16))} m={mPl} n={9} ordem={6} f={(i, o) => {
      const u0 = (((hash(i, 12) * L * 0.6 + t * vel * 0.8) % L) + L) % L, solto: Vec3 = [x0 + u0, c[1] + r * 0.5 * (hash(i, 14) - 0.5), c[2] + r * 0.45 * (hash(i, 16) - 0.3)];
      const ag: Vec3 = [xa + r * 0.28 * Math.cos(i * 2.4), c[1] + r * 0.22 * Math.sin(i * 2.4), c[2] + r * 0.15];
      const kj = junta * (1 - separa), sep: Vec3 = [xa + (i - 4) * r * 0.42 + t * vel * 0.5 * separa, c[1] + r * 0.55 * (hash(i, 18) - 0.5), c[2] + r * 0.3];
      const q = [0, 1, 2].map((j) => mix(mix(solto[j], ag[j], kj), sep[j], separa * (1 - 0)));
      o.position.set(q[0], q[1], q[2]); o.rotation.set(1.2 + i, 0.6 * i, 0.3 * t + i); o.scale.setScalar(r * 0.17 * plaq);
    }} /> : null}
    {saliva > 0.01 ? [0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={geoGota()} material={mSal} position={[xa - 0.02 + (i - 2) * r * 0.55 * saliva + 0.03 * saliva * Math.sin(t * 2 + i), c[1] + r * 0.35 * Math.sin(i * 1.7), c[2] + r * 0.3]} scale={r * (0.18 + 0.12 * hash(i, 22)) * c01(saliva * 1.5)} renderOrder={21} />) : null}
  </group>);
};

// =====================================================================================================================
// TERMINAÇÕES NERVOSAS: fios pérola que sobem da derme e terminam em pontinhas receptoras (bulbo + 3 dedinhos), no plano do
// corte. Pulsos coral correm da ponta para baixo; capuz manteiga cobre a ponta.
// =====================================================================================================================
export type Nervo = { base: Vec3; ponta: Vec3; curva?: number };
/** caminho de um nervo (da base até a ponta), em S suave */
export const caminhoNervo = (n: Nervo): Vec3[] => Array.from({ length: 9 }, (_, i) => { const u = i / 8, cv = n.curva ?? 0.04; return [mix(n.base[0], n.ponta[0], u) + cv * Math.sin(Math.PI * u * 1.5), mix(n.base[1], n.ponta[1], u), mix(n.base[2], n.ponta[2], u)]; });
export type PulsoDor = { n: number; u: number; a: number };
export const Nervos: React.FC<{ nervos: Nervo[]; k: string; esc?: number; brilho?: number; apaga?: number; capuz?: number[]; pulsos?: PulsoDor[]; r?: number }> = ({ nervos, k, esc = 1, brilho = 0.3, apaga = 0, capuz = [], pulsos = [], r = 0.006 }) => {
  if (esc <= 0.001) return null;
  const mN = liga(matM(`nervo${k}`, CM.perola, { roughness: 0.25, clearcoat: 1, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF") }), 0.15 + 0.5 * brilho * (1 - 0.7 * apaga), CM.perola, mixCor(CM.perola, "#C9CED8", apaga));
  const mCap = liga(matM(`capuz${k}`, CM.mant, { roughness: 0.3, transparent: true, opacity: 0.9 }), 0.9, CM.mant);
  const mP = liga(matM(`pulso${k}`, CM.coral, { roughness: 0.3 }), 1.6, CM.coral);
  return (<group>
    {nervos.map((n, i) => { const pts = caminhoNervo(n).map((q) => [n.base[0] + (q[0] - n.base[0]) * esc, n.base[1] + (q[1] - n.base[1]) * esc, q[2]] as Vec3), pt = pts[pts.length - 1], cp = capuz[i] ?? 0;
      return (<group key={i}>
        <TuboM pts={pts} r={r} m={mN} />
        <mesh geometry={bola(16)} material={mN} position={pt} scale={r * 2.2 * esc} />
        {[-1, 0, 1].map((d) => <TuboM key={d} pts={[pt, [pt[0] + d * r * 3.2 * esc, pt[1] + r * 3.6 * esc, pt[2]], [pt[0] + d * r * 4.6 * esc, pt[1] + r * 5.6 * esc, pt[2]]]} r={r * 0.55} m={mN} />)}
        {[-1, 0, 1].map((d) => <mesh key={`b${d}`} geometry={bola(10)} material={mN} position={[pt[0] + d * r * 4.6 * esc, pt[1] + r * 5.6 * esc, pt[2]]} scale={r * 1.15 * esc} />)}
        {cp > 0.003 ? <mesh geometry={G("capuzG", () => new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.62))} material={mCap} position={[pt[0], pt[1] + r * 2.2, pt[2] + 0.002]} scale={[r * 6.5 * cp, r * 7 * cp, r * 4 * cp]} renderOrder={19} /> : null}
        {cp > 0.003 ? <HaloM p={[pt[0], pt[1] + r * 4, pt[2] + r * 4]} r={r * 7 * cp} cor={CM.mant} a={0.25 * cp} k={`cap${k}${i}`} /> : null}
      </group>);
    })}
    {pulsos.map((q, i) => { if (q.a <= 0.01) return null; const n = nervos[q.n], pts = caminhoNervo(n).slice().reverse(), pp = aoLongo(pts, q.u);
      return (<group key={`p${i}`}>
        <mesh geometry={bola(14)} material={mP} position={[pp[0], pp[1], pp[2] + r]} scale={r * 1.9 * q.a} renderOrder={22} />
        <HaloM p={[pp[0], pp[1], pp[2] + r * 3]} r={r * 7 * q.a} cor={CM.coral} a={0.75 * q.a} k={`pd${k}${i}`} />
      </group>);
    })}
  </group>);
};

// ---------- poeira e brilho (instanciados, semente fixa) ----------
export const Poeira: React.FC<{ c: Vec3; tam: Vec3; t: number; n?: number; r?: number; k: string; a?: number }> = ({ c, tam, t, n = 36, r = 0.003, k, a = 0.5 }) => {
  const m = mat(`poeira${k}`, () => new THREE.MeshBasicMaterial({ color: CM.mantL, transparent: true, opacity: 0.5, depthWrite: false })) as THREE.MeshBasicMaterial;
  m.opacity = a;
  return <Inst g={bola(8)} m={m} n={n} ordem={3} f={(i, o) => {
    const ph = 2 * Math.PI * hash(i, 31), w = (2 * Math.PI) / PERM.p540;
    o.position.set(c[0] + tam[0] * (hash(i, 33) - 0.5) + 0.04 * tam[0] * Math.sin(w * t + ph), c[1] + tam[1] * (hash(i, 35) - 0.5) + 0.05 * tam[1] * Math.sin(w * 2 * t + ph * 1.3), c[2] + tam[2] * (hash(i, 37) - 0.5));
    o.scale.setScalar(r * (0.5 + hash(i, 39)) * (0.75 + 0.25 * Math.sin((2 * Math.PI * t) / PERM.p90 + ph)));
  }} />;
};

// ---------- o braço macro (creme, com poros) deitado ao longo de x ----------
const texPorosB = () => pinta("porosBraco", 512, 256, (g, r) => { g.fillStyle = "#B8B8B8"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 420; i++) { g.fillStyle = r() > 0.4 ? "#6E6E6E" : "#E2E2E2"; g.beginPath(); g.arc(r() * 512, r() * 256, 0.8 + r() * 2, 0, 6.283); g.fill(); } g.strokeStyle = "rgba(140,140,140,0.5)"; for (let i = 0; i < 14; i++) { const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 10 * (r() - 0.5), 340, y + 10 * (r() - 0.5), 512, y); g.stroke(); } }, { rep: true, cor: false });
export const BracoMacro: React.FC<{ p: Vec3; R: number; L: number; marca?: number }> = ({ p, R, L, marca = 0 }) => {
  const m = mat("bracoM", () => { const b = texPorosB().clone(); b.repeat.set(4, 2); b.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ color: CM.creme, roughness: 0.5, bumpMap: b, bumpScale: 0.7, clearcoat: 0.3, sheen: 0.6, sheenColor: new THREE.Color("#FFF0DC") }); });
  return (<group position={p}>
    <mesh geometry={G(`braco${R}_${L}`, () => new THREE.CapsuleGeometry(R, L, 12, 64))} rotation={[0, 0, Math.PI / 2]} material={m} castShadow receiveShadow />
    {marca > 0.01 ? <HaloM p={[0, R + 0.002, 0.004]} r={R * 0.3} cor={CM.coralL} a={0.3 * marca} k="marcaB" frente={false} /> : null}
  </group>);
};

// ---------- fundo dos macros: o quarto azul-petróleo desfocado, com a luz quente do abajur (bokeh, CSS) ----------
export const FundoQuarto: React.FC<{ dx?: number; dy?: number; z?: number; luz?: number; borra?: number; abajur?: [number, number] }> = ({ dx = 0, dy = 0, z = 1, luz = 1, borra = 26, abajur = [760, 640] }) => (
  <AbsoluteFill style={{ backgroundColor: CM.petroleoF, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -360, top: -360, width: 1800, height: 2640, transform: `translate(${dx}px, ${dy}px) scale(${z})`, transformOrigin: "900px 1320px", filter: `blur(${borra}px)` }}>
      <svg width={1800} height={2640} viewBox="0 0 1800 2640">
        <defs>
          <linearGradient id="mqParede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#173040" /><stop offset="0.6" stopColor={CM.petroleo} /><stop offset="1" stopColor="#152A36" /></linearGradient>
          <radialGradient id="mqAbajur"><stop offset="0" stopColor="#FFE3A8" stopOpacity={0.95} /><stop offset="0.35" stopColor="#F6B96A" stopOpacity={0.55} /><stop offset="1" stopColor="#F6B96A" stopOpacity={0} /></radialGradient>
        </defs>
        <rect x={0} y={0} width={1800} height={2640} fill="url(#mqParede)" />
        <rect x={0} y={1820} width={1800} height={820} fill="#0E1D26" />
        <rect x={-40} y={1650} width={1900} height={210} rx={40} fill="#3A4E58" opacity={0.55} />
        <circle cx={abajur[0] + 360} cy={abajur[1] + 360} r={520} fill="url(#mqAbajur)" opacity={0.85 * luz} />
        {[[300, 820, 120, 0.22], [1460, 980, 150, 0.2], [1120, 520, 90, 0.28], [520, 1500, 110, 0.14], [1580, 1660, 130, 0.12], [240, 360, 80, 0.16]].map(([x, y, r, a], i) => <circle key={i} cx={x} cy={y} r={r} fill="#FFD9A0" opacity={a * luz} />)}
      </svg>
    </div>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(4,12,18,0.5) 100%)" }} />
  </AbsoluteFill>
);

export { G, bola, c01, hash, mat, mix, mixCor };
