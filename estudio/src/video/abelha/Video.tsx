// Short "abelha" — "Por que a abelha morre depois de picar?" (1080x1920, 60 fps, 1590 quadros = 26,500 s).
// 12 planos, 11 cortes duros (tempo.ts → CORTES) e 9 transições de câmera 3D contínuas (T1–T9). Quadro 0 = macro 3D da
// abelha se arrancando do próprio ferrão (barriga esticada como elástico âmbar com a bolsa violeta dentro, halo coral) +
// gancho cheio + 1ª palavra da legenda acesa. Loop (YouTube): a S12 termina na cena do gancho em τ = f − 1589 (o quadro
// 1589 É o quadro 0); a legenda dos quadros 1584–1589 fica no estado do quadro 0. SEM CTA.
// variant="tiktok": quadros 0–119 com o texto nativo do TikTok no lugar do gancho grande (sai em 12 quadros a partir do
// 120) e o cartão final nos quadros 1500–1589. ÁUDIO: trilhas + SFX gravados (scripts/som_abelha.py); sem narração.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, staticFile, useCurrentFrame } from "remotion";
import { LegendaPalavra, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { troca } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CB } from "../../kit/abelha/base";
import { CartaoFinalTT, QuadroFixo, TextoNativoTT, Topo, Variante, caixaGancho } from "./comum";
import * as C1 from "./cenas";
import * as C2 from "./cenas2";
import { DURACAO, EVENTOS, FPS, GANCHO, NP, QI, TS, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log("[abelha] narração no mix: NÃO (só trilha + SFX)\n[abelha] densidade de eventos\n" + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<number, React.FC> = { 1: C1.S01, 2: C1.S02, 3: C1.S03, 4: C1.S04, 5: C1.S05, 6: C1.S06, 7: C2.S07, 8: C2.S08, 9: C2.S09, 10: C2.S10, 11: C2.S11, 12: C2.S12 };
const MAXP = 2, LOOP_LEGENDA = 6;
/** o único zoom-punch do vídeo: no corte para a S07 (quadro 819), escala 1,10 → 1,00 em 12 quadros */
export const punch = (f: number) => (planoEm(f) === 7 ? 1.1 - 0.1 * troca((f - QI(7)) / FPS, 0, 12 / FPS) : 1);
const Quadro: React.FC = () => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, C = PLANO[planoEm(f)], z = punch(f); return z !== 1 ? <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 1000px" }}><C /></AbsoluteFill> : <C />; };
/** o gancho cheio no quadro 0 durante a S01 (a S12 desenha o dela); na versão TikTok o nativo ocupa os quadros 0–131 */
const Gancho: React.FC = () => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, v = React.useContext(Variante); return planoEm(f) === 1 && v === "youtube" ? <Topo linhas={GANCHO} em={-1} t={f / FPS} /> : null; };
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={MAXP} cor={CB.mant} corBase="#FFFFFF" corContorno={CB.fundoE} fonte={FONTE_NANQUIM} peso={700} tamanho={84} tamanhoMin={76} yCentro={yLegenda(f)} ritmo="aviso" />; };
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

export type VideoAbelhaProps = { variant?: "youtube" | "tiktok" };
export const VideoAbelha: React.FC<VideoAbelhaProps> = ({ variant = "youtube" }) => {
  useValidacao();
  const f = useCurrentFrame();
  return (
    <Variante.Provider value={variant}>
      <AbsoluteFill style={{ backgroundColor: CB.fundo }}>
        <Quadro />
        <Gancho />
        {variant === "tiktok" ? <TextoNativoTT f={f} /> : null}
        <Legenda />
        {variant === "tiktok" ? <CartaoFinalTT f={f} /> : null}
        {TEM_TRILHA ? <Audio src={staticFile("abelha/trilha.wav")} /> : null}
      </AbsoluteFill>
    </Variante.Provider>
  );
};
/** quadro avulso sem legenda (stills 3D e storyboard de conferência) */
export const QuadroAbelha: React.FC = () => (<AbsoluteFill style={{ backgroundColor: CB.fundo }}><Quadro /><Gancho /></AbsoluteFill>);
const Capa: React.FC<{ linhas: [string, string]; children: React.ReactNode }> = ({ linhas, children }) => (<AbsoluteFill style={{ backgroundColor: CB.fundo }}>{children}<Topo linhas={linhas} em={-1} t={0} /></AbsoluteFill>);
/** capa 1 = o quadro 0 + gancho */
export const CapaAbelha1: React.FC = () => <Capa linhas={GANCHO}><QuadroFixo.Provider value={0}><C1.S01 /></QuadroFixo.Provider></Capa>;
/** capa 2: o rasgo (S05), a bolsa violeta e o ferrão cravados na pele e a abelha indo embora */
export const CapaAbelha2: React.FC = () => <Capa linhas={["ARRANCA", "O VENENO"]}><QuadroFixo.Provider value={600}><C1.S05 txt={false} /></QuadroFixo.Provider></Capa>;
/** capa 3: a bolsa de veneno pulsando sozinha na pele (S07) */
export const CapaAbelha3: React.FC = () => <Capa linhas={["CONTINUA", "BOMBEANDO"]}><QuadroFixo.Provider value={935}><C2.S07 txt={false} /></QuadroFixo.Provider></Capa>;
