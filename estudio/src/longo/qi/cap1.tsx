// CAP 1 — O dobro (19 linhas). Uma cena por linha; o auge de cada uma cai no t0 da palavra-chave.
import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import { Boneco } from "../Boneco";
import { type Capitulo, type CenaFC, type CenaProps, NumeroMotivo, SeloDia, TextoTela } from "../Longo";
import { linha, milhar, tPalavra } from "../dados";
import { AMBAR, AMBAR_S, Bloco, Camada, EXPO, Fundo, Hachura, N, PRETO, Pena, SEPIA, Svg, Txt, VAIVEM, cam, elipse, lin, mix, pulso, ret, rng, sobe, type Cam2, type Pt } from "../desenho";
import { CAP1 } from "./dados";
import { Cama, Celular, Chao, Criado, Etiqueta, Janela, LuzJanela, Mesa, Predios, Quadro, Rabisco, Relogio, Xicara } from "./objetos";

/** quadro local da cena em que cai o tempo T (s do capítulo) */
export const loc = (p: CenaProps, T: number) => Math.round(T * 30) - Math.round((p.t - p.f / 30) * 30);
const pal = (p: CenaProps, w: string) => loc(p, tPalavra(p.l, w));
export const PELE = "#E6CDA4";

export const Quarto: React.FC<{ c: Cam2; luz?: number }> = ({ c, luz = 1 }) => (
  <>
    <Camada c={c} z={0.6}><Svg><Janela x={170} y={170} w={300} h={360} luz={luz} /></Svg></Camada>
    <Camada c={c} z={0.85}><Svg><Chao y={830} /><LuzJanela pts={[[540, 832], [960, 832], [1180, 1090], [580, 1090]]} k={luz} /><Criado x={1600} y={640} /><Cama /></Svg></Camada>
  </>
);

