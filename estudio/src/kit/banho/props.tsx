// Kit "banho": objetos de apoio em 3D — parede do banheiro, calendário de papel (folhas que viram; quadradinhos SEM
// números), relógio de parede (só tracinhos), pote de hidratante (vidro bege, tampa ocre, creme manteiga) e espelho
// com vapor (embaça das bordas para o meio; um círculo limpo abre do centro).
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Vec3 } from "../Planeta3D";
import { COR, G, c01, mat, mixCor, pinta, std } from "./base";
import { comCorte } from "./pele";
import { BOX } from "./box";

export const CALEND: Vec3 = [1.22, 1.72, -0.595], RELOGIO: Vec3 = [1.22, 2.18, -0.595], ESPELHO: Vec3 = [-1.35, 1.55, -0.595], POTE: Vec3 = [0.95, 0.92, -0.42];
const texReboco = () => pinta("reboco", 512, 512, (g, r) => { g.fillStyle = "#4A3527"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1600; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,230,190,0.05)" : "rgba(0,0,0,0.07)"; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, 6.283); g.fill(); } }, { rep: true });
/** a parede do banheiro por trás do box (reboco quente) e a bancada da pia */
export const Banheiro: React.FC = () => (
  <group>
    <mesh position={[0, 1.4, BOX.z0 - 0.025]} receiveShadow geometry={G("parBanh", () => new THREE.PlaneGeometry(7, 2.8))} material={mat("parBanhM", () => { const t = texReboco().clone(); t.repeat.set(7, 2.8); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); })} />
    <mesh position={[0.95, 0.85, -0.42]} castShadow receiveShadow geometry={G("bancada", () => new RoundedBoxGeometry(0.5, 0.06, 0.36, 2, 0.015))} material={std("#6E5038", 0.5)} />
    <mesh position={[-1.35, 0.82, -0.4]} castShadow receiveShadow geometry={G("pia", () => new RoundedBoxGeometry(0.62, 0.12, 0.4, 3, 0.04))} material={std("#E9DCC4", 0.3)} />
  </group>
);

