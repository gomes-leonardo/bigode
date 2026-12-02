// Base das cenas do Short "papel": câmera (o assunto sempre no centro exato), cena de mesa com luz rasante e sombra,
// foco raso (desfoque em cima e embaixo do quadro), mãos anônimas desenhadas e as peças de papel dobrado.
import React from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { BlocoPapel, CenaEspaco, EASE_IN_OUT, EASE_OUT_EXPO, Fiapos, MARFIM, MesaPapel, NANQUIM as N, Traco, camOrbita, matContorno, texCamadas, texFibraCor, texFibraRelevo, type Cam } from "../../kit";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { FPS } from "./tempo";

export const useT = () => useCurrentFrame() / FPS;
export const c01 = (x: number) => Math.min(1, Math.max(0, x));
export const rampa = (t: number, a: number, b: number, e: (x: number) => number = EASE_IN_OUT) => e(c01((t - a) / (b - a)));
export const punch = (t: number, em: number, fica = 0.35) => (t < em ? 0 : t < em + 4 / FPS ? EASE_OUT_EXPO((t - em) / (4 / FPS)) : 1 - (1 - fica) * rampa(t, em + 4 / FPS, em + 0.6));
export const pulso = (t: number, em: number, dur = 0.3) => (t < em ? 0 : Math.max(0, 1 - (t - em) / dur) ** 2);
/** mola amortecida: 0 antes de `em`, passa de 1 e assenta (entrada com quique) */
export const mola = (t: number, em: number, dur = 0.5) => { const x = (t - em) / dur; return x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(9 * x); };
export const fovP = (fov: number, e: number) => (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / (1 + 0.12 * e)) * 180) / Math.PI;
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const hash = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export const linear = (x: number) => x;

export const CX = 540, CY = 960;
export const BEGE = N.papel, BEGE_S = "#DCCFB1", PELE = "#E6CDA4", PELE_S = "#C9A877", ESPACO = "#17120E";

export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>;
export const poli = (pts: Pt[]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";

// ---------- câmera: o assunto (`centro`) cai sempre no centro exato da tela ----------
export const camP = (o: { centro?: Vec3; dist: number; giro?: number; elev?: number; e?: number }): Cam => camOrbita({ centro: o.centro ?? [0, 0, 0], dist: o.dist, giro: o.giro ?? 0, elev: o.elev ?? 0.3, fov: fovP(30, o.e ?? 0) });
export const ppuDe = (dist: number, e = 0) => 960 / (Math.tan((fovP(30, e) * Math.PI) / 360) * dist);
export const projetor = (cam: Cam) => {
  const c = new THREE.PerspectiveCamera(cam.fov ?? 30, 1080 / 1920, 0.1, 4000);
  c.position.set(...cam.pos); c.up.set(0, 1, 0); c.lookAt(...cam.alvo); c.updateProjectionMatrix(); c.updateMatrixWorld();
  return (p: Vec3): Pt => { const v = new THREE.Vector3(...p).project(c); return [(v.x * 0.5 + 0.5) * 1080, (1 - (v.y * 0.5 + 0.5)) * 1920]; };
};
/** direção da luz rasante: `az` = de onde vem no plano da mesa (rad, 0 = +x, π/2 = de trás), `alt` = altura em graus */
export const luzRasante = (az: number, alt = 15): Vec3 => { const a = (alt * Math.PI) / 180; return [Math.cos(az) * Math.cos(a), Math.sin(a), -Math.sin(az) * Math.cos(a)]; };

/** luz dura própria da cena de papel (a do kit fica desligada): sombra com folga para luz rasante */
const LuzMesa: React.FC<{ dir: Vec3; alvo: Vec3; forca: number; area: number }> = ({ dir, alvo, forca, area }) => {
  const ref = React.useRef<THREE.DirectionalLight>(null), n = Math.hypot(...dir) || 1, pos: Vec3 = [alvo[0] + (dir[0] / n) * 40, alvo[1] + (dir[1] / n) * 40, alvo[2] + (dir[2] / n) * 40];
  React.useLayoutEffect(() => { const l = ref.current; if (!l) return; l.target.position.set(...alvo); l.target.updateMatrixWorld(); });
  return <directionalLight ref={ref} position={pos} intensity={Math.PI * forca} castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-area} shadow-camera-right={area} shadow-camera-top={area} shadow-camera-bottom={-area} shadow-camera-near={1} shadow-camera-far={120} shadow-bias={-0.0012} shadow-normalBias={0.05} />;
};
/** cena de mesa: papel MeshStandard sob luz dura com sombra; `amb`/`dir` em múltiplos de π; `area` = meia largura da sombra */
export const Cena: React.FC<{ cam: Cam; luz?: Vec3; alvo?: Vec3; fundo?: string; amb?: number; dir?: number; area?: number; atras?: React.ReactNode; sobre?: React.ReactNode; children?: React.ReactNode }> = ({ cam, luz = luzRasante(2.2), alvo = [0, 0, 0], fundo = BEGE, amb = 0.5, dir = 1.3, area = 10, atras, sobre, children }) => (
  <CenaEspaco nanquim cam={cam} estrelas={0} fundo={fundo} direcaoLuz={luz} alvoLuz={alvo} ambNq={amb} luzNq={0} fundo2D={atras} camada2D={sobre}><LuzMesa dir={luz} alvo={alvo} forca={dir} area={area} />{children}</CenaEspaco>
);
/** foco raso: desfoca o alto e a base do quadro; a faixa em volta de `y` fica nítida */
export const FocoRaso: React.FC<{ y?: number; faixa?: number; forca?: number }> = ({ y = CY, faixa = 520, forca = 9 }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: y - faixa / 2, backdropFilter: `blur(${forca}px)`, WebkitBackdropFilter: `blur(${forca}px)`, maskImage: "linear-gradient(to bottom, black 0%, black 45%, transparent 100%)", WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 45%, transparent 100%)" }} />
    <div style={{ position: "absolute", left: 0, top: y + faixa / 2, width: 1080, height: 1920 - (y + faixa / 2), backdropFilter: `blur(${forca}px)`, WebkitBackdropFilter: `blur(${forca}px)`, maskImage: "linear-gradient(to top, black 0%, black 45%, transparent 100%)", WebkitMaskImage: "linear-gradient(to top, black 0%, black 45%, transparent 100%)" }} />
  </>
);

