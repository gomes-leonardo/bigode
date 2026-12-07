// Short "soneca" — "Por que você acorda MAIS CANSADO depois da soneca?" (1080x1920, 30 fps, 1711 quadros = 57,033 s).
// FRAME 0: close extremo do rosto do boneco recém-acordado e DESTRUÍDO (pálpebras pesadas, olheiras, marca de travesseiro,
// tufo em pé, bocejo torto), o texto-gancho em tamanho cheio (kit/GanchoFrame0, sem animação de entrada) e a primeira
// palavra da legenda acesa. Cores reservadas: AZUL-ÍNDIGO só no sono profundo, AZUL-CÉU só no sono leve, AMARELO-MANTEIGA
// só no despertador/luz de acordado, BRANCO-PÉROLA só nas ondas/luzes do cérebro e no plugue; CORAL só em erro/alerta.
// Legendas em sépia. SEM CTA em nenhum quadro. O último quadro emenda no frame 0 (e a legenda dos 3 últimos quadros já
// está no estado do frame 0).
// ÁUDIO: stem de trilha + ambiência + SFX GRAVADOS (scripts/som_soneca.py, só arquivos de estudio/sfx). A narração
// (Will) NÃO está no repositório: o canal fica reservado (public/soneca/voz.mp3 + REMOTION_COM_VOZ=1).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, Img, staticFile, useCurrentFrame } from "remotion";
import { GanchoFrame0, LegendaPalavra, NANQUIM as N, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaCapa1, CenaCapa2, CenaCapa3, PLANO } from "./cenas";
import { DURACAO, EVENTOS, FPS, GANCHO, TEXTOS, TL, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[soneca] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[soneca] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const XC = 500; // centro da área segura (x 60–940)
const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 10, xCentro: XC } as const;
const CAPAS = ["SUA SONECA TE DEIXOU PIOR", "20 MIN OU 90 MIN", "NUNCA NO MEIO"];
const Y_GANCHO = 262, Y_TEXTO = 270, G_MAX = 170, G_MIN = 100, T_MAX = 100, T_MIN = 76;
const medida = { fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM } as const;
const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
/** legenda karaokê em sépia/marrom-escuro (createTikTokStyleCaptions, dentro de LegendaPalavra); nunca numa cor reservada.
 * Nos closes de rosto ela desce (abaixo da boca). Nos 3 últimos quadros já está no estado do frame 0 (loop). */
const LOOP_LEGENDA = 3;
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={4} cor={N.tinta} corBase="#7A6242" corContorno={N.papelL} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={yLegenda(f / FPS)} ritmo="aviso" />; };
const Legenda: React.FC = () => (useCurrentFrame() >= DURACAO - LOOP_LEGENDA ? <Freeze frame={0}><LegendaViva /></Freeze> : <LegendaViva />);
const Papel: React.FC = () => <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply", opacity: 0.85 }} />;
/** vinheta escura-quente nos cantos (o fundo é escuro; a fatia bege fica no centro) */
const Noite: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 46%, rgba(255,236,196,0) 55%, rgba(30,18,10,0.42) 100%)" }} />;
/** o texto-gancho ENORME: tamanho cheio já no frame 0 (o componente do kit não tem animação de entrada) */
const Gancho: React.FC<{ texto: string; de?: number; ate?: number; max?: number }> = ({ texto, de, ate, max = G_MAX }) => <GanchoFrame0 texto={texto} y={Y_GANCHO} de={de} ate={ate} tamanhoMax={max} tamanhoMin={G_MIN} {...CAIXA} />;

/** regra 11: gaps da voz ≤ 0,3 s e TODO texto medido antes de qualquer quadro (lança erro no frame 0) */
const useValidacao = () => {
  const pronto = useFontesProntas();
  React.useMemo(() => {
    if (!pronto) return;
    validarVoz(VOZ, 0.3, Infinity);
    const erros: string[] = [];
    if (VOZ[0].palavras[0].t0 > 1 / FPS) erros.push("a primeira palavra da narração não cai no frame 0");
    blocosDaVoz(VOZ_LEGENDA, 4).forEach((b) => {
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 56, ...medida, letterSpacing: undefined }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 56 px`);
    });
    const cabe = (texto: string, f: number, qual: string) => { const q = quebrar(texto.split(" "), 880 - 68, { fontSize: f, ...medida }); if (q.linhas.length > 2 || q.larguraMax > 880 - 68) erros.push(`${qual} "${texto}" não cabe em 2 linhas a ${f}px`); if (qual === "gancho" && texto.split(" ").length > 5) erros.push(`${qual} "${texto}" tem mais de 5 palavras`); };
    CAPAS.forEach((x) => cabe(x, G_MIN, "gancho"));
    TEXTOS.forEach((x) => cabe(x.texto, T_MIN, "texto de tela"));
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoSoneca: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      <Noite />
      <Papel />
      <Gancho texto={GANCHO.texto} ate={GANCHO.ate} />
      <Gancho texto={GANCHO.texto} de={GANCHO.volta} ate={TL + 1} />
      {TEXTOS.map((x) => <GanchoFrame0 key={x.texto} texto={x.texto} y={Y_TEXTO} de={x.de} ate={x.ate} tamanhoMax={T_MAX} tamanhoMin={T_MIN} {...CAIXA} />)}
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("soneca/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("soneca/voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

const Capa: React.FC<{ i: number; max?: number; children: React.ReactNode }> = ({ i, max, children }) => (
  <AbsoluteFill style={{ backgroundColor: N.papel }}>
    {children}
    <Noite />
    <Papel />
    <Gancho texto={CAPAS[i]} max={max} />
  </AbsoluteFill>
);
/** capa 1 (principal): o frame 0 — o rosto destruído em close extremo */
export const CapaSoneca1: React.FC = () => <Capa i={0}><CenaCapa1 /></Capa>;
/** capa 2: a régua com 20 MIN e 90 MIN marcados com visto bege, o meio índigo; o boneco descansado embaixo à esquerda */
export const CapaSoneca2: React.FC = () => <Capa i={1}><CenaCapa2 /></Capa>;
/** capa 3: a zona índigo com o X coral gigante no meio; o rosto destruído no terço de cima */
export const CapaSoneca3: React.FC = () => <Capa i={2} max={124}><CenaCapa3 /></Capa>;
