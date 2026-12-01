// Short "buraco v3" — "E se você pulasse num buraco que atravessa a TERRA?" (1080x1920, 30 fps, 1347 quadros).
// A queda de 38 minutos pelas camadas da Terra, em estilo nanquim: fundo 3D toon com contorno sépia e o astronauta
// da ficha v3 (só deste vídeo). Todos os tempos saem de public/buraco-v3/voice.json (tempo.ts).
// ÁUDIO: o stem de música + SFX (scripts/som_buraco_v3.py) entra sempre. A narração do Adriano tem o canal reservado:
// com public/buraco-v3/voz.mp3 no clone, renderize com REMOTION_COM_VOZ=1 e ela entra no mix; sem o mp3, sai sem voz.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Cronometro, EASE_IN_OUT, EASE_OUT_EXPO, GanchoFrame0, LegendaPalavra, NANQUIM as N, blocosDaVoz, contarEventos, resumoDensidade, useFontesProntas, validarVoz } from "../../kit";
import { larguraTexto, quebrar } from "../../kit/lib/texto";
import { FONTE_NANQUIM } from "../../fontes";
import { CenaCapa, P01, P02, P03, P04, P05, P06, P07, P08, P09, P10, P11, P12, P13, P14, P15, P16, P17 } from "./cenas";
import { Regua, Termometro, Velocimetro } from "./instrumentos";
import { CRONO, DURACAO, EVENTOS, FPS, GANCHO, M, PLANOS, TEXTOS, VOZ, kmh, planoEm, temperatura, type IdPlano } from "./tempo";

export const FIM = DURACAO;
const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
console.log(`[buraco3] narração no mix: ${COM_VOZ ? "SIM (voz.mp3)" : "NÃO (só música + SFX)"}\n[buraco3] densidade de eventos\n` + resumoDensidade(contarEventos(EVENTOS, 10, DURACAO / FPS, false)));

const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15, p16: P16, p17: P17 };
const CAIXA = { cor: N.papelL, corBase: N.papelL, fundoCaixa: N.tinta, corContorno: "nenhum", fonte: FONTE_NANQUIM, peso: 700, raio: 8 } as const;
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rampa = (t: number, a: number, b: number, e: (x: number) => number = EASE_IN_OUT) => Math.min(1, Math.max(0, e(Math.min(1, Math.max(0, (t - a) / (b - a))))));
void cl;

const Quadro: React.FC = () => {
  const C = PLANO[planoEm(useCurrentFrame())];
  return <C />;
};
/** y da legenda: 1250 por padrão; desce (dentro da área segura) quando o planeta inteiro ou o capacete dele (de cabeça) está ali */
const yLegenda = (id: IdPlano, t: number) => {
  if (id === "p01" || id === "p02" || id === "p04" || id === "p17" || (id === "p16" && t >= M.planeta)) return 1440;
  if (id === "p03" || id === "p07") return 1425;
  return 1250;
};
const Legenda: React.FC = () => {
  const f = useCurrentFrame();
  return <LegendaPalavra palavras={VOZ} maxPalavras={4} cor={N.ocre} corBase={N.papelL} corContorno={N.tinta} sombra={false} fonte={FONTE_NANQUIM} peso={700} tamanho={80} tamanhoMin={56} yCentro={yLegenda(planoEm(f), f / FPS)} ritmo="aviso" />;
};

