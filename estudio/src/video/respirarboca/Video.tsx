// Short "respirar pela boca" — "Respirar pela boca muda o formato do rosto?" (1080x1920, 60 fps, 2100 quadros = 35,000 s).
// 18 planos, 17 cortes duros (tempo.ts → CORTES) e 12 transições de câmera 3D contínuas (T1–T12). Quadro 0 = macro 3D da
// cabeça de vidro em corte (boca entreaberta, língua caída, vão escuro, queixo atrás do contorno menta) + gancho cheio +
// 1ª palavra da legenda acesa. Loop: a S18 termina na cena do gancho em τ = f − 2099 (o quadro 2099 É o quadro 0); a
// legenda dos quadros 2094–2099 fica no estado do quadro 0. SEM CTA. ÁUDIO: trilhas + SFX gravados (scripts/som_respirar.py);
// sem narração (o mux da voz é na box).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, staticFile, useCurrentFrame } from "remotion";
import { LegendaPalavra, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { troca } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CA } from "../../kit/anatomia/base";
import { QuadroFixo, Topo, caixaGancho } from "./comum";
import * as C1 from "./cenas";
import * as C2 from "./cenas2";
import { B, DURACAO, EVENTOS, FPS, GANCHO, NP, QI, TS, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log("[respirar] narração no mix: NÃO (só trilha + SFX)\n[respirar] densidade de eventos\n" + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<number, React.FC> = { 1: C1.S01, 2: C1.S02, 3: C1.S03, 4: C1.S04, 5: C1.S05, 6: C1.S06, 7: C1.S07, 8: C1.S08, 9: C1.S09, 10: C2.S10, 11: C2.S11, 12: C2.S12, 13: C2.S13, 14: C2.S14, 15: C2.S15, 16: C2.S16, 17: C2.S17, 18: C2.S18 };
const MAXP = 2, LOOP_LEGENDA = 6;
/** o único zoom-punch do vídeo: no corte para a S08 (quadro 804), escala 1,10 → 1,00 em 12 quadros */
export const punch = (f: number) => (planoEm(f) === 8 ? 1.1 - 0.1 * troca((f - QI(8)) / FPS, 0, 12 / FPS) : 1);
const Quadro: React.FC = () => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, C = PLANO[planoEm(f)], z = punch(f); return z !== 1 ? <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 1000px" }}><C /></AbsoluteFill> : <C />; };
/** o gancho: cheio no quadro 0 durante a S01; volta na S18 (scale 0,9→1 em 10 quadros), cheio em 33,85 s */
const Gancho: React.FC = () => { const fx = React.useContext(QuadroFixo), fa = useCurrentFrame(), f = fx ?? fa, t = f / FPS, n = planoEm(f); return n === 1 ? <Topo linhas={GANCHO} em={-1} t={t} /> : n === 18 ? <Topo linhas={GANCHO} em={B.s18.abre - 10 / FPS} t={t} q={10} /> : null; };
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={MAXP} cor={CA.mant} corBase="#FFFFFF" corContorno={CA.petroleoE} fonte={FONTE_NANQUIM} peso={700} tamanho={84} tamanhoMin={76} yCentro={yLegenda(f)} ritmo="aviso" />; };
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

export const VideoRespirar: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: CA.petroleo }}>
      <Quadro />
      <Gancho />
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("respirarboca/trilha.wav")} /> : null}
    </AbsoluteFill>
  );
};
/** quadro avulso sem legenda (stills 3D e storyboard de conferência) */
export const QuadroRespirar: React.FC = () => (<AbsoluteFill style={{ backgroundColor: CA.petroleo }}><Quadro /><Gancho /></AbsoluteFill>);
const Capa: React.FC<{ linhas: [string, string]; children: React.ReactNode }> = ({ linhas, children }) => (<AbsoluteFill style={{ backgroundColor: CA.petroleo }}>{children}<Topo linhas={linhas} em={-1} t={0} /></AbsoluteFill>);
/** capa 1 = o quadro 0 + gancho */
export const CapaRespirar1: React.FC = () => <Capa linhas={GANCHO}><QuadroFixo.Provider value={0}><C1.S01 /></QuadroFixo.Provider></Capa>;
/** capa 2: o crânio com a mandíbula girada para trás e o arco coral do ângulo (S08) */
export const CapaRespirar2: React.FC = () => <Capa linhas={["MANDÍBULA GIRA", "PRA TRÁS"]}><QuadroFixo.Provider value={895}><C1.S08 txt={false} /></QuadroFixo.Provider></Capa>;
/** capa 3: a arcada de baixo com os dentes apertados e sobrepostos (S10) */
export const CapaRespirar3: React.FC = () => <Capa linhas={["DENTES SE", "APERTAM"]}><QuadroFixo.Provider value={1100}><C2.S10 txt={false} /></QuadroFixo.Provider></Capa>;
