// Planos do Short "dedos": um por fala (P01..P17). Constante: a fresta entre os dois dedos, no centro exato da tela
// (toda câmera orbita a origem, que é o meio da fresta). Cor reservada: azul-elétrico = só os elétrons e a nuvem.
// Fundo bege claro, pele bege, células creme, moléculas sépia, traço sépia. Só a mão, nenhum rosto.
import React from "react";
import { AbsoluteFill } from "remotion";
import { EASE_OUT_EXPO, NANQUIM as N, type Cam } from "../../kit";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { BEGE, BEGE_S, CY, Cena, FocoRaso, Svg, c01, camP, linear, luzRasante, mix, mola, ppuDe, projetor, pulso, punch, rampa, useT } from "../papel/base";
import { AZUL, AZUL_C, AZUL_L, BolaDura, Cadeias, Contas, Copo, Mao, Nuvem, POSES, ParedeCelulas, PeleRelevo, PontaDedo, RedeNuvens, Tampo } from "./base";
import { DURACAO, FPS, M, PLANOS, SUB } from "./tempo";

const quad = (x: number) => x * x;
/** papel claro atrás de tudo: a luz que vaza pela fresta + hachura leve */
const Fundo: React.FC<{ luz?: number; larg?: number }> = ({ luz = 0.6, larg = 60 }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, ${BEGE} 0%, ${BEGE} 52%, ${BEGE_S} 100%)` }} />
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse ${larg}% 46% at 540px 960px, rgba(255,251,238,${luz}) 0%, rgba(255,251,238,0) 100%)` }} />
    <Svg>{Array.from({ length: 52 }, (_, i) => <line key={i} x1={-100 + i * 50} y1={0} x2={-760 + i * 50} y2={1920} stroke={N.tintaL} strokeWidth={3} opacity={0.09} />)}</Svg>
  </AbsoluteFill>
);
/** foco raso em volta de um ponto: tudo que está longe dele desfoca */
const FocoPonto: React.FC<{ x: number; y: number; r0: number; r1: number; forca: number }> = ({ x, y, r0, r1, forca }) => {
  const m = `radial-gradient(circle at ${x.toFixed(0)}px ${y.toFixed(0)}px, transparent ${r0.toFixed(0)}px, black ${r1.toFixed(0)}px)`;
  return forca <= 0.2 ? null : <div style={{ position: "absolute", inset: 0, backdropFilter: `blur(${forca.toFixed(1)}px)`, WebkitBackdropFilter: `blur(${forca.toFixed(1)}px)`, maskImage: m, WebkitMaskImage: m }} />;
};
/** o contato aceso: a nuvem de elétrons das duas peles, vista de longe (luz azul na pele + névoa azul na fresta) */
const Contato: React.FC<{ cam: Cam; t: number; forca: number; raio: number; z?: number; sx?: number; sy?: number; luz?: number }> = ({ cam, t, forca, raio, z = 0, sx = 0.5, sy = 1.5, luz = 5 }) => (forca <= 0.01 ? null : (
  <>
    <pointLight color={AZUL} position={[0, 0, z + raio]} intensity={luz * forca * raio * raio} distance={raio * 7} decay={1.5} />
    <Nuvem pos={[0, 0, z]} raio={raio} cam={cam} t={t} forca={forca} sx={sx} sy={sy} camadas={4} seed={7} />
  </>
));

