// Cenas do Short "buraco v2" (estilo nanquim). Fundo 3D de verdade (@remotion/three) com material toon + contorno
// sépia (kit/nanquim3d.tsx) e câmera em movimento em TODO plano; Seu Quesito (kit/Quesito.tsx) é recorte articulado
// de sprites do motor de tinta, ancorado nos pontos 3D por projetar(). Todas as cenas leem o quadro ABSOLUTO.
// Paleta travada: ferrugem só no gorro; petróleo = mar e interior profundo; ocre = legendas e setas de gravidade.
import React from "react";
import * as THREE from "three";
import { measureText } from "@remotion/layout-utils";
import { Easing, interpolate, random, spring, useCurrentFrame } from "remotion";
import {
  BocaNoMar, CenaEspaco, Cronometro, EASE_IN_OUT, EASE_OUT_EXPO, GloboNanquim, IlhaNanquim, MarNanquim, NANQUIM as N, PecaSolta, QUESITO, Quesito, QuintalNanquim, SPRING_CURTO,
  SetaTinta, Solido, TerraCorteNanquim, Traco, TunelNanquim, calcularCamera, camOrbita, maoDoQuesito, pontoGlobo, projetar, useFontesProntas,
  type Cam, type ExprQuesito, type Pt, type QuesitoProps, type Vec3,
} from "../../kit";
import { FONTE_NANQUIM } from "../../fontes";
import { AVANCO, DURACAO, FPS, M, PERIODO_PENDULO, PLANOS, fr, sDaQueda, sDoPendulo } from "./tempo";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useT = () => useCurrentFrame() / FPS;
const mola = (t: number, t0: number, q = 10, cfg: { damping: number; stiffness?: number; mass?: number } = SPRING_CURTO) => (t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: cfg, durationInFrames: q }));
const rampa = (t: number, a: number, b: number, e: (x: number) => number = EASE_IN_OUT) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const pulso = (t: number, t0: number, d = 0.3) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
const punch = (t: number, t0: number, d = 0.45) => calcularCamera(Math.round(t * FPS), FPS, { movimento: "zoom-punch", inicio: t0, duracao: d }).escala;
const fovPunch = (fov: number, esc: number) => (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / esc) * 180) / Math.PI;
const avancoEm = (t: number) => AVANCO[Math.max(0, Math.min(DURACAO, Math.round(t * FPS)))];
const mistura = (a: string, b: string, f: number) => new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, f))).getStyle();
const lerp2 = (a: [number, number], b: [number, number], f: number): [number, number] => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];

const Cena: React.FC<{ cam: Cam; fundo?: string; alvoLuz?: Vec3; sobre?: React.ReactNode; children?: React.ReactNode }> = ({ cam, fundo = N.papelL, alvoLuz, sobre, children }) => (
  <CenaEspaco nanquim estrelas={0} fundo={fundo} cam={cam} alvoLuz={alvoLuz} camada2D={sobre}>
    {children}
  </CenaEspaco>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    {children}
  </svg>
);
/** respingo de tinta: traços que saem de um ponto */
const Respingo: React.FC<{ x: number; y: number; t: number; t0: number; seed: string; raio?: number; cor?: string; meio?: boolean }> = ({ x, y, t, t0, seed, raio = 150, cor = N.tinta, meio = false }) => {
  const u = (t - t0) / 0.55;
  if (u < 0 || u > 1) return null;
  const e = EASE_OUT_EXPO(u);
  return (
    <g opacity={1 - u * u}>
      {Array.from({ length: 9 }, (_, k) => {
        const a = meio ? -Math.PI * (0.08 + (0.84 * k) / 8) : (k / 9) * Math.PI * 2 + 0.3, l = raio * (0.6 + 0.6 * random(`${seed}l${k}`));
        const p0: Pt = [x + Math.cos(a) * l * 0.35 * e, y + Math.sin(a) * l * 0.35 * e], p1: Pt = [x + Math.cos(a) * l * e, y + Math.sin(a) * l * e + (meio ? 60 * u * u : 0)];
        return <Traco key={k} pts={[p0, p1]} w={9} seed={`${seed}${k}`} cor={cor} ponta={[0.1, 0.6]} />;
      })}
    </g>
  );
};

// ---------------- Seu Quesito: poses ----------------
type Pose = Partial<QuesitoProps>;
const CAINDO: Pose = { vista: "F", bE: [112, 18], bD: [-112, -18], pernas: [16, -16] };
/** follow-through da queda: gorro e bigode voando para cima (f = 1) ou empurrados para baixo (f < 0) */
const voo = (t: number, f: number): Pose => ({
  gorro: { dy: -42 * f + Math.sin(t * 17) * 7 * Math.abs(f), rot: Math.sin(t * 13) * 8 * Math.abs(f) },
  pompom: -150 * Math.max(0, f) + Math.sin(t * 21) * 22 * Math.abs(f),
  bigode: -34 * f + Math.sin(t * 25) * 9 * Math.abs(f),
});
const bate = (t: number, p: Pose): Pose => ({ ...p, bE: [(p.bE?.[0] ?? 0) + Math.sin(t * 9) * 5, p.bE?.[1] ?? 0], bD: [(p.bD?.[0] ?? 0) - Math.sin(t * 9 + 1) * 5, p.bD?.[1] ?? 0] });
/** no centro exato do quadro (a constante da queda): pescoço em (540, 994) a 0,9 px/unidade → 832 px de altura */
const NoCentro: React.FC<{ expr: ExprQuesito; pose?: Pose; escala?: number; y?: number; children?: React.ReactNode }> = ({ expr, pose = CAINDO, escala = 0.9, y = 994, children }) => (
  <Quesito x={540} y={y} escala={escala} expr={expr} {...pose}>
    {children}
  </Quesito>
);
const CLOSE = { escala: 1.5, y: 977 };

