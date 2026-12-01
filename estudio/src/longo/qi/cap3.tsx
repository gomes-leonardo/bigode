// CAP 3 — A conta do corpo (17 linhas). Momento 3D nº 1 (L08–L11): a lâmpada de geladeira → a mesma lâmpada no
// centro de um estádio apagado (pull-out gigante que termina no t0 de "estádio").
import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import { CenaEspaco, EstadioNanquim, LampadaNanquim, camOrbita, type Cam } from "../../kit";
import { Boneco, Peca } from "../Boneco";
import { type Capitulo, type CenaFC, NumeroMotivo, SeloDia, TextoTela } from "../Longo";
import { AMBAR, AMBAR_L, AMBAR_S, Bloco, Camada, Fundo, Hachura, Luz, N, PRETO, Pena, SEPIA, SEPIA_S, Svg, VAIVEM, cam, elipse, lin, pulso, ret, rng, sobe, type Pt } from "../desenho";
import { tPalavra } from "../dados";
import { loc } from "./cap1";
import { CAP3 } from "./dados";
import { Cama, Chao, Janela, Mesa, Rabisco, Relogio } from "./objetos";

const pal = (p: Parameters<CenaFC>[0], w: string) => loc(p, tPalavra(p.l, w));

// ---------- objetos do capítulo ----------
const Cerebro: React.FC<{ x: number; y: number; esc?: number; k?: number; seed?: string }> = ({ x, y, esc = 1, k = 0, seed = "cer" }) => {
  const lobos: Pt[] = [[-150, 10], [-140, -50], [-100, -95], [-40, -112], [30, -110], [95, -90], [140, -45], [152, 5], [130, 45], [80, 62], [30, 58], [0, 80], [-50, 70], [-110, 60]];
  return (
    <g transform={`translate(${x} ${y}) scale(${esc})`}>
      <Bloco pts={[[-30, 60], [4, 60], [14, 150], [-22, 150]]} cor={SEPIA_S} seed={seed + "t"} w={5} />
      <Bloco pts={elipse(-92, 84, 50, 32, 14)} cor={SEPIA_S} seed={seed + "cb"} suave w={5} hach={{ op: 0.4, passo: 8 }} />
      <Bloco pts={lobos} cor={SEPIA} seed={seed} suave w={6} hach={{ area: [20, 0, 170, 90], op: 0.3, passo: 10 }} />
      {k > 0 ? <Bloco pts={lobos} cor={AMBAR} seed={seed} suave w={0} op={0.75 * Math.min(1, k)} /> : null}
      {([[[-110, -30], [-70, -60], [-30, -40], [10, -70], [50, -50]], [[-120, 20], [-70, 0], [-30, 22], [20, 0], [70, 20], [110, 0]], [[-60, -90], [-30, -70], [0, -92]], [[60, -84], [90, -54], [124, -40]], [[-40, 46], [0, 34], [50, 44]]] as Pt[][]).map((g, i) => <Pena key={i} pts={g} w={5} seed={`${seed}g${i}`} op={0.85} />)}
    </g>
  );
};
type Livro = { x: number; y: number; w: number; h: number; cor: string; ord: number };
const livros = (x: number, y: number, w: number, h: number, linhas: number, seed: string): Livro[] => {
  const r = rng(seed), out: Livro[] = [], alt = h / linhas, cores = [SEPIA, SEPIA_S, N.papelS, N.tintaL, "#7A6248", N.papelL];
  for (let l = 0; l < linhas; l++) for (let bx = x + 14; bx < x + w - 50;) {
    const bw = 30 + r() * 34, bh = alt * (0.55 + r() * 0.3);
    out.push({ x: bx, y: y + (l + 1) * alt - 10 - bh, w: bw, h: bh, cor: cores[Math.floor(r() * cores.length)], ord: r() });
    bx += bw + 4;
  }
  return out;
};
const Estante: React.FC<{ x: number; y: number; w: number; h: number; linhas: number; seed: string; children?: React.ReactNode; cor?: string }> = ({ x, y, w, h, linhas, seed, children, cor = N.papelS }) => (
  <g>
    <Bloco pts={ret(x - 18, y - 18, w + 36, h + 36)} cor={N.tintaL} seed={seed + "m"} />
    <Bloco pts={ret(x, y, w, h)} cor={cor} seed={seed + "f"} w={4} hach={{ op: 0.22, passo: 18 }} />
    {children}
    {Array.from({ length: linhas }, (_, l) => <Bloco key={l} pts={ret(x, y + ((l + 1) * h) / linhas - 10, w, 12)} cor={N.tintaL} seed={`${seed}p${l}`} w={3} vivo={false} />)}
  </g>
);
const EstanteViva: React.FC<{ f: number; x: number; y: number; w: number; h: number; seed: string; alvo: Pt; passo: number }> = ({ f, x, y, w, h, seed, alvo, passo }) => {
  const ls = React.useMemo(() => livros(x, y, w, h, 4, seed), [x, y, w, h, seed]);
  const voo = (b: Livro) => sobe(f, 4 + b.ord * ls.length * passo, 13);
  const um = (b: Livro, i: number, q: number) => {
    const cx = b.x + (alvo[0] - b.x) * q, cy = b.y + (alvo[1] - b.y) * q - 160 * Math.sin(q * Math.PI), s = 1 - 0.75 * q;
    return <g key={i} transform={`translate(${cx} ${cy}) rotate(${q * 200}) scale(${s})`} opacity={q > 0.9 ? (1 - q) * 10 : 1}><Bloco pts={ret(0, 0, b.w, b.h)} cor={b.cor} seed={`${seed}b${i}`} w={4} vivo={false} /><Pena pts={[[b.w / 2, 12], [b.w / 2, b.h * 0.5]]} w={3} seed={`${seed}l${i}`} op={0.5} vivo={false} /></g>;
  };
  return (<><Estante x={x} y={y} w={w} h={h} linhas={4} seed={seed}>{ls.map((b, i) => (voo(b) <= 0 ? um(b, i, 0) : null))}</Estante>{ls.map((b, i) => { const q = voo(b); return q > 0 && q < 1 ? um(b, i, q) : null; })}</>);
};
const Lampada2D: React.FC<{ x: number; y: number; esc?: number; fio?: number }> = ({ x, y, esc = 1, fio = 0 }) => (
  <g>
    {fio ? <Pena pts={[[x, y - fio], [x, y - 60 * esc]]} w={5} seed="lfio" vivo={false} /> : null}
    <Luz cx={x} cy={y} r={120 * esc} seed="l2d" />
    <Bloco pts={ret(x - 18 * esc, y - 62 * esc, 36 * esc, 30 * esc)} cor={N.papelS} seed="lrosca" w={4} />
    <Bloco pts={[[-20, -34], [-36, -6], [-34, 26], [-16, 48], [16, 48], [34, 26], [36, -6], [20, -34]].map(([a, b]) => [x + a * esc, y + b * esc] as Pt)} cor={AMBAR_L} corTraco={AMBAR_S} seed="lbulbo" suave w={5} />
  </g>
);

