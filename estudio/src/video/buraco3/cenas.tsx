// Cenas do Short "buraco v3": a queda de 38 minutos atravessando as camadas da Terra. Fundo 3D de verdade
// (@remotion/three) com material toon + contorno sépia e o material de FLUXO do kit (piche do manto, ferro líquido,
// núcleo, Sol); câmera em movimento em todo plano. O astronauta (Astronauta.tsx) só aparece onde a cena precisa de
// uma pessoa e, na queda, fica travado no centro do quadro: quem se move é o túnel. Todas leem o quadro ABSOLUTO.
import React from "react";
import * as THREE from "three";
import { Easing, interpolate, random, spring, useCurrentFrame } from "remotion";
import {
  BocaNoMar, CenaEspaco, EASE_IN_OUT, EASE_OUT_EXPO, Fluxo, IlhaNanquim, MarNanquim, NANQUIM as N, SPRING_CURTO, SetaTinta, TerraCorteNanquim, Traco, TunelNanquim,
  calcularCamera, camOrbita, projetar, type Cam, type CamadaTunel, type FluxoCfg, type Pt, type Vec3,
} from "../../kit";
import { ASTRO, Astronauta, CapaceteSolto, type AstronautaProps, type ExprAstro } from "./Astronauta";
import { DURACAO, FPS, FRONTEIRA, M, PERIODO_PENDULO, PLANOS, avancoEm, sDaQueda, sDoPendulo } from "./tempo";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useT = () => useCurrentFrame() / FPS;
const mola = (t: number, t0: number, q = 10, cfg: { damping: number; stiffness?: number; mass?: number } = SPRING_CURTO) => (t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: cfg, durationInFrames: q }));
const rampa = (t: number, a: number, b: number, e: (x: number) => number = EASE_IN_OUT) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const pulso = (t: number, t0: number, d = 0.3) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
const punch = (t: number, t0: number, d = 0.45) => calcularCamera(Math.round(t * FPS), FPS, { movimento: "zoom-punch", inicio: t0, duracao: d }).escala;
const fovPunch = (fov: number, esc: number) => (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / esc) * 180) / Math.PI;
const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
const lerp2 = (a: [number, number], b: [number, number], f: number): [number, number] => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
const lerp3 = (a: Vec3, b: Vec3, f: number): Vec3 => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];

const Cena: React.FC<{ cam: Cam; fundo?: string; alvoLuz?: Vec3; sobre?: React.ReactNode; fundo2D?: React.ReactNode; children?: React.ReactNode }> = ({ cam, fundo = N.papelL, alvoLuz, sobre, fundo2D, children }) => (
  <CenaEspaco nanquim estrelas={0} fundo={fundo} cam={cam} alvoLuz={alvoLuz} camada2D={sobre} fundo2D={fundo2D}>
    {children}
  </CenaEspaco>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    {children}
  </svg>
);
const Respingo: React.FC<{ x: number; y: number; t: number; t0: number; seed: string; raio?: number; cor?: string }> = ({ x, y, t, t0, seed, raio = 150, cor = N.papelL }) => {
  const u = (t - t0) / 0.55;
  if (u < 0 || u > 1) return null;
  const e = EASE_OUT_EXPO(u);
  return (
    <g opacity={1 - u * u}>
      {Array.from({ length: 9 }, (_, k) => {
        const a = -Math.PI * (0.08 + (0.84 * k) / 8), l = raio * (0.6 + 0.6 * random(`${seed}l${k}`));
        return <Traco key={k} pts={[[x + Math.cos(a) * l * 0.35 * e, y + Math.sin(a) * l * 0.35 * e], [x + Math.cos(a) * l * e, y + Math.sin(a) * l * e + 60 * u * u]]} w={9} seed={`${seed}${k}`} cor={cor} ponta={[0.1, 0.6]} />;
      })}
    </g>
  );
};
const Riscos: React.FC<{ t: number; forca?: number; n?: number }> = ({ t, forca = 1, n = 16 }) => (
  <Svg>
    {Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2 + 0.2, u = ((t * 2.6 + random(`rv${k}`)) % 1 + 1) % 1;
      const r0 = 420 + 520 * u, r1 = r0 + (140 + 160 * random(`rl${k}`)) * forca;
      return <Traco key={k} pts={[[540 + Math.cos(a) * r0, 960 + Math.sin(a) * r0 * 1.5], [540 + Math.cos(a) * r1, 960 + Math.sin(a) * r1 * 1.5]]} w={10} seed={`rv${k}`} cor={k % 3 ? N.papelL : N.tinta} ponta={[0.5, 0.1]} opacidade={0.85} />;
    })}
  </Svg>
);

