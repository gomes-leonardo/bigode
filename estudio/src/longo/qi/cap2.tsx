// CAP 2 — Dia 3: oitocentos (17 linhas). Ler gente, ganhar dinheiro, e a primeira coisa ruim: a mesa de sexta.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Boneco, Peca, type Expr } from "../Boneco";
import { type Capitulo, type CenaFC, NumeroMotivo, SeloDia, TextoTela } from "../Longo";
import { AMBAR, AMBAR_L, AMBAR_S, Bloco, Camada, Fundo, Hachura, N, PRETO, Pena, SEPIA, SEPIA_S, Svg, VAIVEM, cam, elipse, lin, mix, pulso, ret, rng, sobe, type Cam2, type Pt } from "../desenho";
import { JanelaSol, PELE, Rua, loc } from "./cap1";
import { tPalavra } from "../dados";
import { CAP2 } from "./dados";
import { Caixa, Cama, Chao, Janela, LuzJanela, Mesa, Rabisco } from "./objetos";

const pal = (p: Parameters<CenaFC>[0], w: string) => loc(p, tPalavra(p.l, w));
const fecha = (pts: Pt[]): Pt[] => [...pts, pts[0], pts[1]];

const L01: CenaFC = (p) => {
  const { f, dur } = p, f3 = pal(p, "Dia três"), f8 = pal(p, "oitocentos");
  const c0 = cam(f, dur, { s: 1 }, { s: 1.07, x: 20 }), c = { ...c0, s: c0.s * (1 + 0.035 * pulso(f, f8)) };
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><JanelaSol ang={20 + 360 * sobe(f, f3 - 10, 13, VAIVEM) + f * 0.25} /></Svg></Camada>
      <Camada c={c}><Boneco x={700} y={1500} esc={1.35} expr={f < f8 ? "sorriso" : "foco"} numero={200} /></Camada>
      <SeloDia n={2} x={350} y={190} f={f} em={-20} tam={104} /><SeloDia n={3} x={390} y={215} f={f} em={f3} tam={104} rot={4} />
    </>
  );
};
const Povo: React.FC<{ f: number; marcas?: boolean; fora?: number }> = ({ f, marcas, fora = 1060 }) => {
  const r = rng("povo2");
  const povo = Array.from({ length: 13 }, (_, k) => ({ x: 150 + (k % 7) * 270 + (k >= 7 ? 130 : 0) + r() * 50, tras: k < 7, cab: (1 + Math.floor(r() * 5)) as 1 | 2 | 3 | 4 | 5, fase: r() * 6, dir: r() < 0.5 ? -1 : 1, tipo: Math.floor(r() * 3) })).filter((g) => g.tras || Math.abs(g.x - fora) > 170);
  return (<>{[true, false].map((tras) => povo.filter((g) => g.tras === tras).map((g, k) => {
    const x = g.x + g.dir * f * (tras ? 0.5 : 0.8), y = (tras ? 880 : 1070) - Math.abs(Math.sin(f / 6 + g.fase)) * 7, e = tras ? 0.62 : 0.8, q = sobe(f, 6 + k * 4 + (tras ? 0 : 14), 7);
    return (<React.Fragment key={`${tras}${k}`}>
      <Boneco x={x} y={y} esc={e} cab={g.cab} espelho={g.dir < 0} pE={[Math.sin(f / 6 + g.fase) * 12, 0]} pD={[-Math.sin(f / 6 + g.fase) * 12, 0]} />
      {marcas ? <Svg><g transform={`translate(${x} ${y - 588 * e})`}>
        {g.tipo === 0 ? <Pena pts={fecha(elipse(0, -100 * e, 96 * e, 110 * e, 14))} w={7} seed={`m${tras}${k}`} cor={AMBAR_S} progresso={q} /> : g.tipo === 1 ? <Pena pts={[[-70 * e, 60 * e], [-90 * e, 150 * e], [-70 * e, 240 * e]]} w={7} seed={`m${tras}${k}`} cor={AMBAR_S} progresso={q} /> : <Pena pts={[[90 * e, -60 * e], [130 * e, -90 * e], [90 * e, -120 * e], [130 * e, -150 * e]]} w={7} seed={`m${tras}${k}`} cor={AMBAR_S} progresso={q} />}
      </g></Svg> : null}
    </React.Fragment>);
  }))}</>);
};
const L02: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.02, x: -40 }, { s: 1.08, x: 60 });
  return (<><Fundo /><Rua c={c} seed="rua3" /><Camada c={c} z={0.85}><Povo f={f} fora={-999} /></Camada><Camada c={c} z={1.15}><Boneco x={400} y={1330} esc={1.9} busto expr="foco" cabRot={7} numero={140} /></Camada></>);
};
const Balao: React.FC<{ x: number; y: number; w: number; h: number; cor: string; fundo: string; seed: string; q: number; linhas?: number; ponta?: Pt }> = ({ x, y, w, h, cor, fundo, seed, q, linhas = 3, ponta }) => (
  <g opacity={Math.min(1, q * 4)}>
    <Bloco pts={[[x + 30, y], [x + w - 30, y], [x + w, y + 30], [x + w, y + h - 30], [x + w - 30, y + h], ...(ponta ? [[x + w * 0.6, y + h] as Pt, ponta, [x + w * 0.45, y + h] as Pt] : []), [x + 30, y + h], [x, y + h - 30], [x, y + 30]]} cor={fundo} seed={seed} w={6} corTraco={cor} />
    {Array.from({ length: linhas }, (_, k) => <Rabisco key={k} x={x + 50} y={y + 56 + (k * (h - 100)) / Math.max(1, linhas - 1)} w={(w - 100) * (k === linhas - 1 ? 0.6 : 1)} seed={`fala${k}`} cor={cor} esp={9} progresso={lin(q, k / linhas, (k + 1) / linhas)} />)}
  </g>
);
const L03: CenaFC = (p) => {
  const { f, dur } = p, fs = pal(p, "sabe"), c = cam(f, dur, { s: 1 }, { s: 1.07, x: 20 }), falou = f >= fs + 18;
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.5}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="l3" passo={38} op={0.16} /></Svg></Camada>
      <Camada c={c}><Peca n={falou && Math.floor(f / 5) % 2 ? "ecu_fig5_sorriso" : "ecu_fig5_neutro"} x={1040} y={570} sx={1.1} sy={1.1} />
        <Svg><Balao x={110} y={150} w={520} h={300} cor={AMBAR_S} fundo={AMBAR_L} seed="pens" q={sobe(f, fs, 12, (n) => n)} />{[0, 1, 2].map((k) => <Bloco key={k} pts={elipse(660 + k * 44, 480 + k * 34, 22 - k * 5)} cor={AMBAR_L} corTraco={AMBAR_S} seed={`bl${k}`} suave op={f >= fs ? 1 : 0} />)}
          {falou ? <Balao x={1390} y={600} w={470} h={280} cor={N.tinta} fundo={N.papelL} seed="fala" q={sobe(f, fs + 18, 22, (n) => n)} ponta={[1330, 800]} /> : null}</Svg></Camada>
    </>
  );
};
const L04: CenaFC = ({ f, dur }) => (
  <AbsoluteFill style={{ background: PELE }}><Camada c={cam(f, dur, { s: 1 }, { s: 1.08 })}><Peca n="macro_olhos_foco" x={960 + Math.sin(f / 8) * 46} y={500} sx={1.3} sy={1.3} /></Camada></AbsoluteFill>
);
const L05: CenaFC = (p) => {
  const { f, dur } = p, m = ["rosto", "tom", "respiração", "mão"].map((w) => pal(p, w)), z = m.reduce((a, x) => a + 0.025 * pulso(f, x), 0);
  const c0 = cam(f, dur, { s: 1, y: 0 }, { s: 1.09, y: 20 }), c = { ...c0, s: c0.s * (1 + z) }, q = (k: number) => sobe(f, m[k], 8, (n) => n), ar = Math.sin(f / 9) * 6;
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><Janela x={1420} y={130} w={330} h={360} /><Chao y={940} /></Svg></Camada>
      <Camada c={c}><Boneco x={960} y={1150 - ar * 0.4} esc={1.9} busto cab={5} bD={[20, -100 + Math.sin(f / 2.5) * 7]} frenteD cabRot={Math.sin(f / 16) * 3} />
        <Svg>
          <Pena pts={fecha(elipse(960, 462, 196, 222, 18))} w={12} seed="mr" cor={AMBAR_S} progresso={q(0)} />
          {[0, 1, 2].map((k) => <Pena key={k} pts={[[1150 + k * 44, 500 - k * 22], [1184 + k * 50, 560], [1150 + k * 44, 620 + k * 22]]} w={11} seed={`mt${k}`} cor={AMBAR_S} progresso={sobe(f, m[1] + k * 3, 6)} />)}
          <Pena pts={[[700, 800 - ar], [740, 752 - ar], [780, 800 - ar]]} w={12} seed="ma1" cor={AMBAR_S} progresso={q(2)} /><Pena pts={[[700, 850 + ar], [740, 898 + ar], [780, 850 + ar]]} w={12} seed="ma2" cor={AMBAR_S} progresso={q(2)} />
          <Pena pts={fecha(elipse(960, 905, 96, 84, 14))} w={12} seed="mm" cor={AMBAR_S} progresso={q(3)} />
        </Svg></Camada>
    </>
  );
};
const L06: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.28, x: 60, y: -60 }, { s: 1.02 }, VAIVEM);
  return (<><Fundo /><Rua c={c} y={700} seed="rua4" /><Camada c={c}><Povo f={f * 1.6} marcas /><Boneco x={1060} y={1070} esc={0.8} expr="foco" numero={100} /></Camada></>);
};
const L07: CenaFC = (p) => {
  const { f, dur } = p, fg = pal(p, "ganha"), c = cam(f, dur, { s: 1.02, y: 30 }, { s: 1.09, y: -40, x: 30 });
  return (
    <><Fundo />
      <Camada c={c} z={0.85}><Svg>
        <Bloco pts={ret(780, 90, 1000, 760)} cor={N.papelL} seed="graf" hach={{ area: [1600, 90, 1780, 850], op: 0.14 }} />
        <Pena pts={[[860, 150], [862, 780], [1720, 782]]} w={9} seed="eixo" suave={false} />
        {[0, 1, 2, 3].map((k) => <Pena key={k} pts={[[862, 660 - k * 150], [1720, 662 - k * 150]]} w={3} seed={`gr${k}`} op={0.3} />)}
        <Pena pts={[[870, 742], [980, 730], [1090, 738], [1200, 722], [1300, 728], [1400, 716]]} w={13} seed="plano" />
        <Pena pts={[[1400, 716], [1470, 640], [1540, 470], [1610, 300], [1680, 150]]} w={16} seed="sobe" progresso={sobe(f, fg, 20, VAIVEM)} />
        {f >= fg + 18 ? <Bloco pts={elipse(1680, 150, 20)} cor={N.tinta} seed="pt" w={0} /> : null}
      </Svg></Camada>
      <Camada c={c}><Boneco x={420} y={1240} esc={1.7} busto cabRot={6} numero={130} /></Camada>
    </>
  );
};
const CX: [number, number, number, number][] = [[920, 620, 300, 260], [1260, 700, 220, 180], [1500, 640, 260, 240], [980, 400, 240, 220], [1300, 540, 180, 160]];
const L08: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.04 }, { s: 1.1, x: 40 });
  return (
    <><Fundo />
      <Camada c={c}><Svg><Chao y={880} />{CX.map(([x, y, w, h], k) => <g key={k} transform={`translate(0 ${-(1 - sobe(f, k * 5 - 4, 9)) * 1000})`}><Caixa x={x} y={y} w={w} h={h} seed={`cx${k}`} cor={k % 2 ? SEPIA_S : SEPIA} /></g>)}</Svg>
        <Boneco x={520} y={1000} esc={0.86} numero={110} /></Camada>
    </>
  );
};
const L09: CenaFC = (p) => {
  const { f, dur } = p, fe = pal(p, "Ela"), c = cam(f, dur, { s: 1.05, x: -60 }, { s: 1.2, x: -170, y: -40 }), k = sobe(f, fe, 6);
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg><Janela x={1250} y={150} w={300} h={360} noite /></Svg></Camada>
      <Camada c={c} z={0.85}><Svg><Chao y={830} cor="#B5A27C" />{CX.slice(0, 3).map(([x, y, w, h], i) => <Caixa key={i} x={x + 620} y={y - 50} w={w} h={h} seed={`cz${i}`} cor={SEPIA_S} />)}<Cama x={330} /></Svg></Camada>
      <Camada c={c}><Boneco x={760} y={655} sentado expr={f < fe ? "neutro" : "cansaco"} cabRot={8 * k} cabDy={6 * k} bD={[20, -70]} frenteD numero={120} />
        <Svg><Bloco pts={ret(764, 536, 44, 70)} cor={k > 0.5 ? AMBAR_L : N.tinta} seed="tel" w={5} />{k > 0.5 ? [0, 1, 2, 3, 4].map((i) => <Pena key={i} seed={`tl${i}`} w={5} cor={AMBAR_S} pts={[[786 + Math.cos(i * 1.2 + 3.4) * 56, 570 + Math.sin(i * 1.2 + 3.4) * 56], [786 + Math.cos(i * 1.2 + 3.4) * 84, 570 + Math.sin(i * 1.2 + 3.4) * 84]]} />) : null}</Svg></Camada>
      <Camada c={c} z={1.1}><Svg><Hachura clip={ret(-300, -300, 2600, 1700)} seed="escuro" passo={17} op={0.2} w={2.6} /></Svg></Camada>
    </>
  );
};
const Copo: React.FC<{ x: number; y: number; esc?: number; seed: string; nivel?: number }> = ({ x, y, esc = 1, seed, nivel = 0.6 }) => (
  <g transform={`translate(${x} ${y}) scale(${esc})`}>
    <Bloco pts={[[-26, -80], [26, -80], [20, 0], [-20, 0]]} cor={N.papelL} seed={seed} w={4} vivo={false} />
    <path d={`M${-25 + 5 * nivel} ${-80 * nivel}H${25 - 5 * nivel}L19 -2H-19Z`} fill={SEPIA} opacity={0.9} />
  </g>
);
type Amigo = { x: number; cab: 1 | 2 | 3 | 4 | 5 };
const AMIGOS: Amigo[] = [{ x: 400, cab: 1 }, { x: 680, cab: 2 }, { x: 1240, cab: 4 }, { x: 1520, cab: 3 }];
const MesaBar: React.FC<{ c: Cam2; f: number; expr: Expr; prt: Expr; riso?: number; brinde?: number }> = ({ c, f, expr, prt, riso = 0, brinde = 0 }) => (
  <>
    <Camada c={c} z={0.6}><Svg><Bloco pts={ret(-200, 560, 2400, 20)} cor={N.tintaL} seed="rodape" w={3} />{[180, 1560].map((x) => <Bloco key={x} pts={ret(x, 180, 200, 250)} cor={N.papelL} seed={`qd${x}`} hach={{ op: 0.22 }} />)}</Svg></Camada>
    <Camada c={c}>
      <Svg><LuzJanela pts={[[880, 196], [1040, 196], [1560, 780], [360, 780]]} k={0.75} /></Svg>
      {AMIGOS.map((a, i) => <Boneco key={i} x={a.x} y={840 - riso * Math.abs(Math.sin(f / 4 + i * 1.3)) * 12} esc={1.1} busto cab={a.cab} expr={expr} cabRot={riso * Math.sin(f / 4 + i) * 6} bE={[10, -50]} bD={[10 + brinde * 5, -50 - brinde * 90]} frenteD={brinde > 0.3} />)}
      <Boneco x={960} y={840 - (prt === "forcado" ? riso * Math.abs(Math.sin(f / 4.6)) * 7 : 0)} esc={1.1} busto expr={prt} bE={[10, -50]} bD={[10 + brinde * 5, -50 - brinde * 90]} frenteD={brinde > 0.3} numero={110} />
      <Svg>
        <Mesa x={240} y={770} w={1440} h={340} seed="bar" />
        {[400, 680, 960, 1240, 1520].map((x, i) => <Copo key={i} x={x + 70 - brinde * 40} y={770 - brinde * 125} seed={`cp${i}`} nivel={0.4 + (i % 3) * 0.2} />)}
        <Bloco pts={[[-22, 0], [-22, -90], [-9, -112], [-9, -150], [9, -150], [9, -112], [22, -90], [22, 0]].map(([x, y]) => [x + 830, y + 770] as Pt)} cor={N.tintaL} seed="garrafa" />
        <Pena pts={[[960, -80], [960, 120]]} w={7} seed="fio" vivo={false} /><Bloco pts={[[900, 120], [1020, 120], [1060, 200], [860, 200]]} cor={N.tintaL} seed="lust" /><Bloco pts={elipse(960, 206, 34, 20)} cor={AMBAR_L} corTraco={AMBAR_S} seed="lamp" suave />
      </Svg>
    </Camada>
  </>
);
const L10: CenaFC = ({ f, dur }) => (<><Fundo /><MesaBar c={cam(f, dur, { s: 1.12, y: -10 }, { s: 1.03 })} f={f} expr="sorriso" prt="sorriso" riso={0.3} /><TextoTela texto="SEXTA-FEIRA" x={330} y={130} f={f} em={2} tam={80} rot={-4} /></>);
const L11: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.02, x: -20 }, { s: 1.09, x: 30 }), g = Math.sin(f / 5);
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><LuzJanela pts={[[600, -100], [1300, -100], [1900, 1100], [0, 1100]]} k={0.55} /></Svg></Camada>
      <Camada c={c} z={0.9}><Boneco x={240} y={1270} esc={1.7} busto cab={2} expr="sorriso" cabRot={10} /><Boneco x={1700} y={1280} esc={1.7} busto cab={3} expr="sorriso" cabRot={-10} /></Camada>
      <Camada c={c}><Boneco x={900} y={1250} esc={1.9} busto cab={4} expr={Math.floor(f / 5) % 2 ? "riso" : "sorriso"} cabRot={g * 4} bE={[50 + g * 22, -50]} bD={[64 - g * 26, -40]} frenteE frenteD />
        <Svg><Balao x={1180} y={140} w={600} h={330} cor={N.tinta} fundo={N.papelL} seed="hist" q={lin(f, 4, dur, 0, 0.8)} linhas={4} ponta={[1110, 520]} /></Svg></Camada>
    </>
  );
};
const L12: CenaFC = (p) => {
  const { f, dur } = p, ff = pal(p, "final"), c = cam(f, dur, { s: 1.02 }, { s: 1.1, x: -30, y: -20 });
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><LuzJanela pts={[[900, -100], [1700, -100], [2300, 1100], [500, 1100]]} k={0.5} /></Svg></Camada>
      <Camada c={c}>
        <Svg><Balao x={1300} y={590} w={600} h={300} cor={N.tinta} fundo={N.papelL} seed="hist" q={lin(f, 0, dur, 0.12, 0.34)} linhas={4} ponta={[1960, 960]} />
          <Balao x={900} y={80} w={700} h={330} cor={AMBAR_S} fundo={AMBAR_L} seed="fim" q={sobe(f, ff - 8, 14, (n) => n)} linhas={4} />
          {f >= ff + 4 ? <Bloco pts={elipse(1420, 366, 17)} cor={AMBAR_S} seed="ponto" w={0} /> : null}
          {[0, 1, 2].map((k) => <Bloco key={k} pts={elipse(860 - k * 38, 430 + k * 20, 20 - k * 5)} cor={AMBAR_L} corTraco={AMBAR_S} seed={`bp${k}`} suave op={f >= ff - 8 ? 1 : 0} />)}</Svg>
        <Boneco x={520} y={1250} esc={1.9} busto expr={f < ff + 10 ? "neutro" : "cansaco"} cabRot={5} numero={130} />
      </Camada>
    </>
  );
};
const L13: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.05 }, { s: 1.13, y: -20 }), bate = -Math.abs(Math.sin((f / 7) * Math.PI)) * 16;
  return (
    <><Fundo />
      <Camada c={c}><Svg>
        <Bloco pts={ret(-300, 760, 2600, 600)} cor={SEPIA} seed="tampo" hach={{ area: [-300, 900, 2300, 1200], op: 0.3, passo: 22 }} />
        <Bloco pts={[[340, 1100], [420, 640], [560, 560], [760, 580], [820, 700], [800, 800], [640, 860], [600, 1100]]} cor={PELE} seed="maoE" suave w={8} hach={{ area: [340, 800, 820, 1100], op: 0.28 }} />
        <g transform="translate(960 800) scale(3.4)"><Copo x={0} y={0} seed="copao" nivel={0.55} /></g>
        <Bloco pts={[[1580, 1100], [1500, 640], [1360, 560], [1160, 580], [1100, 700], [1120, 800], [1280, 860], [1320, 1100]]} cor={PELE} seed="maoD" suave w={8} hach={{ area: [1100, 800, 1580, 1100], op: 0.28 }} />
        <g transform={`rotate(${bate} 1300 600)`}><Bloco pts={[[1290, 640], [1210, 520], [1150, 470], [1110, 500], [1150, 570], [1210, 660]]} cor={PELE} seed="dedo" suave w={8} /></g>
        {[0, 1, 2, 3].map((k) => <Pena key={k} pts={[[1180 + k * 44, 640 + k * 14], [1150 + k * 44, 720 + k * 12]]} w={5} seed={`dd${k}`} op={0.7} />)}
      </Svg></Camada>
    </>
  );
};
const L14: CenaFC = ({ f, dur }) => {
  const f0 = 8, c = mix(cam(f, dur, { s: 1.08 }, { s: 1.12 }), { x: 0, y: -130, s: 1.6 }, sobe(f, f0 + 15, 34, VAIVEM));
  return (<><Fundo /><MesaBar c={c} f={f} expr={f < f0 ? "sorriso" : "riso"} prt={f < f0 + 15 ? "sorriso" : "forcado"} riso={f < f0 ? 0.2 : 1} /></>);
};
const L15: CenaFC = ({ f, dur }) => (<><Fundo /><MesaBar c={cam(f, dur, { s: 1.26, y: -40 }, { s: 1.02 }, VAIVEM)} f={f} expr="riso" prt="forcado" riso={1} brinde={sobe(f, 6, 12)} /></>);
const L16: CenaFC = (p) => {
  const { f, dur } = p, fs = pal(p, "sozinho"), k = sobe(f, fs - 8, 16, VAIVEM), c = cam(f, dur, { s: 1 }, { s: 1.07 });
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.8} style={{ filter: `blur(${(k * 16).toFixed(1)}px) grayscale(${k})`, opacity: 1 - 0.45 * k }}><Peca n="ecu_fig4_riso" x={230} y={560} sx={0.72} sy={0.72} /><Peca n="ecu_fig1_riso" x={1700} y={590} sx={0.72} sy={0.72} /></Camada>
      <Camada c={c} z={0.8}><Svg><g opacity={k}><Hachura clip={ret(-200, -200, 760, 1500)} seed="hE" passo={16} op={0.5} w={3} /><Hachura clip={ret(1360, -200, 760, 1500)} seed="hD" passo={16} op={0.5} w={3} ang={-58} /></g></Svg></Camada>
      <Camada c={c}><Peca n={f < fs ? "ecu_cab_forcado" : "ecu_cab_tristeza"} x={940} y={620} sx={1.05} sy={1.05} /><NumeroMotivo x={1330} y={260} tam={150} /></Camada>
    </>
  );
};
const L17: CenaFC = (p) => {
  const { f, dur } = p, fx = pal(p, "sete"), s = 1 + 0.14 * (f / dur);
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>
        <NumeroMotivo x={960} y={560} tam={280} ancora="centro" rot={-3} />
        <Svg>{Array.from({ length: 7 }, (_, k) => <Pena key={k} pts={[[750 + k * 70, 630], [746 + k * 70, 750]]} w={15} seed={`t${k}`} cor={N.papelS} progresso={sobe(f, fx + k * 3, 4)} />)}</Svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Cap2: Capitulo = { ...CAP2, cenas: { L01, L02, L03, L04, L05, L06, L07, L08, L09, L10, L11, L12, L13, L14, L15, L16, L17 } };
void AMBAR;