/** fiapos de celulose desenhados (2D) ao longo de um segmento da tela: fios curtos saindo do vinco / da borda */
export const FiaposTela: React.FC<{ a: Pt; b: Pt; n?: number; tam?: number; seed?: number; lado?: number }> = ({ a, b, n = 90, tam = 34, seed = 1, lado = 0 }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return (<g>{Array.from({ length: n }, (_, i) => {
    const u = hash(i, seed * 7 + 1), l = tam * (0.25 + hash(i, seed * 7 + 2) ** 2 * 1.5), s = lado || (hash(i, seed * 7 + 3) < 0.5 ? -1 : 1), inc = (hash(i, seed * 7 + 4) - 0.5) * 1.6, x0 = a[0] + dx * u, y0 = a[1] + dy * u;
    const x1 = x0 + (nx * s + (dx / L) * inc) * l, y1 = y0 + (ny * s + (dy / L) * inc) * l, cx = (x0 + x1) / 2 + (dx / L) * l * 0.4 * (hash(i, seed * 7 + 5) - 0.5), cy = (y0 + y1) / 2 + (dy / L) * l * 0.4 * (hash(i, seed * 7 + 6) - 0.5), claro = hash(i, seed * 7 + 8) < 0.42;
    return <path key={i} d={`M${x0.toFixed(1)} ${y0.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`} stroke={claro ? "#FFFDF6" : N.tintaL} strokeWidth={claro ? 2.6 : 1.9} strokeLinecap="round" fill="none" opacity={claro ? 0.95 : 0.7} />;
  })}</g>);
};

// ---------- mãos anônimas (2D, traço do canal) ----------
/** um dedo; a ponta fica em (x, y); rot = 0 aponta para baixo */
export const Dedo: React.FC<{ x: number; y: number; rot?: number; esc?: number; unha?: boolean }> = ({ x, y, rot = 0, esc = 1, unha = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${esc})`}>
    <path d="M-58 -1600 V-64 Q-58 0 0 0 Q58 0 58 -64 V-1600 Z" fill={PELE} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" />
    <path d="M30 -1600 V-70 Q30 -30 6 -8 Q58 -6 58 -64 V-1600 Z" fill={PELE_S} opacity={0.55} />
    {unha ? <path d="M-34 -100 Q-34 -24 0 -24 Q34 -24 34 -100 Z" fill="#F1E0C2" stroke={N.tinta} strokeWidth={5} /> : null}
    {[-196, -218, -400, -420].map((dy, i) => <Traco key={i} pts={[[-40, dy], [0, dy + 9], [40, dy]]} w={5} seed={`dd${i}`} opacidade={0.5} />)}
  </g>
);
/** mão que entra de lado: indicador + polegar em pinça; (x, y) = ponto que a pinça segura; lado = -1 (esquerda) ou 1 */
export const MaoPinca: React.FC<{ x: number; y: number; lado: -1 | 1; abre?: number; esc?: number }> = ({ x, y, lado, abre = 0, esc = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${lado * esc} ${esc})`}>
    <path d="M-1500 -330 L-520 -330 Q-380 -330 -330 -230 L-300 120 Q-330 260 -520 290 L-1500 330 Z" fill={PELE} stroke={N.tinta} strokeWidth={10} strokeLinejoin="round" />
    <Dedo x={-6} y={58 + abre * 60} rot={-78 + abre * 8} esc={0.9} unha={false} />
    <Dedo x={0} y={-10 - abre * 50} rot={-104 - abre * 8} esc={1} />
    <Traco pts={[[-500, -250], [-420, -60], [-470, 180]]} w={7} seed="pm1" opacidade={0.45} />
  </g>
);

// ---------- papel dobrado ----------
export const ESP = 0.07;
/** uma dobra: duas abas planas que se encontram no vinco (eixo x, na origem do grupo). `perto`/`longe` = ângulo de
 *  cada aba (rad): 0 = deitada na mesa; aba de longe em π = dobrada por cima da de perto. O vinco fica em y = altura. */
export const Dobra: React.FC<{ perto: number; longe: number; larg?: number; prof?: number; x0?: number; esp?: number; camadas?: number; fibra?: number; translucida?: number; fiapos?: number; rasgo?: number }> = ({ perto, longe, larg = 8, prof = 5, x0 = -3.2, esp = ESP, camadas = 1, fibra = 0.7, translucida = 0.16, fiapos = 1, rasgo = 0 }) => {
  const h = prof * Math.sin(perto) + esp, xd = x0 + larg / 2;
  const lente = React.useMemo(() => { const s = new THREE.Shape(), n = 14; s.moveTo(-0.62, 0); for (let i = 1; i <= n; i++) { const u = i / n; s.lineTo(-0.62 + 1.24 * u, (0.03 + 0.11 * Math.sin(u * Math.PI)) * (i % 2 ? 1 : 0.55) * (i === n ? 0 : 1)); } s.lineTo(-0.62, 0); return new THREE.ShapeGeometry(s); }, []);
  return (
    <group position={[0, h, 0]}>
      <group rotation={[perto, 0, 0]}>
        <BlocoPapel larg={larg} esp={esp} prof={prof} camadas={camadas} pos={[x0, -esp / 2, prof / 2]} contorno={0.02} fibra={fibra} relevo={1} translucida={translucida} />
        {rasgo > 0 ? <mesh geometry={lente} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} scale={[rasgo, rasgo, 1]}><meshBasicMaterial color={N.tintaS} side={THREE.DoubleSide} /></mesh> : null}
      </group>
      <group rotation={[longe, 0, 0]}>
        <BlocoPapel larg={larg} esp={esp} prof={prof} camadas={camadas} pos={[x0, -esp / 2, -prof / 2]} contorno={0.02} fibra={fibra} relevo={1} />
        {rasgo > 0 ? <mesh geometry={lente} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} scale={[rasgo, rasgo, 1]}><meshBasicMaterial color={N.tintaS} side={THREE.DoubleSide} /></mesh> : null}
      </group>
      {fiapos > 0 ? <><Fiapos de={[x0 - larg / 2 + 0.2, 0.004, 0]} ate={[xd, 0.004, 0]} n={Math.round(260 * fiapos)} tam={0.07} seed={11} cor="#BFAE8A" /><Fiapos de={[x0 - larg / 2 + 0.2, 0.006, 0]} ate={[xd, 0.006, 0]} n={Math.round(140 * fiapos)} tam={0.05} seed={12} cor="#FFFFFF" /></> : null}
      {fiapos > 0 ? <Fiapos de={[xd, 0, 0]} ate={[xd, -prof * Math.sin(perto), prof * Math.cos(perto)]} n={Math.round(110 * fiapos)} tam={0.06} seed={21} cor="#CDBE9C" /> : null}
      {rasgo > 0 ? <><Fiapos de={[-0.6 * rasgo, 0.01, 0]} ate={[0.6 * rasgo, 0.01, 0]} n={150} tam={0.16} seed={31} cor={MARFIM} /><Fiapos de={[-0.6 * rasgo, 0.012, 0]} ate={[0.6 * rasgo, 0.012, 0]} n={90} tam={0.12} seed={32} cor="#A89673" /></> : null}
    </group>
  );
};
/** pilha maciça dobrada num arco (a "sétima dobra" que não fecha): braço deitado + curva de `phi` rad + braço que
 *  sobe. Laterais com as camadas, faces de fora e de dentro com fibra. Origem = centro da curva, no tampo da mesa. */
