// Planos do Short "jupiter": um por fala (P01..P17). Constante: a Terra, no centro da tela do primeiro ao último
// quadro. Cor reservada: azul-ciano vivo = só a Terra. Fundo bege claro com poeira estelar bege (nunca preto chapado),
// Júpiter ocre e creme, traço sépia. Silhueta anônima minúscula só nas linhas 10 a 12.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing } from "remotion";
import { EASE_OUT_EXPO, NANQUIM as N, Traco } from "../../kit";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { BEGE, CX, CY, Cena, Numero, camP, linear, milhar, mix, mola, ppuDe, projetor, pulso, punch, rampa, useT } from "../papel/base";
import { CIANO_L, Corte, Jupiter, MedidorG, PoeiraEstelar, SetaPuxa, Silhueta, Superficie, Svg, Terra, TerrasDentro, matJupiterFora, matTerraFora } from "./base";
import { DURACAO, FPS, M, PLANOS, T } from "./tempo";

const LUZ: Vec3 = [-0.55, 0.45, 0.7];
const Hach: React.FC<{ op?: number }> = ({ op = 0.1 }) => <Svg>{Array.from({ length: 52 }, (_, i) => <line key={i} x1={-100 + i * 50} y1={0} x2={-760 + i * 50} y2={1920} stroke={N.tintaL} strokeWidth={3} opacity={op} />)}</Svg>;

// ---------- vista de fora: a Terra no centro, com `rPx` de raio na tela ----------
type Fora = { ppu: number; dist: number; pj: (p: Vec3) => Pt; frente: (x: number, y: number, r: number, z: number) => { pos: Vec3; raio: number } };
const Exterior: React.FC<{ rPx: number; giro: number; estica?: number; e?: number; dist?: number; giroCam?: number; halo?: number; fendas?: number; semTerra?: boolean; sobre?: (f: Fora) => React.ReactNode; children?: (f: Fora) => React.ReactNode }> = ({ rPx, giro, estica = 1, e = 0, dist = 40, giroCam = 0, halo = 0.1, fendas = 0, semTerra = false, sobre, children }) => {
  const cam = camP({ centro: [0, 0, 0], dist, giro: giroCam, elev: 0.05, e }), ppu = ppuDe(dist), pj = projetor(cam);
  // objeto na frente da Terra (plano z): compensa a perspectiva para ter `r` px de raio e cair em (x, y) da tela
  const frente = (x: number, y: number, r: number, z: number) => { const k = (dist - z) / dist; return { pos: [((x - CX) / ppu) * k, (-(y - CY) / ppu) * k, z] as Vec3, raio: (r / ppu) * k }; };
  const f: Fora = { ppu, dist, pj, frente };
  return (
    <Cena cam={cam} luz={LUZ} amb={0.66} dir={0.85} atras={<Hach />} sobre={sobre ? sobre(f) : null}>
      <PoeiraEstelar />
      {semTerra ? null : <Terra raio={rPx / ppu} giro={giro} estica={estica} luz={LUZ} halo={halo} fendas={fendas} />}
      {children ? children(f) : null}
    </Cena>
  );
};
const ContornoFantasma: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => <circle cx={x} cy={y} r={r + 7} fill="none" stroke={N.tinta} strokeWidth={Math.max(3, Math.min(7, r * 0.08))} strokeDasharray={`${Math.max(5, r * 0.16)} ${Math.max(4, r * 0.12)}`} strokeDashoffset={t * 30} />;

