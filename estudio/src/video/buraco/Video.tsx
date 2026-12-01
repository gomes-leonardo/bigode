// Short "E se você cavasse um buraco até o OUTRO LADO da Terra?" (1080x1920, 30 fps) pelas Regras de produção v2 +
// Kit de cenas (estudio/CLAUDE.md). Three.js é o padrão: globo, corte transversal, túnel e bocas de buraco em 3D.
// Constante: a pessoa verde-limão no centro exato da tela o vídeo inteiro (a cor reservada só nela). Voz Thalita e
// todos os tempos do voice.json via kit/lib/voz.ts (tempo.ts). Trilha baixa com ducking em rampa de 5 quadros, some
// 0,3 s antes da revelação e volta com o hit mais alto no "Se"; no loop volta ao acorde da abertura.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cronometro, GanchoFrame0, LegendaPalavra, PESO_TITULO, SeloSegue, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import {
  CINZA_TEXTO, CenaCapa, CenaCorte0, CenaCorte2, CenaCorte5, CenaCorte6, CenaGlobo1, CenaLoop, CenaMar7, CenaQuintal, CenaRevelacao, CenaTunel, CenaZoom2, VELOCIMETRO_TEXTO,
} from "./cenas";
import {
  CORTE, DURACAO, EVENTOS, L0, L1, L2, L4, L5, L7, LOOP, MARCAS_CRONO, QUINTAL, REV, T, VEL, VOZ, fr, voz,
} from "./tempo";

export const FIM = DURACAO;
const W6VIRA = voz.t0DaPalavra(6, "vira");
const GANHO = 0.708; // wav mono numa saída estéreo; o mix final passa por loudnorm em 2 passadas (scripts/masteriza.sh)
console.log("[buraco] densidade de eventos\n" + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / 30, false)));

// textos de tela (brancos), todos medidos pelo GanchoFrame0 (≤ 2 linhas, caixa segura) e validados no frame 0
const FUNDO_ESCURO = "rgba(5,6,11,0.9)";
const GANCHO = { texto: "E se você cavasse até o JAPÃO?", tamanhoMax: 110, tamanhoMin: 70 };
const TEXTOS: { texto: string; de: number; ate: number }[] = [
  { texto: "NÃO É A CHINA", de: L1.china, ate: CORTE.corte2 },
  { texto: "MAR DAS FILIPINAS", de: L2.filipinas, ate: CORTE.tunel3 },
  { texto: "8 KM POR SEGUNDO", de: VEL.oito, ate: L4.quarenta },
  { texto: "42 MINUTOS", de: L4.quarenta, ate: CORTE.corte5 },
  { texto: "38 MINUTOS E 11 SEGUNDOS", de: L5.trinta, ate: CORTE.corte6 },
  { texto: "VELOCIDADE ZERO", de: L7.parado, ate: T(8) },
  { texto: "VOCÊ É UM PÊNDULO", de: REV.cai, ate: T(9) },
];
const TAM_TEXTO = { max: 100, min: 60 };

const ganchoEl = (
  <GanchoFrame0 texto={GANCHO.texto} cor="#FFFFFF" corBase={CINZA_TEXTO} y={280} ate={CORTE.corte0} tamanhoMax={GANCHO.tamanhoMax} tamanhoMin={GANCHO.tamanhoMin} fundoCaixa={FUNDO_ESCURO} />
);
const CENAS: { de: number; C: React.FC }[] = [
  { de: 0, C: () => <CenaQuintal gancho={ganchoEl} /> },
  { de: CORTE.corte0, C: CenaCorte0 },
  { de: CORTE.globo1, C: CenaGlobo1 },
  { de: CORTE.corte2, C: CenaCorte2 },
  { de: CORTE.zoom2, C: CenaZoom2 },
  { de: CORTE.tunel3, C: () => <CenaTunel /> },
  { de: CORTE.corte5, C: CenaCorte5 },
  { de: CORTE.corte6, C: CenaCorte6 },
  { de: CORTE.tunel7, C: () => <CenaTunel freando /> },
  { de: CORTE.mar7, C: CenaMar7 },
  { de: CORTE.revelacao, C: CenaRevelacao },
  { de: CORTE.loop, C: CenaLoop },
];
const Quadro: React.FC = () => {
  const f = useCurrentFrame();
  let k = 0;
  CENAS.forEach((c, i) => { if (f >= fr(c.de)) k = i; });
  const { C } = CENAS[k];
  return <C />;
};
const CronometroGrande: React.FC = () => {
  const t = useCurrentFrame() / 30;
  if (t < T(4) || t >= CORTE.corte6) return null;
  return <Cronometro inicio="0:00" fim="42:00" de={T(4)} a={L4.minutos} marcas={MARCAS_CRONO} posicao={{ x: 540, y: 520 }} tamanho={130} cor="#FFFFFF" />;
};

