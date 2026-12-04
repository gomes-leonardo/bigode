// Short "cachorro" — "Por que o cachorro escolhe a SUA cama?" (1080x1920, 30 fps, 1716 quadros = 57,200 s).
// Constante: o mesmo quarto bege, câmera na altura dos olhos do cachorro; a caminha dele (vazia) e a sua cama (desfeita).
// Cores reservadas: CORAL = só o cheiro de VOCÊ; MENTA = só o cheiro DELE. Legendas em sépia. SEM CTA em nenhum quadro.
// ÁUDIO: stem de trilha + ambiência + SFX GRAVADOS (scripts/som_cachorro.py, só arquivos de estudio/sfx). A narração
// (Yuri) NÃO está no repositório: o canal fica reservado (public/cachorro/voz.mp3 + REMOTION_COM_VOZ=1 no box).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GanchoFrame0, LegendaPalavra, NANQUIM as N, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaCapa1, CenaCapa2, CenaCapa3, P01, P02, P03, P04, P05, P06, P07, P08, P09, P10, P11, P12, P13, P14, P15, P16, P17, P18, P19 } from "./cenas";
import { DURACAO, EVENTOS, FPS, GANCHO, SAIU, TEXTOS, VOZ, planoEm, type IdPlano } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[cachorro] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[cachorro] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15, p16: P16, p17: P17, p18: P18, p19: P19 };
const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 8 } as const;
const CAPAS = ["POR QUE NA SUA CAMA?", "ELE IGNOROU A CAMINHA", "O NARIZ DELE LÊ VOCÊ"];
const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
/** legenda karaokê em sépia/marrom-escuro (createTikTokStyleCaptions, dentro de LegendaPalavra); nunca coral nem menta */
const Legenda: React.FC = () => <LegendaPalavra palavras={VOZ} maxPalavras={4} cor={N.tinta} corBase="#8A7658" corContorno={N.papelL} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={1300} ritmo="aviso" />;
const Papel: React.FC = () => <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply", opacity: 0.85 }} />;
/** contador de tela pequeno do frame 0: "SAIU HÁ 00:02" (some na L02) */
const Saiu: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= Math.round(SAIU.ate * FPS)) return null;
  return (
    <div style={{ position: "absolute", right: 180, top: 578, height: 74, padding: "0 26px", display: "flex", alignItems: "center", gap: 14, borderRadius: 8, backgroundColor: N.papelL, border: `4px solid ${N.tinta}`, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: 46, color: N.tinta, letterSpacing: "-0.01em" }}>
      <span style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: N.tinta, opacity: f % 30 < 18 ? 1 : 0.25 }} />
      <span>SAIU HÁ 00:02</span>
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
    [...CAPAS.map((texto) => ({ texto, tam: 96 })), ...TEXTOS.map((x) => ({ texto: x.texto, tam: 96 }))].forEach(({ texto, tam }) => {
      const q = quebrar(texto.split(" "), 880 - 68, { fontSize: tam, fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM });
      if (q.linhas.length > 2 || q.larguraMax > 880 - 68) erros.push(`texto de tela "${texto}" não cabe em 2 linhas a ${tam}px`);
      if (texto.split(" ").filter((w) => w !== "·").length > 6) erros.push(`texto de tela "${texto}" tem mais de 6 palavras`);
    });
    if (larguraTexto(SAIU.texto, { fontSize: 46, fontWeight: 700, fontFamily: FONTE_NANQUIM }) > 420) erros.push("contador SAIU HÁ não cabe");
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoCachorro: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      <Papel />
      <GanchoFrame0 texto={GANCHO.texto} y={265} ate={GANCHO.ate} tamanhoMax={118} tamanhoMin={96} {...CAIXA} />
      <Saiu />
      {TEXTOS.map((x) => <GanchoFrame0 key={x.texto} texto={x.texto} y={265} de={x.de} ate={x.ate} tamanhoMax={110} tamanhoMin={84} {...CAIXA} />)}
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("cachorro/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("cachorro/voz.mp3")} /> : null}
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
/** capa 1 (principal): ele no ar sobre a cama desfeita, a caminha vazia desfocada em primeiro plano, rastro coral no lençol */
export const CapaCachorro1: React.FC = () => <Capa i={0}><CenaCapa1 /></Capa>;
/** capa 2: ele deitado na SUA cama olhando por cima do travesseiro; ao fundo, a caminha dele impecável e vazia */
export const CapaCachorro2: React.FC = () => <Capa i={1}><CenaCapa2 /></Capa>;
/** capa 3: o focinho em macro no lençol, fios coral entrando nas narinas, a cama em mapa de manchas coral */
export const CapaCachorro3: React.FC = () => <Capa i={2}><CenaCapa3 /></Capa>;