// ---------------- o astronauta: poses ----------------
type Pose = Partial<AstronautaProps>;
const SENTADO: Pose = { vista: "F", bE: [14, 10], bD: [-28, -36], pE: [8, 0], pD: [-8, 0], corpo: 0 };
const CAINDO: Pose = { vista: "F", bE: [128, 22], bD: [-124, -28], pE: [14, 24], pD: [-18, -30], corpo: 172 };
const FLUTUANDO: Pose = { vista: "F", bE: [72, 34], bD: [-118, -40], pE: [30, 42], pD: [-36, -30], corpo: -18 };
const FREANDO: Pose = { vista: "Q", bE: [38, -46], bD: [-44, -40], pE: [-58, 84], pD: [-34, 66], corpo: -12 };
const entre = (a: Pose, b: Pose, f: number): Pose => ({ vista: b.vista, bE: lerp2(a.bE!, b.bE!, f), bD: lerp2(a.bD!, b.bD!, f), pE: lerp2(a.pE!, b.pE!, f), pD: lerp2(a.pD!, b.pD!, f), corpo: lerp(a.corpo!, b.corpo!, f) });
/** membros soltos balançando (a pose não fica dura) */
const solto = (t: number, p: Pose, amp = 5): Pose => ({ ...p, bE: [p.bE![0] + Math.sin(t * 7) * amp, p.bE![1] + Math.sin(t * 5 + 1) * amp], bD: [p.bD![0] - Math.sin(t * 7 + 2) * amp, p.bD![1] - Math.sin(t * 5) * amp], pE: [p.pE![0] + Math.sin(t * 6) * amp * 0.7, p.pE![1]], pD: [p.pD![0] - Math.sin(t * 6 + 1) * amp * 0.7, p.pD![1]], corpo: p.corpo! + Math.sin(t * 3) * amp * 0.6 });
/** travado no centro do quadro (a constante da queda). De cabeça: meio do tronco em y=830; em pé: y=1058 */
const NoCentro: React.FC<{ expr: ExprAstro; pose: Pose; y?: number; escala?: number }> = ({ expr, pose, y = 830, escala = 1 }) => <Astronauta x={540} y={y} escala={escala} expr={expr} {...pose} />;