// ================= escala do DEDO =================
const ROT = 0.42, ROLA = -0.8; // os dois indicadores sobem dos cantos de baixo, com a polpa (a digital) virada para a câmera
const QuadroDedos: React.FC<{ t: number; fresta: number; dist: number; elev?: number; e?: number; amassa?: number; azul?: number; rot?: number; rola?: number; foco?: number; fundoLuz?: number }> = ({ t, fresta, dist, elev = 0.05, e = 0, amassa = 0, azul = 0, rot = ROT, rola = ROLA, foco = 6, fundoLuz = 0.6 }) => {
  const cam = camP({ dist, elev, e });
  return (
    <Cena cam={cam} luz={[-0.62 + 0.14 * Math.sin(t * 1.3), 0.5, 0.6 + 0.1 * Math.cos(t * 0.9)]} amb={0.56} dir={1.0} area={8} atras={<Fundo luz={fundoLuz} />} sobre={foco ? <FocoRaso y={CY} faixa={1150} forca={foco} /> : null}>
      <PontaDedo lado={-1} fresta={fresta} rot={rot} rola={rola} amassa={amassa} />
      <PontaDedo lado={1} fresta={fresta} rot={rot} rola={rola} amassa={amassa} />
      <Contato cam={cam} t={t} forca={azul} raio={0.55} z={0.95} sx={0.5} sy={1.3} />
    </Cena>
  );
};
const fresta01 = (t: number) => mix(0.22, 0.08, c01(t / PLANOS.p02));
const dist01 = (t: number) => 9.6 - 0.6 * t, elev01 = (t: number) => 0.04 + 0.03 * t;
// L1 [gancho]: as duas pontas se aproximando, a fresta fechando; sub-corte: a mesma fresta vista de cima (as unhas)
export const P01: React.FC = () => {
  const t = useT(), k = t - SUB.angulo, e = 0.5 * punch(t, M.outro1, 0.4);
  return k < 0 ? <QuadroDedos t={t} fresta={fresta01(t)} dist={dist01(t)} elev={elev01(t)} e={e} /> : <QuadroDedos t={t} fresta={fresta01(t)} dist={8.4 - 0.7 * k} elev={1.02 - 0.14 * k} rola={-0.35} e={e} />;
};
// L2: a câmera mergulha na fresta (o zoom começa e não para)
export const P02: React.FC = () => {
  const t = useT(), k = Math.pow(c01((t - PLANOS.p02) / (PLANOS.p03 - PLANOS.p02)), 1.4);
  return <QuadroDedos t={t} fresta={mix(0.08, 0.075, k)} dist={8.4 * Math.pow(1.7 / 8.4, k)} elev={mix(0.1, 0.02, k)} e={0.6 * punch(t, M.zoom, 0.5)} foco={mix(6, 12, k)} />;
};
// L17 [loop]: o enquadramento do frame 0, as pontas encostadas e o contato aceso em azul
export const P17: React.FC = () => {
  const t = useT(), tl = t - (DURACAO - 1) / FPS, bate = pulso(t, M.sentiu, 0.5), v = pulso(t, M.voce17, 0.4);
  return <QuadroDedos t={tl} fresta={-0.03} dist={dist01(tl)} elev={elev01(tl)} amassa={0.55 + 0.3 * bate + 0.12 * Math.sin(t * 5)} azul={0.8 + 0.3 * bate + 0.2 * v + 0.06 * Math.sin(t * 7)} e={0.4 * punch(t, M.sentiu, 0.3) * c01(-tl / 0.4)} />;
};

// ================= escala da PELE: vales e cristas =================
const QuadroPele: React.FC<{ t: number; fresta: number; dist: number; elev?: number; e?: number; empurra?: number; azul?: number }> = ({ t, fresta, dist, elev = 0.05, e = 0, empurra = 0, azul = 0 }) => {
  const cam = camP({ dist, elev, e });
  return (
    <Cena cam={cam} luz={[-0.35 + 0.14 * Math.sin(t * 1.1), 0.75, 0.56]} amb={0.56} dir={1.35} area={9} atras={<Fundo />} sobre={<FocoRaso y={CY} faixa={1050} forca={6} />}>
      <PeleRelevo fresta={fresta} empurra={empurra} />
      <Contato cam={cam} t={t} forca={azul} raio={1.5} z={0.4} sx={0.5} sy={1.6} />
    </Cena>
  );
};
// L3: as linhas da digital viram vales e cristas; dois sub-cortes de escala
export const P03: React.FC = () => {
  const t = useT();
  if (t < SUB.pele2) { const k = t - PLANOS.p03; return <QuadroPele t={t} fresta={1.0} dist={16 - 2.4 * k} elev={0.14} e={0.4 * punch(t, M.voce3, 0.4)} />; }
  if (t < SUB.pele3) { const k = t - SUB.pele2; return <QuadroPele t={t} fresta={0.8} dist={10 - 1.2 * k} elev={-0.1} e={0.4 * punch(t, M.linhas, 0.4)} />; }
  const k = t - SUB.pele3; return <QuadroPele t={t} fresta={0.6} dist={6.2 - 1.0 * k} elev={0.07} e={0.4 * punch(t, M.pele, 0.4)} />;
};