// ---------------- quintal (p01, p09, p24) ----------------
const PES: Vec3 = [0, 0, -1.3], ALTURA_MUNDO = 4.02;
const camQuintal = (z: number, fov = 30, dy = 0): Cam => ({ pos: [0, 2.8, z], alvo: [0, 2.29 + dy, 0], fov });
const ancoraQuintal = (cam: Cam) => {
  const p = projetar(cam, PES), e = (p.ppu * ALTURA_MUNDO) / QUESITO.altura;
  return { x: p.x, y: p.y - QUESITO.pes * e, escala: e };
};
/** pose do frame 0 (o gorro do último quadro repete exatamente esta) */
const POSE_F0: Pose = { vista: "Q", expr: "curioso", cabeca: 12, bD: [-48, -40], bE: [8, 10] };
const BRACO_PA_F: [number, number] = [-32, -58];
const Pedrinhas: React.FC<{ t: number; t0: number; pulam?: boolean }> = ({ t, t0, pulam = false }) => {
  const geo = React.useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  return (
    <>
      {Array.from({ length: 7 }, (_, k) => {
        const dt = t - t0 - k * 0.035;
        if (dt < 0) return null;
        const lado = k % 2 ? 1 : -1, s = 0.045 + 0.04 * random(`pd${k}`);
        const x = pulam ? lado * (0.9 + 0.5 * random(`px${k}`)) : (random(`px${k}`) - 0.5) * 1.3;
        const y = pulam ? Math.max(0.05, 0.05 + 2.4 * dt - 9 * dt * dt) : 0.05 - 9 * dt * dt;
        if (y < -4) return null;
        return <Solido key={k} geo={geo} cor={N.papelS} contorno={0.16} radial pos={[x, y, -0.12 - 0.3 * random(`pz${k}`)]} rot={[dt * 9, dt * 7, k]} esc={s} />;
      })}
    </>
  );
};
export const P01: React.FC = () => {
  const t = useT();
  const cam = camQuintal(interpolate(t, [0, PLANOS.p02], [13, 12.3], { ...cl, easing: Easing.out(Easing.quad) }));
  const a = ancoraQuintal(cam);
  const b = pulso(t, M.batePa, 0.3);
  const pose: Pose = t < M.vira ? POSE_F0 : { vista: "F", expr: "desconfiado", cabeca: -7 * (1 - mola(t, M.vira, 9)), bD: [BRACO_PA_F[0] - 12 * b, BRACO_PA_F[1]], bE: [8, 10] };
  return (
    <Cena cam={cam} sobre={<Quesito {...a} {...pose} pa={{ mao: "D", rot: 0 }} />}>
      <QuintalNanquim tempo={t} sombraEm={PES}>
        <Pedrinhas t={t} t0={M.migalhas} />
      </QuintalNanquim>
    </Cena>
  );
};
export const P09: React.FC = () => {
  const t = useT();
  const e = punch(t, M.sai);
  const cam = camQuintal(interpolate(t, [PLANOS.p09, PLANOS.p10], [13, 12.55], { ...cl, easing: Easing.out(Easing.quad) }), fovPunch(30, e), -0.5 * (e - 1) / 0.12);
  const a = ancoraQuintal(cam);
  const virou = t >= M.estranho, largou = t >= M.larga;
  const dedo = mola(t, M.estranho, 9) - mola(t, M.sai, 8), solta = mola(t, M.larga, 8);
  const olha = mola(t, M.sai + 0.1, 8);
  const pose: Pose = !virou
    ? POSE_F0
    : { vista: "F", expr: olha > 0.5 ? "curioso" : "desconfiado", cabeca: -7 * (1 - mola(t, M.estranho, 9)), cabecaDy: 9 * olha, bE: [8 + 142 * dedo, 10 + 12 * dedo], bD: lerp2(BRACO_PA_F, [-7, -6], solta) };
  // a pá largada cai para a direita, girando em volta da ponta da lâmina
  const mao = maoDoQuesito("F", "D", BRACO_PA_F);
  const cai = mola(t, M.larga, 16, { damping: 9, stiffness: 110 });
  return (
    <Cena
      cam={cam}
      sobre={
        <>
          {largou ? <PecaSolta nome="pa" x={a.x + mao[0] * a.escala} y={a.y + (mao[1] + 358) * a.escala} escala={a.escala} rot={84 * cai} origem={[0, 358]} /> : null}
          <Quesito {...a} {...pose} pa={largou ? null : { mao: "D", rot: 0 }} />
        </>
      }
    >
      <QuintalNanquim tempo={t} sombraEm={PES}>
        <Pedrinhas t={t} t0={M.migalhas2} />
      </QuintalNanquim>
    </Cena>
  );
};
export const P24: React.FC = () => {
  const t = useT();
  const fim = (DURACAO - 1) / FPS;
  // a câmera termina exatamente no estado do frame 0 (emenda o loop e segue no dolly do começo)
  const cam = camQuintal(interpolate(t, [PLANOS.p24, fim], [13.45, 13], { ...cl, easing: Easing.out(Easing.quad) }));
  const a0 = ancoraQuintal(camQuintal(13)), a = ancoraQuintal(cam);
  // ele passa voando de baixo para cima pela boca (6000 px/s) e some por cima; o gorro fica no ar, no lugar do frame 0
  const yVoo = a0.y + 300 - (t - (M.volta2 + 0.045)) * 6000;
  const voando = t >= M.voa && yVoo > -700;
  const solto = t >= M.volta2 + 0.045;
  const assenta = mola(t, M.volta2 + 0.045, 12, { damping: 11, stiffness: 150 });
  const dyGorro = t >= fim - 0.02 ? 0 : 300 * (1 - assenta);
  return (
    <Cena
      cam={cam}
      sobre={
        <>
          {voando ? <Quesito x={a.x} y={yVoo} escala={a.escala} expr="espantado" {...bate(t, { vista: "F", bE: [165, 8], bD: [-165, -8], pernas: [8, -8] })} gorro={{ visivel: !solto, dy: -10 }} bigode={-30} /> : null}
          {solto ? <Quesito {...(t >= fim - 0.02 ? a0 : a)} y={(t >= fim - 0.02 ? a0.y : a.y) + dyGorro} {...POSE_F0} soGorro pompom={(1 - assenta) * -60} /> : null}
        </>
      }
    >
      <QuintalNanquim tempo={t - fim} paNoChao vento={pulso(t, M.treme, 0.6)}>
        <Pedrinhas t={t} t0={M.poeira} pulam />
      </QuintalNanquim>
    </Cena>
  );
};

