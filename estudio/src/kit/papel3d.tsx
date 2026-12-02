// Papel em 3D (three.js) no traço do canal: fibra de celulose em relevo (bump procedural), camadas empilhadas visíveis
// na borda, translucidez falsa no lado contra a luz e contorno de desenho (casca invertida). Usar dentro de
// <CenaEspaco nanquim ambNq luzNq> — os materiais são MeshStandard (respondem à luz rasante e recebem sombra).
import React from "react";
import * as THREE from "three";
import { matContorno } from "./nanquim3d";
import { NANQUIM as N } from "./lib/estilo";
import type { Vec3 } from "./Planeta3D";

/** marfim claro: cor RESERVADA à folha */
export const MARFIM = "#FBF6E8";
const mul = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const _tex = new Map<string, THREE.Texture>();
const guarda = (k: string, f: () => THREE.Texture) => { if (!_tex.has(k)) _tex.set(k, f()); return _tex.get(k)!; };
const tela = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; };
const comoTex = (c: HTMLCanvasElement, cor = true) => { const t = new THREE.CanvasTexture(c); if (cor) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };

type Fio = { x: number; y: number; a: number; l: number; c: number; w: number; k: number };
const FIOS = (() => { const r = mul(77), out: Fio[] = []; for (let i = 0; i < 5600; i++) out.push({ x: r() * 1024, y: r() * 1024, a: r() * Math.PI * 2, l: 16 + r() * r() * 120, c: (r() - 0.5) * 0.9, w: 0.7 + r() * r() * 2.2, k: r() }); return out; })();
const riscaFios = (g: CanvasRenderingContext2D, cor: (f: Fio) => string, alfa: (f: Fio) => number, extra = 0) => {
  FIOS.forEach((f) => {
    // cada fio é desenhado 9× (ladrilho 3×3) para a textura repetir sem emenda
    for (let ox = -1024; ox <= 1024; ox += 1024) for (let oy = -1024; oy <= 1024; oy += 1024) {
      const x0 = f.x + ox, y0 = f.y + oy, x1 = x0 + Math.cos(f.a) * f.l, y1 = y0 + Math.sin(f.a) * f.l;
      if (Math.max(x0, x1) < -4 || Math.min(x0, x1) > 1028 || Math.max(y0, y1) < -4 || Math.min(y0, y1) > 1028) continue;
      g.strokeStyle = cor(f); g.globalAlpha = alfa(f); g.lineWidth = f.w + extra; g.lineCap = "round";
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 - Math.sin(f.a) * f.l * f.c, (y0 + y1) / 2 + Math.cos(f.a) * f.l * f.c, x1, y1); g.stroke();
    }
  });
  g.globalAlpha = 1;
};
/** mapa de cor da folha: marfim com fios de celulose claros e escuros */
export const texFibraCor = () => guarda("fibra-cor", () => {
  const [c, g] = tela(1024, 1024), r = mul(5);
  g.fillStyle = MARFIM; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 1024, q = 40 + r() * 120, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, i % 2 ? "rgba(233,222,194,0.35)" : "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(233,222,194,0)"); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
  riscaFios(g, (f) => (f.k < 0.62 ? "#D8CAA8" : f.k < 0.86 ? "#FFFFFF" : "#B49F78"), (f) => (f.k < 0.62 ? 0.5 : f.k < 0.86 ? 0.8 : 0.6));
  return comoTex(c);
});
/** relevo (bump) da folha: os fios ficam em alto-relevo */
export const texFibraRelevo = () => guarda("fibra-relevo", () => {
  const [c, g] = tela(1024, 1024), r = mul(9);
  g.fillStyle = "#6E6E6E"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "#5C5C5C" : "#808080"; g.globalAlpha = 0.5; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 3); }
  riscaFios(g, (f) => (f.k < 0.9 ? "#FFFFFF" : "#202020"), (f) => 0.35 + 0.5 * f.k, 0.8);
  return comoTex(c, false);
});
/** borda da pilha: `k` camadas empilhadas (até 128 faixas desenhadas; acima disso a textura repete) */
export const texCamadas = (k: number) => guarda(`camadas-${k}`, () => {
  const n = Math.max(1, Math.min(128, k)), H = 1024, [c, g] = tela(256, H), r = mul(k * 13 + 1), h = H / n;
  for (let i = 0; i < n; i++) { const q = r(); g.fillStyle = q < 0.33 ? "#F8F2E2" : q < 0.66 ? "#EFE6D0" : "#E6DBC2"; g.fillRect(0, i * h, 256, h + 1); }
  if (n > 1) for (let i = 0; i <= n; i++) { g.strokeStyle = N.tinta; g.globalAlpha = n > 64 ? 0.55 : 0.8; g.lineWidth = Math.max(1, Math.min(5, h * 0.16)); g.beginPath(); for (let x = 0; x <= 256; x += 16) { const y = i * h + (r() - 0.5) * Math.min(3, h * 0.14); if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
  g.globalAlpha = 1;
  const t = comoTex(c); t.repeat.set(1, Math.max(1, k / 128));
  return t;
});

const _geo = new Map<string, THREE.BoxGeometry>();
/** caixa com as UVs do topo e da base esticadas para a fibra ter sempre o mesmo tamanho (`fibra` repetições por unidade) */
const caixa = (larg: number, esp: number, prof: number, fibra: number, bordaU: number) => {
  const key = [larg, esp, prof, fibra, bordaU].map((x) => x.toFixed(3)).join("_");
  if (!_geo.has(key)) {
    const g = new THREE.BoxGeometry(larg, esp, prof), uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < 24; i++) { const topo = i >= 8 && i < 16, lado = i < 8; if (topo) uv.setXY(i, uv.getX(i) * larg * fibra, uv.getY(i) * prof * fibra); else uv.setX(i, uv.getX(i) * (lado ? prof : larg) * bordaU); }
    if (_geo.size > 400) { _geo.forEach((x) => x.dispose()); _geo.clear(); }
    _geo.set(key, g);
  }
  return _geo.get(key)!;
};
export type BlocoPapelProps = {
  /** x, y (espessura total) e z */
  larg: number; esp: number; prof: number;
  /** quantas camadas a borda mostra (1 = folha única) */
  camadas?: number;
  pos?: Vec3; rot?: Vec3;
  /** espessura do contorno de desenho (unidades do mundo; 0 = sem) */
  contorno?: number;
  /** repetições da textura de fibra por unidade do mundo */
  fibra?: number;
  /** força do relevo das fibras */
  relevo?: number;
  /** 0..1: luz atravessando a folha (lado contra a luz fica claro, com os fios à vista) */
  translucida?: number;
  /** tom da folha (padrão branco = o marfim do mapa) */
  cor?: string;
};
/** folha ou pilha de papel: topo e base com fibra em relevo, laterais com as camadas empilhadas, contorno sépia */
export const BlocoPapel: React.FC<BlocoPapelProps> = ({ larg, esp, prof, camadas = 1, pos = [0, 0, 0], rot = [0, 0, 0], contorno = 0, fibra = 0.5, relevo = 1, translucida = 0, cor = "#FFFFFF" }) => {
  const geo = caixa(larg, esp, prof, fibra, 0.5);
  const mats = React.useMemo(() => {
    const face = new THREE.MeshStandardMaterial({ color: cor, map: texFibraCor(), bumpMap: texFibraRelevo(), bumpScale: 0.3 * relevo, roughness: 0.95, metalness: 0, emissive: new THREE.Color(MARFIM), emissiveMap: texFibraCor(), emissiveIntensity: translucida });
    const borda = new THREE.MeshStandardMaterial({ color: cor, map: texCamadas(camadas), roughness: 1, metalness: 0, emissive: new THREE.Color(MARFIM), emissiveIntensity: translucida * 0.6 });
    return [borda, borda, face, face, borda, borda];
  }, [camadas, relevo, translucida, cor]);
  const casca = React.useMemo(() => (contorno ? matContorno(contorno, false, N.tinta) : null), [contorno]);
  return (
    <group position={pos} rotation={rot}>
      <mesh geometry={geo} material={mats} castShadow receiveShadow />
      {casca ? <mesh geometry={geo} material={casca} /> : null}
    </group>
  );
};
/** tampo de mesa bege (recebe a sombra de contato), com um grão de papel bem leve */
export const MesaPapel: React.FC<{ y?: number; cor?: string; tam?: number }> = ({ y = 0, cor = N.papel, tam = 80 }) => {
  const mat = React.useMemo(() => { const b = texFibraRelevo().clone(); b.needsUpdate = true; b.repeat.set(tam / 6, tam / 6); return new THREE.MeshStandardMaterial({ color: cor, bumpMap: b, bumpScale: 0.12, roughness: 1, metalness: 0 }); }, [cor, tam]);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(tam, tam), [tam]);
  return <mesh geometry={geo} material={mat} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow />;
};
/** fiapos de celulose soltos ao longo de um segmento (borda rasgada ou vinco): riscos finos em 3D */
export const Fiapos: React.FC<{ de: Vec3; ate: Vec3; n?: number; tam?: number; seed?: number; cor?: string; abre?: number }> = ({ de, ate, n = 60, tam = 0.12, seed = 3, cor = "#CDBE9C", abre = 1 }) => {
  const geo = React.useMemo(() => {
    const r = mul(seed * 97), p: number[] = [];
    for (let i = 0; i < n; i++) { const u = r(), x = de[0] + (ate[0] - de[0]) * u, y = de[1] + (ate[1] - de[1]) * u, z = de[2] + (ate[2] - de[2]) * u, l = tam * (0.3 + r() * r() * 1.4), a = r() * Math.PI * 2, e = (r() - 0.3) * 1.2; p.push(x, y, z, x + Math.cos(a) * l * abre, y + Math.abs(e) * l * 0.6, z + Math.sin(a) * l * abre); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return g;
  }, [de, ate, n, tam, seed, abre]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => () => geo.dispose(), [geo]);
  return <lineSegments geometry={geo}><lineBasicMaterial color={cor} /></lineSegments>;
};
