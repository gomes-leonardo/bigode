// Short "segurar espirro" — "Segurar espirro faz mal?" (1080x1920, 30 fps, 1298 quadros = 43,267 s). Personagem PALITO
// (src/kit/Palito, 2D, com o narizinho desta peça) e o fenômeno em Three.js (cabeça de vidro em perfil, tubos, tímpano).
// POUCOS CORTES: 23 cortes secos (tempo.ts → CORTES); o frescor vem das batidas DENTRO do plano. Frame 0 = close
// extremo do Palito segurando o espirro (E1 SEGURANDO-FORTE) + gancho cheio + primeira palavra da legenda acesa.
// Loop: o último quadro (1297) é a pose EXATA do frame 0; a legenda dos 3 últimos quadros está no estado do frame 0.
// SEM CTA. ÁUDIO: caixinha de música gravada + SFX gravados, sem ambiência (scripts/som_espirro.py). A narração NÃO
// está no repositório: o stem sai sem voz (canal reservado: public/espirro/voz.mp3 + REMOTION_COM_VOZ=1).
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
console.log(`[espirro] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[espirro] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const Y_GANCHO = 268, G_MAX = 128, G_MIN = 110, MAXP = 2;
const Quadro: React.FC = () => { const C = PLANO[planoEm(useCurrentFrame())]; return <C />; };
/** o gancho: cheio no frame 0 (sem fade, sem escala, sem atraso) durante o S01; volta no S24 (scale 0,9→1 em 4 quadros) */
const Gancho: React.FC = () => { const f = useCurrentFrame(), t = f / FPS, n = planoEm(f); return n === 1 ? <Topo texto={GANCHO} em={-1} t={t} y={Y_GANCHO} max={G_MAX} min={G_MIN} /> : n === 24 ? <Topo texto={GANCHO} em={B.s24.gancho} t={t} y={Y_GANCHO} max={G_MAX} min={G_MIN} q={4} /> : null; };
/** legenda karaokê (createTikTokStyleCaptions dentro de LegendaPalavra): 1–2 palavras, palavra falada em manteiga */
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
    if (Math.abs(TS(25) - DURACAO / FPS) > 1e-9) erros.push("a duração não fecha com os planos");
    if (VOZ[VOZ.length - 1].t1 > DURACAO / FPS) erros.push("a última fala passa do fim do vídeo");
    blocosDaVoz(VOZ_LEGENDA, MAXP).forEach((b) => {
      if (b.tokens.filter((k) => k.text.trim()).length > 2) erros.push(`bloco de legenda com mais de 2 palavras`);
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 76, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 76 px`);
    });
    if (erros.length) throw new Error("Textos reprovados na validação: " + erros.join(" · "));
  }, [pronto]);
};

export const VideoEspirro: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: "#1E140D" }}>
      <Quadro />
      <Gancho />
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("espirro/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("espirro/voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

/** capa 1 = o frame 0: o Palito segurando o espirro em close extremo (E1) */
export const CapaEspirro1: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#1E140D" }}><CenaCapa1 /><Topo texto={GANCHO} em={-1} t={0} y={Y_GANCHO} max={G_MAX} min={G_MIN} /></AbsoluteFill>;
/** capa 2: a cabeça de vidro com a bolha pérola inchada, setas coral e o dedo de vidro na narina */
export const CapaEspirro2: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#1E140D" }}><CenaCapa2 /><Topo texto="O AR NÃO TEM PRA ONDE IR" em={-1} t={0} y={Y_GANCHO} max={G_MAX} min={G_MIN} /></AbsoluteFill>;
/** capa 3: o Palito tapando nariz e boca, olhos arregalados, halo coral */
export const CapaEspirro3: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#1E140D" }}><CenaCapa3 /><Topo texto="NUNCA FAÇA ISSO" em={-1} t={0} y={Y_GANCHO} max={G_MAX} min={G_MIN} /></AbsoluteFill>;