const geoArco = (T: number, R0: number, phi: number, L: number, W: number) => {
  // linha de centro no plano (z, y): braço deitado de z = L até 0, curva para cima em volta de (0, T + R0), braço que sobe
  const rc = R0 + T / 2, arco = rc * phi, total = L * 2 + arco, NP = 84;
  const em = (s: number) => {
    if (s <= L) return { z: L - s, y: T / 2, nz: 0, ny: 1, tz: -1, ty: 0 };
    const a = Math.min(phi, (s - L) / rc), d = Math.max(0, s - L - arco);
    return { z: -Math.sin(a) * rc - Math.cos(a) * d, y: T + R0 - Math.cos(a) * rc + Math.sin(a) * d, nz: Math.sin(a), ny: Math.cos(a), tz: -Math.cos(a), ty: Math.sin(a) };
  };
  const pts = Array.from({ length: NP + 1 }, (_, i) => { const s = (i / NP) * total; return { ...em(s), s }; });
  const pos: number[] = [], uv: number[] = [], idx: number[][] = [[], []];
  // quad com a normal virada para `fora` (acerta a ordem dos vértices sozinho)
  const quad = (g: number, v: number[][], u: number[][], fora: number[]) => {
    const [a, b, c] = v, e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const ok = n[0] * fora[0] + n[1] * fora[1] + n[2] * fora[2] >= 0, vv = ok ? v : [v[0], v[3], v[2], v[1]], uu = ok ? u : [u[0], u[3], u[2], u[1]], i0 = pos.length / 3;
    vv.forEach((x) => pos.push(...x)); uu.forEach((x) => uv.push(...x)); idx[g].push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  };
  const f = 0.7, h = T / 2;
  for (let i = 0; i < NP; i++) {
    const p = pts[i], q = pts[i + 1];
    const pi = [p.y + p.ny * h, p.z + p.nz * h], qi = [q.y + q.ny * h, q.z + q.nz * h], po = [p.y - p.ny * h, p.z - p.nz * h], qo = [q.y - q.ny * h, q.z - q.nz * h];
    quad(0, [[-W / 2, pi[0], pi[1]], [W / 2, pi[0], pi[1]], [W / 2, qi[0], qi[1]], [-W / 2, qi[0], qi[1]]], [[0, p.s * f], [W * f, p.s * f], [W * f, q.s * f], [0, q.s * f]], [0, p.ny, p.nz]);
    quad(0, [[-W / 2, po[0], po[1]], [W / 2, po[0], po[1]], [W / 2, qo[0], qo[1]], [-W / 2, qo[0], qo[1]]], [[0, p.s * f], [W * f, p.s * f], [W * f, q.s * f], [0, q.s * f]], [0, -p.ny, -p.nz]);
    [1, -1].forEach((l) => quad(1, [[(l * W) / 2, po[0], po[1]], [(l * W) / 2, qo[0], qo[1]], [(l * W) / 2, qi[0], qi[1]], [(l * W) / 2, pi[0], pi[1]]], [[p.s * 0.4, 0], [q.s * 0.4, 0], [q.s * 0.4, 1], [p.s * 0.4, 1]], [l, 0, 0]));
  }
  [[pts[0], -1], [pts[NP], 1]].forEach(([r, sinal]) => { const p = r as (typeof pts)[0], k = sinal as number; quad(1, [[-W / 2, p.y - p.ny * h, p.z - p.nz * h], [W / 2, p.y - p.ny * h, p.z - p.nz * h], [W / 2, p.y + p.ny * h, p.z + p.nz * h], [-W / 2, p.y + p.ny * h, p.z + p.nz * h]], [[0, 0], [W * 0.4, 0], [W * 0.4, 1], [0, 1]], [0, p.ty * k, p.tz * k]); });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([...idx[0], ...idx[1]]); g.addGroup(0, idx[0].length, 0); g.addGroup(idx[0].length, idx[1].length, 1); g.computeVertexNormals();
  return g;
};
export const PilhaArco: React.FC<{ phi: number; T?: number; R0?: number; L?: number; W?: number; camadas?: number; contorno?: number; pos?: Vec3; relevo?: number }> = ({ phi, T = 0.9, R0 = 0.22, L = 2.3, W = 2.4, camadas = 64, contorno = 0.022, pos = [0, 0, 0], relevo = 0.3 }) => {
  const q = Math.round(phi * 400), geo = React.useMemo(() => geoArco(T, R0, q / 400, L, W), [T, R0, q, L, W]);
  const mats = React.useMemo(() => [new THREE.MeshStandardMaterial({ map: texFibraCor(), bumpMap: texFibraRelevo(), bumpScale: relevo, roughness: 0.95, side: THREE.DoubleSide }), new THREE.MeshStandardMaterial({ map: texCamadas(camadas), roughness: 1, side: THREE.DoubleSide })], [camadas, relevo]);
  const casca = React.useMemo(() => matContorno(contorno, false, N.tinta), [contorno]);
  React.useEffect(() => () => geo.dispose(), [geo]);
  return (<group position={pos}><mesh geometry={geo} material={mats} castShadow receiveShadow /><mesh geometry={geo} material={casca} /></group>);
};
export const Mesa: React.FC<{ y?: number }> = ({ y = 0 }) => <MesaPapel y={y} cor={BEGE} />;
export const Numero: React.FC<{ txt: string; y: number; tam: number; x?: number; esc?: number; cor?: string }> = ({ txt, y, tam, x = 500, esc = 1, cor = N.papelL }) => (
  <Svg><text x={x} y={y + tam * 0.86} textAnchor="middle" fontFamily={FONTE_NANQUIM} fontWeight={700} fontSize={tam} fill={cor} stroke={N.tinta} strokeWidth={Math.round(tam * 0.16)} strokeLinejoin="round" paintOrder="stroke" style={{ fontVariantNumeric: "tabular-nums" }} transform={`translate(${x} ${y + tam / 2}) scale(${esc}) translate(${-x} ${-(y + tam / 2)})`}>{txt}</text></Svg>
);
export const milhar = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// ---------- pilha que dobra de novo (L2–L3): bloco base + aba que gira por cima ----------
/** `eixo` "x" = a metade da direita vem por cima; "z" = a metade de trás vem por cima; `ang` 0 (aberta) → π (assentada) */
export const PilhaDobrando: React.FC<{ k: number; L: number; D: number; cx: number; cz: number; T: number; eixo?: "x" | "z" | null; ang?: number; fibra?: number }> = ({ k, L, D, cx, cz, T, eixo = null, ang = 0, fibra = 1.1 }) => {
  const hy = k * T, ct = Math.max(0.008, Math.min(0.03, hy * 0.04));
  return (
    <group>
      <BlocoPapel larg={L} esp={hy} prof={D} camadas={k} pos={[cx, hy / 2, cz]} contorno={ct} fibra={fibra} />
      {eixo === "x" ? <group position={[cx + L / 2, hy, cz]} rotation={[0, 0, ang]}><BlocoPapel larg={L} esp={hy} prof={D} camadas={k} pos={[L / 2, -hy / 2, 0]} contorno={ct} fibra={fibra} /></group> : null}
      {eixo === "z" ? <group position={[cx, hy, cz - D / 2]} rotation={[ang, 0, 0]}><BlocoPapel larg={L} esp={hy} prof={D} camadas={k} pos={[0, -hy / 2, -D / 2]} contorno={ct} fibra={fibra} /></group> : null}
    </group>
  );
};

