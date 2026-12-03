// Short "grito" — "E se cada grito fosse 100 vezes mais ALTO?" (1080x1920, 30 fps, 1353 quadros).
// Constante: a onda do grito, no centro do quadro. Cor reservada: vermelho-coral = só a onda.
// Rua bege e concreto. SEM CTA: nenhum selo, banner ou "Segue". Tempos de public/grito/voice.json.
// ÁUDIO: stem de trilha + ambiência + SFX GRAVADOS (scripts/som_grito.py, só arquivos de estudio/sfx). A narração
// (Yasmin) tem o canal reservado: com public/grito/voz.mp3 no clone e REMOTION_COM_VOZ=1 ela entra no mix.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GanchoFrame0, LegendaPalavra, NANQUIM as N, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaCapa, P01, P02, P03, P04, P05, P06, P07, P08, P09, P10, P11, P12, P13, P14, P15, P16 } from "./cenas";
import { DURACAO, EVENTOS, FPS, GANCHO, TEXTOS, VOZ, planoEm, type IdPlano } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[grito] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[grito] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15, p16: P16 };
const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 8 } as const;
const CAPAS = ["GRITO 100 VEZES MAIS ALTO"];
const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
/** legenda karaokê em sépia (createTikTokStyleCaptions, dentro de LegendaPalavra) */
const Legenda: React.FC = () => <LegendaPalavra palavras={VOZ} maxPalavras={4} cor="#8A5A1C" corBase={N.tinta} corContorno={N.papelL} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={1300} ritmo="aviso" />;
const Papel: React.FC = () => <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply", opacity: 0.85 }} />;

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
    [{ texto: GANCHO.texto, tam: 96 }, ...CAPAS.map((texto) => ({ texto, tam: 96 })), ...TEXTOS.map((x) => ({ texto: x.texto, tam: 110 }))].forEach(({ texto, tam }) => {
      const q = quebrar(texto.split(" "), 880 - 68, { fontSize: tam, fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM });
      if (q.linhas.length > 2 || q.larguraMax > 880 - 68) erros.push(`texto de tela "${texto}" não cabe em 2 linhas a ${tam}px`);
      if (texto.split(" ").length > 6) erros.push(`texto de tela "${texto}" tem mais de 6 palavras`);
    });
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoGrito: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      <Papel />
      <GanchoFrame0 texto={GANCHO.texto} y={265} ate={GANCHO.ate} tamanhoMax={118} tamanhoMin={96} {...CAIXA} />
      {TEXTOS.map((x) => <GanchoFrame0 key={x.texto} texto={x.texto} y={265} de={x.de} ate={x.ate} tamanhoMax={110} tamanhoMin={110} {...CAIXA} />)}
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("grito/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("grito/voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

const Capa: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => (
  <AbsoluteFill style={{ backgroundColor: N.papel }}>
    {children}
    <Papel />
    <GanchoFrame0 texto={CAPAS[i]} y={265} tamanhoMax={118} tamanhoMin={96} {...CAIXA} />
  </AbsoluteFill>
);
/** capa: a boca em três quartos com a onda coral + GRITO 100 VEZES MAIS ALTO */
export const CapaGrito: React.FC = () => <Capa i={0}><CenaCapa /></Capa>;
