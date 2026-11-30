// Short da Lua (roteiro novo do Studio; 1080x1920, 30 fps), feito pela skill .claude/skills/edicao-shorts-dark:
// narração linha a linha em <Sequence> (início = fim da anterior + pausa de até 300 ms), música sem letra com ducking e
// um drop de 0,3 s antes da revelação, SFX nos cortes, nos números, no mar, na crosta, na Lua despedaçando e no anel,
// legendas frase a frase.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { fontes } from "../../fontes";
import { CENAS, Gancho } from "./cenas";
import { Legendas } from "./legendas";
import { COR } from "./tema";
import { DURACAO, L, LINHAS, Lfim, P, falaAtiva } from "./tempo";

export const FIM = DURACAO;
// Os wav (voz, música, SFX) são mono e a saída é estéreo: cada canal recebe o sinal inteiro (+3 dB na medição).
// −3 dB em tudo deixa a voz em −14 LUFS no arquivo final (medido no estéreo).
const GANHO = 0.708;
const useFontes = () => {
  const [h] = React.useState(() => delayRender("fontes"));
  React.useEffect(() => { fontes.then(() => continueRender(h)); }, [h]);
};

// SFX: boom no frame 0; whoosh em cada corte; baixo crescente quando a câmera abre na Lua; tick nos números e no
// contador; mar subindo; estalo da crosta e tremor; vulcão; a Lua rachando e despedaçando; hit e brilho no anel; bolhas
const CORTES = [L(1), L(2), L(3), L(4), L(5), L(7), L(9), L(10), L(12), L(14)];
const PICOS = [0, 1, 2, 3].map((i) => P(5, "some") + i * 29);
const SFX: { f: number; som: string; vol: number }[] = [
  { f: 0, som: "boom", vol: 0.45 },
  ...CORTES.map((c) => ({ f: Math.max(1, c - 4), som: "whoosh", vol: 0.4 })),
  { f: 40, som: "grave", vol: 0.4 },
  ...[P(1, "acontecer"), P(3, "metade"), P(3, "oito"), P(9, "dezoito"), ...PICOS.slice(1)].map((f) => ({ f, som: "tick", vol: 0.45 })),
  { f: P(4, "começa"), som: "onda", vol: 0.3 },
  // a primeira onda entra só depois de "Litoral some" (antes ela encobria a fala) e todas ficam baixas sob a voz
  ...PICOS.map((f, i) => ({ f: i ? f - 8 : Lfim(5), som: "onda", vol: i ? 0.2 : 0.28 })),
  { f: P(7, "entorta"), som: "racha", vol: 0.4 },
  { f: L(8), som: "tremor", vol: 0.42 },
  { f: P(8, "vulcão"), som: "boom", vol: 0.3 },
  { f: P(8, "rotina"), som: "tremor", vol: 0.4 },
  { f: P(9, "Terra"), som: "racha", vol: 0.45 },
  { f: P(10, "despedaça"), som: "estilhaco", vol: 0.4 }, // 0,6 chegava a -1,0 dBTP com a voz
  { f: P(11, "anel"), som: "hit", vol: 0.5 },
  { f: P(11, "anel"), som: "anel", vol: 0.35 },
  { f: L(12), som: "bolhas", vol: 0.45 },
  { f: L(13), som: "bolhas", vol: 0.3 },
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

export const VideoLua: React.FC = () => {
  useFontes();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.preto }}>
      <Quadro />
      {LINHAS.map((l) => (
        <Sequence key={l.id} name={`fala ${l.id}`} from={L(l.id)} layout="none">
          <Audio src={staticFile(l.arquivo)} volume={GANHO} />
        </Sequence>
      ))}
      <Audio src={staticFile("musica/lua-trilha.wav")} volume={(f) => GANHO * volumeMusica(f)} />
      {SFX.map((s, i) => (
        <Sequence key={i} name={`sfx ${s.som}`} from={s.f} layout="none">
          <Audio src={staticFile(`sfx/lua/${s.som}.wav`)} volume={GANHO * s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** capa fixa: a mesma composição do frame 0 */
export const CapaLua: React.FC = () => {
  useFontes();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.preto }}>
      <svg width={1080} height={1920}><Gancho t={0} /></svg>
    </AbsoluteFill>
  );
};