/** cronômetro 38:11: grande na L2 (punch-in até os dígitos encherem), depois recua e vira HUD discreto até ele parar */
const HudCronometro: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < PLANOS.p02 || t >= PLANOS.p16) return null;
  const C = { x: 400, y: 622 }, H = { x: 150, y: 512 };
  const enche = rampa(t, M.enche, M.enche + 0.25, EASE_OUT_EXPO), vira = rampa(t, M.minutos, M.minutos + 0.45);
  const escala = 1 + 2.1 * enche * (1 - vira) - 0.58 * vira;
  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: `${C.x}px ${C.y}px`, transform: `translate(${(H.x - C.x) * vira}px, ${(H.y - C.y) * vira}px) scale(${escala})` }}>
      <Cronometro inicio={CRONO.inicio} fim="0:00" de={CRONO.de} a={CRONO.ate} posicao={{ x: C.x, y: C.y - 92 }} tamanho={150} cor={N.tinta} fundo={N.papel} contornoPx={6} raio={8} fonte={FONTE_NANQUIM} peso={700} />
    </div>
  );
};
/** régua (L3), termômetro (L5–L8) e velocímetro (L12 no pico; pequeno na subida; zero no Pacífico) */
const Instrumentos: React.FC = () => {
  const t = useCurrentFrame() / FPS, id = planoEm(useCurrentFrame());
  if (id === "p03") return <Regua p={(t - M.regua) / 2} />;
  if (id === "p05" || id === "p06" || id === "p07" || id === "p08") {
    const salto = id === "p08" ? 1 + 0.22 * rampa(t, M.graus, M.graus + 0.13, EASE_OUT_EXPO) * (1 - rampa(t, M.graus + 0.13, M.graus + 0.6, EASE_OUT_EXPO)) : 1;
    return <Termometro nivel={(temperatura(t) - 600) / 4100} graus={temperatura(t)} quente={t >= M.esquenta ? 1 : 0} escala={(id === "p08" ? 1.08 : 1) * salto} />;
  }
  if (id === "p12") return <Velocimetro cx={540} cy={770} r={225} p={kmh(t) / 28000} valor={kmh(t)} />;
  if (id === "p13" || id === "p14" || id === "p15") return <Velocimetro cx={150} cy={760} r={84} p={kmh(t) / 28000} valor={kmh(t)} unidade={false} />;
  return null;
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
    [{ texto: GANCHO.texto, tam: 96 }, ...TEXTOS.map((x) => ({ texto: x.texto, tam: 110 }))].forEach(({ texto, tam }) => {
      const q = quebrar(texto.split(" "), 880 - 68, { fontSize: tam, fontWeight: 700, letterSpacing: "-0.02em", fontFamily: FONTE_NANQUIM });
      if (q.linhas.length > 2 || q.larguraMax > 880 - 68) erros.push(`texto de tela "${texto}" não cabe em 2 linhas a ${tam}px`);
      if (texto.split(" ").length > 6) erros.push(`texto de tela "${texto}" tem mais de 6 palavras`);
    });
    if (erros.length) throw new Error("Textos reprovados na validação:\n" + erros.join("\n"));
  }, [pronto]);
};

export const VideoBuraco3: React.FC = () => {
  useValidacao();
  return (
    <AbsoluteFill style={{ backgroundColor: N.papel }}>
      <Quadro />
      <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply" }} />
      <Instrumentos />
      <HudCronometro />
      <GanchoFrame0 texto={GANCHO.texto} y={265} ate={GANCHO.ate} tamanhoMax={110} tamanhoMin={96} {...CAIXA} />
      {TEXTOS.map((x) => (
        <GanchoFrame0 key={x.texto} texto={x.texto} y={265} de={x.de} ate={x.ate} tamanhoMax={110} tamanhoMin={110} {...CAIXA} />
      ))}
      <Legenda />
      <Audio src={staticFile("buraco-v3/trilha.wav")} />
      {COM_VOZ ? <Audio src={staticFile("buraco-v3/voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

/** capa: o planeta em corte, túnel aceso, o astronauta na borda + 38 MINUTOS ATÉ O OUTRO LADO */
export const CapaBuraco3: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: N.papel }}>
    <CenaCapa />
    <Img src={staticFile("quesito/papel.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply" }} />
    <GanchoFrame0 texto="38 MINUTOS ATÉ O OUTRO LADO" y={265} tamanhoMax={130} tamanhoMin={96} {...CAIXA} />
  </AbsoluteFill>
);
