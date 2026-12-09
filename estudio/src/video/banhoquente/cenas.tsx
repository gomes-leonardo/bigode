// Cenas S01–S09 do Short "banho quente" (60 fps). O 3D (box, chuveiro, água, vapor, pele) é Three.js do kit banho; o
// Palito é recorte 2D por cima. Cada plano é uma função do quadro f do vídeo (a S01 aceita f negativo: o fim da S17
// mostra a S01 em f − 2610, então o último quadro emenda no quadro 0 com tudo em fase).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { PalitoG } from "../../kit/Palito";
import { projetar, type Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { COR, CenaB, G, Inst, bola, c01, lente, m3, mat, mix, orbita, std } from "../../kit/banho/base";
import { Escorre, Jato, Vapor, matGotaVidro } from "../../kit/banho/agua";
import { Box, CHUV, Chuveiro, Mostrador, ParedeAzulejo } from "../../kit/banho/box";
import { CORTE, Flocos, PELE_R, PeleCorte, PeleMacro, Tapete } from "../../kit/banho/pele";
import { Banheiro } from "../../kit/banho/props";
import { GotaRosto, Interrog, Mao, Riscos, Rotulos, Seta, Svg, VaporLente, Visto, Cadeado, vis, ent, type Tom } from "./desenho";
import { CABECA, DUVIDA, E1, E1X, E3, FECHADO, HIP, OBST_CABECA, P_OMBROS, P_RELAX, PRAZER, PalMundo, RELAX, eco, lin, mixE, mixPoseB, mola, pulso, sua, tr, useP } from "./comum";
import { B, FPS, kTrans } from "./tempo";

type L = [number, string, Tom, number][];

// =====================================================================================================================
// S01 — close extremo do Palito (E1 PELANDO-COÇANDO) + chuveiro 3D no canto de cima à esquerda jorrando NA FRENTE do rosto
// =====================================================================================================================
export const CAM01: Cam = { pos: [0, 1.5, 1.0], alvo: [0, 1.5, -1], fov: 50 };
const CH01: { cab: Vec3; dir: Vec3 } = { cab: [-0.3, 1.74, -0.35], dir: [0.15, -0.45, 0.88] };
const JATO01 = { cab: CH01.cab, dir: CH01.dir, n: 1700, quente: 1, chao: -2, vel: 2.3, abre: 1.3, zc: 0 } as const;
/** o rosto do quadro 0 (D = 1150 px, centro (540, 1000)) num quadro qualquer f (pode ser negativo) */
export const ROSTO = { x: 540, y: 1000, D: 1150 } as const;
const Rosto01: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS, b = B.s01, { x, y, D } = ROSTO;
  // antes do quadro 0 (fim da S17): olhos fechados até −0,40 s, abrindo em E1 em 14 quadros
  const base = t < 0 ? mixE(FECHADO, E1, tr(t, -0.4, 14)) : mixE(E1, E1X, tr(t, b.vermelha, 14));
  const pele = t < 0 ? 0.55 + 0.25 * (1 - tr(t, -0.4, 14)) : 0.55 + 0.3 * tr(t, b.vermelha, 14);
  // coçar: o punho faz um vai-e-vem curto (período 0,2 s) na bochecha direita
  const coca = Math.sin((2 * Math.PI * t) / 0.2), px = 905 + 9 * coca, py = 1205 + 6 * Math.cos((2 * Math.PI * t) / 0.2);
  // gotas: duas já escorrendo no quadro 0 (A e B), a terceira cai do tufo em 0,40 s
  const gA = 690 + 95 * t, gB = 820 + 70 * t, gC = t < b.gota ? -1 : 560 + 260 * Math.min(1, (t - b.gota) / 0.9);
  return (<Svg>
    <PalitoG x={x} y={y} D={D} ancora="cabeca" corpo={false} expr={base} t={t} pele={pele} tufoMolhado={1} semente={3} />
    <GotaRosto x={205} y={gA} s={34} rastro={Math.min(160, 120 + 95 * t)} />
    <GotaRosto x={882} y={gB} s={30} rastro={Math.min(150, 100 + 70 * t)} />
    {gC > 0 ? <GotaRosto x={565} y={gC} s={30} rastro={Math.min(120, gC - 560)} o={vis(t, b.gota, 3)} /> : null}
    <Riscos x={985} y={1080} k={t < b.riscos ? 0 : ent(t, b.riscos, 5)} s={1.25} lado={1} rot={-28} />
    <Mao de={[1250, 1990]} a={[px, py]} forma="punho" traco={62} punho={124} />
  </Svg>);
};
const Fundo01: React.FC<{ f: number; lado: "tras" | "frente" }> = ({ f, lado }) => (
  <CenaB cam={CAM01} alvo={[0, 1.5, -0.6]} area={2.5} transparente={lado === "frente"} chave={1.05} near={0.05}>
    {lado === "tras" ? (<>
      <ParedeAzulejo p={[0, 1.5, -1.2]} w={3.2} h={4} />
      <Chuveiro cab={CH01.cab} dir={CH01.dir} quente={1} zParede={-1.2} />
      <Vapor f={f} cam={CAM01} c={[0.1, 1.4, -0.7]} tam={[2.2, 2.4, 0.8]} n={24} dens={0.95} />
    </>) : null}
    <Jato f={f} {...JATO01} lado={lado} herois={lado === "tras" ? 40 : 0} respingos={0} />
  </CenaB>
);
/** a S01 inteira num quadro f (pode ser negativo); `semTexto` = sem rótulo (o gancho é do Video) */
export const S01Cena: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS, s = 1 + 0.06 * c01(t / 1.7);
  return (<AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "540px 1000px" }}>
    <Fundo01 f={f} lado="tras" />
    <Rosto01 f={f} />
    <Fundo01 f={f} lado="frente" />
  </AbsoluteFill>);
};
export const S01: React.FC = () => { const { f } = useP(1); return <S01Cena f={f} />; };

