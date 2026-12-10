// Short "roer unha" — "Roer unha faz mal pra você?" (1080x1920, 60 fps, 2670 quadros = 44,500 s).
// 19 planos, 18 cortes duros (tempo.ts → CORTES) e 7 transições de câmera 3D contínuas (T1–T7). Quadro 0 = close
// extremo do Palito (E1 ROENDO) com a unha do polegar entre os dentes, quarto em bokeh e 6 micróbios na frente da lente +
// gancho cheio + 1ª palavra da legenda acesa. Loop: a S19 termina na cena do rosto em f − 2669 (o quadro 2669 É o
// quadro 0); a legenda dos quadros 2664–2669 fica no estado do quadro 0. SEM CTA. ÁUDIO: caixinhas de música + SFX
// gravados (scripts/som_roerunha.py); a narração NÃO está no repositório: o stem sai sem voz.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, staticFile, useCurrentFrame } from "remotion";
import { LegendaPalavra, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { PALITO } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CU } from "../../kit/unha/base";
import { Topo } from "./desenho";
import { RostoCena, S01, S02, S03, S04, S05, S06, S07, S08, S09 } from "./cenas";
import { Capa2Cena, Capa3Cena, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19 } from "./cenas2";
import { B, DURACAO, EVENTOS, FPS, GANCHO, NP, TS, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log("[roerunha] narração no mix: NÃO (só trilha + SFX)\n[roerunha] densidade de eventos\n" + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<number, React.FC> = { 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10, 11: S11, 12: S12, 13: S13, 14: S14, 15: S15, 16: S16, 17: S17, 18: S18, 19: S19 };
const MAXP = 2, LOOP_LEGENDA = 6;
const Quadro: React.FC = () => { const C = PLANO[planoEm(useCurrentFrame())]; return <C />; };
/** o gancho: cheio no quadro 0 durante a S01; volta na S19 (scale 0,9→1 em 12 quadros) em 43,60 s */
const Gancho: React.FC = () => { const f = useCurrentFrame(), t = f / FPS, n = planoEm(f); return n === 1 ? <Topo linhas={GANCHO} em={-1} t={t} /> : n === 19 ? <Topo linhas={GANCHO} em={B.s19.gancho} t={t} q={12} /> : null; };
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={MAXP} cor={CU.mant} corBase="#FFFFFF" corContorno={PALITO.traco} fonte={FONTE_NANQUIM} peso={700} tamanho={84} tamanhoMin={76} yCentro={yLegenda(f)} ritmo="aviso" />; };
const Legenda: React.FC = () => (useCurrentFrame() >= DURACAO - LOOP_LEGENDA ? <Freeze frame={0}><LegendaViva /></Freeze> : <LegendaViva />);

const useValidacao = () => {
  const pronto = useFontesProntas();
  React.useMemo(() => {
    if (!pronto) return;
    validarVoz(VOZ, 0.3, Infinity);
    const erros: string[] = [];
    if (VOZ_LEGENDA[0].palavras[0].t0 > 1 / FPS) erros.push("a primeira palavra da legenda não cai no quadro 0");
    if (Math.abs(TS(NP + 1) - DURACAO / FPS) > 1e-9) erros.push("a duração não fecha com os planos");
    if (VOZ[VOZ.length - 1].t1 > DURACAO / FPS) erros.push("a última fala passa do fim do vídeo");
    blocosDaVoz(VOZ_LEGENDA, MAXP).forEach((b) => {
      if (b.tokens.filter((k) => k.text.trim()).length > 2) erros.push("bloco de legenda com mais de 2 palavras");
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 76, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 76 px`);
    });
    if (erros.length) throw new Error("Textos reprovados na validação: " + erros.join(" · "));
  }, [pronto]);
};

export const VideoRoerUnha: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: CU.fundo }}>
      <Quadro />
      <Gancho />
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("roerunha/trilha.wav")} /> : null}
    </AbsoluteFill>
  );
};
const Capa: React.FC<{ linhas: [string, string]; children: React.ReactNode }> = ({ linhas, children }) => (<AbsoluteFill style={{ backgroundColor: CU.fundo }}>{children}<Topo linhas={linhas} em={-1} t={0} /></AbsoluteFill>);
/** capa 1 = o quadro 0 + gancho */
export const CapaRoerUnha1: React.FC = () => <Capa linhas={GANCHO}><RostoCena f={0} /></Capa>;
/** capa 2: os três potes (dois cheios de micróbios, um limpo) em três quartos */
export const CapaRoerUnha2: React.FC = () => <Capa linhas={["2 DE CADA 3", "TÊM BACTÉRIA"]}><Capa2Cena /></Capa>;
/** capa 3: o dente mordendo a unha com a lasca voando */
export const CapaRoerUnha3: React.FC = () => <Capa linhas={["SUA MÃO", "VAI SOZINHA"]}><Capa3Cena /></Capa>;
