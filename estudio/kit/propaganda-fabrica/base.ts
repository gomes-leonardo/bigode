// Kit "propaganda-fabrica" (anúncio da Fábrica de Vídeos Curtos com IA): utilitários e materiais. Tudo é função do
// quadro (60 fps) e de semente fixa; reaproveita as curvas e o rng do kit/oleo.
import * as THREE from "three";
export { rng, clamp, lerp, smooth, bezier, EASE_OBJ, EASE_CAM, entra, camT, rampa, mola } from "../oleo/base";

export const PALETA = {
  noite: "#0E1630",
  noite2: "#16214A",
  ciano: "#3FD8FF",
  dourado: "#FFC93C",
  manteiga: "#FFD45C",
  menta: "#5BE3B0",
  coral: "#E0533F",
  vermelho: "#FF3B5C",
  creme: "#F3E6CF",
  traco: "#2A1C12",
} as const;

export type V3 = [number, number, number];
export const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);

/** caixa de cantos arredondados (ExtrudeGeometry com bisel), centrada na origem */
export const caixaRedonda = (w: number, h: number, d: number, r: number, seg = 4) => {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const b = Math.min(r * 0.6, d * 0.3);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-4, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: seg, curveSegments: 8 });
  g.translate(0, 0, -(d - 2 * b) / 2);
  g.computeVertexNormals();
  return g;
};

/** forma de retângulo arredondado (para recortes, molduras e telas) */
export const formaRet = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};

/** coração (forma 2D, ~1 de largura) */
export const formaCoracao = () => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.42);
  s.bezierCurveTo(-0.08, -0.32, -0.5, -0.08, -0.5, 0.16);
  s.bezierCurveTo(-0.5, 0.36, -0.36, 0.46, -0.24, 0.46);
  s.bezierCurveTo(-0.1, 0.46, -0.02, 0.36, 0, 0.28);
  s.bezierCurveTo(0.02, 0.36, 0.1, 0.46, 0.24, 0.46);
  s.bezierCurveTo(0.36, 0.46, 0.5, 0.36, 0.5, 0.16);
  s.bezierCurveTo(0.5, -0.08, 0.08, -0.32, 0, -0.42);
  return s;
};
/** seta de curtida (para cima), ~1 de altura */
export const formaSeta = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0.5);
  s.lineTo(0.42, 0.05);
  s.lineTo(0.16, 0.05);
  s.lineTo(0.16, -0.5);
  s.lineTo(-0.16, -0.5);
  s.lineTo(-0.16, 0.05);
  s.lineTo(-0.42, 0.05);
  s.closePath();
  return s;
};
export const extrude = (s: THREE.Shape, d: number, b = 0.04) => {
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.8, bevelSegments: 3, curveSegments: 16 });
  g.translate(0, 0, -d / 2);
  g.computeVertexNormals();
  return g;
};
/** engrenagem (forma 2D), raio externo 1 */
export const formaEngrenagem = (dentes = 10, rIn = 0.78, furo = 0.3) => {
  const s = new THREE.Shape();
  const n = dentes * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = i % 4;
    const r = k === 1 || k === 2 ? 1 : rIn;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  const h = new THREE.Path();
  h.absarc(0, 0, furo, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
};

export const matPadrao = (cor: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, metalness: 0, ...o });
export const matBrilho = (cor: string, k = 1, o: Partial<THREE.MeshBasicMaterialParameters> = {}) => {
  const c = new THREE.Color(cor).multiplyScalar(k);
  return new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
};

/** textura de brilho radial (sprite macio) */
let _glow: THREE.Texture | null = null;
export const texGlow = () => {
  if (_glow) return _glow;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.25, "rgba(255,255,255,0.55)");
  gr.addColorStop(0.6, "rgba(255,255,255,0.12)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c);
  return _glow;
};

/** fonte única do vídeo (bold condensada), já carregada pelo loadFont antes de qualquer textura */
export const FONTE_KIT = "Barlow Condensed";
/** textura de texto (canvas 2D), linhas centralizadas; devolve a textura e a proporção w/h */
export const texTexto = (linhas: string[], o: { cor: string; tam?: number; larg?: number; alt?: number; contorno?: string; contornoPx?: number; alinhar?: CanvasTextAlign; fundo?: string }) => {
  const tam = o.tam ?? 120;
  const W = o.larg ?? 1024, H = o.alt ?? Math.round(linhas.length * tam * 1.05 + tam * 0.4);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  if (o.fundo) {
    g.fillStyle = o.fundo;
    g.fillRect(0, 0, W, H);
  }
  g.font = `800 ${tam}px "${FONTE_KIT}"`;
  g.textAlign = o.alinhar ?? "center";
  g.textBaseline = "middle";
  const x = g.textAlign === "left" ? 0 : W / 2;
  linhas.forEach((l, i) => {
    const y = H / 2 + (i - (linhas.length - 1) / 2) * tam * 1.02;
    if (o.contorno) {
      g.lineWidth = o.contornoPx ?? tam * 0.12;
      g.strokeStyle = o.contorno;
      g.lineJoin = "round";
      g.strokeText(l, x, y);
    }
    g.fillStyle = o.cor;
    g.fillText(l, x, y);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { tex: t, asp: W / H };
};