// ---------- calendário ----------
type MarcaDia = "nada" | "gota" | "quente";
const texFolha = (tipo: MarcaDia) => pinta(`folha${tipo}`, 512, 640, (g) => {
  g.fillStyle = "#F4EAD6"; g.fillRect(0, 0, 512, 640);
  g.fillStyle = "#8A5A2B"; g.fillRect(0, 0, 512, 92);
  for (let i = 0; i < 6; i++) { g.fillStyle = "#2A1C12"; g.beginPath(); g.arc(70 + i * 74, 22, 9, 0, 6.283); g.fill(); }
  const x0 = 30, y0 = 120, cw = 64, ch = 96;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
    const x = x0 + c * (cw + 0), y = y0 + r * (ch + 2);
    g.strokeStyle = "rgba(42,28,18,0.35)"; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, cw - 6, ch - 6);
    if (tipo === "quente") { const cx = x + cw / 2, cy = y + ch / 2 + 6; g.fillStyle = COR.coral; g.beginPath(); g.moveTo(cx, cy - 24); g.quadraticCurveTo(cx + 18, cy, cx + 14, cy + 10); g.arc(cx, cy + 8, 14, 0.1, Math.PI - 0.1); g.quadraticCurveTo(cx - 18, cy, cx, cy - 24); g.fill(); }
  }
});
/** folhas: `vira` = quantas já viraram (0–7, contínuo); `marca` = o tipo da folha de baixo */
/** folha arrancada (`voa`): u 0→1 em `VOA_D` unidades de `vira`; vira 0→110° na argola, solta e cai em arco girando até sair do quadro */
export const VOA_D = 4;
export const folhaVoa = (i: number, u: number) => {
  const fl = Math.min(1, u / 0.42), a = fl * fl * (3 - 2 * fl) * 1.9, s = Math.max(0, u - 0.3), lado = i % 2 ? -1 : 1, lx = lado > 0 ? 1 : 0.75;
  return { pos: [lado * lx * 1.15 * s * (1 + 0.6 * s), 0.45 * s - 2.4 * s * s, 0.45 * s] as Vec3, rot: [-a - 2.2 * s, lado * 1.6 * s, lado * 2.4 * s * s] as Vec3 };
};
export const Calendario: React.FC<{ p?: Vec3; vira?: number; marca?: MarcaDia; escala?: number; voa?: boolean }> = ({ p = CALEND, vira = 0, marca = "nada", escala = 1, voa = false }) => (
  <group position={p} scale={escala}>
    <mesh position={[0, 0.0, 0.004]} castShadow geometry={G("calBase", () => new RoundedBoxGeometry(0.38, 0.5, 0.008, 2, 0.004))} material={std("#7A5434", 0.7)} />
    <mesh position={[0, -0.01, 0.0095]} geometry={G("calFolha", () => new THREE.PlaneGeometry(0.34, 0.425))} material={mat(`calM${marca}`, () => new THREE.MeshStandardMaterial({ map: texFolha(marca), roughness: 0.85 }))} />
    {voa ? Array.from({ length: 7 }, (_, i) => { const u = c01((vira - i) / VOA_D); if (u >= 1) return null; const m = folhaVoa(i, u);
      return <group key={i} position={[m.pos[0], 0.2025 + m.pos[1], 0.0105 + (7 - i) * 0.0006 + m.pos[2]]} rotation={m.rot}><mesh position={[0, -0.2125, 0]} geometry={G("calFolhaV", () => new THREE.PlaneGeometry(0.34, 0.425, 1, 6))} material={mat("calMv", () => new THREE.MeshStandardMaterial({ map: texFolha("quente"), roughness: 0.85, side: THREE.DoubleSide }))} castShadow /></group>; }) : null}
    {voa ? null : Array.from({ length: 7 }, (_, i) => { const k = c01(vira - i), a = k * k * (3 - 2 * k) * Math.PI * 0.94; if (k >= 1) return null;
      return <group key={i} position={[0, 0.2025, 0.0105 + (7 - i) * 0.0006]} rotation={[-a, 0, 0]}><mesh position={[0, -0.2125, 0]} geometry={G("calFolhaV", () => new THREE.PlaneGeometry(0.34, 0.425, 1, 6))} material={mat("calMv", () => new THREE.MeshStandardMaterial({ map: texFolha("quente"), roughness: 0.85, side: THREE.DoubleSide }))} castShadow /></group>; })}
    <mesh position={[0, 0.255, 0.012]} geometry={G("calArg", () => new THREE.CylinderGeometry(0.006, 0.006, 0.36, 10))} rotation={[0, 0, Math.PI / 2]} material={std("#2A1C12", 0.4, 0.4)} />
  </group>
);
/** posição (no mundo) do quadradinho [linha, coluna] da folha */
export const diaCal = (l: number, c: number, p: Vec3 = CALEND, escala = 1): Vec3 => [p[0] + escala * (-0.17 + ((30 + c * 64 + 32) / 512) * 0.34), p[1] + escala * (-0.01 + 0.2125 - ((120 + l * 98 + 48) / 640) * 0.425), p[2] + 0.012];

// ---------- relógio ----------
const texRelogio = () => pinta("relogioT", 512, 512, (g) => { g.fillStyle = "#F4EAD6"; g.beginPath(); g.arc(256, 256, 250, 0, 6.283); g.fill(); g.strokeStyle = "#2A1C12"; g.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.lineWidth = i % 3 ? 8 : 16; g.beginPath(); g.moveTo(256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200); g.lineTo(256 + Math.cos(a) * 232, 256 + Math.sin(a) * 232); g.stroke(); } });
export const Relogio: React.FC<{ p?: Vec3; giro: number; escala?: number }> = ({ p = RELOGIO, giro, escala = 1 }) => (
  <group position={p} scale={escala}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow geometry={G("relAro", () => new THREE.CylinderGeometry(0.15, 0.15, 0.03, 56))} material={std(COR.ocreM, 0.35, 0.5)} />
    <mesh position={[0, 0, 0.0155]} geometry={G("relFace", () => new THREE.CircleGeometry(0.135, 56))} material={mat("relFaceM", () => new THREE.MeshStandardMaterial({ map: texRelogio(), roughness: 0.7 }))} />
    <mesh position={[0, 0, 0.019]} rotation={[0, 0, -giro / 12]}><boxGeometry args={[0.012, 0.075, 0.003]} /><meshStandardMaterial color="#2A1C12" /></mesh>
    <mesh position={[0, 0, 0.021]} rotation={[0, 0, -giro]}><boxGeometry args={[0.008, 0.11, 0.003]} /><meshStandardMaterial color="#2A1C12" /></mesh>
  </group>
);