// ---------------- globo (p02–p05) ----------------
const SP: [number, number] = [-23.55, -46.63], SAIDA: [number, number] = [23.5, 133.4];
/** apresentador em primeiro plano, à esquerda (rosto acima da faixa da legenda) */
const Apresentador: React.FC<{ expr: ExprQuesito; pose?: Pose; x?: number; y?: number; escala?: number }> = ({ expr, pose = {}, x = 280, y = 1050, escala = 0.9 }) => (
  <Quesito x={x} y={y} escala={escala} vista="Q" expr={expr} {...pose} />
);
const APONTA: [number, number] = [-118, -8];
export const P02: React.FC = () => {
  const t = useT(), r = rampa(t, PLANOS.p02, PLANOS.p03, EASE_OUT_EXPO);
  const cam = camOrbita({ dist: 46 - 2.5 * r, giro: 0.02 + 0.1 * r, elev: 0.1, deslocPx: [100, -180] });
  return (
    <Cena cam={cam} sobre={<Apresentador expr="curioso" pose={{ bD: APONTA }} />}>
      <GloboNanquim lat={30} lon={108} china={mola(t, M.china, 6)} />
    </Cena>
  );
};
export const P03: React.FC = () => {
  const t = useT(), e = punch(t, PLANOS.p03), r = rampa(t, PLANOS.p03, PLANOS.p04);
  const cam = camOrbita({ dist: 31, giro: 0.1 + 0.2 * r, elev: 0.12, deslocPx: [140, -160], fov: fovPunch(30, e) });
  const nega = t >= M.riscoChina ? Math.sin((t - M.riscoChina) * Math.PI * 2 * 2.4) * Math.max(0, 1 - (t - M.riscoChina) / 1.5) : 0;
  return (
    <Cena cam={cam} sobre={<Apresentador expr="desconfiado" escala={0.9 * (1 + (e - 1) * 0.6)} pose={{ bD: [-60, -30], cabeca: nega * 6, cabecaDx: nega * 10 }} />}>
      <GloboNanquim
        lat={33}
        lon={120}
        china={1 - 0.75 * rampa(t, M.apagam, M.apagam + 0.2)}
        japao={mola(t, M.japaoAcende, 6) * (1 - 0.75 * rampa(t, M.apagam + 0.1, M.apagam + 0.3))}
        riscoChina={rampa(t, M.riscoChina + 0.05, M.riscoChina + 0.4, (x) => x)}
        riscoJapao={rampa(t, M.japao, M.japao + 0.3, (x) => x)}
      />
    </Cena>
  );
};
export const P04: React.FC = () => {
  const t = useT();
  const cam = camOrbita({ dist: 47, giro: -0.35 + 0.7 * rampa(t, PLANOS.p04, PLANOS.p05), elev: 0.1, deslocPx: [50, -240] }); // órbita de 40°
  const g = rampa(t, M.gira, M.mar - 0.08);
  const lat = SP[0] + (SAIDA[0] - SP[0]) * g, lon = SP[1] + 180 * g;
  const translucido = mola(t, M.fio, 8) - mola(t, M.mar + 0.12, 8);
  const sai = projetar(cam, pontoGlobo(SAIDA[0], SAIDA[1], 5.1, lat, lon));
  const ap = mola(t, M.fio, 9);
  return (
    <Cena
      cam={cam}
      sobre={
        <>
          <Svg>
            <Respingo x={sai.x} y={sai.y} t={t} t0={M.mar} seed="mar" raio={170} />
            {t >= M.mar ? <circle cx={sai.x} cy={sai.y} r={26 + 14 * Math.sin((t - M.mar) * 14)} fill="none" stroke={N.papelL} strokeWidth={7} /> : null}
          </Svg>
          <Apresentador expr={t >= M.mar ? "espantado" : "curioso"} x={230} y={1090} escala={0.62} pose={{ bD: lerp2([-7, -6], APONTA, ap) }} />
        </>
      }
    >
      <GloboNanquim
        lat={lat}
        lon={lon}
        opacidade={1 - 0.52 * translucido}
        fio={{ de: SP, ate: SAIDA, progresso: rampa(t, M.fio, M.emerge + 0.2) }}
        pontos={[
          ...(t >= M.sp ? [{ lat: SP[0], lon: SP[1], cor: N.tinta, raio: 0.16 + 0.07 * Math.abs(Math.sin((t - M.sp) * 8)) }] : []),
          ...(t >= M.mar ? [{ lat: SAIDA[0], lon: SAIDA[1], cor: N.petroleoS, raio: 0.2 }] : []),
        ]}
      />
    </Cena>
  );
};
export const P05: React.FC = () => {
  const t = useT(), p = rampa(t, PLANOS.p05, PLANOS.p06, Easing.in(Easing.quad));
  const cam: Cam = { pos: [0.4 * (1 - p), 0, 6.3 + 36 * Math.pow(1 - p, 1.5)], alvo: [0, 0, 0], rolagem: 0.3 * (1 - p) };
  return (
    <Cena
      cam={cam}
      fundo={N.papelL}
      sobre={
        <>
          <Svg>
            {t >= M.nuvens
              ? [0, 1, 2, 3, 4, 5].map((k) => {
                  const y = 2100 - ((((t - M.nuvens) * 2900 + k * 420) % 2500) + 2500) % 2500, x = 110 + ((k * 397) % 860);
                  return <Traco key={k} pts={[[x - 90, y + 20], [x - 40, y - 12], [x, y + 6], [x + 50, y - 16], [x + 100, y + 14]]} w={11} seed={`nuvem${k}`} cor={N.papelL} />;
                })
              : null}
          </Svg>
          <NoCentro expr={t >= M.filipinas ? "apavorado" : "curioso"} pose={{ ...bate(t, CAINDO), ...voo(t, 0.7) }} />
        </>
      }
    >
      <GloboNanquim lat={SAIDA[0]} lon={SAIDA[1]} pontos={[{ lat: SAIDA[0], lon: SAIDA[1], cor: N.petroleoS, raio: 0.12 }]} />
    </Cena>
  );
};

