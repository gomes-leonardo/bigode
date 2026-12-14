// Short "espasmo antes de dormir" — "Por que você leva um tranco quando está quase dormindo?" (1080x1920, 60 fps, 1650
// quadros = 27,500 s). 12 planos, 11 cortes duros (tempo.ts → CORTES) e 10 transições de câmera 3D contínuas (T1–T10).
// Quadro 0 = o Palito em close caindo de costas no vazio azul-noite (olhos arregalados, boca em O, tufo em pé), a cama se
// afastando para cima, partículas subindo, o cérebro de vidro com o ponto coral + gancho cheio + 1ª palavra acesa.
// Loop (YouTube): a S12 termina no estado do quadro 0 em τ = f − 1649 (o quadro 1649 É o quadro 0); a legenda dos quadros
// 1644–1649 fica no estado do quadro 0. SEM CTA. variant="tiktok": quadros 0–119 com o texto nativo no lugar do gancho
// grande (sai em 12 quadros a partir do 120) e o cartão final nos quadros 1560–1649. ÁUDIO: trilhas + SFX (sem narração).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, staticFile, useCurrentFrame } from "remotion";
import { LegendaPalavra, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { troca } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CE } from "../../kit/sono/espasmo";
import { CartaoFinalTT, QuadroFixo, TT_CARTAO_Q, TextoNativoTT, Topo, Variante, caixaGancho } from "./comum";
import * as C1 from "./cenas";
import * as C2 from "./cenas2";
import { B, DURACAO, EVENTOS, FPS, GANCHO, NP, QI, TS, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log("[espasmo] narração no mix: NÃO (só trilha + SFX)\n[espasmo] densidade de eventos\n" + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<number, React.FC> = { 1: C1.S01, 2: C1.S02, 3: C2.S03, 4: C2.S04, 5: C2.S05, 6: C2.S06, 7: C2.S07, 8: C2.S08, 9: C2.S09, 10: C2.S10, 11: C1.S11, 12: C1.S12 };
const MAXP = 2, LOOP_LEGENDA = 6;
/** o único zoom-punch do vídeo: no corte para a S08 (quadro 900), escala 1,10 → 1,00 em 12 quadros */
export const punch = (f: number) => (planoEm(f) === 8 ? 1.1 - 0.1 * troca((f - QI(8)) / FPS, 0, 12 / FPS) : 1);
const Quadro: React.FC = () => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, C = PLANO[planoEm(f)], z = punch(f); return z !== 1 ? <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 900px" }}><C /></AbsoluteFill> : <C />; };
/** o gancho: cheio no quadro 0 durante a S01 e de volta na S12 (27,10 s → cheio até o 1649). Na versão TikTok o texto
 *  nativo ocupa a S01 e o cartão final ocupa o fim, então o gancho grande não aparece nesses trechos */
const Gancho: React.FC = () => {
  const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, v = React.useContext(Variante), p = planoEm(f);
  if (v === "tiktok" && (p === 1 || f >= TT_CARTAO_Q - 10)) return null;
  if (p === 1) return <Topo linhas={GANCHO} em={-1} t={f / FPS} />;
  if (p === 12) return <Topo linhas={GANCHO} em={B.s12.gancho} t={f / FPS} />;
  return null;
};
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={MAXP} cor={CE.mant} corBase="#FFFFFF" corContorno={CE.noiteE} fonte={FONTE_NANQUIM} peso={700} tamanho={84} tamanhoMin={76} yCentro={yLegenda(f)} limiteY1={1610} ritmo="aviso" />; };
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

export type VideoEspasmoProps = { variant?: "youtube" | "tiktok" };
export const VideoEspasmo: React.FC<VideoEspasmoProps> = ({ variant = "youtube" }) => {
  useValidacao();
  const f = useCurrentFrame();
  return (
    <Variante.Provider value={variant}>
      <AbsoluteFill style={{ backgroundColor: CE.noite }}>
        <Quadro />
        <Gancho />
        {variant === "tiktok" ? <TextoNativoTT f={f} /> : null}
        <Legenda />
        {variant === "tiktok" ? <CartaoFinalTT f={f} /> : null}
        {TEM_TRILHA ? <Audio src={staticFile("espasmo/trilha.wav")} /> : null}
      </AbsoluteFill>
    </Variante.Provider>
  );
};
/** quadro avulso sem legenda (stills 3D e storyboard de conferência) */
export const QuadroEspasmo: React.FC = () => (<AbsoluteFill style={{ backgroundColor: CE.noite }}><Quadro /><Gancho /></AbsoluteFill>);
const Capa: React.FC<{ linhas: [string, string]; children: React.ReactNode }> = ({ linhas, children }) => (<AbsoluteFill style={{ backgroundColor: CE.noite }}>{children}<Topo linhas={linhas} em={-1} t={0} /></AbsoluteFill>);
/** capa 1 = o quadro 0 + gancho */
export const CapaEspasmo1: React.FC = () => <Capa linhas={GANCHO}><QuadroFixo.Provider value={0}><C1.S01 /></QuadroFixo.Provider></Capa>;
/** capa 2: o sinal amarelo descendo pela coluna até o braço e a perna (S07) */
export const CapaEspasmo2: React.FC = () => <Capa linhas={["DESCE PELA", "COLUNA"]}><QuadroFixo.Provider value={872}><C2.S07 txt={false} /></QuadroFixo.Provider></Capa>;
/** capa 3: o holograma do Palito caindo dentro do tronco encefálico aceso (S05) */
export const CapaEspasmo3: React.FC = () => <Capa linhas={["CONFUNDE", "COM QUEDA"]}><QuadroFixo.Provider value={672}><C2.S05 txt={false} /></QuadroFixo.Provider></Capa>;
