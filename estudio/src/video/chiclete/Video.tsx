// Short "chiclete" — "O que acontece se você ENGOLIR chiclete?" (1080x1920, 30 fps, 1744 quadros = 58,133 s).
// FRAME 0: corte sagital da garganta em macro, o chiclete rosa JÁ escorregando esôfago abaixo, a epiglote acabando de
// dobrar, o texto-gancho em tamanho cheio (kit/GanchoFrame0, sem animação de entrada) e a primeira palavra da legenda
// acesa. Cor reservada 1: ROSA só no chiclete; cor reservada 2: AMARELO-LIMÃO só no ácido; CORAL só nos alertas (L15–L17).
// Legendas em sépia. SEM CTA em nenhum quadro. O último quadro emenda no frame 0. ÁUDIO: stem de trilha + ambiência + SFX
// GRAVADOS (scripts/som_chiclete.py, só arquivos de estudio/sfx). A narração (Luciano) NÃO está no repositório: o canal
// fica reservado (public/chiclete/voz.mp3 + REMOTION_COM_VOZ=1).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GanchoFrame0, LegendaPalavra, NANQUIM as N, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaCapa1, CenaCapa2, CenaCapa3, PLANO } from "./cenas";
import { DURACAO, EVENTOS, FPS, GANCHO, TEXTOS, TL, VOZ, planoEm } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[chiclete] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[chiclete] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const XC = 500; // centro da área segura (x 60–940)
const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 10, xCentro: XC } as const;
const CAPAS = ["7 ANOS NA BARRIGA?", "PASSA INTEIRO", "ISSO É MITO"];
const Y_GANCHO = 262, Y_TEXTO = 270;
const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
/** legenda karaokê em sépia/marrom-escuro (createTikTokStyleCaptions, dentro de LegendaPalavra); nunca na cor reservada */
const Legenda: React.FC = () => <LegendaPalavra palavras={VOZ} maxPalavras={4} cor={N.tinta} corBase="#7A6242" corContorno={N.papelL} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={1290} ritmo="aviso" />;
const Papel: React.FC = () => <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply", opacity: 0.85 }} />;
/** vinheta escura-quente nos cantos (o fundo é escuro; o tecido bege fica no centro) */
const Noite: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 46%, rgba(255,236,196,0) 55%, rgba(30,18,10,0.42) 100%)" }} />;
/** o texto-gancho ENORME: tamanho cheio já no frame 0 (o componente do kit não tem animação de entrada) */
const Gancho: React.FC<{ texto: string; de?: number; ate?: number }> = ({ texto, de, ate }) => <GanchoFrame0 texto={texto} y={Y_GANCHO} de={de} ate={ate} tamanhoMax={152} tamanhoMin={120} {...CAIXA} />;

/** regra 11: gaps da voz ≤ 0,3 s e TODO texto medido antes de qualquer quadro (lança erro no frame 0) */
const useValidacao = () => {
  const pronto = useFontesProntas();
  React.useMemo(() => {
    if (!pronto) return;
    validarVoz(VOZ, 0.3, Infinity);
    const erros: string[] = [];
    if (VOZ[0].palavras[0].t0 !== 0) erros.push("a primeira palavra da narração não começa em 0,000 s");
    blocosDaVoz(VOZ, 4).forEach((b) => {
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 56, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 56 px`);
    });
    CAPAS.forEach((texto) => { const q = quebrar(texto.split(" "), 880 - 68, { fontSize: 120, fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM }); if (q.linhas.length > 2 || q.larguraMax > 880 - 68) erros.push(`gancho "${texto}" não cabe em 2 linhas a 120px`); if (texto.split(" ").length > 5) erros.push(`gancho "${texto}" tem mais de 5 palavras`); });
    TEXTOS.forEach(({ texto }) => {
      const q = quebrar(texto.split(" "), 880 - 68, { fontSize: 76, fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM });
      if (q.linhas.length > 2 || q.larguraMax > 880 - 68) erros.push(`texto de tela "${texto}" não cabe em 2 linhas a 76px`);
      if (texto.split(" ").length > 5) erros.push(`texto de tela "${texto}" tem mais de 5 palavras`);
    });
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoChiclete: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      <Noite />
      <Papel />
      <Gancho texto={GANCHO.texto} ate={GANCHO.ate} />
      <Gancho texto={GANCHO.texto} de={GANCHO.volta} ate={TL + 1} />
      {TEXTOS.map((x) => <GanchoFrame0 key={x.texto} texto={x.texto} y={Y_TEXTO} de={x.de} ate={x.ate} tamanhoMax={104} tamanhoMin={76} {...CAIXA} />)}
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("chiclete/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("chiclete/voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

const Capa: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => (
  <AbsoluteFill style={{ backgroundColor: N.papel }}>
    {children}
    <Noite />
    <Papel />
    <Gancho texto={CAPAS[i]} />
  </AbsoluteFill>
);
/** capa 1 (principal): o frame 0 — corte sagital, o chiclete rosa escorregando esôfago abaixo */
export const CapaChiclete1: React.FC = () => <Capa i={0}><CenaCapa1 /></Capa>;
/** capa 2: o chiclete ao lado de uma casca de milho no túnel do intestino */
export const CapaChiclete2: React.FC = () => <Capa i={1}><CenaCapa2 /></Capa>;
/** capa 3: o calendário 7 ANOS rachando sob o carimbo MITO, o chiclete pairando */
export const CapaChiclete3: React.FC = () => <Capa i={2}><CenaCapa3 /></Capa>;