// ================= escala das CÉLULAS =================
const QuadroCelulas: React.FC<{ t: number; fresta: number; dist: number; giro?: number; elev?: number; n?: number; e?: number; empurra?: number; azul?: number }> = ({ t, fresta, dist, giro = 0, elev = 0.1, n = 1, e = 0, empurra = 0, azul = 0 }) => {
  const cam = camP({ dist, giro, elev, e });
  return (
    <Cena cam={cam} luz={[-0.45, 0.72, 0.55]} amb={0.62} dir={1.2} area={10} atras={<Fundo />} sobre={<FocoRaso y={CY} faixa={1150} forca={5} />}>
      <ParedeCelulas fresta={fresta} n={n} t={t} empurra={empurra} />
      <Contato cam={cam} t={t} forca={azul} raio={0.9} z={3.0} sx={0.4} sy={1.7} />
    </Cena>
  );
};
// L4: células achatadas empilhadas igual tijolo (as últimas fiadas chegam em "empilhadas")
export const P04: React.FC = () => {
  const t = useT(), k = c01((t - PLANOS.p04) / (PLANOS.p05 - PLANOS.p04));
  return <QuadroCelulas t={t} fresta={mix(0.5, 0.4, k)} dist={14 * Math.pow(10 / 14, k)} giro={0.1 * Math.sin((t - M.celulas) * 1.5)} elev={mix(0.2, 0.02, k)} n={mix(0.8, 1, rampa(t, M.empilhadas, M.tijolo + 0.3, linear))} e={0.45 * punch(t, M.celulas, 0.4)} />;
};

// ================= escala das MOLÉCULAS =================
const QuadroCadeias: React.FC<{ t: number; fresta: number; dist: number; elev?: number; monta?: number; e?: number; empurra?: number; azul?: number }> = ({ t, fresta, dist, elev = 0.05, monta = 1, e = 0, empurra = 0, azul = 0 }) => {
  const cam = camP({ dist, elev, e });
  return (
    <Cena cam={cam} luz={[-0.5, 0.6, 0.6]} amb={0.62} dir={1.25} area={7} atras={<Fundo />} sobre={<FocoRaso y={CY} faixa={760} forca={9} />}>
      <fog attach="fog" args={[BEGE, dist - 0.5, dist + 5]} />
      <Cadeias fresta={fresta} t={t} monta={monta} empurra={empurra} />
      <Contato cam={cam} t={t} forca={azul} raio={0.55} z={0.6} sx={0.45} sy={1.7} />
    </Cena>
  );
};
// L5: as cadeias se montam e giram, foco raso
export const P05: React.FC = () => {
  const t = useT(), k = c01((t - PLANOS.p05) / (PLANOS.p06 - PLANOS.p05));
  return <QuadroCadeias t={t} fresta={0.2} dist={9.4 * Math.pow(6.6 / 9.4, k)} elev={mix(0.16, -0.04, k)} monta={mix(0.5, 1, rampa(t, M.moleculas - 0.1, M.cada, linear))} e={0.4 * punch(t, M.moleculas, 0.4)} />;
};

