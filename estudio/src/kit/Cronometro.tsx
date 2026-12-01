// Cronômetro de canto: conta por frame, dígitos em caixas de largura fixa (não tremem), dentro da área segura.
import React from "react";
import { measureText } from "@remotion/layout-utils";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT_EXPO, FONTE_KIT, PALETA, PESO_TITULO, useFontesProntas } from "./lib/estilo";
import { SEGURO, checarCaixa } from "./lib/seguro";

export type CronometroProps = {
  /** valor mostrado no começo, "m:ss" */
  inicio: string;
  /** valor mostrado no fim, "m:ss" */
  fim?: string;
  /** segundo do vídeo em que começa a contar (voice.json) */
  de: number;
  /** segundo do vídeo em que chega em `fim` */
  a: number;
  canto?: "sup-dir" | "sup-esq";
  /** cor de acento (a cor reservada do vídeo) */
  cor?: string;
  /** segundo do vídeo em que trava (pisca) */
  congelar?: number;
  /** volta ao `inicio` entre estes segundos do vídeo, com easeOutExpo */
  rebobinar?: { de: number; a: number };
  tamanho?: number;
  /** contagem em trechos: [{t (s do vídeo), valor "m:ss"}] em ordem; substitui de/a (entre marcas é linear, como relógio) */
  marcas?: { t: number; valor: string }[];
  /** posição livre (centro x, topo y) no lugar de `canto` — ex.: cronômetro grande ao lado de um objeto */
  posicao?: { x: number; y: number };
  /** família/peso da fonte (padrão: fonte do kit, 900), fundo da caixa, espessura do contorno reto (0 = sem) e raio */
  fonte?: string;
  peso?: number;
  fundo?: string;
  contornoPx?: number;
  raio?: number;
};

const paraSeg = (s: string) => {
  const [m, ss] = s.split(":").map(Number);
  if (Number.isNaN(m) || Number.isNaN(ss)) throw new Error(`[kit/Cronometro] tempo inválido "${s}" (use m:ss)`);
  return m * 60 + ss;
};
const formatar = (seg: number) => {
  const s = Math.max(0, seg);
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

export const Cronometro: React.FC<CronometroProps> = ({ inicio, fim = "0:00", de, a, canto = "sup-dir", cor = "#FFC83D", congelar, rebobinar, tamanho = 84, marcas, posicao, fonte = FONTE_KIT, peso = PESO_TITULO, fundo = PALETA.caixa, contornoPx = 4, raio = 22 }) => {
  const pronto = useFontesProntas();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!pronto) return null;
  const t = frame / fps;
  const s0 = paraSeg(inicio), s1 = paraSeg(fim);
  const decrescente = s1 < s0;
  const contar = (tt: number) =>
    marcas && marcas.length >= 2
      ? interpolate(tt, marcas.map((m) => m.t), marcas.map((m) => paraSeg(m.valor)), { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(tt, [de, a], [s0, s1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tEf = congelar !== undefined ? Math.min(t, congelar) : t;
  let valor = contar(tEf);
  if (rebobinar && t >= rebobinar.de) {
    const desde = contar(congelar !== undefined ? Math.min(rebobinar.de, congelar) : rebobinar.de);
    valor = interpolate(t, [rebobinar.de, rebobinar.a], [desde, s0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT_EXPO });
  }
  // contagem regressiva arredonda para cima (mostra 8:20 no primeiro frame)
  const texto = formatar(decrescente ? Math.ceil(valor - 1e-6) : Math.floor(valor + 1e-6));
  const piscando = congelar !== undefined && t >= congelar && (!rebobinar || t < rebobinar.de) && Math.floor((t - congelar) * 4) % 2 === 1;

  const estilo = { fontFamily: fonte, fontWeight: peso, fontSize: tamanho } as const;
  const celula = Math.max(...("0123456789".split("").map((d) => measureText({ text: d, ...estilo, validateFontIsLoaded: true }).width)));
  const doisPontos = measureText({ text: ":", ...estilo }).width;
  const larguraTexto = Math.max(...[formatar(s0), formatar(s1)].map((x) => x.length)) * celula; // largura fixa pelo maior
  const padX = 26, padY = 10;
  const w = larguraTexto - celula + doisPontos + padX * 2;
  const h = tamanho * 1.1 + padY * 2;
  const y = posicao ? posicao.y : SEGURO.y0 + 10;
  const x = posicao ? posicao.x - w / 2 : canto === "sup-dir" ? SEGURO.x1 - w : SEGURO.x0;
  checarCaixa("Cronometro", { x, y, w, h });
  // alinha à direita: menos dígitos de minuto → células vazias à esquerda
  const cheio = Math.max(formatar(s0).length, formatar(s1).length);
  const chars = texto.padStart(cheio, " ").split("");
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: "border-box",
        padding: `${padY}px ${padX}px`,
        borderRadius: raio,
        background: fundo,
        outline: contornoPx ? `${contornoPx}px solid ${cor}` : undefined,
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        opacity: piscando ? 0.35 : 1,
        ...estilo,
        lineHeight: 1,
        color: cor,
      }}
    >
      {chars.map((c, i) => (
        <span key={i} style={{ display: "inline-block", width: c === ":" ? doisPontos : celula, textAlign: "center" }}>
          {c === " " ? "" : c}
        </span>
      ))}
    </div>
  );
};