// ---------------- o planeta em corte (p01, p02, p04, p16, p17) ----------------
const RT = 5, U = 0.0042; // raio do planeta; unidades do mundo por unidade do astronauta nos planos do planeta
const ASSENTO: Vec3 = [0, RT + (246 - ASTRO.tronco) * U + 0.02, 0.25]; // meio do tronco dele sentado na borda de cima
const DESLOC: [number, number] = [0, 115];
const camAberta = (dist = 54, giro = 0): Cam => camOrbita({ dist, giro, elev: 0.08, deslocPx: DESLOC });
const Planeta: React.FC<React.ComponentProps<typeof TerraCorteNanquim>> = (p) => <TerraCorteNanquim raio={RT} tema="quente" corTunel={N.papelL} {...p} />;
export const P01: React.FC = () => {
  const t = useT();
  const k = rampa(t, M.solta, M.solta + 0.6, EASE_OUT_EXPO);
  const cair = 0.37 * Math.pow(Math.max(0, t - M.solta), 2);
  const A: Vec3 = [ASSENTO[0], ASSENTO[1] - cair, ASSENTO[2]];
  const e = punch(t, M.terra);
  const aberta = camOrbita({ dist: 54 - 2 * rampa(t, 0, M.solta, Easing.out(Easing.quad)), giro: 0.06 * Math.min(t, M.solta), elev: 0.08, deslocPx: DESLOC });
  const fechada = camOrbita({ centro: A, dist: 15, giro: 0.12, elev: 0.06, deslocPx: [0, -130], fov: fovPunch(30, e) });
  const cam: Cam = { pos: lerp3(aberta.pos, fechada.pos, k), alvo: lerp3(aberta.alvo, fechada.alvo, k), fov: fechada.fov };
  const p = projetar(cam, A), g = mola(t, M.solta, 13, { damping: 13, stiffness: 120 });
  const pose: Pose = t < M.pula ? { ...SENTADO, capacete: false, capaceteNaMao: "D" } : t < M.solta ? { ...SENTADO, bD: lerp2([-28, -36], [-9, -8], mola(t, M.pula, 8)) } : solto(t, entre(SENTADO, CAINDO, g), 5 * g);
  return (
    <Cena cam={cam} sobre={<Astronauta x={p.x} y={p.y} escala={p.ppu * U} expr={t < M.pula ? "neutro" : t < M.solta ? "determinacao" : "medo"} {...pose} />}>
      <Planeta />
    </Cena>
  );
};
export const P02: React.FC = () => {
  const t = useT(), r = rampa(t, PLANOS.p02, PLANOS.p03, (x) => x);
  const cam = camOrbita({ dist: 44 - 4 * r, giro: -0.22 + 0.4 * r, elev: 0.1, deslocPx: [130, 210] });
  return (
    <Cena cam={cam}>
      <Planeta ponto={sDaQueda(t)} />
    </Cena>
  );
};
export const P04: React.FC = () => {
  const t = useT(), s = sDaQueda(t), P: Vec3 = [0, -s * RT, 0];
  const k = rampa(t, M.recua, M.recua + 0.9, EASE_OUT_EXPO), r = rampa(t, PLANOS.p04, PLANOS.p05, (x) => x); // pull-out
  const perto = camOrbita({ centro: P, dist: 9, giro: 0.1, elev: 0.05 }), longe = camOrbita({ dist: 54, giro: 0.1 + 0.3 * r, elev: 0.1, deslocPx: DESLOC });
  const cam: Cam = { pos: lerp3(perto.pos, longe.pos, k), alvo: lerp3(perto.alvo, longe.alvo, k) };
  // chave ocre ao longo da faixa do manto (0,94 R → 0,55 R), desenhada à direita do túnel
  const topo = projetar(cam, [0.5, 0.94 * RT, 0]), base = projetar(cam, [0.5, 0.55 * RT, 0]);
  const chave = rampa(t, M.quase, M.quase + 0.35, (x) => x), pulsa = 1 + 0.1 * pulso(t, M.caminho, 0.4);
  return (
    <Cena
      cam={cam}
      sobre={
        t >= M.manto ? (
          <Svg>
            {[18, 9].map((w, i) => (
              <React.Fragment key={i}>
                <Traco pts={[[topo.x + 34, topo.y], [topo.x + 60 * pulsa, topo.y + 6], [base.x + 60 * pulsa, base.y - 6], [base.x + 34, base.y]]} w={w} seed="chave" cor={i ? N.ocre : N.tinta} progresso={chave} ponta={[0.05, 0.05]} suave={false} />
              </React.Fragment>
            ))}
          </Svg>
        ) : null
      }
    >
      <Planeta ponto={s} />
    </Cena>
  );
};
export const P16: React.FC = () => {
  const t = useT();
  if (t < M.planeta) return <MarEcu t={t} />;
  const s = sDoPendulo(t), u = (t - M.planeta) / PERIODO_PENDULO, r = rampa(t, M.planeta, PLANOS.p17, (x) => x);
  const cam = camOrbita({ dist: 56 - 2 * r, giro: -0.25 + 0.25 * r, elev: 0.08, deslocPx: DESLOC });
  const trilhas = u < 0.5 ? [{ de: 1, ate: s, lado: -1 }] : [{ de: 1, ate: -1, lado: -1 }, { de: -1, ate: u < 1 ? s : 1, lado: 1 }];
  return (
    <Cena cam={cam}>
      <Planeta ponto={s} trilhas={trilhas} />
    </Cena>
  );
};
export const P17: React.FC = () => {
  const t = useT(), fim = (DURACAO - 1) / FPS;
  const q = rampa(t, PLANOS.p17, fim, Easing.out(Easing.quad));
  const cam = t >= fim - 0.02 ? camAberta(54, 0) : camOrbita({ dist: 54 + 2.5 * (1 - q), giro: -0.07 * (1 - q), elev: 0.08, deslocPx: DESLOC }); // termina no estado do frame 0
  const borda = projetar(cam, [ASSENTO[0], RT + 0.02, ASSENTO[2]]);
  const balanca = t >= fim - 0.02 ? 0 : 16 * Math.sin((t - M.ia) * 9) * Math.max(0, 1 - (t - M.ia) / (M.segurar17 - M.ia)) * (t >= M.ia ? 1 : 0);
  return (
    <Cena cam={cam} sobre={<CapaceteSolto x={borda.x} y={borda.y} escala={borda.ppu * U} rot={balanca} />}>
      <Planeta ponto={sDoPendulo(t)} />
    </Cena>
  );
};

