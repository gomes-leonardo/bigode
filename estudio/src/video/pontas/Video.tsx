// Short "pontas do cabelo" — "Cortar as pontas faz o cabelo crescer mais rápido?" (1080x1920, 60 fps, 1860 quadros =
// 31,000 s). 15 planos, 14 cortes duros (tempo.ts → CORTES) e 10 transições de câmera 3D contínuas (T1–T10). Quadro 0 =
// macro 3D das lâminas da tesoura fechando sobre a mecha com o fio rachado em Y coral + gancho cheio + 1ª palavra da
// legenda acesa. Loop: a S15 termina na cena do gancho em τ = f − 1859 (o quadro 1859 É o quadro 0); a legenda dos quadros
// 1854–1859 fica no estado do quadro 0. SEM CTA. ÁUDIO: trilhas + SFX gravados (scripts/som_pontas.py); sem narração.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, staticFile, useCurrentFrame } from "remotion";
import { LegendaPalavra, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { troca } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CC } from "../../kit/cabelo/base";
import { QuadroFixo, Topo, caixaGancho } from "./comum";
import * as C1 from "./cenas";
import * as C2 from "./cenas2";
import { B, DURACAO, EVENTOS, FPS, GANCHO, NP, QI, TS, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log("[pontas] narração no mix: NÃO (só trilha + SFX)\n[pontas] densidade de eventos\n" + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<number, React.FC> = { 1: C1.S01, 2: C1.S02, 3: C1.S03, 4: C1.S04, 5: C1.S05, 6: C1.S06, 7: C1.S07, 8: C2.S08, 9: C2.S09, 10: C2.S10, 11: C2.S11, 12: C2.S12, 13: C2.S13, 14: C2.S14, 15: C2.S15 };
const MAXP = 2, LOOP_LEGENDA = 6;
/** o único zoom-punch do vídeo: no corte para a S11 (quadro 1224), escala 1,10 → 1,00 em 12 quadros */
const punch = (f: number) => (planoEm(f) === 11 ? 1.1 - 0.1 * troca((f - QI(11)) / FPS, 0, 12 / FPS) : 1);
const Quadro: React.FC = () => { const f = useCurrentFrame(), C = PLANO[planoEm(f)], z = punch(f); return z !== 1 ? <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 1000px" }}><C /></AbsoluteFill> : <C />; };
/** o gancho: cheio no quadro 0 durante a S01; volta na S15 (scale 0,9→1 em 10 quadros), cheio em 30,75 s */
const Gancho: React.FC = () => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, t = f / FPS, n = planoEm(f); return n === 1 ? <Topo linhas={GANCHO} em={-1} t={t} /> : n === 15 ? <Topo linhas={GANCHO} em={B.s15.gancho - 10 / FPS} t={t} q={10} /> : null; };
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={MAXP} cor={CC.mant} corBase="#FFFFFF" corContorno={CC.traco} fonte={FONTE_NANQUIM} peso={700} tamanho={84} tamanhoMin={76} yCentro={yLegenda(f)} ritmo="aviso" />; };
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
    const g = caixaGancho(GANCHO); if (g.y0 < 260 || g.y1 > 600) erros.push(`gancho fora de y 260–600 (${Math.round(g.y0)}–${Math.round(g.y1)})`);
    blocosDaVoz(VOZ_LEGENDA, MAXP).forEach((b) => {
      if (b.tokens.filter((k) => k.text.trim()).length > 2) erros.push("bloco de legenda com mais de 2 palavras");
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 76, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 76 px`);
    });
    if (erros.length) throw new Error("Textos reprovados na validação: " + erros.join(" · "));
  }, [pronto]);
};

export const VideoPontas: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: CC.petroleoF }}>
      <Quadro />
      <Gancho />
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("pontas/trilha.wav")} /> : null}
    </AbsoluteFill>
  );
};
const Capa: React.FC<{ linhas: [string, string]; children: React.ReactNode }> = ({ linhas, children }) => (<AbsoluteFill style={{ backgroundColor: CC.petroleoF }}>{children}<Topo linhas={linhas} em={-1} t={0} /></AbsoluteFill>);
/** capa 1 = o quadro 0 + gancho */
export const CapaPontas1: React.FC = () => <Capa linhas={GANCHO}><C1.GanchoCena f={0} /></Capa>;
/** capa 2: a ponta dupla com a fenda coral subindo como um zíper (S09) */
export const CapaPontas2: React.FC = () => <Capa linhas={["PONTA", "DUPLA"]}><QuadroFixo.Provider value={Math.round((B.s09.sobe + 0.2) * FPS)}><C2.S09 txt={false} /></QuadroFixo.Provider></Capa>;
/** capa 3: o fio quebrando no meio do caminho com o pedaço caindo (S11) */
export const CapaPontas3: React.FC = () => <Capa linhas={["QUEBRA", "NO MEIO"]}><QuadroFixo.Provider value={Math.round((B.s11.quebra + 0.35) * FPS)}><C2.S11 txt={false} /></QuadroFixo.Provider></Capa>;
