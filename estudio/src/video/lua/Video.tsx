// Short da Lua v2 (roteiro refeito pelo Studio, sem personagem; 1080x1920, 30 fps), feito pela skill
// .claude/skills/edicao-shorts-dark: narração linha a linha em <Sequence> (início = fim da anterior + pausa de até
// 190 ms), trilha de fundo sem letra e sem silêncio absoluto (-20 dB da voz sob a fala), SFX nos cortes, nos números, na
// água, no chão, na Lua rachando e no anel, legendas frase a frase.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { fontes } from "../../fontes";
import { CENAS, Gancho } from "./cenas";
import { Legendas } from "./legendas";
import { COR } from "./tema";
import { DURACAO, L, LINHAS, P, falaAtiva } from "./tempo";

export const FIM = DURACAO;
// Os wav (voz, música, SFX) são mono e a saída é estéreo: cada canal recebe o sinal inteiro (+3 dB na medição).
// −3 dB em tudo deixa a voz em −14 LUFS no arquivo final (medido no estéreo).
const GANHO = 0.708;
const useFontes = () => {
  const [h] = React.useState(() => delayRender("fontes"));
  React.useEffect(() => { fontes.then(() => continueRender(h)); }, [h]);
};

// SFX (os mesmos sons sintetizados da Lua, em public/sfx/lua): boom no frame 0; whoosh nos cortes; tick nos números e
// em cada etapa da Lua crescendo; mar subindo; estalo e tremor no chão; vulcão; baixo crescente com a Lua enorme;
// estalo da Lua; estilhaço; hit e brilho no anel. Todos baixos sob a voz.
const CORTES = [L(1), L(2), L(4), L(5), L(7), P(8, "vulcão"), L(9), L(10), L(11), L(13)];
const SFX: { f: number; som: string; vol: number }[] = [
  { f: 0, som: "boom", vol: 0.45 },
  ...CORTES.map((c) => ({ f: Math.max(1, c - 4), som: "whoosh", vol: 0.38 })),
  ...[P(1, "quatrocentos"), P(2, "aproximar"), P(3, "fica"), P(3, "céu"), P(4, "oito"), L(6)].map((f) => ({ f, som: "tick", vol: 0.42 })),
  { f: P(4, "oito") - 4, som: "onda", vol: 0.28 },
  { f: P(5, "entra", 0), som: "onda", vol: 0.24 },
  { f: P(5, "entra", 1), som: "onda", vol: 0.2 },
  { f: P(7, "chão"), som: "racha", vol: 0.4 },
  { f: L(8), som: "tremor", vol: 0.4 },
  { f: P(8, "vulcão"), som: "boom", vol: 0.28 },
  { f: L(9), som: "grave", vol: 0.38 },
  { f: P(10, "forte"), som: "racha", vol: 0.38 },
  { f: P(11, "racha"), som: "estilhaco", vol: 0.4 },
  { f: P(11, "anel"), som: "hit", vol: 0.45 },
  { f: P(11, "anel"), som: "anel", vol: 0.32 },
];
// trilha: 0,10 sob a fala (-20 dB da voz) e 0,16 nas pausas; nunca some (sem drop: nada de silêncio absoluto)
const volumeMusica = (f: number) => 0.16 - (0.16 - 0.1) * falaAtiva(f);

const Quadro: React.FC = () => {
  const f = useCurrentFrame();
  const c = CENAS.find((x) => f >= x.de && f < x.ate) ?? CENAS[CENAS.length - 1];
  return (
    <svg width={1080} height={1920}>
      <c.C f={f} />
      <Legendas />
    </svg>
  );
};

export const VideoLua2: React.FC = () => {
  useFontes();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.preto }}>
      <Quadro />
      {LINHAS.map((l) => (
        <Sequence key={l.id} name={`fala ${l.id}`} from={L(l.id)} layout="none">
          <Audio src={staticFile(l.arquivo)} volume={GANHO} />
        </Sequence>
      ))}
      <Audio src={staticFile("musica/lua2-trilha.wav")} volume={(f) => GANHO * volumeMusica(f)} />
      {SFX.map((s, i) => (
        <Sequence key={i} name={`sfx ${s.som}`} from={s.f} layout="none">
          <Audio src={staticFile(`sfx/lua/${s.som}.wav`)} volume={GANHO * s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** capa fixa: a mesma composição do frame 0 */
export const CapaLua2: React.FC = () => {
  useFontes();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.preto }}>
      <svg width={1080} height={1920}><Gancho t={0} /></svg>
    </AbsoluteFill>
  );
};