// ---------- pote de hidratante ----------
export const Pote: React.FC<{ p?: Vec3; tampa?: number; escala?: number; mergulho?: number }> = ({ p = POTE, tampa = 0, escala = 1, mergulho = 0 }) => (
  <group position={p} scale={escala}>
    <mesh position={[0, 0.045, 0]} castShadow geometry={G("poteV", () => new THREE.CylinderGeometry(0.06, 0.056, 0.09, 48, 1, true))} material={mat("poteVM", () => new THREE.MeshPhysicalMaterial({ color: "#E8D2AE", transmission: 0.55, roughness: 0.18, thickness: 0.01, ior: 1.5, clearcoat: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.95 }))} />
    <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={G("poteF", () => new THREE.CircleGeometry(0.056, 40))} material={std("#D9C3A0", 0.4)} />
    <mesh position={[0, 0.04, 0]} geometry={G("poteCreme", () => new THREE.CylinderGeometry(0.054, 0.052, 0.07, 40))} material={mat("poteCremeM", () => new THREE.MeshPhysicalMaterial({ color: COR.mant, roughness: 0.3, sheen: 1, sheenColor: new THREE.Color("#FFF6D8"), clearcoat: 0.5 }))} />
    <mesh position={[0, 0.0755, 0]} geometry={G("poteCremeT", () => new THREE.SphereGeometry(0.054, 32, 10, 0, Math.PI * 2, 0, 0.5))} scale={[1, 0.25 - 0.18 * c01(mergulho), 1]} material={mat("poteCremeM", () => new THREE.MeshPhysicalMaterial({ color: COR.mant }))} />
    <group position={[0.062, 0.093, 0]} rotation={[0, 0, tampa * 1.9]}>
      <mesh position={[-0.062, 0.016, 0]} castShadow geometry={G("poteTampa", () => new RoundedBoxGeometry(0.13, 0.032, 0.13, 3, 0.012))} material={std(COR.oleo, 0.3, 0.3)} />
    </group>
  </group>
);

