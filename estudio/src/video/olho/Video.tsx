// Short "coçar o olho" — "Coçar o olho faz mal?" (1080x1920, 30 fps, 1273 quadros = 42,433 s). Personagem PALITO
// (src/kit/Palito, 2D) e o fenômeno em Three.js (olho de vidro, córnea, cone). POUCOS CORTES: 21 cortes secos
// (tempo.ts → CORTES) e o frescor vem das batidas DENTRO do plano. Frame 0 = close extremo do Palito esfregando o olho
// (E1 ALÍVIO-FORTE) + gancho em tamanho cheio + primeira palavra da legenda acesa. Loop: o último quadro (1272) é a
// pose EXATA do frame 0; a legenda dos 3 últimos quadros já está no estado do frame 0. SEM CTA.
// ÁUDIO: caixinha de música gravada + SFX gravados, sem ambiência (scripts/som_olho.py). A narração NÃO está no
// repositório: o stem sai sem voz (canal reservado: public/olho/voz.mp3 + REMOTION_COM_VOZ=1).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, staticFile, useCurrentFrame } from "remotion";
import { LegendaPalavra, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { PALITO } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { MANT } from "./pecas";
import { CenaCapa1, CenaCapa2, CenaCapa3, PLANO, Topo } from "./cenas";
import { B, DURACAO, EVENTOS, FPS, GANCHO, TS, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[olho] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[olho] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const Y_GANCHO = 268, G_MAX = 128, G_MIN = 110, MAXP = 3;
const Quadro: React.FC = () => { const C = PLANO[planoEm(useCurrentFrame())]; return <C />; };
/** o gancho: cheio no frame 0 (sem fade, sem escala, sem atraso) durante o S01; volta no S22 (scale 0,9→1 em 4 quadros) */
const Gancho: React.FC = () => { const f = useCurrentFrame(), t = f / FPS, n = planoEm(f); return n === 1 ? <Topo texto={GANCHO} em={-1} t={t} y={Y_GANCHO} max={G_MAX} min={G_MIN} /> : n === 22 ? <Topo texto={GANCHO} em={B.s22.gancho} t={t} y={Y_GANCHO} max={G_MAX} min={G_MIN} q={4} /> : null; };
/** legenda karaokê (createTikTokStyleCaptions dentro de LegendaPalavra): palavra falada em manteiga, contorno marrom */
const LOOP_LEGENDA = 3;
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={MAXP} cor={MANT} corBase="#FFFFFF" corContorno={PALITO.traco} fonte={FONTE_NANQUIM} peso={700} tamanho={82} tamanhoMin={76} yCentro={yLegenda(f)} ritmo="aviso" />; };
const Legenda: React.FC = () => (useCurrentFrame() >= DURACAO - LOOP_LEGENDA ? <Freeze frame={0}><LegendaViva /></Freeze> : <LegendaViva />);

/** gaps da voz ≤ 0,3 s e toda legenda medida antes de qualquer quadro (lança erro no frame 0) */
const useValidacao = () => {
  const pronto = useFontesProntas();
  React.useMemo(() => {
    if (!pronto) return;
    validarVoz(VOZ, 0.3, Infinity);
    const erros: string[] = [];
    if (VOZ[0].palavras[0].t0 > 1 / FPS) erros.push("a primeira palavra da narração não cai no frame 0");
    if (Math.abs(TS(23) - DURACAO / FPS) > 1e-9) erros.push("a duração não fecha com os planos");
    if (VOZ[VOZ.length - 1].t1 > DURACAO / FPS) erros.push("a última fala passa do fim do vídeo");
    blocosDaVoz(VOZ_LEGENDA, MAXP).forEach((b) => {
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 76, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 76 px`);
    });
    if (erros.length) throw new Error("Textos reprovados na validação: " + erros.join(" · "));
  }, [pronto]);
};

export const VideoOlho: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: "#1E140D" }}>
      <Quadro />
      <Gancho />
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("olho/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("olho/voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

/** capa 1 = o frame 0: o Palito esfregando o olho em close extremo (E1) */
export const CapaOlho1: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#1E140D" }}><CenaCapa1 /><Topo texto={GANCHO} em={-1} t={0} y={Y_GANCHO} max={G_MAX} min={G_MIN} /></AbsoluteFill>;
/** capa 2: os dois domos lado a lado (intacto com visto menta; o de ponta com brilho coral) e o Palito pequeno */
export const CapaOlho2: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#1E140D" }}><CenaCapa2 /><Topo texto="ISSO ESTRAGA SEU OLHO?" em={-1} t={0} y={Y_GANCHO} max={G_MAX} min={G_MIN} /></AbsoluteFill>;
/** capa 3: o olho de vidro com a unha riscando em coral e o Palito de olhos arregalados */
export const CapaOlho3: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#1E140D" }}><CenaCapa3 /><Topo texto="SEU OLHO TEM UMA CÚPULA" em={-1} t={0} y={Y_GANCHO} max={G_MAX} min={G_MIN} /></AbsoluteFill>;
