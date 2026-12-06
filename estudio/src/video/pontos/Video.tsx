// Short "pontos" — "Como funcionam os PONTOS na pele?" (1080x1920, 30 fps, 1491 quadros = 49,700 s).
// FRAME 0: a fatia de pele em vidro com o corte em V aberto, a agulha curva cobalto JÁ atravessando as duas beiras, o fio
// esticado, o texto-gancho em tamanho cheio (kit/GanchoFrame0, sem animação de entrada) e a primeira palavra da legenda
// acesa. Cor reservada 1: AZUL-COBALTO só na agulha e no fio; cor reservada 2: MENTA só no tecido novo; cor reservada 3:
// CORAL só na L05 (tampa e células de defesa, gel translúcido). Legendas em sépia. SEM CTA em nenhum quadro. O último
// quadro emenda no frame 0. ÁUDIO: stem de trilha + ambiência + SFX GRAVADOS (scripts/som_pontos.py, só arquivos de
// estudio/sfx). A narração (Luciano) NÃO está no repositório: o canal fica reservado (public/pontos/voz.mp3 +
// REMOTION_COM_VOZ=1).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GanchoFrame0, LegendaPalavra, NANQUIM as N, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaCapa1, CenaCapa2, CenaCapa3, PLANO } from "./cenas";
import { DURACAO, EVENTOS, FPS, GANCHO, SUB_GANCHO, TEXTOS, TL, VOZ, planoEm } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[pontos] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[pontos] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const XC = 500; // centro da área segura (x 60–940)
const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 10, xCentro: XC } as const;
const CAPAS = ["A PELE SE FECHA", "O PONTO SÓ SEGURA", "QUEM FECHA É VOCÊ"];
const Y_GANCHO = 262, Y_TEXTO = 270, G_MAX = 152, G_MIN = 120, T_MAX = 100, T_MIN = 76, PAD_Y = 22, ENTRE = 1.08;
const medida = { fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM } as const;
/** altura da caixa do GanchoFrame0 para um texto (mesma conta do kit: quebra em ≤ 2 linhas, encolhe até caber) */
const alturaCaixa = (texto: string, max: number, min: number) => { for (let f = max; f >= min; f -= 2) { const q = quebrar(texto.split(" "), 880 - 68, { fontSize: f, ...medida }); if (q.linhas.length <= 2 && q.larguraMax <= 880 - 68) return q.linhas.length * f * ENTRE + 2 * PAD_Y; } return 2 * min * ENTRE + 2 * PAD_Y; };
const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
/** legenda karaokê em sépia/marrom-escuro (createTikTokStyleCaptions, dentro de LegendaPalavra); nunca numa cor reservada */
const Legenda: React.FC = () => <LegendaPalavra palavras={VOZ} maxPalavras={4} cor={N.tinta} corBase="#7A6242" corContorno={N.papelL} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={1315} ritmo="aviso" />;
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
    if (VOZ[0].palavras[0].t0 !== 0) erros.push("a primeira palavra da narração não começa em 0,000 s");
    blocosDaVoz(VOZ, 4).forEach((b) => {
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 56, ...medida, letterSpacing: undefined }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 56 px`);
    });
    const cabe = (texto: string, f: number, qual: string) => { const q = quebrar(texto.split(" "), 880 - 68, { fontSize: f, ...medida }); if (q.linhas.length > 2 || q.larguraMax > 880 - 68) erros.push(`${qual} "${texto}" não cabe em 2 linhas a ${f}px`); if (texto.split(" ").length > 5) erros.push(`${qual} "${texto}" tem mais de 5 palavras`); };
    CAPAS.forEach((x) => cabe(x, G_MIN, "gancho"));
    [...TEXTOS.flatMap((x) => [x.texto, ...(x.sub ? [x.sub] : [])]), SUB_GANCHO.texto].forEach((x) => cabe(x, T_MIN, "texto de tela"));
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoPontos: React.FC = () => {
  useValidacao();
  const pronto = useFontesProntas(), hG = pronto ? alturaCaixa(GANCHO.texto, G_MAX, G_MIN) : 372;
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      <Noite />
      <Papel />
      <Gancho texto={GANCHO.texto} ate={GANCHO.ate} />
      <Gancho texto={GANCHO.texto} de={GANCHO.volta} ate={TL + 1} />
      <GanchoFrame0 texto={SUB_GANCHO.texto} y={Y_GANCHO + hG + 12} de={SUB_GANCHO.de} ate={SUB_GANCHO.ate} tamanhoMax={T_MAX} tamanhoMin={T_MIN} {...CAIXA} />
      {TEXTOS.map((x) => <React.Fragment key={x.texto}>
        <GanchoFrame0 texto={x.texto} y={Y_TEXTO} de={x.de} ate={x.ate} tamanhoMax={T_MAX} tamanhoMin={T_MIN} {...CAIXA} />
        {x.sub ? <GanchoFrame0 texto={x.sub} y={Y_TEXTO + (pronto ? alturaCaixa(x.texto, T_MAX, T_MIN) : 152) + 12} de={x.de} ate={x.ate} tamanhoMax={84} tamanhoMin={64} {...CAIXA} /> : null}
      </React.Fragment>)}
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("pontos/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("pontos/voz.mp3")} /> : null}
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
/** capa 1 (principal): o frame 0 — a agulha cobalto atravessando as duas beiras do corte */
export const CapaPontos1: React.FC = () => <Capa i={0}><CenaCapa1 /></Capa>;
/** capa 2: close do nó cobalto apertado, a trama menta aparecendo por baixo */
export const CapaPontos2: React.FC = () => <Capa i={1}><CenaCapa2 /></Capa>;
/** capa 3: a fatia fechada com a cicatriz em menta, o fio solto na prateleira */
export const CapaPontos3: React.FC = () => <Capa i={2}><CenaCapa3 /></Capa>;