// ---------- L1 e L17: a Terra já grande, crescendo, a superfície correndo ----------
const r01 = (t: number) => 352 + 58 * t + 26 * pulso(t, M.crescer, 0.5);
const QuadroTerra: React.FC<{ t: number; e?: number; halo?: number; estica?: number }> = ({ t, e = 0, halo = 0.1, estica }) => (
  <Exterior rPx={r01(t)} giro={0.3 + 0.62 * t} estica={estica ?? 1.02 + 0.07 * Math.max(0, t)} dist={37 + 2.2 * t} giroCam={0.05 * t} e={e} halo={halo} fendas={0.25 + 0.2 * Math.max(0, t)} />
);
export const P01: React.FC = () => { const t = useT(); return <QuadroTerra t={t} e={0.5 * punch(t, M.crescer, 0.5)} />; };
export const P17: React.FC = () => { const t = useT(), fim = (DURACAO - 1) / FPS; return <QuadroTerra t={t - fim} halo={mix(0.035, 0.1, rampa(t, fim - 0.5, fim))} estica={1.02} />; };
export const CenaCapa: React.FC = () => <QuadroTerra t={0.9} />;

// ---------- a superfície ----------
const camSolo = (o: { dist: number; giro: number; elev?: number; e?: number; y?: number }) => camP({ centro: [0, o.y ?? 1.25, 0], dist: o.dist, giro: o.giro, elev: o.elev ?? 0.09, e: o.e ?? 0 });
/** y (px) da linha do horizonte de uma esfera de raio R com o topo na origem */
const horizonteY = (cam: ReturnType<typeof camP>, R: number) => {
  const c = new THREE.Vector3(...cam.pos), C = new THREE.Vector3(0, -R, 0), u = c.clone().sub(C), d = u.length(); u.normalize();
  const f = new THREE.Vector3(...cam.alvo).sub(c).normalize(), w = f.clone().addScaledVector(u, -f.dot(u)).normalize(), al = Math.acos(Math.min(1, R / d));
  const p = C.clone().addScaledVector(u, R * Math.cos(al)).addScaledVector(w, R * Math.sin(al));
  return projetor(cam)([p.x, p.y, p.z])[1];
};
const Ar: React.FC<{ y: number; altura: number; op?: number }> = ({ y, altura, op = 1 }) => <div style={{ position: "absolute", left: 0, top: y - altura, width: 1080, height: altura + 4, background: `linear-gradient(to top, ${CIANO_L} 0%, rgba(143,230,245,0.55) 35%, rgba(143,230,245,0) 100%)`, opacity: op }} />;
const Solo: React.FC<{ t: number; R: number; cam: ReturnType<typeof camP>; ar?: number; ondas?: number; aceso?: number; sobre?: React.ReactNode; children?: React.ReactNode }> = ({ t, R, cam, ar = 420, ondas = 1, aceso = 0, sobre, children }) => (
  <Cena cam={cam} luz={[-0.6, 0.42, 0.5]} alvo={[0, 0, -4]} area={30} amb={0.62} dir={0.95} atras={<><Hach op={0.07} /><Ar y={horizonteY(cam, R)} altura={ar} /></>} sobre={sobre}>
    <Superficie R={R} t={t} ondas={ondas} aceso={aceso} />
    {children}
  </Cena>
);
export const P02: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p02, PLANOS.p03, linear), R = 26 * (430 / 26) ** rampa(t, PLANOS.p02, M.afastando + 0.4, Easing.inOut(Easing.quad));
  return <Solo t={t} R={R} cam={camSolo({ dist: 15 - 1.5 * k, giro: 0.22 - 0.3 * k, e: punch(t, M.horizonte, 0.3) })} ar={300 + 140 * k} />;
};