// ================= escala do ÁTOMO =================
type Proj = (p: Vec3) => Pt;
const CenaAtomo: React.FC<{ t: number; dist: number; dx: number; e?: number; giro?: number; palido?: number; desfoque?: number; rede?: "contas" | "nuvens"; heroiDir?: boolean; opRede?: number; sobre?: (pj: Proj, ppu: number) => React.ReactNode; children: (cam: Cam) => React.ReactNode }> = ({ t, dist, dx, e = 0, giro = 0, palido = 0, desfoque = 0, rede = "contas", heroiDir = true, opRede = 0.6, sobre, children }) => {
  const cam = camP({ dist, giro, elev: 0.04, e }), pj = projetor(cam), ppu = ppuDe(dist, e), h = pj([-dx, 0, 0]);
  return (
    <Cena cam={cam} luz={[-0.5, 0.62, 0.6]} amb={0.62} dir={1.2} area={13} atras={<Fundo luz={0.5} />} sobre={<><FocoPonto x={h[0]} y={h[1]} r0={0.95 * ppu} r1={1.9 * ppu} forca={desfoque} />{sobre ? sobre(pj, ppu) : null}</>}>
      <fog attach="fog" args={[BEGE, dist - 1, dist + 9]} />
      {rede === "contas" ? <Contas dx={dx} palido={palido} heroiDir={heroiDir} t={t} /> : <RedeNuvens dx={dx} t={t} op={opRede} />}
      {children(cam)}
    </Cena>
  );
};
const DX = 0.74, H: Vec3 = [-DX, 0, 0]; // o átomo-herói: a última conta do dedo da esquerda, de frente para a fresta
// L6: o zoom para em um átomo só; o azul entra aqui pela primeira vez
export const P06: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p06, M.atomo), dx = mix(1.3, DX, k), pal = rampa(t, M.ainda, M.um6 + 0.25), az = rampa(t, M.atomo, M.atomo + 0.3, linear);
  return (
    <CenaAtomo t={t} dist={19 * Math.pow(10.4 / 19, k)} dx={dx} palido={pal} desfoque={12 * pal} e={0.45 * punch(t, M.atomo, 0.4)}>
      {(cam) => <><Nuvem pos={[-dx, 0, 0]} raio={0.8 + 0.06 * pulso(t, M.atomo, 0.5)} cam={cam} t={t} forca={0.6 * az} claro={0.3} /><BolaDura pos={[-dx, 0, 0]} /></>}
    </CenaAtomo>
  );
};
// L7 (correção visual de propósito): a bolinha dura racha e se desfaz; a nuvem, a versão certa, fica no lugar
export const P07: React.FC = () => {
  const t = useT(), k = c01((t - PLANOS.p07) / (PLANOS.p08 - PLANOS.p07)), cai = t - M.bolinha, racha = rampa(t, M.nao7, M.nao7 + 0.1, linear), tr = 0.03 * pulso(t, M.nao7, 0.25) * Math.sin(t * 90);
  const forca = cai < 0 ? 0.6 + 0.2 * racha : mix(0.8, 1, c01(cai / 0.35));
  return (
    <CenaAtomo t={t} dist={mix(10.4, 10.1, k)} dx={DX} palido={1} desfoque={12} e={0.35 * punch(t, M.nao7, 0.3) + 0.5 * punch(t, M.dura, 0.4)}>
      {(cam) => <><Nuvem pos={H} raio={mix(0.8, 0.98, c01(cai / 0.45)) + 0.07 * punch(t, M.dura, 0.4)} cam={cam} t={t} forca={forca} claro={mix(0.3, 0.7, c01(cai / 0.4))} /><BolaDura pos={[H[0] + tr, 0, 0]} racha={racha} cai={cai} /></>}
    </CenaAtomo>
  );
};
// L8: a nuvem densa e contínua, mais clara no centro, sem vazio dentro
export const P08: React.FC = () => {
  const t = useT(), k = c01((t - PLANOS.p08) / (PLANOS.p09 - PLANOS.p08)), resp = t > M.borrada ? 0.035 * Math.sin((t - M.borrada) * 5.5) : 0;
  return (
    <CenaAtomo t={t} dist={mix(10.1, 9.7, k)} dx={DX} palido={1} desfoque={12} giro={0.05 * Math.sin((t - PLANOS.p08) * 1.6)} e={0.5 * punch(t, M.nuvem, 0.4) + 0.3 * punch(t, M.eletrons, 0.4)}>
      {(cam) => <Nuvem pos={H} raio={1.0 + 0.1 * punch(t, M.nuvem, 0.5) + resp} cam={cam} t={t * (t > M.borrada ? 1.6 : 1)} forca={1 + 0.15 * rampa(t, M.nuvem, M.nuvem + 0.3)} claro={mix(0.7, 1, rampa(t, M.eletrons, M.eletrons + 0.35))} />}
    </CenaAtomo>
  );
};
// L9: a casca não fecha; a linha de borda não cabe e some; a nuvem continua para além dela
export const P09: React.FC = () => {
  const t = useT(), k = c01((t - PLANOS.p09) / (PLANOS.p10 - PLANOS.p09));
  const kc = rampa(t, M.casca, M.casca + 0.22, linear), sc = rampa(t, M.sem2, M.sem2 + 0.3, linear), kb = rampa(t, M.borda, M.sem3 + 0.1, linear), sb = rampa(t, M.sem3 + 0.1, M.certo + 0.1), ob = 1 - rampa(t, M.fim + 0.15, M.certo + 0.15, linear), alem = rampa(t, M.fim, M.fim + 0.4);
  const incha = 0.1 * rampa(t, M.casca + 0.1, M.sem2) + 0.08 * rampa(t, M.borda + 0.2, M.fim);
  return (
    <CenaAtomo t={t} dist={mix(9.7, 9.4, k)} dx={DX} palido={1} desfoque={12} e={0.3 * punch(t, M.casca, 0.4) + 0.3 * punch(t, M.fim, 0.4)}
      sobre={(pj, ppu) => {
        const [x, y] = pj(H), rc = 0.62 * ppu * (1 + 0.22 * sc), n = Math.max(2, Math.round(kb * 96)), esp = Array.from({ length: n }, (_, i) => { const a = (i / 96) * Math.PI * 2 * 1.13 - 1.9, r = ppu * (0.84 + 0.3 * (i / 96)) + 5 * Math.sin(i * 0.7); return `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`; }).join("L");
        return (
          <Svg>
            {kc > 0 && sc < 1 ? <circle cx={x} cy={y} r={rc} fill="none" stroke={N.tinta} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={sc > 0 ? `${(0.05 * (1 - sc) + 0.004).toFixed(4)} ${(0.012 + 0.07 * sc).toFixed(4)}` : `${kc.toFixed(3)} 1`} transform={`rotate(${-90 + 40 * sc} ${x} ${y})`} opacity={1 - sc} /> : null}
            {kb > 0 && ob > 0 ? <path d={`M${esp}`} fill="none" stroke={N.tinta} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={ob} transform={`translate(${-50 * sb} ${110 * sb}) rotate(${-9 * sb} ${x} ${y})`} /> : null}
          </Svg>
        );
      }}>
      {(cam) => <><Nuvem pos={H} raio={1.75} cam={cam} t={t * 0.8} forca={0.4 * alem} claro={0} seed={3} camadas={3} /><Nuvem pos={H} raio={1.0 + incha + 0.02 * Math.sin(t * 5)} cam={cam} t={t * 1.4} forca={1.12} /></>}
    </CenaAtomo>
  );
};