// ---------- objetos de comparação (toon + contorno, no traço do canal) ----------
const useGeos = () => React.useMemo(() => ({ caixa: new THREE.BoxGeometry(1, 1, 1), aro: new THREE.TorusGeometry(1, 0.16, 8, 20), bola: new THREE.SphereGeometry(1, 20, 14), disco: new THREE.CircleGeometry(1, 20), plano: new THREE.PlaneGeometry(1, 1) }), []);
const _cx = new Map<string, THREE.BoxGeometry>();
const geoCaixa = (e: Vec3) => { const k = e.map((x) => x.toFixed(3)).join("_"); if (!_cx.has(k)) { if (_cx.size > 300) { _cx.forEach((g) => g.dispose()); _cx.clear(); } _cx.set(k, new THREE.BoxGeometry(...e)); } return _cx.get(k)!; };
/** caixa no tamanho real (sem escala), para o contorno ter a mesma largura em todos os lados */
const Caixa: React.FC<{ cor: string; pos: Vec3; esc: Vec3; rot?: Vec3; contorno?: number; mapa?: THREE.Texture | null; relevo?: number }> = ({ cor, pos, esc, rot = [0, 0, 0], contorno = 0.03, mapa = null, relevo = 0 }) => {
  const geo = geoCaixa(esc), mat = React.useMemo(() => new THREE.MeshStandardMaterial({ color: cor, map: mapa, roughness: 1, metalness: 0, bumpMap: relevo ? texFibraRelevo() : null, bumpScale: relevo }), [cor, mapa, relevo]), cs = React.useMemo(() => matContorno(contorno, false, N.tinta), [contorno]);
  return (<group position={pos} rotation={rot}><mesh geometry={geo} material={mat} castShadow receiveShadow /><mesh geometry={geo} material={cs} /></group>);
};
/** caderno espiral deitado: capa parda, miolo de folhas (creme escuro, não marfim) e arame; origem = centro da base */
export const Caderno: React.FC<{ pos?: Vec3; rot?: number; larg?: number; alt?: number; prof?: number }> = ({ pos = [0, 0, 0], rot = 0, larg = 14.8, alt = 1.28, prof = 21 }) => {
  const g = useGeos(), miolo = React.useMemo(() => { const t = texCamadas(96).clone(); t.needsUpdate = true; return t; }, []), arame = React.useMemo(() => new THREE.MeshStandardMaterial({ color: N.tintaL, roughness: 0.6 }), []);
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <Caixa cor="#D9CDB0" pos={[0.15, alt / 2, 0]} esc={[larg - 0.5, alt - 0.16, prof - 0.4]} contorno={0.05} mapa={miolo} />
      <Caixa cor="#B9A98A" pos={[0, alt - 0.04, 0]} esc={[larg, 0.08, prof]} contorno={0.06} relevo={0.2} />
      <Caixa cor="#B9A98A" pos={[0, 0.04, 0]} esc={[larg, 0.08, prof]} contorno={0.06} />
      <Caixa cor="#EFE6D0" pos={[1.2, alt + 0.005, -3]} esc={[7.5, 0.02, 4.2]} contorno={0.05} />
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} geometry={g.aro} material={arame} position={[-larg / 2 + 0.2, alt / 2, -prof / 2 + 1 + i * ((prof - 2) / 15)]} scale={[0.72, 0.72, 0.14]} />)}
    </group>
  );
};
/** tijolo de barro maciço, cor de tijolo natural, áspero, com o rebaixo em cima; origem = centro da base */
export const Tijolo: React.FC<{ pos?: Vec3; rot?: number; larg?: number; alt?: number; prof?: number }> = ({ pos = [0, 0, 0], rot = 0, larg = 6, alt = 10.24, prof = 20 }) => (
  <group position={pos} rotation={[0, rot, 0]}>
    <Caixa cor="#B4583C" pos={[0, alt / 2, 0]} esc={[larg, alt, prof]} contorno={0.14} relevo={0.9} />
    <Caixa cor="#9C4A32" pos={[0, alt + 0.02, 0]} esc={[larg * 0.62, 0.06, prof * 0.8]} contorno={0.06} relevo={0.9} />
    {[0.22, 0.5, 0.78].map((u, i) => <Caixa key={i} cor="#C46A4C" pos={[larg / 2 + 0.01, alt * u, (hash(i, 7) - 0.5) * prof * 0.5]} esc={[0.03, 0.12, prof * (0.3 + 0.3 * hash(i, 8))]} contorno={0} />)}
  </group>
);
const _jan = new Map<string, THREE.Texture>();
const texJanelas = (andares: number, colunas: number, parede: string) => { const key = `${andares}_${colunas}_${parede}`; if (!_jan.has(key)) { const c = document.createElement("canvas"); c.width = 256; c.height = 1024; const g = c.getContext("2d")!; g.fillStyle = parede; g.fillRect(0, 0, 256, 1024); const ah = 1024 / andares, cw = 256 / colunas; for (let a = 0; a < andares; a++) for (let b = 0; b < colunas; b++) { g.fillStyle = hash(a, b + colunas) < 0.2 ? "#F4E9C6" : "#9C8C74"; g.fillRect(b * cw + cw * 0.2, a * ah + ah * 0.22, cw * 0.6, ah * 0.5); } g.strokeStyle = N.tinta; g.globalAlpha = 0.5; g.lineWidth = 2; for (let a = 0; a <= andares; a++) { g.beginPath(); g.moveTo(0, a * ah); g.lineTo(256, a * ah); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; _jan.set(key, t); } return _jan.get(key)!; };
/** prédio de `andares` andares (1 unidade = 10 m; cada andar = 0,35); origem = centro da base */
export const Predio: React.FC<{ pos?: Vec3; andares?: number; larg?: number; prof?: number; cor?: string }> = ({ pos = [0, 0, 0], andares = 30, larg = 3.2, prof = 3.2, cor = "#D7CAAE" }) => {
  const alt = andares * 0.35;
  return (<group position={pos}><Caixa cor="#FFFFFF" pos={[0, alt / 2, 0]} esc={[larg, alt, prof]} contorno={0.06} mapa={texJanelas(andares, Math.max(3, Math.round(larg * 2)), cor)} /><Caixa cor="#B9A98A" pos={[0, alt + 0.12, 0]} esc={[larg * 0.6, 0.24, prof * 0.6]} contorno={0.05} /></group>);
};
/** cidade em volta da torre: rua, calçadas, o prédio de 30 andares ao lado e prédios menores (1 unidade = 10 m) */
export const Cidade: React.FC<{ nuvem?: number }> = ({ nuvem = 0 }) => {
  const g = useGeos(), chao = React.useMemo(() => new THREE.MeshStandardMaterial({ color: "#E2D6BA", roughness: 1 }), []), rua = React.useMemo(() => new THREE.MeshStandardMaterial({ color: "#C9BC9F", roughness: 1 }), []), faixa = React.useMemo(() => new THREE.MeshBasicMaterial({ color: "#F1E8D0" }), []), nv = React.useMemo(() => new THREE.MeshStandardMaterial({ color: "#F0EADB", roughness: 1 }), []), cascaN = React.useMemo(() => matContorno(0.05, true, N.tinta), []);
  const outros: [number, number, number, number, number][] = [[-5.4, -3.6, 16, 3, 3], [-9.6, -4.4, 9, 3.4, 3], [8.2, -4.2, 12, 3, 3.4], [12.6, -3.8, 20, 2.8, 2.8], [-13.5, -3.6, 13, 3, 3], [-6, -9, 22, 3.4, 3], [1, -9.5, 14, 3.6, 3], [7.5, -9.8, 18, 3, 3], [-12, -10, 10, 4, 3], [14, -10, 15, 3.2, 3]];
  return (
    <group>
      <mesh geometry={g.plano} material={chao} rotation={[-Math.PI / 2, 0, 0]} scale={[200, 200, 1]} receiveShadow />
      <mesh geometry={g.plano} material={rua} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 4.2]} scale={[200, 3.6, 1]} receiveShadow />
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} geometry={g.plano} material={faixa} rotation={[-Math.PI / 2, 0, 0]} position={[-22.5 + i * 3, 0.02, 4.2]} scale={[1.2, 0.12, 1]} />)}
      <Predio pos={[3.6, 0, -0.6]} andares={30} />
      {outros.map(([x, z, a, l, p], i) => <Predio key={i} pos={[x, 0, z]} andares={a} larg={l} prof={p} cor={i % 2 ? "#CFC2A4" : "#DDD1B6"} />)}
      {nuvem > 0 ? <group position={[-16 + 22 * nuvem, 6.4, 1.5]}>{[[0, 0, 1.5], [1.6, 0.25, 1.15], [-1.5, 0.1, 1.05], [0.5, 0.5, 0.95], [2.8, -0.1, 0.8]].map(([x, y, s], i) => <group key={i} position={[x, y, 0]} scale={[s * 1.5, s * 0.72, s]}><mesh geometry={g.bola} material={nv} castShadow /><mesh geometry={g.bola} material={cascaN} /></group>)}</group> : null}
    </group>
  );
};