// ---------- L3–L6: duas, cinco, dez, onze vezes mais larga (a Terra de hoje ao lado, cada vez menor) ----------
export const P03: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p03, PLANOS.p04, linear), fator = 1 + mola(t, M.duas - 0.12, 0.55), rPx = 122 * fator, entra = rampa(t, M.ela3 - 0.1, M.ela3 + 0.25, EASE_OUT_EXPO), gx = mix(540, 152, entra);
  return (
    <Exterior rPx={rPx} giro={1.2 + 0.5 * t} estica={1.09 + 0.05 * (fator - 1)} dist={40 - 2 * k} e={punch(t, M.duas, 0.5)} fendas={0.4} sobre={() => <Svg><ContornoFantasma x={gx} y={960} r={122} t={t} /></Svg>}>
      {(f) => { const g = f.frente(gx, 960, 122, 0.2 + 7 * entra); return <Terra raio={g.raio} pos={[g.pos[0], g.pos[1], entra > 0.05 ? g.pos[2] : -8]} giro={1.2 + 0.5 * t} luz={LUZ} fantasma />; }}
    </Exterior>
  );
};
export const P04: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p04, PLANOS.p05, linear), fator = 2 + 3 * mola(t, T(4) - 0.05, 0.6), rPx = 122 * fator, gx = 190, gy = 1520, estica = 1.14 + 0.66 * rampa(t, M.os4, M.esticam + 0.5, Easing.inOut(Easing.quad));
  return (
    <Exterior rPx={rPx} giro={1.9 + 0.36 * t} estica={estica} dist={40 - 2 * k} e={punch(t, T(4), 0.4) + punch(t, M.esticam, 0.4)} fendas={0.4 + 0.6 * rampa(t, M.continentes, M.esticam + 0.3)} sobre={() => <Svg><ContornoFantasma x={gx} y={gy} r={112} t={t} /></Svg>}>
      {(f) => { const g = f.frente(gx, gy, 112, rPx / f.ppu + 3); return <Terra raio={g.raio} pos={g.pos} giro={1.9 + 0.36 * t} luz={LUZ} fantasma />; }}
    </Exterior>
  );
};
export const P05: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p05, PLANOS.p06, linear), z = rampa(t, PLANOS.p05, M.larga5, EASE_OUT_EXPO), fator = 5 + 5 * mola(t, T(5) - 0.05, 0.6), rPx = mix(610, 330, z), gr = rPx / fator, gx = mix(190, 118, z), gy = mix(1520, 960, z);
  return (
    <Exterior rPx={rPx} giro={2.8 + 0.3 * t} estica={1.8} dist={40 + 2 * k} e={punch(t, T(5), 0.4)} fendas={1} sobre={() => <Svg><ContornoFantasma x={gx} y={gy} r={gr} t={t} />{pulso(t, M.hoje, 0.5) > 0 ? <circle cx={gx} cy={gy} r={gr + 20 + 70 * (1 - pulso(t, M.hoje, 0.5))} fill="none" stroke={N.tinta} strokeWidth={7 * pulso(t, M.hoje, 0.5)} /> : null}</Svg>}>
      {(f) => { const g = f.frente(gx, gy, gr, rPx / f.ppu + 3); return <Terra raio={g.raio} pos={g.pos} giro={2.8 + 0.3 * t} luz={LUZ} fantasma />; }}
    </Exterior>
  );
};
export const P06: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p06, PLANOS.p07, linear), z = rampa(t, PLANOS.p06, T(6) + 0.5, EASE_OUT_EXPO), rPx = mix(330, 172, z), fator = 10 + mola(t, T(6) - 0.05, 0.5), gr = rPx / fator, jx = mix(1500, 884, mola(t, M.agora6 - 0.1, 0.7));
  return (
    <Exterior rPx={rPx} giro={3.6 + 0.3 * t} estica={1.8} dist={42 - 1.5 * k} e={punch(t, M.tamanho, 0.5)} fendas={1} sobre={() => <Svg><ContornoFantasma x={228} y={960} r={gr} t={t} /></Svg>}>
      {(f) => { const g = f.frente(228, 960, gr, 0); return (<><Terra raio={g.raio} pos={g.pos} giro={3.6 + 0.3 * t} luz={LUZ} fantasma /><Jupiter raio={rPx / f.ppu} pos={[(jx - CX) / f.ppu, 0, 0]} giro={t * 0.35} luz={LUZ} /></>); }}
    </Exterior>
  );
};

