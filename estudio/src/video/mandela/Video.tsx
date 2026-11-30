// Short "E se a sua MEMÓRIA estivesse mentindo pra você?" (Efeito Mandela; 1080x1920, 30 fps), pelas Regras de produção
// v2 e Regras extras (estudio/CLAUDE.md): narração inteira (voice.wav, voz pt-BR-AntonioNeural só neste vídeo) e todos os
// tempos do voice.json; trilha de fundo baixa (-23 dB da voz sob a fala) com ducking em rampa de 5 quadros, que some 0,3 s
// antes da revelação e volta com o hit mais alto do vídeo em "É"; SFX baixos. Antes de qualquer quadro, todos os textos
// são medidos e validados (textos.tsx): se algum sair da área segura ou sobrepuser outro, o render para com erro.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { fontes } from "../../fontes";
import { CAPA_TITULO, Cena, CenaCapa, ESTALOS, textosFixos } from "./cenas";
import { Legendas, ritmoLegendas, textosLegenda } from "./legendas";
import { valida } from "./textos";
import { COR } from "./tema";
import { DURACAO, L, P, falaAtiva } from "./tempo";

export const FIM = DURACAO;
// wav mono numa saída estéreo: -3 dB em tudo; o mix final ainda passa por loudnorm em 2 passadas (scripts/masteriza.sh)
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
    const itens = capa ? [{ id: "capa", de: 0, ate: 1, lay: CAPA_TITULO(), minTam: 96 }] : [...textosFixos(), ...textosLegenda()];
    const erros = valida(itens);
    // ritmo das legendas (regra 7: até 3,5 palavras/s): passa disso só se a fala a +8 % for mais rápida; vira aviso no log
    if (!capa) ritmoLegendas().forEach((r, i) => { if (r > 3.5) console.warn(`AVISO legenda ${i}: ${r.toFixed(2)} palavras/s (limite 3,5)`); });
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto, capa]);
};

const SFX: { f: number; som: string; vol: number }[] = [
  { f: 0, som: "boom", vol: 0.3 },
  ...[L(2), L(7), L(9), L(13), L(15)].map((c) => ({ f: Math.max(1, c - 4), som: "whoosh", vol: 0.28 })),
  ...[L(2), L(7), P(9, "quarenta")].map((f) => ({ f, som: "tick", vol: 0.38 })),
  { f: L(2) + 4, som: "moedas", vol: 0.28 },
  { f: P(4, "monóculo") + 4, som: "brilho", vol: 0.32 },
  { f: P(5, "nunca"), som: "fumaca", vol: 0.36 },
  { f: P(9, "quarenta") - 2, som: "grade", vol: 0.32 },
  { f: P(10, "detalhe") - 2, som: "marca", vol: 0.38 },
  { f: L(11) - 4, som: "whoosh", vol: 0.22 },
  ...ESTALOS().map((f) => ({ f, som: "estalo", vol: 0.34 })),
  { f: L(14), som: "hit", vol: 0.85 }, // o mais alto do vídeo: volta junto com a música na primeira palavra da revelação
];
// trilha: 0,07 sob a fala (-23 dB da voz) e 0,12 nas pausas, com rampa de 5 quadros; some 0,3 s antes da revelação
const DROP = [L(14) - 9, L(14)];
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

export const VideoMandela: React.FC = () => {
  const pronto = usePronto();
  useValidacao(pronto);
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
      {pronto && <Quadro />}
      <Audio src={staticFile("voz/mandela/voice.wav")} volume={GANHO} />
      <Audio src={staticFile("musica/mandela-trilha.wav")} volume={(f) => GANHO * volumeMusica(f)} />
      {SFX.map((s, i) => (
        <Sequence key={i} name={`sfx ${s.som}`} from={s.f} layout="none">
          <Audio src={staticFile(`sfx/mandela/${s.som}.wav`)} volume={GANHO * s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** capa: O MONÓCULO NUNCA EXISTIU */
export const CapaMandela: React.FC = () => {
  const pronto = usePronto();
  useValidacao(pronto, true);
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
      {pronto && <svg width={1080} height={1920}><CenaCapa /></svg>}
    </AbsoluteFill>
  );
};
