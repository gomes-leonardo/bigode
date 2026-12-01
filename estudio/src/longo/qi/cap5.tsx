// CAP 5 — Segundos que viram anos (16 linhas). A trilha PARA no t0 da L08 (o muro). Momento 3D nº 2 (L09, L10, L12):
// fibra nervosa com o pulso âmbar saltando de nó em nó; depois um fio ao lado, atravessado por um raio num piscar.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CenaEspaco, FibraNanquim, FioNanquim, camOrbita, type Cam } from "../../kit";
import { Boneco } from "../Boneco";
import { type Capitulo, type CenaFC, NumeroMotivo, SeloDia, TextoTela } from "../Longo";
import { AMBAR, AMBAR_L, AMBAR_S, Bloco, Camada, EXPO, Fundo, Hachura, N, PRETO, Pena, SEPIA, SEPIA_S, Svg, Txt, VAIVEM, cam, elipse, lin, mix, pulso, ret, rng, sobe, type Pt } from "../desenho";
import { tPalavra } from "../dados";
import { Rua, loc } from "./cap1";
import { CAP5 } from "./dados";
import { Chao, Janela, Mesa, Rabisco } from "./objetos";

const pal = (p: Parameters<CenaFC>[0], w: string) => loc(p, tPalavra(p.l, w));

