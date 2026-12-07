// Short "soneca" v3 — "Por que você acorda MAIS CANSADO depois da soneca?" (1080x1920, 30 fps, 1317 quadros = 43,900 s).
// REFEITO DO ZERO: roteiro novo, voz nova (Will curioso), personagem novo (o PALITO, boneco-palito 2D de src/kit/Palito)
// e POUCOS CORTES: 21 cortes secos (tempo.ts → CORTES) e o frescor vem das batidas DENTRO do plano. O fenômeno (escada
// do sono, bolinha-cérebro, régua do cochilo, tomada) é Three.js; o Palito e os cenários são 2D chapado por cima.
// Frame 0 = close extremo do rosto destruído (E1) + gancho em tamanho cheio + primeira palavra da legenda acesa.
// Loop: o último quadro (1316) é a pose EXATA do frame 0; a legenda dos 3 últimos quadros já está no estado do frame 0.
// SEM CTA. ÁUDIO: caixinha de música gravada + SFX gravados, sem ambiência (scripts/som_soneca3.py). A narração NÃO
// está no repositório: o stem sai sem voz (canal reservado: public/soneca3/voz.mp3 + REMOTION_COM_VOZ=1).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, staticFile, useCurrentFrame } from "remotion";
import { LegendaPalavra, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { PALITO } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { MANT } from "../soneca/pecas";
import { CenaCapa1, CenaCapa2, CenaCapa3, PLANO, Topo } from "./cenas";
import { B, DURACAO, EVENTOS, FPS, GANCHO, TS, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[soneca3] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[soneca3] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const Y_GANCHO = 262, G_MAX = 130, G_MIN = 110;
const Quadro: React.FC = () => { const C = PLANO[planoEm(useCurrentFrame())]; return <C />; };
/** o gancho: cheio no frame 0 (sem fade, sem escala, sem atraso) durante o S01; volta no S22 (scale 0,9→1 em 4 quadros) */
const Gancho: React.FC = () => { const f = useCurrentFrame(), t = f / FPS, n = planoEm(f); return n === 1 ? <Topo texto={GANCHO} em={-1} t={t} y={Y_GANCHO} max={G_MAX} min={G_MIN} /> : n === 22 ? <Topo texto={GANCHO} em={B.s22.gancho} t={t} y={Y_GANCHO} max={G_MAX} min={G_MIN} q={4} /> : null; };
/** legenda karaokê (createTikTokStyleCaptions dentro de LegendaPalavra): palavra falada em manteiga, contorno marrom.
 * Nos closes de rosto ela desce (abaixo da boca). Nos 3 últimos quadros já está no estado do frame 0 (loop). */
const LOOP_LEGENDA = 3;
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={3} cor={MANT} corBase="#FFFFFF" corContorno={PALITO.traco} fonte={FONTE_NANQUIM} peso={700} tamanho={82} tamanhoMin={76} yCentro={yLegenda(f)} ritmo="aviso" />; };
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
    blocosDaVoz(VOZ_LEGENDA, 3).forEach((b) => {
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 76, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 76 px`);
    });
    if (erros.length) throw new Error("Textos reprovados na validação: " + erros.join(" · "));
  }, [pronto]);
};

export const VideoSonecaV3: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: "#1A110A" }}>
      <Quadro />
      <Gancho />
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("soneca3/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("soneca3/voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

const Capa: React.FC<{ texto: string; y?: number; children: React.ReactNode }> = ({ texto, y = Y_GANCHO, children }) => (
  <AbsoluteFill style={{ backgroundColor: "#1A110A" }}>{children}<Topo texto={texto} em={-1} t={0} y={y} max={130} min={G_MIN} /></AbsoluteFill>
);
/** capa 1 = o frame 0: o rosto destruído do Palito em close extremo */
export const CapaSonecaV31: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#1A110A" }}><CenaCapa1 /><Topo texto={GANCHO} em={-1} t={0} y={Y_GANCHO} max={G_MAX} min={G_MIN} /></AbsoluteFill>;
/** capa 2: a régua ocupando o quadro — 20 MIN e 90 MIN com visto, o meio índigo com X coral, o Palito descansado */
export const CapaSonecaV32: React.FC = () => <Capa texto="20 OU 90 MIN"><CenaCapa2 /></Capa>;
/** capa 3: tela dividida — o Palito de olhos arregalados na cama e a bolinha-cérebro presa no degrau índigo */
export const CapaSonecaV33: React.FC = () => <Capa texto="SEU CÉREBRO FICOU LÁ" y={836}><CenaCapa3 /></Capa>;
