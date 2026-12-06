// Short "mcflurry" — "Por que a colher do MCFLURRY é assim?" (1080x1920, 30 fps, 1236 quadros = 41,200 s).
// FRAME 0: o copo transparente com sorvete creme, a colher oca de marfim JÁ girando, o redemoinho de calda, o cabo oco em
// corte de vidro com a luz atravessando, o texto-gancho em tamanho cheio (kit/GanchoFrame0, sem animação de entrada) e a
// primeira palavra da legenda acesa. Cor reservada 1: CIANO-GELO só na haste de metal da máquina; cor reservada 2:
// CARAMELO-LARANJA só na cobertura. Legendas em sépia. SEM CTA em nenhum quadro. O último quadro emenda no frame 0.
// ÁUDIO: stem de trilha + ambiência + SFX GRAVADOS (scripts/som_mcflurry.py, só arquivos de estudio/sfx). A narração
// (Luciano) NÃO está no repositório: o canal fica reservado (public/mcflurry/voz.mp3 + REMOTION_COM_VOZ=1).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GanchoFrame0, LegendaPalavra, NANQUIM as N, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaCapa1, CenaCapa2, CenaCapa3, PLANO } from "./cenas";
import { DURACAO, EVENTOS, FPS, GANCHO, TEXTOS, TL, VOZ, VOZ_LEGENDA, planoEm } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[mcflurry] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[mcflurry] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const XC = 500; // centro da área segura (x 60–940)
const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 10, xCentro: XC } as const;
const CAPAS = ["POR ISSO É OCA", "ELA ENCAIXA NA MÁQUINA", "A COLHER É O BATEDOR"];
const Y_GANCHO = 262, Y_TEXTO = 270, G_MAX = 170, G_MIN = 120, T_MAX = 100, T_MIN = 76, PAD_Y = 22, ENTRE = 1.08;
const medida = { fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM } as const;
const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
/** legenda karaokê em sépia/marrom-escuro (createTikTokStyleCaptions, dentro de LegendaPalavra); nunca numa cor reservada */
const Legenda: React.FC = () => <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={4} cor={N.tinta} corBase="#7A6242" corContorno={N.papelL} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={1315} ritmo="aviso" />;
const Papel: React.FC = () => <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply", opacity: 0.85 }} />;
/** vinheta escura-quente nos cantos (o fundo é escuro; a fatia bege fica no centro) */
const Noite: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 46%, rgba(255,236,196,0) 55%, rgba(30,18,10,0.42) 100%)" }} />;
/** o texto-gancho ENORME: tamanho cheio já no frame 0 (o componente do kit não tem animação de entrada) */
const Gancho: React.FC<{ texto: string; de?: number; ate?: number }> = ({ texto, de, ate }) => <GanchoFrame0 texto={texto} y={Y_GANCHO} de={de} ate={ate} tamanhoMax={G_MAX} tamanhoMin={G_MIN} {...CAIXA} />;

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

/** texto de tela com seta desenhada (MEXER → COMER): mesma caixa escura dos outros textos; a fonte não tem o glifo da seta */
const CaixaSeta: React.FC<{ a: string; b: string; de: number; ate: number }> = ({ a, b, de, ate }) => {
  const t = useCurrentFrame() / FPS, pronto = useFontesProntas();
  if (!pronto || t < de || t >= ate) return null;
  return (<div style={{ position: "absolute", left: XC, top: Y_TEXTO, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 26, padding: `${PAD_Y}px 34px`, borderRadius: 10, backgroundColor: N.tinta, color: N.papelL, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: T_MAX, lineHeight: ENTRE, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
    <span>{a}</span><svg width={104} height={64} viewBox="0 0 104 64"><path d="M6 32 H78 M56 8 L92 32 L56 56" fill="none" stroke={N.papelL} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /></svg><span>{b}</span>
  </div>);
};

export const VideoMcflurry: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      <Noite />
      <Papel />
      <Gancho texto={GANCHO.texto} ate={GANCHO.ate} />
      <Gancho texto={GANCHO.texto} de={GANCHO.volta} ate={TL + 1} />
      {TEXTOS.map((x) => x.seta ? <CaixaSeta key={x.texto} a={x.seta[0]} b={x.seta[1]} de={x.de} ate={x.ate} /> : <GanchoFrame0 key={x.texto} texto={x.texto} y={Y_TEXTO} de={x.de} ate={x.ate} tamanhoMax={T_MAX} tamanhoMin={T_MIN} {...CAIXA} />)}
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("mcflurry/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("mcflurry/voz.mp3")} /> : null}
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
/** capa 1 (principal): o frame 0 — a colher oca girando no copo, o cabo oco em corte com a luz atravessando */
export const CapaMcflurry1: React.FC = () => <Capa i={0}><CenaCapa1 /></Capa>;
/** capa 2: close da haste ciano entrando na boca do cabo oco, o túnel acendendo em ciano */
export const CapaMcflurry2: React.FC = () => <Capa i={1}><CenaCapa2 /></Capa>;
/** capa 3: a colher girando no copo com a silhueta do batedor de vidro por cima */
export const CapaMcflurry3: React.FC = () => <Capa i={2}><CenaCapa3 /></Capa>;
