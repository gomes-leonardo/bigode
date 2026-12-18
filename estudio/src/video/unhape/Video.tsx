// Short "unha do pé (unha encravada)" — "Você corta a UNHA do pé do jeito errado?" (1080x1920, 60 fps, 1470 quadros =
// 24,500 s). 10 planos, 9 cortes duros (tempo.ts → CORTES) e 9 transições de câmera 3D contínuas (T1–T9). Quadro 0 = o
// Palito em close, sentado, com o pé descalço levantado: o cortador prateado já corta o canto da unha do dedão em curva,
// o pedacinho salta e as linhas de impacto manteiga saltam do canto; careta de concentração (língua de fora, um olho
// apertado) + gancho cheio + 1ª palavra acesa. Loop: a S10 termina no estado do quadro 0 (o
// quadro 1469 É o quadro 0); a legenda dos quadros 1464–1469 fica no estado do quadro 0. SEM CTA. variant="tiktok":
// quadros 0–119 com o texto nativo no lugar do gancho grande e o cartão final nos quadros 1380–1469. ÁUDIO: trilha + SFX.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, staticFile, useCurrentFrame } from "remotion";
import { LegendaPalavra, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { troca } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CPe as CBr } from "../../kit/unha/pe";
import { CartaoFinalTT, QuadroFixo, TT_CARTAO_Q, TextoNativoTT, Topo, Variante, caixaGancho, golpe } from "./comum";
import * as C1 from "./cenasPalito";
import * as C2 from "./cenas3d";
import { B, BATIDAS, DURACAO, EVENTOS, FPS, GANCHO, NP, QI, TS, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log("[unhape] narração no mix: NÃO (só trilha + SFX)\n[unhape] densidade de eventos\n" + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<number, React.FC> = { 1: C1.S01, 2: C2.S02, 3: C2.S03, 4: C2.S04, 5: C2.S05, 6: C1.S06, 7: C2.S07, 8: C2.S08, 9: C1.S09, 10: C1.S10 };
const MAXP = 2, LOOP_LEGENDA = 6;
/** o único zoom-punch do vídeo: no corte para a S04 (quadro 429 = 7,15 s), escala 1,10 → 1,00 em 12 quadros */
export const punch = (f: number) => (planoEm(f) === 4 ? 1.1 - 0.1 * Math.min(1, troca((f - QI(4)) / FPS, 0, 12 / FPS)) : 1);
/** o respiro de luz das batidas: um brilho frio e macio (10 quadros para subir, 0,4 s para sumir) no centro do quadro;
 *  nenhum nos últimos 0,55 s (o quadro 1469 = o quadro 0 sem brilho) */
export const RESPIRO = BATIDAS.map((b) => b.t).filter((t) => t > 0.02 && t < DURACAO / FPS - 0.55);
export const respiro = (t: number) => Math.min(1, RESPIRO.reduce((s, em) => s + golpe(t, em, 10 / FPS, 0.4), 0));
/** cada batida tem o seu brilho, alternando os lados (batidas próximas não se somam num brilho só, que ficaria parado);
 *  no close (S01, S10) o brilho fica embaixo do rosto, no escuro do corpo e do chão (sobre o rosto claro não muda nada) */
const Respiro: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS, p = planoEm(f), close = p === 1 || p === 10;
  const cam = RESPIRO.map((em, i) => ({ a: 0.22 * golpe(t, em, 10 / FPS, 0.4), i })).filter((x) => x.a > 0.002);
  if (!cam.length) return null;
  const fundo = cam.map(({ a, i }) => { const x = i % 2 ? 34 : 66; return close ? `radial-gradient(ellipse 58% 22% at ${x}% 84%, rgba(200,214,242,${a.toFixed(4)}) 0%, rgba(200,214,242,0) 100%)` : `radial-gradient(ellipse 52% 42% at ${x}% ${i % 4 < 2 ? 46 : 56}%, rgba(200,214,242,${a.toFixed(4)}) 0%, rgba(200,214,242,0) 100%)`; }).join(", ");
  return <AbsoluteFill style={{ mixBlendMode: "screen", background: fundo }} />;
};
const Quadro: React.FC = () => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, C = PLANO[planoEm(f)], z = punch(f); return <>{z !== 1 ? <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 960px" }}><C /></AbsoluteFill> : <C />}<Respiro f={f} /></>; };
/** o gancho: cheio no quadro 0 durante a S01 e de volta no fim da S10 (cheio no 1469). Na versão TikTok o texto nativo
 *  ocupa a S01 inteira e o cartão final ocupa o fim */
const Gancho: React.FC = () => {
  const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, v = React.useContext(Variante), p = planoEm(f);
  if (v === "tiktok" && (p === 1 || f >= TT_CARTAO_Q - 10)) return null;
  if (p === 1) return <Topo linhas={GANCHO} em={-1} t={f / FPS} />;
  if (p === 10) return <Topo linhas={GANCHO} em={B.s10.gancho} t={f / FPS} />;
  return null;
};
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={MAXP} cor={CBr.mant} corBase="#FFFFFF" corContorno={CBr.noiteE} fonte={FONTE_NANQUIM} peso={700} tamanho={84} tamanhoMin={76} yCentro={yLegenda(f)} limiteY1={1610} ritmo="aviso" />; };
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
    if (Math.round(B.s10.gancho * FPS) + 10 > DURACAO - 1) erros.push("o gancho final não termina de entrar até o quadro 1469");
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

export type VideoUnhaPeProps = { variant?: "youtube" | "tiktok" };
export const VideoUnhaPe: React.FC<VideoUnhaPeProps> = ({ variant = "youtube" }) => {
  useValidacao();
  const f = useCurrentFrame();
  return (
    <Variante.Provider value={variant}>
      <AbsoluteFill style={{ backgroundColor: CBr.noite }}>
        <Quadro />
        <Gancho />
        {variant === "tiktok" ? <TextoNativoTT f={f} /> : null}
        <Legenda />
        {variant === "tiktok" ? <CartaoFinalTT f={f} /> : null}
        {TEM_TRILHA ? <Audio src={staticFile("unhape/trilha.wav")} /> : null}
      </AbsoluteFill>
    </Variante.Provider>
  );
};
/** quadro avulso sem legenda (stills 3D e storyboard de conferência) */
export const QuadroUnhaPe: React.FC = () => (<AbsoluteFill style={{ backgroundColor: CBr.noite }}><Quadro /><Gancho /></AbsoluteFill>);
const Capa: React.FC<{ linhas: [string, string]; children: React.ReactNode }> = ({ linhas, children }) => (<AbsoluteFill style={{ backgroundColor: CBr.noite }}>{children}<Topo linhas={linhas} em={-1} t={0} /></AbsoluteFill>);
export const CAPA2_Q = 545, CAPA3_Q = 1230;
/** capa 1 = o quadro 0 + gancho */
export const CapaUnhaPe1: React.FC = () => <Capa linhas={GANCHO}><QuadroFixo.Provider value={0}><C1.S01 /></QuadroFixo.Provider></Capa>;
/** capa 2: a ponta da unha furando a carne da lateral (S04) */
export const CapaUnhaPe2: React.FC = () => <Capa linhas={["COMO UMA", "LÂMINA"]}><QuadroFixo.Provider value={CAPA2_Q}><C2.S04 txt={false} /></QuadroFixo.Provider></Capa>;
/** capa 3: a unha cortada reta com os cantos livres (S08) */
export const CapaUnhaPe3: React.FC = () => <Capa linhas={["CORTE", "RETO"]}><QuadroFixo.Provider value={CAPA3_Q}><C2.S08 txt={false} /></QuadroFixo.Provider></Capa>;
