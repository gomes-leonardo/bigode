/// <reference lib="dom" />
// 3D com cara de desenho a nanquim (usar dentro de <CenaEspaco nanquim>): material toon de 3 tons de borda dura
// (MeshToonMaterial + gradientMap), contorno sépia por casca invertida (inverted hull), texturas pintadas em canvas
// com o traço de pena (lib/tinta.ts). Peças: GloboNanquim, TerraCorteNanquim, TunelNanquim, MarNanquim, IlhaNanquim,
// BocaNoMar, QuintalNanquim. Câmera livre (pos/alvo/fov/rolagem) + projetar() para ancorar sprites 2D em pontos 3D.
import React from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { random } from "remotion";
import { NANQUIM as N } from "./lib/estilo";
import { CONTINENTES } from "./lib/texturas";
import { tintaCanvas, tintaLados, tracinhosCanvas, type Pt } from "./lib/tinta";
import { pontoNaEsfera, rotacaoParaLongitude, type Vec3 } from "./Planeta3D";

// ---------------- câmera livre + projeção para a tela ----------------
export type Cam = { pos: Vec3; alvo: Vec3; fov?: number; rolagem?: number };
const aplicaCam = (c: THREE.PerspectiveCamera, cam: Cam) => {
  c.position.set(...cam.pos);
  const r = cam.rolagem ?? 0;
  c.up.set(Math.sin(r), Math.cos(r), 0);
  c.lookAt(...cam.alvo);
  c.fov = cam.fov ?? 30;
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
};
export const CameraLivre3D: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  React.useLayoutEffect(() => aplicaCam(camera, cam));
  return null;
};
/** onde um ponto 3D cai na tela (px) e quantos px vale 1 unidade do mundo naquela profundidade */
export const projetar = (cam: Cam, p: Vec3, W = 1080, H = 1920) => {
  const c = new THREE.PerspectiveCamera(cam.fov ?? 30, W / H, 0.1, 4000);
  aplicaCam(c, cam);
  const v = new THREE.Vector3(...p).project(c);
  const prof = -new THREE.Vector3(...p).applyMatrix4(c.matrixWorldInverse).z;
  return { x: (v.x * 0.5 + 0.5) * W, y: (1 - (v.y * 0.5 + 0.5)) * H, ppu: H / 2 / (Math.tan((((cam.fov ?? 30) * Math.PI) / 180) / 2) * prof), prof };
};
/** câmera em órbita em volta de `centro`; `deslocPx` põe o centro fora do meio da tela (x→direita, y→baixo) */
export const camOrbita = (o: { centro?: Vec3; dist: number; giro?: number; elev?: number; fov?: number; deslocPx?: [number, number]; rolagem?: number }): Cam => {
  const { centro = [0, 0, 0], dist, giro = 0, elev = 0, fov = 30, deslocPx = [0, 0] } = o;
  const pos = new THREE.Vector3(Math.sin(giro) * Math.cos(elev), Math.sin(elev), Math.cos(giro) * Math.cos(elev)).multiplyScalar(dist).add(new THREE.Vector3(...centro));
  const frente = new THREE.Vector3(...centro).sub(pos).normalize();
  const dirX = new THREE.Vector3().crossVectors(frente, new THREE.Vector3(0, 1, 0)).normalize();
  const dirY = new THREE.Vector3().crossVectors(dirX, frente);
  const ppu = 1920 / 2 / (Math.tan(((fov * Math.PI) / 180) / 2) * dist);
  const alvo = new THREE.Vector3(...centro).addScaledVector(dirX, -deslocPx[0] / ppu).addScaledVector(dirY, deslocPx[1] / ppu);
  const p2 = pos.clone().addScaledVector(dirX, -deslocPx[0] / ppu).addScaledVector(dirY, deslocPx[1] / ppu);
  return { pos: [p2.x, p2.y, p2.z], alvo: [alvo.x, alvo.y, alvo.z], fov, rolagem: o.rolagem };
};

// ---------------- materiais ----------------
let _grad: THREE.DataTexture | null = null;
/** gradientMap de 3 tons de borda dura: sombra (dot<0), meio-tom, luz (dot>0,5) */
export const gradiente = () => {
  if (!_grad) {
    _grad = new THREE.DataTexture(new Uint8Array([70, 70, 165, 255]), 4, 1, THREE.RedFormat);
    _grad.minFilter = _grad.magFilter = THREE.NearestFilter;
    _grad.needsUpdate = true;
  }
  return _grad;
};
const VERT_CASCA = `uniform float uE; uniform float uR; void main(){ vec3 d = mix(normalize(normal), normalize(position), uR); gl_Position = projectionMatrix * modelViewMatrix * vec4(position + d * uE, 1.0); }`;
const FRAG_CASCA = `uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 1.0);
#include <colorspace_fragment>
}`;
export const matContorno = (esp: number, radial = false, cor: string = N.tinta) =>
  new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: VERT_CASCA, fragmentShader: FRAG_CASCA, uniforms: { uE: { value: esp }, uR: { value: radial ? 1 : 0 }, uC: { value: new THREE.Color(cor) } } });

type SolidoProps = {
  geo: THREE.BufferGeometry;
  cor: string;
  /** espessura do contorno em unidades locais (0 = sem) */
  contorno?: number;
  radial?: boolean;
  mapa?: THREE.Texture | null;
  lado?: THREE.Side;
  opacidade?: number;
  pos?: Vec3;
  rot?: Vec3;
  esc?: number | Vec3;
  sombra?: boolean;
  basico?: boolean;
};
/** malha toon + contorno sépia por casca invertida */
export const Solido: React.FC<SolidoProps> = ({ geo, cor, contorno = 0, radial = false, mapa = null, lado = THREE.FrontSide, opacidade = 1, pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, sombra = true, basico = false }) => {
  const casca = React.useMemo(() => (contorno ? matContorno(contorno, radial) : null), [contorno, radial]);
  const transp = opacidade < 1;
  return (
    <group position={pos} rotation={rot} scale={esc}>
      <mesh geometry={geo} castShadow={sombra && !transp} receiveShadow={sombra}>
        {basico ? (
          <meshBasicMaterial color={cor} map={mapa} side={lado} transparent={transp} opacity={opacidade} depthWrite={!transp} />
        ) : (
          <meshToonMaterial color={cor} map={mapa} gradientMap={gradiente()} side={lado} transparent={transp} opacity={opacidade} depthWrite={!transp} />
        )}
      </mesh>
      {casca ? <mesh geometry={geo} material={casca} /> : null}
    </group>
  );
};
const useGeo = <T extends THREE.BufferGeometry>(f: () => T, deps: React.DependencyList) => React.useMemo(f, deps); // eslint-disable-line react-hooks/exhaustive-deps