// ---------- espaço ----------
const ESTRELAS = Array.from({ length: 170 }, (_, i) => ({ x: hash(i, 51) * 1080, y: hash(i, 52) * 1920, r: 1.2 + hash(i, 53) ** 2 * 3.4, f: hash(i, 54) * 6 }));
export const Estrelas: React.FC<{ t: number; op?: number; desce?: number }> = ({ t, op = 1, desce = 0 }) => (op <= 0.01 ? null : (
  <Svg>{ESTRELAS.map((s, i) => <circle key={i} cx={s.x} cy={(((s.y + desce * (0.4 + s.r * 0.2)) % 1920) + 1920) % 1920} r={s.r} fill={i % 5 ? "#EFE6D0" : "#D9A548"} opacity={op * (0.55 + 0.4 * Math.sin(t * 2 + s.f))} />)}</Svg>
));
/** a pilha vista de longe: coluna de papel vertical passando pelo centro. `basico` = marfim sem luz (espaço profundo) */
export const Coluna: React.FC<{ de: number; ate: number; raio?: number; basico?: boolean; contorno?: number; passo?: number; x?: number; z?: number }> = ({ de, ate, raio = 0.12, basico = false, contorno = 0.02, passo = 4, x = 0, z = 0 }) => {
  const g = useGeos(), alt = Math.max(0.001, ate - de);
  const mat = React.useMemo(() => new THREE.MeshBasicMaterial({ color: MARFIM }), []), casca = React.useMemo(() => new THREE.MeshBasicMaterial({ color: N.tinta, side: THREE.BackSide }), []);
  if (basico) return (<group position={[x, (de + ate) / 2, z]}><mesh geometry={g.caixa} material={casca} scale={[raio * 2 + contorno * 2, alt + contorno * 2, raio * 2 + contorno * 2]} /><mesh geometry={g.caixa} material={mat} scale={[raio * 2, alt, raio * 2]} /></group>);
  return <BlocoPapel larg={raio * 2} esp={alt} prof={raio * 2} camadas={Math.max(128, Math.round((alt / passo) * 128))} pos={[x, (de + ate) / 2, z]} contorno={contorno} fibra={1} />;
};
const _pt = { tex: null as THREE.Texture | null };
const texPonto = () => { if (!_pt.tex) { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d")!; g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill(); _pt.tex = new THREE.CanvasTexture(c); } return _pt.tex; };
const nuvemDePontos = (pts: number[], cores: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cores, 3)); return g; };
const TONS_ESPACO = ["#F3E7C4", "#D9C9A0", "#B49F78", "#EFE6D0", "#D9A548"].map((c) => new THREE.Color(c));
/** galáxia espiral desenhada em pontos (disco no plano XZ, raio ~10) */
export const Galaxia: React.FC<{ giro?: number; tam?: number }> = ({ giro = 0, tam = 0.16 }) => {
  const geo = React.useMemo(() => { const p: number[] = [], c: number[] = []; for (let i = 0; i < 9000; i++) { const nucleo = hash(i, 1) < 0.22, r = nucleo ? hash(i, 2) ** 2 * 2.2 : 1 + hash(i, 2) ** 0.8 * 9, braco = Math.floor(hash(i, 3) * 2), a = braco * Math.PI + r * 0.62 + (hash(i, 4) - 0.5) * (nucleo ? 6.3 : 1.1 - r * 0.05), y = (hash(i, 5) - 0.5) * (nucleo ? 1.1 : 0.35); p.push(Math.cos(a) * r, y, Math.sin(a) * r); const cor = TONS_ESPACO[nucleo ? (i % 2 ? 0 : 3) : Math.floor(hash(i, 6) * 5)]; c.push(cor.r, cor.g, cor.b); } return nuvemDePontos(p, c); }, []);
  const mat = React.useMemo(() => new THREE.PointsMaterial({ size: tam, vertexColors: true, map: texPonto(), alphaTest: 0.5, sizeAttenuation: true }), [tam]);
  return <points geometry={geo} material={mat} rotation={[0, giro, 0]} />;
};
/** teia cósmica dentro da esfera observável (raio 10): nós ligados por filamentos de pontos */
export const TeiaCosmica: React.FC<{ giro?: number; tam?: number }> = ({ giro = 0, tam = 0.2 }) => {
  const geo = React.useMemo(() => {
    const nos: Vec3[] = []; let i = 0;
    while (nos.length < 90) { const v: Vec3 = [(hash(i, 11) - 0.5) * 20, (hash(i, 12) - 0.5) * 20, (hash(i, 13) - 0.5) * 20]; i++; if (Math.hypot(...v) < 9.6) nos.push(v); }
    const p: number[] = [], c: number[] = [], poe = (v: Vec3, k: number) => { if (Math.hypot(...v) > 9.9) return; p.push(...v); const cor = TONS_ESPACO[k % 5]; c.push(cor.r, cor.g, cor.b); };
    nos.forEach((a, ia) => {
      for (let n = 0; n < 46; n++) poe([a[0] + (hash(ia * 50 + n, 21) - 0.5) * 0.9, a[1] + (hash(ia * 50 + n, 22) - 0.5) * 0.9, a[2] + (hash(ia * 50 + n, 23) - 0.5) * 0.9], n);
      nos.map((b, ib) => ({ ib, d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) })).filter((x) => x.ib !== ia).sort((x, y) => x.d - y.d).slice(0, 3).forEach(({ ib }) => { if (ib < ia) return; const b = nos[ib]; for (let n = 0; n < 70; n++) { const u = hash(ia * 97 + ib, n), j = 0.3; poe([mix(a[0], b[0], u) + (hash(n, ia + 31) - 0.5) * j, mix(a[1], b[1], u) + (hash(n, ib + 32) - 0.5) * j, mix(a[2], b[2], u) + (hash(n, ia + ib + 33) - 0.5) * j], n + 1); } });
    });
    return nuvemDePontos(p, c);
  }, []);
  const mat = React.useMemo(() => new THREE.PointsMaterial({ size: tam, vertexColors: true, map: texPonto(), alphaTest: 0.5, sizeAttenuation: true }), [tam]);
  return <points geometry={geo} material={mat} rotation={[0, giro, 0]} />;
};

