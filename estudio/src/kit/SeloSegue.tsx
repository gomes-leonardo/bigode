// Marca de canto "Segue" (logo circular + palavra). Não é tela própria: entra com spring curto e termina
// EXATAMENTE no t0 da última fala. Fica abaixo da faixa da legenda e fora da faixa dos botões da direita.
// DISCRETO por regra: marca de canto em caixa escura com logo + palavra branca. Sem botão vermelho, sem cursor/dedo,
// sem animação de "clique" (nada de pulsar/apertar), sem som próprio (não importa Audio). Não é pedido de inscrição
// no meio da história: só existe na janela antes da última fala.
import React from "react";
import { measureText } from "@remotion/layout-utils";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT_EXPO, FONTE_KIT, PALETA, PESO_TITULO, SPRING_CURTO, useFontesProntas } from "./lib/estilo";
import { FAIXA_LEGENDA, SEGURO, checarCaixa, sobrepoe } from "./lib/seguro";
import { segundosParaFrame } from "./lib/voz";

export const LOGO_CIRCULO = "marca/logo-circulo-transparente.png";

export type SeloSegueProps = {
  /** t0 (s) da última fala, do voice.json: criarVoz(voz).ultimaLinha().t0 */
  t0Ultimalinha: number;
  /** quanto tempo (s) o selo fica antes desse t0 */
  duracao?: number;
  texto?: string;
  /** canto inferior (abaixo da legenda) ou superior */
  canto?: "inf-esq" | "inf-dir" | "sup-esq";
  /** cor do contorno do logo/texto (padrão branco) */
  cor?: string;
};

export const SeloSegue: React.FC<SeloSegueProps> = ({ t0Ultimalinha, duracao = 1.5, texto = "Segue", canto = "inf-esq", cor = PALETA.branco }) => {
  const pronto = useFontesProntas();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fFim = segundosParaFrame(t0Ultimalinha, fps); // primeiro frame SEM selo
  const fIni = fFim - segundosParaFrame(duracao, fps);
  if (!pronto || frame < fIni || frame >= fFim) return null;
  const rel = frame - fIni;
  const nf = fFim - fIni;
  const entra = spring({ frame: rel, fps, config: SPRING_CURTO, durationInFrames: 9 });
  const sai = interpolate(frame, [fFim - 4, fFim - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT_EXPO });

  const logo = 104, tam = 58, gap = 18, padX = 18, padY = 12;
  const tw = measureText({ text: texto, fontFamily: FONTE_KIT, fontWeight: PESO_TITULO, fontSize: tam, validateFontIsLoaded: true }).width;
  const w = padX + logo + gap + tw + padX * 1.6;
  const h = logo + padY * 2;
  const x = canto === "inf-dir" ? SEGURO.x1 - w : SEGURO.x0;
  const y = canto === "sup-esq" ? SEGURO.y0 + 10 : SEGURO.y1 - h - 6;
  const caixa = checarCaixa("SeloSegue", { x, y, w, h });
  if (sobrepoe(caixa, { x: 0, y: FAIXA_LEGENDA.y0, w: 1080, h: FAIXA_LEGENDA.y1 - FAIXA_LEGENDA.y0 })) {
    throw new Error("[kit/SeloSegue] o selo cobre a faixa da legenda");
  }
  if (nf < 6) throw new Error("[kit/SeloSegue] duração curta demais");
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        display: "flex",
        alignItems: "center",
        gap,
        padding: `${padY}px ${padX}px`,
        boxSizing: "border-box",
        borderRadius: h / 2,
        background: PALETA.caixa,
        transformOrigin: "left center",
        scale: String(interpolate(entra, [0, 1], [0.6, 1]) * (1 - 0.25 * sai)),
        opacity: Math.min(entra * 1.4, 1) * (1 - sai),
      }}
    >
      <Img src={staticFile(LOGO_CIRCULO)} style={{ width: logo, height: logo, flexShrink: 0 }} />
      <span style={{ fontFamily: FONTE_KIT, fontWeight: PESO_TITULO, fontSize: tam, color: cor, lineHeight: 1, whiteSpace: "nowrap" }}>{texto}</span>
    </div>
  );
};