// ---------- espelho com vapor ----------
const texFog = () => pinta("fogT", 512, 640, (g, r) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 640); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(214,222,236,${0.15 + r() * 0.2})`; g.beginPath(); g.arc(r() * 512, r() * 640, 4 + r() * 18, 0, 6.283); g.fill(); } });
/** ordem do embaçado: das bordas (0) para o meio (1); o círculo limpo usa a distância ao centro */
const texOrdemFog = () => pinta("fogOrdem", 256, 320, (g, r) => { const im = g.createImageData(256, 320); for (let y = 0; y < 320; y++) for (let x = 0; x < 256; x++) { const dx = Math.min(x, 255 - x) / 128, dy = Math.min(y, 319 - y) / 160, o = Math.min(dx, dy) * 0.9 + 0.08 * Math.sin(x * 0.11 + y * 0.07) * Math.sin(y * 0.05), k = (y * 256 + x) * 4; im.data[k] = Math.round(c01(o) * 255); im.data[k + 3] = 255; } g.putImageData(im, 0, 0); void r; }, { cor: false });
const texOrdemCirculo = () => pinta("fogCirc", 256, 320, (g) => { const im = g.createImageData(256, 320); for (let y = 0; y < 320; y++) for (let x = 0; x < 256; x++) { const dx = (x - 128) / 128, dy = ((y - 150) / 160) * 1.25, o = Math.hypot(dx, dy) * 0.95, k = (y * 256 + x) * 4; im.data[k] = Math.round(c01(o) * 255); im.data[k + 3] = 255; } g.putImageData(im, 0, 0); }, { cor: false });
export const ESPELHO_TAM: [number, number] = [0.62, 0.78];
/** vidro com reflexo suave (gradiente frio + faixa diagonal clara), sem depender da luz quente da cena */
const texVidroSuave = () => pinta("vidroSuave", 256, 320, (g) => { const lg = g.createLinearGradient(0, 0, 0, 320); lg.addColorStop(0, "#C9D2D9"); lg.addColorStop(1, "#AEB9C2"); g.fillStyle = lg; g.fillRect(0, 0, 256, 320);
  g.save(); g.translate(128, 160); g.rotate(-0.55); const fx = g.createLinearGradient(-90, 0, 90, 0); fx.addColorStop(0, "rgba(255,255,255,0)"); fx.addColorStop(0.5, "rgba(255,255,255,0.55)"); fx.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = fx; g.fillRect(-90, -260, 180, 520); g.restore(); });
/** vapor uniforme (cinza-claro quase branco) com nuvens grandes e macias: some/aparece só pela opacidade, sem recorte */
const texVaporSuave = () => pinta("vaporSuave", 256, 320, (g, r) => { g.fillStyle = "#EDF1F3"; g.fillRect(0, 0, 256, 320);
  for (let i = 0; i < 14; i++) { const x = r() * 256, y = r() * 320, q = 50 + r() * 70, rg = g.createRadialGradient(x, y, 0, x, y, q); rg.addColorStop(0, `rgba(${r() > 0.5 ? "255,255,255" : "214,222,228"},0.5)`); rg.addColorStop(1, "rgba(230,236,240,0)"); g.fillStyle = rg; g.fillRect(x - q, y - q, 2 * q, 2 * q); } });
/** espelho: `embaca` 0–1 (das bordas para o meio), `limpa` 0–1 (círculo limpo abrindo do centro) */
export const Espelho: React.FC<{ p?: Vec3; embaca: number; limpa?: number; reflexo?: string; suave?: boolean }> = ({ p = ESPELHO, embaca, limpa = 0, reflexo = "#A7B4BE", suave = false }) => {
  const [w, h] = ESPELHO_TAM;
  if (suave) { const mV = mat("vaporSuaveM", () => new THREE.MeshBasicMaterial({ map: texVaporSuave(), transparent: true, depthWrite: false, opacity: 0 })); mV.opacity = 0.86 * c01(embaca);
    return (<group position={p}>
      <mesh position={[0, 0, 0.006]} castShadow geometry={G("espMold", () => new RoundedBoxGeometry(w + 0.07, h + 0.07, 0.024, 3, 0.012))} material={std(COR.ocreM, 0.35, 0.5)} />
      <mesh position={[0, 0, 0.019]} geometry={G("espVidro", () => new THREE.PlaneGeometry(w, h))} material={mat("vidroSuaveM", () => new THREE.MeshBasicMaterial({ map: texVidroSuave() }))} />
      {embaca > 0.002 ? <mesh position={[0, 0, 0.0205]} geometry={G("espFog", () => new THREE.PlaneGeometry(w, h))} material={mV} renderOrder={2} /> : null}
    </group>); }
  const mF = mat("fogM", () => comCorte(new THREE.MeshBasicMaterial({ map: texFog(), transparent: true, depthWrite: false }), texOrdemFog(), 1));
  const mC = mat("fogC", () => comCorte(new THREE.MeshBasicMaterial({ map: texFog(), transparent: true, depthWrite: false }), texOrdemCirculo(), -1));
  mF.userData.k.value = embaca * 1.05; mC.userData.k.value = limpa * 0.62;
  return (
    <group position={p}>
      <mesh position={[0, 0, 0.006]} castShadow geometry={G("espMold", () => new RoundedBoxGeometry(w + 0.07, h + 0.07, 0.024, 3, 0.012))} material={std(COR.ocreM, 0.35, 0.5)} />
      <mesh position={[0, 0, 0.019]} geometry={G("espVidro", () => new THREE.PlaneGeometry(w, h))} material={mat(`espVidroM${reflexo}`, () => new THREE.MeshPhysicalMaterial({ color: reflexo, roughness: 0.08, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.02 }))} />
      {embaca < 0.999 ? <mesh position={[0, 0, 0.0205]} geometry={G("espFog", () => new THREE.PlaneGeometry(w, h))} material={mF} renderOrder={2} /> : null}
      {embaca >= 0.999 ? <mesh position={[0, 0, 0.0205]} geometry={G("espFog", () => new THREE.PlaneGeometry(w, h))} material={mC} renderOrder={2} /> : null}
    </group>
  );
};
export { mixCor };