/** ponto da face de FORA da curva de uma PilhaArco (ângulo `a` ao longo do arco, `x` na largura) */
export const foraDoArco = (a: number, x: number, T: number, R0: number, dr = 0): Vec3 => [x, T + R0 - Math.cos(a) * (R0 + T + dr), -Math.sin(a) * (R0 + T + dr)];
/** rasgo no vinco: fenda escura e serrilhada sobre a face de fora da curva, de x0 a x1, em volta do ângulo a0 */
export const RasgoNoVinco: React.FC<{ a0: number; x0: number; x1: number; T: number; R0: number; abre?: number }> = ({ a0, x0, x1, T, R0, abre = 0.5 }) => {
  const geo = React.useMemo(() => { const n = 18, p: number[] = [], idx: number[] = []; for (let i = 0; i <= n; i++) { const u = i / n, w = abre * Math.sin(u * Math.PI) * (i % 2 ? 1 : 0.55) + 0.004, x = mix(x0, x1, u); p.push(...foraDoArco(a0 - w, x, T, R0, 0.006), ...foraDoArco(a0 + w, x, T, R0, 0.006)); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); return g; }, [a0, x0, x1, T, R0, abre]);
  React.useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo}><meshBasicMaterial color={N.tintaS} side={THREE.DoubleSide} /></mesh>;
};
/** maço de folhas dobrado à força (a sétima dobra): `n` cadernos de folhas, um dentro do outro, com folga entre eles
 *  (o vinco incha) e as pontas desencontradas. Origem = centro da curva, no tampo da mesa. */