// ---------------- o túnel por dentro (p03, p05–p09, p12–p14) ----------------
const PICHE: FluxoCfg = { cores: [N.tintaL, N.ferrugemS, N.ferrugem], esc: [0.55, 0.55, 0.16], dobra: 1.3, relevo: 0.14, limiar: [0.42, 0.64], linha: 0.014, sombra: 0.72, relevoTom: 0.035, grao: 9 };
const PICHE_MACRO: FluxoCfg = { ...PICHE, esc: [0.5, 0.5, 0.2], relevo: 0.55, linha: 0.012, relevoTom: 0.028, grao: 16 };
const FERRO: FluxoCfg = { cores: [N.ocre, N.ocreL, N.papelL], esc: [1.3, 1.3, 0.07], dobra: 0.5, limiar: [0.36, 0.58], linha: 0.0035, sombra: 0.88 };
const CROSTA = { parede: N.papelS, anel: N.tintaL, pedra: N.papel };
const MANTO = { parede: N.ferrugemS, anel: N.tintaL, pedra: N.ferrugemS, fluxo: PICHE };
const METAL = { parede: N.ocreL, anel: N.ocre, pedra: N.papelL, fluxo: FERRO, semPedra: true };
const NUCLEO = { parede: N.tinta, anel: N.tintaL, pedra: N.tintaL, semPedra: true };
/** distância (ao longo do túnel) de uma fronteira que cruza a câmera quando a viagem chega em `x` */
const ate = (x: number, t: number) => x - avancoEm(t) + 9;
const camTunel = (t: number, fov = 34, rolagem = 0): Cam => ({ pos: [Math.sin(t * 1.1) * 0.32, Math.cos(t * 0.8) * 0.24, 10], alvo: [Math.sin(t * 0.6) * 0.5, Math.cos(t * 0.5) * 0.4, -30], fov, rolagem: rolagem + Math.sin(t * 0.7) * 0.06 });
const Tunel: React.FC<{ t: number; camadas: CamadaTunel[]; corFundo: string; fov?: number; rolagem?: number; sobre?: React.ReactNode; boca?: number; riscos?: number; pedras?: boolean; escorre?: Vec3 }> = ({ t, camadas, corFundo, fov, rolagem, sobre, boca, riscos = 0, pedras = true, escorre = [0, -0.06, 0] }) => (
  <Cena cam={camTunel(t, fov, rolagem)} fundo={corFundo} sobre={sobre}>
    <TunelNanquim avanco={avancoEm(t)} camadas={camadas} corFundo={corFundo} boca={boca} riscos={riscos} pedras={pedras} tempo={t} escorre={escorre} />
  </Cena>
);
export const P03: React.FC = () => {
  const t = useT();
  return <Tunel t={t} camadas={[{ ...CROSTA, ate: 999 }]} corFundo={N.tintaL} sobre={<NoCentro expr="medo" pose={solto(t, CAINDO)} />} />;
};
export const P05: React.FC = () => {
  const t = useT();
  // a rocha cinza acaba numa linha nítida e começa o manto laranja-escuro (em "começo"); em "esquenta" a câmera fecha
  return <Tunel t={t} camadas={[{ ...CROSTA, ate: ate(FRONTEIRA.manto, t) }, { ...MANTO, ate: 999 }]} corFundo={t >= M.comeco ? N.tintaS : N.tintaL} fov={34 - 5 * mola(t, M.esquenta, 9)} />;
};
export const P06: React.FC = () => {
  const t = useT(), r = rampa(t, PLANOS.p06, PLANOS.p07, (x) => x), e = punch(t, M.piche);
  // close macro na parede do manto: a rocha cede e escorre devagar, grossa, feito piche (relevo real, sem lava)
  const cam: Cam = { pos: [0.7 + 0.5 * r, 0.35 - 0.2 * r, 9.2 - 1.4 * r], alvo: [2.6, -0.5 - 0.3 * r, 3.2 - 1.2 * r], fov: fovPunch(30 - 4 * rampa(t, PLANOS.p06, PLANOS.p06 + 0.5, EASE_OUT_EXPO), e) };
  const cede = 0.5 + 0.5 * mola(t, M.rocha, 20, { damping: 200 }) + 0.5 * mola(t, M.escorre, 24, { damping: 200 });
  return (
    <Cena cam={cam} fundo={N.tintaS}>
      <TunelNanquim avanco={avancoEm(PLANOS.p06) + (t - PLANOS.p06) * 0.5} fluxo={{ ...PICHE_MACRO, relevo: 0.4 * cede }} corFundo={N.tintaS} aneis={false} pedras={false} fino neblina={false} tempo={t} escorre={[0, -0.22, 0.03]} />
    </Cena>
  );
};
export const P07: React.FC = () => {
  const t = useT();
  return (
    <Tunel
      t={t}
      camadas={[{ ...MANTO, ate: ate(FRONTEIRA.ferro, t) }, { ...METAL, ate: 999 }]}
      corFundo={t >= M.liquido ? N.papelL : N.ocreL}
      fov={34 + 4 * pulso(t, M.embaixo, 0.5)}
      sobre={<NoCentro expr={t >= M.liquido ? "espanto" : "medo"} pose={solto(t, CAINDO)} />}
      escorre={[0, -0.06, -6]}
    />
  );
};
export const P08: React.FC = () => {
  const t = useT();
  return <Tunel t={t} camadas={[{ ...METAL, ate: 999 }]} corFundo={N.papelL} riscos={mola(t, M.quinhentos, 6) > 0.5 ? 26 : 8} fov={34 + 6 * mola(t, M.quinhentos, 9)} escorre={[0, 0, -8]} />;
};
export const P09: React.FC = () => {
  const t = useT(), a = mola(t, M.atravessa, 14, { damping: 200 });
  const pose = solto(t, { ...entre(CAINDO, FLUTUANDO, a), corpo: lerp(172, -18, a) + (t - M.atravessa) * 14 * (t >= M.nenhum ? 1 : 0.4) }, 3);
  return (
    <Tunel
      t={t}
      camadas={[{ ...METAL, ate: 999 }]}
      corFundo={N.papelL}
      riscos={t >= M.voando ? 34 : 10}
      escorre={[0, 0, -10]}
      sobre={<NoCentro expr={a > 0.5 ? (t >= M.sem ? "alegria" : "confusao") : "espanto"} pose={pose} y={lerp(830, 1000, a)} />}
    />
  );
};
export const P12: React.FC = () => {
  const t = useT();
  // o corte mais rápido do vídeo: a câmera salta três vezes dentro do plano (cortes internos) e tudo vira risco de luz
  const seg = t < M.vinte ? 0 : t < M.mil12 ? 1 : t < M.hora + 0.2 ? 2 : 3;
  return (
    <Cena cam={camTunel(t, [34, 46, 30, 42][seg], [0, 0.7, -0.5, 1.3][seg])} fundo={N.tintaS} sobre={<Riscos t={t} forca={1 + 0.8 * seg} n={22} />}>
      <TunelNanquim avanco={avancoEm(t)} corParede={N.tinta} corAnel={N.tintaL} corFundo={N.tintaS} pedras={false} riscos={90} />
    </Cena>
  );
};
export const P13: React.FC = () => {
  const t = useT(), e = punch(t, M.gravidade);
  const vira = mola(t, M.gravidade, 7, { damping: 12, stiffness: 220 }), ent = mola(t, M.passou + 0.1, 8);
  const camadas: CamadaTunel[] = [{ ...METAL, ate: ate(FRONTEIRA.nucleoEntra, t) }, { ...NUCLEO, ate: ate(FRONTEIRA.nucleoSai, t) }, { ...METAL, ate: 999 }];
  return (
    <Tunel
      t={t}
      camadas={camadas}
      corFundo={N.papelL}
      fov={fovPunch(34, e)}
      rolagem={Math.PI * rampa(t, M.gravidade, M.vira + 0.15)}
      riscos={14}
      escorre={[0, 0, -8]}
      sobre={
        <>
          <NoCentro expr={t >= M.gravidade ? "espanto" : "confusao"} pose={solto(t, FLUTUANDO, 4)} y={1000} escala={1 + (e - 1) * 0.5} />
          {ent > 0 ? (
            <Svg>
              {([[150, 720], [900, 740], [170, 1090], [880, 1100]] as Pt[]).map(([x, y], k) => (
                <SetaTinta key={k} x={x} y={y} rot={180 * vira} tam={170 * (0.6 + 0.4 * ent)} seed={`sg${k}`} />
              ))}
            </Svg>
          ) : null}
        </>
      }
    />
  );
};
export const P14: React.FC = () => {
  const t = useT(), f = mola(t, PLANOS.p14, 10);
  // a mesma viagem ao contrário: ferro → manto (em "sobe") → crosta (em "freando"), cada vez mais devagar
  const camadas: CamadaTunel[] = [{ ...METAL, ate: ate(FRONTEIRA.mantoVolta, t) }, { ...MANTO, ate: ate(FRONTEIRA.crostaVolta, t) }, { ...CROSTA, ate: 999 }];
  return (
    <Tunel
      t={t}
      camadas={camadas}
      corFundo={t >= M.freando ? N.tintaL : t >= M.sobe ? N.tintaS : N.papelL}
      rolagem={Math.PI}
      boca={avancoEm(M.para) - avancoEm(t) + 14}
      sobre={<NoCentro expr="determinacao" pose={solto(t, entre(FLUTUANDO, FREANDO, f), 3)} y={1000} />}
    />
  );
};

