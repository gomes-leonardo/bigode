// <Longo>: composição genérica de capítulo de vídeo longo (1920×1080). Recebe os dados do capítulo (linhas com
// t0/t1) + uma cena por linha → uma <Sequence> por linha (entra 2 quadros antes do t0), legenda por linha, papel
// vivo, trilha com ducking. O número-motivo e o selo de dia são peças que as cenas posicionam.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { measureText } from "@remotion/layout-utils";
import { useFontesProntas } from "../kit";
import { FONTE_NANQUIM } from "../fontes";
import { type CapDados, type LinhaDados, FPS, entrada, milhar, partesLegenda, q, volumeMusica } from "./dados";
import { AMBAR, N, PRETO, rng, sobe } from "./desenho";

export type CenaProps = { f: number; dur: number; t: number; l: LinhaDados; cap: CapDados };
export type CenaFC = React.FC<CenaProps>;
export type Capitulo = CapDados & { cenas: Record<string, CenaFC>; legendaY?: Record<string, number> };

const Ctx = React.createContext<{ cap: CapDados; f: number } | null>(null);
export const useLongo = () => {
  const c = React.useContext(Ctx);
  if (!c) throw new Error("fora de <Longo>");
  return c;
};
/** valor atual do número-motivo e há quantos quadros ele trocou */
export const useNumero = () => {
  const { cap, f } = useLongo();
  let v = cap.numeros[0]?.v ?? 0, desde = 999;
  for (const n of cap.numeros) if (q(n.t) <= f) { v = n.v; desde = f - q(n.t); }
  return { v, desde };
};

/** número-motivo: âmbar, sempre acima e à direita da cabeça; dá um pulo curto a cada troca (tique) */
export const NumeroMotivo: React.FC<{ x: number; y: number; tam?: number; valor?: number | string; cor?: string; borda?: string; ancora?: "esq" | "centro"; rot?: number; op?: number }> = ({ x, y, tam = 120, valor, cor = AMBAR, borda = N.tinta, ancora = "esq", rot = -4, op = 1 }) => {
  const n = useNumero();
  const pulo = valor === undefined ? Math.max(0, 1 - n.desde / 8) ** 2 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: op }}>
      <div style={{ position: "absolute", bottom: 0, left: 0, transform: `translateX(${ancora === "centro" ? "-50%" : "0"}) rotate(${rot}deg) scale(${1 + 0.32 * pulo})`, transformOrigin: ancora === "centro" ? "50% 100%" : "0% 100%", whiteSpace: "nowrap",
        fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: tam, lineHeight: 1, color: cor, WebkitTextStroke: `${Math.max(4, tam * 0.11)}px ${borda}`, paintOrder: "stroke fill" }}>
        {typeof valor === "string" ? valor : milhar(valor ?? n.v)}
      </div>
    </div>
  );
};
/** carimbo "DIA N" (+ número opcional): entra batendo no quadro `em` */
export const SeloDia: React.FC<{ n: number | string; x: number; y: number; f: number; em?: number; tam?: number; numero?: string; rot?: number; cor?: string; fundo?: string; corNumero?: string }> = ({ n, x, y, f, em = 0, tam = 96, numero, rot = -5, cor = N.tinta, fundo = N.papelL, corNumero = AMBAR }) => {
  const k = sobe(f, em, 6);
  if (f < em) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1.7 - 0.7 * k})`, opacity: 0.35 + 0.65 * k, whiteSpace: "nowrap", display: "flex", alignItems: "baseline", gap: tam * 0.26,
        fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: tam, lineHeight: 1, color: cor, background: fundo, border: `${Math.max(5, tam * 0.07)}px solid ${cor}`, borderRadius: tam * 0.1, padding: `${tam * 0.14}px ${tam * 0.3}px ${tam * 0.2}px`, letterSpacing: tam * 0.03 }}>
        <span>DIA {n}</span>
        {numero ? <><span style={{ opacity: 0.6 }}>·</span><span style={{ color: corNumero, WebkitTextStroke: `${tam * 0.09}px ${cor}`, paintOrder: "stroke fill" }}>{numero}</span></> : null}
      </div>
    </div>
  );
};
/** texto de tela (≤ 6 palavras), só nos beats marcados: faixa de papel com letra de tinta */
export const TextoTela: React.FC<{ texto: string; x: number; y: number; f: number; em?: number; tam?: number; cor?: string; fundo?: string; rot?: number }> = ({ texto, x, y, f, em = 0, tam = 84, cor = N.tinta, fundo = N.papelL, rot = 0 }) => {
  if (texto.trim().split(/\s+/).length > 6) throw new Error(`texto de tela com mais de 6 palavras: ${texto}`);
  if (f < em) return null;
  if (measureText({ text: texto, fontFamily: FONTE_NANQUIM, fontWeight: "700", fontSize: tam, letterSpacing: "1px" }).width + tam > 1800) throw new Error(`texto de tela não cabe no quadro: ${texto}`);
  const k = sobe(f, em, 7);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <div style={{ position: "absolute", transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1.25 - 0.25 * k})`, whiteSpace: "nowrap", fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: tam, lineHeight: 1, color: cor, background: fundo,
        border: `${Math.max(4, tam * 0.06)}px solid ${N.tinta}`, borderRadius: 8, padding: `${tam * 0.16}px ${tam * 0.32}px ${tam * 0.22}px`, letterSpacing: 1 }}>{texto}</div>
    </div>
  );
};