// ---------- L7: cabem mil e trezentas Terras aí dentro ----------
export const P07: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p07, PLANOS.p08, linear), rPx = mix(300, 392, rampa(t, PLANOS.p07, M.mil, EASE_OUT_EXPO)), n = rampa(t, M.mil - 0.15, M.dentro, Easing.out(Easing.quad)), conta = Math.round(1300 * rampa(t, M.mil, M.terras, linear));
  const g = React.useMemo(() => ({ bola: new THREE.SphereGeometry(1, 64, 44), vidro: new THREE.MeshBasicMaterial({ color: CIANO_L, transparent: true, opacity: 0.22, depthWrite: false }) }), []);
  return (
    <Exterior rPx={rPx} giro={0} semTerra dist={40} giroCam={0.3 * k - 0.1} e={punch(t, M.terras, 0.5)} sobre={() => (<><Svg><circle cx={CX} cy={CY} r={rPx + 4} fill="none" stroke={N.tinta} strokeWidth={11} /><path d={`M${CX - rPx * 0.62} ${CY - rPx * 0.5} Q${CX - rPx * 0.2} ${CY - rPx * 0.92} ${CX + rPx * 0.3} ${CY - rPx * 0.8}`} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} /></Svg>{t < M.terras ? <Numero txt={milhar(conta)} y={300} tam={150} /> : null}</>)}>
      {(f) => (<group><TerrasDentro raio={rPx / f.ppu} n={n} giro={t} /><group scale={rPx / f.ppu}><mesh geometry={g.bola} material={g.vidro} /></group></group>)}
    </Exterior>
  );
};

// ---------- L8: pedra embaixo de cada passo (o corte: maciça até o centro) ----------
export const P08: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p08, PLANOS.p09, linear), fora = React.useMemo(() => matTerraFora(), []), abre = rampa(t, PLANOS.p08, M.pedra + 0.2, EASE_OUT_EXPO);
  return (
    <Exterior rPx={380} giro={0} semTerra dist={40 - 2 * k} e={punch(t, M.pedra, 0.5) + punch(t, M.passo, 0.4)}>
      {(f) => <Corte raio={380 / f.ppu} tipo="rocha" giro={mix(-1.25, -0.42, abre) + 0.16 * k} fora={fora} />}
    </Exterior>
  );
};

// ---------- L9: quanto mais planeta embaixo, mais ele puxa ----------
export const P09: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p09, PLANOS.p10, linear), rPx = 130 + 95 * mola(t, M.planeta - 0.1, 0.5) + 110 * mola(t, M.mais9 - 0.1, 0.5), entra = rampa(t, M.quanto, M.quanto + 0.25, EASE_OUT_EXPO), bate = 1 + 0.08 * Math.sin(t * 9) * (t > M.voce9 ? 1 : 0.3);
  return (
    <Exterior rPx={rPx} giro={0.8 + 0.4 * t} estica={1.8} dist={40} giroCam={0.1 * k} e={punch(t, M.puxa9, 0.4)} fendas={1} sobre={() => <Svg>{Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.39, tam = rPx * 0.62 * entra * bate, d = rPx + 34 + tam + 16 * Math.sin(t * 5 + i); return <SetaPuxa key={i} x={CX + Math.cos(a) * d} y={CY + Math.sin(a) * d} cx={CX} cy={CY} tam={tam} seed={`s9${i}`} op={entra} />; })}</Svg>} />
  );
};