// =====================================================================================================================
// S02 — o chuveiro em close (50 mm, cabeça ≥ 45% da altura) → T1: órbita 100° + recuo de 4 m até o box com o Palito longe
// =====================================================================================================================
const H = CHUV.cab, ALVO_BOX: Vec3 = [0, 1.05, 0.05];
const DIAL02: Vec3 = [0.0, H[1] + 0.12, H[2] - 0.115];
const cam02 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T1", f), d0 = 0.05 * lin(t, B.s02.registro - 0.1, B.s02.t1), d1 = 0.03 * lin(t, B.s02.fimT1, B.s03.gotas);
  const yaw = mix(0.05 + d0, 0.1 + 1.745, k) + d1, dist = mix(0.55, 4.55, k), el = mix(0.2, 0.1, k) + 0.25 * Math.sin(Math.PI * k); // começa por cima do chuveiro: a câmera não atravessa a cabeça do Palito
  return orbita(m3(H, ALVO_BOX, k), dist, yaw, el, lente(50));
};
export const S02: React.FC = () => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f);
  const reg = mola(t, b.registro, 0.5), anel = lin(t, b.registro, b.registro + 8 / FPS), grosso = sua(t, b.engrossa, b.engrossa + 0.3);
  const ePal = t < b.duvida ? mixE(RELAX, PRAZER, tr(t, b.palito, 16)) : mixE(PRAZER, DUVIDA, tr(t, b.duvida, 14));
  const pose = mixPoseB(P_RELAX, P_OMBROS, tr(t, b.palito, 16));
  const vlente = pulso(t, b.t1 - 0.05, 0.5);
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 1.2, 0]} area={2.2} near={0.02}>
      <Box cam={cam} fora />
      <Banheiro />
      <Chuveiro quente={anel} />
      <mesh position={[DIAL02[0], DIAL02[1] - 0.02, DIAL02[2] + 0.015]} geometry={G("haste02", () => new THREE.CylinderGeometry(0.008, 0.008, 0.07, 10))} material={std(COR.ocreM, 0.3, 0.6)} />
      <Mostrador p={DIAL02} r={0.045} rot={[0.62, 0, 0]} agulha={mix(0.32, 1, reg)} anel={anel} />
      <Jato f={f} cab={CHUV.cab} dir={CHUV.dir} furos={Math.round(mix(12, 60, grosso))} quente={1} obst={OBST_CABECA} />
      <Vapor f={f} cam={cam} c={[0, 1.55, -0.05]} tam={[1.3, 1.6, 1.0]} n={28} dens={mix(0.45, 1, grosso)} />
    </CenaB>
    <PalMundo cam={cam} expr={ePal} pose={pose} t={t} pele={0.25} minAlt={380} nome="S02" semente={2} />
    <VaporLente k={vlente} x={mix(980, 120, lin(t, b.t1 - 0.05, b.t1 + 0.45))} />
    <Rotulos t={t} lista={[[b.texto, "QUASE PELANDO", "coral", 330], [b.texto2, "PARECE ÓTIMO", "mentaF", 330]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — pele em macro (85 mm a 15 cm): gotas quentes batem e escorrem, a pele esquenta → T2: mergulho numa gota
// =====================================================================================================================
const GOTA03: Vec3 = [0.0035, -0.008, PELE_R + 0.0012];
const cam03 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T2", f), base: Cam = { pos: [0.004 - 0.003 * lin(t, 5.0, 6.4), 0.002, PELE_R + 0.15 - 0.01 * lin(t, 5.0, 6.4)], alvo: [0, 0, PELE_R], fov: lente(85) };
  const fim: Cam = { pos: [GOTA03[0], GOTA03[1], GOTA03[2] + 0.0062], alvo: GOTA03, fov: 34 };
  const kk = k * k; return { pos: m3(base.pos, fim.pos, kk), alvo: m3(base.alvo, fim.alvo, k), fov: mix(base.fov!, fim.fov!, k) };
};
const GotaAlvo: React.FC = () => <mesh position={GOTA03} scale={[0.0042, 0.0046, 0.0022]} geometry={bola(40)} material={matGotaVidro()} />;
export const S03: React.FC = () => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f), chuva = lin(t, b.gotas - 0.05, b.gotas + 0.05);
  const interK = t < b.interr ? 0 : mola(t, b.interr, 0.55), interO = vis(t, b.interr, 3) * (1 - lin(t, b.mergulho, b.mergulho + 8 / FPS));
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0, PELE_R]} area={0.12} near={0.0006} far={3} fundo="#2B1D14">
      <ParedeAzulejo p={[0, 0, -0.25]} w={0.9} h={1.2} />
      <PeleMacro rot={[0, 0, 0.22]} rosa={sua(t, b.esquenta, b.esquenta + 0.45)} suave={0.6 * sua(t, b.esquenta, b.esquenta + 0.45)} />
      <GotaAlvo />
      <Escorre t={t} o={[-0.024, 0.035, PELE_R]} u={[1, 0, 0]} d={[0, -1, 0]} n={[0, 0, 1]} w={0.048} h={0.07} q={9} r={0.0024} semente={3} />
      <Escorre t={t} o={[-0.024, 0.035, PELE_R]} u={[1, 0, 0]} d={[0, -1, 0]} n={[0, 0, 1]} w={0.048} h={0.07} q={8} r={0.002} semente={9} vel={1.4} a={chuva} />
      <Jato f={f} cab={[0.002, 0.09, 0.085]} dir={[0, -1, -0.3]} n={60} vel={0.9} abre={4} escFio={0.12} herois={14} respingos={60} obst={{ c: [0, 0, -0.5], r: 0.5 + PELE_R }} chao={-1} a={chuva} />
    </CenaB>
    <Svg><Interrog x={560} y={930} s={760 * (0.2 + 0.8 * interK)} o={interO} rot={-6} /></Svg>
    <Rotulos t={t} lista={[[b.texto, "ESTRAGA SUA PELE?", "coral", 330]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — o corte da pele (lado, 50 mm, dolly lento esquerda→direita): a gota abre, capinha de óleo segura a água
// =====================================================================================================================
const cam04 = (u: number, x0 = -0.2, x1 = 0.2): Cam => orbita([mix(x0, x1, u), 0.62, CORTE.d / 2], 3.0, 0, 0.1, lente(50));
const MeiaGota: React.FC<{ lado: 1 | -1; p: Vec3; abre: number }> = ({ lado, p, abre }) => (
  <mesh position={[p[0] + lado * 1.9 * abre, p[1], p[2]]} rotation={[0, 0, lado > 0 ? -Math.PI / 2 : Math.PI / 2]} scale={[0.9, 0.95, 0.5]} geometry={G("meiaGota", () => new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2))} material={matGotaVidro()} />
);
const fundoCorte = <ParedeAzulejo p={[0, 0.8, -1.6]} w={8} h={5} />;
export const S04: React.FC = () => {
  const { f, t, u } = useP(4), b = B.s04, cam = cam04(u), abre = ent(t, b.abre, 16);
  const yTop = CORTE.h1 + CORTE.h2 + CORTE.h3;
  const sheet = projetar(cam, [-0.5, yTop + 0.02, CORTE.d / 2]), meio = projetar(cam, [0.15, yTop + 0.25, CORTE.d / 2]);
  const gq = Math.max(0, (t - (b.gota - 0.3)) / 0.3), gy = yTop + 1.6 - 1.6 * gq * gq;
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.6, 0]} area={1.6} near={0.05} fundo="#24180F">
      {fundoCorte}
      <PeleCorte f={f} t={t} brilho={lin(t, b.brilho, b.brilho + 0.7)} brilhoF={0.55 * pulso(t, b.brilho, 0.8)} pulso={t > b.seta ? Math.sin((2 * Math.PI * (t - b.seta)) / 0.6) ** 2 : 0} treme={eco(t, b.gota, 0.7)} />
      {abre < 0.999 ? <><MeiaGota lado={-1} p={[cam.alvo[0], 0.62, 2.0]} abre={abre} /><MeiaGota lado={1} p={[cam.alvo[0], 0.62, 2.0]} abre={abre} /></> : null}
      {t > b.gota - 0.3 && gq < 1 ? <mesh position={[0.25, gy, 0.1]} scale={[0.05, 0.065, 0.05]} geometry={bola(24)} material={mat("gotaQ", () => new THREE.MeshPhysicalMaterial({ color: COR.coralL, roughness: 0.05, clearcoat: 1, transmission: 0.6, thickness: 0.05, ior: 1.33 }))} /> : null}
    </CenaB>
    <Svg>
      {t >= b.seta ? <Seta x0={sheet.x - 220} y0={sheet.y - 300} x1={sheet.x - 20} y1={sheet.y - 40} e={34} cor={COR.oleo} o={vis(t, b.seta, 4)} /> : null}
      {t >= b.cadeado ? <Cadeado x={meio.x} y={meio.y} s={130 * (0.85 + 0.15 * mola(t, b.cadeado, 0.5))} k={ent(t, b.cadeado + 0.1, 10)} o={vis(t, b.cadeado, 4)} /> : null}
    </Svg>
    <Rotulos t={t} lista={[[b.texto, "CAPINHA DE ÓLEO", "oleo", 360], [b.texto2, "SEGURA A ÁGUA", "ceu", 360]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — de cima a 20°: chuva quente no tapete de óleo, buracos, encolhe 40%, bolinhas escorrem, vira renda, anel coral
// =====================================================================================================================
const BOLAS = Array.from({ length: 14 }, (_, i) => { const a = i * 2.4 + 0.3, r = 0.12 + 0.28 * ((i * 0.37) % 1); return [Math.cos(a) * r, Math.sin(a) * r] as [number, number]; });
export const S05: React.FC = () => {
  const { f, t, u } = useP(5), b = B.s05, cam = orbita([0, 0.15, 0.05], 2.5, 0.25 + 0.12 * u, (70 * Math.PI) / 180, lente(50));
  const chuva = lin(t, b.chuva, b.chuva + 6 / FPS), bur = 0.35 * sua(t, b.buracos, b.buracos + 0.5) + 0.65 * sua(t, b.renda, b.renda + 0.9);
  const esc = 0.95 * mix(1, 0.6, sua(t, b.encolhe, b.encolhe + 0.45)), aK = t < b.anel ? 0 : mola(t, b.anel, 0.45);
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.15, 0]} area={1.5} near={0.05} fundo="#24180F">
      <ParedeAzulejo p={[0, -0.32, 0]} w={7} h={7} rot={[-Math.PI / 2, 0, 0]} />
      <mesh position={[0, 0, 0]} geometry={G("laje", () => new RoundedBoxGeometry(2.6, 0.3, 2.6, 4, 0.06))} material={mat("lajeM2", () => new THREE.MeshStandardMaterial({ color: "#A9805C", roughness: 0.8 }))} receiveShadow castShadow />
      <Tapete t={t} buracos={bur} escala={esc} brilho={lin(t, b.chuva, b.chuva + 1.2)} p={[0, 0.157, 0]} />
      <Inst g={bola(18)} m={mat("bolaOleo", () => new THREE.MeshPhysicalMaterial({ color: COR.oleo, roughness: 0.1, clearcoat: 1 }))} n={14} sombra f={(i, o) => {
        const nasce = ent(t, b.buracos + i * 0.03, 10), [bx, bz] = BOLAS[i], rola = t < b.escorrem ? 0 : (t - b.escorrem - (i % 5) * 0.05) * 1.1, rr = Math.max(0, rola), d = Math.hypot(bx, bz) || 1;
        const x = bx * esc + (bx / d) * rr * rr * 1.2, z = bz * esc + (bz / d) * rr * rr * 1.2, fora = Math.max(Math.abs(x), Math.abs(z)) > 1.3, y = 0.17 + (fora ? -2 * (Math.max(Math.abs(x), Math.abs(z)) - 1.3) : 0);
        const r = 0.035 * nasce; o.position.set(x, y, z); o.scale.set(r, r, r);
      }} />
      <Jato f={f} cab={[0.05, 2.6, 0.1]} dir={[0, -1, 0.02]} n={380} vel={1.2} abre={7} quente={1} chao={0.158} herois={10} respingos={160} a={chuva} />
      <Vapor f={f} cam={cam} c={[0, 0.5, 0]} tam={[1.2, 0.8, 1.2]} n={22} dens={0.9 * sua(t, b.renda, b.renda + 0.5)} />
      {aK > 0.01 ? <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={esc * (0.78 + 0.08 * (1 - c01(aK)))} geometry={G("anelC", () => new THREE.TorusGeometry(1, 0.022, 10, 90))} material={mat("anelCM", () => new THREE.MeshBasicMaterial({ color: COR.coral }))} /> : null}
    </CenaB>
    <Rotulos t={t} lista={[[b.texto, "ÁGUA MUITO QUENTE", "coral", 330], [b.texto2, "TIRA O ÓLEO", "claro", 330]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — corte em 3/4: 3 falhas na capinha, a água sobe em fila e escapa, o bloco perde altura e fica fosco
// =====================================================================================================================
export const S06: React.FC = () => {
  const { f, t, u } = useP(6), b = B.s06, cam = orbita([0.05, 0.62, 0.2], 3.25, 0.42 + 0.1 * u, 0.2, lente(50));
  const perde = sua(t, b.perde, b.perde + 0.5), sobe = sua(t, b.sobem, b.sobem + 1.6);
  const yTop = CORTE.h1 + (CORTE.h2 + CORTE.h3) * (0.85 + 0.15 * (1 - perde));
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0.6, 0]} area={1.6} near={0.05} fundo="#24180F">
      {fundoCorte}
      <PeleCorte f={f} t={t} falhas={ent(t, b.falhas, 14)} sobe={sobe} altura={1 - perde} fosco={perde} oleo={1 - 0.45 * lin(t, b.texto, b.texto + 0.4)} />
    </CenaB>
    <Svg>{[-0.42, 0.05, 0.5].map((x, i) => { const p = projetar(cam, [x, yTop + 0.12, CORTE.d / 2]), k = ent(t, b.setas + i * 0.06, 10); return t < b.setas ? null : <Seta key={i} x0={p.x} y0={p.y - 20} x1={p.x} y1={p.y - 20 - 170 * k} e={30} o={vis(t, b.setas + i * 0.06, 4)} />; })}</Svg>
    <Rotulos t={t} lista={[[b.texto, "SEM A CAPINHA", "coral", 340]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — pele seca em macro (85 mm, dolly lateral): fica fosca, racha (coral), repuxa, a mão coça
// =====================================================================================================================
export const S07: React.FC = () => {
  const { t, u } = useP(7), b = B.s07, cam: Cam = { pos: [-0.012 + 0.024 * u, 0.002, PELE_R + 0.15], alvo: [-0.006 + 0.012 * u, 0, PELE_R], fov: lente(85) };
  const coca = t < b.mao ? 0 : 1, mx = 700 + 14 * Math.sin((2 * Math.PI * (t - b.mao)) / 0.18), my = 1010 + 10 * Math.cos((2 * Math.PI * (t - b.mao)) / 0.18);
  const entra = ent(t, b.mao - 0.12, 10);
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0, PELE_R]} area={0.12} near={0.003} far={3} fundo="#2B1D14">
      <ParedeAzulejo p={[0, 0, -0.25]} w={0.9} h={1.2} />
      <PeleMacro rot={[0, 0, 0.22]} rosa={0.55} suave={0.35} fosco={0.35 + 0.65 * sua(t, b.fosco, b.fosco + 0.35)} rachas={sua(t, b.rachaduras, b.rachaduras + 0.8)} repuxa={sua(t, b.repuxa, b.repuxa + 0.5)} />
    </CenaB>
    <Svg>
      {coca ? <Riscos x={640} y={860} k={ent(t, b.mao, 5)} s={1.1} lado={-1} rot={20} /> : null}
      {entra > 0.01 ? <Mao de={[1180, 1500]} a={[mix(1150, mx, entra), mix(1450, my, entra)]} forma="punho" /> : null}
    </Svg>
    <Rotulos t={t} lista={[[b.texto, "SECA", "claro", 330], [b.texto2, "REPUXANDO", "claro", 330], [b.texto3, "COÇANDO", "coral", 330]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — manchas que juntam numa placa vermelha, bordas levantam, flocos soltam; a câmera acompanha um floco
// =====================================================================================================================
const PLACA: Vec3 = [0, -0.0027, PELE_R];
export const S08: React.FC = () => {
  const { t, u } = useP(8), b = B.s08, segue = sua(t, b.mais, b.mais + 0.5), cai = Math.max(0, t - b.flocos);
  const fy = -0.03 * Math.max(0, t - b.mais) ** 2 * 1.6;
  const cam: Cam = { pos: [0.007 - 0.014 * u, 0.004 + fy * segue, PELE_R + 0.15 - 0.012 * u + 0.012 * segue], alvo: [0.002 - 0.004 * u, -0.002 + fy * segue, PELE_R], fov: lente(85) }; // dolly lateral contínuo: nunca parado
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 0, PELE_R]} area={0.12} near={0.003} far={3} fundo="#2B1D14">
      <ParedeAzulejo p={[0, 0, -0.25]} w={0.9} h={1.2} />
      <PeleMacro rot={[0, 0, 0]} rosa={0.6} fosco={0.7} rachas={0.5} m3={sua(t, b.manchas, b.manchas + 0.3) * (1 - 0.5 * sua(t, b.juntam, b.juntam + 0.4))} placa={sua(t, b.juntam, b.juntam + 0.45)} />
      <Flocos levanta={sua(t, b.bordas, b.bordas + 0.4)} cai={cai} centro={PLACA} raio={0.012} q={(t < b.mais ? 1 : 1.6) * 0.6} esc={0.55} n={40} />
    </CenaB>
    <Rotulos t={t} lista={[[b.texto, "VERMELHA", "coral", 330], [b.texto2, "DESCAMA", "claro", 330]] as L} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — o box inteiro, Palito de costas (≥ 420 px) → T3: órbita de 180° por fora do box até a frente; troca de pose
// escondida atrás de uma nuvem de vapor que cruza a lente (22,45–22,65 s)
// =====================================================================================================================
const cam09 = (f: number): Cam => { const k = kTrans("T3", f); return orbita([0, 1.05, 0.05], 5.6, Math.PI * (1 - k) + 0.12 * (1 - k) * 0, mix(0.1, 0.07, k), lente(45)); };
export const S09: React.FC = () => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f), troca = t >= 22.55;
  const vk = lin(t, 22.3, 22.45) * (1 - lin(t, 22.65, 22.85));
  const manchas = sua(t, b.manchas, b.manchas + 0.35), bracos = sua(t, b.bracos, b.bracos + 0.35), onda = lin(t, b.onda, b.onda + 0.55);
  const coca = t >= b.frente;
  return (<AbsoluteFill>
    <CenaB cam={cam} alvo={[0, 1.1, 0]} area={2.4} near={0.05} chave={1}>
      <Box cam={cam} fora />
      <Chuveiro quente={1} />
      <Jato f={f} cab={CHUV.cab} dir={CHUV.dir} quente={1} obst={OBST_CABECA} />
      <Vapor f={f} cam={cam} c={[0, 1.6, 0]} tam={[1.4, 1.6, 1.2]} n={28} dens={1} />
    </CenaB>
    <PalMundo cam={cam} t={t} costas={!troca} expr={troca ? mixE(E3, E3, 1) : E3} pele={0.35 + 0.4 * manchas} minAlt={420} nome="S09" semente={5}
      alvoD={coca ? [-0.42 + 0.04 * Math.sin(t * 30), 1.05] : undefined} punho={coca ? "D" : ""} cotD={1}
      filhos={(x, y, D) => (<g>
        {[0.3, 0.55, 0.8].map((q, i) => <circle key={i} cx={x + (i - 1) * 0.04 * D} cy={y - q * 0.7 * D} r={0.07 * D} fill={COR.coral} opacity={0.55 * manchas} />)}
        {[-1, 1].map((s) => <circle key={s} cx={x + s * 0.2 * D} cy={y - 0.45 * D} r={0.07 * D} fill={COR.coral} opacity={0.6 * bracos} />)}
        {onda > 0 && onda < 1 ? <ellipse cx={x} cy={y - 1.7 * D + onda * 2.5 * D} rx={0.62 * D} ry={0.13 * D} fill="none" stroke={COR.coral} strokeWidth={0.06 * D} opacity={Math.sin(Math.PI * onda) * 0.9} /> : null}
      </g>)} />
    <VaporLente k={vk} x={mix(760, 380, lin(t, 22.3, 22.85))} y={900} s={0.95} />
    <Rotulos t={t} lista={[[b.texto, "PELE SENSÍVEL", "coral", 320], [b.texto2, "PIORA", "coral", 320]] as L} />
  </AbsoluteFill>);
};
export { CABECA, HIP, PRAZER, Visto };
export const CAMS_TRANS = { T1: cam02, T2: cam03, T3: cam09 };
