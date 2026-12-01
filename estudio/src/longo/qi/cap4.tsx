// CAP 4 — Dia 7: o silêncio (19 linhas). A ligação para a mãe (ela nunca aparece; nunca se mostra o que ele entendeu).
// Azul frio (petróleo) só na L11. Número-motivo SEM brilho (fosco) neste capítulo.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Boneco, Peca, type Expr } from "../Boneco";
import { type Capitulo, type CenaFC, NumeroMotivo, SeloDia } from "../Longo";
import { AMBAR, AMBAR_S, Bloco, Camada, Fundo, Hachura, N, PRETO, Pena, SEPIA, SEPIA_S, Svg, Txt, VAIVEM, cam, elipse, lin, pulso, ret, rng, sobe, type Cam2, type Pt } from "../desenho";
import { tPalavra } from "../dados";
import { loc } from "./cap1";
import { CAP4 } from "./dados";
import { Celular, Chao, Janela, Rabisco } from "./objetos";

const pal = (p: Parameters<CenaFC>[0], w: string) => loc(p, tPalavra(p.l, w));
export const FOSCO = "#9C8A63";

export const Sofa: React.FC<{ x: number; y: number; w: number; e?: number }> = ({ x, y, w, e = 1 }) => (
  <g>
    <Bloco pts={ret(x, y - 200 * e, w, 230 * e)} cor={SEPIA_S} seed="sofaC" hach={{ area: [x + w * 0.6, y - 200 * e, x + w, y + 30 * e], op: 0.35 }} />
    <Bloco pts={ret(x - 66 * e, y - 110 * e, 84 * e, 270 * e)} cor={SEPIA} seed="sofaE" /><Bloco pts={ret(x + w - 18 * e, y - 110 * e, 84 * e, 270 * e)} cor={SEPIA} seed="sofaD" hach={{ op: 0.35 }} />
    <Bloco pts={ret(x + 10 * e, y, w - 20 * e, 120 * e)} cor={SEPIA} seed="sofaA" hach={{ area: [x, y + 70 * e, x + w, y + 120 * e], op: 0.35 }} />
    <Pena pts={[[x + w / 2, y + 4 * e], [x + w / 2 + 2, y + 116 * e]]} w={4} seed="sofaL" op={0.7} />
  </g>
);
const Sala: React.FC<{ c: Cam2 }> = ({ c }) => (
  <>
    <Camada c={c} z={0.6}><Svg><Janela x={190} y={150} w={300} h={380} luz={0.35} /><Bloco pts={ret(1480, 170, 230, 180)} cor={N.papelL} seed="quadroS" hach={{ op: 0.2 }} /></Svg></Camada>
    <Camada c={c} z={0.85}><Svg><Chao y={860} cor="#B5A27C" /><Sofa x={560} y={700} w={800} /><Pena pts={[[1560, 860], [1562, 420]]} w={9} seed="abaj" /><Bloco pts={[[1500, 420], [1624, 420], [1596, 330], [1528, 330]]} cor={N.papelS} seed="cupula" hach={{ op: 0.3 }} /></Svg></Camada>
  </>
);
/** PRT no sofá com o celular na orelha */
const NoSofa: React.FC<{ expr: Expr; num?: boolean; cabRot?: number }> = ({ expr, num = true, cabRot = 4 }) => (
  <>
    <Boneco x={960} y={700} sentado expr={expr} cabRot={cabRot} bD={[100, 140]} frenteD numero={num ? 120 : false} corNumero={FOSCO} />
    <Svg><g transform="rotate(-14 1034 390)"><Bloco pts={ret(1016, 352, 34, 70)} cor={N.tinta} seed="fone" w={4} /></g></Svg>
  </>
);
/** ícone da chamada (a mãe é só um nome na tela) */
const Chamada: React.FC<{ x: number; y: number; f: number; e?: number; prato?: boolean }> = ({ x, y, f, e = 1, prato }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    {[0, 1].map((k) => { const q = ((f + k * 18) % 36) / 36; return <Pena key={k} pts={[...elipse(0, 0, 150 + q * 70, 96 + q * 46, 22), [150 + q * 70, 0] as Pt]} w={5} seed={`ch${k}`} op={0.5 * (1 - q)} cor={N.tintaL} vivo={false} />; })}
    <Bloco pts={elipse(0, 0, 150, 96, 24)} cor={N.papelL} seed="chamada" suave w={6} />
    {prato ? <><Bloco pts={elipse(0, 10, 78, 26, 16)} cor={N.papelS} seed="prt1" suave w={5} /><Pena pts={[[-30, -20], [-18, -44], [-30, -66]]} w={5} seed="vp1" op={0.7} /><Pena pts={[[14, -20], [26, -44], [14, -66]]} w={5} seed="vp2" op={0.7} /></> : <>
      <Pena pts={[[-104, -16], [-92, 22], [-58, 34], [-48, 18], [-66, 10], [-80, -6], [-78, -24], [-92, -32], [-104, -16]]} w={8} seed="gancho" />
      <Txt x={34} y={26} tam={72}>MÃE</Txt></>}
  </g>
);
const ondas = (cx: number, cy: number, f: number, n: number, e: number, cor: string = N.tinta) => Array.from({ length: n }, (_, k) => {
  const q = ((f * 1.2 + k * (40 / n)) % 40) / 40, r = (70 + q * 520) * e;
  return <Pena key={k} seed={`on${k}`} w={(6 + 12 * e) * (1 - q * 0.5)} cor={cor} op={Math.sin(Math.min(1, q * 1.15) * Math.PI) ** 0.6} pts={[-0.55, -0.28, 0, 0.28, 0.55].map((a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.25] as Pt)} />;
});

