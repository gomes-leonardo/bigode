// CAP 7 — Dia 10 (22 linhas + 8 s de silêncio). Nunca se mostra o que ele entendeu nem a frase do papel: o papel
// aparece sempre de costas, dobrado ou como um traço visto de longe. Fecha no quarto do cap 1, sem o protagonista.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Boneco, Peca } from "../Boneco";
import { type Capitulo, type CenaFC, NumeroMotivo, SeloDia, useNumero } from "../Longo";
import { AMBAR, AMBAR_L, AMBAR_S, Bloco, Camada, EXPO, Fundo, Hachura, Luz, N, PRETO, Pena, SEPIA, SEPIA_S, Svg, VAIVEM, cam, elipse, lin, mix, pulso, ret, sobe, type Cam2, type Pt } from "../desenho";
import { milhar, tPalavra } from "../dados";
import { PELE, Quarto, loc } from "./cap1";
import { Sofa } from "./cap4";
import { CAP7 } from "./dados";
import { Chao, Janela, Mesa, Rabisco } from "./objetos";

const pal = (p: Parameters<CenaFC>[0], w: string) => loc(p, tPalavra(p.l, w));
const escuro = (seed: string, op = 0.16) => <Hachura clip={ret(-300, -300, 2600, 1700)} seed={seed} passo={18} op={op} w={2.6} />;
/** papel dobrado (nunca legível): só a dobra */
const Dobrado: React.FC<{ x: number; y: number; e?: number; rot?: number; seed?: string }> = ({ x, y, e = 1, rot = -8, seed = "dob" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${e})`}>
    <Bloco pts={ret(-110, -70, 220, 140)} cor={N.papelL} seed={seed} w={6} hach={{ area: [40, -70, 110, 70], op: 0.2 }} /><Bloco pts={[[-110, -70], [110, -70], [104, 4], [-104, 8]]} cor={N.papelS} seed={seed + "a"} w={5} hach={{ op: 0.18, passo: 10 }} />
  </g>
);

const L01: CenaFC = ({ f, dur }) => {
  const s = 1 + 0.18 * sobe(f, 0, dur, EXPO);
  return (
    <><Fundo />
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "960px 760px" }}><Svg><Chao y={980} /></Svg>
        <div style={{ position: "absolute", left: 0, top: 0 }}><NumeroMotivo x={-140} y={760} tam={760} rot={-3} /></div><Boneco x={960} y={1060} esc={0.42} /></AbsoluteFill>
      <SeloDia n={10} x={1560} y={900} f={f} em={2} tam={110} rot={4} />
    </>
  );
};
const L02: CenaFC = (p) => {
  const { f, dur } = p, fe = pal(p, "entende"), c = cam(f, dur, { s: 1.02 }, { s: 1.12, y: -30 }), k = sobe(f, fe - 6, 12);
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg><Janela x={1400} y={140} w={320} h={360} noite />{escuro("c7a", 0.2)}<Luz cx={860} cy={640} r={120 + 240 * k} seed="l7a" k={0.4 + 0.6 * k} /></Svg></Camada>
      <Camada c={c}><Boneco x={860} y={1290} esc={1.8} busto expr={f < fe ? "foco" : "espanto"} cabRot={-3} />
        <Svg><Bloco pts={[[700, 520], [760, 470], [800, 560], [790, 700], [730, 760], [690, 660]]} cor={AMBAR_L} seed="reflexo" suave w={0} op={0.55 * k} /></Svg></Camada>
    </>
  );
};
const L03: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.14, y: -40 }, { s: 1, y: 0 }, VAIVEM), k = f / dur;
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.7}><Svg><Janela x={1500} y={140} w={300} h={340} noite /><Chao y={930} cor="#B5A27C" />{escuro("c7b", 0.2 * (1 - k))}<Luz cx={960} cy={560} r={300 + 420 * k} seed="l7b" raios={14} /></Svg></Camada>
      <Camada c={c}><Boneco x={960} y={1010} esc={0.9} expr="sorriso" bE={[30 + 30 * k, 10]} bD={[30 + 30 * k, 10]} /></Camada>
    </>
  );
};
const L04: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1 }, { s: 1.1 }), k = 0.6 + 0.4 * sobe(f, 4, 30) + 0.05 * Math.sin(f / 4);
  return (
    <AbsoluteFill style={{ background: PELE }}><Camada c={c}><Peca n="macro_olhos_espanto" x={960} y={500} sx={1.3} sy={1.3} />
      <Svg>{[-1, 1].map((l) => { const x = 960 + l * 487 - 20, y = 560; return (<g key={l}><Bloco pts={elipse(x, y, 34 * k, 34 * k, 14)} cor="#FFF6DC" corTraco={AMBAR_S} seed={`rf${l}`} suave w={4} />{[0, 1, 2, 3].map((i) => { const a = i * (Math.PI / 2) + 0.4; return <Pena key={i} seed={`rr${l}${i}`} w={7} cor={AMBAR_L} pts={[[x + Math.cos(a) * 40 * k, y + Math.sin(a) * 40 * k], [x + Math.cos(a) * 86 * k, y + Math.sin(a) * 86 * k]]} />; })}</g>); })}</Svg>
    </Camada></AbsoluteFill>
  );
};
const Escrivaninha: React.FC<{ c: Cam2; f: number; luz?: number; children?: React.ReactNode; papel?: boolean }> = ({ c, luz = 1, children, papel = true }) => (
  <>
    <Camada c={c} z={0.6}><Svg><Janela x={1440} y={140} w={300} h={340} noite />{escuro("c7c", 0.16)}{luz > 0 ? <Luz cx={960} cy={500} r={360 * luz} seed="l7c" raios={12} /> : null}</Svg></Camada>
    <Camada c={c}>{children}<Svg><Mesa x={380} y={790} w={1160} h={330} seed="escr" />{papel ? <Bloco pts={[[820, 796], [1110, 796], [1150, 842], [790, 842]]} cor={N.papelL} seed="folha7" w={5} /> : null}</Svg></Camada>
  </>
);
const L05: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.03 }, { s: 1.1, y: -10 });
  return (<><Fundo cor={N.papelS} /><Escrivaninha c={c} f={f}><Boneco x={960} y={860 - 14 * (1 - sobe(f, 0, 10))} esc={1.2} busto expr="foco" cabDy={6} cabRot={3} bD={[18, -66]} maoD="caneta" frenteD bE={[14, -40]} /></Escrivaninha></>);
};
const L06: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1 }, { s: 1.22, x: -60, y: 40 }, EXPO);
  return (
    <><Fundo cor={SEPIA} />
      <Camada c={c}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c7m" passo={30} op={0.2} ang={4} /><Bloco pts={[[260, 420], [1500, 360], [1560, 1160], [200, 1160]]} cor={N.papelL} seed="folha6" w={7} /></Svg>
        <Peca n="macro_mao_caneta" x={1080 + Math.sin(f / 3) * 2} y={430 + Math.cos(f / 4) * 3} sx={0.9} sy={0.9} /></Camada>
    </>
  );
};
const L07: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.08, x: -30 }, { s: 1.14, x: 30 }), h = Math.sin(f / 9) * 30;
  return (
    <><Fundo cor={SEPIA} />
      <Camada c={c}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c7m" passo={30} op={0.2} ang={4} /><g transform="rotate(-2 960 540)"><Bloco pts={ret(330, 110, 1260, 860)} cor={N.papelL} seed="folha7b" w={7} hach={{ area: [1380, 110, 1590, 970], op: 0.1 }} /></g>
        <Bloco pts={elipse(900 + h, 520 + h * 0.3, 60, 16, 12)} cor={N.tintaL} seed="sombraP" suave w={0} op={0.3} /><g transform={`translate(${940 + h} ${330 + h * 0.3}) rotate(24)`}><Bloco pts={[[-13, -190], [13, -190], [13, 130], [0, 176], [-13, 130]]} cor={N.tinta} seed="pena7" w={5} /></g></Svg></Camada>
    </>
  );
};
const Cadeira: React.FC<{ x: number; y: number; e?: number }> = ({ x, y, e = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    <Bloco pts={ret(-110, -330, 26, 340)} cor={N.tintaL} seed="cadA" /><Bloco pts={ret(84, -330, 26, 340)} cor={N.tintaL} seed="cadB" />
    <Bloco pts={ret(-110, -330, 220, 150)} cor={SEPIA_S} seed="cadE" hach={{ op: 0.3 }} /><Bloco pts={[[-130, 0], [130, 0], [150, 40], [-150, 40]]} cor={SEPIA} seed="cadS" /><Bloco pts={ret(-124, 40, 24, 190)} cor={N.tintaL} seed="cadC" /><Bloco pts={ret(100, 40, 24, 190)} cor={N.tintaL} seed="cadD" />
  </g>
);
const L08: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.12, y: -30 }, { s: 1.03, y: 0 });
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg><Janela x={300} y={130} w={300} h={340} noite /><Chao y={860} cor="#B5A27C" />{escuro("c7d", 0.2)}</Svg></Camada>
      <Camada c={c}><Svg><Cadeira x={960} y={640} e={1.1} /><Bloco pts={[[200, 800], [1720, 800], [1900, 1200], [20, 1200]]} cor={SEPIA} seed="mesa8" w={7} hach={{ area: [20, 1000, 1900, 1200], op: 0.3, passo: 22 }} /><Bloco pts={[[790, 880], [1130, 880], [1170, 1010], [750, 1010]]} cor={N.papelL} seed="folha8" w={5} />
        <g transform={`translate(1240 ${930 + Math.sin(f / 10) * 2}) rotate(70)`}><Bloco pts={[[-9, -110], [9, -110], [9, 80], [0, 110], [-9, 80]]} cor={N.tinta} seed="pena8" w={4} /></g></Svg></Camada>
    </>
  );
};
const L09: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.3, x: -260, y: 120 }, { s: 1, x: 0, y: 0 }, VAIVEM);
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.7}><Svg><Janela x={1180} y={90} w={420} h={520} noite /><Bloco pts={ret(1700, 250, 190, 680)} cor={N.tintaL} seed="porta9" hach={{ op: 0.3 }} />{escuro("c7e", 0.22)}<Luz cx={470} cy={760} r={150} seed="l7e" raios={10} /></Svg></Camada>
      <Camada c={c}><Svg><Chao y={930} cor="#B5A27C" /><Mesa x={330} y={850} w={300} h={90} seed="m9" /><Cadeira x={700} y={850} e={0.34} /></Svg><Boneco x={470} y={870} esc={0.4} busto expr="tristeza" /></Camada>
    </>
  );
};
const L10: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.04 }, { s: 1.24, x: 40, y: 60 }, EXPO), cai = sobe(f, 8, 10, (n) => n * n), rola = lin(f, 18, dur, 0, 1);
  return (
    <><Fundo cor={SEPIA} />
      <Camada c={c}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c7m" passo={30} op={0.2} ang={4} /><Bloco pts={[[200, 560], [1300, 520], [1380, 1160], [140, 1160]]} cor={N.papelL} seed="folha10" w={7} />
        <g transform={`translate(${1020 + rola * 90} ${520 + cai * 210}) rotate(${40 + cai * 46 + rola * 6})`}><Bloco pts={[[-15, -230], [15, -230], [15, 150], [0, 200], [-15, 150]]} cor={N.tinta} seed="pena10" w={5} /></g>
        <Bloco pts={[[1900, 300], [1500, 250], [1330, 330], [1250, 300 - 40 * cai], [1200, 350 - 30 * cai], [1290, 420], [1260, 480 - 20 * cai], [1330, 520], [1480, 560], [1900, 620]]} cor={PELE} seed="mao10" suave w={8} hach={{ area: [1300, 470, 1900, 620], op: 0.28 }} />
        {cai >= 1 ? [0, 1].map((k) => <Pena key={k} seed={`bt${k}`} w={6} op={Math.max(0, 1 - (f - 18) / 14)} pts={[[980 + k * 110, 760], [950 + k * 150, 800]]} />) : null}
      </Svg></Camada>
    </>
  );
};
const L11: CenaFC = (p) => {
  const { f, dur } = p, fc = pal(p, "cem"), d = f - fc, c = cam(f, dur, { s: 1.03 }, { s: 1.1 }), nao = Math.sin(f / 2.4) * 9 * Math.min(1, f / 8);
  const aceso = d < 0 ? true : d < 12 ? Math.floor(d / 2) % 2 === 0 : false;
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg>{escuro("c7f", 0.16)}<Luz cx={1000} cy={560} r={330} seed="l7f" raios={12} /></Svg></Camada>
      <Camada c={c}><Boneco x={1000} y={1290} esc={1.8} busto expr="foco" cabRot={nao} />{aceso ? <NumeroMotivo x={330} y={470} tam={300} valor="100" rot={-5} /> : null}
        {d >= 0 && d < 16 ? <Svg><Pena pts={[[300, 420], [840, 250]]} w={30} seed="risco11" progresso={sobe(f, fc, 5)} /></Svg> : null}</Camada>
    </>
  );
};
const L12: CenaFC = ({ f, dur }) => {
  const n = useNumero(), k = sobe(f, 4, dur - 12, VAIVEM), c = cam(f, dur, { s: 1.04 }, { s: 1 });
  return (
    <><Fundo />
      <Camada c={c}><Svg><Pena pts={[[-200, 800], [700, 803], [1300, 799], [2120, 801]]} w={5} seed="hor12" />{Array.from({ length: 8 }, (_, i) => <Pena key={i} seed={`des${i}`} w={5} op={0.35} pts={[[560 + i * 80, 150 + i * 62], [600 + i * 80, 200 + i * 62]]} progresso={sobe(f, i * 8, 6)} />)}</Svg>
        {Array.from({ length: 12 }, (_, i) => <Boneco key={i} x={1250 + i * 52} y={800} esc={0.2 - i * 0.004} cab={((i % 5) + 1) as 1 | 2 | 3 | 4 | 5} silhueta={0.75} />)}
        <NumeroMotivo x={420 + 730 * k} y={300 + 420 * k} tam={220 - 150 * k} valor={milhar(n.v)} /></Camada>
    </>
  );
};
const L13: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.06, x: 30 }, { s: 1.14, x: -10, y: 10 });
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg>{escuro("c7g", 0.16)}<Luz cx={420} cy={420} r={260} seed="l7g" raios={10} /></Svg></Camada>
      <Camada c={c}><Boneco x={420} y={1010} esc={0.62} busto expr="carinho" cabRot={8} />
        <Svg><Bloco pts={[[80, 760], [1840, 760], [2100, 1200], [-180, 1200]]} cor={SEPIA} seed="mesa13" w={7} hach={{ area: [-180, 980, 2100, 1200], op: 0.3, passo: 22 }} />
          <Bloco pts={[[1010, 846], [1420, 830], [1500, 890], [1050, 912]]} cor={N.papelL} seed="folha13" w={5} /><Pena pts={[[1120, 872], [1250, 866], [1360, 868]]} w={5} seed="umalinha" progresso={sobe(f, 4, 14, (n) => n)} ponta={[0.1, 0.2]} /></Svg></Camada>
    </>
  );
};
const L14: CenaFC = (p) => {
  const { f, dur } = p, bs = ["Curta", "Simples", "Daquelas"].map((w) => pal(p, w)), z = bs.reduce((a, x) => a + 0.035 * sobe(f, x, 6), 0), c0 = cam(f, dur, { s: 1 }, { s: 1.05, y: -10 }), c = { ...c0, s: c0.s * (1 + z) };
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.6}><Svg>{escuro("c7h", 0.16)}<Luz cx={960} cy={560} r={340} seed="l7h" raios={12} /></Svg></Camada>
      <Camada c={c}><Boneco x={960} y={1290} esc={1.8} busto expr={f < bs[2] ? "foco" : "carinho"} cabDy={10} cabRot={2} bE={[16, -84]} bD={[16, -84]} frenteE frenteD />
        <Svg><g transform={`rotate(${-2 + Math.sin(f / 12)} 960 960)`}><Bloco pts={ret(760, 830, 400, 270)} cor={N.papelS} seed="costas14" w={7} hach={{ op: 0.22, passo: 12 }} /><Pena pts={[[760, 960], [1160, 964]]} w={4} seed="vinco14" op={0.5} /></g></Svg></Camada>
    </>
  );
};
const L15: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.02 }, { s: 1.2, y: 20 }, EXPO), d = sobe(f, 6, 16, VAIVEM), a = Math.max(0, 1 - d * 2), b = Math.max(0, d * 2 - 1);
  return (
    <><Fundo cor={SEPIA} />
      <Camada c={c}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c7m" passo={30} op={0.2} ang={4} />
        <Bloco pts={ret(660, 540, 600, 220)} cor={N.papelS} seed="dobB" w={7} hach={{ op: 0.16, passo: 12 }} />
        {a > 0 ? <Bloco pts={ret(660, 540 - 220 * a, 600, 220 * a)} cor={N.papelS} seed="dobT" w={7} hach={{ op: 0.16, passo: 12 }} /> : <Bloco pts={ret(660, 540, 600, Math.max(6, 220 * b))} cor={N.papelL} seed="dobF" w={7} />}
        <Bloco pts={[[120, 1200], [260, 700], [420, 600], [640, 610], [700, 700], [620, 800], [520, 860], [480, 1200]]} cor={PELE} seed="mE15" suave w={8} hach={{ area: [120, 860, 700, 1200], op: 0.28 }} />
        <Bloco pts={[[1800, 1200], [1660, 700], [1500, 600], [1280, 610], [1220, 700 - 60 * d], [1300, 800], [1400, 860], [1440, 1200]]} cor={PELE} seed="mD15" suave w={8} hach={{ area: [1220, 860, 1800, 1200], op: 0.28 }} />
      </Svg></Camada>
    </>
  );
};
const L16: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.08, y: -30 }, { s: 1, y: 0 }), n = f < dur / 3 ? 3 : f < (dur * 2) / 3 ? 2 : f < dur * 0.86 ? 1 : 0;
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.7}><Svg><Janela x={1500} y={140} w={300} h={340} noite /><Chao y={930} cor="#B5A27C" />{escuro("c7i", 0.12 + 0.05 * (3 - n))}{n > 0 ? <Luz cx={960} cy={560} r={[0, 190, 380, 600][n]} seed="l7i" raios={n * 5} /> : null}</Svg></Camada>
      <Camada c={c}><Boneco x={960} y={1010} esc={0.9} expr={n > 1 ? "tristeza" : "neutro"} cabDy={n > 1 ? 6 : 0} bD={[14, -30]} maoD="papel" frenteD /></Camada>
    </>
  );
};
const L17: CenaFC = (p) => {
  const { f, dur } = p, fe = pal(p, "entrega");
  if (f < fe) {
    const c = cam(f, fe, { s: 1.03, x: -40 }, { s: 1.08, x: 40 }), a = Math.sin(f / 5), x = 420 + (f / fe) * 660;
    return (
      <><Fundo cor={N.papelS} />
        <Camada c={c} z={0.7}><Svg><Janela x={180} y={140} w={300} h={380} noite /><Chao y={930} cor="#B5A27C" /><Sofa x={760} y={800} w={420} e={0.55} />{escuro("c7j", 0.16)}</Svg></Camada>
        <Camada c={c}><Boneco x={1480} y={1010} esc={0.9} cab={5} expr="neutro" /><Boneco x={x} y={1010 - Math.abs(a) * 7} esc={0.9} expr="carinho" pE={[a * 18, 0]} pD={[-a * 18, 0]} bD={[30, -50]} maoD="papel" frenteD /></Camada>
      </>
    );
  }
  const g = f - fe, c = cam(g, dur - fe, { s: 1.04 }, { s: 1.16 }), k = sobe(g, 2, 16, VAIVEM);
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c}><Svg>{escuro("c7k", 0.14)}
        <Bloco pts={[[2000, 420], [1500, 470], [1330, 560], [1230, 540], [1180, 600], [1260, 690], [1380, 720], [1560, 700], [2000, 760]]} cor="#C9A877" seed="maoOutro" suave w={8} hach={{ area: [1300, 640, 2000, 760], op: 0.28 }} />
        <Dobrado x={640 + 420 * k} y={600} e={1.5} rot={-6 + 4 * k} />
        <Bloco pts={[[-80, 500], [300 + 420 * k, 520], [470 + 420 * k, 600], [520 + 420 * k, 660], [440 + 420 * k, 700], [280 + 420 * k, 720], [-80, 800]]} cor={PELE} seed="maoPrt" suave w={8} hach={{ area: [-80, 680, 900, 800], op: 0.28 }} />
      </Svg></Camada>
    </>
  );
};
const L18: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1 }, { s: 1.08 });
  return (<><Fundo cor={N.papelS} /><Camada c={c} z={0.5}><Svg>{escuro("c7l", 0.12)}</Svg></Camada><Camada c={c}><Peca n={f < 10 ? "ecu_fig5_neutro" : "ecu_fig5_sorriso"} x={960} y={600} sx={1.1} sy={1.1} /></Camada></>);
};
/** 8 s de silêncio: a sala vista pela janela vai ficando pequena até virar o quarto do cap 1; a manhã entra */
const S18: CenaFC = ({ f, dur }) => {
  const k = sobe(f, 0, dur - 20, VAIVEM), c: Cam2 = { x: -1067 * (1 - k) ** 1.4, y: -317 * (1 - k) ** 1.4, s: 4.33 ** (1 - k) }, manha = sobe(f, dur * 0.5, dur * 0.4, (n) => n);
  return (
    <><Fundo /><Quarto c={c} luz={0.15 + 0.85 * manha} />
      <Camada c={c} z={0.6}>
        <div style={{ position: "absolute", left: 170, top: 170, width: 300, height: 360, overflow: "hidden", background: N.papelS }}>
          <div style={{ position: "absolute", left: -170, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: "scale(0.3333)" }}>
            <Svg><Chao y={930} cor="#B5A27C" /><Sofa x={520} y={800} w={420} e={0.55} />{escuro("c7j", 0.16)}</Svg>
            <Boneco x={1380} y={1010} esc={0.9} cab={5} expr="sorriso" /><Boneco x={1130} y={1010} esc={0.9} expr="carinho" />
          </div>
          <div style={{ position: "absolute", left: 0, top: 0, width: 300, height: 360 * manha, background: AMBAR_L }} />
        </div>
        <Svg><Pena pts={[[320, 170], [320, 530]]} w={7} seed="jsa" cor={N.tintaL} ponta={[0, 0]} /><Pena pts={[[170, 350], [470, 350]]} w={7} seed="jsb" cor={N.tintaL} ponta={[0, 0]} /></Svg>
      </Camada>
    </>
  );
};
const L19: CenaFC = ({ f, dur }) => (<><Fundo /><Quarto c={cam(f, dur, { s: 1, y: 0 }, { s: 1.1, y: -24 })} /></>);
const QuartoPapel: React.FC<{ c: Cam2 }> = ({ c }) => (<><Fundo /><Quarto c={c} /><Camada c={c} z={0.85}><Svg><Dobrado x={960} y={644} e={0.34} rot={-6} seed="dobCama" /></Svg></Camada></>);
const L20: CenaFC = ({ f, dur }) => <QuartoPapel c={mix({ x: 0, y: -24, s: 1.1 }, { x: 0, y: 122, s: 2.5 }, sobe(f, 0, dur, VAIVEM))} />;
const L21: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.04 }, { s: 1.16 });
  return (
    <><Fundo cor={N.papelL} />
      <Camada c={c}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="lencol" passo={26} op={0.12} ang={8} />{[0, 1, 2].map((k) => <Pena key={k} pts={[[-100, 300 + k * 260], [600, 340 + k * 250], [1300, 290 + k * 260], [2020, 330 + k * 250]]} w={4} seed={`dobra${k}`} op={0.4} />)}
        <Bloco pts={elipse(1000, 650, 480, 60, 20)} cor={N.tintaL} seed="sombra21" suave w={0} op={0.22} /><Dobrado x={960} y={540} e={3.1} rot={-5} seed="dob21" /></Svg></Camada>
    </>
  );
};
const L22: CenaFC = ({ f, dur }) => {
  if (f < 45) {
    const k = sobe(f, 0, 8);
    return (<AbsoluteFill style={{ background: PRETO, alignItems: "center", justifyContent: "center" }}><Img src={staticFile("marca/logo-circulo-transparente.png")} style={{ width: 520, height: 520, transform: `scale(${1.25 - 0.25 * k + 0.04 * (f / 45)}) rotate(${-4 * (1 - k)}deg)` }} /></AbsoluteFill>);
  }
  return <QuartoPapel c={mix({ x: 0, y: 122, s: 2.5 }, { x: 0, y: 0, s: 1 }, sobe(f, 45, dur - 50, VAIVEM))} />;
};

export const Cap7: Capitulo = { ...CAP7, cenas: { L01, L02, L03, L04, L05, L06, L07, L08, L09, L10, L11, L12, L13, L14, L15, L16, L17, L18, S18, L19, L20, L21, L22 } };
void AMBAR; void Rabisco; void pulso; const _p: Pt | null = null; void _p;
