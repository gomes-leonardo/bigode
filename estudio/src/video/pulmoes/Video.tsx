// Short "pulmoes" — "O que acontece se você SEGURAR a respiração?" (1080x1920, 30 fps, 1722 quadros = 57,400 s).
// Constantes: cronômetro grande no topo em TEMPO REAL do vídeo (kit/Cronometro com `valorEm`) + dois medidores laterais
// (O2 azul-claro, CO2 coral), ilustrativos e SEM porcentagem. Cor reservada 1: AZUL-CLARO só no oxigênio; cor reservada
// 2: CORAL só no gás carbônico. Legendas em sépia. SEM CTA em nenhum quadro. O último quadro emenda no frame 0.
// ÁUDIO: stem de trilha + ambiência + SFX GRAVADOS (scripts/som_pulmoes.py, só arquivos de estudio/sfx). A narração
// (Yuri) NÃO está no repositório: o canal fica reservado (public/pulmoes/voz.mp3 + REMOTION_COM_VOZ=1 no box).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Cronometro, GanchoFrame0, LegendaPalavra, NANQUIM as N, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { pulso } from "../papel/base";
import { AZUL, AZUL_L, AZUL_S, CORAL, CORAL_L, CORAL_S, Medidor2D } from "./base";
import { CenaCapa1, CenaCapa2, CenaCapa3, PLANO } from "./cenas";
import { DURACAO, EVENTOS, FPS, GANCHO, LIMITE, M, PL, SUB, TEXTOS, TIQUES10, TL, VOZ, acesoEm, co2Em, o2Em, planoEm, relogioEm } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[pulmoes] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[pulmoes] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const XC = 500; // centro da área segura (x 60–940)
const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 8, xCentro: XC } as const;
const CAPAS = ["SEGURA O AR AGORA", "QUANTO VOCÊ AGUENTA?", "NÃO É FALTA DE AR"];
const Y_TEXTO = 462;
const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
/** legenda karaokê em sépia/marrom-escuro (createTikTokStyleCaptions, dentro de LegendaPalavra); nunca na cor reservada */
const Legenda: React.FC = () => <LegendaPalavra palavras={VOZ} maxPalavras={4} cor={N.tinta} corBase="#8A7658" corContorno={N.papelL} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={1290} ritmo="aviso" />;
const Papel: React.FC = () => <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply", opacity: 0.85 }} />;