const L01: CenaFC = (p) => {
  const { f, dur } = p, fx = pal(p, "Doze"), c = cam(f, dur, { s: 1.02 }, { s: 1.1, y: -20 });
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg><Janela x={1380} y={140} w={320} h={360} luz={0.3} /><Chao y={900} cor="#B5A27C" /><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c4a" passo={30} op={0.1} /></Svg></Camada>
      <Camada c={c}><Boneco x={900} y={1290} esc={1.8} busto expr="cansaco" numero={f >= fx ? 170 : false} corNumero={FOSCO} /></Camada>
      <SeloDia n={7} x={f >= fx ? 450 : 330} y={190} f={f} em={f >= fx ? fx : -20} tam={104} numero={f >= fx ? "12.800" : undefined} corNumero={FOSCO} />
    </>
  );
};
const L02: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.04, y: -20 }, { s: 1.12, y: -50, x: 20 });
  return (<><Fundo cor={N.papelS} /><Sala c={c} /><Camada c={c}><NoSofa expr="neutro" /><Svg><Chamada x={1560} y={470} f={f} e={sobe(f, 6, 8) * 0.9 + 0.1} /></Svg></Camada></>);
};
const L03: CenaFC = (p) => {
  const { f, dur } = p, fc = pal(p, "contar"), c = cam(f, dur, { s: 1.02 }, { s: 1.12, x: 20, y: -30 }), abre = f >= fc && Math.floor((f - fc) / 5) % 3 !== 2;
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg><Janela x={190} y={150} w={300} h={380} luz={0.35} /><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c4b" passo={30} op={0.1} /></Svg></Camada>
      <Camada c={c}><Boneco x={860} y={1290} esc={1.8} busto expr={abre ? "fala" : f < fc ? "sorriso" : "neutro"} cabRot={-3} bD={[100, 140]} frenteD numero={150} corNumero={FOSCO} />
        <Svg><g transform="rotate(-14 1000 700)"><Bloco pts={ret(972, 640, 58, 120)} cor={N.tinta} seed="fone3" w={5} /></g></Svg></Camada>
    </>
  );
};
const Ondas: React.FC<{ f: number; dur: number; e: number; n: number; zoom: number; expr: Expr; x?: number }> = ({ f, dur, e, n, zoom, expr, x = 0 }) => {
  const c = cam(f, dur, { s: zoom, x: x + 80, y: -90 }, { s: zoom * 1.06, x: x + 110, y: -100 });
  return (<><Fundo cor={N.papelS} /><Sala c={c} /><Camada c={c}><NoSofa expr={Math.floor(f / 5) % 3 === 2 ? "neutro" : expr} num={false} /><Svg>{ondas(1070, 388, f, n, e)}</Svg></Camada></>);
};
const L04: CenaFC = ({ f, dur }) => <Ondas f={f} dur={dur} e={1} n={5} zoom={1.05} expr="fala" />;
const L05: CenaFC = (p) => <Ondas f={p.f} dur={p.dur} e={p.f < pal(p, "simplifica") ? 0.8 : 0.5} n={4} zoom={1.3} expr="fala" />;
const L06: CenaFC = ({ f, dur }) => <Ondas f={f} dur={dur} e={0.26} n={3} zoom={1.65} expr="fala" x={-20} />;
const Balao: React.FC<{ children: React.ReactNode; k?: number }> = ({ children, k = 1 }) => (
  <g><Bloco pts={[[560, 250], [1420, 250], [1470, 300], [1470, 640], [1420, 690], [760, 690], [640, 800], [680, 690], [560, 690], [510, 640], [510, 300]]} cor={N.papelL} seed="balao4" w={8} op={k} />{children}</g>
);
const L07: CenaFC = (p) => {
  const { f, dur } = p, ff = pal(p, "frase"), c = cam(f, dur, { s: 1.02 }, { s: 1.1, y: -10 }), k = sobe(f, ff - 6, 12, VAIVEM);
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c4c" passo={30} op={0.12} /></Svg></Camada>
      <Camada c={c}><Svg><Balao>
        {[0, 1, 2, 3].map((i) => <Rabisco key={i} x={600} y={330 + i * 86} w={(i === 3 ? 480 : 780) * (i === 1 ? 1 - 0.62 * k : 1)} seed={`fr${i}`} esp={11} progresso={i === 1 ? 1 : 1 - k} op={i === 1 ? 1 : 1 - k} />)}
      </Balao></Svg></Camada>
      <Camada c={c} z={1.15}><Boneco x={330} y={1380} esc={1.5} busto expr="fala" cabRot={6} /></Camada>
    </>
  );
};
const L08: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.1, y: -10 }, { s: 1.16, y: 10 }), k = lin(f, 6, 30), r = rng("pingo");
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c4c" passo={30} op={0.12} /></Svg></Camada>
      <Camada c={c}><Svg><Balao>
        <Rabisco x={600} y={416} w={296} seed="fr1" esp={11} op={1 - k} />
        {Array.from({ length: 11 }, (_, i) => { const x = 610 + i * 27 + r() * 10, q = Math.max(0, k * 1.5 - r() * 0.5), y = 420 + q * q * 330; return q > 0 && y < 668 ? <Bloco key={i} pts={[[x, y - 20 - q * 26], [x + 8, y], [x, y + 10], [x - 8, y]]} cor={N.tinta} seed={`pg${i}`} suave w={0} /> : null; })}
        <Bloco pts={elipse(760, 672, 190 * Math.min(1, k * 1.3), 12 * Math.min(1, k * 1.3), 16)} cor={N.tinta} seed="poca4" suave w={0} op={k > 0.3 ? 1 : 0} />
      </Balao></Svg></Camada>
      <Camada c={c} z={1.15}><Boneco x={330} y={1380} esc={1.5} busto expr="tristeza" cabRot={6} /></Camada>
    </>
  );
};
const L09: CenaFC = (p) => {
  const { f, dur } = p, fe = pal(p, "Ela não"), c = cam(f, dur, { s: 1 }, { s: 1.08, x: 10 });
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c4d" passo={34} op={0.12} /></Svg></Camada>
      <Camada c={c}><Peca n={f < fe ? "ecu_cab_tristeza" : "ecu_cab_carinho"} x={900} y={640} sx={1.05} sy={1.05} />
        <Svg><g transform="rotate(-12 1290 700)"><Bloco pts={ret(1235, 520, 130, 300)} cor={N.tinta} seed="fone9" w={7} /></g></Svg><NumeroMotivo x={1330} y={250} tam={140} cor={FOSCO} /></Camada>
    </>
  );
};
const L10: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.03, x: -20 }, { s: 1.1, x: 20 }), bate = Math.abs(Math.sin((f / 15) * Math.PI)), x = 640 - bate * 260;
  return (
    <><Fundo />
      <Camada c={c}><Svg><Chao y={900} />
        <Bloco pts={ret(1130, 240, 220, 660)} cor={SEPIA} seed="parede10" hach={{ area: [1260, 240, 1350, 900], op: 0.4 }} />
        <Bloco pts={ret(1130, 440, 150, 240)} cor={N.tinta} seed="buraco10" w={5} />
        <Bloco pts={elipse(x + 330, 560, 150, 150, 26)} cor={AMBAR} corTraco={N.tinta} seed="peca10" suave w={8} hach={{ cor: AMBAR_S, op: 0.4, area: [x + 370, 410, x + 480, 710] }} />
        {bate < 0.2 ? [0, 1, 2].map((k) => <Pena key={k} seed={`imp${k}`} w={7} pts={[[1110, 440 + k * 120], [1050 - k * 6, 410 + k * 130]]} />) : null}
      </Svg></Camada>
    </>
  );
};
const L11: CenaFC = (p) => {
  const { f, dur } = p, fn = pal(p, "nunca"), k = sobe(f, fn - 4, 12), c = cam(f, dur, { s: 1.02 }, { s: 1.08 });
  return (
    <AbsoluteFill style={{ background: N.petroleo }}>
      <Camada c={c}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="azul" passo={22} cor={N.petroleoS} op={0.5} w={3} /><Bloco pts={elipse(960, 500, 300, 300, 30)} cor={N.petroleoL} corTraco={N.petroleoS} seed="azulc" suave w={8} hach={{ cor: N.petroleoS, op: 0.4 }} />
        <Bloco pts={[[1920 + 300 - 2500 * k, -200], [2400, -200], [2400, 1400], [1920 + 100 - 2500 * k, 1400]]} cor={PRETO} seed="preto11" w={0} />
        {k >= 1 ? <><Pena pts={[[760, 500], [860, 560], [960, 580], [1060, 560], [1160, 500]]} w={14} seed="olhof" cor={N.papelS} />{[0, 1, 2, 3, 4].map((i) => <Pena key={i} seed={`cil${i}`} w={7} cor={N.papelS} pts={[[800 + i * 80, 548 + (i === 2 ? 34 : i % 4 ? 24 : 0)], [790 + i * 85, 610 + (i === 2 ? 40 : i % 4 ? 30 : 0)]]} />)}</> : null}
      </Svg></Camada>
    </AbsoluteFill>
  );
};
const Palavra: React.FC<{ x: number; y: number; w: number; seed: string; rot?: number }> = ({ x, y, w, seed, rot = 0 }) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + 30})`}><Bloco pts={ret(x, y, w, 60)} cor={N.papelL} seed={seed} w={5} vivo={false} /><Rabisco x={x + 16} y={y + 30} w={w - 32} seed={seed + "r"} esp={7} /></g>
);
const L12: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.04, y: 20 }, { s: 1.1, y: -30 }), r = rng("pilha");
  return (
    <><Fundo />
      <Camada c={c}><Svg><Chao y={920} />{Array.from({ length: 11 }, (_, k) => { const w = 200 + r() * 160, q = k < 4 ? 1 : sobe(f, (k - 4) * 6, 6); return <g key={k} transform={`translate(0 ${-(1 - q) * 900})`}><Palavra x={1000 - w / 2 + (r() - 0.5) * 50} y={860 - k * 62} w={w} seed={`pv${k}`} rot={(r() - 0.5) * 5} /></g>; })}</Svg>
        <Boneco x={520} y={1020} esc={0.9} expr="neutro" numero={120} corNumero={FOSCO} /></Camada>
    </>
  );
};
const L13: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.03, x: -20 }, { s: 1.1, x: 30 });
  return (
    <><Fundo />
      <Camada c={c}><Svg><Chao y={920} />
        <Bloco pts={ret(1180, 170, 520, 750)} cor={SEPIA} seed="estE" hach={{ area: [1560, 170, 1700, 920], op: 0.35 }} />
        {Array.from({ length: 6 }, (_, k) => <Bloco key={k} pts={elipse(1320 + (k % 2) * 240, 300 + Math.floor(k / 2) * 230, 70, 70, 20)} cor={N.tinta} seed={`fur${k}`} suave w={5} />)}
        {[0, 1, 2].map((k) => { const t = (f - k * 14 + 60) % 42, vai = Math.min(1, t / 12), cai = Math.max(0, (t - 12) / 30), x = 420 + vai * 560 - cai * 130, y = 320 + k * 190 + cai * cai * (560 - k * 190); return <Palavra key={k} x={x} y={y} w={260} seed={`vo${k}`} rot={cai * (k % 2 ? 50 : -40)} />; })}
        <Pena pts={[[240, 915], [700, 919], [1100, 915]]} w={5} seed="chaol" op={0.5} />
      </Svg></Camada>
    </>
  );
};
const L14: CenaFC = (p) => {
  const { f, dur } = p, fd = pal(p, "deixa"), fa = pal(p, "almoço"), c = cam(f, dur, { s: 1.02 }, { s: 1.14, x: 30, y: -30 });
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg><Janela x={190} y={150} w={300} h={380} luz={0.35} /><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c4b" passo={30} op={0.1} /></Svg></Camada>
      <Camada c={c}><Boneco x={860} y={1290} esc={1.8} busto expr={f < fd ? "tristeza" : "forcado"} cabRot={-3} bD={[100, 140]} frenteD numero={150} corNumero={FOSCO} />
        <Svg><g transform="rotate(-14 1000 700)"><Bloco pts={ret(972, 640, 58, 120)} cor={N.tinta} seed="fone3" w={5} /></g><Chamada x={1470} y={520} f={f} e={0.95 + 0.1 * pulso(f, fa, 8)} prato={f >= fa} /></Svg></Camada>
    </>
  );
};
const L15: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.1 }, { s: 1.16 }), apagou = f >= 8;
  if (f >= dur - 6) return <AbsoluteFill style={{ background: PRETO }} />;
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c4e" passo={38} op={0.14} />
        <Celular x={700} y={80} w={520} h={940}>{apagou ? <Bloco pts={ret(720, 126, 480, 836)} cor={N.tinta} seed="telaoff" w={0} /> : <><Chamada x={960} y={420} f={f} e={1.25} /><Bloco pts={elipse(960, 780, 70, 70, 20)} cor={N.tintaL} seed="desl" suave w={6} /><Pena pts={[[925, 780], [995, 780]]} w={14} seed="desl2" cor={N.papelL} /></>}</Celular>
      </Svg></Camada>
    </>
  );
};
const L16: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.5, y: 150 }, { s: 1, y: 0 }, VAIVEM);
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.7}><Svg><Janela x={220} y={90} w={420} h={520} luz={0.25} /><Bloco pts={ret(1300, 150, 330, 250)} cor={N.papelL} seed="qg" hach={{ op: 0.2 }} /><Hachura clip={ret(-300, -300, 2600, 1300)} seed="c4f" passo={26} op={0.12} /></Svg></Camada>
      <Camada c={c}><Svg><Chao y={930} cor="#B5A27C" /><Sofa x={770} y={850} w={380} e={0.48} /></Svg><Boneco x={960} y={850} sentado esc={0.48} expr="tristeza" cabRot={8} numero={70} corNumero={FOSCO} /></Camada>
    </>
  );
};
const L17: CenaFC = (p) => {
  const { f, dur } = p, fm = pal(p, "melhor"), c = cam(f, dur, { s: 1.03 }, { s: 1.1, x: 30 }), apaga = sobe(f, fm + 16, 14, VAIVEM);
  return (
    <><Fundo />
      <Camada c={c}><Svg><Chao y={920} />
        {f >= fm ? <g><clipPath id="clipMelhor"><rect x={900 + 900 * apaga} y={200} width={1000} height={500} /></clipPath><g clipPath="url(#clipMelhor)" transform={`translate(1330 520) scale(${1.25 - 0.25 * sobe(f, fm, 6)}) translate(-1330 -520)`}><Txt x={1330} y={590} tam={230}>MELHOR</Txt></g>
          {apaga > 0 && apaga < 1 ? <Bloco pts={ret(880 + 900 * apaga, 330, 44, 330)} cor={SEPIA} seed="borracha" /> : null}</g> : null}
      </Svg><Boneco x={480} y={1020} esc={0.9} expr="tristeza" numero={120} corNumero={FOSCO} /></Camada>
    </>
  );
};
const Grupo: React.FC<{ x: number; y: number; e: number; f: number; sil?: number }> = ({ x, y, e, f, sil = 0 }) => (
  <>{([[-150, 1], [-70, 3], [10, 5], [90, 2], [170, 4]] as [number, 1 | 2 | 3 | 4 | 5][]).map(([dx, cab], i) => <Boneco key={i} x={x + dx * e} y={y - Math.abs(Math.sin(f / 7 + i)) * 5 * e} esc={e} cab={cab} expr="sorriso" silhueta={sil} />)}</>
);
const L18: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.04 }, { s: 1.1, x: -40 }), k = f / dur;
  return (
    <><Fundo />
      <Camada c={c} z={0.7}><Svg><Chao y={720} /></Svg><Grupo x={1420 + 120 * k} y={860 - 150 * k} e={0.62 - 0.36 * k} f={f} sil={0.35} /></Camada>
      <Camada c={c}><Boneco x={560 - 190 * k} y={1120 + 20 * k} esc={1.1 + 0.25 * k} silhueta={1} pE={[Math.sin(f / 6) * 14, 0]} pD={[-Math.sin(f / 6) * 14, 0]} numero={130} corNumero={FOSCO} /></Camada>
    </>
  );
};
const L19: CenaFC = (p) => {
  const { f, dur } = p, fd = pal(p, "dobra"), fn = pal(p, "número"), len = 250 * (1 + sobe(f, fd, 7)) * (1 + sobe(f, fn, 7)) * (1 + 0.1 * lin(f, fn + 10, dur));
  const c = cam(f, dur, { s: 1.08, x: -60 }, { s: 1, x: 0 });
  return (
    <><Fundo />
      <Camada c={c}><Svg><Chao y={900} />
        <Bloco pts={ret(420, 790, len, 56)} cor={N.tinta} seed="regua19" w={5} />
        {Array.from({ length: Math.floor(len / 26) }, (_, k) => <rect key={k} x={430 + k * 26} y={790} width={5} height={k % 5 === 0 ? 30 : 17} fill={N.papelL} />)}
        <Pena pts={[[420, 760], [420, 870]]} w={8} seed="r19a" /><Pena pts={[[420 + len, 760], [420 + len, 870]]} w={8} seed="r19b" />
      </Svg>
        <Grupo x={420 + len + 110} y={900} e={Math.max(0.16, 0.5 * (250 / len) ** 0.75)} f={f} sil={0.5} />
        <Boneco x={300} y={900} esc={0.56} silhueta={1} numero={110} corNumero={FOSCO} />
      </Camada>
    </>
  );
};

export const Cap4: Capitulo = { ...CAP4, cenas: { L01, L02, L03, L04, L05, L06, L07, L08, L09, L10, L11, L12, L13, L14, L15, L16, L17, L18, L19 } };
void AMBAR; void SEPIA;