// ---------- as duas nuvens, uma de cada dedo ----------
const DuasNuvens: React.FC<{ cam: Cam; t: number; dx: number; lente?: number; forca?: number; claro?: number }> = ({ cam, t, dx, lente = 0, forca = 1, claro = 1 }) => (
  <>
    <Nuvem pos={[-dx, 0, 0]} raio={1.06} cam={cam} t={t * 1.3} forca={forca} claro={claro} seed={1} />
    <Nuvem pos={[dx, 0, 0]} raio={1.06} cam={cam} t={t * 1.3 + 9} forca={forca} claro={claro} seed={2} />
    {lente > 0.01 ? <Nuvem pos={[0, 0, 0.35]} raio={0.95} cam={cam} t={t * 2} forca={lente} sx={0.44} sy={1.3} tons={[AZUL_L, AZUL_C, "#FFFFFF"]} seed={5} camadas={3} /> : null}
  </>
);
const lenteDe = (dx: number) => c01((0.97 - dx) / 0.35);
// L10: zoom out de um passo: duas nuvens azuis, uma de cada dedo, chegando perto
export const P10: React.FC = () => {
  const t = useT(), zo = rampa(t, PLANOS.p10, PLANOS.p10 + 0.3, EASE_OUT_EXPO), ch = rampa(t, M.dedos10, PLANOS.p11, linear), dx = mix(DX, 1.55, zo) - 0.4 * ch;
  return <CenaAtomo t={t} dist={mix(9.4, 16.5, zo) - 0.8 * ch} dx={dx} rede="nuvens" e={0.4 * punch(t, M.chegam10, 0.4)}>{(cam) => <DuasNuvens cam={cam} t={t} dx={dx} />}</CenaAtomo>;
};
// L11: a fresta entre as duas nuvens some
export const P11: React.FC = () => {
  const t = useT(), k = c01((t - PLANOS.p11) / (PLANOS.p12 - PLANOS.p11)), dx = mix(1.15, 0.9, rampa(t, PLANOS.p11, M.outra11 + 0.2));
  return <CenaAtomo t={t} dist={mix(15.7, 14, k)} dx={dx} rede="nuvens" e={0.3 * punch(t, M.chegam11, 0.4)}>{(cam) => <DuasNuvens cam={cam} t={t} dx={dx} lente={0.5 * lenteDe(dx)} />}</CenaAtomo>;
};
// L12 [virada]: as nuvens se sobrepõem de verdade; a região comum fica mais clara. Isso é encostar.
export const P12: React.FC = () => {
  const t = useT(), k = c01((t - PLANOS.p12) / (PLANOS.p13 - PLANOS.p12)), dx = mix(0.9, 0.58, rampa(t, PLANOS.p12, M.mesmo12 + 0.2));
  return <CenaAtomo t={t} dist={mix(14, 12.6, k)} dx={dx} rede="nuvens" e={0.4 * punch(t, M.misturam, 0.4) + 0.6 * punch(t, M.encostar, 0.5)}>{(cam) => <DuasNuvens cam={cam} t={t} dx={dx} lente={lenteDe(dx) * (0.75 + 0.35 * rampa(t, M.misturam, M.misturam + 0.3) + 0.5 * pulso(t, M.encostar, 0.7))} />}</CenaAtomo>;
};
/** um elétron: ponto claro com halo azul */
const Eletron: React.FC<{ cam: Cam; t: number; x: number; y: number; k: number; raio?: number }> = ({ cam, t, x, y, k, raio = 0.2 }) => <Nuvem pos={[x, y, 0.7]} raio={raio} cam={cam} t={t * 2 + k} forca={1.9} claro={1} tons={[AZUL, AZUL_L, "#FFFFFF"]} seed={10 + k} camadas={2} />;
/** o ponto pisca: clarão curto + traços de tinta em volta */
const Pisca: React.FC<{ cam: Cam; t: number; y?: number; f: number; tam?: number }> = ({ cam, t, y = 0, f, tam = 1 }) => (f <= 0.02 ? null : <Nuvem pos={[0, y, 0.8]} raio={tam * (0.22 + 0.3 * (1 - f))} cam={cam} t={t * 3} forca={2.2 * f} claro={1} tons={["#DCE9FF", "#FFFFFF", "#FFFFFF"]} seed={20} camadas={2} />);
const Tracos: React.FC<{ x: number; y: number; f: number; tam?: number }> = ({ x, y, f, tam = 1 }) => (f <= 0.02 ? null : <g opacity={Math.min(1, f * 2)}>{Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.3, r0 = tam * (58 + 70 * (1 - f)), r1 = r0 + tam * 46; return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={N.tinta} strokeWidth={7} strokeLinecap="round" />; })}</g>);
// L13: dois elétrons tentam ocupar o mesmo ponto; o ponto pisca e expulsa os dois
export const P13: React.FC = () => {
  const t = useT(), k = c01((t - PLANOS.p13) / (PLANOS.p14 - PLANOS.p13)), dx = 0.6;
  const fora1 = 0.06 + 0.8 * Math.min(1.1, mola(t, M.divide, 0.22));
  const x = t < M.divide ? mix(0.85, 0.06, rampa(t, M.eletron1 - 0.15, M.divide, quad)) : t < M.eletron2 ? mix(fora1, 0.06, rampa(t, M.lugar, M.eletron2, quad)) : 0.06 + 0.9 * Math.min(1.1, mola(t, M.eletron2, 0.22));
  const f = Math.max(pulso(t, M.divide, 0.3), pulso(t, M.eletron2, 0.3)), y = 0.05 * Math.sin(t * 6);
  return (
    <CenaAtomo t={t} dist={mix(10.2, 9.7, k)} dx={dx} rede="nuvens" opRede={0.3} e={0.5 * punch(t, M.divide, 0.35) + 0.5 * punch(t, M.eletron2, 0.35)} sobre={(pj) => { const [px, py] = pj([0, 0, 0.8]); return <Svg><Tracos x={px} y={py} f={f} /></Svg>; }}>
      {(cam) => <><DuasNuvens cam={cam} t={t} dx={dx} lente={0.6} forca={0.92} claro={0.25} /><Eletron cam={cam} t={t} x={-x} y={y} k={1} /><Eletron cam={cam} t={t} x={x} y={-y} k={2} /><Pisca cam={cam} t={t} f={f} /></>}
    </CenaAtomo>
  );
};
// L14: muitos querem o mesmo ponto: a região comum acende forte e empurra as nuvens
const PARES = [-0.95, -0.5, 0, 0.5, 0.95].map((y, i) => ({ y: y * 0.82, f: i * 0.37 + 0.1, v: 1.7 + 0.25 * ((i * 7) % 3) }));
export const P14: React.FC = () => {
  const t = useT(), k = c01((t - PLANOS.p14) / (PLANOS.p15 - PLANOS.p14)), sai = Math.min(1.12, mola(t, M.empurram, 0.3)), treme = t > M.eles && t < M.empurram ? 0.018 * Math.sin(t * 75) : 0, dx = 0.6 + treme + 0.42 * sai;
  const aperto = rampa(t, M.querem, M.ponto), lente = lenteDe(dx) * (0.85 + 0.4 * aperto + 0.9 * pulso(t, M.ponto, 1.1));
  return (
    <CenaAtomo t={t} dist={mix(9.7, 9.3, k) + 1.6 * c01(sai)} dx={dx} rede="nuvens" opRede={0.3} e={0.6 * punch(t, M.ponto, 0.45) + 0.6 * punch(t, M.empurram, 0.4)} sobre={(pj) => <Svg>{PARES.map((p, i) => { const s = Math.abs(Math.sin(Math.PI * (t * p.v + p.f))), [px, py] = pj([0, p.y, 0.8]); return <Tracos key={i} x={px} y={py} f={c01(1 - s * 5) * (1 - c01(sai))} tam={0.55} />; })}</Svg>}>
      {(cam) => (
        <>
          <DuasNuvens cam={cam} t={t} dx={dx} lente={lente} forca={0.95} claro={0.3} />
          {PARES.map((p, i) => { const s = Math.abs(Math.sin(Math.PI * (t * p.v + p.f))), x = 0.07 + mix(0.5, 0.22, aperto) * Math.pow(s, 0.6) + 0.42 * sai; return <React.Fragment key={i}><Eletron cam={cam} t={t} x={-x} y={p.y} k={i} raio={0.15} /><Eletron cam={cam} t={t} x={x} y={p.y} k={i + 5} raio={0.15} /><Pisca cam={cam} t={t} y={p.y} f={c01(1 - s * 5) * (1 - c01(sai))} tam={0.6} /></React.Fragment>; })}
        </>
      )}
    </CenaAtomo>
  );
};
// L15: o empurrão sobe: nuvem → molécula → célula → pele → dedo (quatro cortes dentro da linha, zoom out acelerado)
export const P15: React.FC = () => {
  const t = useT(), onda = (k: number, a: number) => a * Math.min(1.15, mola(k, 0, 0.22)), az = (k: number) => 1.15 - 0.5 * c01(k / 0.4);
  if (t < SUB.sobeMol) { const k = t - PLANOS.p15, dx = 1.0 + 0.12 * Math.sin(k * 9); return <CenaAtomo t={t} dist={11.5 + 22 * k} dx={dx} rede="nuvens" opRede={0.3}>{(cam) => <DuasNuvens cam={cam} t={t} dx={dx} lente={0.5} />}</CenaAtomo>; }
  if (t < SUB.sobeCel) { const k = t - SUB.sobeMol; return <QuadroCadeias t={t} fresta={0.16} dist={6.8 + 5 * k} empurra={onda(k, 0.2)} azul={az(k)} e={0.4 * punch(t, SUB.sobeMol + 0.07, 0.4)} />; }
  if (t < SUB.sobePele) { const k = t - SUB.sobeCel; return <QuadroCelulas t={t} fresta={0.14} dist={9.5 + 6 * k} elev={0.08} empurra={onda(k, 0.16)} azul={az(k)} e={0.4 * punch(t, SUB.sobeCel + 0.07, 0.4)} />; }
  if (t < SUB.sobeDedo) { const k = t - SUB.sobePele; return <QuadroPele t={t} fresta={0.12} dist={10 + 9 * k} elev={0.1} empurra={onda(k, 0.2)} azul={az(k)} e={0.4 * punch(t, SUB.sobePele + 0.07, 0.4)} />; }
  const k = t - SUB.sobeDedo; return <QuadroDedos t={t} fresta={onda(k, 0.06) - 0.02} dist={8.2 + 4.4 * k} elev={0.12} amassa={0.6 * (1 - c01(k / 0.25))} azul={az(k)} e={0.5 * punch(t, SUB.sobeDedo + 0.07, 0.4)} />;
};