// ---------- L10–L12: na superfície, a silhueta minúscula ----------
const PE: Vec3 = [0, 0.37, 0.5];
const QuadroPeso: React.FC<{ t: number; pose: number; aceso: number; dist: number; giro: number; e?: number; treme?: number; balanca?: { n: number; cede: number } | null; extra?: (p: Pt) => React.ReactNode }> = ({ t, pose, aceso, dist, giro, e = 0, treme = 0, balanca = null, extra }) => {
  const cam = camSolo({ dist, giro, e, y: 1.0 }), pj = projetor(cam), p = pj(PE), esc = 12.5 / dist, pb = pj([0.85, 0.5, 0.75]);
  const g = React.useMemo(() => ({ cx: new THREE.BoxGeometry(1, 1, 1), m: new THREE.MeshStandardMaterial({ color: "#C9BDA6", roughness: 1 }), m2: new THREE.MeshStandardMaterial({ color: "#F4ECD6", roughness: 1 }), casca: new THREE.MeshBasicMaterial({ color: N.tinta, side: THREE.BackSide }) }), []);
  return (
    <Solo t={t} R={430} cam={cam} aceso={aceso} sobre={<>
      <Svg>
        {aceso > 0.05 ? Array.from({ length: 7 }, (_, i) => { const x = p[0] - 150 + i * 50, q = ((t * 1.6 + i * 0.31) % 1); return <Traco key={i} pts={[[x, p[1] - 210 + 150 * q], [x, p[1] - 150 + 150 * q]]} w={7} seed={`pu${i}`} cor={N.ocre} opacidade={aceso * (1 - q)} />; }) : null}
        <Silhueta x={p[0]} y={p[1]} pose={pose} esc={esc * 1.05} treme={treme} />
        {extra ? extra(p) : null}
      </Svg>
      {balanca ? <Numero txt={`${Math.round(balanca.n)} kg`} x={pb[0]} y={pb[1] - 190} tam={92} esc={1 + 0.08 * pulso(t, M.setenta, 0.25)} /> : null}
    </>}>
      {balanca ? <group position={[0.85, 0.44 - 0.05 * balanca.cede, 0.75]} rotation={[0, 0.3, 0.06 * balanca.cede]}><mesh geometry={g.cx} material={g.casca} scale={[0.76, 0.18, 0.62]} /><mesh geometry={g.cx} material={g.m} scale={[0.7, 0.12, 0.56]} castShadow /><mesh geometry={g.cx} material={g.m2} position={[0, 0.07, 0.1]} scale={[0.34, 0.02, 0.2]} /></group> : null}
    </Solo>
  );
};
export const P10: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p10, PLANOS.p11, linear);
  return <QuadroPeso t={t} pose={rampa(t, M.onze10 - 0.05, M.onze10 + 0.22, Easing.in(Easing.quad))} aceso={rampa(t, M.chao - 0.05, M.chao + 0.2, EASE_OUT_EXPO) * (0.75 + 0.25 * Math.sin(t * 8))} dist={13 - 1.2 * k} giro={0.3 - 0.25 * k} e={punch(t, M.onze10, 0.5)} treme={t > M.puxa10 && t < M.onze10 ? Math.sin(t * 60) * 1.5 : 0} />;
};
export const P11: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p11, PLANOS.p12, linear), n = 70 + 700 * rampa(t, M.viram, M.setecentos + 0.6, Easing.inOut(Easing.quad));
  return <QuadroPeso t={t} pose={1} aceso={0.6 + 0.2 * Math.sin(t * 8)} dist={10.6 - 0.8 * k} giro={0.42 - 0.22 * k} e={punch(t, M.setenta, 0.5)} treme={Math.sin(t * 50) * 0.8} balanca={{ n, cede: rampa(t, M.setenta, M.setenta + 0.15) }} />;
};
export const P12: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p12, PLANOS.p13, linear), cai = rampa(t, M.desaba - 0.03, M.desaba + 0.13, Easing.in(Easing.cubic)), bate = pulso(t, M.desaba + 0.13, 0.45);
  return <QuadroPeso t={t} pose={1 + cai} aceso={0.7 + 0.3 * bate} dist={10.5 - 1.2 * k} giro={-0.1 - 0.2 * k} e={punch(t, M.desaba + 0.1, 0.5)} treme={cai < 0.02 ? Math.sin(t * 64) * (1 + 2 * rampa(t, M.cai, M.desaba)) : 0} extra={(p) => (bate > 0 ? Array.from({ length: 10 }, (_, i) => { const a = Math.PI + (i / 9) * Math.PI, r0 = 110 + 110 * (1 - bate); return <Traco key={i} pts={[[p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0 * 0.4], [p[0] + Math.cos(a) * (r0 + 60), p[1] + Math.sin(a) * (r0 + 60) * 0.4]]} w={9} seed={`ds${i}`} opacidade={bate} />; }) : null)} />;
};