// ---------------- mar (p06–p08, p18) ----------------
const ILHA: Vec3 = [6.5, 0, -75];
const BOIA: Pose = { vista: "F", bE: [82, 8], bD: [-82, -8] };
const VISOR: [number, number] = [-140, -78];
/** Quesito boiando: recortado na linha d'água, com espuma de tinta em volta e o gorro pingando */
const Boiando: React.FC<{ t: number; cam: Cam; escala: number; expr: ExprQuesito; pose?: Pose; onda?: number; pinga?: number }> = ({ t, cam, escala, expr, pose = {}, onda = 0, pinga }) => {
  const wl = projetar(cam, [0, 0, 0]);
  const dy = Math.sin(t * 2.4) * 7 - onda, x = wl.x, yAgua = wl.y;
  const yP = yAgua - 60 * escala + dy;
  const arco = (lado: number, r: number, fase: number): Pt[] => Array.from({ length: 7 }, (_, k) => {
    const a = (lado > 0 ? -0.5 : Math.PI + 0.5) + lado * (k / 6) * 1.1;
    return [x + Math.cos(a) * r * escala, yAgua + 10 + Math.sin(a) * r * 0.16 * escala + Math.sin(t * 3 + k + fase) * 4] as Pt;
  });
  return (
    <>
      <Quesito x={x} y={yP} escala={escala} expr={expr} {...BOIA} corpo={Math.sin(t * 1.7) * 2} pompom={Math.sin(t * 2.2) * 14} corteY={yAgua + 6} {...pose} />
      <Svg>
        {[1, -1].map((lado) => (
          <React.Fragment key={lado}>
            <Traco pts={arco(lado, 235, 0)} w={9} seed={`esp${lado}`} cor={N.papelL} />
            <Traco pts={arco(lado, 300, 2)} w={6} seed={`esp2${lado}`} cor={N.papelL} />
          </React.Fragment>
        ))}
      </Svg>
      {pinga !== undefined && t >= pinga
        ? [0, 1].map((k) => {
            const u = (((t - pinga) / 0.62 + k * 0.5) % 1 + 1) % 1;
            return <PecaSolta key={k} nome="gota" x={x + (127 + k * 16) * escala} y={yP + (-268 + 40 * k) * escala + u * u * 330 * escala} escala={escala * 0.9} opacidade={u < 0.85 ? 1 : 0} />;
          })
        : null}
    </>
  );
};
export const P06: React.FC = () => {
  const t = useT();
  const yc = 9 - 7.6 * rampa(t, PLANOS.p06, PLANOS.p07 - 0.15, EASE_OUT_EXPO);
  const cam: Cam = { pos: [Math.sin(t * 1.3) * 0.35, yc, 12], alvo: [0, 0.83, 0] };
  const olha = mola(t, M.tudo, 10);
  const wl = projetar(cam, [0, 0, 0]);
  return (
    <Cena
      cam={cam}
      sobre={
        <>
          <Boiando t={t} cam={cam} escala={1.38} expr={t >= M.tudo ? "desconfiado" : "apavorado"} pose={{ cabecaDx: -9 + 18 * olha }} pinga={M.pinga} />
          <Svg>
            <Respingo x={wl.x} y={wl.y} t={t} t0={PLANOS.p06 + 0.03} seed="cai" raio={360} cor={N.papelL} meio />
          </Svg>
        </>
      }
    >
      <MarNanquim tempo={t} cam={cam.pos} />
    </Cena>
  );
};
export const P07: React.FC = () => {
  const t = useT();
  const d = 12 + 1.4 * rampa(t, PLANOS.p07, PLANOS.p08);
  const cam: Cam = { pos: [Math.sin(t * 0.9) * 0.2, 1.4, d], alvo: [0, 0.72, 0] };
  const visor = mola(t, M.japonesa, 9);
  return (
    <Cena
      cam={cam}
      sobre={
        <Boiando
          t={t}
          cam={cam}
          escala={(1.55 * 12) / d}
          expr={t >= M.japonesa ? "desconfiado" : t >= M.terra ? "curioso" : "desconfiado"}
          pose={{ cabecaDx: 9 * mola(t, M.terra, 9), bD: lerp2([-82, -8], VISOR, visor) }}
          onda={30 * pulso(t, M.perto, 0.6)}
          pinga={PLANOS.p07}
        />
      }
    >
      <MarNanquim tempo={t} cam={cam.pos} />
      <IlhaNanquim pos={[ILHA[0], -2.4 * (1 - mola(t, M.ilha, 12)), ILHA[2]]} />
    </Cena>
  );
};
export const P08: React.FC = () => {
  const t = useT(), r = rampa(t, PLANOS.p08, PLANOS.p09);
  const cam: Cam = { pos: [0.85 + 0.35 * r, 1.4, 12.4], alvo: [0.85 + 0.35 * r, 0.83, 0] };
  const wl = projetar(cam, [0, 0, 0]), ilha = projetar(cam, [ILHA[0], 0.5, ILHA[2]]);
  const A: Pt = [wl.x + 250, wl.y - 250], B: Pt = [ilha.x, ilha.y - 30];
  const prog = rampa(t, M.trezentos, M.km + 0.12, (x) => x), n = 8;
  const desanima = mola(t, M.quilometros, 10);
  return (
    <Cena
      cam={cam}
      sobre={
        <>
          <Boiando t={t} cam={cam} escala={1.38} expr={desanima > 0.5 ? "neutro" : "desconfiado"} pose={{ bD: lerp2(VISOR, [-82, -8], desanima), cabecaDy: 10 * desanima }} pinga={PLANOS.p08} />
          <Svg>
            {Array.from({ length: n }, (_, k) => {
              const u0 = k / n, u1 = (k + 0.62) / n;
              if (prog < u0) return null;
              const u1c = Math.min(u1, prog);
              const p = (u: number): Pt => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - Math.sin(Math.PI * u) * 40];
              return (
                <React.Fragment key={k}>
                  <Traco pts={[p(u0), p(u1c)]} w={15} seed={`rg${k}`} ponta={[0.15, 0.15]} />
                  <Traco pts={[p(u0), p(u1c)]} w={8} seed={`rg${k}`} cor={N.ocre} ponta={[0.15, 0.15]} />
                </React.Fragment>
              );
            })}
            {prog >= 1 ? <SetaTinta x={B[0]} y={B[1] - 70} tam={110} seed="ilha" /> : null}
          </Svg>
        </>
      }
    >
      <MarNanquim tempo={t} cam={cam.pos} />
      <IlhaNanquim pos={ILHA} />
    </Cena>
  );
};
export const P18: React.FC = () => {
  const t = useT();
  const yq = 0.9 + 1.8 * rampa(t, PLANOS.p18, M.parado, Easing.out(Easing.cubic));
  const cam = camOrbita({ centro: [0, yq, 0], dist: 12, giro: 0.05 + 0.42 * rampa(t, PLANOS.p18, PLANOS.p19, (x) => x), elev: 0.02 });
  const borda = projetar(cam, [0, 0.55, 1.5]);
  const parou = t >= M.parado;
  const pes = 994 + QUESITO.pes * 0.9;
  return (
    <Cena
      cam={cam}
      alvoLuz={[0, 0, 0]}
      sobre={
        <>
          <NoCentro expr={parou ? "espantado" : "curioso"} pose={{ vista: "F", bE: parou ? [42, 20] : [60 + Math.sin(t * 8) * 6, 10], bD: parou ? [-42, -20] : [-60 - Math.sin(t * 8 + 1) * 6, -10], pernas: [6, -6], pompom: Math.sin(t * 3) * 10, corteY: borda.y + 30 < pes + 40 ? borda.y + 30 : undefined }} />
          <Svg>
            <Respingo x={borda.x} y={borda.y - 10} t={t} t0={M.emergeMar} seed="boca" raio={300} cor={N.papelL} meio />
          </Svg>
          {t >= M.gota ? <PecaSolta nome="gota" x={520} y={pes + 10 + Math.pow((t - M.gota) / 0.5, 2) * 260} escala={0.9} opacidade={t - M.gota < 0.5 ? 1 : 0} /> : null}
        </>
      }
    >
      <MarNanquim tempo={t} cam={cam.pos} />
      <BocaNoMar />
      <IlhaNanquim pos={[-10, 0, -70]} />
    </Cena>
  );
};

