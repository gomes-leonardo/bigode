// Short "terra" — "Já imaginou se a Terra girasse ao contrário?" (1080x1920, 30 fps, 1034 quadros).
// Sem personagem: o globo é a constante no centro; o giro inverte, o modelo de clima roda 7.000 anos, o vento e as
// correntes trocam de lado, e o Saara e a Amazônia trocam de lugar. Tempos de public/terra/voice.json (tempo.ts).
// ÁUDIO: o stem de música + SFX (scripts/som_terra.py) entra sempre. A narração do Adriano tem o canal reservado:
// com public/terra/voz.mp3 no clone, renderize com REMOTION_COM_VOZ=1 e ela entra no mix; sem o mp3, sai sem voz.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GanchoFrame0, LegendaPalavra, NANQUIM as N, Traco, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaCapa, P01, P02, P03, P04, P05, P06, P07, P08, P09, P10, P11, P12, P13, P14, P15 } from "./cenas";
import { BANNER, DURACAO, EVENTOS, FPS, GANCHO, M, PLANOS, TEXTOS, VOZ, anos, planoEm, type IdPlano } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
console.log(`[terra] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só música + SFX)"}\n[terra] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15 };
const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 8 } as const;
const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
/** y da legenda: abaixo do globo (que fica sempre no centro do quadro) */
const yLegenda = (_id: IdPlano) => 1370;
const Legenda: React.FC = () => <LegendaPalavra palavras={VOZ} maxPalavras={4} cor={N.ocre} corBase={N.papelL} corContorno={N.tinta} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={yLegenda(planoEm(useCurrentFrame()))} ritmo="aviso" />;

/** selo de inscrição: uma vez só (L12), ~2 s, canto inferior esquerdo, entra com mola suave e sai suave */
const Banner: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < BANNER.de || t > BANNER.ate) return null;
  const u = Math.min(1, (t - BANNER.de) / 0.36), mola = 1 - Math.exp(-7 * u) * Math.cos(9 * u), sai = Math.min(1, Math.max(0, (BANNER.ate - t) / 0.25)), k = Math.min(mola, 1.08) * sai, bal = Math.sin((t - BANNER.de) * 14) * 9 * Math.max(0, 1 - (t - BANNER.de) / 0.9);
  return (
    <div style={{ position: "absolute", left: 70, top: 1432, opacity: Math.min(1, u * 3) * sai, transform: `translateY(${(1 - Math.min(1, mola)) * 40}px) scale(${0.9 + 0.1 * k})`, transformOrigin: "0 100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 26px 10px 16px", background: N.papelL, border: `6px solid ${N.tinta}`, borderRadius: 40, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: 42, lineHeight: 1, color: N.tinta, letterSpacing: 0.5 }}>
        <svg width={54} height={54} viewBox="0 0 60 60" style={{ transform: `rotate(${bal}deg)`, transformOrigin: "30px 8px", overflow: "visible" }}>
          <path d="M12 42 Q16 36 16 26 Q16 12 30 10 Q44 12 44 26 Q44 36 48 42 Z" fill={N.ocre} /><Traco pts={[[12, 42], [16, 34], [16, 26], [20, 14], [30, 10], [40, 14], [44, 26], [44, 34], [48, 42], [12, 42]]} w={5} seed="sino" suave={false} /><circle cx={30} cy={48} r={5} fill={N.tinta} /><Traco pts={[[30, 10], [30, 4]]} w={5} seed="sino2" />
        </svg>
        <span>Inscreva-se</span>
      </div>
    </div>
  );
};

/** regra 11: gaps da voz ≤ 0,3 s e TODO texto medido antes de qualquer quadro (lança erro no frame 0) */
const useValidacao = () => {
  const pronto = useFontesProntas();
  React.useMemo(() => {
    if (!pronto) return;
    validarVoz(VOZ, 0.3, Infinity);
    const erros: string[] = [];
    blocosDaVoz(VOZ, 4).forEach((b) => {
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 56, fontWeight: 700, fontFamily: FONTE_NANQUIM }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 56 px`);
    });
    [{ texto: GANCHO.texto, tam: 96 }, ...TEXTOS.map((x) => ({ texto: x.texto, tam: 110 })), { texto: "Segue", tam: 110 }].forEach(({ texto, tam }) => {
      const q = quebrar(texto.split(" "), 880 - 68, { fontSize: tam, fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM });
      if (q.linhas.length > 2 || q.larguraMax > 880 - 68) erros.push(`texto de tela "${texto}" não cabe em 2 linhas a ${tam}px`);
      if (texto.split(" ").length > 6) erros.push(`texto de tela "${texto}" tem mais de 6 palavras`);
    });
    const dens = contarEventos(EVENTOS, 10, DURACAO / FPS, false);
    console.log(`[terra] validação: ${erros.length} texto(s) reprovado(s); janelas de densidade: ${JSON.stringify(dens).slice(0, 300)}`);
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoTerra: React.FC = () => {
  useValidacao();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply" }} />
      <GanchoFrame0 texto={GANCHO.texto} y={265} ate={GANCHO.ate} tamanhoMax={110} tamanhoMin={96} {...CAIXA} />
      {TEXTOS.map((x) => <GanchoFrame0 key={x.texto} texto={x.texto} y={265} de={x.de} ate={x.ate} tamanhoMax={110} tamanhoMin={110} {...CAIXA} />)}
      {t >= PLANOS.p05 && t < PLANOS.p06 ? <GanchoFrame0 texto={`${anos(t).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} ANOS`} y={265} tamanhoMax={110} tamanhoMin={110} {...CAIXA} /> : null}
      <GanchoFrame0 texto="Segue" y={265} de={M.mundoFim} tamanhoMax={110} tamanhoMin={110} {...CAIXA} />
      <Banner />
      <Legenda />
      <Audio src={staticFile("terra/trilha.wav")} />
      {COM_VOZ ? <Audio src={staticFile("terra/voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

/** capa: o globo com a seta ao contrário + A TERRA GIRA AO CONTRÁRIO */
export const CapaTerra: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: N.papel }}>
    <CenaCapa />
    <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply" }} />
    <GanchoFrame0 texto="A TERRA GIRA AO CONTRÁRIO" y={265} tamanhoMax={130} tamanhoMin={96} {...CAIXA} />
  </AbsoluteFill>
);
void PLANOS;