// ---------- L13–L14: a cabine do caça e o medidor de g em volta da Terra ----------
const Cabine: React.FC<{ t: number; treme: number }> = ({ t, treme }) => (
  <Svg><g transform={`rotate(${Math.sin(t * 1.7) * 1.6 + Math.sin(t * 47) * treme} ${CX} ${CY})`}>
    {Array.from({ length: 12 }, (_, i) => { const y = ((i * 190 + t * 1500) % 2300) - 200, x = 60 + ((i * 271) % 960); return <line key={i} x1={x} y1={y} x2={x - 60} y2={y + 240} stroke={N.tintaL} strokeWidth={5} strokeLinecap="round" opacity={0.22} />; })}
    <path d="M-80 -80 H220 L60 1580 H-80 Z M1160 -80 H860 L1020 1580 H1160 Z" fill="#CFC3AA" stroke={N.tinta} strokeWidth={12} strokeLinejoin="round" />
    <path d="M-80 1560 H1160 V2000 H-80 Z" fill="#B7A98E" stroke={N.tinta} strokeWidth={12} /><path d="M-80 1560 H1160 V1600 H-80 Z" fill="#9F9178" />
    {[150, 330, 750, 930].map((x) => <circle key={x} cx={x} cy={1660} r={15} fill={N.tintaL} stroke={N.tinta} strokeWidth={5} />)}
    {[40, 1040].map((x, i) => Array.from({ length: 6 }, (_, j) => <circle key={`${i}${j}`} cx={x + (i ? 1 : -1) * j * -4} cy={180 + j * 240} r={9} fill={N.tintaL} />))}
  </g></Svg>
);
const QuadroCabine: React.FC<{ t: number; valor: number; treme: number; pulsa: number; e: number; conta?: number }> = ({ t, valor, treme, pulsa, e, conta = 0 }) => (
  <Exterior rPx={188} giro={t * 1.1} estica={1.8} dist={40} e={e} giroCam={0.05 * Math.sin(t * 2)} fendas={1} sobre={() => <>
    <Cabine t={t} treme={treme * 4} />
    <Svg>
      <MedidorG cx={CX} cy={CY} raio={236} valor={valor} treme={Math.sin(t * 55) * treme} pulso={pulsa} />
      {conta > 0 && conta < 1 ? <circle cx={CX} cy={CY} r={364} fill="none" stroke={N.ocre} strokeWidth={13} strokeDasharray={`${2 * Math.PI * 364 * (1 - conta)} 9999`} transform={`rotate(-90 ${CX} ${CY})`} strokeLinecap="round" /> : null}
    </Svg>
  </>} />
);
export const P13: React.FC = () => {
  const t = useT(), sobe = rampa(t, M.aguenta - 0.35, M.nove, Easing.in(Easing.quad));
  return <QuadroCabine t={t} valor={1 + 8 * sobe} treme={sobe >= 1 ? 0.07 : 0.02} pulsa={pulso(t, M.nove, 0.5)} e={punch(t, M.nove, 0.5)} conta={rampa(t, M.por, PLANOS.p14, linear)} />;
};
export const P14: React.FC = () => {
  const t = useT(), sobe = rampa(t, M.sao, M.onze14 + 0.05, Easing.in(Easing.quad));
  return <QuadroCabine t={t} valor={9 + 2 * sobe} treme={0.09} pulsa={0.5 + 0.5 * Math.sin(t * 14)} e={punch(t, M.onze14, 0.5) + 0.3 * rampa(t, M.tempo, PLANOS.p15)} />;
};