// ---------------- túnel (p10–p12, p14–p17, p19) ----------------
type Tons = { corParede: string; corAnel: string; corPedra: string; corFundo: string };
const CROSTA: Tons = { corParede: N.papelS, corAnel: N.tintaL, corPedra: N.papel, corFundo: N.tintaL };
const MANTO: Tons = { corParede: N.tintaL, corAnel: N.papelS, corPedra: N.papel, corFundo: N.tintaS };
const NUCLEO: Tons = { corParede: N.petroleo, corAnel: N.petroleoL, corPedra: N.papelS, corFundo: N.petroleoS };
const camTunel = (t: number, fov = 34, rolagem = 0): Cam => ({ pos: [Math.sin(t * 1.1) * 0.32, Math.cos(t * 0.8) * 0.24, 10], alvo: [Math.sin(t * 0.6) * 0.5, Math.cos(t * 0.5) * 0.4, -30], fov, rolagem: rolagem + Math.sin(t * 0.7) * 0.06 });
const CenaTunel: React.FC<{ t: number; tons: Tons; fov?: number; rolagem?: number; boca?: number; avanco?: number; sobre: React.ReactNode }> = ({ t, tons, fov, rolagem, boca, avanco, sobre }) => (
  <Cena cam={camTunel(t, fov, rolagem)} fundo={tons.corFundo} sobre={sobre}>
    <TunelNanquim avanco={avanco ?? avancoEm(t)} boca={boca} {...tons} />
  </Cena>
);
/** riscos de velocidade (tinta) nas bordas do quadro */
const Riscos: React.FC<{ t: number; t0: number; forca?: number }> = ({ t, t0, forca = 1 }) => {
  if (t < t0) return null;
  return (
    <Svg>
      {Array.from({ length: 16 }, (_, k) => {
        const a = (k / 16) * Math.PI * 2 + 0.2, u = (((t - t0) * 2.6 + random(`rv${k}`)) % 1 + 1) % 1;
        const r0 = 420 + 520 * u, r1 = r0 + (140 + 160 * random(`rl${k}`)) * forca;
        return <Traco key={k} pts={[[540 + Math.cos(a) * r0, 960 + Math.sin(a) * r0 * 1.5], [540 + Math.cos(a) * r1, 960 + Math.sin(a) * r1 * 1.5]]} w={10} seed={`rv${k}`} cor={k % 3 ? N.papelL : N.tinta} ponta={[0.5, 0.1]} opacidade={0.85} />;
      })}
    </Svg>
  );
};
export const P10: React.FC = () => {
  const t = useT(), s = mola(t, M.solta, 11);
  const pose: Pose = { vista: "F", bE: lerp2([7, 6], CAINDO.bE!, s), bD: lerp2([-7, -6], CAINDO.bD!, s), pernas: lerp2([0, 0], CAINDO.pernas!, s), corpo: Math.sin(t * 5) * 3 * s, ...voo(t, 0.75 * rampa(t, M.solta, M.queda)) };
  return <CenaTunel t={t} tons={CROSTA} sobre={<NoCentro expr={t >= M.solta ? "espantado" : "curioso"} pose={pose} escala={1.02 - 0.12 * s} />} />;
};
export const P11: React.FC = () => {
  const t = useT();
  return <CenaTunel t={t} tons={MANTO} sobre={<NoCentro expr={t >= M.apavora ? "apavorado" : "espantado"} pose={{ ...bate(t, CAINDO), ...voo(t, 0.75 + 0.35 * mola(t, M.cai, 9)) }} />} />;
};
export const P12: React.FC = () => {
  const t = useT(), e = punch(t, M.rapido);
  return (
    <CenaTunel
      t={t}
      tons={MANTO}
      fov={fovPunch(34, e)}
      sobre={
        <>
          <NoCentro expr="apavorado" {...CLOSE} escala={1.5 * (1 + (e - 1) * 0.5)} pose={{ ...bate(t, CAINDO), ...voo(t, 1.1 + 0.3 * mola(t, M.ficando, 8)) }} />
          <Riscos t={t} t0={M.mais} forca={1 + 0.8 * mola(t, M.rapido, 6)} />
        </>
      }
    />
  );
};
const AGARRA: Pose = { vista: "F", bE: [150, 50], bD: [-150, -50], pernas: [16, -16] };
export const P14: React.FC = () => {
  const t = useT(), a = mola(t, PLANOS.p14, 7);
  return (
    <CenaTunel
      t={t}
      tons={NUCLEO}
      sobre={
        <>
          <NoCentro expr="apavorado" {...CLOSE} pose={{ vista: "F", bE: lerp2(CAINDO.bE!, AGARRA.bE!, a), bD: lerp2(CAINDO.bD!, AGARRA.bD!, a), gorro: { dy: -40 * (1 - a) + 6 * a, rot: Math.sin(t * 13) * 3 }, bigode: -34 + Math.sin(t * 25) * 9, pompom: -120 + Math.sin(t * 21) * 20 }} />
          <Riscos t={t} t0={PLANOS.p14 - 1} forca={1.6} />
        </>
      }
    />
  );
};
export const P15: React.FC = () => {
  const t = useT();
  const claro = pulso(t, M.nucleoPassa, 0.55);
  const tons: Tons = { corParede: mistura(N.petroleo, N.petroleoL, claro), corAnel: mistura(N.petroleoL, N.papelL, claro), corPedra: N.papelS, corFundo: mistura(N.petroleoS, N.petroleo, claro) };
  return (
    <CenaTunel t={t} tons={tons} rolagem={Math.PI * rampa(t, M.cruza, M.cruza + 0.7)} sobre={<NoCentro expr={t >= M.espanta ? "espantado" : "apavorado"} pose={{ ...bate(t, CAINDO), ...voo(t, 1.1) }} />} />
  );
};
export const P16: React.FC = () => {
  const t = useT(), e = punch(t, M.segurar);
  const vira = mola(t, M.segurar, 7, { damping: 12, stiffness: 220 });
  const entra = mola(t, M.comeca, 8);
  const f = 1.1 - 1.5 * mola(t, M.inverte, 10);
  return (
    <CenaTunel
      t={t}
      tons={NUCLEO}
      fov={fovPunch(34, e)}
      rolagem={Math.PI}
      sobre={
        <>
          <NoCentro expr="espantado" {...CLOSE} escala={1.5 * (1 + (e - 1) * 0.5)} pose={{ ...bate(t, CAINDO), ...voo(t, f) }} />
          {entra > 0 ? (
            <Svg>
              {([[150, 720], [870, 720], [190, 1060], [830, 1060]] as Pt[]).map(([x, y], k) => (
                <SetaTinta key={k} x={x} y={y} rot={180 * vira} tam={150 * (0.6 + 0.4 * entra)} seed={`sv${k}`} />
              ))}
            </Svg>
          ) : null}
        </>
      }
    />
  );
};
export const P17: React.FC = () => {
  const t = useT(), fre = mola(t, M.freia, 10);
  const tons: Tons = t >= M.bocaCresce ? CROSTA : MANTO;
  return (
    <CenaTunel
      t={t}
      tons={tons}
      rolagem={Math.PI}
      boca={AVANCO[fr(PLANOS.p18)] - avancoEm(t) + 7}
      sobre={<NoCentro expr={t >= M.freia ? "curioso" : "espantado"} pose={{ ...bate(t, { ...CAINDO, bE: lerp2(CAINDO.bE!, [70, 10], fre), bD: lerp2(CAINDO.bD!, [-70, -10], fre) }), ...voo(t, -0.4 * (1 - fre)) }} />}
    />
  );
};
export const P19: React.FC = () => {
  const t = useT(), cai = rampa(t, M.ninguem, M.pegar), bracos = mola(t, M.pegar, 9);
  return (
    <CenaTunel
      t={t}
      tons={CROSTA}
      boca={20 + (AVANCO[fr(PLANOS.p19)] - avancoEm(t))}
      sobre={
        <NoCentro
          expr={t >= M.ninguem ? "apavorado" : "desconfiado"}
          y={994 + Math.sin(t * 3) * 6 * (1 - cai)}
          pose={{ ...bate(t, { ...CAINDO, bE: lerp2([42, 20], [158, 10], bracos), bD: lerp2([-42, -20], [-158, -10], bracos), pernas: [6 + 10 * cai, -6 - 10 * cai] }), ...voo(t, 1.1 * cai), cabecaDy: t < M.ninguem ? 8 * mola(t, M.se, 8) : 0 }}
        />
      }
    />
  );
};