// ---------- cenas ----------
const L01: CenaFC = (p) => {
  const { f, dur } = p, fx = pal(p, "Três"), c = cam(f, dur, { s: 1.02 }, { s: 1.1, y: -20 });
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><Janela x={1380} y={140} w={320} h={360} luz={0.6} /><Chao y={900} /></Svg></Camada>
      <Camada c={c}><Boneco x={900} y={1290} esc={1.8} busto expr="foco" numero={f >= fx ? 170 : false} /></Camada>
      <SeloDia n={5} x={f >= fx ? 430 : 330} y={190} f={f} em={f >= fx ? fx : -20} tam={104} numero={f >= fx ? "3.200" : undefined} />
    </>
  );
};
const L02: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.02, x: 30 }, { s: 1.08, x: -20 });
  return (
    <><Fundo />
      <Camada c={c} z={0.85}><Svg><Chao y={930} /><EstanteViva f={f} x={880} y={120} w={880} h={740} seed="fis" alvo={[470, 560]} passo={1.15} /></Svg></Camada>
      <Camada c={c}><Boneco x={440} y={1240} esc={1.7} busto expr="foco" cabRot={-5} numero={130} /></Camada>
    </>
  );
};
const L03: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.02, x: -30 }, { s: 1.08, x: 20 });
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.85}><Svg><Chao y={930} cor="#B5A27C" /><EstanteViva f={f} x={160} y={120} w={880} h={740} seed="qui" alvo={[1440, 560]} passo={0.85} /><Lampada2D x={1180} y={250} fio={400} /></Svg></Camada>
      <Camada c={c}><Boneco x={1470} y={1240} esc={1.7} busto expr="foco" cabRot={5} numero={130} /></Camada>
      <Camada c={c} z={1.1}><Svg><Hachura clip={ret(-300, -300, 2600, 1700)} seed="noite" passo={19} op={0.16} w={2.4} /></Svg></Camada>
    </>
  );
};
const Perfil: React.FC<{ f: number; k?: number; children?: React.ReactNode }> = ({ f, k = 0, children }) => (
  <>
    <Peca n="perfil" x={900} y={590} sx={0.85} sy={0.85} />
    <Svg>
      <Bloco pts={elipse(894, 498, 214, 168, 26)} cor={N.papelL} seed="cranio" suave w={5} hach={{ op: 0.16, passo: 14 }} />
      <Pena pts={[...elipse(894, 498, 230, 184, 26), [1124, 498] as Pt]} w={4} seed="corte" op={0.5} />
      <Cerebro x={894} y={492} esc={1.22 * (1 + 0.025 * Math.sin(f / 5))} k={k} />
      {children}
    </Svg>
    <NumeroMotivo x={1150} y={200} tam={130} />
  </>
);
const L04: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1, x: 0 }, { s: 1.28, x: -50, y: -50 }, VAIVEM);
  return (<><Fundo /><Camada c={c} z={0.5}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="l4" passo={44} op={0.1} /></Svg></Camada><Camada c={c}><Perfil f={f} k={0.25 + 0.2 * Math.sin(f / 5)} /></Camada></>);
};
const L05: CenaFC = (p) => {
  const { f, dur } = p, fd = pal(p, "dois"), c = cam(f, dur, { s: 1.02 }, { s: 1.08, y: -10 });
  const th = (13 * (1 - Math.exp(-f / 9) * Math.cos(f / 4.5)) * Math.PI) / 180, bx = 420 * Math.cos(th), by = 420 * Math.sin(th);
  const prato = (x: number, y: number, seed: string) => (<g><Pena pts={[[x, y], [x - 110, y + 230]]} w={5} seed={seed + "a"} vivo={false} /><Pena pts={[[x, y], [x + 110, y + 230]]} w={5} seed={seed + "b"} vivo={false} /><Bloco pts={elipse(x, y + 236, 150, 22, 18)} cor={SEPIA} seed={seed} suave w={6} /></g>);
  return (
    <><Fundo />
      <Camada c={c}>
        <Svg><Chao y={940} />
          <Bloco pts={[[900, 940], [1020, 940], [990, 890], [930, 890]]} cor={N.tintaL} seed="base" /><Bloco pts={ret(946, 300, 28, 600)} cor={N.tintaL} seed="haste" />
          <Pena pts={[[960 - bx, 330 - by], [960 + bx, 330 + by]]} w={16} seed="travessa" ponta={[0, 0]} vivo={false} /><Bloco pts={elipse(960, 330, 22)} cor={N.tinta} seed="eixo" w={0} />
          {prato(960 - bx, 330 - by, "pe")}{prato(960 + bx, 330 + by, "pd")}
          <Cerebro x={960 - bx} y={330 - by + 176} esc={0.42} />
        </Svg>
        <Boneco x={960 + bx} y={330 + by + 232} esc={0.36} />
      </Camada>
      <TextoTela texto="2% DO PESO" x={470} y={150} f={f} em={fd} tam={84} rot={-4} />
    </>
  );
};
const fatia = (cx: number, cy: number, r: number, a0: number, a1: number): Pt[] => [[cx, cy], ...Array.from({ length: 9 }, (_, k) => { const a = ((a0 + ((a1 - a0) * k) / 8) * Math.PI) / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as Pt; })];
const Pizza: React.FC<{ cx: number; cy: number; r: number; fora: number; pulsa?: number }> = ({ cx, cy, r, fora, pulsa = 0 }) => {
  const rr = rng("pizza");
  return (
    <g>
      {[0, 1, 2, 3].map((k) => { const a0 = -144 + k * 72, pts = fatia(cx, cy, r, a0, a0 + 72); return (<g key={k}><Bloco pts={pts} cor={N.papelL} seed={`ft${k}`} w={6} hach={{ op: 0.14, passo: 16 }} /><Pena pts={fatia(cx, cy, r, a0, a0 + 72).slice(1)} w={22} seed={`cr${k}`} cor={SEPIA_S} ponta={[0, 0]} vivo={false} />{[0, 1, 2].map((i) => { const a = ((a0 + 14 + i * 22) * Math.PI) / 180, d = r * (0.4 + rr() * 0.35); return <Bloco key={i} pts={elipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 20)} cor={N.tintaL} seed={`az${k}${i}`} suave w={3} vivo={false} />; })}</g>); })}
      <g transform={`translate(${-fora} 0) translate(${cx} ${cy}) scale(${1 + pulsa}) translate(${-cx} ${-cy})`}>
        <Bloco pts={fatia(cx, cy, r, 144, 216)} cor={AMBAR} seed="ft5" w={7} hach={{ op: 0.3, cor: AMBAR_S, passo: 14 }} /><Pena pts={fatia(cx, cy, r, 144, 216).slice(1)} w={22} seed="cr5" cor={AMBAR_S} ponta={[0, 0]} vivo={false} />
      </g>
    </g>
  );
};
const L06: CenaFC = (p) => {
  const { f, dur } = p, fv = pal(p, "vinte"), c = cam(f, dur, { s: 1.02, x: 20 }, { s: 1.08, x: -20 });
  return (
    <><Fundo />
      <Camada c={c}><Svg><Bloco pts={ret(-300, 860, 2600, 500)} cor={SEPIA} seed="mesa6" hach={{ area: [-300, 940, 2300, 1200], op: 0.3, passo: 22 }} /><Bloco pts={elipse(1180, 520, 370, 370, 30)} cor={N.papelS} seed="tabua" suave w={6} />
        <Pizza cx={1180} cy={520} r={320} fora={170 * sobe(f, fv - 4, 10)} pulsa={0.05 * pulso(f, fv, 12)} /><Cerebro x={380} y={520} esc={1.15} k={0.5 * sobe(f, fv + 6, 14)} /></Svg></Camada>
      <TextoTela texto="20% DA ENERGIA" x={960} y={110} f={f} em={fv} tam={80} rot={-3} />
    </>
  );
};
const L07: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.08, x: -60 }, { s: 1.14, x: 60 });
  return (
    <><Fundo />
      <Camada c={c}><Svg><Chao y={820} />
        <Bloco pts={[[380, 800], [420, 700], [700, 660], [1000, 690], [1110, 790], [1000, 850], [520, 860]]} cor={N.papelS} seed="almof" suave w={6} hach={{ area: [380, 790, 1110, 860], op: 0.35 }} />
        <Cerebro x={740} y={590} esc={1.9} k={0.12} />
        {[0, 1, 2].map((k) => { const q = ((f + k * 22) % 66) / 66; return <Pena key={k} pts={[[1010 + q * 60, 380 - q * 150], [1050 + q * 60, 380 - q * 150], [1010 + q * 60, 420 - q * 150], [1050 + q * 60, 420 - q * 150]]} w={7} seed={`z${k}`} op={Math.sin(q * Math.PI)} suave={false} />; })}
        <g transform={`translate(1680 600) scale(${1 + 0.07 * Math.sin((f / 40) * Math.PI * 2)}) translate(-1680 -600)`}><Bloco pts={fatia(1680, 600, 330, 150, 210)} cor={AMBAR} seed="f7" w={7} hach={{ op: 0.3, cor: AMBAR_S, passo: 14 }} /><Pena pts={fatia(1680, 600, 330, 150, 210).slice(1)} w={22} seed="c7" cor={AMBAR_S} ponta={[0, 0]} vivo={false} /></g>
      </Svg></Camada>
    </>
  );
};
const Cena3D: React.FC<{ c3: Cam; acesa?: number; poca?: number }> = ({ c3, acesa = 1, poca = 3 }) => (
  <CenaEspaco nanquim cam={c3} estrelas={0} fundo={PRETO} direcaoLuz={[-0.5, 0.8, 0.45]}><EstadioNanquim poca={poca} acesa={acesa} /><LampadaNanquim acesa={acesa} /></CenaEspaco>
);
const L08: CenaFC = (p) => {
  const { f, dur } = p, fv = pal(p, "vinte"), pisca = f < fv ? 0.1 : Math.min(1, 0.55 + 0.45 * sobe(f, fv + 3, 6) - 0.4 * pulso(f, fv + 2, 3));
  return (<><Cena3D c3={camOrbita({ centro: [0, 0.78, 0], dist: 4.4 - 0.7 * (f / dur), giro: 0.45, elev: 0.5 })} acesa={pisca} poca={2.2} /><TextoTela texto="20 W" x={1400} y={300} f={f} em={fv} tam={130} cor={AMBAR} fundo={N.tinta} rot={-4} /></>);
};
const L09: CenaFC = ({ f, dur }) => <Cena3D c3={camOrbita({ centro: [0, 0.78, 0], dist: 3.7 - 0.2 * (f / dur), giro: 0.45 + 0.524 * (f / dur), elev: 0.5 - 0.06 * (f / dur) })} poca={2.2} />;
const L10: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.5, y: 120 }, { s: 1, y: 0 }, VAIVEM);
  const parede = (x: number, y: number, w: number, h: number, linhas: number, seed: string) => (<Estante x={x} y={y} w={w} h={h} linhas={linhas} seed={seed} cor={N.tintaL}>{livros(x, y, w, h, linhas, seed).map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w * 0.9} height={b.h} fill={b.cor} stroke={N.tinta} strokeWidth={3} />)}</Estante>);
  return (
    <AbsoluteFill style={{ background: N.tinta }}>
      <Camada c={c} z={0.45}><Svg><g transform="translate(960 420) scale(0.5) translate(-960 -540)">{parede(-900, -700, 3720, 1500, 9, "fundo")}</g></Svg></Camada>
      <Camada c={c} z={0.75}><Svg>{parede(-420, -260, 760, 1300, 7, "esqA")}{parede(1580, -260, 760, 1300, 7, "dirA")}<Bloco pts={[[-400, 1040], [2320, 1040], [2600, 1400], [-700, 1400]]} cor="#3A2A1D" seed="piso" w={5} /></Svg></Camada>
      <Camada c={c}><Svg><Mesa x={810} y={900} w={300} h={200} seed="mlib" cor={SEPIA_S} /><Lampada2D x={960} y={850} esc={0.42} /></Svg></Camada>
      <Camada c={c} z={1.3}><Svg><Bloco pts={ret(-700, -300, 420, 1700)} cor={PRETO} seed="silE" w={0} /><Bloco pts={ret(2200, -300, 420, 1700)} cor={PRETO} seed="silD" w={0} /></Svg></Camada>
      <AbsoluteFill><Svg><Hachura clip={ret(0, 0, 1920, 1080)} seed="dim" passo={15} op={0.3} w={2.6} cor={PRETO} /></Svg></AbsoluteFill>
    </AbsoluteFill>
  );
};
const L11: CenaFC = (p) => {
  const { f, dur } = p, fe = pal(p, "estádio"), k = sobe(f, fe - 30, 30, VAIVEM), depois = Math.max(0, f - fe) / Math.max(1, dur - fe);
  const dist = 3.5 * (268 / 3.5) ** k * (1 + 0.06 * depois);
  return <Cena3D c3={camOrbita({ centro: [0, 0.78 + 9 * k, 0], dist, giro: 0.97 + 0.5 * k + 0.25 * depois, elev: 0.44 + 0.2 * k })} poca={2.2 + 4.3 * k} />;
};
const L12: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.22, x: -40, y: 40 }, { s: 1.12, x: -40, y: -20 });
  const vias: Pt[][] = [[[850, 1120], [846, 960], [838, 820], [846, 700], [872, 610]], [[960, 1120], [952, 950], [948, 800], [960, 690], [930, 610]]];
  const em = (v: Pt[], u: number): Pt => { const s = u * (v.length - 1), i = Math.min(v.length - 2, Math.floor(s)), q = s - i; return [v[i][0] + (v[i + 1][0] - v[i][0]) * q, v[i][1] + (v[i + 1][1] - v[i][1]) * q]; };
  return (
    <><Fundo /><Camada c={c}><Perfil f={f} k={lin(f, 0, dur, 0.15, 0.8)}>
      {vias.map((v, i) => <Pena key={i} pts={v} w={20} seed={`via${i}`} cor={SEPIA_S} ponta={[0, 0]} vivo={false} />)}
      {vias.flatMap((v, i) => Array.from({ length: 7 }, (_, k) => { const [x, y] = em(v, (f / 34 + k / 7 + i * 0.07) % 1); return <g key={`${i}${k}`} transform={`rotate(${k * 31 + f * 3} ${x} ${y})`}><Bloco pts={ret(x - 11, y - 11, 22, 22)} cor={AMBAR_L} corTraco={AMBAR_S} seed={`ac${i}${k}`} w={4} vivo={false} /></g>; }))}
    </Perfil></Camada></>
  );
};
const L13: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.03, x: 30 }, { s: 1.1, x: -20 }), n = Math.min(9, Math.floor((f + 4) / 8) + 2);
  const prato = (x: number, y: number, seed: string, r = 120) => (<g key={seed}><Bloco pts={elipse(x, y, r, r * 0.2, 18)} cor={N.papelL} seed={seed} suave w={5} vivo={false} /><Pena pts={[[x - r * 0.6, y + 2], [x, y + r * 0.1], [x + r * 0.6, y + 2]]} w={3} seed={seed + "f"} op={0.5} vivo={false} /></g>);
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><Janela x={220} y={130} w={300} h={340} luz={0.5} /></Svg></Camada>
      <Camada c={c}><Boneco x={960} y={850} esc={1.2} busto expr="cansaco" bE={[12, -60]} bD={[12, -60 + Math.sin(f / 4) * 10]} frenteD cabDy={6} numero={120} />
        <Svg><Mesa x={220} y={770} w={1480} h={340} seed="jantar" />
          {Array.from({ length: n }, (_, k) => { const q = k < 2 ? 1 : sobe(f, (k - 2) * 8 - 4, 5); return <g key={k} transform={`translate(0 ${-(1 - q) * 300})`}>{prato(480, 762 - k * 16, `pl${k}`)}</g>; })}
          {prato(960, 790, "atual", 150)}<Rabisco x={900} y={784} w={90} seed="miga" esp={3} op={0.6} />{prato(1440, 764, "pd1")}{prato(1440, 748, "pd2")}{prato(1440, 732, "pd3")}
        </Svg></Camada>
    </>
  );
};
const L14: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.06, x: 60 }, { s: 1.16, x: 20, y: -40 });
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg><Janela x={170} y={170} w={300} h={360} noite /><Relogio cx={1440} cy={270} r={130} hora={4.0} seg={f / 5} seed="r4" /></Svg></Camada>
      <Camada c={c} z={0.85}><Svg><Chao y={830} cor="#B5A27C" /><Cama /></Svg></Camada>
      <Camada c={c}><Boneco x={960} y={655} sentado expr="cansaco" cabRot={7 + Math.sin(f / 14) * 3} cabDy={8} bE={[6, -10]} bD={[6, -10]} numero={130} /></Camada>
      <Camada c={c} z={1.1}><Svg><Hachura clip={ret(-300, -300, 2600, 1700)} seed="madru" passo={17} op={0.2} w={2.6} /></Svg></Camada>
    </>
  );
};
const L15: CenaFC = ({ f, dur }) => {
  const id = useId().replace(/:/g, ""), c = cam(f, dur, { s: 1.02 }, { s: 1.12, y: -40 }), k = lin(f, 0, 30);
  return (
    <><Fundo />
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.009 0.022" numOctaves={2} seed={7} result="n" /><feOffset in="n" dy={-((f * 5) % 400)} result="n2" /><feDisplacementMap in="SourceGraphic" in2="n2" scale={46 * k} xChannelSelector="R" yChannelSelector="G" /></filter></svg>
      <Camada c={c} z={0.6} style={{ filter: `url(#${id})` }}><Svg>{Array.from({ length: 26 }, (_, i) => <Pena key={i} pts={[[i * 80 - 40, -80], [i * 80 - 38, 1160]]} w={i % 3 ? 5 : 9} seed={`lst${i}`} cor={N.papelS} vivo={false} />)}<Janela x={1420} y={150} w={300} h={340} /></Svg></Camada>
      <Camada c={c}><Boneco x={900} y={1330} esc={2} busto expr="cansaco" cabRot={Math.sin(f / 9) * 2} bD={[150, -146]} frenteD numero={150} />
        <Svg>{[0, 1, 2, 3, 4].map((i) => { const q = ((f + i * 13) % 52) / 52, x = 700 + i * 100, y = 330 - q * 260; return <Pena key={i} pts={[[x, y], [x + 26, y - 40], [x - 22, y - 86], [x + 20, y - 130], [x, y - 170]]} w={9} seed={`cal${i}`} cor={N.tintaL} op={0.8 * Math.sin(q * Math.PI) * k} />; })}
          {[0, 1].map((i) => { const q = ((f + i * 31) % 62) / 62; return <Bloco key={i} pts={[[0, -22], [12, 4], [0, 16], [-12, 4]].map(([a, b]) => [770 + i * 300 + a, 560 + q * 150 + b] as Pt)} cor={N.papelL} seed={`suor${i}`} suave w={4} op={Math.sin(q * Math.PI)} />; })}</Svg></Camada>
    </>
  );
};
const L16: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.05, y: -40 }, { s: 1.18, y: -100 }), r = rng(`tr${f}`), j = () => (r() - 0.5) * 2;
  return (
    <><Fundo />
      <Camada c={c} z={0.8}><Svg><Chao y={940} />{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <Pena key={i} seed={`tm${i}${f % 3}`} w={6} op={0.6} pts={[[960 + Math.cos(a) * 330, 560 + Math.sin(a) * 420], [960 + Math.cos(a) * (372 + j() * 14), 560 + Math.sin(a) * (470 + j() * 14)]]} />; })}</Svg></Camada>
      <Camada c={c}>
        {[0, 1, 2].map((i) => <Boneco key={i} x={960 + j() * 13} y={1030 + j() * 7} esc={0.95} expr="cansaco" op={0.3} bE={[14, 8]} bD={[14, 8]} />)}
        <Boneco x={960 + j() * 2.5} y={1030} esc={0.95} expr="cansaco" bE={[14, 8]} bD={[14, 8]} numero={130} />
      </Camada>
    </>
  );
};
const L17: CenaFC = (p) => {
  const { f, dur } = p, fq = pal(p, "quebrar"), s = 1 + 0.14 * (f / dur), r = rng("racha");
  const racha: Pt[] = Array.from({ length: 16 }, (_, k) => [300 + k * 88 + (r() - 0.5) * 50, 700 + (r() - 0.5) * 90 + (k % 2 ? 26 : -26)] as Pt);
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>
        <NumeroMotivo x={960} y={560} tam={270} ancora="centro" rot={-3} />
        <Svg><Pena pts={racha} w={9} seed="racha" cor={N.papelS} suave={false} progresso={lin(f, fq, fq + 90)} ponta={[0.02, 0.3]} /></Svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Cap3: Capitulo = { ...CAP3, cenas: { L01, L02, L03, L04, L05, L06, L07, L08, L09, L10, L11, L12, L13, L14, L15, L16, L17 } };
void AMBAR;