// ---------- L15: o ar se achata e o mar vira poça rasa ----------
export const P15: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p15, PLANOS.p16, linear), achata = rampa(t, M.achata - 0.05, M.achata + 0.35, Easing.inOut(Easing.quad));
  return <Solo t={t} R={430} cam={camSolo({ dist: 14 - 1.6 * k, giro: -0.25 + 0.3 * k, e: punch(t, M.achata, 0.4) + punch(t, M.rasa, 0.4) })} ar={mix(520, 44, achata)} ondas={1 - rampa(t, M.mar, M.rasa, Easing.inOut(Easing.quad))} />;
};

// ---------- L16 (revelação): o planeta de pedra × o Júpiter de verdade (só gás) ----------
const Metade: React.FC<{ lado: 0 | 1; children: React.ReactNode }> = ({ lado, children }) => (
  <div style={{ position: "absolute", left: lado * 540, top: 0, width: 540, height: 1920, overflow: "hidden" }}><div style={{ position: "absolute", left: -270, top: 0, width: 1080, height: 1920 }}>{children}</div></div>
);
const Lado: React.FC<{ t: number; tipo: "rocha" | "gas"; tam: number; op: number; giro: number }> = ({ t, tipo, tam, op, giro }) => {
  const fora = React.useMemo(() => (tipo === "rocha" ? matTerraFora() : matJupiterFora()), [tipo]), R = 176;
  return (
    <Exterior rPx={R} giro={0} semTerra dist={40} giroCam={0.06 * Math.sin(t * 1.4)} sobre={() => <Svg>{[-1.57, -2.5, -0.64, 1.57].map((a, i) => { const d = R + 40 + tam + 14 * Math.sin(t * 5 + i); return <SetaPuxa key={i} x={CX + Math.cos(a) * d * 0.98} y={CY + Math.sin(a) * d} cx={CX} cy={CY} tam={tam * (1 + 0.06 * Math.sin(t * 9))} seed={`l${tipo}${i}`} op={op} />; })}</Svg>}>
      {(f) => <Corte raio={R / f.ppu} tipo={tipo} giro={giro} fora={fora} />}
    </Exterior>
  );
};
export const P16: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p16, PLANOS.p17, linear), pequenas = rampa(t, M.puxa16 - 0.05, M.puxa16 + 0.25, EASE_OUT_EXPO), e = punch(t, M.meia, 0.5);
  return (
    <AbsoluteFill style={{ background: BEGE, transformOrigin: `${CX}px ${CY}px`, transform: `scale(${1 + 0.03 * k + 0.03 * e})` }}>
      <Metade lado={0}><Lado t={t} tipo="rocha" tam={250} op={1} giro={-0.5 + 0.2 * k} /></Metade>
      <Metade lado={1}><Lado t={t} tipo="gas" tam={58} op={pequenas} giro={0.5 - 0.2 * k} /></Metade>
      <Svg><Traco pts={[[CX, -20], [CX + 3, 960], [CX, 1940]]} w={12} seed="divide16" /></Svg>
      <Numero txt="11×" x={270} y={1420} tam={120} esc={1 + 0.06 * pulso(t, M.verdade, 0.3)} />
      {t >= M.duas16 ? <Numero txt="2,5×" x={810} y={1420} tam={120} esc={1 + 0.1 * pulso(t, M.duas16, 0.3)} /> : null}
    </AbsoluteFill>
  );
};
/** texto de tela "70 kg → 770 kg" com a seta desenhada */
export const TextoPeso: React.FC = () => (
  <Svg><g>
    <rect x={118} y={265} width={764} height={164} rx={8} fill={N.tinta} />
    <text x={270} y={384} textAnchor="middle" fontFamily={FONTE_NANQUIM} fontWeight={700} fontSize={104} fill={N.papelL} style={{ letterSpacing: "-0.02em" }}>70 kg</text>
    <path d="M430 347 H520 M494 318 L524 347 L494 376" stroke={N.papelL} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <text x={706} y={384} textAnchor="middle" fontFamily={FONTE_NANQUIM} fontWeight={700} fontSize={104} fill={N.papelL} style={{ letterSpacing: "-0.02em" }}>770 kg</text>
  </g></Svg>
);
