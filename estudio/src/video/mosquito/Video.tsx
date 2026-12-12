// Short "mosquito" — "Por que você não sente o mosquito te picar?" (1080x1920, 60 fps, 1620 quadros = 27,000 s).
// 14 planos, 13 cortes duros (tempo.ts → CORTES) e 8 transições de câmera 3D contínuas (T1–T8). Quadro 0 = macro 3D do
// mosquito pousado na pele em corte, a probóscide afundando + gancho cheio + 1ª palavra da legenda acesa. Loop: a S14
// termina na cena do gancho em τ = f − 1619 (o quadro 1619 É o quadro 0); a legenda dos quadros 1614–1619 fica no estado
// do quadro 0. SEM CTA. ÁUDIO: trilhas + SFX gravados (scripts/som_mosquito.py); a narração NÃO está no repositório.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, staticFile, useCurrentFrame } from "remotion";
import { LegendaPalavra, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { troca } from "../../kit/Palito";
import { larguraTexto } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CM } from "../../kit/mosquito/base";
import { QuadroFixo, Topo, caixaGancho } from "./comum";
import { GanchoCena, S01, S02, S03, S04, S05, S06, S07 } from "./cenas";
import { S08, S09, S10, S11, S12, S13, S14 } from "./cenas2";
import { B, DURACAO, EVENTOS, FPS, GANCHO, NP, QI, TS, VOZ, VOZ_LEGENDA, planoEm, yLegenda } from "./tempo";

export const FIM = DURACAO;
const TEM_TRILHA = process.env.REMOTION_SEM_TRILHA !== "1";
console.log("[mosq] narração no mix: NÃO (só trilha + SFX)\n[mosq] densidade de eventos\n" + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<number, React.FC> = { 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10, 11: S11, 12: S12, 13: S13, 14: S14 };
const MAXP = 2, LOOP_LEGENDA = 6;
/** o único zoom-punch do vídeo: no corte para a S10 (quadro 1038), escala 1,10 → 1,00 em 12 quadros */
const punch = (f: number) => (planoEm(f) === 10 ? 1.1 - 0.1 * troca((f - QI(10)) / FPS, 0, 12 / FPS) : 1);
const Quadro: React.FC = () => { const f = useCurrentFrame(), C = PLANO[planoEm(f)], z = punch(f); return z !== 1 ? <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 1000px" }}><C /></AbsoluteFill> : <C />; };
/** o gancho: cheio no quadro 0 durante a S01; volta na S14 (scale 0,9→1 em 10 quadros), cheio em 26,55 s */
const Gancho: React.FC = () => { const f = useCurrentFrame(), t = f / FPS, n = planoEm(f); return n === 1 ? <Topo linhas={GANCHO} em={-1} t={t} /> : n === 14 ? <Topo linhas={GANCHO} em={B.s14.gancho - 10 / FPS} t={t} q={10} /> : null; };
const LegendaViva: React.FC = () => { const f = useCurrentFrame(); return <LegendaPalavra palavras={VOZ_LEGENDA} maxPalavras={MAXP} cor={CM.mant} corBase="#FFFFFF" corContorno={CM.traco} fonte={FONTE_NANQUIM} peso={700} tamanho={84} tamanhoMin={76} yCentro={yLegenda(f)} ritmo="aviso" />; };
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
    const g = caixaGancho(GANCHO); if (g.y0 < 260 || g.y1 > 620) erros.push(`gancho fora de y 260–620 (${Math.round(g.y0)}–${Math.round(g.y1)})`);
    blocosDaVoz(VOZ_LEGENDA, MAXP).forEach((b) => {
      if (b.tokens.filter((k) => k.text.trim()).length > 2) erros.push("bloco de legenda com mais de 2 palavras");
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 76, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 76 px`);
    });
    if (erros.length) throw new Error("Textos reprovados na validação: " + erros.join(" · "));
  }, [pronto]);
};

export const VideoMosquito: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: CM.petroleoF }}>
      <Quadro />
      <Gancho />
      <Legenda />
      {TEM_TRILHA ? <Audio src={staticFile("mosquito/trilha.wav")} /> : null}
    </AbsoluteFill>
  );
};
const Capa: React.FC<{ linhas: [string, string]; children: React.ReactNode }> = ({ linhas, children }) => (<AbsoluteFill style={{ backgroundColor: CM.petroleoF }}>{children}<Topo linhas={linhas} em={-1} t={0} /></AbsoluteFill>);
/** capa 1 = o quadro 0 + gancho */
export const CapaMosquito1: React.FC = () => <Capa linhas={GANCHO}><GanchoCena f={0} /></Capa>;
/** capa 2: a bainha aberta e as 6 agulhas entrando na pele (S03) */
export const CapaMosquito2: React.FC = () => <Capa linhas={["6", "AGULHAS"]}><QuadroFixo.Provider value={Math.round((B.s03.entram + 0.15) * FPS)}><S03 txt={false} /></QuadroFixo.Provider></Capa>;
/** capa 3: o abdômen cheio e vermelho com o sangue subindo (S07), a cena descida 250 px para o abdômen sair de trás do texto */
export const CapaMosquito3: React.FC = () => <Capa linhas={["ELE BEBE", "SEU SANGUE"]}><AbsoluteFill style={{ transform: "translateY(250px)" }}><QuadroFixo.Provider value={Math.round((B.s07.mais + 0.15) * FPS)}><S07 txt={false} /></QuadroFixo.Provider></AbsoluteFill></Capa>;
