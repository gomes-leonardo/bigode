// O Palito (recorte 2D vetorial do kit) colocado no espaço 3D: billboard que olha para a câmera, posição e escala
// pela projeção da MESMA câmera da cena (função pura do quadro), mãos indo até pontos do mundo (celular, cartões) ou
// da tela (o link). Recebe a luz da tela (brilho colorido) e tem sombra de contato no 3D (Cena3D).
import React from "react";
import { PalitoG, PROP, type PalitoProps } from "../../kit/Palito";
import { D_MUNDO, camera, focalPx, montaCamera, palito, projeta, telaTV, type V3 } from "./linha";
import * as THREE from "three";
import { FUNDOS } from "../../../kit/propaganda-fabrica/palco";

const camL = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.02, 400);

/** centro da cabeça (em D, a partir do quadril) para a pose/respiração do PalitoG */
const centroCabeca = (tr: number, cab: number, t: number): [number, number] => {
  const R = Math.PI / 180;
  const TR = PROP.tronco * (1 + 0.02 * Math.sin((2 * Math.PI * t) / 1.6));
  return [TR * Math.sin(tr * R) + 0.5 * Math.sin((tr + cab) * R), -TR * Math.cos(tr * R) - 0.5 * Math.cos((tr + cab) * R)];
};

/** geometria do Palito no quadro f (px), também usada pela validação dos textos */
export const geoPalito = (f: number) => {
  const pe = palito(f);
  const c = camera(f);
  if (!pe.visivel || pe.conj !== c.conj) return null;
  const cam = montaCamera(c, camL);
  const h = projeta(cam, pe.hip, pe.conj);
  if (h.z <= 0.05) return null;
  const D = (D_MUNDO * focalPx(c.fov)) / h.z;
  const cb = centroCabeca(pe.pose.tr, pe.pose.cab, pe.t);
  const rel = (p: V3 | undefined) => {
    if (!p) return undefined;
    const r = projeta(cam, p, pe.conj);
    return [(r.x - h.x) / D - cb[0], (r.y - h.y) / D - cb[1]] as [number, number];
  };
  const relTela = (p: [number, number] | undefined) => (p ? ([(p[0] - h.x) / D - cb[0], (p[1] - h.y) / D - cb[1]] as [number, number]) : undefined);
  const cabeca = { x: h.x + cb[0] * D, y: h.y + cb[1] * D, r: D / 2 };
  let alvoE = rel(pe.maoE);
  if (alvoE && pe.cocaE && pe.cocaE > 0) {
    const k = pe.cocaE, w = 0.03 * Math.sin(f * 0.9);
    alvoE = [alvoE[0] + (-0.5 + w - alvoE[0]) * k, alvoE[1] + (-0.28 + w - alvoE[1]) * k];
  }
  return { pe, x: h.x, y: h.y, D, alvoE, alvoD: pe.apontaTela ? relTela(pe.apontaTela) : rel(pe.maoD), cabeca };
};

export const PalitoCamada: React.FC<{ f: number }> = ({ f }) => {
  const g = geoPalito(f);
  if (!g) return null;
  const { pe } = g;
  // luz da tela: brilho na cor do Short da TV (sala) ou ciano (fábrica)
  let cor = "rgba(63,216,255,0.42)";
  if (pe.conj === "S") {
    const tv = telaTV(f);
    const k = ((tv.s > 0.5 ? tv.b : tv.a) % FUNDOS.length + FUNDOS.length) % FUNDOS.length;
    const c = new THREE.Color(FUNDOS[k][0]).lerp(new THREE.Color(FUNDOS[k][1]), 0.5).lerp(new THREE.Color("#9FB0FF"), 0.4);
    cor = `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},0.5)`;
  }
  const props: PalitoProps = {
    x: g.x, y: g.y, D: g.D, expr: pe.expr, pose: pe.pose, t: pe.t, semente: 3,
    alvoE: g.alvoE, alvoD: g.alvoD, cotE: 1, cotD: 1,
    forma: { E: pe.formaE, D: pe.apontaTela || pe.formaD === "dedo" ? (g.alvoD ? "dedo" : undefined) : pe.formaD },
  };
  const blur = Math.max(6, g.D * 0.09);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: `drop-shadow(0 0 ${blur}px ${cor}) drop-shadow(0 ${g.D * 0.03}px ${g.D * 0.05}px rgba(5,8,20,0.55))` }}>
      <PalitoG {...props} />
    </svg>
  );
};