/** o cronômetro grande no topo: tempo real do vídeo (congela 0,3 s quando a comporta abre e zera no fim) */
const Relogio: React.FC<{ fixo?: number }> = ({ fixo }) => {
  const t = useCurrentFrame() / FPS, seg = Math.floor(relogioEm(t) + 1e-6);
  const bate = fixo !== undefined ? 0 : Math.max(pulso(t, M.comecou, 0.35), 0.5 * pulso(t, seg, 0.14) * (t > 0.2 && t < M.abre ? 1 : 0), ...TIQUES10.map((x) => pulso(t, x, 0.22)), 1.2 * pulso(t, M.abre, 0.3), pulso(t, PL(20), 0.3));
  return <Cronometro inicio="0:00" fim="0:59" de={0} a={TL} valorEm={fixo !== undefined ? () => fixo : relogioEm} formato="mm:ss" centesimos={fixo === undefined} posicao={{ x: XC, y: 262 }} tamanho={138} cor="#FFF1C4" corContorno={N.papelL} fundo={N.tinta} contornoPx={5} raio={14} fonte={FONTE_NANQUIM} peso={700} escala={1 + 0.07 * bate} />;
};
/** os dois medidores laterais (ilustrativos, sem porcentagem): O2 à esquerda, CO2 à direita. Saem quando os medidores 3D enchem a tela */
const Medidores: React.FC<{ fixo?: [number, number] }> = ({ fixo }) => {
  const t = useCurrentFrame() / FPS;
  if (!fixo && ((t >= PL(16) && t < SUB.porta18) || (t >= SUB.lado18 && t < PL(19)))) return null;
  const o2 = fixo ? fixo[0] : o2Em(t), co2 = fixo ? fixo[1] : co2Em(t), seg10 = !fixo && t >= SUB.seg10 && t < PL(11);
  const bC = fixo ? 0 : Math.max(pulso(t, M.ja, 0.3), pulso(t, M.carbonico7, 0.4), pulso(t, M.gas10, 0.3), 0.8 * Math.max(...TIQUES10.map((x) => pulso(t, x, 0.22))), 1.6 * pulso(t, M.vontade, 0.45), pulso(t, M.se, 0.4), pulso(t, M.abre, 0.4));
  return (<>
    <Medidor2D x={112} nivel={o2} cor={AZUL} corL={AZUL_L} corS={AZUL_S} rotulo="O2" aceso={fixo ? 1 : acesoEm(t, 0)} bate={fixo ? 0 : pulso(t, M.relogio, 0.3)} t={t} />
    <div style={{ position: "absolute", inset: 0, transform: `scale(${seg10 ? 1.22 : 1})`, transformOrigin: "936px 1236px" }}>
      <Medidor2D x={888} nivel={co2} cor={CORAL} corL={CORAL_L} corS={CORAL_S} rotulo="CO2" aceso={fixo ? 1 : acesoEm(t, 1)} bate={bC} marca={LIMITE} cruzou={!fixo && t >= M.vontade && t < M.abre + 0.5 ? 1 : 0} t={t} />
    </div>
  </>);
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
    [...CAPAS.map((texto) => ({ texto, tam: 80 })), { texto: GANCHO.texto, tam: 80 }, ...TEXTOS.map((x) => ({ texto: x.texto, tam: 76 }))].forEach(({ texto, tam }) => {
      const q = quebrar(texto.split(" "), 880 - 68, { fontSize: tam, fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM });
      if (q.linhas.length > 1 || q.larguraMax > 880 - 68) erros.push(`texto de tela "${texto}" não cabe em 1 linha a ${tam}px`);
      if (texto.split(" ").filter((w) => !["·", "+", "×", "=", "→"].includes(w)).length > 6) erros.push(`texto de tela "${texto}" tem mais de 6 palavras`);
    });
    if (larguraTexto("RESPIRAÇÃO NORMAL", { fontSize: 62, fontWeight: 700, fontFamily: FONTE_NANQUIM }) > 700) erros.push("etiqueta RESPIRAÇÃO NORMAL não cabe");
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoPulmoes: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      <Papel />
      <Relogio />
      <GanchoFrame0 texto={GANCHO.texto} y={Y_TEXTO} ate={GANCHO.ate} tamanhoMax={88} tamanhoMin={80} {...CAIXA} />
      {TEXTOS.map((x) => <GanchoFrame0 key={x.texto} texto={x.texto} y={Y_TEXTO} de={x.de} ate={x.ate} tamanhoMax={88} tamanhoMin={76} {...CAIXA} />)}
      <Medidores />
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("pulmoes/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("pulmoes/voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

const Capa: React.FC<{ i: number; seg: number; niveis: [number, number]; children: React.ReactNode }> = ({ i, seg, niveis, children }) => (
  <AbsoluteFill style={{ backgroundColor: N.papel }}>
    {children}
    <Papel />
    <Relogio fixo={seg} />
    <GanchoFrame0 texto={CAPAS[i]} y={Y_TEXTO} tamanhoMax={i === 1 ? 80 : 88} tamanhoMin={76} {...CAIXA} />
    <Medidores fixo={niveis} />
  </AbsoluteFill>
);
/** capa 1 (principal): pulmões cheios no torso translúcido, cronômetro 00:00 no topo, dois medidores laterais */
export const CapaPulmoes1: React.FC = () => <Capa i={0} seg={0} niveis={[1, 0.08]}><CenaCapa1 /></Capa>;
/** capa 2: close dos pulmões com o medidor de CO2 coral subindo e o cronômetro em 00:45 */
export const CapaPulmoes2: React.FC = () => <Capa i={1} seg={45} niveis={[0.86, 0.78]}><CenaCapa2 /></Capa>;
/** capa 3: O2 quase cheio, CO2 transbordando, o diafragma em solavanco */
export const CapaPulmoes3: React.FC = () => <Capa i={2} seg={42} niveis={[0.86, 1.13]}><CenaCapa3 /></Capa>;
