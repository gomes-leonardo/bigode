// Short "E se o SOL explodisse?" (1080x1920, 30 fps) pelas Regras de produção v2 + Kit de cenas (estudio/CLAUDE.md).
// Voz Thalita (voice.wav) e todos os tempos do voice.json via kit/lib/voz.ts (tempo.ts). Constante: cronômetro no
// canto superior direito o vídeo inteiro (laranja-ouro, a cor reservada, só nele e no Sol). Trilha baixa com ducking
// em rampa de 5 quadros, some 0,3 s antes da revelação e volta com o hit mais alto no "O" da revelação.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cronometro, FONTE_KIT, LegendaPalavra, PESO_TITULO, SEGURO, SeloSegue, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas } from "../../kit";
import { larguraTexto } from "../../kit/lib/texto";
import { measureText } from "@remotion/layout-utils";
import {
  CINZA_TEXTO, ROTULOS, CenaBalanca, CenaCapa, CenaCelular, CenaCeu, CenaFrame0, CenaLoop, CenaLuz, CenaMao, CenaPreto, CenaRevelacao, CenaRua, CenaXicara, SOL,
} from "./cenas";
import {
  APAGAO, BALANCA, CORTE, COTIDIANO, DURACAO, ESTOUROS, EVENTOS, LUZ, MAO, MARCAS_CRONO, QUEDAS, REBOBINA, REV, T_APAGA, VOZ, fr, voz,
} from "./tempo";

export const FIM = DURACAO;
const GANHO = 0.708; // wav mono numa saída estéreo; o mix final passa por loudnorm em 2 passadas (scripts/masteriza.sh)

// densidade (lib/densidade.ts): reporta no log do render/still, sem lançar erro
const DENSIDADE = contarEventos(EVENTOS, 10, DURACAO / 30, false);
console.log("[sol] densidade de eventos\n" + resumoDensidade(DENSIDADE));

const CENAS: { de: number; C: React.FC }[] = [
  { de: 0, C: CenaFrame0 },
  { de: CORTE.luz, C: CenaLuz },
  { de: CORTE.rua, C: CenaRua },
  { de: CORTE.xicara, C: CenaXicara },
  { de: CORTE.celular, C: CenaCelular },
  { de: CORTE.mao, C: () => <CenaMao /> },
  { de: CORTE.ceu, C: CenaCeu },
  { de: CORTE.apagao, C: () => <CenaMao apagao /> },
  { de: CORTE.preto, C: CenaPreto },
  { de: CORTE.balanca, C: CenaBalanca },
  { de: CORTE.revelacao, C: CenaRevelacao },
  { de: CORTE.loop, C: CenaLoop },
];
// a cena "rebobina" (linha 6) continua o preto do apagão: mesma CenaPreto desde o "apaga"
const cenaEm = (f: number) => {
  let k = 0;
  CENAS.forEach((c, i) => { if (f >= fr(c.de)) k = i; });
  return CENAS[k];
};

const Quadro: React.FC = () => {
  const f = useCurrentFrame();
  const { C } = cenaEm(f);
  return <C />;
};

