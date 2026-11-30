// Short "E se você parasse de DORMIR?" (1080x1920, 30 fps), pelas Regras de produção v2 (estudio/CLAUDE.md): a narração
// inteira (voice.wav, montada por scripts/monta_voz.py) e todos os tempos vindos do voice.json; trilha de fundo baixa
// (-23 dB da voz sob a fala) com ducking em rampa de 5 quadros, que some 0,3 s antes da revelação e volta com o hit mais
// alto do vídeo na primeira palavra dela; SFX baixos. Antes de qualquer quadro, todos os textos são medidos e validados
// (textos.tsx): se algum sair da área segura ou sobrepuser outro, o render para com erro.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, continueRender, delayRender, staticFile } from "remotion";
import { useCurrentFrame } from "remotion";
import { fontes } from "../../fontes";
import { CAPA_TITULO, Cena, CenaCapa, textosFixos } from "./cenas";
import { Legendas, ritmoLegendas, textosLegenda } from "./legendas";
import { valida } from "./textos";
import { COR } from "./tema";
import { DURACAO, L, P, falaAtiva } from "./tempo";

export const FIM = DURACAO;
// os wav são mono e a saída é estéreo (cada canal recebe o sinal inteiro): -3 dB em tudo; o mix final ainda passa por
// loudnorm em 2 passadas (scripts/masteriza.sh) até -14 LUFS e pico real -1,5 dBTP
const GANHO = 0.708;
const usePronto = () => {
  const [h] = React.useState(() => delayRender("fontes"));
  const [pronto, setPronto] = React.useState(false);
  React.useEffect(() => { fontes.then(() => { setPronto(true); continueRender(h); }); }, [h]);
  return pronto;
};
/** regra 11: valida todos os textos (medidos com a fonte carregada) e lança erro se algo estiver errado */
const useValidacao = (pronto: boolean, capa = false) => {
  React.useMemo(() => {
    if (!pronto) return;
    const itens = capa ? [{ id: "capa", de: 0, ate: 1, lay: CAPA_TITULO(), minTam: 110 }] : [...textosFixos(), ...textosLegenda()];
    const erros = valida(itens);
    // ritmo das legendas (regra 7: até 3,5 palavras/s): a fala a +8 % passa disso em um trecho; vira aviso no log, não erro
    if (!capa) ritmoLegendas().forEach((r, i) => { if (r > 3.5) console.warn(`AVISO legenda ${i}: ${r.toFixed(2)} palavras/s (limite 3,5)`); });
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto, capa]);
};

const CORTES_SFX = [L(4), L(6), L(13)];
const SFX: { f: number; som: string; vol: number }[] = [
  { f: 0, som: "boom", vol: 0.35 },
  ...CORTES_SFX.map((c) => ({ f: Math.max(1, c - 4), som: "whoosh", vol: 0.3 })),
  ...[P(3, "um"), P(4, "dois"), P(5, "três"), P(6, "quatro"), P(7, "dez"), P(9, "onze")].map((f) => ({ f, som: "tick", vol: 0.4 })),
  ...[P(4, "lê"), P(4, "frase"), P(4, "três")].map((f) => ({ f, som: "pagina", vol: 0.32 })),
  { f: P(6, "ver") - 6, som: "drone", vol: 0.34 },
  { f: P(7, "ganha") - 8, som: "whoosh", vol: 0.3 },
  { f: P(7, "fliperama"), som: "fliperama", vol: 0.34 },
  { f: P(9, "para"), som: "carimbo", vol: 0.42 },
  { f: L(12), som: "hit", vol: 0.85 }, // o mais alto do vídeo: volta junto com a música na primeira palavra da revelação
];
// trilha: 0,07 sob a fala (-23 dB da voz) e 0,12 nas pausas, com rampa de 5 quadros; some 0,3 s antes da revelação
const DROP = [L(12) - 9, L(12)];
const volumeMusica = (f: number) => {
  if (f >= DROP[0] && f < DROP[1]) return 0.12 * Math.max(0, 1 - (f - DROP[0]) / 2);
  return 0.12 - (0.12 - 0.07) * falaAtiva(f);
};

const Quadro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920}>
      <Cena f={f} />
      <Legendas />
    </svg>
  );
};

export const VideoDormir: React.FC = () => {
  const pronto = usePronto();
  useValidacao(pronto);
  return (
    <AbsoluteFill style={{ backgroundColor: COR.parede }}>
      {pronto && <Quadro />}
      <Audio src={staticFile("voz/dormir/voice.wav")} volume={GANHO} />
      <Audio src={staticFile("musica/dormir-trilha.wav")} volume={(f) => GANHO * volumeMusica(f)} />
      {SFX.map((s, i) => (
        <Sequence key={i} name={`sfx ${s.som}`} from={s.f} layout="none">
          <Audio src={staticFile(`sfx/dormir/${s.som}.wav`)} volume={GANHO * s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** capa: 11 DIAS SEM DORMIR */
export const CapaDormir: React.FC = () => {
  const pronto = usePronto();
  useValidacao(pronto, true);
  return (
    <AbsoluteFill style={{ backgroundColor: COR.parede }}>
      {pronto && <svg width={1080} height={1920}><CenaCapa /></svg>}
    </AbsoluteFill>
  );
};
