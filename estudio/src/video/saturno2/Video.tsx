// Short "Você pula em Saturno" v3 (roteiro novo do Studio; 1080x1920, 30 fps), feito pela skill
// .claude/skills/edicao-shorts-dark: narração linha a linha em <Sequence> (início = fim da anterior + pausa de até 300 ms),
// trilha de fundo sem letra e sem silêncio absoluto (-20 dB da voz sob a fala), SFX nos cortes, nos números, no vento,
// na pressão e na revelação, legendas frase a frase.
// v3 (pedido do Studio): as três pausas que soavam como ~1 s caíram para 100 ms, a trilha nova tem corpo nos médios
// (a da v2 sumia no celular), sem o drop (ele deixava 0,3 s de silêncio total) e a banheira entra já no começo da fala.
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

// SFX: boom no frame 0; whoosh em cada corte; assobio de queda quando a câmera abre; tick nos números; rajada de vento;
// ronco grave da pressão; esmagar, derreter e vaporizar; respingo e hit na banheira; o trampolim no pulo do fim
const CORTES = [L(1), L(2), L(4), L(7), L(8), L(9), L(11), L(12), L(13)];
const SFX: { f: number; som: string; vol: number }[] = [
  { f: 0, som: "boom", vol: 0.45 },
  ...CORTES.map((c) => ({ f: Math.max(1, c - 4), som: "whoosh", vol: 0.4 })),
  { f: 38, som: "queda", vol: 0.45 },
  ...[P(2, "quase"), P(3, "quatro"), L(5), L(6), P(7, "vezes"), P(11, "núcleo")].map((f) => ({ f, som: "tick", vol: 0.5 })),
  { f: P(4, "vento"), som: "vento", vol: 0.55 },
  { f: P(8, "passa"), som: "vento", vol: 0.4 },
  { f: L(9), som: "grave", vol: 0.5 },
  { f: P(10, "esmaga"), som: "esmaga", vol: 0.55 },
  { f: P(10, "derrete"), som: "derrete", vol: 0.35 },
  { f: P(10, "vaporiza"), som: "vapor", vol: 0.5 },
  { f: P(12, "banheira"), som: "respingo", vol: 0.55 },
  { f: P(12, "banheira"), som: "hit", vol: 0.55 },
  { f: DURACAO - 12, som: "boing", vol: 0.4 },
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

export const VideoSaturno3: React.FC = () => {
  useFontes();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.preto }}>
      <Quadro />
      {LINHAS.map((l) => (
        <Sequence key={l.id} name={`fala ${l.id}`} from={L(l.id)} layout="none">
          <Audio src={staticFile(l.arquivo)} volume={GANHO} />
        </Sequence>
      ))}
      <Audio src={staticFile("musica/saturno3-trilha.wav")} volume={(f) => GANHO * volumeMusica(f)} />
      {SFX.map((s, i) => (
        <Sequence key={i} name={`sfx ${s.som}`} from={s.f} layout="none">
          <Audio src={staticFile(`sfx/saturno2/${s.som}.wav`)} volume={GANHO * s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** capa fixa: a mesma composição do frame 0 */
export const CapaSaturno3: React.FC = () => {
  useFontes();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.preto }}>
      <svg width={1080} height={1920}><Gancho t={0} /></svg>
    </AbsoluteFill>
  );
};