// SFX: todos presos ao voice.json; o hit da revelação é o mais alto
const SFX: { t: number; som: string; vol: number }[] = [
  { t: 0, som: "boom", vol: 0.5 },
  ...ESTOUROS.filter((t) => t > 0).map((t) => ({ t, som: "estouro", vol: 0.26 })),
  { t: CORTE.luz, som: "whoosh", vol: 0.3 },
  { t: LUZ.rotulo, som: "tick", vol: 0.3 },
  { t: LUZ.sai, som: "luz", vol: 0.32 },
  { t: LUZ.chega, som: "pim", vol: 0.34 },
  { t: CORTE.rua, som: "whoosh", vol: 0.26 },
  { t: CORTE.xicara, som: "tick", vol: 0.3 },
  { t: CORTE.celular, som: "tick", vol: 0.3 },
  { t: COTIDIANO.tela, som: "pim", vol: 0.2 },
  { t: COTIDIANO.sino, som: "tick", vol: 0.32 },
  { t: CORTE.mao, som: "whoosh", vol: 0.26 },
  { t: MAO.punch, som: "tick", vol: 0.34 },
  { t: CORTE.ceu, som: "whoosh", vol: 0.22 },
  { t: CORTE.apagao, som: "whoosh", vol: 0.24 },
  { t: APAGAO.someSombra, som: "whoosh", vol: 0.2 },
  { t: T_APAGA, som: "apaga", vol: 0.55 },
  { t: REBOBINA.de, som: "rebobina", vol: 0.42 },
  { t: REBOBINA.a, som: "tick", vol: 0.4 },
  { t: CORTE.balanca, som: "whoosh", vol: 0.26 },
  ...QUEDAS.map((t) => ({ t, som: "toc", vol: 0.32 })),
  { t: BALANCA.pende, som: "range", vol: 0.45 },
  { t: REV.inicio, som: "hit", vol: 0.9 },
  { t: REV.mercurio, som: "engole", vol: 0.34 },
  { t: REV.explodir, som: "estouro", vol: 0.26 },
  { t: REV.venus, som: "engole", vol: 0.38 },
  { t: REV.terra, som: "engole", vol: 0.5 },
  { t: REV.brasa, som: "encolhe", vol: 0.4 },
  { t: CORTE.loop, som: "whoosh", vol: 0.24 },
];
/** 0..1 enquanto alguém fala, com rampas de 5 quadros (regra 8) */
const falaAtiva = (f: number) => {
  const R = 5;
  let v = 0;
  for (const l of VOZ) {
    const a = fr(l.t0), b = fr(l.t1);
    if (f >= a - R && f <= b + R) v = Math.max(v, Math.min(1, (f - (a - R)) / R, (b + R - f) / R));
  }
  return v;
};
// trilha: 0,07 sob a fala (≈ −23 dB da voz) e 0,12 nas pausas; some 0,3 s antes da revelação (rampa de 2 quadros)
const DROP = [fr(REV.inicio) - 9, fr(REV.inicio)];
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
    // legenda: cada bloco tem que caber a >= 50 px na largura segura (com a folga do destaque 1,1x e o padding)
    blocosDaVoz(VOZ).forEach((b) => {
      const txt = b.tokens.map((k) => k.text).join("");
      const w = larguraTexto(txt, { fontSize: 50, fontWeight: PESO_TITULO }) * 1.1 + 40;
      if (w > SEGURO.x1 - SEGURO.x0) erros.push(`legenda "${txt}" ${Math.round(w)} px a 50 px`);
    });
    Object.values(ROTULOS).forEach((r) => {
      const w = measureText({ text: r.texto, fontFamily: FONTE_KIT, fontWeight: PESO_TITULO, fontSize: r.tam, validateFontIsLoaded: true }).width;
      const x0 = "alinhar" in r && r.alinhar === "centro" ? r.x - w / 2 : r.x;
      if (x0 < SEGURO.x0 || x0 + w > SEGURO.x1 || r.y < SEGURO.y0 || r.y + r.tam * 1.1 > SEGURO.y1) erros.push(`rótulo "${r.texto}" x ${Math.round(x0)}–${Math.round(x0 + w)}`);
    });
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoSol: React.FC = () => {
  useValidacao();
  return (
  <AbsoluteFill style={{ backgroundColor: "#05060B" }}>
    <Quadro />
    <Cronometro inicio="8:20" marcas={MARCAS_CRONO} de={0} a={T_APAGA} canto="sup-dir" cor={SOL} tamanho={72} congelar={T_APAGA} rebobinar={REBOBINA} />
    <LegendaPalavra palavras={VOZ} cor="#FFFFFF" corBase={CINZA_TEXTO} ritmo="aviso" />
    <SeloSegue t0Ultimalinha={voz.ultimaLinha().t0} duracao={1.5} />
    <Audio src={staticFile("voz/sol/voice.wav")} volume={GANHO} />
    <Audio src={staticFile("musica/sol-trilha.wav")} volume={(f) => GANHO * volumeMusica(f)} />
    {SFX.map((s, i) => (
      <Sequence key={i} name={`sfx ${s.som}`} from={Math.max(0, fr(s.t))} layout="none">
        <Audio src={staticFile(`sfx/sol/${s.som}.wav`)} volume={GANHO * s.vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
  );
};

/** capa: OITO MINUTOS, Sol estourando, cronômetro 8:20 visível */
export const CapaSol: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#05060B" }}>
    <CenaCapa />
    <Cronometro inicio="8:20" de={0} a={1} canto="sup-dir" cor={SOL} tamanho={72} />
  </AbsoluteFill>
);