// ---------------- o núcleo sólido (p10) e o split núcleo | Sol (p11) ----------------
const METAL_FUNDO: FluxoCfg = { cores: [N.ocre, N.ocreL, N.papelL], esc: [0.09, 0.09, 0.09], dobra: 0.9, limiar: [0.4, 0.6], linha: 0.012, sombra: 1 };
const SOLIDO: FluxoCfg = { cores: [N.tintaS, N.tinta, N.tintaL], esc: [1.6, 1.6, 1.6], dobra: 0.25, limiar: [0.45, 0.64], linha: 0.02, sombra: 0.6 };
const QUENTE: [string, string, string] = [N.ferrugemL, N.ocre, N.ocreL]; // o MESMO tom nos dois lados do split
const SOL: FluxoCfg = { cores: QUENTE, esc: [2.4, 2.4, 2.4], dobra: 1.5, limiar: [0.4, 0.58], linha: 0.014, sombra: 0.86 };
const NUCLEO_QUENTE: FluxoCfg = { cores: QUENTE, esc: [1.5, 1.5, 1.5], dobra: 0.25, limiar: [0.4, 0.6], linha: 0.024, sombra: 0.86 };
const useEsfera = () => React.useMemo(() => new THREE.SphereGeometry(1, 96, 64), []);
export const P10: React.FC = () => {
  const t = useT(), geo = useEsfera();
  // pull-out: o metal líquido abre e a bola escura surge; em "sólido", punch-in na superfície
  const abre = mola(t, M.vem, 16, { damping: 200 });
  const dist = lerp(lerp(16, 40, rampa(t, M.centro, M.nucleo, EASE_OUT_EXPO)), 13.2, rampa(t, M.solido, M.solido + 0.3, EASE_OUT_EXPO));
  const cam = camOrbita({ dist, giro: 0.25 * rampa(t, PLANOS.p10, PLANOS.p11, (x) => x), elev: 0.1 });
  return (
    <Cena cam={cam} fundo={N.papelL}>
      <Fluxo geo={geo} cfg={METAL_FUNDO} lado={THREE.BackSide} esc={90} desl={[t * 0.9, -t * 0.5, t * 0.3]} />
      <Fluxo geo={geo} cfg={SOLIDO} local contorno={0.012} esc={8 * (0.04 + 0.96 * abre)} rot={[0.2, t * 0.12, 0]} />
    </Cena>
  );
};
export const P11: React.FC = () => {
  const t = useT(), geo = useEsfera(), r = rampa(t, PLANOS.p11, PLANOS.p12, (x) => x);
  const cam: Cam = { pos: [Math.sin(t * 0.9) * 0.25, 0, 22 - 1.6 * r], alvo: [0, 0, 0] };
  const ppu = 1920 / 2 / (Math.tan(Math.PI / 12) * (22 - 1.6 * r));
  const nuc = { x: 250, y: 880, r: 232 }, sol = { x: 738, y: 880, r: 200 };
  const raios = rampa(t, M.superficie, M.superficie + 0.3, (x) => x);
  const mundo = (c: { x: number; y: number }): Vec3 => [(c.x - 540) / 163, (960 - c.y) / 163, 0];
  void ppu;
  return (
    <Cena
      cam={cam}
      fundo={N.tintaS}
      fundo2D={<div style={{ position: "absolute", left: 0, top: 0, width: 500, height: 1920, background: N.tintaL }} />}
      sobre={
        <Svg>
          <Traco pts={[[500, -20], [504, 640], [497, 1300], [501, 1940]]} w={16} seed="divisa" cor={N.papelL} ponta={[0, 0]} />
          {raios > 0
            ? Array.from({ length: 14 }, (_, k) => {
                const a = (k / 14) * Math.PI * 2 + t * 0.4, r0 = sol.r + 26 + 8 * Math.sin(t * 6 + k), r1 = r0 + (46 + 30 * (k % 2)) * raios;
                return <Traco key={k} pts={[[sol.x + Math.cos(a) * r0, sol.y + Math.sin(a) * r0], [sol.x + Math.cos(a) * r1, sol.y + Math.sin(a) * r1]]} w={11} seed={`raio${k}`} cor={N.ocre} ponta={[0.05, 0.6]} />;
              })
            : null}
        </Svg>
      }
    >
      <Fluxo geo={geo} cfg={NUCLEO_QUENTE} local contorno={0.02} pos={mundo(nuc)} esc={nuc.r / 163} rot={[0.15, t * (igualGira(t)), 0]} desl={[t * 0.03, 0, 0]} />
      <Fluxo geo={geo} cfg={SOL} local contorno={0.02} pos={mundo(sol)} esc={sol.r / 163} rot={[0.15, t * (igualGira(t)), 0]} desl={[t * 0.55, t * 0.35, t * 0.2]} />
    </Cena>
  );
};
const igualGira = (t: number) => (t >= M.igual ? 0.5 : 0.16);

