// Short "banho quente" — "Seu banho quente está estragando sua pele?" (1080x1920, 60 fps, 2610 quadros = 43,500 s).
// 17 planos, 16 cortes duros (tempo.ts → CORTES) e 7 transições de câmera 3D contínuas (T1–T7). Quadro 0 = close
// extremo do Palito (E1 PELANDO-COÇANDO) com o chuveiro 3D jorrando na frente do rosto + gancho cheio + 1ª palavra da
// legenda acesa. Loop: os últimos quadros da S17 SÃO a S01 em f − 2610 (emenda sem salto); a legenda dos quadros
// 2604–2609 fica no estado do quadro 0. SEM CTA. ÁUDIO: caixinhas de música + SFX gravados (scripts/som_banhoquente.py);
// a narração NÃO está no repositório: o stem sai sem voz (canal reservado: public/banhoquente/voz.mp3 + REMOTION_COM_VOZ=1).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, staticFile, useCurrentFrame } from "remotion";
import { LegendaPalavra, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { PALITO } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { COR } from "../../kit/banho/base";
import { Topo } from "./desenho";
import { S01, S01Cena, S02, S03, S04, S05, S06, S07, S08, S09 } from "./cenas";
import { Capa2Cena, Capa3Cena, S10, S11, S12, S13, S14, S15, S16, S17 } from "./cenas2";
import { B, DURACAO, EVENTOS, FPS, GANCHO, NP, TS, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log(`[banhoquente] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só trilha + SFX)"}\n[banhoquente] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<number, React.FC> = { 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10, 11: S11, 12: S12, 13: S13, 14: S14, 15: S15, 16: S16, 17: S17 };
const MAXP = 2, LOOP_LEGENDA = 6;
const Quadro: React.FC = () => { const C = PLANO[planoEm(useCurrentFrame())]; return <C />; };
/** o gancho: cheio no quadro 0 durante a S01; volta na S17 (scale 0,9→1 em 8 quadros) em 43,30 s */
const Gancho: React.FC = () => { const f = useCurrentFrame(), t = f / FPS, n = planoEm(f); return n === 1 ? <Topo texto={GANCHO} em={-1} t={t} /> : n === 17 ? <Topo texto={GANCHO} em={B.s17.gancho} t={t} q={8} /> : null; };
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={MAXP} cor={COR.mant} corBase="#FFFFFF" corContorno={PALITO.traco} fonte={FONTE_NANQUIM} peso={700} tamanho={84} tamanhoMin={76} yCentro={yLegenda(f)} ritmo="aviso" />; };
const Legenda: React.FC = () => (useCurrentFrame() >= DURACAO - LOOP_LEGENDA ? <Freeze frame={0}><LegendaViva /></Freeze> : <LegendaViva />);

const useValidacao = () => {
  const pronto = useFontesProntas();
  React.useMemo(() => {
    if (!pronto) return;
    validarVoz(VOZ, 0.3, Infinity);
    const erros: string[] = [];
    if (VOZ[0].palavras[0].t0 > 1 / FPS) erros.push("a primeira palavra da narração não cai no quadro 0");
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

export const VideoBanhoQuente: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
      <Quadro />
      <Gancho />
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("banhoquente/trilha.wav")} /> : null}
      {COM_VOZ ? <Audio src={staticFile("banhoquente/voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};
const Capa: React.FC<{ texto: string; children: React.ReactNode }> = ({ texto, children }) => (<AbsoluteFill style={{ backgroundColor: COR.fundo }}>{children}<Topo texto={texto} em={-1} t={0} /></AbsoluteFill>);
/** capa 1 = o quadro 0 + gancho */
export const CapaBanhoQuente1: React.FC = () => <Capa texto={GANCHO}><S01Cena f={0} /></Capa>;
/** capa 2: corte da pele com a capinha fina, esferas azul-céu escapando em fila, jato quente */
export const CapaBanhoQuente2: React.FC = () => <Capa texto="A ÁGUA QUENTE TIRA O ÓLEO"><Capa2Cena /></Capa>;
/** capa 3: os dois mostradores (vermelho com vapor; morno, limpo, menta) */
export const CapaBanhoQuente3: React.FC = () => <Capa texto="MORNA É MELHOR"><Capa3Cena /></Capa>;