// ================= REVELAÇÃO: a mão na mesa, no chão, no copo =================
const QuadroMao: React.FC<{ t: number; tipo: "mesa" | "chao" | "copo"; k: number; bate: number }> = ({ t, tipo, k, bate }) => {
  const e = 0.6 * bate, pousa = 1 - c01(k / (2 / FPS));
  if (tipo === "copo") {
    const cam = camP({ centro: [-0.8, 0.25, -0.7], dist: 10.5 - 0.8 * k, giro: -1.25 + 0.12 * k, elev: 0.16, e });
    return (
      <Cena cam={cam} luz={luzRasante(3.6, 34)} amb={0.64} dir={1.2} area={8} atras={<Fundo />}>
        <group position={[0, -0.85, 0]}><Tampo tipo="madeira" tam={90} /><Copo pos={[-0.8, 0, -0.85]} alt={2.7} /></group>
        <Mao pose={POSES.agarra} pos={[0.02 + 0.3 * pousa, 0, 0]} rot={[0, 0, -Math.PI / 2]} />
        <pointLight color={AZUL} position={[-1.5, 0.1, -0.6]} intensity={3.2 * (0.7 + 0.5 * bate)} distance={3.2} decay={1.5} />
        <Nuvem pos={[-0.8, 0.1, -0.85]} raio={1.05} cam={cam} t={t} forca={0.5 + 0.4 * bate} sx={0.9} sy={0.9} camadas={3} seed={4} />
      </Cena>
    );
  }
  const mesa = tipo === "mesa", cam = camP({ centro: [0, 0.05, 0], dist: (mesa ? 13 : 12.4) - 0.9 * k, giro: (mesa ? 0.7 : -0.78) + (mesa ? -0.1 : 0.1) * k, elev: mesa ? 0.4 : 0.3, e });
  return (
    <Cena cam={cam} luz={luzRasante(mesa ? 2.3 : 0.9, 46)} amb={0.62} dir={1.22} area={9} atras={<Fundo />}>
      <Tampo tipo={mesa ? "madeira" : "pedra"} tam={90} />
      <Mao pose={mesa ? POSES.espalmada : POSES.apoiada} pos={[0, 0.02 + 0.55 * pousa - 0.03 * bate, 0.75]} rot={[0, mesa ? 0.2 : -0.15, 0]} esc={1.2} />
      <pointLight color={AZUL} position={[0, 0.5, 0]} intensity={2.4 * (0.5 + 0.8 * bate) * (1 - pousa)} distance={5} decay={1.5} />
      <Nuvem chata pos={[0, 0.03, -0.35]} raio={2.2 + 0.4 * bate} cam={cam} t={t} forca={(0.5 + 0.5 * bate) * (1 - pousa)} sy={1.3} camadas={3} seed={6} />
    </Cena>
  );
};
// L16 [revelação]: a imagem entra no "E": a mão bate na mesa, apoia no chão, segura um copo
export const P16: React.FC = () => {
  const t = useT();
  if (t < SUB.chao) return <QuadroMao t={t} tipo="mesa" k={t - PLANOS.p16} bate={pulso(t, M.e16, 0.5)} />;
  if (t < SUB.copo) return <QuadroMao t={t} tipo="chao" k={t - SUB.chao} bate={pulso(t, M.que16, 0.45)} />;
  return <QuadroMao t={t} tipo="copo" k={t - SUB.copo} bate={Math.max(pulso(t, M.chama, 0.45), 0.8 * pulso(t, M.duro, 0.5))} />;
};