export const MacoDobrado: React.FC<{ phi: number; n?: number; t?: number; folga?: number; R0?: number; L?: number; W?: number }> = ({ phi, n = 8, t = 0.085, folga = 0.028, R0 = 0.1, L = 1.5, W = 2.2 }) => {
  const C = n * (t + folga) + R0; // altura do centro da curva (comum a todas as camadas)
  return (<group>{Array.from({ length: n }, (_, i) => { const y = i * (t + folga), incha = 1 + 0.5 * Math.sin((phi / 2)) * (i / n); return <PilhaArco key={i} phi={phi * (1 - 0.012 * (n - 1 - i))} T={t} R0={(C - y - t) * incha - (incha - 1) * 0.02} L={L - 0.02 * hash(i, 61)} W={W * (1 - 0.02 * hash(i, 62))} camadas={8} contorno={0.014} pos={[(hash(i, 63) - 0.5) * 0.05, y - ((C - y - t) * (incha - 1)), 0]} />; })}</group>);
};
/** pilha de folhas empilhadas com VOLUME (a torre): blocos de folhas levemente desalinhados e girados, de tons um
 *  pouco diferentes, com contorno. `passo` = altura de cada bloco; só desenha de `de` até `ate`. */
export const PilhaTorre: React.FC<{ de: number; ate: number; larg: number; prof?: number; passo: number; seed?: number; solto?: number; contorno?: number; x?: number; z?: number }> = ({ de, ate, larg, prof = larg * 0.76, passo, seed = 1, solto = 1, contorno = 0.03, x = 0, z = 0 }) => {
  const i0 = Math.ceil(de / passo), i1 = Math.floor(ate / passo) - 1, n = Math.max(0, Math.min(420, i1 - i0 + 1));
  const geo = React.useMemo(() => new THREE.BoxGeometry(1, 1, 1), []), mat = React.useMemo(() => { const topo = new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texFibraCor(), roughness: 0.95 }), lado = new THREE.MeshStandardMaterial({ color: "#FFFFFF", map: texCamadas(7), roughness: 1 }); return [lado, lado, topo, topo, lado, lado]; }, []), tinta = React.useMemo(() => new THREE.MeshBasicMaterial({ color: N.tinta, side: THREE.BackSide }), []);
  const ref = React.useRef<THREE.InstancedMesh>(null), casca = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    for (let k = 0; k < n; k++) {
      const i = i0 + k, sai = hash(i, seed + 5) < 0.14 ? 2.6 : 1, jx = (hash(i, seed) - 0.5) * 0.09 * larg * solto * sai, jz = (hash(i, seed + 1) - 0.5) * 0.09 * prof * solto * sai, e = 1 + (hash(i, seed + 3) - 0.5) * 0.07 * solto, h = passo * (0.72 + 0.2 * hash(i, seed + 4));
      o.position.set(x + jx, i * passo + passo / 2, z + jz); o.rotation.set(0, (hash(i, seed + 2) - 0.5) * 0.2 * solto * sai, 0); o.scale.set(larg * e, h, prof * e); o.updateMatrix(); ref.current?.setMatrixAt(k, o.matrix);
      c.set(hash(i, seed + 6) < 0.5 ? "#FFFFFF" : hash(i, seed + 6) < 0.8 ? "#F1E9D6" : "#E6DCC4"); ref.current?.setColorAt(k, c);
      o.scale.set(larg * e + contorno * 2, h + contorno * 2, prof * e + contorno * 2); o.updateMatrix(); casca.current?.setMatrixAt(k, o.matrix);
    }
    if (ref.current) { ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true; }
    if (casca.current) casca.current.instanceMatrix.needsUpdate = true;
  });
  if (n <= 0) return null;
  return (<group><instancedMesh key={`c${n}`} ref={casca} args={[geo, tinta, n]} frustumCulled={false} /><instancedMesh key={`m${n}`} ref={ref} args={[geo, mat, n]} frustumCulled={false} castShadow receiveShadow /></group>);
};
/** estrelas em três camadas de profundidade (pontos 3D longe da cena): a câmera andando gera paralaxe */
export const Estrelas3D: React.FC<{ raio?: number; op?: number; centro?: Vec3 }> = ({ raio = 260, op = 1, centro = [0, 0, 0] }) => {
  const camadas = React.useMemo(() => [0, 1, 2].map((c) => { const p: number[] = [], cor: number[] = [], n = [520, 300, 140][c]; for (let i = 0; i < n; i++) { const u = hash(i, 70 + c) * 2 - 1, a = hash(i, 80 + c) * Math.PI * 2, r = raio * [2.6, 1.5, 0.8][c] * (0.8 + 0.4 * hash(i, 90 + c)), q = Math.sqrt(1 - u * u); p.push(q * Math.cos(a) * r, u * r, q * Math.sin(a) * r); const k = TONS_ESPACO[i % 7 === 0 ? 4 : i % 3 === 0 ? 1 : 3]; cor.push(k.r, k.g, k.b); } return nuvemDePontos(p, cor); }), [raio]);
  const mats = React.useMemo(() => [5, 8, 13].map((size) => new THREE.PointsMaterial({ size, vertexColors: true, map: texPonto(), alphaTest: 0.2, sizeAttenuation: false, transparent: true, fog: false })), []);
  mats.forEach((m, i) => { m.opacity = op * [0.7, 0.85, 1][i]; });
  return op <= 0.01 ? null : <group position={centro}>{camadas.map((g, i) => <points key={i} geometry={g} material={mats[i]} frustumCulled={false} />)}</group>;
};
const VERT_HALO = `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const FRAG_HALO = `uniform vec3 uC; uniform float uF; uniform float uM; varying vec3 vN; varying vec3 vV; void main(){ float d = abs(dot(normalize(vN), normalize(vV))); float a = pow(clamp(d / uM, 0.0, 1.0), uF) * 0.8; gl_FragColor = vec4(uC, a); }`;
/** halo suave de atmosfera: casca maior que o planeta, clara junto ao limbo e sumindo para fora */
export const HaloAtmosfera: React.FC<{ raio: number; cor?: string; espessura?: number; pos?: Vec3 }> = ({ raio, cor = "#7FB7C4", espessura = 0.16, pos = [0, 0, 0] }) => {
  const g = React.useMemo(() => new THREE.SphereGeometry(raio * (1 + espessura), 72, 48), [raio, espessura]);
  const m = React.useMemo(() => new THREE.ShaderMaterial({ vertexShader: VERT_HALO, fragmentShader: FRAG_HALO, uniforms: { uC: { value: new THREE.Color(cor) }, uF: { value: 1.7 }, uM: { value: Math.sqrt(1 - 1 / (1 + espessura) ** 2) } }, side: THREE.BackSide, transparent: true, depthWrite: false }), [cor, espessura]);
  return <mesh geometry={g} material={m} position={pos} />;
};
const FRAG_SOL = `uniform vec3 uC; uniform vec3 uB; varying vec3 vN; varying vec3 vV; void main(){ float k = max(0.0, dot(normalize(vN), normalize(vV))); vec3 c = mix(uB, uC, pow(k, 0.55)); gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`;
/** Sol liso (sem manchas): amarelo-claro no centro, um pouco mais fundo na borda, com contorno */
export const SolLiso: React.FC<{ raio: number; pos?: Vec3 }> = ({ raio, pos = [0, 0, 0] }) => {
  const g = React.useMemo(() => new THREE.SphereGeometry(raio, 72, 48), [raio]);
  const m = React.useMemo(() => new THREE.ShaderMaterial({ vertexShader: VERT_HALO, fragmentShader: FRAG_SOL, uniforms: { uC: { value: new THREE.Color("#FFF4C8") }, uB: { value: new THREE.Color("#E9BE5C") } } }), []), casca = React.useMemo(() => matContorno(raio * 0.018, true, N.tinta), [raio]);
  return (<group position={pos}><mesh geometry={g} material={m} /><mesh geometry={g} material={casca} /></group>);
};
/** poeira fina: nuvem de pontinhos que abre rente ao chão a partir da origem (`d` = segundos desde o impacto) */
export const PoeiraFina: React.FC<{ d: number; n?: number; raio?: number; cor?: string }> = ({ d, n = 900, raio = 4, cor = "#D9CDB2" }) => {
  const base = React.useMemo(() => Array.from({ length: n }, (_, i) => ({ a: hash(i, 101) * Math.PI * 2, r: 0.3 + hash(i, 102) ** 0.6, h: hash(i, 103) ** 2, v: 0.6 + 0.8 * hash(i, 104) })), [n]);
  const geo = React.useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); return g; }, [n]);
  const mat = React.useMemo(() => new THREE.PointsMaterial({ color: cor, size: 0.07, map: texPonto(), alphaTest: 0.3, transparent: true, sizeAttenuation: true }), [cor]);
  if (d <= 0) return null;
  const pos = geo.attributes.position as THREE.BufferAttribute, abre = 1 - Math.exp(-d * 2.6);
  base.forEach((b, i) => { const r = 0.5 + raio * b.r * abre * b.v, y = 0.06 + b.h * 1.5 * Math.sin(Math.min(1, d * 1.1 * b.v) * Math.PI) + 0.1 * b.h; pos.setXYZ(i, Math.cos(b.a) * r, y, Math.sin(b.a) * r); });
  pos.needsUpdate = true; mat.opacity = Math.max(0, 1 - d / 1.6);
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

const VERT_NOITE = `varying vec3 vW; void main(){ vW = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG_NOITE = `uniform vec3 uL; uniform vec3 uC; uniform float uA; varying vec3 vW; void main(){ float d = dot(normalize(vW), normalize(uL)); float a = smoothstep(0.22, -0.2, d) * uA; gl_FragColor = vec4(uC, a); }`;
/** lado escuro de um planeta: casca fina que escurece a face oposta à luz, com o terminador suave */
export const LadoEscuro: React.FC<{ raio: number; luz: Vec3; pos?: Vec3; forca?: number }> = ({ raio, luz, pos = [0, 0, 0], forca = 0.72 }) => {
  const g = React.useMemo(() => new THREE.SphereGeometry(raio * 1.012, 72, 48), [raio]);
  const m = React.useMemo(() => new THREE.ShaderMaterial({ vertexShader: VERT_NOITE, fragmentShader: FRAG_NOITE, uniforms: { uL: { value: new THREE.Vector3() }, uC: { value: new THREE.Color("#0E1418") }, uA: { value: forca } }, transparent: true, depthWrite: false }), [forca]);
  m.uniforms.uL.value.set(...luz);
  return <mesh geometry={g} material={m} position={pos} />;
};