/** legenda por linha (não é karaokê): branca, faixa de tinta a 60%, embaixo; linhas longas em duas metades */
export const LegendaLonga: React.FC<{ cap: Capitulo; tam?: number; base?: number; larguraMax?: number }> = ({ cap, tam = 50, base = 1024, larguraMax = 1500 }) => {
  const f = useCurrentFrame(), t = f / FPS;
  const partes = React.useMemo(() => cap.linhas.flatMap((l, i) => {
    if (l.mudo) return [];
    const prox = cap.linhas[i + 1]?.t0 ?? l.t1 + 0.3;
    return partesLegenda(l).map((p, k, a) => ({ ...p, id: l.id, t1: k === a.length - 1 ? Math.min(p.t1 + 0.15, prox - 0.04) : p.t1 }));
  }), [cap]);
  const p = partes.find((x) => t >= x.t0 - 1 / FPS && t < x.t1);
  if (!p) return null;
  const larg = measureText({ text: p.texto, fontFamily: FONTE_NANQUIM, fontWeight: "700", fontSize: tam, letterSpacing: "0.5px" }).width;
  if (larg > larguraMax * 1.9) throw new Error(`legenda não cabe em 2 linhas (${cap.id}/${p.id}): ${p.texto}`);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 1080 - (cap.legendaY?.[p.id] ?? base), display: "flex", justifyContent: "center" }}>
      <div style={{ maxWidth: larguraMax, textAlign: "center", textWrap: "balance" as never, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: tam, lineHeight: 1.22, letterSpacing: 0.5, color: "#FFFFFF",
        background: "rgba(23,16,10,0.6)", padding: "8px 26px 12px", borderRadius: 6 }}>{p.texto}</div>
    </div>
  );
};

/** grão de papel vivo (troca de posição a cada 6 quadros): multiplica no claro, clareia no escuro */
export const PapelVivo: React.FC = () => {
  const f = useCurrentFrame(), r = rng(`g${Math.floor(f / 6)}`);
  const pos = (k: number): React.CSSProperties => ({ position: "absolute", left: -120 + Math.round(r() * 100 * k), top: -90 + Math.round(r() * 80 * k), width: 2160, height: 1260 });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Img src={staticFile("qi/grao-claro.jpg")} style={{ ...pos(1), mixBlendMode: "multiply" }} />
      <Img src={staticFile("qi/grao-escuro.jpg")} style={{ ...pos(1), mixBlendMode: "screen" }} />
      <Img src={staticFile("qi/vinheta.png")} style={{ position: "absolute", inset: 0, width: 1920, height: 1080, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

const COM_VOZ = process.env.REMOTION_COM_VOZ === "1";
/** trilha do capítulo: música com ducking pelas linhas (rampa de 5 quadros), SFX por cima, voz se existir */
export const Trilha: React.FC<{ cap: CapDados }> = ({ cap }) => (
  <>
    <Audio src={staticFile(cap.musica)} volume={(f: number) => volumeMusica(cap, f)} />
    <Audio src={staticFile(cap.efeitos)} />
    {COM_VOZ ? <Audio src={staticFile(cap.voz)} /> : null}
  </>
);
/** cena de silêncio: preto de nanquim, sem legenda (a música some pelos `silencios` do capítulo) */
export const Silencio: CenaFC = () => <AbsoluteFill style={{ background: PRETO }} />;

/** uma linha = uma cena: recebe o quadro local, a duração e o tempo do capítulo */
export const CenaLinha: React.FC<{ cap: Capitulo; i: number }> = ({ cap, i }) => {
  const f = useCurrentFrame(), l = cap.linhas[i], de = entrada(cap, i), Cena = cap.cenas[l.id];
  if (!Cena) throw new Error(`sem cena para ${cap.id}/${l.id}`);
  return <Cena f={f} dur={entrada(cap, i + 1) - de} t={(f + de) / FPS} l={l} cap={cap} />;
};

export const Longo: React.FC<{ cap: Capitulo; som?: boolean }> = ({ cap, som = true }) => {
  const f = useCurrentFrame();
  const pronto = useFontesProntas();
  if (!pronto) return <AbsoluteFill style={{ background: N.papel }} />;
  return (
    <Ctx.Provider value={{ cap, f }}>
      <AbsoluteFill style={{ background: N.papel, overflow: "hidden" }}>
        {cap.linhas.map((l, i) => {
          const de = entrada(cap, i);
          return (
            <Sequence key={l.id} from={de} durationInFrames={entrada(cap, i + 1) - de} name={`${l.id} ${l.texto.slice(0, 28)}`}>
              <AbsoluteFill style={{ overflow: "hidden", background: N.papel }}><CenaLinha cap={cap} i={i} /></AbsoluteFill>
            </Sequence>
          );
        })}
        <PapelVivo />
        <LegendaLonga cap={cap} />
        {som ? <Trilha cap={cap} /> : null}
      </AbsoluteFill>
    </Ctx.Provider>
  );
};