// ---------------- texturas pintadas a tinta (guardadas: cada uma é pintada uma vez por aba de render) ----------------
const _tex = new Map<string, THREE.Texture>();
const guarda = (k: string, f: () => THREE.Texture) => {
  if (!_tex.has(k)) _tex.set(k, f());
  return _tex.get(k)!;
};
const tela = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};
const comoTex = (c: HTMLCanvasElement, mip = true) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (!mip) {
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
  }
  return t;
};
export const CHINA: Pt[] = [[74, 39], [80, 31], [88, 28], [98, 24], [100, 21], [108, 21], [117, 23], [122, 30], [122, 37], [118, 39], [124, 40], [131, 43], [135, 48], [127, 50], [122, 53], [116, 49], [110, 43], [96, 43], [88, 49], [80, 45]];
const pxDe = (w: number, h: number) => (lon: number, lat: number): Pt => [((lon + 180) / 360) * w, ((90 - lat) / 180) * h];
const poligono = (ctx: CanvasRenderingContext2D, P: Pt[]) => {
  ctx.beginPath();
  P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath();
  ctx.fill();
};
/** globo: mar petróleo com tracinhos, continentes em papel com costa a tinta */
export const texGlobo = (w = 2048, h = 1024) => guarda(`globo${w}`, () => {
  const [c, ctx] = tela(w, h), px = pxDe(w, h);
  ctx.fillStyle = N.petroleo;
  ctx.fillRect(0, 0, w, h);
  for (let k = 0; k < 520; k++) {
    const x = random(`mx${k}`) * w, y = h * 0.08 + random(`my${k}`) * h * 0.8, l = 14 + random(`ml${k}`) * 26;
    tintaCanvas(ctx, [[x, y], [x + l * 0.5, y - 3], [x + l, y]], random(`mc${k}`) > 0.5 ? N.petroleoL : N.petroleoS, { w: 3.2, seed: `m${k}`, ponta: [0.25, 0.4] });
  }
  ctx.fillStyle = N.papel;
  ctx.fillRect(0, px(0, -68)[1], w, h);
  tintaCanvas(ctx, [[0, px(0, -68)[1]], [w * 0.3, px(0, -67)[1]], [w * 0.7, px(0, -69)[1]], [w, px(0, -68)[1]]], N.tinta, { w: 5, seed: "ant", ponta: [0, 0] });
  Object.entries(CONTINENTES).forEach(([nome, pol]) => {
    const P = pol.map(([lo, la]) => px(lo, la));
    ctx.fillStyle = N.papel;
    poligono(ctx, P);
    tintaCanvas(ctx, P, N.tinta, { w: 5.5 * (w / 2048), seed: `c${nome}`, fechado: true, suave: false });
  });
  return comoTex(c);
});
/** recorte de países (transparente): preenchimento sépia com contorno a tinta */
export const texPaises = (pols: Pt[][], seed: string, w = 1024, h = 512) => guarda(`paises${seed}`, () => {
  const [c, ctx] = tela(w, h), px = pxDe(w, h);
  pols.forEach((pol, i) => {
    const P = pol.map(([lo, la]) => px(lo, la));
    ctx.fillStyle = N.tintaL;
    poligono(ctx, P);
    tintaCanvas(ctx, P, N.tinta, { w: 3.5, seed: `${seed}${i}`, fechado: true, suave: false });
  });
  return comoTex(c);
});
/** X de pena sobre uma região; o alfa guarda o avanço do traço (alphaTest revela o risco "sendo desenhado") */
export const texRisco = (lon0: number, lat0: number, lon1: number, lat1: number, seed: string, w = 1024, h = 512) => guarda(`risco${seed}`, () => {
  const [c, ctx] = tela(w, h), px = pxDe(w, h);
  const riscos: Pt[][] = [
    [px(lon0, lat1), px((lon0 + lon1) / 2 + 2, (lat0 + lat1) / 2 + 1), px(lon1, lat0)],
    [px(lon1, lat1), px((lon0 + lon1) / 2 - 2, (lat0 + lat1) / 2), px(lon0, lat0)],
  ];
  riscos.forEach((r, k) => {
    const { esq, dir, t } = tintaLados(r, { w: Math.max(4, (px(lon1, lat0)[0] - px(lon0, lat0)[0]) * 0.09), seed: `${seed}${k}`, ponta: [0.05, 0.3] });
    for (let i = 0; i < esq.length - 1; i++) {
      const a = 1 - 0.9 * (k * 0.5 + t[i] * 0.45);
      ctx.fillStyle = `rgba(43,29,20,${a.toFixed(3)})`;
      poligono(ctx, [esq[i], esq[i + 1], dir[i + 1], dir[i]]);
    }
  });
  return comoTex(c, false);
});
/** face do corte da Terra: manto em papel-sombra com poucos tracinhos; núcleo petróleo cada vez mais escuro e denso */
export const texCorteTerra = (w = 1024, quente = false) => guarda(`corte${w}${quente}`, () => {
  const T = quente
    ? { crosta: N.papelS, manto: N.ferrugem, tracoManto: N.ferrugemS, nucleo: N.ocreL, tracoNucleo: N.ocre, tracoNucleo2: N.ocreS }
    : { crosta: N.papel, manto: N.papelS, tracoManto: N.tintaL, nucleo: N.petroleo, tracoNucleo: N.petroleoS, tracoNucleo2: N.tinta };
  const [c, ctx] = tela(w, w), R = w / 2;
  const disco = (fr: number, cor: string) => {
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.arc(R, R, R * fr, 0, Math.PI * 2);
    ctx.fill();
  };
  const dentro = (a: number, b: number) => (x: number, y: number) => {
    const d = Math.hypot(x - R, y - R) / R;
    return d > a && d < b;
  };
  disco(1, T.crosta);
  disco(0.94, T.manto);
  tracinhosCanvas(ctx, quente ? 420 : 260, "manto", T.tracoManto, dentro(0.57, 0.92), w, w, 13);
  disco(0.55, T.nucleo);
  tracinhosCanvas(ctx, quente ? 420 : 900, "nucleoE", T.tracoNucleo, dentro(0.21, 0.54), w, w, 12);
  tracinhosCanvas(ctx, 160, "nucleoE2", T.tracoNucleo2, dentro(0.21, 0.54), w, w, 9);
  [0.94, 0.55].forEach((fr, i) => {
    const P: Pt[] = Array.from({ length: 40 }, (_, k) => [R + Math.cos((k / 40) * Math.PI * 2) * R * fr, R + Math.sin((k / 40) * Math.PI * 2) * R * fr]);
    tintaCanvas(ctx, P, N.tinta, { w: 7, seed: `anel${i}`, fechado: true });
  });
  return comoTex(c);
});

