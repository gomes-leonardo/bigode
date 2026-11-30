// Short "E se você pulasse em Saturno?" (1080x1920, 30 fps), feito pela skill .claude/skills/edicao-shorts-dark:
// narração linha a linha em <Sequence> (início = fim da anterior + pausa), música sem letra com ducking e um drop de
// 0,3 s antes da revelação, SFX nos cortes, nos números, na queda, no vento e na revelação, legendas TikTok.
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

// SFX: boom no frame 0; whoosh em cada corte; tick nos números ("quase", "mil e oitocentos"); hit no "Não." e na
// revelação; respingo na banheira; queda e vento nos seus trechos
const CORTES = [L(2), L(3), L(4), L(7), L(9), L(12)];
const SFX: { f: number; som: string; vol: number }[] = [
  { f: 0, som: "boom", vol: 0.45 },
  ...CORTES.map((c) => ({ f: Math.max(1, c - 4), som: "whoosh", vol: 0.45 })),
  ...[P(2, "quase"), P(7, "mil")].map((f) => ({ f, som: "tick", vol: 0.5 })),
  { f: P(3, "banheira"), som: "respingo", vol: 0.55 },
  { f: L(5), som: "hit", vol: 0.6 },
  { f: L(6), som: "queda", vol: 0.5 },
  { f: L(7), som: "vento", vol: 0.5 },
  { f: L(10), som: "hit", vol: 0.6 }, // 0,6: com "Não tem chão" e a música, 0,8 chegava a −1,0 dBTP
];
// música: 0,3 nas pausas e 0,12 sob a fala (ducking); some 0,3 s logo antes da revelação (drop)
const DROP = [L(10) - 9, L(10)];
const volumeMusica = (f: number) => {
  const base = 0.3 - (0.3 - 0.12) * falaAtiva(f);
  const drop = Math.min(1, Math.max(0, (DROP[0] - f) / 2) + Math.max(0, (f - DROP[1] + 1) / 2));
  return base * drop;
};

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

export const VideoSaturno: React.FC = () => {
  useFontes();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.preto }}>
      <Quadro />
      {LINHAS.map((l) => (
        <Sequence key={l.id} name={`fala ${l.id}`} from={L(l.id)} layout="none">
          <Audio src={staticFile(l.arquivo)} volume={GANHO} />
        </Sequence>
      ))}
      <Audio src={staticFile("musica/saturno-trilha.wav")} volume={(f) => GANHO * volumeMusica(f)} />
      {SFX.map((s, i) => (
        <Sequence key={i} name={`sfx ${s.som}`} from={s.f} layout="none">
          <Audio src={staticFile(`sfx/saturno/${s.som}.wav`)} volume={GANHO * s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** capa fixa: a mesma composição do frame 0 */
export const CapaSaturno: React.FC = () => {
  useFontes();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.preto }}>
      <svg width={1080} height={1920}><Gancho t={0} /></svg>
    </AbsoluteFill>
  );
};