const L01: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1, y: 0 }, { s: 1.1, y: -24 });
  return (<><Fundo /><Quarto c={c} /><Camada c={c}><Boneco x={960} y={655} sentado numero={150} bE={[8, -14]} bD={[8, -14]} /></Camada></>);
};
const L02: CenaFC = (p) => {
  const { f, dur } = p, fx = pal(p, "duzentos");
  const c = mix(cam(f, dur, { s: 1 }, { s: 1.04 }), { x: 110, y: -150, s: 1.24 }, sobe(f, fx, 6));
  return (
    <><Fundo />
      <Camada c={c} z={0.5}><Svg><g transform="translate(-420 -260) scale(2)"><Janela x={170} y={170} w={300} h={360} /></g></Svg></Camada>
      <Camada c={c}><Boneco x={820} y={1240} esc={2} busto expr={f < fx ? "neutro" : "espanto"} cabRot={f < fx ? 0 : -5} numero={230} /></Camada>
    </>
  );
};
export const JanelaSol: React.FC<{ ang: number }> = ({ ang }) => {
  const id = useId().replace(/:/g, ""), a = (ang * Math.PI) / 180, sx = 1400 + Math.sin(a) * 300, sy = 660 - Math.cos(a) * 380, dia = Math.max(0, Math.min(1, (640 - sy) / 160));
  return (
    <g>
      <Bloco pts={ret(1134, 144, 532, 512)} cor={N.tintaL} seed="js" />
      <clipPath id={id}><rect x={1150} y={160} width={500} height={480} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={1150} y={160} width={500} height={480} fill={N.tinta} />
        <rect x={1150} y={160} width={500} height={480} fill={N.papelL} opacity={dia} />
        <Bloco pts={elipse(sx, sy, 70, 70, 20)} cor={AMBAR} seed="sol" w={6} suave />
        <Predios y={660} seed="jsp" x0={1120} x1={1700} alt={190} janelas={false} cor={dia > 0.5 ? N.papelS : N.tintaL} />
      </g>
      <Pena pts={[[1400, 160], [1400, 640]]} w={9} seed="jsa" cor={N.tintaL} ponta={[0, 0]} /><Pena pts={[[1150, 400], [1650, 400]]} w={9} seed="jsb" cor={N.tintaL} ponta={[0, 0]} />
    </g>
  );
};
const L03: CenaFC = (p) => {
  const { f, dur } = p, f4 = pal(p, "quatrocentos"), f8 = pal(p, "oitocentos");
  const c0 = cam(f, dur, { s: 1 }, { s: 1.07, x: 20 }), c = { ...c0, s: c0.s * (1 + 0.035 * pulso(f, f4) + 0.035 * pulso(f, f8)) };
  const ang = 20 + 360 * sobe(f, f4 - 12, 13, VAIVEM) + 360 * sobe(f, f8 - 12, 13, VAIVEM) + f * 0.25;
  const alto = sobe(f, f8, 8);
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><JanelaSol ang={ang} /></Svg></Camada>
      <Camada c={c}><Boneco x={700} y={1500} esc={1.35} expr={f < f4 ? "neutro" : f < f8 ? "sorriso" : "riso"} bE={[8 + 26 * alto, 4 + 30 * alto]} bD={[8 + 34 * alto, 4 + 40 * alto]} numero={200} /></Camada>
    </>
  );
};
const L04: CenaFC = (p) => {
  const { f, dur, l } = p;
  const ticks = Array.from({ length: 9 }, (_, k) => loc(p, l.t0 + 0.1 + k * 0.24 * 0.9 ** k));
  const n = ticks.filter((x) => f >= x).length, desde = n ? f - ticks[n - 1] : 99;
  const c = cam(f, dur, { s: 1, y: 0 }, { s: 1.06, y: -50 });
  const val = (k: number) => milhar(800 * 2 ** Math.min(k, 6));
  return (
    <><Fundo />
      <Camada c={c} z={0.7}><Svg>
        <Chao y={900} />
        <Bloco pts={ret(170, 240, 560, 250)} cor={N.papelL} seed="cal" hach={{ area: [600, 240, 730, 490], op: 0.2 }} />
        {Array.from({ length: 10 }, (_, k) => {
          const x = 190 + (k % 5) * 106, y = 262 + Math.floor(k / 5) * 110;
          return (<g key={k}><Bloco pts={ret(x, y, 94, 96)} cor={N.papel} seed={`cd${k}`} w={3} />
            {k < 3 + n ? <><Pena pts={[[x + 14, y + 16], [x + 80, y + 82]]} w={9} seed={`x${k}a`} progresso={k < 3 ? 1 : sobe(f, ticks[k - 3], 3)} /><Pena pts={[[x + 80, y + 16], [x + 14, y + 82]]} w={9} seed={`x${k}b`} progresso={k < 3 ? 1 : sobe(f, ticks[k - 3] + 1, 3)} /></> : null}</g>);
        })}
      </Svg></Camada>
      <Camada c={c}>
        <Boneco x={1060} y={1010} esc={0.78} />
        {[3, 2, 1].map((g) => (n - g >= 0 ? <div key={g} style={{ position: "absolute", left: 0, top: 0, opacity: 0.5 / g, transform: `translateY(${-g * 96 - desde * 5}px) scaleY(${1 + g * 0.25})`, transformOrigin: "1115px 420px" }}><NumeroMotivo x={1115} y={420} tam={130} valor={val(n - g)} /></div> : null))}
        <div style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${-pulso(f, n ? ticks[n - 1] : -99, 5) * 26}px)`, filter: n > 6 ? "blur(3px)" : undefined }}><NumeroMotivo x={1115} y={420} tam={130} valor={val(n)} /></div>
      </Camada>
    </>
  );
};
const L05: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.6, y: -230 }, { s: 1, y: 0 }, VAIVEM), k = lin(f, 4, 46);
  return (
    <><Fundo />
      <Camada c={c} z={0.8}><Svg>
        <Chao y={1000} />
        {Array.from({ length: 22 }, (_, i) => {
          const a = (i / 22) * Math.PI * 2 + 0.1, r0 = 470 + (i % 3) * 40, r1 = r0 + 60 + 300 * sobe(f, 10 + (i % 5) * 3, 30);
          return <Pena key={i} seed={`r${i}`} w={7} op={0.7} pts={[[960 + Math.cos(a) * r0, 640 + Math.sin(a) * r0 * 0.9], [960 + Math.cos(a) * r1, 640 + Math.sin(a) * r1 * 0.9]]} />;
        })}
      </Svg></Camada>
      <Camada c={c}><Boneco x={960} y={1040} silhueta={k} numero={130} valor="102.400" /></Camada>
    </>
  );
};
const L06: CenaFC = ({ f, dur }) => {
  const s = 1 + 0.06 * (f / dur), n = Math.min(10, Math.floor(f / 9));
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>
        <NumeroMotivo x={960} y={330} tam={150} valor={milhar(100 * 2 ** n)} ancora="centro" rot={0} borda={N.tinta} />
        <Svg>
          <Txt x={960} y={450} tam={74} cor={N.papelS} esp={10}>JÁ IMAGINOU SE</Txt>
          <Txt x={960} y={610} tam={160} cor={N.papelL} esp={3}>SEU QI DOBRASSE</Txt>
          <Txt x={960} y={770} tam={160} cor={N.papelL} esp={3}>TODO DIA?</Txt>
          <Pena pts={[[560, 820], [960, 828], [1360, 818]]} w={10} seed="tit" cor={AMBAR} progresso={sobe(f, 0, 16)} />
        </Svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const L07: CenaFC = (p) => {
  const { f, dur } = p, fx = pal(p, "duzentos"), c = cam(f, dur, { s: 1.24, x: 30, y: -130 }, { s: 1.12, x: 10, y: -110 }), a = 150 * (1 - sobe(f, fx - 4, 8));
  return (
    <><Fundo /><Quarto c={c} />
      <Camada c={c}><Boneco x={960} y={655} sentado expr={f < fx ? "neutro" : f < fx + 24 ? "espanto" : "sorriso"} bE={[8 + a, -14 + a * 0.2]} bD={[8 + a * 0.9, -14 + a * 0.3]} numero={150} /></Camada>
      <SeloDia n={1} x={330} y={190} f={f} em={2} tam={104} />
    </>
  );
};
const L08: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.03, x: -50 }, { s: 1.09, x: 50 }), seg = 8 + 7 * (1 - Math.exp(-f / 22)) + f * 0.012, bal = 20 * Math.sin(7 * (1 - Math.exp(-f / 26)) * Math.PI + f * 0.02);
  return (
    <><Fundo />
      <Camada c={c} z={0.75}><Svg>
        <g transform={`rotate(${bal} 640 760)`}><Pena pts={[[640, 760], [640, 960]]} w={8} seed="pend" vivo={false} /><Bloco pts={elipse(640, 985, 38)} cor={SEPIA} seed="peso" suave /></g>
        <Relogio cx={640} cy={470} r={300} hora={7.12} seg={seg} />
      </Svg></Camada>
      <Camada c={c}><Boneco x={1400} y={1180} esc={1.7} busto expr="foco" cabRot={-6} numero={150} /></Camada>
    </>
  );
};
const L09: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1, x: -20 }, { s: 1.08, x: 30, y: -20 });
  const itens: { x: number; pts: Pt[]; cor: string }[] = [
    { x: 620, pts: [[-22, 0], [-22, -70], [-10, -90], [-10, -120], [10, -120], [10, -90], [22, -70], [22, 0]], cor: N.papelL },
    { x: 800, pts: ret(-50, -80, 100, 80), cor: SEPIA },
    { x: 960, pts: ret(-28, -64, 56, 64), cor: N.papelS },
    { x: 1120, pts: [[-66, 0], [-70, -34], [-30, -56], [40, -56], [70, -32], [66, 0]], cor: "#C9A877" },
  ];
  const chegou = (k: number) => sobe(f, 14 + k * 15, 13), ok = sobe(f, 80, 8), mao = sobe(f, 96, 14);
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><Bloco pts={ret(-200, 150, 2400, 22)} cor={N.tintaL} seed="prat" w={3} />{[200, 520, 1330, 1700].map((x, i) => <Bloco key={i} pts={ret(x, 60 + (i % 2) * 30, 110 + i * 14, 90 - (i % 2) * 30)} cor={i % 2 ? SEPIA : N.papelS} seed={`pp${i}`} hach={{ op: 0.3 }} />)}</Svg></Camada>
      <Camada c={c}>
        <Boneco x={1500} y={840} esc={1.25} busto cab={1} bD={[30 + 30 * mao, -70 - 40 * mao]} frenteD />
        <Boneco x={470} y={850} esc={1.25} busto expr={f > 84 ? "sorriso" : "foco"} numero={120} />
        <Svg>
          <Bloco pts={ret(-200, 720, 2400, 500)} cor={SEPIA} seed="balcao" hach={{ area: [-200, 900, 2200, 1100], op: 0.35, passo: 20 }} />
          <Bloco pts={ret(330, 690, 1000, 44)} cor={N.tintaL} seed="esteira" hach={{ ang: 90, passo: 30, op: 0.4 }} />
          <Bloco pts={ret(1620, 590, 150, 110)} cor={N.tintaL} seed="reg" /><Rabisco x={1640} y={630} w={100} seed="regl" cor={N.papelL} />
          {itens.map((it, k) => (<g key={k} transform={`translate(${it.x + f * 0.9 - 40} 690)`}><Bloco pts={it.pts} cor={it.cor} seed={`it${k}`} suave={k === 3} hach={{ area: [10, -130, 80, 0], op: 0.3 }} /></g>))}
          {itens.map((it, k) => {
            const q = chegou(k), x = it.x + 14 * k + (960 - it.x) * q, y = 560 - 80 * Math.min(1, q * 3) + (300 - 480) * q;
            return f >= 14 + k * 15 - 6 && q < 1 ? <Etiqueta key={k} x={x} y={y} seed={`et${k}`} esc={1 - 0.2 * q} /> : null;
          })}
          <g transform={`translate(960 290) scale(${0.75 + 0.07 * itens.filter((_, k) => chegou(k) >= 1).length + 0.12 * pulso(f, 80)})`}>
            <Bloco pts={[[-190, -70], [130, -70], [200, 0], [130, 70], [-190, 70]]} cor={AMBAR} seed="total" w={7} />
            <Txt x={-40} y={24} tam={70}>TOTAL</Txt>
            <Pena pts={[[212, -6], [250, 40], [330, -70]]} w={18} seed="chk" cor={N.tinta} progresso={ok} />
          </g>
        </Svg>
      </Camada>
    </>
  );
};
export const PILHA = (x: number, y: number, n: number, seed: string) => Array.from({ length: n }, (_, k) => <Bloco key={seed + k} pts={ret(x + (k % 2) * 6, y - k * 9, 120, 10)} cor={N.papelL} seed={`${seed}${k}`} w={3} vivo={false} />);
const L10: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.05, x: -50 }, { s: 1.08, x: 40 });
  const gente: [number, 2 | 3 | 5 | 4, number][] = [[400, 2, 12], [670, 3, -9], [940, 5, 14], [1210, 4, -12]];
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><Quadro x={560} y={90} w={720} h={380} no={1} /><Relogio cx={1560} cy={210} r={90} hora={10.4} seg={f / 30 * 6 + 20} seed="rr" /></Svg></Camada>
      <Camada c={c}>
        {gente.map(([x, cab, rot], i) => <Boneco key={i} x={x} y={800 + Math.sin(f / 26 + i) * 4} esc={1.05} busto cab={cab} cabRot={rot} cabDy={16} bE={[14, -50]} bD={[14, -50]} />)}
        <Boneco x={1500} y={800} esc={1.05} busto expr="foco" cabRot={-8} numero={110} />
        <Svg><Mesa x={220} y={730} w={1560} h={380} />{PILHA(330, 730, 7, "pa")}{PILHA(860, 730, 12, "pb")}{PILHA(1150, 730, 5, "pc")}
          <Xicara x={600} y={730} vapor={false} esc={0.8} seed="x1" /><Xicara x={1080} y={730} vapor={false} esc={0.8} seed="x2" /><Xicara x={1440} y={730} vapor={false} esc={0.8} seed="x3" /></Svg>
      </Camada>
    </>
  );
};
const L11: CenaFC = ({ f, dur }) => {
  const c = mix(cam(f, dur, { s: 1 }, { s: 1.05 }), { x: 60, y: -90, s: 1.14 }, sobe(f, 30, 7));
  const tr: Pt[][] = [[[720, 580], [1020, 300]], [[1020, 300], [1280, 500]], [[1280, 500], [1510, 230]]];
  return (
    <><Fundo />
      <Camada c={c} z={0.85}><Svg><Quadro x={560} y={110} w={1060} h={620} no={1} />
        {tr.map((pts, k) => (<g key={k}><Pena pts={pts} w={34} seed={`s${k}`} progresso={sobe(f, 8 + k * 10, 6)} ponta={[0.02, 0.05]} vivo={false} /><Pena pts={pts} w={20} seed={`s${k}`} cor={AMBAR} progresso={sobe(f, 8 + k * 10, 6)} ponta={[0.02, 0.05]} vivo={false} /></g>))}
      </Svg></Camada>
      <Camada c={c}><Boneco x={380} y={1200} esc={1.15} expr={f < 30 ? "foco" : "sorriso"} bD={[96 - 20 * sobe(f, 18, 6) + 30 * sobe(f, 28, 6), 10]} maoD="caneta" frenteD numero={120} /></Camada>
      <Camada c={c} z={1.25}>
        <Boneco x={1500} y={1250} esc={1.2} busto cab={2} expr={f > 30 ? "espanto" : "neutro"} cabRot={-8} /><Boneco x={1790} y={1270} esc={1.2} busto cab={3} expr={f > 34 ? "espanto" : "neutro"} cabRot={-10} />
        <Svg><Xicara x={170} y={1040} esc={2.1} f={f} /></Svg>
      </Camada>
    </>
  );
};
const L12: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1, x: -10 }, { s: 1.07, x: 50, y: -20 }), r = rng("l12");
  const tr = Array.from({ length: 14 }, (_, k) => ({ de: [560 + (k % 2) * 150 + r() * 40, 790 + (k % 7) * 12] as Pt, para: [1180 + (k % 2) * 300, 190 + Math.floor(k / 2) * 84] as Pt, w: 150 + r() * 110, em: 8 + k * 5 }));
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><Bloco pts={ret(1100, 110, 700, 660)} cor={N.papelL} seed="mem" w={0} op={0.5} hach={{ op: 0.12, passo: 26 }} /></Svg></Camada>
      <Camada c={c}>
        <Boneco x={700} y={1120} esc={1.5} busto expr={f > 60 ? "sorriso" : "foco"} cabRot={f > 60 ? -6 : 6} cabDy={f > 60 ? 0 : 6} bE={[14, -96]} bD={[14, -96]} frenteE frenteD numero={130} />
        <Svg>
          <Bloco pts={[[470, 750], [700, 776], [700, 950], [470, 920]]} cor={N.papelL} seed="pgE" hach={{ area: [640, 890, 700, 950], op: 0.3 }} /><Bloco pts={[[930, 750], [700, 776], [700, 950], [930, 920]]} cor={N.papelL} seed="pgD" />
          {Array.from({ length: 5 }, (_, k) => <Rabisco key={k} x={730} y={810 + k * 24} w={160} seed={`ln${k}`} cor={N.tintaL} esp={4} op={0.7} />)}
          {tr.map((t, k) => {
            const q = sobe(f, t.em, 16), x = t.de[0] + (t.para[0] - t.de[0]) * q, y = t.de[1] + (t.para[1] - t.de[1]) * q - 120 * Math.sin(q * Math.PI) + (q >= 1 ? Math.sin(f / 14 + k) * 3 : 0);
            return f >= t.em ? <Rabisco key={`t${k}`} x={x} y={y} w={t.w * (0.5 + 0.5 * q)} seed={`w${k}`} cor={AMBAR_S} esp={9} /> : <Rabisco key={`t${k}`} x={t.de[0]} y={t.de[1]} w={t.w * 0.5} seed={`w${k}`} cor={N.tintaL} esp={4} op={0.7} />;
          })}
        </Svg>
      </Camada>
    </>
  );
};
const NOTAS = [3, 1, 4, 2, 5, 3, 6, 4];
const L13: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.02, x: -40 }, { s: 1.06, x: 40 }), bt = (k: number) => 6 + k * 14;
  const nota = (k: number, cor: string, soLinha: boolean, q: number) => {
    const x = 330 + k * 185, y = 330 - NOTAS[k] * 20;
    return (<g key={`${k}${cor}`} opacity={q} transform={`translate(${x} ${y}) scale(${1 + 0.4 * (1 - q)})`}>
      {soLinha ? <Pena pts={[...elipse(0, 0, 30, 21, 12), [30, 0] as Pt]} w={7} seed={`n${k}`} cor={cor} /> : <Bloco pts={elipse(0, 0, 30, 21, 14)} cor={cor} seed={`n${k}`} suave w={4} />}
      <Pena pts={[[28, -4], [30, -130]]} w={8} seed={`h${k}`} cor={cor} ponta={[0, 0.1]} /></g>);
  };
  return (
    <><Fundo />
      <Camada c={c} z={0.7}><Svg>
        {[0, 1, 2, 3, 4].map((k) => <Pena key={k} pts={[[-200, 150 + k * 40], [700, 152 + k * 40], [1500, 149 + k * 40], [2120, 150 + k * 40]]} w={5} seed={`pt${k}`} />)}
        {NOTAS.map((_, k) => (f >= bt(k) ? nota(k, N.tinta, false, sobe(f, bt(k), 4)) : f >= bt(k) - 12 ? nota(k, AMBAR_S, true, sobe(f, bt(k) - 12, 5)) : null))}
        <Bloco pts={ret(210, 760, 330, 190)} cor={SEPIA} seed="radio" hach={{ area: [430, 760, 540, 950], op: 0.4 }} /><Bloco pts={elipse(310, 855, 62)} cor={N.tintaL} seed="falante" suave /><Rabisco x={410} y={820} w={100} seed="rd" esp={5} /><Pena pts={[[250, 760], [200, 640]]} w={6} seed="ant" />
        {[0, 1, 2].map((k) => { const q = ((f + k * 5) % 14) / 14; return <Pena key={k} pts={[[400 + q * 120 + k * 30, 700 - q * 60], [440 + q * 130 + k * 30, 660 - q * 80], [500 + q * 130 + k * 30, 650 - q * 90]]} w={6} seed={`on${k}`} op={1 - q} cor={N.tintaL} />; })}
        <Mesa x={120} y={950} w={520} h={200} seed="mr" />
      </Svg></Camada>
      <Camada c={c}><Boneco x={1380} y={1243} esc={1.5} busto expr="sorriso" cabRot={Math.sin(f / 7) * 4} bD={[150 + Math.sin(f / 7) * 14, -24]} frenteD numero={120} /></Camada>
    </>
  );
};
const Polegar: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}><Bloco pts={[[0, 0], [70, -70], [150, -150], [210, -130], [200, -60], [150, 60], [140, 400], [-40, 400]]} cor={PELE} seed="polegar" suave w={7} hach={{ area: [60, -150, 220, 400], op: 0.3 }} /><Pena pts={[[150, -128], [190, -112]]} w={5} seed="unha" /></g>
);
const L14: CenaFC = ({ f, dur }) => {
  const id = useId().replace(/:/g, ""), c = cam(f, dur, { s: 1, y: 0 }, { s: 1.1, y: -30 }), rol = 130 * Math.max(0, (f - 16) / 9);
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.5}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="fd" passo={40} op={0.14} /></Svg></Camada>
      <Camada c={c}><Svg>
        <Celular x={700} y={80} w={520} h={940}>
          <Txt x={960} y={210} tam={56}>TESTE DE QI</Txt>
          <Bloco pts={ret(760, 236, 400, 16)} cor={N.papel} seed="bp" w={3} /><rect x={760} y={236} width={Math.min(400, 20 + f * 3.2)} height={16} fill={N.tinta} />
          <clipPath id={id}><rect x={722} y={270} width={476} height={640} /></clipPath>
          <g clipPath={`url(#${id})`}>{Array.from({ length: 26 }, (_, k) => {
            const y = 330 + k * 130 - rol, feito = sobe(f, 8 + k * 9, 4);
            if (y < 150 || y > 1000) return null;
            return (<g key={k}>
              <Bloco pts={k % 3 === 0 ? elipse(790, y, 26) : k % 3 === 1 ? ret(766, y - 24, 50, 50) : [[790, y - 30], [820, y + 24], [760, y + 24]]} cor={N.papelS} seed={`fg${k}`} w={4} vivo={false} />
              <Rabisco x={840} y={y - 10} w={200} seed={`q${k}`} esp={5} cor={N.tintaL} /><Rabisco x={840} y={y + 14} w={130} seed={`q2${k}`} esp={4} cor={N.tintaL} op={0.7} />
              <Bloco pts={ret(1090, y - 28, 56, 56)} cor={N.papel} seed={`cx${k}`} w={4} vivo={false} />
              {feito > 0 ? <Pena pts={[[1098, y - 4], [1114, y + 16], [1150, y - 34]]} w={12} seed={`ck${k}`} cor={N.tinta} progresso={feito} vivo={false} /> : null}
            </g>);
          })}</g>
        </Celular>
        <Polegar x={1130} y={760 + Math.abs(Math.sin((f / 9) * Math.PI)) * 16} />
      </Svg></Camada>
    </>
  );
};
const L15: CenaFC = (p) => {
  const { f, dur } = p, fm = pal(p, "máximo"), fa = pal(p, "acaba"), k = sobe(f, fm - 8, 12, VAIVEM), treme = pulso(f, fa, 10) * Math.sin(f * 2.4) * 9;
  const c = mix(cam(f, dur, { s: 1.1, y: -30 }, { s: 1.14, y: -40 }), { x: 0, y: -230, s: 1.62 }, sobe(f, fa, 8));
  return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.5}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="fd" passo={40} op={0.14} /></Svg></Camada>
      <Camada c={c}><Svg>
        <Celular x={700} y={80} w={520} h={940}>
          <Txt x={960} y={210} tam={56}>TESTE DE QI</Txt>
          <g transform={`translate(${treme} 0)`}>
            <Bloco pts={ret(890, 290, 140, 580)} cor={N.papel} seed="barra" w={7} />
            <rect x={897} y={864 - 568 * k} width={126} height={568 * k} fill={AMBAR} />
            <Hachura clip={ret(897, 864 - 568 * k, 126, 568 * k)} seed="bh" cor={AMBAR_S} op={0.6} area={[980, 290, 1030, 870]} />
            {Array.from({ length: 9 }, (_, i) => <Pena key={i} pts={[[1050, 864 - i * 71], [i % 4 === 0 ? 1100 : 1078, 864 - i * 71]]} w={6} seed={`tk${i}`} ponta={[0, 0]} vivo={false} />)}
            <Pena pts={[[850, 288], [1070, 286]]} w={14} seed="teto" ponta={[0, 0]} />
            {f >= fa ? [0, 1, 2, 3].map((i) => <Pena key={i} seed={`bt${i}`} w={8} cor={AMBAR_S} pts={[[905 + i * 36, 276], [895 + i * 40, 236 - 20 * sobe(f, fa, 6)]]} />) : null}
          </g>
        </Celular>
      </Svg></Camada>
      <TextoTela texto="MÁXIMO" x={1500} y={560} f={f} em={fa} tam={96} rot={-5} />
    </>
  );
};
export const Rua: React.FC<{ c: Cam2; y?: number; seed?: string }> = ({ c, y = 760, seed = "rua" }) => (
  <><Camada c={c} z={0.45}><Svg><Predios y={y} seed={seed} /></Svg></Camada>
    <Camada c={c} z={0.8}><Svg><Chao y={y} /><Pena pts={[[300, y], [300, y - 430], [360, y - 470], [420, y - 460]]} w={12} seed={seed + "poste"} /><Bloco pts={elipse(430, y - 446, 26, 18)} cor={N.papelL} seed={seed + "lamp"} suave /></Svg></Camada></>
);
const L16: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1, y: -40 }, { s: 1.14, y: -110 }), q = Math.abs(Math.sin((f / 8) * Math.PI));
  return (
    <><Fundo /><Rua c={c} />
      <Camada c={c} z={0.8}><Boneco x={420} y={840} esc={0.5} cab={3} cabRot={10} /><Boneco x={1560} y={850} esc={0.52} cab={5} cabRot={-10} espelho /></Camada>
      <Camada c={c}><Boneco x={960} y={1010 - q * 14} esc={0.95} expr="riso" cabRot={-6 + q * 6} bE={[120 + q * 26, 30]} bD={[136 + q * 20, 24]} numero={130} /></Camada>
    </>
  );
};
const L17: CenaFC = ({ f, dur }) => {
  const n = Math.min(2, Math.floor(f / (dur / 3))), g = f - Math.round((n * dur) / 3), c = cam(g, dur / 3, { s: 1.04, x: n === 1 ? 30 : -30 }, { s: 1.12, x: n === 1 ? -20 : 20 });
  if (n === 0) return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.5}><Svg><g transform={`translate(${-f * 26} 0)`}><Predios y={560} seed="bus" x0={0} x1={3200} alt={330} /></g><Bloco pts={ret(-200, 560, 2400, 600)} cor={SEPIA} seed="lat" w={0} /></Svg></Camada>
      <Camada c={c} z={0.8}><Svg><path d="M-200 -200H2200V130H-200Z M-200 560H2200V1300H-200Z" fill={N.papelS} /><Pena pts={[[-200, 130], [2120, 132]]} w={8} seed="b1" /><Pena pts={[[-200, 560], [2120, 558]]} w={8} seed="b2" />{[480, 1180, 1880].map((x) => <Bloco key={x} pts={ret(x, 130, 30, 430)} cor={N.tintaL} seed={`col${x}`} />)}<Pena pts={[[-200, 210], [2120, 212]]} w={9} seed="corr" cor={N.tintaL} /></Svg></Camada>
      <Camada c={c}><Boneco x={420} y={1190} esc={1.35} busto cab={5} /><Boneco x={1520} y={1200} esc={1.35} busto cab={1} /><Boneco x={960} y={1190 + Math.sin(g * 1.3) * 4} esc={1.4} busto expr="sorriso" bD={[20, -150]} frenteD numero={110} /></Camada>
    </>
  );
  if (n === 1) return (
    <><Fundo cor={N.papelS} />
      <Camada c={c} z={0.7}><Svg><Bloco pts={ret(250, -100, 1420, 1300)} cor={N.papel} seed="elv" hach={{ area: [1400, -100, 1670, 1200], op: 0.25 }} /><Pena pts={[[960, -100], [962, 1200]]} w={7} seed="porta" /><Bloco pts={ret(880, 30, 160, 70)} cor={N.tinta} seed="ind" /><Pena pts={[[930, 84], [960, 46], [990, 84]]} w={8} seed="seta" cor={AMBAR} /></Svg></Camada>
      <Camada c={c}><Boneco x={560} y={1420} esc={1.3} cab={2} /><Boneco x={1380} y={1430} esc={1.3} cab={4} /><Boneco x={960} y={1420 + Math.sin(g * 1.3) * 4} esc={1.34} expr="forcado" cabRot={-4} numero={110} /></Camada>
    </>
  );
  return (
    <><Fundo />
      <Camada c={c} z={0.6}><Svg><Janela x={1300} y={120} w={380} h={330} /></Svg></Camada>
      <Camada c={c}><Boneco x={900} y={1000 - Math.abs(Math.sin(g * 0.5)) * 10} esc={1.4} busto expr="riso" cabRot={-8} bD={[24, -150]} frenteD numero={120} />
        <Svg><Mesa x={300} y={900} w={1320} h={300} /><Bloco pts={ret(380, 660, 330, 220)} cor={N.tinta} seed="mon" /><Bloco pts={ret(400, 680, 290, 180)} cor={N.papelL} seed="tela" w={0} /><Rabisco x={420} y={730} w={220} seed="t1" cor={N.tintaL} /><Rabisco x={420} y={770} w={160} seed="t2" cor={N.tintaL} /><Bloco pts={ret(520, 880, 50, 22)} cor={N.tinta} seed="pem" w={0} /></Svg></Camada>
    </>
  );
};
/** a multidão do cap 1 (reusada no flashback do cap 6 com o número fixo) */
export const Multidao: React.FC<{ f: number; dur: number; valor?: number | string }> = ({ f, dur, valor }) => {
  const c = cam(f, dur * 0.8, { x: 110, y: -150, s: 2 }, { x: 0, y: 0, s: 1.03 }, VAIVEM), r = rng("gente");
  const povo = Array.from({ length: 15 }, (_, k) => ({ x: 130 + (k % 8) * 240 + (k >= 8 ? 110 : 0) + r() * 50, tras: k < 8, cab: (1 + Math.floor(r() * 5)) as 1 | 2 | 3 | 4 | 5, fase: r() * 6, dir: r() < 0.5 ? -1 : 1 })).filter((g) => g.tras || Math.abs(g.x - 1060) > 150);
  const um = (g: (typeof povo)[number], k: number) => <Boneco key={k} x={g.x + g.dir * f * (g.tras ? 0.5 : 0.8)} y={(g.tras ? 880 : 1070) - Math.abs(Math.sin(f / 6 + g.fase)) * 7} esc={g.tras ? 0.62 : 0.8} cab={g.cab} espelho={g.dir < 0} pE={[Math.sin(f / 6 + g.fase) * 12, 0]} pD={[-Math.sin(f / 6 + g.fase) * 12, 0]} />;
  return (
    <><Fundo /><Rua c={c} y={700} seed="rua2" />
      <Camada c={c} z={0.9}>{povo.filter((g) => g.tras).map(um)}</Camada>
      <Camada c={c}>{povo.filter((g) => !g.tras).map(um)}<Boneco x={1060} y={1070 - Math.abs(Math.sin(f / 6)) * 7} esc={0.8} pE={[Math.sin(f / 6) * 12, 0]} pD={[-Math.sin(f / 6) * 12, 0]} numero={96} valor={valor} /></Camada>
    </>
  );
};
const L18: CenaFC = ({ f, dur }) => <Multidao f={f} dur={dur} />;
const L19: CenaFC = (p) => {
  const { f, dur } = p, fx = pal(p, "dois"), s = 1 + 0.16 * (f / dur);
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>
        <NumeroMotivo x={960} y={590} tam={300} ancora="centro" rot={-3} borda={N.tinta} />
        <Svg><Pena pts={[[900, 640], [896, 760]]} w={16} seed="d1" cor={N.papelS} /><Pena pts={[[1000, 640], [1004, 760]]} w={16} seed="d2" cor={N.papelS} progresso={sobe(f, fx, 6)} /></Svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const CENAS1 = { L01, L02, L03, L04, L05, L06, L07, L08, L09, L10, L11, L12, L13, L14, L15, L16, L17, L18, L19 };
export const Cap1: Capitulo = { ...CAP1, cenas: CENAS1 };
void linha; void EXPO;