// ---------------- globo ----------------
const rotY = (p: Vec3, a: number): Vec3 => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
const rotX = (p: Vec3, a: number): Vec3 => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];
/** posição no mundo de (lat, lon) num GloboNanquim virado para (latCentro, lonCentro) */
export const pontoGlobo = (lat: number, lon: number, raio: number, latCentro: number, lonCentro: number, pos: Vec3 = [0, 0, 0]): Vec3 => {
  const p = rotX(rotY(pontoNaEsfera(lat, lon, raio), rotacaoParaLongitude(lonCentro)), (latCentro * Math.PI) / 180);
  return [p[0] + pos[0], p[1] + pos[1], p[2] + pos[2]];
};
export type GloboNanquimProps = {
  raio?: number;
  /** ponto da superfície virado para +z (a câmera padrão) */
  lat?: number;
  lon?: number;
  /** < 1 deixa o globo semitransparente (o fio por dentro aparece) */
  opacidade?: number;
  /** 0..1: China / Japão acesos em sépia */
  china?: number;
  japao?: number;
  /** 0..1: risco de pena (X) sendo desenhado sobre cada um */
  riscoChina?: number;
  riscoJapao?: number;
  /** fio reto de A até B por dentro do globo, 0..1 */
  fio?: { de: [number, number]; ate: [number, number]; progresso: number };
  pontos?: { lat: number; lon: number; cor?: string; raio?: number }[];
  pos?: Vec3;
};
export const GloboNanquim: React.FC<GloboNanquimProps> = ({ raio = 5, lat = 0, lon = 0, opacidade = 1, china = 0, japao = 0, riscoChina = 0, riscoJapao = 0, fio, pontos = [], pos = [0, 0, 0] }) => {
  const geo = useGeo(() => new THREE.SphereGeometry(raio, 96, 64), [raio]);
  const casca1 = useGeo(() => new THREE.SphereGeometry(raio * 1.003, 64, 48), [raio]);
  const casca2 = useGeo(() => new THREE.SphereGeometry(raio * 1.006, 64, 48), [raio]);
  const geoFio = useGeo(() => new THREE.CylinderGeometry(raio * 0.016, raio * 0.016, 1, 12), [raio]);
  const geoPonto = useGeo(() => new THREE.SphereGeometry(1, 20, 16), []);
  const tex = React.useMemo(() => ({
    mapa: texGlobo(),
    china: texPaises([CHINA], "china"),
    japao: texPaises([CONTINENTES.japao, CONTINENTES.hokkaido], "japao"),
    riscoChina: texRisco(78, 20, 130, 52, "rc"),
    riscoJapao: texRisco(126, 28, 148, 47, "rj"),
  }), []);
  let fioEl: React.ReactNode = null;
  if (fio && fio.progresso > 0) {
    const a = new THREE.Vector3(...pontoNaEsfera(fio.de[0], fio.de[1], raio * 1.03)), b = new THREE.Vector3(...pontoNaEsfera(fio.ate[0], fio.ate[1], raio * 1.03));
    const fim = a.clone().lerp(b, Math.min(1, fio.progresso)), meio = a.clone().add(fim).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), fim.clone().sub(a).normalize());
    fioEl = (
      <mesh geometry={geoFio} position={meio} quaternion={q} scale={[1, a.distanceTo(fim), 1]} renderOrder={-1}>
        <meshBasicMaterial color={N.tinta} />
      </mesh>
    );
  }
  const sobre = (g: THREE.BufferGeometry, mapa: THREE.Texture, op: number) =>
    op > 0.01 ? (
      <mesh geometry={g}>
        <meshBasicMaterial map={mapa} transparent opacity={op} depthWrite={false} />
      </mesh>
    ) : null;
  const risco = (mapa: THREE.Texture, p: number) =>
    p > 0.01 ? (
      <mesh geometry={casca2}>
        <meshBasicMaterial map={mapa} alphaTest={Math.max(0.02, 0.99 - 0.9 * Math.min(1, p))} />
      </mesh>
    ) : null;
  return (
    <group position={pos} rotation={[(lat * Math.PI) / 180, 0, 0]}>
      <group rotation={[0, rotacaoParaLongitude(lon), 0]}>
        {/* translúcido: o fundo de dentro vira papel (globo de vidro), o fio por dentro aparece e o contorno continua */}
        {opacidade < 1 ? (
          <mesh geometry={geo} scale={0.995} renderOrder={-2}>
            <meshBasicMaterial color={N.papel} side={THREE.BackSide} />
          </mesh>
        ) : null}
        {fioEl}
        <Solido geo={geo} cor="#FFFFFF" mapa={tex.mapa} contorno={raio * 0.014} opacidade={opacidade} />
        {sobre(casca1, tex.china, china * Math.min(1, opacidade + 0.3))}
        {sobre(casca1, tex.japao, japao * Math.min(1, opacidade + 0.3))}
        {risco(tex.riscoChina, riscoChina)}
        {risco(tex.riscoJapao, riscoJapao)}
        {pontos.map((p, i) => (
          <mesh key={i} geometry={geoPonto} position={pontoNaEsfera(p.lat, p.lon, raio * 1.01)} scale={p.raio ?? raio * 0.04}>
            <meshBasicMaterial color={p.cor ?? N.tinta} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// ---------------- Terra em corte (degraus: crosta, manto, núcleo externo, núcleo interno como bola) ----------------
export const CAMADAS_NQ = { manto: 0.94, nucleoE: 0.55, nucleoI: 0.2 };
export type TerraCorteNanquimProps = {
  raio?: number;
  /** 0..1: núcleo aceso (revelação): a bola do núcleo interno passa de petróleo escuro a papel-luz */
  nucleo?: number;
  /** escala extra da bola do núcleo interno (pulso) */
  pulso?: number;
  /** trilhas ocre ao lado do túnel (vai e volta): de/ate em −1 (topo) … +1 (base); lado = −1 esquerda, +1 direita */
  trilhas?: { de: number; ate: number; lado: number }[];
  /** setas ocre 3D apontando para o centro: posição (x, y em raios), tamanho (em raios) e sentido (1 = para o centro) */
  setas?: { x: number; y: number; tam?: number; sentido?: number }[];
  pos?: Vec3;
  /** "quente": crosta cinza-papel, manto laranja-escuro (ferrugem), núcleo externo claro (ferro líquido) e a bola do
   *  núcleo interno escura. Padrão: a versão petróleo do buraco v2. */
  tema?: "padrao" | "quente";
  /** cor do tubo do túnel (ex.: papel-luz = túnel aceso) e bolinha ocre na posição s do túnel (−1 topo … +1 base) */
  corTunel?: string;
  ponto?: number;
};
export const TerraCorteNanquim: React.FC<TerraCorteNanquimProps> = ({ raio = 5, nucleo = 0, pulso = 1, trilhas = [], setas = [], pos = [0, 0, 0], tema = "padrao", corTunel = N.tinta, ponto }) => {
  const quente = tema === "quente";
  const R = raio, z1 = -0.05 * R, z2 = -0.12 * R, C = CAMADAS_NQ;
  const g = React.useMemo(() => {
    const uvDisco = (geo: THREE.BufferGeometry) => {
      const p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / R / 2 + 0.5, p.getY(i) / R / 2 + 0.5);
      return geo;
    };
    const meia = new THREE.SphereGeometry(R, 96, 64, Math.PI, Math.PI);
    for (let i = 0; i < meia.attributes.uv.count; i++) meia.attributes.uv.setX(i, 0.5 + 0.5 * meia.attributes.uv.getX(i));
    return {
      meia,
      crosta: uvDisco(new THREE.RingGeometry(R * C.manto, R, 96, 1)),
      manto: uvDisco(new THREE.RingGeometry(R * C.nucleoE, R * C.manto, 96, 1)),
      nucleoE: uvDisco(new THREE.CircleGeometry(R * C.nucleoE, 96)),
      parede1: new THREE.CylinderGeometry(R * C.manto, R * C.manto, -z1, 96, 1, true),
      parede2: new THREE.CylinderGeometry(R * C.nucleoE, R * C.nucleoE, z1 - z2, 96, 1, true),
      nucleoI: new THREE.SphereGeometry(R * C.nucleoI, 48, 36),
      tunel: new THREE.CylinderGeometry(R * 0.024, R * 0.024, R * 2.04, 12),
      ponto: new THREE.SphereGeometry(R * 0.045, 16, 12),
      trilha: new THREE.CylinderGeometry(R * 0.012, R * 0.012, 1, 10),
      haste: new THREE.CylinderGeometry(0.16, 0.16, 1, 10),
      ponta: new THREE.ConeGeometry(0.42, 0.7, 14),
    };
  }, [R, z1, z2, C.manto, C.nucleoE, C.nucleoI]);
  const tex = React.useMemo(() => ({ globo: texGlobo(1024, 512), corte: texCorteTerra(1024, quente) }), [quente]);
  const corNucleo = React.useMemo(() => new THREE.Color(quente ? N.tintaL : N.petroleoS).lerp(new THREE.Color(N.papelL), Math.min(1, nucleo)).getStyle(), [nucleo, quente]);
  return (
    <group position={pos}>
      <Solido geo={g.meia} cor="#FFFFFF" mapa={tex.globo} contorno={R * 0.012} />
      <Solido geo={g.crosta} cor="#FFFFFF" mapa={tex.corte} />
      <Solido geo={g.parede1} cor={quente ? N.tintaL : N.papelS} lado={THREE.BackSide} pos={[0, 0, z1 / 2]} rot={[Math.PI / 2, 0, 0]} />
      <Solido geo={g.manto} cor="#FFFFFF" mapa={tex.corte} pos={[0, 0, z1]} />
      <Solido geo={g.parede2} cor={quente ? N.ferrugemS : N.tintaL} lado={THREE.BackSide} pos={[0, 0, (z1 + z2) / 2]} rot={[Math.PI / 2, 0, 0]} />
      <Solido geo={g.nucleoE} cor="#FFFFFF" mapa={tex.corte} pos={[0, 0, z2]} />
      {nucleo > 0.01 ? (
        <mesh geometry={g.nucleoE} position={[0, 0, z2 + 0.004 * R]}>
          <meshBasicMaterial color={quente ? N.papelL : N.petroleoL} transparent opacity={0.85 * Math.min(1, nucleo)} depthWrite={false} />
        </mesh>
      ) : null}
      <Solido geo={g.nucleoI} cor={corNucleo} contorno={R * 0.012} pos={[0, 0, z2]} esc={pulso} />
      <Solido geo={g.tunel} cor={corTunel} basico contorno={corTunel === N.tinta ? 0 : R * 0.008} />
      {ponto !== undefined ? <Solido geo={g.ponto} cor={N.ocre} basico contorno={R * 0.012} pos={[0, -ponto * R, R * 0.03]} sombra={false} /> : null}
      {trilhas.map((t, i) => {
        const a = -t.de * R, b = -t.ate * R, comp = Math.abs(b - a);
        if (comp < 0.01) return null;
        return (
          <group key={i} position={[t.lado * R * 0.07, 0, R * 0.03]}>
            <Solido geo={g.trilha} cor={N.ocre} basico pos={[0, (a + b) / 2, 0]} esc={[1, comp, 1]} sombra={false} />
            <Solido geo={g.ponta} cor={N.ocre} contorno={0.05} pos={[0, b, 0]} rot={[0, 0, b < a ? Math.PI : 0]} esc={R * 0.07} sombra={false} />
          </group>
        );
      })}
      {setas.map((s, i) => {
        const x = s.x * R, y = s.y * R, tam = (s.tam ?? 0.16) * R, sent = s.sentido ?? 1;
        const ang = Math.atan2(-y, -x) - Math.PI / 2 + (sent < 0 ? Math.PI : 0); // aponta para (0,0) quando sentido = 1
        return (
          <group key={i} position={[x, y, R * 0.06]} rotation={[0, 0, ang]} scale={tam}>
            <Solido geo={g.haste} cor={N.ocre} contorno={0.06} pos={[0, -0.1, 0]} sombra={false} />
            <Solido geo={g.ponta} cor={N.ocre} contorno={0.06} pos={[0, 0.7, 0]} sombra={false} />
          </group>
        );
      })}
    </group>
  );
};

// ---------------- material de FLUXO: matéria grossa que escorre, em 3 tons de borda dura + linhas de tinta ----------------
// Serve para o piche do manto (lento, grosso, com relevo), o ferro líquido (rápido, claro), o núcleo e a face do Sol.
// Tudo em espaço de mundo (ou local, para esferas que giram): não tem costura. Sem brilho/glow: só tons chapados.
const GLSL_RUIDO = `
float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
uniform vec3 uEsc; uniform vec3 uDesl; uniform float uDobra;
float campo(vec3 p){ vec3 q = p * uEsc + uDesl;
  q += uDobra * vec3(n3(q * 0.6 + 3.1), n3(q * 0.6 + 7.7), n3(q * 0.6 + 1.3));
  return 0.55 * n3(q) + 0.3 * n3(q * 2.03 + 5.0) + 0.15 * n3(q * 4.1 + 9.0); }`;
const VERT_FLUXO = `${GLSL_RUIDO}
uniform float uRelevo; uniform float uLocal; varying vec3 vC; varying vec3 vNw;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0); vec3 nw = normalize(mat3(modelMatrix) * normal);
  vC = mix(w.xyz, position, uLocal);
  w.xyz += nw * uRelevo * (campo(vC) - 0.5);
  vNw = nw; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG_FLUXO = `${GLSL_RUIDO}
uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uTinta; uniform vec2 uTh; uniform float uLw; uniform vec3 uLuz; uniform float uSombra; uniform float uEmb; uniform float uGrao;
varying vec3 vC; varying vec3 vNw;
void main(){
  float f = campo(vC);
  vec3 c = f > uTh.y ? uC2 : (f > uTh.x ? uC1 : uC0);
  vec3 n = normalize(vNw); if (!gl_FrontFacing) n = -n;
  if (dot(n, normalize(uLuz)) < 0.0) c *= uSombra;
  if (uEmb > 0.0) { // relevo de borda dura: cada dobra ganha um lado de luz e um de sombra (matéria grossa, não tinta chapada)
    float d = campo(vC + normalize(uLuz) * 0.3) - f;
    if (d < -uEmb) c *= 0.7; else if (d > uEmb) c = mix(c, uC2, 0.4);
  }
  if (uGrao > 0.0 && h31(floor(vC * uGrao)) > 0.94) c *= 0.78; // grão de rocha (pontos, não hachura)
  if (abs(f - uTh.x) < uLw || abs(f - uTh.y) < uLw) c = uTinta;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;
export type FluxoCfg = {
  /** 3 tons (escuro, base, claro) */
  cores: [string, string, string];
  /** escala do ruído por eixo do mundo (maior = manchas menores) */
  esc?: Vec3;
  /** quanto o campo se dobra sobre si (matéria grossa) */
  dobra?: number;
  /** relevo real da superfície (unidades do mundo) */
  relevo?: number;
  /** limiares dos 3 tons e largura da linha de tinta */
  limiar?: [number, number];
  linha?: number;
  sombra?: number;
  /** relevo de borda dura nas dobras (0 = desligado; ~0,03 = dobras grossas) e grão de rocha (células por unidade) */
  relevoTom?: number;
  grao?: number;
};
export const matFluxo = (cfg: FluxoCfg, lado: THREE.Side = THREE.FrontSide, local = false) =>
  new THREE.ShaderMaterial({
    side: lado,
    vertexShader: VERT_FLUXO,
    fragmentShader: FRAG_FLUXO,
    uniforms: {
      uEsc: { value: new THREE.Vector3(...(cfg.esc ?? [1, 1, 1])) }, uDesl: { value: new THREE.Vector3() }, uDobra: { value: cfg.dobra ?? 0.8 }, uRelevo: { value: cfg.relevo ?? 0 }, uLocal: { value: local ? 1 : 0 },
      uC0: { value: new THREE.Color(cfg.cores[0]) }, uC1: { value: new THREE.Color(cfg.cores[1]) }, uC2: { value: new THREE.Color(cfg.cores[2]) }, uTinta: { value: new THREE.Color(N.tinta) },
      uTh: { value: new THREE.Vector2(...(cfg.limiar ?? [0.42, 0.58])) }, uLw: { value: cfg.linha ?? 0.012 }, uLuz: { value: new THREE.Vector3(-1, 0.55, 0.75) }, uSombra: { value: cfg.sombra ?? 0.78 }, uEmb: { value: cfg.relevoTom ?? 0 }, uGrao: { value: cfg.grao ?? 0 },
    },
  });
/** malha com o material de fluxo; `desl` = deslocamento do campo (o que faz a matéria escorrer/andar) */
export const Fluxo: React.FC<{ geo: THREE.BufferGeometry; cfg: FluxoCfg; desl?: Vec3; lado?: THREE.Side; local?: boolean; contorno?: number; pos?: Vec3; rot?: Vec3; esc?: number | Vec3 }> = ({ geo, cfg, desl = [0, 0, 0], lado = THREE.FrontSide, local = false, contorno = 0, pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => {
  const chave = JSON.stringify(cfg);
  const mat = React.useMemo(() => matFluxo(cfg, lado, local), [chave, lado, local]); // eslint-disable-line react-hooks/exhaustive-deps
  const casca = React.useMemo(() => (contorno ? matContorno(contorno) : null), [contorno]);
  mat.uniforms.uDesl.value.set(...desl);
  return (
    <group position={pos} rotation={rot} scale={esc}>
      <mesh geometry={geo} material={mat} />
      {casca ? <mesh geometry={geo} material={casca} /> : null}
    </group>
  );
};

// ---------------- túnel por dentro (anéis e rochas passando pela câmera; camadas que andam com a viagem) ----------------
export type CamadaTunel = { ate: number; parede: string; anel: string; pedra: string; fluxo?: FluxoCfg; semPedra?: boolean };
export type TunelNanquimProps = {
  raio?: number;
  /** distância percorrida (unidades): move anéis, rochas e a matéria das paredes na direção da câmera */
  avanco: number;
  comprimento?: number;
  corParede?: string;
  corAnel?: string;
  corPedra?: string;
  corFundo?: string;
  /** distância até a boca de saída (disco claro no fim); sem valor = sem boca */
  boca?: number;
  corBoca?: string;
  /** túnel que atravessa camadas: cada trecho vai até `ate` (distância ao longo do túnel, a partir da ponta de perto)
   *  com suas cores (e, se quiser, parede de `fluxo`); o último segue até o fim. Recalcule `ate` por quadro para a
   *  fronteira andar com a viagem. Sem valor = uma cor só (corParede/corAnel/corPedra). */
  camadas?: CamadaTunel[];
  /** parede única de fluxo (sem camadas) */
  fluxo?: FluxoCfg;
  /** tempo (s) que faz a matéria de fluxo escorrer sozinha, e para onde (unidades do campo por segundo) */
  tempo?: number;
  escorre?: Vec3;
  /** neblina escurecendo o fundo (padrão ligada) */
  neblina?: boolean;
  /** anéis e rochas (padrão ligados); malha mais fina para close com relevo */
  aneis?: boolean;
  pedras?: boolean;
  fino?: boolean;
  /** riscos de luz 3D passando pela câmera (0 = nenhum) */
  riscos?: number;
  corRisco?: string;
};
export const TunelNanquim: React.FC<TunelNanquimProps> = ({ raio = 2.6, avanco, comprimento = 96, corParede = N.tintaL, corAnel = N.papelS, corPedra = N.papel, corFundo = N.tintaS, boca, corBoca = N.papelL, camadas, fluxo, tempo = 0, escorre = [0, 0, 0], neblina = true, aneis = true, pedras = true, fino = false, riscos = 0, corRisco = N.papelL }) => {
  const scene = useThree((s) => s.scene);
  React.useLayoutEffect(() => {
    scene.fog = neblina ? new THREE.Fog(corFundo, raio * 4, comprimento * 0.6) : null;
    return () => {
      scene.fog = null;
    };
  }, [scene, corFundo, raio, comprimento, neblina]);
  const g = React.useMemo(() => ({
    parede: new THREE.CylinderGeometry(raio, raio, 1, fino ? 160 : 48, fino ? 220 : 40, true), // comprimento 1: cada trecho escala
    anel: new THREE.TorusGeometry(raio * 0.97, raio * 0.075, 6, 28),
    pedra: new THREE.IcosahedronGeometry(1, 0),
    boca: new THREE.CircleGeometry(raio * 0.99, 40),
    fundo: new THREE.CircleGeometry(raio, 24),
    risco: new THREE.BoxGeometry(0.035, 0.035, 1),
  }), [raio, fino]);
  const passo = 4, n = Math.round(comprimento / passo), Z0 = 14;
  const lista: CamadaTunel[] = camadas ?? [{ ate: comprimento, parede: corParede, anel: corAnel, pedra: corPedra, fluxo }];
  let d0 = 0;
  const trechos = lista.map((c, i) => {
    const d1 = Math.max(d0, i === lista.length - 1 ? comprimento : Math.min(c.ate, comprimento)), t = { ...c, d0, d1 };
    d0 = d1;
    return t;
  });
  const tonsEm = (d: number) => trechos.find((q) => d < q.d1) ?? trechos[trechos.length - 1];
  const desl: Vec3 = [escorre[0] * tempo, escorre[1] * tempo, escorre[2] * tempo - avanco];
  return (
    <group>
      {trechos.map((q, i) => {
        if (q.d1 - q.d0 < 0.02) return null;
        const pos: Vec3 = [0, 0, Z0 - (q.d0 + q.d1) / 2], esc: Vec3 = [1, q.d1 - q.d0, 1];
        return q.fluxo ? (
          <Fluxo key={i} geo={g.parede} cfg={q.fluxo} desl={desl} lado={THREE.BackSide} pos={pos} rot={[Math.PI / 2, 0, 0]} esc={esc} />
        ) : (
          <Solido key={i} geo={g.parede} cor={q.parede} lado={THREE.BackSide} pos={pos} rot={[Math.PI / 2, 0, 0]} esc={esc} sombra={false} />
        );
      })}
      <mesh geometry={g.fundo} position={[0, 0, Z0 - comprimento + 0.5]}>
        <meshBasicMaterial color={corFundo} fog={false} />
      </mesh>
      {aneis || pedras
        ? Array.from({ length: n }, (_, k) => {
            const d = k * passo + avanco, volta = Math.floor(d / comprimento), z = Z0 - (((d % comprimento) + comprimento) % comprimento);
            const id = `${k}-${volta}`, tons = tonsEm(Z0 - z);
            return (
              <group key={k} position={[0, 0, z]} rotation={[0, 0, random(`ar${id}`) * Math.PI]}>
                {aneis ? <Solido geo={g.anel} cor={tons.anel} contorno={raio * 0.02} sombra={false} /> : null}
                {pedras && !tons.semPedra
                  ? [0, 1, 2].map((j) => {
                      const a = random(`pa${id}${j}`) * Math.PI * 2, s = raio * (0.1 + 0.14 * random(`ps${id}${j}`));
                      return <Solido key={j} geo={g.pedra} cor={tons.pedra} contorno={0.09} radial pos={[Math.cos(a) * (raio - s * 0.5), Math.sin(a) * (raio - s * 0.5), passo * (0.25 + 0.5 * random(`pz${id}${j}`))]} rot={[a, a * 2, 0]} esc={s} sombra={false} />;
                    })
                  : null}
              </group>
            );
          })
        : null}
      {Array.from({ length: riscos }, (_, k) => {
        const a = random(`ra${k}`) * Math.PI * 2, r = raio * (0.25 + 0.7 * random(`rr${k}`)), comp = 6 + 14 * random(`rc${k}`);
        const z = Z0 - ((((random(`rz${k}`) * comprimento + avanco * 1.6) % comprimento) + comprimento) % comprimento);
        return (
          <mesh key={k} geometry={g.risco} position={[Math.cos(a) * r, Math.sin(a) * r, z]} scale={[1, 1, comp]}>
            <meshBasicMaterial color={k % 4 ? corRisco : N.tinta} fog={false} />
          </mesh>
        );
      })}
      {boca !== undefined ? (
        <mesh geometry={g.boca} position={[0, 0, Z0 - 4 - Math.max(0, boca)]}>
          <meshBasicMaterial color={corBoca} fog={false} />
        </mesh>
      ) : null}
    </group>
  );
};

// ---------------- mar (ondas por vertex shader, tons de borda dura), ilhazinha e boca do buraco no mar ----------------
const VERT_MAR = `
uniform float uT; varying float vH; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 p = position; vec2 q = (modelMatrix * vec4(p, 1.0)).xz;
  float a1 = dot(q, vec2(0.55, 0.17)) + uT * 1.5, a2 = dot(q, vec2(-0.36, 0.83)) + uT * 2.0, a3 = dot(q, vec2(1.2, -1.2)) + uT * 2.9;
  float h = 0.24 * sin(a1) + 0.13 * sin(a2) + 0.05 * sin(a3);
  float dx = 0.24 * 0.55 * cos(a1) - 0.13 * 0.36 * cos(a2) + 0.05 * 1.2 * cos(a3);
  float dz = 0.24 * 0.17 * cos(a1) + 0.13 * 0.83 * cos(a2) - 0.05 * 1.2 * cos(a3);
  p.z += h; vH = h; vN = normalize(vec3(-dx, 1.0, -dz));
  vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG_MAR = `
uniform vec3 uL; uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uEsp; uniform vec3 uCam;
varying float vH; varying vec3 vN; varying vec3 vW;
void main(){
  float d = dot(normalize(vN), normalize(uL));
  vec3 c = d > 0.53 ? uC2 : (d > 0.36 ? uC1 : uC0);
  float longe = length(vW.xz - uCam.xz);
  if (longe > 55.0) c = d > 0.50 ? uC2 : uC1;
  if (longe > 110.0) c = uC1;
  if (vH > 0.33 && longe < 70.0) c = uEsp;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;
export const MarNanquim: React.FC<{ tempo: number; cam: Vec3; luz?: Vec3 }> = ({ tempo, cam, luz = [-1, 0.55, 0.75] }) => {
  const geo = useGeo(() => new THREE.PlaneGeometry(500, 500, 260, 260), []);
  const mat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT_MAR,
        fragmentShader: FRAG_MAR,
        uniforms: {
          uT: { value: 0 }, uL: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3() },
          uC0: { value: new THREE.Color(N.petroleoS) }, uC1: { value: new THREE.Color(N.petroleo) }, uC2: { value: new THREE.Color(N.petroleoL) }, uEsp: { value: new THREE.Color(N.papelL) },
        },
      }),
    [],
  );
  mat.uniforms.uT.value = tempo;
  mat.uniforms.uL.value.set(...luz);
  mat.uniforms.uCam.value.set(...cam);
  return <mesh geometry={geo} material={mat} rotation={[-Math.PI / 2, 0, 0]} />;
};
export const IlhaNanquim: React.FC<{ pos: Vec3; esc?: number }> = ({ pos, esc = 1 }) => {
  const g = React.useMemo(() => ({ morro: new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), tronco: new THREE.CylinderGeometry(0.06, 0.09, 1.1, 8), folha: new THREE.ConeGeometry(0.16, 0.9, 8) }), []);
  return (
    <group position={pos} scale={esc}>
      <Solido geo={g.morro} cor={N.papelS} contorno={0.05} esc={[2.2, 0.7, 1.4]} />
      <Solido geo={g.tronco} cor={N.tintaL} contorno={0.03} pos={[0.3, 1.1, 0]} rot={[0, 0, -0.15]} />
      {[0, 1, 2, 3, 4].map((k) => (
        <Solido key={k} geo={g.folha} cor={N.petroleo} contorno={0.035} pos={[0.4 + Math.cos(k * 1.26) * 0.36, 1.62, Math.sin(k * 1.26) * 0.36]} rot={[Math.sin(k * 1.26) * 1.25, 0, -Math.cos(k * 1.26) * 1.25]} />
      ))}
    </group>
  );
};
export const BocaNoMar: React.FC<{ raio?: number; pos?: Vec3 }> = ({ raio = 1.5, pos = [0, 0, 0] }) => {
  const g = React.useMemo(() => ({ muro: new THREE.CylinderGeometry(raio, raio * 1.06, 0.7, 40, 1, true), aba: new THREE.TorusGeometry(raio, 0.11, 10, 40), fundo: new THREE.CircleGeometry(raio * 0.97, 40), dentro: new THREE.CylinderGeometry(raio * 0.96, raio * 0.96, 0.6, 40, 1, true) }), [raio]);
  return (
    <group position={pos}>
      <Solido geo={g.muro} cor={N.papelS} contorno={0.05} pos={[0, 0.2, 0]} />
      <Solido geo={g.dentro} cor={N.tintaL} lado={THREE.BackSide} pos={[0, 0.26, 0]} />
      <Solido geo={g.aba} cor={N.papel} contorno={0.045} pos={[0, 0.55, 0]} rot={[Math.PI / 2, 0, 0]} />
      <Solido geo={g.fundo} cor={N.tintaS} basico pos={[0, 0.12, 0]} rot={[-Math.PI / 2, 0, 0]} />
    </group>
  );
};

// ---------------- quintal em corte lateral: solo em camadas e o buraco reto descendo ----------------
export const QUINTAL = { raioBuraco: 0.8, camadas: [0, -0.3, -0.75, -0.95, -1.6, -9] as number[] };
export const QuintalNanquim: React.FC<{ tempo: number; paNoChao?: boolean; sombraEm?: Vec3 | null; vento?: number; children?: React.ReactNode }> = ({ tempo, paNoChao = false, sombraEm = null, vento = 0, children }) => {
  const r = QUINTAL.raioBuraco, X = 7, Zf = -5, ys = QUINTAL.camadas;
  const cores = [N.papelS, N.tintaL, N.papelS, N.tintaL, N.tinta];
  const g = React.useMemo(() => {
    const canto = new THREE.Shape();
    canto.moveTo(-r, r);
    canto.lineTo(r, r);
    canto.lineTo(r, 0);
    canto.absarc(0, 0, r, 0, Math.PI, false);
    canto.lineTo(-r, r);
    return {
      caixa: new THREE.BoxGeometry(1, 1, 1),
      canto: new THREE.ShapeGeometry(canto, 24),
      poco: new THREE.CylinderGeometry(r, r, 9, 28, 1, true, Math.PI / 2, Math.PI),
      aro: new THREE.TorusGeometry(r, 0.035, 8, 28, Math.PI),
      pedra: new THREE.IcosahedronGeometry(1, 0),
      copa: new THREE.SphereGeometry(1, 20, 16),
      fio: new THREE.CylinderGeometry(0.012, 0.012, 1, 6),
      cabo: new THREE.CylinderGeometry(0.035, 0.035, 1.9, 8),
      sombra: new THREE.CircleGeometry(1, 28),
    };
  }, [r]);
  const caixa = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, cor: string, key: string, basico = false) => (
    <Solido key={key} geo={g.caixa} cor={cor} basico={basico} pos={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} esc={[x1 - x0, y1 - y0, z1 - z0]} />
  );
  const roupas: [number, string][] = [[-1.95, N.papelL], [1.95, N.petroleoL]];
  return (
    <group>
      {cores.map((cor, i) => (
        <React.Fragment key={i}>
          {caixa(-X, -r, ys[i + 1], ys[i], Zf - 0.4, 0, cor, `e${i}`)}
          {caixa(r, X, ys[i + 1], ys[i], Zf - 0.4, 0, cor, `d${i}`)}
          {caixa(-r, r, ys[i + 1], ys[i], Zf - 0.4, -r, cor, `f${i}`)}
          {i > 0 ? caixa(-X, -r, ys[i] - 0.014, ys[i] + 0.014, -0.02, 0.012, N.tinta, `le${i}`, true) : null}
          {i > 0 ? caixa(r, X, ys[i] - 0.014, ys[i] + 0.014, -0.02, 0.012, N.tinta, `ld${i}`, true) : null}
        </React.Fragment>
      ))}
      {caixa(-X, -r, -0.016, 0.016, -0.03, 0.014, N.tinta, "borda-e", true)}
      {caixa(r, X, -0.016, 0.016, -0.03, 0.014, N.tinta, "borda-d", true)}
      {caixa(-r - 0.016, -r + 0.016, -9, 0, -0.02, 0.014, N.tinta, "poco-e", true)}
      {caixa(r - 0.016, r + 0.016, -9, 0, -0.02, 0.014, N.tinta, "poco-d", true)}
      <Solido geo={g.poco} cor={N.petroleoS} lado={THREE.BackSide} pos={[0, -4.5, 0]} />
      <Solido geo={g.canto} cor={N.papelS} pos={[0, 0.003, 0]} rot={[-Math.PI / 2, 0, 0]} />
      <Solido geo={g.aro} cor={N.tinta} basico pos={[0, 0.02, 0]} rot={[-Math.PI / 2, 0, 0]} />
      {Array.from({ length: 16 }, (_, k) => {
        const lado = k % 2 ? 1 : -1, x = lado * (r + 0.25 + random(`qx${k}`) * 1.4), y = -0.12 - random(`qy${k}`) * 1.3, s = 0.05 + random(`qs${k}`) * 0.07;
        return <Solido key={k} geo={g.pedra} cor={N.papel} contorno={0.16} radial pos={[x, y, 0]} rot={[k, k * 2, 0]} esc={s} />;
      })}
      {/* muro com cumeeira, mangueira atrás, varal */}
      {caixa(-X, X, 0, 4.3, Zf - 0.4, Zf, N.papel, "muro")}
      {caixa(-X, X, 4.3, 4.6, Zf - 0.5, Zf + 0.12, N.tintaL, "cumeeira")}
      <Solido geo={g.copa} cor={N.petroleo} contorno={0.03} pos={[1.9, 5.6, Zf - 2.2]} esc={1.9} />
      <Solido geo={g.copa} cor={N.petroleo} contorno={0.04} pos={[0.3, 5.1, Zf - 1.8]} esc={1.2} />
      <Solido geo={g.fio} cor={N.tinta} basico pos={[0, 3.42, -3.5]} rot={[0, 0, Math.PI / 2]} esc={[1, 6, 1]} />
      {roupas.map(([x, cor], i) => (
        <group key={i} position={[x, 3.4, -3.5]} rotation={[Math.sin(tempo * 1.7 + i) * 0.05 * (1 + vento * 6), 0, Math.sin(tempo * 1.3 + i * 2) * 0.03 * (1 + vento * 6)]}>
          <Solido geo={g.caixa} cor={cor} contorno={0.035} radial pos={[0, -0.6, 0]} esc={[0.9, 1.15, 0.03]} />
        </group>
      ))}
      {/* monte de terra ao lado da boca */}
      <Solido geo={g.copa} cor={N.papelS} contorno={0.035} pos={[-1.5, 0, -0.75]} esc={[0.78, 0.5, 0.6]} />
      <Solido geo={g.pedra} cor={N.papelS} contorno={0.14} radial pos={[-1.05, 0.07, -0.35]} esc={0.09} />
      <Solido geo={g.pedra} cor={N.papelS} contorno={0.14} radial pos={[-1.88, 0.06, -0.25]} esc={0.07} />
      {sombraEm ? (
        <mesh geometry={g.sombra} position={[sombraEm[0] + 0.25, 0.006, sombraEm[2] - 0.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.95, 0.42, 1]}>
          <meshBasicMaterial color={N.tintaL} transparent opacity={0.55} depthWrite={false} />
        </mesh>
      ) : null}
      {paNoChao ? (
        <group position={[1.3, 0.05, -0.7]} rotation={[0, -0.35, Math.PI / 2]}>
          <Solido geo={g.cabo} cor={N.ocreS} contorno={0.012} />
          <Solido geo={g.caixa} cor={N.petroleoL} contorno={0.05} radial pos={[0, -1.15, 0]} esc={[0.34, 0.5, 0.05]} />
        </group>
      ) : null}
      {children}
    </group>
  );
};

// ---------------- momento 3D de vídeo longo: lâmpada de geladeira no centro de um estádio escuro ----------------
const mistura = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k)));
/** lâmpada pequena de geladeira (bulbo toon emissivo âmbar + rosca), em pé sobre a rosca; `acesa` 0..1 */
export const LampadaNanquim: React.FC<{ pos?: Vec3; esc?: number; acesa?: number }> = ({ pos = [0, 0, 0], esc = 1, acesa = 1 }) => {
  const g = React.useMemo(() => ({
    bulbo: new THREE.LatheGeometry([[0.2, 0.4], [0.22, 0.44], [0.31, 0.52], [0.4, 0.68], [0.43, 0.9], [0.38, 1.1], [0.24, 1.24], [0.001, 1.29]].map(([r, y]) => new THREE.Vector2(r, y)), 32),
    rosca: new THREE.CylinderGeometry(0.21, 0.21, 0.36, 24), anel: new THREE.TorusGeometry(0.215, 0.028, 8, 24), pe: new THREE.CylinderGeometry(0.09, 0.15, 0.08, 16),
  }), []);
  const casca = React.useMemo(() => matContorno(0.03, false, N.ocreS), []);
  return (
    <group position={pos} scale={esc}>
      <mesh geometry={g.bulbo}><meshToonMaterial color={mistura("#6B5540", N.ocreL, acesa)} emissive={N.ocre} emissiveIntensity={0.6 * acesa} gradientMap={gradiente()} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={g.bulbo} material={casca} />
      <Solido geo={g.rosca} cor={N.papelS} contorno={0.025} pos={[0, 0.24, 0]} />
      {[0.12, 0.24, 0.36].map((y) => <Solido key={y} geo={g.anel} cor={N.tintaL} pos={[0, y, 0]} rot={[Math.PI / 2, 0, 0]} sombra={false} />)}
      <Solido geo={g.pe} cor={N.tinta} pos={[0, 0.03, 0]} />
    </group>
  );
};
/** estádio vazio e apagado (arquibancada em degraus, gramado com linhas, 4 torres) + a poça de luz da lâmpada no centro */
export const EstadioNanquim: React.FC<{ poca?: number; acesa?: number }> = ({ poca = 3, acesa = 1 }) => {
  const g = React.useMemo(() => {
    const p: THREE.Vector2[] = [];
    for (let i = 0; i < 11; i++) p.push(new THREE.Vector2(44 + i * 3.6, i * 2.5), new THREE.Vector2(44 + i * 3.6, (i + 1) * 2.5));
    p.push(new THREE.Vector2(86, 27.5), new THREE.Vector2(89, 0));
    return { degraus: Array.from({ length: 11 }, (_, i) => new THREE.RingGeometry(44 + i * 3.6, 44 + i * 3.6 + (i === 10 ? 3.2 : 0.75), 128)), arq: new THREE.LatheGeometry(p, 128), chao: new THREE.CircleGeometry(500, 48), campo: new THREE.PlaneGeometry(1, 1), anel: new THREE.RingGeometry(8.6, 9.3, 64), disco: new THREE.CircleGeometry(1, 40), torre: new THREE.CylinderGeometry(0.9, 1.5, 56, 8), refl: new THREE.BoxGeometry(13, 8, 2.4) };
  }, []);
  const deitado: Vec3 = [-Math.PI / 2, 0, 0];
  const faixa = (x: number, z: number, w: number, h: number, cor: string, op = 1, y = 0.03) => <Solido key={`${x}${z}${w}${cor}`} geo={g.campo} cor={cor} basico opacidade={op} pos={[x, y, z]} rot={deitado} esc={[w, h, 1] as never} sombra={false} />;
  return (
    <group>
      <Solido geo={g.chao} cor="#1C130C" basico rot={deitado} sombra={false} />
      {faixa(0, 0, 70, 46, "#33251A", 1, 0.02)}
      {Array.from({ length: 5 }, (_, k) => faixa(-28 + k * 14, 0, 7, 46, "#3C2C1F"))}
      {faixa(0, 0, 0.5, 46, N.papelS, 0.45, 0.05)}{faixa(0, 23, 70, 0.5, N.papelS, 0.45, 0.05)}{faixa(0, -23, 70, 0.5, N.papelS, 0.45, 0.05)}{faixa(35, 0, 0.5, 46, N.papelS, 0.45, 0.05)}{faixa(-35, 0, 0.5, 46, N.papelS, 0.45, 0.05)}
      <Solido geo={g.anel} cor={N.papelS} basico opacidade={0.45} pos={[0, 0.05, 0]} rot={deitado} sombra={false} />
      <group scale={[1.32, 1, 1]}>
        <mesh geometry={g.arq}><meshToonMaterial color={N.tintaL} gradientMap={gradiente()} side={THREE.DoubleSide} /></mesh>
        {g.degraus.map((d, i) => <mesh key={i} geometry={d} position={[0, (i + 1) * 2.5 + 0.06, 0]} rotation={deitado}><meshBasicMaterial color={i === 10 ? N.papelS : N.tinta} transparent opacity={i === 10 ? 0.7 : 0.75} side={THREE.DoubleSide} /></mesh>)}
      </group>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => (
        <group key={`${sx}${sz}`} position={[sx * 104, 0, sz * 66]}>
          <Solido geo={g.torre} cor={N.tintaL} pos={[0, 28, 0]} /><Solido geo={g.refl} cor={N.tinta} pos={[0, 58, 0]} rot={[0.3 * sz, Math.atan2(-sx, -sz), 0]} contorno={0.25} />
        </group>
      ))}
      <Solido geo={g.disco} cor={N.ocre} basico opacidade={0.42 * acesa} pos={[0, 0.07, 0]} rot={deitado} esc={poca} sombra={false} />
      <Solido geo={g.disco} cor={N.ocreL} basico opacidade={0.55 * acesa} pos={[0, 0.09, 0]} rot={deitado} esc={poca * 0.52} sombra={false} />
    </group>
  );
};
