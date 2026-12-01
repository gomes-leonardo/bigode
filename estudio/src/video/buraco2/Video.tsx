// Short "buraco v2" — "E se você cavasse até o OUTRO LADO da Terra?" (1080x1920, 30 fps, 1209 quadros), estilo
// nanquim: Seu Quesito (recorte articulado) sobre fundo 3D toon com contorno sépia. Renderizado SEM narração (a voz do
// Adriano entra no mux do Leozin): o áudio é só o stem de música + SFX (scripts/som_buraco_v2.py), com ducking pelos
// intervalos de fala do voice.json. Todos os tempos saem do voice.json (tempo.ts).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GanchoFrame0, LegendaPalavra, NANQUIM as N, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CamadaCronometro, CenaCapa, P01, P02, P03, P04, P05, P06, P07, P08, P09, P10, P11, P12, P13, P14, P15, P16, P17, P18, P19, P20, P21, P22, P23, P24 } from "./cenas";
import { DURACAO, EVENTOS, GANCHO, TEXTOS, VOZ, planoEm, type IdPlano } from "./tempo";

export const FIM = DURACAO;
console.log("[buraco2] densidade de eventos\n" + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / 30, false)));

const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15, p16: P16, p17: P17, p18: P18, p19: P19, p20: P20, p21: P21, p22: P22, p23: P23, p24: P24 };
// a legenda fica em y≈1250 (rosto dele sempre acima); só no p23 sobe um pouco para não cobrir o núcleo
const Y_LEGENDA: Partial<Record<IdPlano, number>> = { p23: 1190 };
const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 8 } as const;

const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
const Legenda: React.FC = () => {
  const id = planoEm(useCurrentFrame());
  return <LegendaPalavra palavras={VOZ} maxPalavras={3} cor={N.ocre} corBase={N.papelL} corContorno={N.tinta} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={Y_LEGENDA[id] ?? 1250} ritmo="aviso" />;
};
/** regra 11: gaps da voz ≤ 0,3 s e TODO texto medido antes de qualquer quadro (lança erro no frame 0) */
const useValidacao = () => {
  const pronto = useFontesProntas();
  React.useMemo(() => {
    if (!pronto) return;
    validarVoz(VOZ, 0.3, Infinity);
    const erros: string[] = [];
    blocosDaVoz(VOZ, 3).forEach((b) => {
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 56, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 56 px`);
    });
    [{ texto: GANCHO.texto, tam: 110 }, ...TEXTOS.map((x) => ({ texto: x.texto, tam: 110 }))].forEach(({ texto, tam }) => {
      const q = quebrar(texto.split(" "), 880 - 68, { fontSize: tam, fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM });
      if (q.linhas.length > 2 || q.larguraMax > 880 - 68) erros.push(`texto de tela "${texto}" não cabe em 2 linhas a ${tam}px`);
      if (texto.split(" ").length > 4) erros.push(`texto de tela "${texto}" tem mais de 4 palavras`);
    });
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoBuraco2: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      {/* papel/grão por cima do 3D e do personagem (multiply); textos ficam acima */}
      <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply" }} />
      <CamadaCronometro />
      <GanchoFrame0 texto={GANCHO.texto} y={265} ate={GANCHO.ate} tamanhoMax={110} tamanhoMin={110} {...CAIXA} />
      {TEXTOS.map((x) => (
        <GanchoFrame0 key={x.texto} texto={x.texto} y={270} de={x.de} ate={x.ate} tamanhoMax={110} tamanhoMin={110} {...CAIXA} />
      ))}
      <Legenda />
      <Audio src={staticFile("buraco-v2/trilha.wav")} />
    </AbsoluteFill>
  );
};

/** capa: Seu Quesito espantado na boca do túnel 3D + NÃO É A CHINA */
export const CapaBuraco2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: N.papel }}>
    <CenaCapa />
    <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply" }} />
    <GanchoFrame0 texto="NÃO É A CHINA" y={275} tamanhoMax={130} tamanhoMin={110} {...CAIXA} />
  </AbsoluteFill>
);
