// Kit "unha" (Short roer unha): cores reservadas desta peça, materiais e os MICRÓBIOS instanciados (esferas e bastonetes
// com cílios finos, pulso e giro em função fechada do quadro + semente fixa; "divisão" = a esfera estica e vira duas).
// A cena (luz, câmera, névoa, InstancedMesh genérico) vem do kit banho (../banho/base): tudo é função do quadro.
import React from "react";
import * as THREE from "three";
import { COR, G, Inst, alinha, hash, mat } from "../banho/base";
import type { Vec3 } from "../Planeta3D";

export const CU = {
  ...COR,
  germe: "#9BC53D", germeL: "#C9E58A", germeF: "#5E8A1C", // micróbios e bactérias (só eles e o texto de bactéria)
  unha: "#F5D9C9", unhaL: "#FCEDE4", unhaF: "#DDB7A4", // a unha
  pus: "#E8D27A", creme: "#F3E6CF", cremeF: "#D9C3A2", // pus; pele creme do dedo
  perola: "#F7F3EA", gengiva: "#EE9AA3", labio: "#F7AE9F", lingua: "#EC8F9C", boca: "#4A1F1E", // dentes pérola, gengiva, lábio coral pálido
  ocre: "#D9A441", menta: "#5FE0B6", ceu: "#9ED6F7", coral: "#FF7A66", mant: "#F7DC72",
  bege: "#E3CBA4", begeF: "#B8996E", marrom: "#2A1C12", fundo: "#1E140D", madeira: "#5B3B26", parede: "#3A281C",
} as const;

/** período (s) dos efeitos periódicos: divisores de 2670 quadros a 60 fps (89 q = 1,4833 s; 178 q; 267 q; 445 q) */
export const PER = { p89: 89 / 60, p178: 178 / 60, p267: 267 / 60, p445: 445 / 60, p30: 30 / 60 } as const;
export const onda = (t: number, per: number, fase = 0) => Math.sin((2 * Math.PI * t) / per + fase);

// ---------- materiais ----------
export const matGerme = (brilho = 0.28) => mat(`germe${brilho.toFixed(2)}`, () => new THREE.MeshPhysicalMaterial({ color: CU.germe, roughness: 0.42, metalness: 0, sheen: 1, sheenColor: new THREE.Color("#F2FFC4"), sheenRoughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.3, emissive: new THREE.Color(CU.germeF), emissiveIntensity: brilho }));
export const matCilio = () => mat("cilioGerme", () => new THREE.MeshStandardMaterial({ color: CU.germeL, roughness: 0.6, emissive: new THREE.Color(CU.germeF), emissiveIntensity: 0.2 }));
/** vidro transmissivo de verdade (potes, lupa, frasco): o que está dentro aparece refratado */
export const matVidroT = (k = "a", cor = "#FFFFFF") => mat(`vidroT${k}${cor}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transmission: 0.96, ior: 1.5, roughness: 0.04, thickness: 0.004, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 1, metalness: 0 }));
/** vidro "de casca" (transparente, sem transmissão): boca/cabeça/mandíbula de vidro, deixa ver o que tem dentro */
export const matCasca = (cor: string, op = 0.28, k = "") => mat(`casca${cor}${op}${k}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, metalness: 0, depthWrite: false, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color("#FFFFFF") }));
/** dente: esmalte pérola com translucidez suave (transmissão 0,15, rugosidade 0,25) */
export const matDente = (k = "a", cor: string = CU.perola) => mat(`dente${k}${cor}`, () => new THREE.MeshPhysicalMaterial({ color: cor, transmission: 0.15, thickness: 0.004, ior: 1.6, roughness: 0.25, clearcoat: 0.7, clearcoatRoughness: 0.15, sheen: 0.4, sheenColor: new THREE.Color("#FFFFFF") }));