// ================= CAPAS =================
/** capa 1: macro extremo das duas pontas quase se tocando, a fresta clara e luminosa, as digitais nítidas */
export const CenaCapa1: React.FC = () => <QuadroDedos t={0.6} fresta={0.07} dist={6.6} elev={0.04} rot={0.36} rola={-0.95} foco={0} fundoLuz={1} />;
/** capa 2 (principal): a mão afundada até a metade em uma mesa de madeira, a madeira intacta em volta */
export const CenaCapa2: React.FC = () => {
  const cam = camP({ centro: [0, 0.2, -1.0], dist: 13.5, giro: 0.55, elev: 0.72 });
  return (
    <Cena cam={cam} luz={luzRasante(2.3, 42)} amb={0.62} dir={1.2} area={12} atras={<Fundo />}>
      <Tampo tipo="madeira" tam={90} />
      <Mao pose={{ ...POSES.espalmada, abre: 0.2, pulso: -0.55 }} pos={[0, -0.02, 0.9]} rot={[-0.2, 0.15, 0]} esc={1.7} />
    </Cena>
  );
};
/** capa 3: divisão diagonal: metade pele do dedo com as linhas, metade nuvem de elétrons borrada */
export const CenaCapa3: React.FC = () => {
  const camA = camP({ dist: 4.6, elev: 0.02 }), camB = camP({ dist: 7.2, elev: 0.04 }), corte = "polygon(0 0, 100% 0, 100% 36%, 0 68%)", corteB = "polygon(100% 36%, 100% 100%, 0 100%, 0 68%)";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: corteB }}>
        <Cena cam={camB} luz={[-0.5, 0.62, 0.6]} amb={0.62} dir={1.2} atras={<Fundo luz={0.4} />}><Nuvem pos={[0.3, -1.3, 0]} raio={2.0} cam={camB} t={3} forca={1.15} /></Cena>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: corte }}>
        <Cena cam={camA} luz={[-0.62, 0.5, 0.6]} amb={0.56} dir={1.0} area={8} atras={<Fundo luz={0.5} />}><PontaDedo lado={-1} rot={0.5} rola={-1.2} pos={[1.15, 0.95, 0]} /></Cena>
      </AbsoluteFill>
      <Svg><line x1={-10} y1={1920 * 0.68 + 4} x2={1090} y2={1920 * 0.36 - 4} stroke={N.tinta} strokeWidth={12} strokeLinecap="round" /></Svg>
    </AbsoluteFill>
  );
};