// ---------------- Terra em corte (p13, p20, p21–p23) ----------------
const RT = 5;
export const P13: React.FC = () => {
  const t = useT(), s = sDaQueda(t), P: Vec3 = [0, -s * RT, 0];
  const cam = camOrbita({ centro: P, dist: 17.9, giro: -0.3 + 0.55 * rampa(t, PLANOS.p13, PLANOS.p14, (x) => x), elev: 0.08 });
  const ent = mola(t, M.gravidade, 9), tranco = 0.07 * pulso(t, M.puxa, 0.4);
  const y0 = -s;
  return (
    <Cena cam={cam} alvoLuz={P} sobre={<NoCentro expr={t >= M.puxa ? "curioso" : "apavorado"} pose={{ ...bate(t, CAINDO), ...voo(t, 1.1), cabecaDy: 8 * mola(t, M.puxa, 8) }} />}>
      <TerraCorteNanquim
        raio={RT}
        pulso={1 + 0.16 * pulso(t, M.centro, 0.4)}
        setas={ent > 0 ? [{ x: -0.37, y: y0 + 0.02 - tranco }, { x: 0.37, y: y0 + 0.02 - tranco }, { x: -0.15, y: y0 - 0.43 - tranco }, { x: 0.15, y: y0 - 0.43 - tranco }].map((q) => ({ ...q, tam: 0.16 * ent })) : []}
      />
    </Cena>
  );
};
export const P20: React.FC = () => {
  const t = useT(), s = sDoPendulo(t), P: Vec3 = [0, -s * RT, 0];
  const u = (t - PLANOS.p20) / PERIODO_PENDULO;
  const cam = camOrbita({ centro: P, dist: 42, giro: 0.25 - 0.45 * rampa(t, PLANOS.p20, PLANOS.p21, (x) => x), elev: 0.1 });
  const trilhas = u < 0.5 ? [{ de: 1, ate: s, lado: -1 }] : [{ de: 1, ate: -1, lado: -1 }, { de: -1, ate: u < 1 ? s : 1, lado: 1 }];
  return (
    <Cena cam={cam} alvoLuz={P} sobre={<NoCentro expr={t >= M.entendeu ? "curioso" : "apavorado"} pose={{ ...bate(t, CAINDO), ...voo(t, t >= M.entendeu ? 0.4 : 1) }} />}>
      <TerraCorteNanquim raio={RT} trilhas={trilhas} pulso={1 + 0.2 * Math.max(0, 1 - Math.abs(s) / 0.25)} />
    </Cena>
  );
};
export const P21: React.FC = () => {
  const t = useT(), r = rampa(t, PLANOS.p21, PLANOS.p22, (x) => x);
  const cam = camOrbita({ dist: 60 - 5 * r, giro: -0.3 + 0.45 * r, elev: 0.15, deslocPx: [220, 60] });
  const chega = mola(t, M.drop, 9);
  return (
    <Cena cam={cam} sobre={<Apresentador expr={t >= M.drop ? "curioso" : "desconfiado"} x={330} y={990} escala={0.9 + 0.04 * chega} pose={{ cabeca: -10 - 7 * mola(t, M.quarenta, 9), cabecaDx: 10 * chega, bE: lerp2([8, 10], [34, -118], mola(t, M.quarenta, 9)) }} />}>
      <TerraCorteNanquim raio={RT} />
    </Cena>
  );
};
export const P22: React.FC = () => {
  const t = useT(), e = punch(t, M.sao), r = rampa(t, PLANOS.p22, PLANOS.p23, (x) => x);
  const cam = camOrbita({ dist: 50, giro: 0.5 - 0.25 * r, elev: 0.2, deslocPx: [220, 60], fov: fovPunch(30, e) });
  const vibra = mola(t, M.oito, 9);
  return (
    <Cena cam={cam} sobre={<Apresentador expr={t >= M.oito ? "triunfante" : "espantado"} x={330} y={990} escala={0.94 * (1 + (e - 1) * 0.6)} pose={{ cabeca: -12, bE: lerp2([34, -118], [150, 14], vibra), bD: lerp2([-7, -6], [-150, -14], vibra) }} />}>
      <TerraCorteNanquim raio={RT} />
    </Cena>
  );
};
export const P23: React.FC = () => {
  const t = useT(), r = rampa(t, PLANOS.p23, PLANOS.p24, (x) => x);
  const cam = camOrbita({ dist: 42.6, giro: -0.25 + 0.45 * r, elev: 0.12, deslocPx: [0, 540] });
  const topo = projetar(cam, [0, RT, 0]), esc = 0.88;
  const sobe = mola(t, M.onze - 0.22, 8), tira = mola(t, M.onze, 9) - mola(t, M.onze + 0.72, 9);
  const st = mola(t, M.setas, 9);
  return (
    <Cena
      cam={cam}
      sobre={<Quesito x={topo.x} y={topo.y + 8 - QUESITO.pes * esc} escala={esc} vista="Q" expr="triunfante" bD={[-7 - 143 * sobe - 12 * tira, -6 - 24 * sobe + 12 * tira]} gorro={{ dx: 30 * tira, dy: -78 * tira, rot: 18 * tira }} pompom={-30 * tira} />}
    >
      <TerraCorteNanquim
        raio={RT}
        nucleo={mola(t, M.acende, 8)}
        pulso={1 + 0.18 * (pulso(t, M.acende, 0.4) + pulso(t, M.segundos, 0.4))}
        setas={st > 0 ? [{ x: -0.2, y: 0.72, tam: 0.14 * st }, { x: 0.2, y: 0.72, tam: 0.14 * st }] : []}
      />
    </Cena>
  );
};

