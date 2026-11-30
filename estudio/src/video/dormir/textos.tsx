// Todo texto do vídeo passa por aqui (regra 7 e 11 das Regras de produção v2): a caixa de cada texto é medida com
// measureText do @remotion/layout-utils (fonte do canal já carregada) e a validação lança erro se alguma caixa sair da
// área segura (x 60-940, y 250-1500), se uma legenda ficar abaixo de 50 px ou se dois textos visíveis ao mesmo tempo se
// sobrepuserem. O desenho usa exatamente a mesma conta (o que foi validado é o que aparece).
import React from "react";
import { measureText } from "@remotion/layout-utils";
import { COR, FONTE_TITULO, SEGURO } from "./tema";

export type LinhaTexto = { t: string; tam: number; cor?: string };
export type Layout = { x0: number; x1: number; y0: number; y1: number; linhas: { t: string; tam: number; cor?: string; y: number; w: number }[] };
const PAD_X = 30, PAD_Y = 16, ENTRE = 1.1;

export const mede = (t: string, tam: number) =>
  measureText({ text: t, fontFamily: FONTE_TITULO, fontSize: tam, fontWeight: "900", letterSpacing: "0px", validateFontIsLoaded: true }).width;

/** caixa de texto centrada em cx, com o topo em `topo` (ou a direita em `dir`, se passada) */
export const layout = (linhas: LinhaTexto[], cx: number, topo: number, dir?: number): Layout => {
  const ws = linhas.map((l) => mede(l.t, l.tam) + l.tam * 0.14); // + contorno do texto
  const w = Math.max(...ws) + 2 * PAD_X;
  const h = linhas.reduce((s, l) => s + l.tam * ENTRE, 0) + 2 * PAD_Y;
  const x0 = dir !== undefined ? dir - w : cx - w / 2;
  let y = topo + PAD_Y;
  const ls = linhas.map((l, i) => {
    y += l.tam * ENTRE;
    return { ...l, y: y - l.tam * 0.27, w: ws[i] };
  });
  return { x0, x1: x0 + w, y0: topo, y1: topo + h, linhas: ls };
};

/** desenha uma caixa já medida; `k` 0..1 é a entrada (spring) */
export const CaixaTexto: React.FC<{ lay: Layout; k?: number; fundo?: boolean; destaque?: (i: number) => React.ReactNode }> = ({ lay, k = 1, fundo = true }) => {
  if (k <= 0) return null;
  const cx = (lay.x0 + lay.x1) / 2, cy = (lay.y0 + lay.y1) / 2, e = 0.86 + 0.14 * k;
  return (
    <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${e.toFixed(3)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`} opacity={Math.min(1, k * 1.6).toFixed(2)}>
      {fundo && <rect x={lay.x0} y={lay.y0} width={lay.x1 - lay.x0} height={lay.y1 - lay.y0} rx={22} fill={COR.preto} opacity={0.84} />}
      {lay.linhas.map((l, i) => (
        <text key={i} x={cx} y={l.y.toFixed(1)} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={900} fontSize={l.tam} fill={l.cor ?? COR.branco}
          stroke={COR.preto} strokeWidth={l.tam * 0.12} strokeLinejoin="round" paintOrder="stroke">{l.t}</text>
      ))}
    </g>
  );
};

export type ItemTexto = { id: string; de: number; ate: number; lay: Layout; legenda?: boolean; minTam: number };
/** valida a lista inteira de textos; devolve a lista de problemas (vazia = tudo certo) */
export const valida = (itens: ItemTexto[]) => {
  const erros: string[] = [];
  for (const it of itens) {
    const { x0, x1, y0, y1 } = it.lay;
    if (x0 < SEGURO.x0 || x1 > SEGURO.x1 || y0 < SEGURO.y0 || y1 > SEGURO.y1)
      erros.push(`${it.id}: fora da área segura (x ${x0.toFixed(0)}-${x1.toFixed(0)}, y ${y0.toFixed(0)}-${y1.toFixed(0)})`);
    if (it.legenda && it.minTam < 50) erros.push(`${it.id}: legenda com ${it.minTam} px (mínimo 50)`);
  }
  for (let i = 0; i < itens.length; i++) {
    for (let j = i + 1; j < itens.length; j++) {
      const a = itens[i], b = itens[j];
      if (a.ate <= b.de || b.ate <= a.de) continue;
      const sobrepoe = a.lay.x0 < b.lay.x1 && b.lay.x0 < a.lay.x1 && a.lay.y0 < b.lay.y1 && b.lay.y0 < a.lay.y1;
      if (sobrepoe) erros.push(`${a.id} sobrepõe ${b.id} (quadros ${Math.max(a.de, b.de)}-${Math.min(a.ate, b.ate)})`);
    }
  }
  return erros;
};
