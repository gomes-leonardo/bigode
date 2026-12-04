// Short "banho" — "O que acontece se você dorme SEM tomar banho?" (1080x1920, 30 fps, 1780 quadros = 59,333 s).
// Constante: a câmera macro dentro/sobre a trama do lençol (fios do tamanho de cordas) e o despertador digital no canto.
// Cor reservada: VERDE-LIMÃO só nas bactérias (cor de código). Suor e óleo = mel translúcido. Ácaros = creme.
// Legendas em sépia. SEM CTA em nenhum quadro. O último quadro emenda no frame 0.
// ÁUDIO: stem de trilha + ambiência + SFX GRAVADOS (scripts/som_banho.py, só arquivos de estudio/sfx). A narração
// (Yuri) NÃO está no repositório: o canal fica reservado (public/banho/voz.mp3 + REMOTION_COM_VOZ=1 no box).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GanchoFrame0, LegendaPalavra, NANQUIM as N, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaCapa1, CenaCapa2, CenaCapa3, PLANO } from "./cenas";
import { DURACAO, EVENTOS, FPS, GANCHO, HORAS, TEXTOS, VOZ, horaEm, horaTela, planoEm } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[banho] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[banho] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 8 } as const;
const CAPAS = ["8 HORAS SEM BANHO", "SUA CAMA TEM ISSO", "O JANTAR É VOCÊ"];
const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
/** legenda karaokê em sépia/marrom-escuro (createTikTokStyleCaptions, dentro de LegendaPalavra); nunca na cor reservada */
const Legenda: React.FC = () => <LegendaPalavra palavras={VOZ} maxPalavras={4} cor={N.tinta} corBase="#8A7658" corContorno={N.papelL} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={1290} ritmo="aviso" />;
const Papel: React.FC = () => <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply", opacity: 0.85 }} />;
/** contador grande de tela: a hora da noite (00:00 → 08:00); cada salto dá um soco de escala */
export const Contador: React.FC<{ fixo?: string }> = ({ fixo }) => {
  const t = useCurrentFrame() / FPS, h = horaEm(t), d = t - h.desde, soco = fixo || h.i === 0 ? 0 : Math.max(0, 1 - d / 0.4) ** 2;
  return (
    <div style={{ position: "absolute", left: 540 - 150, top: 566, width: 300, height: 104, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, borderRadius: 10, backgroundColor: N.tinta, border: `5px solid ${N.papelL}`, boxShadow: "0 6px 0 rgba(43,29,20,0.25)", transform: `scale(${1 + 0.55 * soco})`, transformOrigin: "50% 40%", fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: 80, color: "#FFF1C4", letterSpacing: "0.02em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
      <span>{fixo ?? horaTela(t)}</span>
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
    [...CAPAS.map((texto) => ({ texto, tam: 96 })), ...TEXTOS.map((x) => ({ texto: x.texto, tam: 84 }))].forEach(({ texto, tam }) => {
      const q = quebrar(texto.split(" "), 880 - 68, { fontSize: tam, fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM });
      if (q.linhas.length > 2 || q.larguraMax > 880 - 68) erros.push(`texto de tela "${texto}" não cabe em 2 linhas a ${tam}px`);
      if (texto.split(" ").filter((w) => !["·", "+", "×"].includes(w)).length > 6) erros.push(`texto de tela "${texto}" tem mais de 6 palavras`);
    });
    HORAS.forEach(([, h]) => { if (larguraTexto(h, { fontSize: 80, fontWeight: 700, fontFamily: FONTE_NANQUIM }) > 270) erros.push(`contador ${h} não cabe`); });
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoBanho: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      <Papel />
      <GanchoFrame0 texto={GANCHO.texto} y={265} ate={GANCHO.ate} tamanhoMax={118} tamanhoMin={96} {...CAIXA} />
      {TEXTOS.map((x) => <GanchoFrame0 key={x.texto} texto={x.texto} y={265} de={x.de} ate={x.ate} tamanhoMax={110} tamanhoMin={84} {...CAIXA} />)}
      <Contador />
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("banho/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("banho/voz.mp3")} /> : null}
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
/** capa 1 (principal): macro da trama gigante, chuva de partículas, relógio 08:00 no canto e pontos verde-limão no tecido */
export const CapaBanho1: React.FC = () => <Capa i={0} h="08:00"><CenaCapa1 /></Capa>;
/** capa 2: o ácaro creme em close sobre um floco de pele, a trama ao fundo, luz lateral */
export const CapaBanho2: React.FC = () => <Capa i={1} h=""><CenaCapa2 /></Capa>;
/** capa 3: o lençol vira mesa posta: flocos como pratos, bactérias verde-limão e um ácaro sentados em volta */
export const CapaBanho3: React.FC = () => <Capa i={2} h=""><CenaCapa3 /></Capa>;