// ---------------- cronômetro 42:00 → 38:11 (por cima do papel; p21–p23) ----------------
export const CamadaCronometro: React.FC = () => {
  const t = useT(), pronto = useFontesProntas();
  if (!pronto || t < PLANOS.p21 || t >= PLANOS.p24) return null;
  const grande = t < PLANOS.p23;
  const tam = grande ? 150 : 84, cx = grande ? 500 : 798, y = grande ? 290 : 450;
  const est = { fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: tam } as const;
  const cel = Math.max(...("0123456789".split("").map((d) => measureText({ text: d, ...est, validateFontIsLoaded: true }).width)));
  const w = 4 * cel + measureText({ text: ":", ...est }).width + 52, h = tam * 1.1 + 20;
  const x0 = cx - w / 2, x1 = cx + w / 2, y1 = y + h;
  const e = punch(t, M.sao);
  const tique = t < M.sao ? Math.sin(Math.max(0, t - PLANOS.p21 - 0.12) * Math.PI * 4) * 0.7 : 0;
  const treme = pulso(t, M.minutos, 0.45);
  const racha = (pts: Pt[], t0: number, seed: string, wd = 9) => (t < M.sao ? <Traco pts={pts} w={wd} seed={seed} progresso={rampa(t, t0, t0 + 0.22, (q) => q)} ponta={[0.03, 0.5]} /> : null);
  const moldura: Pt[] = [[x0 - 6, y - 6], [cx, y - 9], [x1 + 6, y - 6], [x1 + 8, (y + y1) / 2], [x1 + 6, y1 + 6], [cx, y1 + 9], [x0 - 6, y1 + 6], [x0 - 8, (y + y1) / 2]];
  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: `${cx}px ${y + h / 2}px`, transform: `scale(${e}) rotate(${tique + Math.sin(t * 60) * 1.2 * treme}deg) translate(${Math.sin(t * 47) * 7 * treme}px, 0px)` }}>
      <Cronometro inicio="42:00" fim="38:11" de={0} a={1} marcas={[{ t: PLANOS.p21, valor: "42:00" }, { t: M.sao - 0.067, valor: "42:00" }, { t: M.sao - 0.002, valor: "38:11" }]} posicao={{ x: cx, y }} tamanho={tam} cor={N.tinta} fundo={N.papel} contornoPx={0} raio={6} fonte={FONTE_NANQUIM} peso={700} />
      <Svg>
        <Traco pts={moldura} w={grande ? 8 : 6} seed="moldura" fechado suave={false} />
        {grande ? (
          <>
            {racha([[x0 + 40, y - 8], [x0 + 95, y + 60], [x0 + 70, y + 110], [x0 + 130, y1 + 8]], M.racha1, "r1")}
            {racha([[x1 - 30, y - 8], [x1 - 100, y + 50], [x1 - 60, y + 100], [x1 - 120, y + 150], [x1 - 90, y1 + 8]], M.racha2, "r2")}
            {racha([[x0 + 95, y + 60], [x0 + 170, y + 40], [x0 + 215, y + 75]], M.racha2 + 0.1, "r2b", 6)}
            {racha([[x0 - 8, y + 95], [x0 + 70, y + 110], [cx - 20, y + 90], [cx + 40, y + 130], [x1 - 60, y + 100], [x1 + 8, y + 120]], M.minutos, "r3", 10)}
            {t >= M.sao && t < M.sao + 0.5
              ? Array.from({ length: 10 }, (_, k) => {
                  const a = (k / 10) * Math.PI * 2, u = (t - M.sao) / 0.5, r0 = w * 0.62 + 70 * EASE_OUT_EXPO(u);
                  return <Traco key={k} pts={[[cx + Math.cos(a) * r0, y + h / 2 + Math.sin(a) * r0 * 0.6], [cx + Math.cos(a) * (r0 + 70), y + h / 2 + Math.sin(a) * (r0 + 70) * 0.6]]} w={10} seed={`b${k}`} ponta={[0.1, 0.6]} opacidade={1 - u} />;
                })
              : null}
            {t >= M.trinta
              ? Array.from({ length: 8 }, (_, k) => {
                  const dt = t - M.trinta, xk = x0 + 30 + (k * (w - 60)) / 7, yk = y1 + 10 + 700 * dt * dt + 30 * dt * k;
                  return <Traco key={k} pts={[[xk, yk], [xk + 14 * Math.sin(k + dt * 9), yk + 38]]} w={8} seed={`caco${k}`} opacidade={Math.max(0, 1 - dt / 0.6)} />;
                })
              : null}
          </>
        ) : null}
      </Svg>
    </div>
  );
};

// ---------------- capa: Seu Quesito espantado na boca do túnel 3D ----------------
export const CenaCapa: React.FC = () => (
  <Cena cam={{ pos: [0.3, 0.2, 10], alvo: [0, 0, -30], fov: 34, rolagem: 0.08 }} fundo={CROSTA.corFundo} sobre={<><NoCentro expr="espantado" escala={1.05} y={1150} pose={{ ...CAINDO, ...voo(0.3, 1.1) }} /><Riscos t={0.2} t0={0} forca={1.5} /></>}>
    <TunelNanquim avanco={1.4} {...MANTO} corFundo={N.tintaS} />
  </Cena>
);