// ---------- micróbios ----------
export type Micro = {
  /** posição (m), raio do corpo (m), 0 = esfera, 1 = bastonete */ p: Vec3; r: number; tipo: 0 | 1;
  /** eixo do bastonete / da divisão */ dir?: Vec3;
  /** divisão 0→1: a esfera estica e vira duas (separação = 1,05 raio) */ div?: number;
  /** escala de entrada/saída 0–1 (nunca pula: quem chama anima) */ s?: number;
  /** fase do pulso e dos cílios */ fase?: number;
};
const _d = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
const eixo = (m: Micro): THREE.Vector3 => { const d = m.dir ?? [1, 0.2, 0.1]; return _d.set(d[0], d[1], d[2]).normalize(); };
/** n micróbios definidos por `m(i)`; `t` (s) faz o pulso (período 89 q) e o batimento dos cílios (período 30 q) */
export const Microbios: React.FC<{ n: number; m: (i: number) => Micro | null; t: number; cilios?: number; brilho?: number; sombra?: boolean; ordem?: number; /** períodos (s) do pulso e dos cílios (padrão 89 e 30 quadros) */ perPulso?: number; perCilio?: number }> = ({ n, m, t, cilios = 10, brilho = 0.28, sombra = false, ordem = 0, perPulso = PER.p89, perCilio = PER.p30 }) => {
  const L = Array.from({ length: n }, (_, i) => m(i));
  const pulso = (q: Micro) => 1 + 0.07 * onda(t, perPulso, q.fase ?? 0);
  const metade = (i: number, o: THREE.Object3D) => {
    const q = L[i >> 1]; if (!q || q.tipo !== 0 || (q.s ?? 1) <= 0.001) { o.scale.set(0, 0, 0); return; }
    const dv = Math.min(1, Math.max(0, q.div ?? 0)), sg = i & 1 ? 1 : -1, e = eixo(q), R = q.r * (q.s ?? 1) * pulso(q), sep = 1.05 * R * dv;
    o.position.set(q.p[0] + e.x * sep * sg, q.p[1] + e.y * sep * sg, q.p[2] + e.z * sep * sg);
    const enc = 1 - 0.18 * Math.sin(Math.PI * dv); o.scale.set(R * enc, R * enc, R * enc);
  };
  const bast = (i: number, o: THREE.Object3D) => {
    const q = L[i]; if (!q || q.tipo !== 1 || (q.s ?? 1) <= 0.001) { o.scale.set(0, 0, 0); return; }
    const e = eixo(q), R = q.r * (q.s ?? 1) * pulso(q); o.position.set(...q.p); alinha(o, e.x, e.y, e.z); o.scale.set(R, R * (1 + 0.05 * onda(t, perPulso, (q.fase ?? 0) + 1)), R);
  };
  const cil = (k: number, o: THREE.Object3D) => {
    const i = Math.floor(k / cilios), j = k % cilios, q = L[i]; if (!q || (q.s ?? 1) <= 0.001) { o.scale.set(0, 0, 0); return; }
    const R = q.r * (q.s ?? 1) * pulso(q), e = eixo(q), bat = 0.35 * onda(t, perCilio, (q.fase ?? 0) * 3 + j);
    // direção do cílio: espalhada na superfície (esfera) ou ao longo do corpo (bastonete)
    const u = (j + 0.5) / cilios, ang = j * 2.39996 + (q.fase ?? 0);
    let base: THREE.Vector3, dir: THREE.Vector3;
    if (q.tipo === 1) { const s = (u - 0.5) * 1.7 * R, pp = _a.set(Math.cos(ang), Math.sin(ang), 0); if (Math.abs(e.z) < 0.9) pp.cross(e).normalize(); else pp.set(Math.cos(ang), 0, Math.sin(ang)); base = new THREE.Vector3(q.p[0] + e.x * s + pp.x * 0.5 * R, q.p[1] + e.y * s + pp.y * 0.5 * R, q.p[2] + e.z * s + pp.z * 0.5 * R); dir = pp.clone().addScaledVector(e, bat); }
    else { const zz = 1 - 2 * u, rr = Math.sqrt(1 - zz * zz); dir = _b.set(rr * Math.cos(ang), zz, rr * Math.sin(ang)).clone(); const sep = 1.05 * R * Math.min(1, q.div ?? 0) * (j % 2 ? 1 : -1); base = new THREE.Vector3(q.p[0] + dir.x * R * 0.92 + e.x * sep, q.p[1] + dir.y * R * 0.92 + e.y * sep, q.p[2] + dir.z * R * 0.92 + e.z * sep); dir.add(new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(bat)); }
    o.position.copy(base); alinha(o, dir.x, dir.y, dir.z); const Lc = 0.75 * R; o.scale.set(0.045 * R, Lc, 0.045 * R);
  };
  return (<>
    <Inst g={G("microEsf", () => new THREE.SphereGeometry(1, 18, 12))} m={matGerme(brilho)} n={2 * n} f={metade} sombra={sombra} ordem={ordem} />
    <Inst g={G("microBast", () => new THREE.CapsuleGeometry(0.55, 1.7, 6, 14))} m={matGerme(brilho)} n={n} f={bast} sombra={sombra} ordem={ordem} />
    {cilios > 0 ? <Inst g={G("microCil", () => new THREE.CylinderGeometry(1, 0.6, 1, 5, 1).translate(0, 0.5, 0))} m={matCilio()} n={n * cilios} f={cil} ordem={ordem} /> : null}
  </>);
};
/** posição pseudoaleatória fixa (semente) dentro de uma caixa [c ± tam/2] */
export const naCaixa = (i: number, c: Vec3, tam: Vec3, s = 0): Vec3 => [c[0] + (hash(i, s + 1) - 0.5) * tam[0], c[1] + (hash(i, s + 2) - 0.5) * tam[1], c[2] + (hash(i, s + 3) - 0.5) * tam[2]];
/** micróbio "flutuando": deriva lenta e periódica (períodos que dividem 2670 quadros) */
export const deriva = (i: number, t: number, amp: number, s = 0): Vec3 => [amp * onda(t, PER.p267, hash(i, s + 4) * 6.28), amp * 0.8 * onda(t, PER.p178, hash(i, s + 5) * 6.28), amp * 0.6 * onda(t, PER.p445, hash(i, s + 6) * 6.28)];
export { hash };