const SFX: { t: number; som: string; vol: number }[] = [
  { t: 0, som: "boom", vol: 0.5 },
  { t: QUINTAL.cava, som: "terra", vol: 0.4 },
  { t: CORTE.corte0, som: "whoosh", vol: 0.3 },
  { t: L0.pula, som: "queda", vol: 0.4 },
  { t: CORTE.globo1, som: "whoosh", vol: 0.26 },
  { t: L1.paulo, som: "pim", vol: 0.25 },
  { t: L1.gira, som: "whoosh", vol: 0.22 },
  { t: L1.china, som: "pim", vol: 0.3 },
  { t: L1.cinza, som: "nao", vol: 0.38 },
  { t: CORTE.corte2, som: "whoosh", vol: 0.26 },
  { t: T(2), som: "acende", vol: 0.32 },
  { t: L2.filipinas, som: "pim", vol: 0.32 },
  { t: CORTE.zoom2, som: "whoosh", vol: 0.24 },
  { t: L2.ilha, som: "tick", vol: 0.3 },
  { t: CORTE.tunel3, som: "queda", vol: 0.38 },
  { t: VEL.oito, som: "tick", vol: 0.4 },
  { t: T(4), som: "tick", vol: 0.3 },
  { t: L4.quarenta, som: "tick", vol: 0.3 },
  { t: L4.minutos, som: "pim", vol: 0.3 },
  { t: CORTE.corte5, som: "whoosh", vol: 0.26 },
  { t: L5.medindo, som: "whoosh", vol: 0.28 },
  { t: L5.trinta, som: "rola", vol: 0.4 },
  { t: CORTE.corte6, som: "whoosh", vol: 0.26 },
  { t: W6VIRA, som: "inverte", vol: 0.45 },
  { t: CORTE.tunel7, som: "freia", vol: 0.4 },
  { t: CORTE.mar7, som: "mar", vol: 0.45 },
  { t: L7.parado, som: "pim", vol: 0.32 },
  { t: REV.se, som: "hit", vol: 0.9 },
  { t: CORTE.pendulo, som: "whoosh", vol: 0.26 },
  { t: REV.cai, som: "queda", vol: 0.3 },
  { t: CORTE.loop, som: "whoosh", vol: 0.24 },
  { t: LOOP.poeira, som: "terra", vol: 0.28 },
  { t: LOOP.passa, som: "sobe", vol: 0.38 },
];
const falaAtiva = (f: number) => {
  const R = 5;
  let v = 0;
  for (const l of VOZ) {
    const a = fr(l.t0), b = fr(l.t1);
    if (f >= a - R && f <= b + R) v = Math.max(v, Math.min(1, (f - (a - R)) / R, (b + R - f) / R));
  }
  return v;
};
const DROP = [fr(REV.se) - 9, fr(REV.se)];
const volumeMusica = (f: number) => {
  if (f >= DROP[0] && f < DROP[1]) return 0.12 * Math.max(0, 1 - (f - DROP[0]) / 2);
  return 0.12 - (0.12 - 0.07) * falaAtiva(f);
};

/** regra 11: antes de qualquer quadro, mede TODO texto do vídeo e lança erro se algo não couber (vale no frame 0) */
const useValidacao = () => {
  const pronto = useFontesProntas();
  React.useMemo(() => {
    if (!pronto) return;
    const erros: string[] = [];
    blocosDaVoz(VOZ).forEach((b) => {
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 50, fontWeight: PESO_TITULO }) * 1.1 + 40;
      if (w > 880) erros.push(`legenda "${txt}" ${Math.round(w)} px a 50 px`);
    });
    const caixa = 880 - 68;
    [{ texto: GANCHO.texto, min: GANCHO.tamanhoMin }, ...TEXTOS.map((x) => ({ texto: x.texto, min: TAM_TEXTO.min }))].forEach(({ texto, min }) => {
      const q = quebrar(texto.split(" "), caixa, { fontSize: min, fontWeight: PESO_TITULO, letterSpacing: "-0.02em" });
      if (q.linhas.length > 2 || q.larguraMax > caixa) erros.push(`texto de tela "${texto}" não cabe em 2 linhas a ${min}px`);
    });
    const wv = larguraTexto(VELOCIMETRO_TEXTO.amostra, { fontSize: VELOCIMETRO_TEXTO.tam, fontWeight: PESO_TITULO });
    if (wv > VELOCIMETRO_TEXTO.larguraMax || VELOCIMETRO_TEXTO.cx + wv / 2 > 940) erros.push(`velocímetro ${Math.round(wv)} px`);
    // nada encosta: textos de tela (y 280..~500) acima do cronômetro grande (y 520) e da pessoa (y >= 742)
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoBuraco: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060B" }}>
      <Quadro />
      <CronometroGrande />
      {TEXTOS.map((x) => (
        <GanchoFrame0 key={x.texto} texto={x.texto} cor="#FFFFFF" corBase="#FFFFFF" y={280} de={x.de} ate={x.ate} tamanhoMax={TAM_TEXTO.max} tamanhoMin={TAM_TEXTO.min} fundoCaixa={FUNDO_ESCURO} />
      ))}
      <LegendaPalavra palavras={VOZ} cor="#FFFFFF" corBase={CINZA_TEXTO} ritmo="aviso" />
      <SeloSegue t0Ultimalinha={voz.ultimaLinha().t0} duracao={1.5} />
      <Audio src={staticFile("voz/buraco/voice.wav")} volume={GANHO} />
      <Audio src={staticFile("musica/buraco-trilha.wav")} volume={(f) => GANHO * volumeMusica(f)} />
      {SFX.map((s, i) => (
        <Sequence key={i} name={`sfx ${s.som}`} from={Math.max(0, fr(s.t))} layout="none">
          <Audio src={staticFile(`sfx/buraco/${s.som}.wav`)} volume={GANHO * s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** capa: 38 MINUTOS DE QUEDA */
export const CapaBuraco: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#05060B" }}>
    <CenaCapa texto={<GanchoFrame0 texto="38 MINUTOS DE QUEDA" cor="#FFFFFF" corBase="#FFFFFF" y={280} tamanhoMax={130} tamanhoMin={80} fundoCaixa={FUNDO_ESCURO} />} />
  </AbsoluteFill>
);
