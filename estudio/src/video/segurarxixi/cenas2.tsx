// Cenas S12–S21 do Short "segurar o xixi" (60 fps) e as cenas das capas 2 e 3.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, c01, hash, lente, m3, mix } from "../../kit/banho/base";
import { Microbios, type Micro } from "../../kit/unha/base";
import { Bexiga, CX, GotasAmbar, PER, Palco, onda, yNivel, type Gota } from "../../kit/xixi/base";
import { Ampulheta, Balanca, Cerebro, Chave, Escala, Fechadura, FioLuz, Martelo, Pedra, RelogioParede, Rim, Valvula, Vaso, matPorta } from "../../kit/xixi/props";
import { CAMINHO_CASA, CASA, Casa, CasaCorte, ESTRADA, Estrada } from "../../kit/xixi/mundo";
import { Halo, Rotulos, Svg, Visto, type Tom } from "./desenho";
import { APRESSADO, E1, PalMundo, lin, mixE, mixPoseB, mola, poseCruzado, posePasso, pulso, quique, sst, sua, tr, tremor, useP } from "./comum";
import { PE_A, RostoCena, camMM } from "./cenas";
import { B, FPS, deriva, kTrans } from "./tempo";

type L = [number, string, Tom, number][];
const PI = Math.PI;
const balanco = (t: number, a = 1, f = 0): [number, number] => [a * (0.035 * onda(t, PER.p96, f) + 0.012 * onda(t, PER.p48, f + 1)), a * 0.022 * onda(t, PER.p96, f + 2.1)];
/** ponto 3D → pixel */
const px = (cam: Cam, p: Vec3) => projetar(cam, p);

