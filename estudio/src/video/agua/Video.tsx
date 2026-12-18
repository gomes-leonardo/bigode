// Short "água no ouvido (cotonete)" — "Como tirar a ÁGUA do ouvido do jeito certo?" (1080x1920, 60 fps, 1680 quadros =
// 28,000 s). 11 planos, 10 cortes duros (tempo.ts → CORTES) e 10 transições de câmera 3D contínuas (T1–T10). Quadro 0 =
// o Palito em close com careta de incômodo, o cotonete encostando na entrada da orelha de vidro (contorno coral pulsando)
// + gancho cheio + 1ª palavra acesa. Loop: a S11 termina no estado do quadro 0 (o quadro 1679 É o quadro 0); a legenda
// dos quadros 1674–1679 fica no estado do quadro 0. SEM CTA. variant="tiktok": quadros 0–119 com o texto nativo no
// lugar do gancho grande e o cartão final nos quadros 1590–1679. ÁUDIO: trilha + SFX (sem narração).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, staticFile, useCurrentFrame } from "remotion";
import { LegendaPalavra, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { troca } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CBo } from "../../kit/pele/bolha";
import { CartaoFinalTT, QuadroFixo, TT_CARTAO_Q, TextoNativoTT, Topo, Variante, caixaGancho, golpe } from "./comum";
import * as C1 from "./cenasPalito";
import * as C2 from "./cenas3d";
import { B, BATIDAS, DURACAO, EVENTOS, FPS, GANCHO, NP, QI, TS, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log("[agua] narração no mix: NÃO (só trilha + SFX)\n[agua] densidade de eventos\n" + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<number, React.FC> = { 1: C1.S01, 2: C2.S02, 3: C2.S03, 4: C2.S04, 5: C2.S05, 6: C2.S06, 7: C1.S07, 8: C1.S08, 9: C1.S09, 10: C1.S10, 11: C1.S11 };
const MAXP = 2, LOOP_LEGENDA = 6;
/** o único zoom-punch do vídeo: no corte para a S05 (quadro 627), escala 1,10 → 1,00 em 12 quadros */
export const punch = (f: number) => (planoEm(f) === 5 ? 1.1 - 0.1 * troca((f - QI(5)) / FPS, 0, 12 / FPS) : 1);
/** o respiro de luz das batidas: um brilho frio e macio (6 quadros para subir, 0,4 s para sumir) no centro do quadro;
 *  nenhum nos últimos 0,55 s (o quadro 1679 = o quadro 0 sem brilho) */
export const RESPIRO = BATIDAS.map((b) => b.t).filter((t) => t > 0.02 && t < DURACAO / FPS - 0.55);
export const respiro = (t: number) => Math.min(1, RESPIRO.reduce((s, em) => s + golpe(t, em, 6 / FPS, 0.4), 0));
const Respiro: React.FC<{ f: number }> = ({ f }) => { const a = 0.17 * respiro(f / FPS); return a < 0.002 ? null : <AbsoluteFill style={{ mixBlendMode: "screen", background: `radial-gradient(ellipse 62% 56% at 50% 50%, rgba(200,214,242,${a.toFixed(4)}) 0%, rgba(200,214,242,0) 100%)` }} />; };
const Quadro: React.FC = () => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, C = PLANO[planoEm(f)], z = punch(f); return <>{z !== 1 ? <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 960px" }}><C /></AbsoluteFill> : <C />}<Respiro f={f} /></>; };
/** o gancho: cheio no quadro 0 durante a S01 e de volta no fim da S11 (cheio no 1679). Na versão TikTok o texto nativo
 *  ocupa a S01 inteira e o cartão final ocupa o fim */
const Gancho: React.FC = () => {
  const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, v = React.useContext(Variante), p = planoEm(f);
  if (v === "tiktok" && (p === 1 || f >= TT_CARTAO_Q - 10)) return null;
  if (p === 1) return <Topo linhas={GANCHO} em={-1} t={f / FPS} />;
  if (p === 11) return <Topo linhas={GANCHO} em={B.s11.gancho} t={f / FPS} />;
  return null;
};
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={MAXP} cor={CBo.mant} corBase="#FFFFFF" corContorno={CBo.noiteE} fonte={FONTE_NANQUIM} peso={700} tamanho={84} tamanhoMin={76} yCentro={yLegenda(f)} limiteY1={1610} ritmo="aviso" />; };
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
    if (Math.round(B.s11.gancho * FPS) + 10 > DURACAO - 1) erros.push("o gancho final não termina de entrar até o quadro 1679");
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

export type VideoAguaProps = { variant?: "youtube" | "tiktok" };
export const VideoAgua: React.FC<VideoAguaProps> = ({ variant = "youtube" }) => {
  useValidacao();
  const f = useCurrentFrame();
  return (
    <Variante.Provider value={variant}>
      <AbsoluteFill style={{ backgroundColor: CBo.noite }}>
        <Quadro />
        <Gancho />
        {variant === "tiktok" ? <TextoNativoTT f={f} /> : null}
        <Legenda />
        {variant === "tiktok" ? <CartaoFinalTT f={f} /> : null}
        {TEM_TRILHA ? <Audio src={staticFile("agua/trilha.wav")} /> : null}
      </AbsoluteFill>
    </Variante.Provider>
  );
};
/** quadro avulso sem legenda (stills 3D e storyboard de conferência) */
export const QuadroAgua: React.FC = () => (<AbsoluteFill style={{ backgroundColor: CBo.noite }}><Quadro /><Gancho /></AbsoluteFill>);
const Capa: React.FC<{ linhas: [string, string]; children: React.ReactNode }> = ({ linhas, children }) => (<AbsoluteFill style={{ backgroundColor: CBo.noite }}>{children}<Topo linhas={linhas} em={-1} t={0} /></AbsoluteFill>);
export const CAPA2_Q = 300, CAPA3_Q = 1255;
/** capa 1 = o quadro 0 + gancho */
export const CapaAgua1: React.FC = () => <Capa linhas={GANCHO}><QuadroFixo.Provider value={0}><C1.S01 /></QuadroFixo.Provider></Capa>;
/** capa 2: a água presa pela película no canal (S02) */
export const CapaAgua2: React.FC = () => <Capa linhas={["PRESA PELA", "TENSÃO SUPERFICIAL"]}><QuadroFixo.Provider value={CAPA2_Q}><C2.S02 txt={false} /></QuadroFixo.Provider></Capa>;
/** capa 3: inclina, puxa o lóbulo e a água escorre (S08) */
export const CapaAgua3: React.FC = () => <Capa linhas={["DEIXA", "ESCORRER"]}><QuadroFixo.Provider value={CAPA3_Q}><C1.S08 txt={false} /></QuadroFixo.Provider></Capa>;
