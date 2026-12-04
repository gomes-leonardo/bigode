// Short "cabelo" — "O que acontece se você ENROLAR o cabelo no dedo?" (1080x1920, 30 fps, 1760 quadros = 58,667 s).
// Constante: a fresta onde o dedo toca o fio no centro exato da tela. Cor reservada: ROSA-QUENTE só nas escamas
// levantadas, no dano e no nó. Legendas em sépia. SEM CTA em nenhum quadro. O último quadro emenda no frame 0.
// ÁUDIO: stem de trilha + ambiência + SFX GRAVADOS (scripts/som_cabelo.py, só arquivos de estudio/sfx). A narração
// (Yuri) NÃO está no repositório: o canal fica reservado (public/cabelo/voz.mp3 + REMOTION_COM_VOZ=1 no box).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GanchoFrame0, LegendaPalavra, NANQUIM as N, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaCapa1, CenaCapa2, CenaCapa3, PLANO } from "./cenas2";
import { DURACAO, EVENTOS, FPS, GANCHO, PL, TEXTOS, VOZ, planoEm, voltaEm, voltaTela } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[cabelo] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[cabelo] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 8 } as const;
const CAPAS = ["ISSO ESTRAGA SEU CABELO?", "O FIO QUEBRA AQUI", "7.300 VOLTAS POR ANO"];
const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
/** legenda karaokê em sépia/marrom-escuro (createTikTokStyleCaptions, dentro de LegendaPalavra); nunca na cor reservada */
const Legenda: React.FC = () => <LegendaPalavra palavras={VOZ} maxPalavras={4} cor={N.tinta} corBase="#8A7658" corContorno={N.papelL} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={1290} ritmo="aviso" />;
const Papel: React.FC = () => <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply", opacity: 0.85 }} />;
/** contador de voltas (pílula sob o título): cada mudança dá um soco de escala; some nos trechos sem contagem */
export const Contador: React.FC<{ fixo?: string }> = ({ fixo }) => {
  const t = useCurrentFrame() / FPS, v = voltaEm(t), txt = fixo ?? voltaTela(t), d = t - v.desde, soco = fixo || v.i === 0 || t >= PL(21) ? 0 : Math.max(0, 1 - d / 0.4) ** 2;
  if (!txt) return null;
  const exemplo = !fixo && t >= PL(11) && t < PL(14);
  return (
    <div style={{ position: "absolute", left: 0, top: 566, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ height: 104, padding: "0 34px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 10, backgroundColor: N.tinta, border: `5px solid ${N.papelL}`, boxShadow: "0 6px 0 rgba(43,29,20,0.25)", transform: `scale(${1 + 0.5 * soco})`, transformOrigin: "50% 40%", fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: 76, color: "#FFF1C4", letterSpacing: "0.02em", fontVariantNumeric: "tabular-nums", lineHeight: 1, whiteSpace: "nowrap" }}>{txt}</div>
      {exemplo ? <div style={{ padding: "6px 16px", borderRadius: 8, backgroundColor: N.papelL, border: `3px solid ${N.tinta}`, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: 34, color: N.tinta, letterSpacing: "0.06em", lineHeight: 1 }}>EXEMPLO</div> : null}
    </div>
  );
};

/** regra 11: gaps da voz ≤ 0,3 s e TODO texto medido antes de qualquer quadro (lança erro no frame 0) */
const useValidacao = () => {
  const pronto = useFontesProntas();
  React.useMemo(() => {
    if (!pronto) return;
    validarVoz(VOZ, 0.3, Infinity);
    const erros: string[] = [];
    blocosDaVoz(VOZ, 4).forEach((b) => {
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 56, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 56 px`);
    });
    [...CAPAS.map((texto) => ({ texto, tam: 96 })), { texto: GANCHO.texto, tam: 96 }, ...TEXTOS.map((x) => ({ texto: x.texto, tam: 84 }))].forEach(({ texto, tam }) => {
      const q = quebrar(texto.split(" "), 880 - 68, { fontSize: tam, fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM });
      if (q.linhas.length > 2 || q.larguraMax > 880 - 68) erros.push(`texto de tela "${texto}" não cabe em 2 linhas a ${tam}px`);
      if (texto.split(" ").filter((w) => !["·", "+", "×", "="].includes(w)).length > 6) erros.push(`texto de tela "${texto}" tem mais de 6 palavras`);
    });
    ["VOLTA 7.300", "VOLTA 1", "1,0 CM"].forEach((h) => { if (larguraTexto(h, { fontSize: 76, fontWeight: 700, fontFamily: FONTE_NANQUIM }) > 700) erros.push(`contador ${h} não cabe`); });
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoCabelo: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      <Papel />
      <GanchoFrame0 texto={GANCHO.texto} y={265} ate={GANCHO.ate} tamanhoMax={118} tamanhoMin={96} {...CAIXA} />
      {TEXTOS.map((x) => <GanchoFrame0 key={x.texto} texto={x.texto} y={265} de={x.de} ate={x.ate} tamanhoMax={110} tamanhoMin={84} {...CAIXA} />)}
      <Contador />
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("cabelo/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("cabelo/voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

const Capa: React.FC<{ i: number; h: string; children: React.ReactNode }> = ({ i, h, children }) => (
  <AbsoluteFill style={{ backgroundColor: N.papel }}>
    {children}
    <Papel />
    <GanchoFrame0 texto={CAPAS[i]} y={265} tamanhoMax={118} tamanhoMin={96} {...CAIXA} />
    {h ? <Contador fixo={h} /> : null}
  </AbsoluteFill>
);
/** capa 1 (principal): macro do dedo com o fio dando a volta e as escamas levantadas em rosa-quente em primeiro plano */
export const CapaCabelo1: React.FC = () => <Capa i={0} h=""><CenaCapa1 /></Capa>;
/** capa 2: o nó minúsculo em super close, rosa-quente, o fio dobrando quase no ponto de partir */
export const CapaCabelo2: React.FC = () => <Capa i={1} h=""><CenaCapa2 /></Capa>;
/** capa 3: calendário de 365 folhas ao fundo, o dedo enrolando o fio em primeiro plano, número grande */
export const CapaCabelo3: React.FC = () => <Capa i={2} h=""><CenaCapa3 /></Capa>;