// =====================================================================================================================
// S12 — a rua e a CASA: o Palito (ANDANDO APRESSADO, pernas meio cruzadas) vem pela calçada até a porta.
// T4: guindaste 1,2 m + recuo 2 m (0,72 m de deriva lenta antes + o resto com a curva pedida)
// =====================================================================================================================
const P12A: Vec3 = [-2.0, 0, 0.4], P12B: Vec3 = [0.72, 0, -1.2];
const L12 = Math.hypot(P12B[0] - P12A[0], P12B[2] - P12A[2]);
/** distância andada: 1,15 m/s até 27,50; daí acelera (corre) e para na porta em 28,10 */
const anda12 = (t: number) => {
  const v = 1.15, t0 = 26.05, d1 = v * (27.5 - t0);
  if (t <= 27.5) return Math.max(0, v * (t - t0));
  const R = L12 - d1, x = c01((t - 27.5) / 0.6), m0 = (v * 0.6) / R;
  return d1 + R * ((x ** 3 - 2 * x ** 2 + x) * m0 + (-2 * x ** 3 + 3 * x ** 2));
};
const CAM12A: Vec3 = [0.6, 1.05, 1.7], CAM12B: Vec3 = [1.2, 2.25, 3.7];
const DIR12 = (() => { const d = CAM12B.map((v, i) => v - CAM12A[i]) as Vec3, l = Math.hypot(...d); return { d: d.map((v) => v / l) as Vec3, l }; })();
const DR12 = (t: number) => deriva(t, 26.2, 26.8, 27.2, 0.9);
const pe12 = (t: number): Vec3 => { const k = anda12(t) / L12; return [mix(P12A[0], P12B[0], k), 0, mix(P12A[2], P12B[2], k)]; };
export const cam12 = (f: number): Cam => {
  const t = f / FPS, dd = DR12(t) + (DIR12.l - DR12(60)) * kTrans("T4", f), p = pe12(Math.min(t, 27.3)), alvo = m3([p[0] + 0.3, 0.8, p[2]], [CASA.xPorta - 0.1, 0.95, CASA.zFrente], sua(t, 26.9, 28.5));
  return { pos: [CAM12A[0] + DIR12.d[0] * dd, CAM12A[1] + DIR12.d[1] * dd, CAM12A[2] + DIR12.d[2] * dd], alvo, fov: lente(33) };
};
export const S12: React.FC = () => {
  const { f, t } = useP(12), b = B.s12, cam = cam12(f);
  const pe = pe12(t);
  const andando = t < b.porta + 0.05, corre = sst(t, b.acelera - 0.05, b.acelera + 0.2);
  const passo = posePasso(t, (0.55 + 0.35 * corre) * (1 - sst(t, b.porta - 0.1, b.porta + 0.1)), mix(0.5, 0.3, corre));
  const pose = mixPoseB(passo, poseCruzado(0.3 * Math.sin((2 * PI * t) / 1.6)), andando ? 0.35 : 1);
  const expr = mixE(APRESSADO, E1, tr(t, b.porta, 14));
  const lista: L = [[b.texto, "TODO DIA", "claro", 330], [b.acelera, "CHEGA E CORRE", "coral", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0.4, 0.5, -0.8]} area={4} chave={0.85} amb={0.75} rim={0.8} near={0.05} far={120} nevoa={[8, 50]} fundo="#2A1A10">
      <Casa t={t} />
    </CenaB>
    <PalMundo cam={cam} pe={pe} expr={expr} pose={pose} t={t} semente={3} nome="S12" minAlt={420} inteiro={t >= 26.35} dy={andando ? quique(t, 0.6 + 0.4 * corre, mix(0.5, 0.3, corre)) : 0} tufoMolhado={1} />
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S13 — a casa em CORTE vista de cima: o FIO de luz percorre o caminho porta → vaso; o cérebro ganha riscos novos
// =====================================================================================================================
export const S13: React.FC = () => {
  const { t } = useP(13), b = B.s13;
  const entra = mola(t, b.entra - 0.25, 0.6), dz = -0.35 * (1 - entra);
  const ate1 = sua(t, b.fio, b.fio + 0.55), u2 = lin(t, b.fio2, b.fio2 + 0.5);
  const pulsos = [lin(t, b.fio, b.fio + 0.55), u2].filter((u) => u > 0 && u < 1);
  const riscos = [1, lin(t, b.risco, b.risco + 20 / 60), lin(t, b.fio2 + 0.1, b.fio2 + 0.1 + 20 / 60)];
  const pul = 0.15 + 0.85 * Math.max(pulso(t, b.risco, 0.45), pulso(t, b.fio2 + 0.1, 0.45)) + 0.1 * onda(t, PER.p96);
  const cam = camMM([0.1 - 0.08 * lin(t, 28.8, 30.7), 3.7, 2.75 - 0.14 * lin(t, 28.8, 30.7)], [0.0, 0.0, -0.15], 30);
  const lista: L = [[b.texto, "O CÉREBRO DECORA", "lilas", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0, 0]} area={2} chave={0.95} amb={0.75} nevoa={[5, 14]}>
      <Palco raio={4} />
      <group position={[0, 0, dz]}>
        <group rotation={[0, PI / 2, 0]}><CasaCorte />
        <FioLuz curva={CAMINHO_CASA} chave="s13" r={0.022} ate={ate1} forca={0.45 + 0.55 * Math.max(Math.sin(PI * u2), 0.3 * sst(t, b.fio + 0.5, b.fio + 0.7))} pulsos={pulsos} /></group>
        <Cerebro p={[-0.62, 0.95, -1.15]} s={0.3} rot={[0.4, 0.5, 0]} pulso={pul} riscos={riscos} />
      </group>
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S14 — a bexiga meio cheia com o SINO coral: treme 3 vezes e incha 4%; gotas saltam; o sino vibra forte
// =====================================================================================================================
export const S14: React.FC = () => {
  const { t } = useP(14), b = B.s14;
  const entra = mola(t, b.entra - 0.25, 0.6), dx = 0.18 * (1 - entra);
  const tm = 0.012 * (tremor(t, b.treme, 0.2, 2) + tremor(t, b.treme + 0.18, 0.2, 2) + tremor(t, b.treme + 0.36, 0.25, 2.5));
  const incha = 0.04 * sst(t, b.treme, b.treme + 0.5);
  const sino = 0.6 + 0.4 * Math.max(pulso(t, b.treme, 0.25), pulso(t, b.sino, 0.3)), vib = 0.12 * tremor(t, b.treme, 0.6, 5) + 0.3 * tremor(t, b.sino, 0.4, 5);
  const av = sua(t, b.sino, b.sino + 0.35);
  const cam = camMM([0.03, 0.38, 1.24 - 0.07 * av - 0.03 * lin(t, 30.7, 32.4)], [0.03, 0.31, 0], 50);
  const S = 1.15 * (1 + incha), C: Vec3 = [-0.06, 0.37, 0], nivel = 0.55, yL = yNivel(nivel);
  const g = (i: number): Gota | null => {
    const u = lin(t, b.gotas + i * 0.07, b.gotas + i * 0.07 + 0.45); if (u <= 0 || u >= 1) return null;
    const a = (i / 4) * 2 * PI + 0.5, r = 0.035 * u, h = 0.09 * 4 * u * (1 - u);
    return { p: [r * Math.cos(a), yL + 0.004 + h, r * Math.sin(a)], r: 0.008, alonga: 1.3, s: Math.min(1, u * 8) * Math.min(1, (1 - u) * 8) };
  };
  const lista: L = [[b.texto, "A VONTADE EXPLODE", "coral", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.3, 0]} area={0.8} chave={1.05} amb={0.75} nevoa={[2, 8]}>
      <Palco raio={2.4} />
      <group position={[-dx, 0, 0]}>
        <Bexiga p={C} s={S} nivel={nivel} t={t} incl={balanco(t, 1 + 2.5 * pulso(t, b.treme, 0.6))} treme={tm} chave="s14"><GotasAmbar n={4} g={g} chave="s14" /></Bexiga>
      </group>
      <Escala p={[0.24 + dx * 1.3, 0.0, 0.02]} nivel={0.62} sino={sino} vib={vib} />
      <pointLight position={[0.24, 0.5, 0.1]} color={CX.coral} intensity={0.35 * sino} distance={0.6} decay={2} />
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S15 — macro da FECHADURA na porta marrom: a chave de latão entra da direita, encaixa e gira 20°; halo coral no canto
// =====================================================================================================================
const chaveEm = (t: number) => {
  const b = B.s15, entra = sua(t, b.chave - 0.35, b.chave + 0.5), enfia = sua(t, b.encaixa - 0.25, b.encaixa), giro = ((20 * PI) / 180) * sua(t, b.encaixa, b.encaixa + 0.25);
  // a chave chega da direita (rotacionada para apontar para −z) e depois entra no buraco
  const p: Vec3 = [mix(0.09, 0, entra), 0.012, mix(0.06, 0.042, entra) - 0.034 * enfia];
  return { p, giro, ang: mix(0.45, 0, entra) };
};
export const Cena15: React.FC<{ t: number; cam: Cam; luz?: number }> = ({ t, cam, luz }) => {
  const b = B.s15, c = chaveEm(t), varre = mix(0.25, -0.2, lin(t, b.chave - 0.1, b.chave + 0.7));
  return (<CenaB cam={cam} alvo={[0, 0, 0]} area={0.2} chave={1.0} amb={0.75} near={0.005} far={8} nevoa={[0.6, 3]}>
    <mesh position={[0, 0, -0.0251]} receiveShadow><boxGeometry args={[1.6, 2.2, 0.05]} /><primitive object={matPorta()} attach="material" /></mesh>
    <Fechadura p={[0, 0, 0.004]} />
    <Chave p={c.p} rot={[0, PI / 2 + c.ang, 0]} giro={c.giro} s={0.8} />
    <pointLight position={[varre, 0.08, 0.15]} color="#FFE7A8" intensity={luz ?? 0.18 + 0.5 * Math.sin(PI * lin(t, b.chave - 0.1, b.chave + 0.7))} distance={0.6} decay={2} />
  </CenaB>);
};
export const S15: React.FC = () => {
  const { t } = useP(15), b = B.s15;
  const cam = camMM([0.22 - 0.025 * lin(t, 32.4, 34), 0.07, 0.24 - 0.02 * lin(t, 32.4, 34)], [0.0, 0.004, 0.03], 50);
  const h = c01((t - b.halo) * 60 / 10) * (0.55 + 0.45 * Math.max(pulso(t, b.halo + 0.05, 0.35), pulso(t, b.halo + 0.4, 0.35)));
  const lista: L = [[b.texto, "CHAVE NA PORTA", "claro", 330]];
  return (<AbsoluteFill>
    <Cena15 t={t} cam={cam} />
    <Svg>{h > 0.01 ? <Halo x={880} y={560} r={190} cor={CX.coral} a={0.55 * h} /> : null}</Svg>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S16 — o RIM em corte: os micróbios se espalham por dentro, o rim pisca em coral; a pedra pérola cresce em 30 quadros
// =====================================================================================================================
const RIM16: Vec3 = [0, 0.32, 0];
export const S16: React.FC = () => {
  const { t } = useP(16), b = B.s16;
  const entra = mola(t, b.entra - 0.25, 0.6), dy = -0.1 * (1 - entra);
  const espalha = sua(t, b.espalha, b.espalha + 0.6);
  const coral = 0.15 + 0.85 * Math.max(pulso(t, b.espalha, 0.3), pulso(t, b.espalha + 0.33, 0.3), 0.6 * sst(t, b.texto2, b.texto2 + 0.3));
  const pedra = c01((t - b.pedra) * 60 / 30);
  const m = (i: number): Micro | null => {
    const a = hash(i, 3) * 2 * PI, r0 = 0.03 + 0.03 * hash(i, 4), r1 = 0.08 + 0.12 * hash(i, 5), r = mix(r0, r1, espalha);
    const nasce = c01((t - (b.texto - 0.15) - i * 0.03) * 6); if (nasce <= 0) return null;
    return { p: [r * Math.cos(a) * 1.1 - 0.02, r * Math.sin(a) * 0.8, 0.025 + 0.025 * hash(i, 6)], r: 0.022, tipo: i % 3 === 1 ? 1 : 0, dir: [Math.cos(a), Math.sin(a), 0], s: nasce, fase: i };
  };
  const cam = camMM([0.05 + 0.05 * lin(t, 34, 36.2), 0.4, 1.15 - 0.07 * lin(t, 34, 36.2)], [0.0, 0.32, 0], 50);
  const lista: L = [[b.texto, "INFECÇÃO", "coral", 330], [b.texto2, "PEDRA NO RIM", "claro", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={RIM16} area={0.6} chave={1.05} amb={0.8} nevoa={[1.5, 7]}>
      <Palco raio={2.4} />
      <group position={[0, dy, 0]}>
        <Rim p={RIM16} s={0.42} corte coral={coral}>
          <Microbios n={14} m={m} t={t} cilios={10} brilho={0.38} perPulso={PER.p96} perCilio={PER.p30} />
          <Pedra p={[0.1, -0.08, 0.04]} s={0.045 * (pedra > 0 ? 0.2 + 0.8 * mola(t, b.pedra, 0.5, 0.9) : 0)} />
        </Rim>
      </group>
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S17 — MOMENTO-CHAVE: a VÁLVULA (anel de músculo) sobre o chão escuro e brilhante: treme, abre uma fresta, as gotas
// escapam em câmera lenta (0,5×) e abrem uma poça
// =====================================================================================================================
const V17: Vec3 = [0, 0.35, 0];
/** queda de uma gota em câmera lenta (0,5×): y(t) */
const cai = (t: number, t0: number) => { const x = Math.max(0, t - t0) * 0.5; return V17[1] - 0.05 - 0.5 * 9.8 * x * x; };
export const S17: React.FC = () => {
  const { t } = useP(17), b = B.s17;
  const entra = mola(t, b.entra - 0.25, 0.6), dy = -0.1 * (1 - entra);
  const abre = 0.25 * sst(t, b.abre, b.abre + 0.35) + 0.1 * Math.max(pulso(t, b.gota1 - 0.05, 0.3), pulso(t, b.gotas - 0.05, 0.3), pulso(t, b.gotas + 0.2, 0.3));
  const treme = 0.0025 * tremor(t, b.abre - 0.05, 0.45, 3);
  const T = [b.gota1, b.gotas, b.gotas + 0.25];
  const chao = (i: number) => { const t0 = T[i]; return t0 + Math.sqrt((2 * (V17[1] - 0.05)) / 9.8) / 0.5; };
  const g = (i: number): Gota | null => {
    if (i >= 3) return null; const t0 = T[i]; if (t < t0 - 0.12) return null;
    const nasce = sst(t, t0 - 0.12, t0); if (t >= chao(i)) return null;
    return { p: [0.004 * (i - 1), t < t0 ? V17[1] - 0.045 : cai(t, t0), 0.0], r: 0.016 * (0.4 + 0.6 * nasce), alonga: 1.0 + 0.4 * c01((t - t0) * 2), s: 1 };
  };
  const poca = [0, 1, 2].reduce((a, i) => a + (t > chao(i) ? 0.33 * mola(t, chao(i), 0.6, 0.9) : 0), 0);
  const anel = (i: number) => (t > chao(i) ? lin(t, chao(i), chao(i) + 0.6) : 0);
  const cam = camMM([0.08 + 0.05 * lin(t, 36.2, 38.7), 0.31, 0.66 - 0.05 * lin(t, 36.2, 38.7)], [0, 0.23, 0], 50);
  const lista: L = [[b.texto, "ESCAPA SEM QUERER", "coral", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.2, 0]} area={0.7} chave={1.05} amb={0.7} rim={1.1} nevoa={[1.5, 7]} fundo="#160E09">
      <Palco raio={2.2} />
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow><circleGeometry args={[0.9, 64]} /><meshPhysicalMaterial color="#1E130C" roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} /></mesh>
      <group position={[0, dy, 0]}>
        <Valvula p={V17} s={1} abre={abre} treme={treme} brilho={0.5 * Math.sin(PI * lin(t, b.entra - 0.1, b.entra + 0.6))} />
        <GotasAmbar n={3} g={g} chave="s17" />
      </group>
      {poca > 0.001 ? <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 0]} scale={[poca, poca, 1]}><circleGeometry args={[0.07, 48]} /><meshPhysicalMaterial color={CX.ambar} roughness={0.08} clearcoat={1} emissive={CX.ambarF} emissiveIntensity={0.2} /></mesh> : null}
      {[0, 1, 2].map((i) => anel(i) > 0 && anel(i) < 1 ? <mesh key={i} rotation={[-PI / 2, 0, 0]} position={[0, 0.006, 0]} scale={0.03 + 0.12 * anel(i)}><ringGeometry args={[0.92, 1, 48]} /><meshBasicMaterial color={CX.ambarL ?? CX.ambar} transparent opacity={0.5 * (1 - anel(i))} depthWrite={false} /></mesh> : null)}
    </CenaB>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S18 — luz menta: a bexiga calma e o RELÓGIO na parede; T5: dolly lateral 1,6 m da bexiga até o VASO; visto menta
// =====================================================================================================================
export const cam18 = (f: number): Cam => { const t = f / FPS, x = 0.04 * lin(t, 38.7, 39.3) + 1.56 * kTrans("T5", f); return camMM([0.05 + x, 0.48, 1.25], [0.05 + x, 0.38, 0], 40); };
const VASO18: Vec3 = [1.66, 0, 0.0];
export const S18: React.FC = () => {
  const { f, t } = useP(18), b = B.s18, cam = cam18(f);
  const entra = mola(t, b.entra - 0.25, 0.6), dy = -0.1 * (1 - entra);
  const min = 0.1 + 0.9 * sua(t, b.relogio, b.relogio + 0.6) + 0.02 * lin(t, 38.7, 41.3), hora = 0.32 + 0.08 * sua(t, b.relogio, b.relogio + 0.6);
  const nivel = 0.35 + 0.12 * sst(t, b.relogio, b.relogio + 0.6);
  const q = px(cam, [VASO18[0], 0.75, VASO18[2]]);
  const lista: L = [[b.texto, "VONTADE APERTOU, VAI", "menta", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0.8, 0.4, 0]} area={2} chave={0.9} amb={0.8} corChave="#D9FBE9" nevoa={[3, 10]}>
      <Palco raio={3.2} corLuz="#DDFBEA" alvo={[0.8, 0, 0]} />
      <mesh position={[0.8, 1.2, -0.6]} receiveShadow><planeGeometry args={[4.5, 2.4]} /><meshStandardMaterial color="#3B4A40" roughness={0.9} /></mesh>
      <group position={[0, dy, 0]}>
        <Bexiga p={[0.05, 0.38, 0]} s={1.15} nivel={nivel} t={t} incl={balanco(t, 0.6)} chave="s18" brilho={0.35 * Math.sin(PI * lin(t, b.entra - 0.1, b.entra + 0.6))} faixa={mix(-0.16, 0.16, lin(t, b.entra - 0.1, b.entra + 0.6))} corBrilho={CX.menta} />
        <RelogioParede p={[0.86, 0.62, -0.58]} s={0.85} min={min} hora={hora} />
      </group>
      <Vaso p={VASO18} s={0.85} rot={[0, -0.35, 0]} />
    </CenaB>
    <Svg>{t >= b.visto ? <Visto x={q.x} y={q.y - 40} s={1.2} k={tr(t, b.visto, 12)} /> : null}</Svg>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S19 — a BALANÇA: ampulheta (aguentar demais) à esquerda × relógio cheio de bilhetes (ir por garantia) à direita;
// volta ao meio, o ponteiro menta acende; visto menta
// =====================================================================================================================
export const Cena19: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const b = B.s19, A = 0.22;
  const ang = A * sua(t, b.texto, b.texto + 0.35) - 2 * A * sua(t, b.texto2, b.texto2 + 0.4) + A * sua(t, b.meio, b.meio + 0.4);
  const menta = sst(t, b.meio + 0.2, b.meio + 0.45);
  const entra = mola(t, b.entra - 0.25, 0.6), dy = -0.1 * (1 - entra);
  return (<CenaB cam={cam} alvo={[0, 0.4, 0]} area={1} chave={1.0} amb={0.8} nevoa={[2, 9]}>
    <Palco raio={2.6} />
    <Balanca p={[0, dy, 0]} s={1} ang={ang} menta={menta} esq={<Ampulheta s={0.85} t={t} />} dir={<group position={[0, 0.115, 0]} rotation={[-0.25, 0, 0]}><RelogioParede p={[0, 0, 0]} s={0.42} min={0.55 + 0.4 * lin(t, 41.3, 43.9)} hora={0.3} notas={sst(t, b.texto2 - 0.1, b.texto2 + 0.4)} rot={[0, 0, 0]} /></group>} />
  </CenaB>);
};
export const cam19 = (t: number) => camMM([0.03 + 0.06 * lin(t, 41.3, 43.9), 0.6, 1.85 - 0.1 * lin(t, 41.3, 43.9)], [0.01, 0.38, 0], 45);
export const S19: React.FC = () => {
  const { t } = useP(19), b = B.s19, cam = cam19(t);
  const lista: L = [[b.texto, "SEM AGUENTAR DEMAIS", "claro", 330], [b.texto2, "SEM IR SÓ POR GARANTIA", "claro", 330]];
  const q = px(cam, [0, 0.66, 0]);
  return (<AbsoluteFill>
    <Cena19 t={t} cam={cam} />
    <Svg>{t >= b.visto ? <Visto x={q.x} y={q.y - 30} s={1.1} k={tr(t, b.visto, 12)} /> : null}</Svg>
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S20 — a ESTRADA ao pôr do sol: a placa BANHEIRO 20 KM entra; o Palito chega andando pela direita e para no
// acostamento de pernas cruzadas (E1 de longe); a placa balança; ele olha para a câmera
// =====================================================================================================================
const P20I: Vec3 = [2.55, 0, -1.0];
export const cam20 = (t: number): Cam => camMM([2.55 - 0.15 * lin(t, 43.9, 46.0), 2.2, 3.05 - 0.1 * lin(t, 43.9, 46.0)], [-0.05, 0.6, -1.3], 35);
export const S20: React.FC = () => {
  const { t } = useP(20), b = B.s20, cam = cam20(t);
  const placaS = mola(t, b.entra - 0.2, 0.6), bal = 0.12 * tremor(t, b.placa, 1.2, 2.5) + 0.02 * onda(t, PER.p160);
  const k = sua(t, b.palito - 0.75, b.palito), pe = m3(P20I, PE_A, k), andando = t < b.palito;
  const pose = andando ? mixPoseB(posePasso(t, 0.7, 0.4), poseCruzado(0), 0.25) : poseCruzado(0.3 * Math.sin((2 * PI * t) / 1.6));
  const olha = tr(t, b.olha, 14);
  const expr = mixE(mixE(APRESSADO, { ...E1, oxE: -0.45, oxD: -0.45 }, tr(t, b.palito, 14)), E1, olha);
  const lista: L = [[b.texto, "NO MEIO DO CAMINHO", "claro", 330]];
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0.2, 0.6, -1.2]} area={3} chave={0.75} amb={0.7} rim={0.8} near={0.05} far={120} nevoa={[6, 60]} fundo="#2A1A10">
      <Estrada t={t} placaBal={bal} placaS={placaS} />
    </CenaB>
    {t >= b.palito - 0.8 ? <PalMundo cam={cam} pe={pe} expr={expr} pose={pose} t={t} semente={2} nome="S20" minAlt={420} inteiro={t >= b.palito - 0.3} dy={andando ? quique(t, 0.7, 0.4) : 0} tufoMolhado={1} /> : null}
    <Rotulos t={t} lista={lista} />
  </AbsoluteFill>);
};
export const S21: React.FC = () => { const { f } = useP(21); return <RostoCena f={f} />; };

// =====================================================================================================================
// CAPAS 2 e 3
// =====================================================================================================================
/** capa 2: a bexiga cheia, o martelo batendo e o NÃO menta grande */
export const Capa2Cena: React.FC = () => {
  const cam = camMM([-0.12, 0.4, 1.3], [-0.12, 0.36, 0], 35);
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.35, 0]} area={0.8} chave={1.05} amb={0.75} nevoa={[2, 8]}>
      <Palco raio={2.4} />
      <Bexiga p={[0.05, 0.34, 0]} s={1.3} nivel={0.97} estica={0.85} t={0.4} incl={[0.03, 0.01]} amassa={{ d: [-1, 0.05, 0.1], k: 0.02 }} brilho={0.5} faixa={0.05} chave="capa2" />
      <Martelo p={[-0.222, 0.37, 0.02]} rot={[0, 0, -0.15]} />
    </CenaB>
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300 }}>
      <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 260, color: CX.menta, WebkitTextStroke: "10px #2A1C12", paintOrder: "stroke fill", letterSpacing: 4 }}>NÃO</div>
    </AbsoluteFill>
  </AbsoluteFill>);
};
/** capa 3: macro da chave de latão na fechadura com o halo coral */
export const Capa3Cena: React.FC = () => {
  const cam = camMM([0.17, 0.06, 0.17], [0.0, 0.004, 0.03], 50);
  return (<AbsoluteFill>
    <Cena15 t={B.s15.encaixa + 0.3} cam={cam} luz={0.55} />
    <Svg><Halo x={900} y={640} r={260} cor={CX.coral} a={0.8} /></Svg>
  </AbsoluteFill>);
};
export { ESTRADA, Microbios };