// ---------------- o Pacífico (p15 e o começo do p16) ----------------
const U2 = 3.4 / ASTRO.altura; // no mar ele tem 3,4 unidades do mundo de altura
const ALTO = 3.0;
const MarEcu: React.FC<{ t: number }> = ({ t }) => {
  // close (ECU) no mesmo mar: ele congelado no ar; depois de "segurar", despenca
  const cai = 15 * Math.pow(Math.max(0, t - M.segurar), 2), y = ALTO - cai;
  const cam = camOrbita({ centro: [0, ALTO + 280 * U2, 0], dist: 9, giro: 0.3 + 0.3 * rampa(t, M.ecu, M.planeta, (x) => x), elev: 0.04, deslocPx: [0, -200] });
  const p = projetar(cam, [0, y, 0]);
  return (
    <Cena cam={cam} alvoLuz={[0, 0, 0]} sobre={<Astronauta x={p.x} y={p.y} escala={p.ppu * U2} vista="F" expr={t >= M.segurar ? "medo" : t >= M.ninguem ? "confusao" : "alivio"} bE={[44, 18]} bD={[-44, -18]} pE={[8, 4]} pD={[-8, -4]} cab={t >= M.ninguem ? 8 : 0} corpo={Math.sin(t * 2) * 1.5} />}>
      <MarNanquim tempo={t} cam={cam.pos} />
      <BocaNoMar />
      <IlhaNanquim pos={[-12, 0, -70]} />
    </Cena>
  );
};
export const P15: React.FC = () => {
  const t = useT();
  if (t >= M.ecu) return <MarEcu t={t} />;
  // plano aberto: o mar do outro lado, a boca do buraco; ele sobe e para no ar em "para"
  const r = rampa(t, PLANOS.p15, M.ecu, (x) => x);
  const y = lerp(-1.2, ALTO, rampa(t, PLANOS.p15, M.para, Easing.out(Easing.cubic)));
  const cam = camOrbita({ centro: [0, 1.6, 0], dist: 30 - 3 * r, giro: 0.08 + 0.22 * r, elev: 0.12, deslocPx: [0, 40] });
  const p = projetar(cam, [0, y, 0]), borda = projetar(cam, [0, 0.55, 1.5]);
  const esc = p.ppu * U2, pes = p.y + (ASTRO.pes - ASTRO.tronco) * esc;
  return (
    <Cena
      cam={cam}
      alvoLuz={[0, 0, 0]}
      sobre={
        <>
          <Astronauta x={p.x} y={p.y} escala={esc} vista="F" expr={t >= M.para ? "alivio" : "espanto"} bE={[44 + 20 * (1 - rampa(t, PLANOS.p15, M.para)), 18]} bD={[-44 - 20 * (1 - rampa(t, PLANOS.p15, M.para)), -18]} pE={[8, 4]} pD={[-8, -4]} corteY={borda.y + 16 < pes + 30 ? borda.y + 16 : undefined} />
          <Svg>
            <Respingo x={borda.x} y={borda.y - 6} t={t} t0={M.boca - 0.25} seed="pac" raio={150} />
          </Svg>
        </>
      }
    >
      <MarNanquim tempo={t} cam={cam.pos} />
      <BocaNoMar />
      <IlhaNanquim pos={[-12, 0, -70]} />
    </Cena>
  );
};

// ---------------- capa: o planeta em corte, túnel aceso, o astronauta na borda ----------------
export const CenaCapa: React.FC = () => {
  const cam = camOrbita({ dist: 44, giro: 0.12, elev: 0.1, deslocPx: [0, 190] });
  const UC = 0.0075, p = projetar(cam, [0, RT + (246 - ASTRO.tronco) * UC + 0.02, 0.25]);
  return (
    <Cena cam={cam} sobre={<Astronauta x={p.x} y={p.y} escala={p.ppu * UC} expr="determinacao" {...SENTADO} bD={[-9, -8]} />}>
      <Planeta />
    </Cena>
  );
};