const Passaro: React.FC<{ x: number; y: number; e?: number; asa?: number }> = ({ x, y, e = 1, asa = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    <Bloco pts={[[-60, 0], [-20, -22], [40, -16], [78, -2], [40, 16], [-20, 18]]} cor={N.tintaL} seed="pas" suave w={5} /><Bloco pts={[[78, -2], [104, 2], [78, 8]]} cor={SEPIA} seed="bico" w={3} />
    <g transform={`rotate(${asa} 0 -10)`}><Bloco pts={[[-10, -12], [-50, -110], [20, -70], [40, -14]]} cor={N.tinta} seed="asa" suave w={5} /></g>
    {[0, 1, 2].map((k) => <Pena key={k} pts={[[-80 - k * 26, -14 + k * 14], [-130 - k * 30, -14 + k * 14]]} w={4} seed={`ps${k}`} op={0.5} vivo={false} />)}
  </g>
);
const Folha: React.FC<{ x: number; y: number; rot?: number; e?: number }> = ({ x, y, rot = 20, e = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${e})`}><Bloco pts={[[-40, 0], [-10, -22], [30, -14], [46, 0], [28, 16], [-10, 20]]} cor={SEPIA} seed="folha" suave w={4} /><Pena pts={[[-40, 0], [44, 0]]} w={3} seed="nerv" vivo={false} /></g>
);
const Escritorio: React.FC = () => (<Svg><Janela x={1340} y={130} w={340} h={380} /><Chao y={900} /><Mesa x={250} y={760} w={1420} h={340} seed="mesa5" /></Svg>);
const Colega: React.FC<{ f?: number; x?: number; e?: number }> = ({ x = 1340, e = 1.2 }) => <Boneco x={x} y={830} esc={e} busto cab={2} expr="espanto" bD={[60, 60]} frenteD cabRot={-4} />;
const Velocimetro: React.FC<{ cx: number; cy: number; r: number; p: number; treme?: number; trava?: boolean }> = ({ cx, cy, r, p, treme = 0, trava }) => {
  const ang = (q: number) => ((150 + q * 240) * Math.PI) / 180, pt = (q: number, d: number): Pt => [cx + Math.cos(ang(q)) * d, cy + Math.sin(ang(q)) * d];
  return (
    <g>
      <Bloco pts={elipse(cx, cy, r, r, 32)} cor={N.papelL} seed="velo" suave w={Math.max(6, r * 0.05)} hach={{ area: [cx + r * 0.2, cy - r, cx + r, cy + r], op: 0.18 }} />
      {Array.from({ length: 12 }, (_, k) => <Pena key={k} pts={[pt(k / 11, r * 0.78), pt(k / 11, r * (k % 3 === 0 ? 0.92 : 0.87))]} w={k % 3 === 0 ? r * 0.035 : r * 0.02} seed={`vt${k}`} ponta={[0, 0]} cor={k >= 9 ? AMBAR_S : N.tinta} vivo={false} />)}
      <Pena pts={[[cx, cy], pt(p + treme, r * 0.74)]} w={r * 0.055} seed="agulha" ponta={[0, 0.3]} vivo={false} />
      <Bloco pts={elipse(cx, cy, r * 0.09)} cor={N.tinta} seed="eixo5" w={0} />
      {trava ? <Bloco pts={ret(...pt(1.02, r * 0.66), r * 0.07, r * 0.2)} cor={N.tinta} seed="pino" w={0} /> : null}
    </g>
  );
};

const L01: CenaFC = (p) => {
  const { f, dur } = p, fx = pal(p, "Cinquenta"), c = cam(f, dur, { s: 1.02 }, { s: 1.1, y: -20 });
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><Janela x={1380} y={140} w={320} h={360} /><Chao y={900} /></Svg></Camada>
      <Camada c={c}><Boneco x={900} y={1290} esc={1.8} busto expr="foco" numero={f >= fx ? 170 : false} /></Camada>
      <SeloDia n={9} x={f >= fx ? 450 : 330} y={190} f={f} em={f >= fx ? fx : -20} tam={104} numero={f >= fx ? "51.200" : undefined} />
    </>
  );
};
const L02: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.03, x: -40 }, { s: 1.1, x: 50 }), a = Math.sin(f / 5);
  return (
    <><Fundo /><Rua c={c} seed="rua5" />
      <Camada c={c} z={0.9}><Svg><Passaro x={1280 + f * 0.25} y={300 - f * 0.08} e={1.3} asa={-18 + f * 0.12} /><Folha x={620 + f * 0.1} y={420 + f * 0.2} rot={24 + f * 0.15} e={1.3} /><Folha x={1560} y={560 + f * 0.16} rot={-30 + f * 0.1} />
        {[0, 1, 2].map((k) => <Pena key={k} pts={[[1700 + k * 30, 690], [1700 + k * 30, 640 - k * 16]]} w={5} seed={`got${k}`} op={0.6} vivo={false} />)}<Bloco pts={[[1690, 700], [1790, 700], [1776, 760], [1704, 760]]} cor={N.papelL} seed="copo5" /></Svg></Camada>
      <Camada c={c}><Boneco x={560 + f * 5.4} y={1010 - Math.abs(a) * 8} esc={0.92} expr="foco" pE={[a * 22, 0]} pD={[-a * 22, 0]} bE={[6 - a * 16, 6]} bD={[6 + a * 16, 6]} numero={120} /></Camada>
    </>
  );
};
const L03: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.03, x: -20 }, { s: 1.1, x: 40 });
  return (
    <><Fundo />
      <Camada c={c} z={0.7}><Escritorio /></Camada>
      <Camada c={c}><Colega /><Boneco x={560} y={830} esc={1.2} busto expr="foco" cabRot={5} numero={120} />
        <Svg><Bloco pts={[[1060, 190], [1500, 190], [1540, 230], [1540, 420], [1500, 460], [1380, 460], [1350, 540], [1310, 460], [1060, 460], [1020, 420], [1020, 230]]} cor={N.papelL} seed="balao5" w={6} /><Rabisco x={1070} y={280} w={300} seed="perg1" esp={9} /><Rabisco x={1070} y={370} w={150} seed="perg2" esp={9} progresso={0.5} /><Txt x={1440} y={400} tam={170}>?</Txt>
          {[0, 1, 2, 3].map((k) => <Pena key={k} pts={[[1560 + k * 20, 600 + k * 34], [1600 + k * 20, 596 + k * 34]]} w={5} seed={`cong${k}`} op={0.6} vivo={false} />)}</Svg></Camada>
    </>
  );
};
const L04: CenaFC = (p) => {
  const { f, dur } = p, fs = pal(p, "um segundo"), c = cam(f, dur, { s: 1.02, x: 30 }, { s: 1.09, x: 60 });
  return (
    <><Fundo />
      <Camada c={c} z={0.7}><Escritorio /></Camada>
      <Camada c={c}><Colega x={1420} />
        <Svg><g transform={`translate(700 430) scale(${1 + 0.1 * pulso(f, fs, 8)}) translate(-700 -430)`}><Bloco pts={ret(240, 230, 920, 400)} cor={N.tinta} seed="cont" w={8} /><Txt x={700} y={560} tam={330} cor={N.papelL} esp={6}>{f < fs ? "00:00" : "00:01"}</Txt></g>
          <Pena pts={[[1180, 520], [1260, 560], [1300, 620]]} w={8} seed="seta4" /></Svg></Camada>
    </>
  );
};
const L05: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.03 }, { s: 1.09, y: -20 }), k = f / dur, sx = 260 + k * 1400, sy = 420 - Math.sin(k * Math.PI) * 300;
  return (
    <><Fundo cor={k > 0.85 ? N.papelS : N.papel} />
      <Camada c={c} z={0.6}><Svg>
        <Pena pts={Array.from({ length: 14 }, (_, i) => [260 + (i / 13) * 1400, 420 - Math.sin((i / 13) * Math.PI) * 300] as Pt)} w={3} seed="arco5" op={0.35} vivo={false} />
        <Bloco pts={elipse(sx, sy, 76, 76, 22)} cor={AMBAR} corTraco={AMBAR_S} seed="sol5" suave w={7} />{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + f * 0.03; return <Pena key={i} seed={`rs${i}`} w={6} cor={AMBAR_S} pts={[[sx + Math.cos(a) * 96, sy + Math.sin(a) * 96], [sx + Math.cos(a) * 126, sy + Math.sin(a) * 126]]} />; })}
      </Svg></Camada>
      <Camada c={c}><Svg><Chao y={900} /><Bloco pts={[[900, 1000], [1020, 1000], [1020 + (0.5 - k) * 900, 1000 + 60 - Math.sin(k * Math.PI) * 30], [900 + (0.5 - k) * 900, 1000 + 60 - Math.sin(k * Math.PI) * 30]]} cor={N.tintaL} seed="sombra5" w={0} op={0.45} /></Svg>
        <Boneco x={960} y={1010} esc={0.92} expr="foco" numero={120} /></Camada>
    </>
  );
};
const Cartao: React.FC<{ rot: number; op: number; seed: string; fim?: number }> = ({ rot, op, seed, fim = 0 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "960px 1700px", transform: `rotate(${rot}deg)`, opacity: op }}>
    <Svg><Bloco pts={ret(700, 170, 520, 560)} cor={N.papelL} seed={seed} w={6} hach={{ area: [1080, 170, 1220, 730], op: 0.15 }} /><Bloco pts={ret(740, 210, 440, 150)} cor={N.papel} seed={seed + "b"} w={4} vivo={false} /><Rabisco x={764} y={260} w={380} seed={seed + "r1"} esp={7} /><Rabisco x={764} y={310} w={220 + (seed.length * 37) % 150} seed={seed + "r2"} esp={7} />
      {fim > 0 ? <Bloco pts={elipse(1130, 312, 15 * fim)} cor={AMBAR_S} seed={seed + "f"} w={0} /> : null}</Svg>
    <Boneco x={830} y={760} esc={0.62} busto expr="foco" /><Boneco x={1090} y={760} esc={0.62} busto cab={2} expr="sorriso" />
  </div>
);
const L06: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.06, y: 20 }, { s: 1, y: -10 }), abre = sobe(f, 4, 26, VAIVEM);
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.5}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c5f" passo={34} op={0.12} /></Svg></Camada>
      <Camada c={c}>{[0, 6, 1, 5, 2, 4, 3].map((k) => <Cartao key={k} rot={(k - 3) * 15 * abre} op={k === 3 ? 1 : 0.55 + 0.25 * (1 - Math.abs(k - 3) / 3)} seed={`cart${"x".repeat(k)}`} fim={sobe(f, Math.round(dur * 0.55) + k * 4, 5)} />)}</Camada>
    </>
  );
};
const Arvore: React.FC<{ fase: number; f: number }> = ({ fase, f }) => {
  const r = rng(`arv${fase}`);
  return (
    <g>
      <Bloco pts={[[1380, 760], [1400, 520], [1370, 400], [1420, 380], [1440, 500], [1470, 760]]} cor={N.tintaL} seed="tronco5" w={5} />
      {fase !== 2 ? <Bloco pts={elipse(1420, 330, fase === 1 ? 190 : 230, fase === 1 ? 150 : 190, 16)} cor={fase === 1 ? SEPIA : fase === 3 ? N.papelL : N.papelS} seed={`copa${fase}`} suave w={6} hach={{ op: 0.3, area: [1480, 140, 1660, 520] }} /> : [0, 1, 2, 3].map((k) => <Pena key={k} pts={[[1410, 400], [1300 + k * 80, 250 + (k % 2) * 60], [1260 + k * 100, 170 + (k % 2) * 40]]} w={8} seed={`galho${k}`} />)}
      {fase === 1 ? Array.from({ length: 9 }, (_, k) => <Folha key={k} x={1220 + r() * 420} y={300 + ((f * 5 + r() * 500) % 470)} rot={r() * 180 + f * 3} e={0.7} />) : null}
      {fase === 2 ? <>{Array.from({ length: 34 }, (_, k) => <circle key={k} cx={200 + r() * 1600} cy={(r() * 800 + f * (4 + r() * 3)) % 780} r={5 + r() * 4} fill={N.papelL} stroke={N.tintaL} strokeWidth={2} />)}<Bloco pts={[[-200, 760], [2200, 760], [2200, 800], [1500, 790], [900, 806], [300, 792], [-200, 800]]} cor={N.papelL} seed="neve" suave={false} w={4} /></> : null}
      {fase === 3 ? [0, 1, 2, 3, 4].map((k) => <Bloco key={k} pts={elipse(1280 + r() * 300, 230 + r() * 200, 16)} cor={N.papel} seed={`flor${k}`} suave w={3} />) : null}
    </g>
  );
};
const L07: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.03, x: -30 }, { s: 1.1, x: 30 }), fase = Math.min(3, Math.floor((f / dur) * 4));
  return (
    <><Fundo cor={fase === 2 ? N.papelS : N.papel} />
      <Camada c={c} z={0.7}><Svg><Arvore fase={fase} f={f} />{fase === 0 || fase === 3 ? <Bloco pts={elipse(420, 220, 70, 70, 20)} cor={AMBAR} corTraco={AMBAR_S} seed="sol7" suave w={6} /> : null}<Chao y={760} cor={fase === 2 ? N.papelL : N.papelS} /></Svg></Camada>
      <Camada c={c}><Svg><Pena pts={[[700, 1010], [702, 380]]} w={12} seed="ponto" vivo={false} /><Bloco pts={ret(640, 300, 124, 110)} cor={N.tintaL} seed="placa" /><Bloco pts={ret(664, 330, 76, 40)} cor={N.papelL} seed="placa2" w={3} /><Bloco pts={ret(1020, 880, 420, 30)} cor={SEPIA} seed="banco" /><Bloco pts={ret(1040, 910, 24, 100)} cor={N.tintaL} seed="bp1" w={4} /><Bloco pts={ret(1396, 910, 24, 100)} cor={N.tintaL} seed="bp2" w={4} /></Svg>
        <Boneco x={880} y={1010} esc={0.92} expr={fase > 1 ? "cansaco" : "neutro"} numero={120} /></Camada>
    </>
  );
};
const L08: CenaFC = (p) => {
  const { f, dur } = p, ff = pal(p, "físico"), cai = sobe(f, 2, 5, (n) => n * n), tremor = pulso(f, 7, 10) * Math.sin(f * 2.6) * 14;
  const c = mix(cam(f, dur, { s: 1.02 }, { s: 1.05 }), { x: 260, y: 0, s: 1.4 }, sobe(f, ff, 10, EXPO));
  return (
    <><Fundo />
      <Camada c={{ ...c, y: c.y + tremor }}><Svg><Chao y={920} /></Svg>
        <Boneco x={470} y={1020} esc={0.92} expr={f < 7 ? "foco" : "espanto"} corpo={f < 7 ? 0 : -3} bE={[20, 10]} bD={[30, 30]} numero={120} />
        <Svg><g transform={`translate(0 ${-(1 - cai) * 1300})`}>
          <Bloco pts={[[790, -300], [2300, -300], [2300, 1300], [790, 1300], [770, 900], [800, 600], [764, 300], [796, 40]]} cor={PRETO} seed="muro" w={0} />
          <Hachura clip={ret(800, -200, 1400, 1400)} seed="muroh" passo={20} cor={N.tintaL} op={0.5} w={4} ang={80} />
          {[0, 1, 2, 3, 4].map((k) => <Pena key={k} pts={[[780 + (k % 2) * 16, -100 + k * 250], [770 - (k % 3) * 10, 20 + k * 250], [790, 150 + k * 250]]} w={26} seed={`pinc${k}`} cor={PRETO} vivo={false} />)}
        </g>
          {f >= 7 ? [0, 1, 2, 3].map((k) => <Pena key={k} seed={`po${k}`} w={7} op={Math.max(0, 1 - (f - 7) / 22)} pts={[[760 - k * 30, 930 - k * 4], [700 - k * 40 - (f - 7) * 3, 900 - k * 18 - (f - 7)]]} />) : null}</Svg>
      </Camada>
    </>
  );
};
const Fibra3D: React.FC<{ c3: Cam; pulso: number; fio?: { raio: number | null; rastro: number } }> = ({ c3, pulso: pu, fio }) => (
  <CenaEspaco nanquim cam={c3} estrelas={0} fundo={N.tinta} direcaoLuz={[-0.3, 0.8, 0.6]}>
    <FibraNanquim nos={30} pulso={pu} />{fio ? <FioNanquim comprimento={72} pos={[0, -0.2, 2.6]} raio={fio.raio} rastro={fio.rastro} /> : null}
  </CenaEspaco>
);
/** o sinal salta de nó em nó: um salto a cada `passo` quadros */
const salto = (f: number, passo = 6, de = 2) => { const k = Math.floor(f / passo), q = (f % passo) / passo; return de + k + Math.min(1, q * 2.2) ** 2; };
const L09: CenaFC = ({ f, dur }) => {
  const pu = salto(f), x = (2 + f / 6) * 2.4;
  return <Fibra3D c3={camOrbita({ centro: [x + 1.2, 0, 0], dist: 9.5 - 1.5 * (f / dur), giro: 0.6 - 0.25 * (f / dur), elev: 0.26 })} pulso={pu} />;
};
const L10: CenaFC = (p) => {
  const { f, dur } = p, fc = pal(p, "cento"), pu = salto(f, 6, 7), x = (7 + f / 6) * 2.4;
  return (
    <><Fibra3D c3={camOrbita({ centro: [x - 2, 0.3, 0], dist: 15 - 2 * (f / dur), giro: -0.5 + 0.3 * (f / dur), elev: 0.34 })} pulso={pu} />
      <AbsoluteFill><Svg><g opacity={0.96}><Velocimetro cx={1560} cy={300} r={190} p={0.72 * sobe(f, fc, 14, VAIVEM)} treme={Math.sin(f * 1.3) * 0.006} /></g></Svg></AbsoluteFill>
      <TextoTela texto="120 m/s" x={520} y={250} f={f} em={fc} tam={130} cor={AMBAR} fundo={N.tinta} rot={-4} />
    </>
  );
};
const Carro: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y + Math.sin(f * 1.7) * 3})`}>
    <Bloco pts={[[-330, 0], [-300, -50], [-150, -64], [-90, -118], [70, -118], [150, -66], [320, -44], [350, 0]]} cor={N.papelL} seed="carro" suave={false} w={7} hach={{ area: [-330, -40, 350, 0], op: 0.3 }} />
    <Bloco pts={[[-70, -106], [50, -106], [110, -66], [-110, -66]]} cor={N.tintaL} seed="vidro" w={4} /><Bloco pts={[[-350, -150], [-250, -150], [-250, -128], [-350, -128]]} cor={N.tinta} seed="asaC" w={4} /><Pena pts={[[-300, -128], [-290, -50]]} w={8} seed="asaH" vivo={false} />
    {[-200, 220].map((wx) => <g key={wx} transform={`rotate(${f * 40} ${wx} 4)`}><Bloco pts={elipse(wx, 4, 58, 58, 16)} cor={N.tinta} seed={`roda${wx}`} suave w={5} /><Pena pts={[[wx - 36, 4], [wx + 36, 4]]} w={8} seed={`raio${wx}`} cor={N.papelS} vivo={false} /></g>)}
  </g>
);
const L11: CenaFC = (p) => {
  const { f, dur } = p, fq = pal(p, "quatrocentos"), c = cam(f, dur, { s: 1.04 }, { s: 1.1, x: 30 }), r = rng("pista");
  return (
    <><Fundo />
      <Camada c={c} z={0.5}><Svg><g transform={`translate(${-((f * 60) % 600)} 0)`}><g><Bloco pts={ret(-200, 300, 3400, 150)} cor={N.papelS} seed="arq" w={5} hach={{ op: 0.3, passo: 24, ang: 90 }} /></g></g></Svg></Camada>
      <Camada c={c}><Svg><Bloco pts={ret(-300, 720, 2600, 500)} cor={SEPIA_S} seed="pista" w={0} hach={{ ang: 2, passo: 40, op: 0.3 }} /><Pena pts={[[-300, 720], [2300, 722]]} w={8} seed="pl" />
        {Array.from({ length: 16 }, (_, k) => { const y = 260 + r() * 700, x = 2400 - ((f * (90 + r() * 60) + r() * 2600) % 2800), w = 180 + r() * 260; return <Pena key={k} pts={[[x, y], [x + w, y]]} w={5 + r() * 5} seed={`vl${k}`} op={0.45} vivo={false} />; })}
        <Carro x={820 + Math.sin(f / 16) * 90 + lin(f, 0, dur, -60, 120)} y={770} f={f} /></Svg></Camada>
      <TextoTela texto="430 KM/H" x={1330} y={220} f={f} em={fq} tam={130} rot={-4} />
    </>
  );
};
const L12: CenaFC = (p) => {
  const { f, dur } = p, fr = pal(p, "quase"), pu = salto(f, 6, 4), d1 = f - fr, d2 = f - (fr + 40);
  const raio = d1 >= 0 && d1 < 3 ? 6 + d1 * 30 : d2 >= 0 && d2 < 3 ? 6 + d2 * 30 : null, rastro = Math.max(d1 >= 2 ? Math.max(0, 1 - (d1 - 2) / 22) : 0, d2 >= 2 ? Math.max(0, 1 - (d2 - 2) / 22) : 0);
  return <Fibra3D c3={camOrbita({ centro: [30 + f * 0.05, 0, 1.3], dist: 30 - 4 * (f / dur), giro: 0.12 + 0.1 * (f / dur), elev: 0.5 })} pulso={pu} fio={{ raio, rastro }} />;
};
const L13: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.02 }, { s: 1.07 }), x = 240 + f * 1.1, pisca = (f % 22) < 4;
  return (
    <AbsoluteFill style={{ background: N.papel }}>
      <Camada c={c}><Svg>
        <Chao y={800} />
        <g transform={`translate(${x} ${800 + Math.sin(f / 3) * 2})`}><Bloco pts={ret(-170, -150, 340, 90)} cor={SEPIA} seed="carroca" hach={{ area: [40, -150, 170, -60], op: 0.4 }} /><Pena pts={[[170, -90], [330, -110]]} w={9} seed="varal" vivo={false} />
          {[-90, 90].map((wx) => <g key={wx} transform={`rotate(${f * 2.2} ${wx} -40)`}><Bloco pts={elipse(wx, -40, 62, 62, 16)} cor={N.papelL} seed={`rc${wx}`} suave w={7} />{[0, 1, 2].map((k) => <Pena key={k} pts={[[wx + Math.cos(k * 1.05) * 60, -40 + Math.sin(k * 1.05) * 60], [wx - Math.cos(k * 1.05) * 60, -40 - Math.sin(k * 1.05) * 60]]} w={5} seed={`rr${wx}${k}`} vivo={false} />)}</g>)}</g>
        <Bloco pts={ret(960, -200, 1300, 1500)} cor={PRETO} seed="lado" w={0} /><Pena pts={[[960, -200], [958, 600], [962, 1300]]} w={12} seed="div" vivo={false} />
        {pisca ? <><Bloco pts={[[1100, 150], [1500, 430], [1380, 470], [1760, 800], [1300, 560], [1430, 510]]} cor={AMBAR_L} corTraco={AMBAR_S} seed="raio13" w={6} />{[0, 1, 2].map((k) => <Pena key={k} pts={[[1040 + k * 250, 900 - k * 40], [1200 + k * 250, 860 - k * 40]]} w={9} seed={`fl${k}`} cor={AMBAR} />)}</> : <Pena pts={[[1100, 150], [1500, 430], [1380, 470], [1760, 800]]} w={6} seed="raioT" cor={AMBAR_S} op={0.35} suave={false} />}
      </Svg></Camada>
    </AbsoluteFill>
  );
};
const L14: CenaFC = (p) => {
  const { f, dur } = p, fn = pal(p, "número"), c = cam(f, dur, { s: 1.02 }, { s: 1.09, y: -30 });
  return (
    <><Fundo />
      <Camada c={c} z={0.5}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c5v" passo={40} op={0.1} /></Svg></Camada>
      <Camada c={{ ...c, s: c.s * (1 + 0.03 * pulso(f, fn, 8)) }}><Svg><Velocimetro cx={960} cy={690} r={300} p={1} treme={Math.sin(f * 2.1) * 0.012} trava /></Svg><NumeroMotivo x={960} y={330} tam={210} ancora="centro" rot={-3} /></Camada>
    </>
  );
};
const L15: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.05, y: -40 }, { s: 1.2, y: -110 }), amp = Math.max(0, 1 - f / (dur * 0.6)), r = rng(`tr5${f}`), j = () => (r() - 0.5) * 2 * amp;
  return (
    <><Fundo />
      <Camada c={c} z={0.8}><Svg><Chao y={940} />{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <Pena key={i} seed={`tv${i}`} w={6} op={0.6 * amp} pts={[[960 + Math.cos(a) * 330, 560 + Math.sin(a) * 420], [960 + Math.cos(a) * (372 + j() * 14), 560 + Math.sin(a) * (470 + j() * 14)]]} />; })}</Svg></Camada>
      <Camada c={c}>{amp > 0.02 ? [0, 1, 2].map((i) => <Boneco key={i} x={960 + j() * 14} y={1030 + j() * 7} esc={0.95} expr="foco" op={0.3 * amp} />) : null}<Boneco x={960 + j() * 2.5} y={1030} esc={0.95} expr={amp > 0.1 ? "foco" : "neutro"} numero={130} /></Camada>
    </>
  );
};
const L16: CenaFC = ({ f, dur }) => {
  // o número fica exatamente no centro no último quadro: câmera fecha no número até ele sobrar sozinho
  const k = sobe(f, 0, dur - 1, VAIVEM), s = 1 + 1.7 * k, nx = 1016, ny = 300;
  return (
    <><Fundo />
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${960 - (nx + 200) * s + (nx + 150 - 960) * (1 - k) * s}px, ${540 - (ny - 62) * s + (ny - 60 - 540) * (1 - k) * s}px) scale(${s})` }}>
        <Svg><Chao y={940} /></Svg><Boneco x={960} y={1030} esc={0.95} expr="neutro" op={1 - sobe(f, dur * 0.45, dur * 0.3, (n) => n)} /><NumeroMotivo x={nx} y={ny} tam={130} rot={0} />
      </AbsoluteFill>
    </>
  );
};

export const Cap5: Capitulo = { ...CAP5, cenas: { L01, L02, L03, L04, L05, L06, L07, L08, L09, L10, L11, L12, L13, L14, L15, L16 } };
void AMBAR; void SEPIA;
