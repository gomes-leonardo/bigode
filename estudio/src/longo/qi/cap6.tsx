// CAP 6 — O número quebra (10 s mudos + 19 linhas). Momento 3D nº 3: a régua de tinta que parte ao meio e a FILA
// enorme de pessoas-silhueta (mais gente no meio, menos nas pontas — nunca um gráfico), o marcador âmbar andando
// por ela, o fim da fila e a fila derretendo em tinta (plano âncora, L13).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { CenaEspaco, FilaNanquim, ReguaNanquim, Solido, camOrbita, zDaFila, type Cam } from "../../kit";
import { Boneco } from "../Boneco";
import { type Capitulo, type CenaFC, NumeroMotivo, TextoTela } from "../Longo";
import { AMBAR, Bloco, Camada, EXPO, Fundo, Hachura, N, PRETO, Pena, SEPIA, SEPIA_S, Svg, Txt, VAIVEM, cam, elipse, lin, pulso, ret, sobe, type Pt } from "../desenho";
import { tPalavra } from "../dados";
import { Multidao, loc } from "./cap1";
import { FOSCO } from "./cap4";
import { CAP6 } from "./dados";
import { Chao, Rabisco } from "./objetos";

const pal = (p: Parameters<CenaFC>[0], w: string) => loc(p, tPalavra(p.l, w));
const VAZIO = N.papelL;
const F0 = Math.round(9.933 * 30); // quadros do trecho mudo (a régua segue girando na L01)

const Regua3D: React.FC<{ g: number; quebra?: number; treme?: number }> = ({ g, quebra = 0, treme = 0 }) => (
  <CenaEspaco nanquim cam={camOrbita({ centro: [treme, 0, 0], dist: 16.5 - 8.4 * Math.min(1, g / (F0 + 70)), giro: 0.22, elev: 0.14 })} estrelas={0} fundo={VAZIO} direcaoLuz={[-0.5, 0.7, 0.6]}>
    <ReguaNanquim quebra={quebra} rot={[0.18 + 0.1 * Math.sin(g / 70), -0.62 + g * 0.0042, 0.07]} />
  </CenaEspaco>
);
const S00: CenaFC = ({ f }) => <Regua3D g={f} />;
const L01: CenaFC = (p) => {
  const { f } = p, fr = pal(p, "régua");
  return <Regua3D g={F0 + f} quebra={sobe(f, fr, 16, EXPO)} treme={pulso(f, fr, 7) * Math.sin(f * 2.7) * 0.12} />;
};
const L02: CenaFC = (p) => {
  const { f, dur } = p, fq = pal(p, "Quilo"), c = cam(f, dur, { s: 1.03, x: -30 }, { s: 1.09, x: 30 }), puxa = sobe(f, 2, 16, VAIVEM), ag = -60 + 150 * sobe(f, fq, 12) * (1 - 0.12 * Math.exp(-(f - fq) / 6) * Math.cos((f - fq) / 2));
  return (
    <><Fundo />
      <Camada c={c}><Svg><Chao y={860} />
        <Bloco pts={ret(330, 600, 110 + 520 * puxa, 70)} cor={N.papelL} seed="fita" w={5} />{Array.from({ length: Math.floor((110 + 520 * puxa) / 22) }, (_, k) => <rect key={k} x={346 + k * 22} y={600} width={4} height={k % 5 === 0 ? 34 : 18} fill={N.tinta} />)}
        <Bloco pts={[[150, 560], [200, 510], [330, 510], [360, 560], [360, 700], [330, 730], [200, 730], [150, 700]]} cor={SEPIA} seed="estojo" w={7} hach={{ area: [270, 510, 360, 730], op: 0.4 }} /><Bloco pts={elipse(255, 620, 52, 52, 18)} cor={N.tintaL} seed="estojo2" suave w={5} />
        <Bloco pts={ret(430 + 520 * puxa, 590, 22, 92)} cor={N.tinta} seed="ponta" w={0} />
        <Bloco pts={[[1190, 860], [1250, 660], [1630, 660], [1690, 860]]} cor={SEPIA_S} seed="balb" w={7} hach={{ area: [1500, 660, 1690, 860], op: 0.4 }} /><Bloco pts={ret(1150, 610, 580, 50)} cor={N.papelS} seed="balp" w={6} />
        <Bloco pts={elipse(1440, 765, 78, 78, 22)} cor={N.papelL} seed="bald" suave w={6} /><g transform={`rotate(${ag} 1440 765)`}><Pena pts={[[1440, 775], [1440, 700]]} w={8} seed="balag" ponta={[0, 0.3]} vivo={false} /></g>
        <Bloco pts={[[1330, 610], [1350, 500], [1530, 500], [1550, 610]]} cor={N.tintaL} seed="peso" w={6} hach={{ op: 0.3 }} /><Pena pts={[[1400, 500], [1410, 460], [1470, 460], [1480, 500]]} w={8} seed="alca" />
      </Svg></Camada>
    </>
  );
};
const Planeta: React.FC = () => {
  const g = React.useMemo(() => ({ bola: new THREE.SphereGeometry(3, 40, 28), pedra: new THREE.SphereGeometry(1, 14, 10) }), []);
  return (
    <group>
      <Solido geo={g.bola} cor={N.papelS} contorno={0.05} />
      {([[1.9, 1.8, 1.3, 0.55], [-2.2, 0.6, 1.9, 0.7], [0.4, -1.2, 2.7, 0.5], [-1.0, 2.3, -1.6, 0.6], [2.4, -0.8, -1.5, 0.75]] as [number, number, number, number][]).map(([x, y, z, r], i) => <Solido key={i} geo={g.pedra} cor={N.tintaL} contorno={0.04} pos={[x, y, z]} esc={r} />)}
      <ReguaNanquim pos={[0, 3.27, 0.2]} rot={[0, 0.5, 0]} esc={0.6} />
    </group>
  );
};
const L03: CenaFC = ({ f, dur }) => (
  <CenaEspaco nanquim cam={camOrbita({ centro: [0, 1.0, 0], dist: 19 - 5 * (f / dur), giro: -0.5 + 0.7 * (f / dur), elev: 0.2 })} estrelas={0} fundo={VAZIO} direcaoLuz={[-0.6, 0.7, 0.5]}><Planeta /></CenaEspaco>
);
const L04: CenaFC = ({ f, dur }) => {
  if (f < 4) return <AbsoluteFill style={{ background: PRETO }} />;
  const c = cam(f, dur, { s: 1.04 }, { s: 1.12 });
  return (<><Fundo /><Camada c={c}><Svg><Txt x={960} y={690} tam={480} esp={10}>QI</Txt><Pena pts={[[560, 260], [1360, 800]]} w={46} seed="nao1" progresso={sobe(f, 6, 5)} ponta={[0.02, 0.1]} /><Pena pts={[[1360, 260], [560, 800]]} w={46} seed="nao2" progresso={sobe(f, 11, 5)} ponta={[0.02, 0.1]} /></Svg></Camada></>);
};
const Fila3D: React.FC<{ c3: Cam; tempo: number; marcador?: number | null; some?: number; alt?: number }> = ({ c3, tempo, marcador = null, some = 0, alt }) => (
  <CenaEspaco nanquim cam={c3} estrelas={0} fundo={N.papel} direcaoLuz={[-0.5, 0.8, 0.4]}><FilaNanquim tempo={tempo} marcador={marcador} some={some} alturaMarcador={alt} /></CenaEspaco>
);
/** câmera de lado e de cima olhando o ponto u da fila */
const olha = (u: number, d = 1): Cam => ({ pos: [24 * d, 13 * d, zDaFila(u) + 30 * d], alvo: [0, 1.5, zDaFila(u) - 4], fov: 30 });
const L05: CenaFC = ({ f, dur }) => <Fila3D tempo={f} c3={{ pos: [3.5, 8 + 2 * (f / dur), 16 - f * 0.9], alvo: [0, 1, -60 - f * 0.9], fov: 34 }} />;
const L06: CenaFC = (p) => {
  const { f, dur } = p, fn = pal(p, "não quer"), c = cam(f, dur, { s: 1.03 }, { s: 1.1 });
  return (
    <><Fundo />
      <Camada c={c} z={0.5}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c6a" passo={42} op={0.1} /></Svg></Camada>
      <Camada c={c}><NumeroMotivo x={960} y={700} tam={430} valor="100" ancora="centro" rot={-3} /><Svg><Pena pts={[[470, 640], [960, 470], [1460, 380]]} w={54} seed="risco" progresso={sobe(f, fn, 6)} ponta={[0.02, 0.12]} /></Svg></Camada>
    </>
  );
};
const L07: CenaFC = (p) => {
  const { f } = p, fm = pal(p, "meio"), q = sobe(f, fm - 10, 10, (n) => n * n);
  return (<><Fila3D tempo={f} c3={olha(0.5, 1.05 - 0.06 * (f / p.dur))} marcador={0.5} alt={3.4 + 16 * (1 - q) + 0.9 * pulso(f, fm, 8)} /><TextoTela texto="100" x={330} y={170} f={f} em={fm} tam={130} cor={AMBAR} fundo={N.tinta} rot={-4} /></>);
};
const L08: CenaFC = ({ f, dur }) => { const u = 0.5 + 0.17 * sobe(f, 8, dur - 30, VAIVEM); return (<><Fila3D tempo={f} c3={olha(u)} marcador={u} /><TextoTela texto="115" x={330} y={170} f={f} em={0} tam={130} cor={AMBAR} fundo={N.tinta} rot={-4} /></>); };
const L09: CenaFC = ({ f, dur }) => { const u = 0.67 + 0.23 * sobe(f, 6, dur - 26, VAIVEM); return (<><Fila3D tempo={f} c3={olha(u)} marcador={u} /><TextoTela texto="130" x={330} y={170} f={f} em={0} tam={130} cor={AMBAR} fundo={N.tinta} rot={-4} /></>); };
const L10: CenaFC = ({ f }) => (<><Fila3D tempo={f * 2.2} c3={olha(0.9)} marcador={0.9} /><TextoTela texto="200?" x={330} y={170} f={f} em={0} tam={130} cor={AMBAR} fundo={N.tinta} rot={-4} /></>);
const L11: CenaFC = ({ f, dur }) => {
  const k = sobe(f, 0, dur - 16, VAIVEM), z = zDaFila(0.88 + 0.13 * k);
  return (<><Fila3D tempo={f} c3={{ pos: [5 - 2 * k, 6.5, z + 26], alvo: [0, 1.2, z - 40], fov: 32 }} marcador={Math.min(1.035, 0.9 + 0.15 * k)} /><TextoTela texto="200" x={330} y={170} f={f} em={0} tam={130} cor={AMBAR} fundo={N.tinta} rot={-4} /></>);
};
const L12: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.12, y: 60 }, { s: 1.02, y: 0 });
  return (
    <><Fundo cor={SEPIA} />
      <Camada c={c} z={0.5}><Svg><Hachura clip={ret(-200, -200, 2400, 1500)} seed="c6m" passo={30} op={0.2} ang={4} /></Svg></Camada>
      <Camada c={c}><Svg><g transform="rotate(-3 960 540)">
        <Bloco pts={ret(520, 60, 880, 1100)} cor={N.papelL} seed="prova" w={7} hach={{ area: [1260, 60, 1400, 1160], op: 0.12 }} />
        <Rabisco x={590} y={150} w={420} seed="cabp" esp={9} /><Pena pts={[[590, 200], [1330, 204]]} w={5} seed="cabl" />
        {Array.from({ length: 6 }, (_, k) => <g key={k}><Bloco pts={ret(600, 270 + k * 130, 56, 56)} cor={N.papelL} seed={`pq${k}`} w={4} vivo={false} /><Pena pts={[[690, 322 + k * 130], [1320, 324 + k * 130]]} w={3} seed={`pl${k}`} op={0.45} vivo={false} /></g>)}
      </g>
        <g transform={`translate(${1500 + Math.sin(f / 11) * 8} ${640 + Math.cos(f / 13) * 6}) rotate(${28 + Math.sin(f / 9) * 2})`}><Bloco pts={[[-16, -260], [16, -260], [16, 150], [0, 200], [-16, 150]]} cor={N.tinta} seed="lapis" w={5} /></g>
      </Svg></Camada>
    </>
  );
};
const L13: CenaFC = ({ f, dur }) => {
  const k = f / dur, zc = zDaFila(0.55);
  return <Fila3D tempo={f} some={lin(f, 2, dur - 4)} c3={{ pos: [34 - 6 * k, 30 - 4 * k, zc + 86 - 14 * k], alvo: [0, 0, zc - 6], fov: 34 }} />;
};
const L14: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 1.5, y: -40 }, { s: 1, y: 0 }, VAIVEM);
  return (
    <><Fundo cor={VAZIO} />
      <Camada c={c}><Svg><Pena pts={[[-200, 800], [700, 803], [1300, 799], [2120, 801]]} w={4} seed="hor" op={0.5} /><Bloco pts={[[930, 800], [990, 800], [1330, 860], [1210, 868]]} cor={N.tintaL} seed="somb14" w={0} op={0.4} /></Svg>
        <Boneco x={960} y={800} esc={0.5} silhueta={1} /></Camada>
    </>
  );
};
const L15: CenaFC = ({ f, dur }) => {
  const c = cam(f, dur, { s: 0.92 }, { s: 1.06 });
  return (<><Fundo cor={VAZIO} /><Camada c={c}><Svg><Pena pts={[[-200, 800], [700, 803], [1300, 799], [2120, 801]]} w={4} seed="hor" op={0.5} /></Svg><NumeroMotivo x={960} y={690} tam={330} ancora="centro" rot={-3} /></Camada></>);
};
const L16: CenaFC = (p) => {
  const { f, dur } = p, fp = pal(p, "parou"), d = f - fp, c = cam(f, dur, { s: 1.06 }, { s: 1.12 });
  const aceso = d < 0 ? true : d < 26 ? [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1][Math.floor(d / 2)] === 1 : false;
  return (<><Fundo cor={VAZIO} /><Camada c={c}><Svg><Pena pts={[[-200, 800], [700, 803], [1300, 799], [2120, 801]]} w={4} seed="hor" op={0.5} /></Svg><NumeroMotivo x={960} y={690} tam={330} ancora="centro" rot={-3} cor={aceso ? AMBAR : d < 26 ? "#6B5B3E" : FOSCO} /></Camada></>);
};
const L17: CenaFC = ({ f, dur }) => {
  const len = 330 + 980 * sobe(f, 4, dur - 10, VAIVEM), c = cam(f, dur, { s: 1.06, x: -40 }, { s: 1 });
  return (
    <><Fundo cor={VAZIO} />
      <Camada c={c}><Svg><Pena pts={[[-200, 900], [700, 903], [1300, 899], [2120, 901]]} w={4} seed="hor17" op={0.5} />
        <Bloco pts={ret(330, 800, len, 52)} cor={N.tinta} seed="regua17" w={5} />{Array.from({ length: Math.floor(len / 26) }, (_, k) => <rect key={k} x={340 + k * 26} y={800} width={5} height={k % 5 === 0 ? 28 : 16} fill={N.papelL} />)}
        <Pena pts={[[330, 772], [330, 880]]} w={8} seed="r17a" /><Pena pts={[[330 + len, 772], [330 + len, 880]]} w={8} seed="r17b" />
      </Svg>
        {([[-60, 1], [-20, 3], [20, 5], [60, 2], [0, 4]] as [number, 1 | 2 | 3 | 4 | 5][]).map(([dx, cab], i) => <Boneco key={i} x={330 + len + 90 + dx * 0.6} y={900} esc={Math.max(0.12, 0.34 * (330 / len) ** 0.6)} cab={cab} silhueta={0.6} />)}
        <Boneco x={230} y={900} esc={0.56} silhueta={1} numero={110} />
      </Camada>
    </>
  );
};
const L18: CenaFC = (p) => {
  const { f, dur } = p, fm = pal(p, "mesma"), k = sobe(f, fm - 14, 16, VAIVEM), c = cam(f, dur, { s: 1.02 }, { s: 1.1, y: -20 });
  return (
    <><Fundo cor={VAZIO} />
      <Camada c={c}><Svg><Pena pts={[[-200, 1000], [700, 1003], [1300, 999], [2120, 1001]]} w={4} seed="hor18" op={0.5} /></Svg>
        <Boneco x={960} y={1000} esc={1.15} silhueta={1} />
        <NumeroMotivo x={960 + 340 * (1 - k)} y={640 - 330 * (1 - k)} tam={150 + 40 * k} ancora="centro" rot={-3 * (1 - k)} /></Camada>
    </>
  );
};
const L19: CenaFC = ({ f, dur }) => (
  <><Multidao f={f} dur={dur * 0.5} valor={200} />
    <AbsoluteFill><Svg><Hachura clip={ret(0, 0, 1920, 1080)} seed="memoria" passo={26} op={0.12} cor={N.tintaL} /><Pena pts={[[30, 30], [1890, 34], [1886, 1050], [34, 1046], [30, 30]]} w={16} seed="moldura" cor={N.tintaL} op={0.6} suave={false} /></Svg></AbsoluteFill>
  </>
);

export const Cap6: Capitulo = { ...CAP6, cenas: { S00, L01, L02, L03, L04, L05, L06, L07, L08, L09, L10, L11, L12, L13, L14, L15, L16, L17, L18, L19 } };
void SEPIA; void elipse; void EXPO;
const _pt: Pt | null = null; void _pt;
