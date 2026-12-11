// Cenas S01–S11 do Short "dormir de lado" (60 fps) + o ROSTO do loop (S01 e o fim da S22 são a mesma cena: a S22 mostra o
// rosto em τ = f − 2879, então o último quadro é o quadro 0). O 3D é Three.js do kit sono; o Palito é recorte 2D.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, lente, m3, mix } from "../../kit/banho/base";
import { CAB_CAMA, CS, Calendario, Colchao, BonecoVidro, CenaNoite, DW, Halo3D, PER, PalcoNoite, QUARTO, Quarto, Travesseiro, ZVidro, caixa, onda, std, type PoseBoneco } from "../../kit/sono/base";
import { Bandeja, CAB_RATO, CerebroLimpo, CorteTronco, Interrogacao, Ombro, Rato, Seis, SetaPressao, Tronco, Visto3D, XCoral } from "../../kit/sono/props";
import { GotaRosto, Halo, Rotulos, Svg, type Tom } from "./desenho";
import { CALMO, E1, E1X, E2, MAO_SOB, POSE_LADO, POSE_SENTADO, PalCama, lin, mixE, mixPoseB, mola, pulso, sst, sua, tr, tremor, useP } from "./comum";
import { B, DURACAO, FPS, bezTrans, deriva, kTrans } from "./tempo";

export type L = [number, string, Tom, number][];
const PI = Math.PI;
/** câmera olhando de `pos` para `alvo` com lente de `mm` */
export const camMM = (pos: Vec3, alvo: Vec3, mm: number, rol = 0): Cam => ({ pos, alvo, fov: lente(mm), rolagem: rol });
/** avança a câmera `k` (fração da distância) na direção do alvo (dolly-in) */
export const avanca = (c: Cam, k: number): Cam => ({ ...c, pos: m3(c.pos, c.alvo, k) });
/** deriva lenta e viva da câmera (períodos que dividem 2880): amplitude em m */
export const vivo = (c: Cam, t: number, a = 0.01): Cam => ({ ...c, pos: [c.pos[0] + a * onda(t, PER.p240), c.pos[1] + 0.6 * a * onda(t, PER.p160, 1), c.pos[2]] });
/** posição de câmera em órbita esférica em volta de `centro` (yaw 0 = do lado +z; el + = de cima) */
export const esf = (centro: Vec3, r: number, yaw: number, el: number): Vec3 => [centro[0] + r * Math.sin(yaw) * Math.cos(el), centro[1] + r * Math.sin(el), centro[2] + r * Math.cos(yaw) * Math.cos(el)];
const Y_TXT = 340;

// =====================================================================================================================
// O ROSTO (S01 e fim da S22): close do Palito DEITADO DE LADO no travesseiro em E1 ACORDADO DOLORIDO; atrás, o quarto
// desfocado (lua azul-céu na janela, relógio de cabeceira); o travesseiro e o ZZ numa camada nítida; brilho coral no ombro
// =====================================================================================================================
const H = CAB_CAMA;
const F35 = 960 / Math.tan((17.5 * PI) / 180);
const D_C = 1110, PPU_C = D_C / DW, XC = 395, YC = 1000;
/** câmera do close: a cabeça (0,5 m) projeta com 1110 px, centro em (395, 1000) */
export const CAMC: Cam = { pos: [H[0] + (540 - XC) / PPU_C, H[1] + (YC - 960) / PPU_C, H[2] + F35 / PPU_C], alvo: [H[0] + (540 - XC) / PPU_C, H[1] + (YC - 960) / PPU_C, H[2]], fov: 35 };
/** câmera do plano aberto do começo da S22 (o quarto, longe do abajur) */
export const CAMW: Cam = { pos: [0.3, 1.62, 2.75], alvo: [-0.32, 0.72, -0.05], fov: lente(35) };
/** quadro em que o push-in (T6) chega no close */
export const F_CONV = 2870;
const DIR_W = (() => { const d = CAMC.pos.map((v, i) => v - CAMW.pos[i]) as Vec3, L = Math.hypot(...d); return { d: d.map((v) => v / L) as Vec3, L }; })();
const DRIFT22 = (t: number) => deriva(t, 46.2, 46.5, 46.8, 1.0);
/** progresso 0→1 do caminho W→C (deriva + T6) */
export const kRosto = (f: number) => c01((DRIFT22(f / FPS) + (DIR_W.L - DRIFT22(48)) * kTrans("T6", f, F_CONV)) / DIR_W.L);
export const camRosto = (f: number): Cam => {
  const dd = kRosto(f) * DIR_W.L, k = kRosto(f);
  return { pos: [CAMW.pos[0] + DIR_W.d[0] * dd, CAMW.pos[1] + DIR_W.d[1] * dd, CAMW.pos[2] + DIR_W.d[2] * dd], alvo: m3(CAMW.alvo, CAMC.alvo, Math.pow(k, 0.7)), fov: mix(CAMW.fov!, CAMC.fov!, k) };
};
/** alvo da mão de cima: no ombro de baixo (em D, relativo ao centro da cabeça, antes de girar) */
const MAO_OMBRO: [number, number] = [-0.16, 0.6], MAO_CORPO: [number, number] = [0.12, 1.34];
/** fase periódica (períodos que dividem 2880) do brilho coral do ombro */
const brilhoOmbro = (tau: number) => 0.82 + 0.18 * Math.cos((2 * PI * tau) / 48);
export const RostoCena: React.FC<{ f: number }> = ({ f }) => {
  const s22 = f > 200, tau = s22 ? f - (DURACAO - 1) : f, t = tau / FPS, tg = f / FPS, b = B.s01, c = B.s22;
  const cam = s22 ? camRosto(f) : CAMC, e = s22 ? kRosto(f) : 1;
  const expr = s22 ? mixE(CALMO, E1, tr(tg, c.rosto, 16)) : mixE(E1, E1X, tr(t, b.arregala, 12));
  const aperta = s22 ? 0 : tr(t, b.aperta, 12), maoK = s22 ? tr(tg, c.rosto - 0.2, 16) : 1;
  const alvoD: [number, number] = [mix(MAO_CORPO[0], MAO_OMBRO[0] + 0.03 * aperta, maoK), mix(MAO_CORPO[1], MAO_OMBRO[1] - 0.02 * aperta, maoK)];
  const coralA = (s22 ? tr(tg, c.coral, 12) : 1) * (1 + 0.1 * aperta) * brilhoOmbro(tau);
  const blur = 14 * Math.pow(e, 1.5), push = s22 ? 1 : 1 + 0.06 * c01(tau / 101);
  const zz = s22 ? 0 : lin(t, b.relogio, b.relogio + 0.3), zzK = sst(t, b.relogio, b.relogio + 0.3) * (1 - lin(t, b.relogio + 0.15, 1.69));
  const minuto = 0.62 + (1 / 60) * sua(t, b.relogio, b.relogio + 0.17), brRel = s22 ? 0 : pulso(t, b.relogio, 0.25);
  return (<AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `${XC}px ${YC}px` }}>
    <AbsoluteFill style={{ filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
      <CenaNoite cam={cam} alvo={[-0.3, 0.6, -0.3]} area={2.2} chave={0.5} amb={0.75} rim={0.9} near={0.05} far={40}>
        <Quarto t={t} semTravesseiro vinco={{ z: 0.08, x0: -0.7, x1: 0.85, larg: 0.17, prof: 0.045 }} relogio={{ min: minuto, hora: 0.25 + minuto / 12, brilho: brRel }} />
      </CenaNoite>
    </AbsoluteFill>
    <CenaNoite cam={cam} transparente alvo={[-0.6, 0.6, 0]} chave={0.55} amb={0.8} rim={0.8} near={0.05} far={40}>
      <Travesseiro p={QUARTO.travesseiro} />
      <ZVidro p={[H[0] - 0.05 + 0.02 * zz, H[1] + 0.32 + 0.16 * zz, H[2] + 0.1]} s={0.85 + 0.3 * zz} op={zzK} k="rosto1" />
      <ZVidro p={[H[0] + 0.09 + 0.03 * zz, H[1] + 0.42 + 0.22 * zz, H[2] + 0.1]} s={0.6 + 0.25 * zz} op={zzK * 0.85} k="rosto2" />
    </CenaNoite>
    <PalCama cam={cam} cab={H} rot={-90} expr={expr} pose={POSE_LADO} alvoE={MAO_SOB} alvoD={alvoD} cotD={-1} t={t} semente={3} sombra={0} tufoMolhado={0.35} tufoPorCima
      filhos={(x, y, D) => {
        // o ombro de baixo: (pré-giro) [−0,12; 0,62] D → tela (x + 0,62 D, y + 0,12 D)
        const ox = x + 0.6 * D, oy = y + 0.14 * D, k = D / D_C;
        const pg = s22 ? -1 : lin(t, b.gota, b.gota + 0.55), gx = x - 0.1 * D, gy0 = y - 0.12 * D;
        return (<>
          <Halo x={ox - 40 * k} y={oy} r={380 * k * (0.95 + 0.05 * coralA)} cor={CS.coral} a={0.72 * coralA} />
          <Halo x={ox} y={oy} r={150 * k} cor={CS.coralL} a={0.4 * coralA} />
          {pg >= 0 ? <GotaRosto x={gx + 0.42 * D * pg ** 1.4} y={gy0 + 0.05 * D * Math.sin(PI * pg)} s={34 * k * tr(t, b.gota, 10)} rastro={0} o={1 - lin(t, 1.55, 1.69)} /> : null}
        </>);
      }} />
  </AbsoluteFill>);
};
export const S01: React.FC = () => { const { f } = useP(1); return <RostoCena f={f} />; };

// =====================================================================================================================
// S02 — o quarto de maquete visto de cima (35 mm) com o Palito inteiro deitado do mesmo lado e o vinco → T1: guindaste
// de 1,4 m + órbita de 40° até a vista de cima; o calendário (7 noites) entra pela borda e as folhas viram uma a uma
// =====================================================================================================================
const C02a: Vec3 = [-0.25, 0.5, 0.0], C02b: Vec3 = [0.0, 0.5, -0.25];
const R02a = 3.3, R02b = 3.95, EL02a = (46 * PI) / 180, EL02b = (86 * PI) / 180;
const P02a = esf(C02a, R02a, 0, EL02a), P02b = esf(C02b, R02b, 0, EL02b), L02 = Math.hypot(...P02b.map((v, i) => v - P02a[i]));
const DR02 = (t: number) => deriva(t, 1.7, 2.45, 2.75, 1.65);
export const k02 = (f: number) => c01((DR02(f / FPS) + (L02 - DR02(9)) * kTrans("T1", f)) / L02);
export const cam02 = (f: number): Cam => { const k = k02(f), cen = m3(C02a, C02b, k); return { pos: esf(cen, mix(R02a, R02b, k), 0, mix(EL02a, EL02b, k)), alvo: cen, fov: lente(35) }; };
export const VINCO_A = { z: 0.08, x0: -0.7, x1: 0.85, larg: 0.17, prof: 0.045 };
const CAL02: Vec3 = [0.58, 0.62, -0.95];
export const S02: React.FC = () => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f);
  const entra = mola(t, b.entra, 0.6), dz = 0.125 * (1 - entra);
  const varre = mix(-1.1, 1.1, sua(t, b.entra, b.entra + 0.7)), luzV = Math.sin(PI * lin(t, b.entra, b.entra + 0.7));
  const ec = mola(t, b.calendario, 0.6), vira = 7 * c01((t - b.calendario - 0.05) / (63 / FPS));
  const coral = sst(t, b.vinco, b.vinco + 10 / FPS);
  const vinco = { ...VINCO_A, prof: 0.045 + 0.012 * coral, brilho: 0.55 * coral * (0.85 + 0.15 * onda(t, PER.p48)) };
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.5, 0]} area={2.4} chave={0.45} amb={0.75} rim={0.8} near={0.05} far={40}>
      <group position={[0, 0, dz]}>
        <Quarto t={t} vinco={vinco} />
      </group>
      <pointLight position={[varre, 1.4, 0.3]} color={CS.ceuL} intensity={2.2 * luzV} distance={3} decay={2} />
      <group position={[CAL02[0] + 1.4 * (1 - ec), CAL02[1], CAL02[2]]}>
        <mesh geometry={caixa(0.7, 0.1, 0.5, 0.2)} material={std(CS.madeira, 0.55)} position={[0, -0.06, 0.1]} castShadow receiveShadow />
        <Calendario p={[0, 0.0, -0.1]} s={1.3} rot={[-PI / 2 + 0.2, 0, 0]} vira={vira} coral={coral} n={8} />
      </group>
    </CenaNoite>
    <PalCama cam={cam} cab={[H[0], H[1], H[2] + dz]} rot={-90} expr={E1} pose={POSE_LADO} alvoE={MAO_SOB} alvoD={MAO_OMBRO} cotD={-1} t={t} semente={3} minAlt={420} inteiro nome="S02" sombra={0.25} />
    <Rotulos t={t} lista={[[b.texto, "SEMPRE O MESMO LADO", "ceu", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — DEZ CAMAS de maquete (grade 5 × 2) vistas de cima inclinada 25° (50 mm): 6 bonecos de vidro de lado acendem em
// manteiga; os outros 4 ficam apagados; um 6 de vidro gira sobre as camas e para
// =====================================================================================================================
const POSES03: [PoseBoneco, boolean][] = [["lado", true], ["costas", false], ["lado", true], ["lado", true], ["brucos", false], ["lado", true], ["costas", false], ["lado", true], ["brucos", false], ["lado", true]];
const MiniCama: React.FC<{ p: Vec3; k: string; pose: PoseBoneco; luz: number; giro?: number }> = ({ p, k, pose, luz, giro = 0 }) => (<group position={p}>
  <mesh geometry={caixa(1.96, 0.22, 1.04, 0.12)} material={std(CS.madeira, 0.55)} position={[0, 0.2, 0]} castShadow receiveShadow />
  <mesh geometry={caixa(0.08, 0.5, 1.08, 0.25)} material={std(CS.madeira, 0.5)} position={[-1.0, 0.4, 0]} castShadow />
  <Colchao p={[0, 0.37, 0]} chave={`m${k}`} />
  <Travesseiro p={[-0.66, 0.5, 0.02]} />
  <BonecoVidro p={[-0.02, pose === "lado" ? 0.58 : 0.54, 0.02]} s={1.45} pose={pose} giro={giro} luz={luz} k={`b${k}`} op={0.55} sombra />
</group>);
export const S03: React.FC = () => {
  const { t } = useP(3), b = B.s03;
  const cen: Vec3 = [0, 0.4, 0.1], cam0 = camMM(esf(cen, 12.4, 0, (65 * PI) / 180), cen, 50);
  const cam = vivo(avanca(cam0, 0.02 * lin(t, 4.1, 6.9) + 0.08 * sua(t, b.avanca, b.avanca + 0.8)), t, 0.03);
  let iLado = 0;
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={cen} area={5.5} chave={0.55} amb={0.8} rim={0.8} near={0.1} far={60}>
      <PalcoNoite raio={9} luz={0.6} alvo={[0, 0, 0]} />
      <pointLight position={[0, 4, 2]} intensity={14} distance={0} decay={2} color={CS.ceuL} />
      {POSES03.map(([pose, lado], i) => {
        const col = i % 2, lin_ = Math.floor(i / 2), ordem = 4 - lin_, e = mola(t, b.camas + (ordem * 2 + col) * (4 / FPS) * 0.5, 0.55);
        const j = lado ? iLado++ : -1, luz = lado ? tr(t, b.acendem + j * (5 / FPS), 10) * (0.9 + 0.1 * onda(t, PER.p96, j)) : 0;
        return <group key={i} position={[0, 0.9 * (1 - e), 0]} scale={0.6 + 0.4 * e}><MiniCama p={[(col - 0.5) * 2.12, 0, (lin_ - 2) * 1.2]} k={`c${i}`} pose={pose} luz={luz} giro={pose === "lado" ? 0 : 0} /></group>;
      })}
      <Seis p={[0, 1.6 + 0.04 * onda(t, PER.p96), 0.4]} s={2.2 * sst(t, b.seis - 0.15, b.seis + 0.05)} rotY={2 * PI * (1 - mola(t, b.seis - 0.15, 0.8, 0.7))} luz={0.5 + 0.3 * pulso(t, b.seis + 0.3, 0.4)} />
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "MAIS DE 6 EM 10", "ceu", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04/S05 — o TRONCO de vidro deitado com o estômago rosa e o ácido limão: lado DIREITO (ácido sobe) → gira 180° → lado
// ESQUERDO (ácido no fundo, boca seca e menta)
// =====================================================================================================================
const P04: Vec3 = [0.05, 0.55, 0];
export const S04: React.FC = () => {
  const { t } = useP(4), b = B.s04;
  const entra = mola(t, b.entra, 0.6), dx = 0.175 * (1 - entra);
  const cam0 = camMM([-0.2 + 0.06 * lin(t, 6.9, 9.5), 0.85, 3.7], [-0.22, 0.6, 0], 50), cam = vivo(avanca(cam0, 0.08 * sua(t, b.gota - 0.05, b.gota + 0.5)), t, 0.006);
  const bal = 0.6 * Math.sin((2 * PI * t) / PER.p96) * (0.35 + 0.65 * pulso(t, b.balanca, 0.9));
  const nivel = mix(0.16, 0.34, sst(t, b.balanca, b.balanca + 0.45));
  const esof = c01((t - b.sobe) / (30 / FPS)), esofS = esof * esof * (3 - 2 * esof);
  const gota = lin(t, b.gota, b.gota + 0.4);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={P04} area={1.2} chave={0.55} amb={0.85} rim={1} near={0.02} far={30}>
      <PalcoNoite raio={3} luz={0.9} alvo={[0, 0, 0]} />
      <group position={[dx, 0, 0]}>
        <Colchao p={[P04[0], 0.12, 0]} w={1.5} d={0.7} h={0.14} chave="s04" transl />
        <Tronco p={P04} s={1.25} giro={0} t={t} nivel={nivel} balanco={bal} esof={esofS} bordaCoral={sst(t, b.sobe, b.sobe + 0.3)} gota={gota > 0 && gota < 1 ? gota : -1} chave="s04" brilho={0.3 * pulso(t, b.entra, 0.5)} />
      </group>
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "LADO DIREITO", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};
export const S05: React.FC = () => {
  const { t } = useP(5), b = B.s05;
  const giro = PI * mola(t, b.gira, 0.7), menta = sst(t, b.gira, b.gira + 0.3);
  const cam0 = camMM([-0.75 + 0.08 * lin(t, 9.5, 11.6), 1.2, 3.0], [-0.2, 0.6, 0], 50), cam = vivo(cam0, t, 0.005);
  const bal = (0.9 * Math.sin((2 * PI * t) / PER.p48) * Math.exp(-2.2 * Math.max(0, t - b.gira)) * c01((t - b.gira) * 4)) + 0.15 * Math.sin((2 * PI * t) / PER.p96);
  const nivel = mix(0.34, 0.26, sst(t, b.desce, b.desce + 0.5));
  const vis = mola(t, b.texto2, 0.5);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={P04} area={1.2} chave={0.5} amb={0.85} rim={1} near={0.02} far={30}>
      <PalcoNoite raio={3} luz={0.9} alvo={[0, 0, 0]} cor={CS.ceuL} />
      <Colchao p={[P04[0], 0.12, 0]} w={1.5} d={0.7} h={0.14} chave="s05" transl />
      <Tronco p={P04} s={1.25} giro={giro} t={t} nivel={nivel} balanco={bal} esof={0} menta={menta} seca={sst(t, b.seca, b.seca + 0.25)} chave="s05" />
      <pointLight position={[-0.2, 1.3, 0.8]} color={CS.menta} intensity={2.5 * menta} distance={3} decay={2} />
      <Visto3D p={[0.62, 1.05, 0.1]} s={0.9 * vis} k={c01((t - b.texto2) / 0.25)} />
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "LADO ESQUERDO", "menta", Y_TXT], [b.texto2, "O ÁCIDO VOLTA MENOS", "menta", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — o RATO de vidro deitado de lado na bandeja, cérebro lilás na cabeça → T2: órbita de 45° + mergulho na cabeça até
// o cérebro, com os pontos de lixo flutuando
// =====================================================================================================================
const RATO_S = 0.8, P06: Vec3 = [0.1, 0.32, 0];
/** centro da cabeça do rato (mundo): o rato deita girando +90° em x: (x, y, z) → (x, −z, y) + (0, 0,1, 0) */
export const CAB06: Vec3 = [P06[0] + RATO_S * CAB_RATO[0], P06[1] + RATO_S * (0.1 - CAB_RATO[2]), P06[2] + RATO_S * CAB_RATO[1]];
const CER_S = 0.028;
const C06a: Vec3 = [P06[0] - 0.05, P06[1] + 0.05, 0];
export const cam06 = (f: number): Cam => {
  const t = f / FPS, k = kTrans("T2", f), yaw = -0.35 + 0.05 * lin(t, 11.6, 12.2) + (45 * PI / 180) * k;
  const r = mix(1.25, 0.075, Math.pow(k, 1.25)), cen = m3(C06a, CAB06, sst(k, 0, 0.7));
  const el = mix(0.32, 0.05, k);
  return { pos: esf(cen, r, yaw, el), alvo: cen, fov: mix(lente(50), lente(26), sst(k, 0.4, 1)) };
};
export const S06: React.FC = () => {
  const { f, t } = useP(6), b = B.s06, cam = vivo(cam06(f), t, 0.003 * (1 - kTrans("T2", f)));
  const entra = mola(t, b.entra, 0.6), dx = 0.15 * (1 - entra);
  const lixo = sst(t, b.pontos - 0.2, b.pontos + 0.3);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={P06} area={1} chave={0.55} amb={0.85} rim={1} near={0.004} far={30}>
      <PalcoNoite raio={3} luz={0.9} alvo={[0, 0, 0]} />
      <mesh geometry={caixa(1.3, 0.3, 0.9, 0.1)} material={std(CS.noiteL, 0.6)} position={[0.1, 0.15, 0]} receiveShadow castShadow />
      <group position={[dx, 0, 0]}>
        <Bandeja p={[0.1, 0.315, 0]} s={1} />
        <Rato p={P06} s={RATO_S} lado k="s06" />
        <CerebroLimpo p={CAB06} s={CER_S} rot={[0, 0.4, 0]} t={t} fase={t * 1.2} canais={0.5} limpa={0} lixo={lixo} k="s06" semente={2} />
        <Halo3D p={CAB06} r={0.08} cor={CS.lilas} a={0.25} k="s06cer" />
      </group>
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "ESTUDO COM RATOS", "ceu", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — MOMENTO-CHAVE: dois cérebros lilás lado a lado (esquerda: rato DE LADO; direita: DE BRUÇOS); o líquido corre pelos
// canais e arrasta o lixo pela base só no da esquerda, que fica limpo e brilha em menta; a interrogação de vidro
// =====================================================================================================================
export const S07: React.FC = () => {
  const { t } = useP(7), b = B.s07;
  const cam0 = camMM([0.0, 0.75, 2.6], [0, 0.6, 0], 50), cam = vivo(avanca(cam0, 0.1 * lin(t, 14.2, 17.0)), t, 0.006);
  const eE = mola(t, b.entram, 0.6), eD = mola(t, b.entram + 6 / FPS, 0.6);
  const limpaE = sua(t, b.corre, b.limpo + 0.1), limpaD = 0.08 * sua(t, b.corre, b.limpo + 0.4);
  const faseE = 1.6 * t + 2.2 * sua(t, b.corre, b.corre + 1.0), faseD = 0.25 * t;
  const pi = mola(t, b.texto3, 0.6, 0.7);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.5, 0]} area={1.4} chave={0.55} amb={0.85} rim={1} near={0.02} far={30}>
      <PalcoNoite raio={3} luz={0.9} alvo={[0, 0, 0]} />
      {[[-1, eE, true], [1, eD, false]].map(([l, e, lado]) => {
        const x = (l as number) * 0.32, ee = e as number;
        return (<group key={String(l)} position={[x, -0.5 * (1 - ee), 0]}>
          <mesh geometry={caixa(0.62, 0.22, 0.5, 0.15)} material={std(CS.noiteL, 0.6)} position={[0, 0.11, 0]} receiveShadow castShadow />
          <Rato p={[0.02, 0.22, 0.02]} s={0.55} lado={lado as boolean} k={`s07${l}`} />
          <CerebroLimpo p={[0, 0.62, 0]} s={0.14} rot={[0, l === -1 ? 0.5 : -0.5, 0]} t={t} fase={lado ? faseE : faseD} canais={ee} limpa={lado ? limpaE : limpaD} lixo={1} menta={lado ? sst(t, b.limpo, b.limpo + 0.25) * (0.85 + 0.15 * onda(t, PER.p96)) : 0} k={`s07${l}`} semente={lado ? 3 : 4} />
        </group>);
      })}
      <Interrogacao p={[0, 0.98 + 0.02 * onda(t, PER.p96), 0.1]} s={0.75 * pi} rotY={0.4 * onda(t, PER.p160)} />
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "DE LADO: LIMPA MAIS", "ceu", Y_TXT], [b.texto2, "DE BRUÇOS: MENOS", "coral", Y_TXT], [b.texto3, "EM GENTE?", "mant", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — o OMBRO de vidro em close (85 mm) sobre um colchão baixo de vidro: o osso desce e a cartilagem brilha em coral;
// o pratinho com o X coral entra
// =====================================================================================================================
export const S08: React.FC = () => {
  const { t } = useP(8), b = B.s08;
  const entra = mola(t, b.entra, 0.6), dy = 0.087 * (1 - entra);
  const cam0 = camMM([0.25 - 0.08 * lin(t, 17.0, 19.0), 0.62, 2.9], [0.02, 0.5, 0], 85), cam = vivo(avanca(cam0, 0.08 * sua(t, b.avanca, b.avanca + 0.6)), t, 0.005);
  const desce = sst(t, b.desce, b.desce + 0.3), coral = sst(t, b.desce, b.desce + 12 / FPS);
  const ex = mola(t, b.xis, 0.6, 0.7);
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.5, 0]} area={0.9} chave={0.55} amb={0.85} rim={1} near={0.05} far={30}>
      <PalcoNoite raio={3} luz={0.9} alvo={[0, 0, 0]} />
      <Colchao p={[0, 0.2, 0]} w={1.2} d={0.8} h={0.12} chave="s08" transl covinha={{ x: -0.02, z: 0, r: 0.22, prof: 0.02 + 0.015 * desce }} />
      <group position={[0, dy, 0]}>
        <Ombro p={[-0.02, 0.5, 0]} s={1} desce={desce} coral={coral} k="s08" t={t} />
      </group>
      <XCoral p={[0.36 + 0.5 * (1 - ex), 0.73, 0.12]} s={0.85 * ex} luz={ex * (0.85 + 0.15 * onda(t, PER.p48))} />
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "O OMBRO NÃO CONCORDA", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — MOMENTO-CHAVE: corte de frente do TRONCO deitado de lado no colchão bege macio (50 mm): as setas coral descem em
// stagger, o osso do ombro de baixo afunda 1,5 cm e a cartilagem afina; o colchão deforma
// =====================================================================================================================
export const S09: React.FC = () => {
  const { t } = useP(9), b = B.s09;
  const entra = mola(t, b.entra, 0.6), dy = 0.1 * (1 - entra);
  const afunda = sst(t, b.afunda, b.afunda + 0.35), deforma = sst(t, b.deforma, b.deforma + 0.4);
  const cam0 = camMM([0.12 - 0.1 * lin(t, 19, 21), 1.0, 2.75], [0, 0.66, -0.1], 50), cam = vivo(avanca(cam0, 0.06 * sua(t, b.deforma, b.deforma + 0.6)), t, 0.005);
  const covinha = { x: -0.1 + 0.0, z: 0, r: 0.3 + 0.08 * deforma, prof: (0.035 + 0.03 * afunda + 0.03 * deforma) * entra };
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.45, 0]} area={1.3} chave={0.55} amb={0.85} rim={1} near={0.05} far={30}>
      <PalcoNoite raio={3.5} luz={0.9} alvo={[0, 0, 0]} />
      <Colchao p={[0, 0.08, -0.35]} w={1.6} d={1.4} h={0.18} chave="s09" covinha={covinha} rot={[0, PI / 2, 0]} />
      <group position={[0, dy, 0]}>
        <CorteTronco p={[0, 0.535 - 0.015 * afunda - 0.02 * deforma, 0.05]} s={1} afunda={afunda} cart={afunda} coral={sst(t, b.setas, b.afunda + 0.2)} k="s09" t={t} />
      </group>
      {[-0.13, 0, 0.13].map((x, i) => { const e = mola(t, b.setas + i * (5 / FPS), 0.5); return <SetaPressao key={i} p={[x, 0.98 + 0.25 * (1 - e) - 0.02 * Math.sin((2 * PI * t) / PER.p48 + i), 0.15]} s={1.6 * e} luz={0.8 + 0.2 * onda(t, PER.p48, i)} />; })}
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "O PESO TODO", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — o mesmo vidro, agora o corpo inteiro deitado (35 mm) → T3: dolly lateral do OMBRO ao QUADRIL e ao PESCOÇO; um ponto
// coral acende em cada um, pulsa uma vez e fica aceso
// =====================================================================================================================
const S10S = 1.5, P10: Vec3 = [0, 0.42, 0];
/** pontos de pressão do lado de baixo (mundo): ombro, quadril, pescoço */
export const PONTOS10: Vec3[] = [[P10[0] - 0.24 * S10S, P10[1] - 0.05, 0.15], [P10[0] + 0.07 * S10S, P10[1] - 0.05, 0.15], [P10[0] - 0.36 * S10S, P10[1] + 0.0, 0.15]];
export const cam10 = (f: number): Cam => {
  const kA = bezTrans(c01((f - 1278) / (1338 - 1278))), kB = bezTrans(c01((f - 1338) / (1386 - 1338))), t = f / FPS;
  const x = PONTOS10[0][0] + 0.04 * lin(t, 21, 21.3) + (PONTOS10[1][0] - PONTOS10[0][0]) * kA + (PONTOS10[2][0] - PONTOS10[1][0] + 0.12) * kB;
  const z = 1.0 + 0.3 * kB;
  return { pos: [x + 0.04, 0.66, z], alvo: [x, 0.36, 0], fov: lente(35) };
};
export const S10: React.FC = () => {
  const { f, t } = useP(10), b = B.s10, cam = vivo(cam10(f), t, 0.004);
  const acende = [b.ombro, b.quadril, b.pescoco].map((em) => sst(t, em, em + 10 / FPS) + 0.45 * pulso(t, em + 0.1, 0.4));
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={P10} area={1.6} chave={0.55} amb={0.85} rim={1} near={0.03} far={30}>
      <PalcoNoite raio={3.5} luz={0.9} alvo={[0, 0, 0]} />
      <Colchao p={[0, 0.2, 0]} w={1.9} d={0.9} h={0.16} chave="s10" covinha={{ x: -0.2, z: 0.02, r: 0.4, prof: 0.03 }} />
      <BonecoVidro p={[P10[0], 0.4, 0]} s={S10S} pose="lado" k="s10" op={0.5} sombra />
      {PONTOS10.map((p, i) => <group key={i}>
        <mesh position={p} scale={0.03 * (0.4 + 0.6 * c01(acende[i]))}><sphereGeometry args={[1, 20, 14]} /><meshBasicMaterial color={CS.coral} transparent opacity={c01(acende[i])} /></mesh>
        <Halo3D p={[p[0], p[1], p[2] + 0.03]} r={0.13 * (1 + 0.4 * c01(acende[i] - 1))} cor={CS.coral} a={0.7 * Math.min(1.2, acende[i]) * (0.9 + 0.1 * onda(t, PER.p48, i))} k={`p10${i}`} />
      </group>)}
    </CenaNoite>
    <Rotulos t={t} lista={[[b.texto, "OMBRO", "coral", Y_TXT], [b.quadril, "QUADRIL", "coral", Y_TXT], [b.pescoco, "PESCOÇO", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — o quarto de manhã (35 mm): a luz manteiga do sol sobe em 10 quadros; o Palito senta na beira da cama (E2), a mão
// vai ao ombro e o brilho coral acende; o relógio marca 6:30 e passa um minuto
// =====================================================================================================================
const CAB_SENT: Vec3 = [-0.05, 1.33, 0.42];
export const S11: React.FC = () => {
  const { t } = useP(11), b = B.s11;
  const entra = mola(t, b.entra, 0.6), manha = sst(t, b.entra, b.entra + 10 / FPS);
  const cam0 = camMM([0.15 + 0.1 * lin(t, 23.2, 25.5), 1.25, 3.75], [-0.15, 0.82, 0], 35), cam = vivo(cam0, t, 0.006);
  const senta = sua(t, b.senta, b.senta + 20 / FPS), mao = tr(t, b.mao, 14);
  const cab = m3(CAB_CAMA, CAB_SENT, senta), rot = mix(-90, 0, senta);
  const pose = mixPoseB(POSE_LADO, POSE_SENTADO, senta), expr = mixE(CALMO, E2, tr(t, b.senta - 0.1, 16));
  const min = (30 + sua(t, b.relogio, b.relogio + 0.17)) / 60;
  return (<AbsoluteFill>
    <CenaNoite cam={cam} alvo={[0, 0.6, 0]} area={2.4} chave={0.5 + 0.6 * manha} amb={0.75 + 0.35 * manha} rim={0.8} near={0.05} far={40} quente={0.8 * manha}>
      <group position={[0, -0.062 * (1 - entra), 0]}>
        <Quarto t={t} manha={manha} lua={1 - manha} vinco={VINCO_A} relogio={{ min, hora: (6 + min) / 12, brilho: pulso(t, b.relogio, 0.25) }} />
      </group>
    </CenaNoite>
    <PalCama cam={cam} cab={[cab[0], cab[1] - 0.062 * (1 - entra), cab[2]]} rot={rot} expr={expr} pose={pose} alvoE={senta < 0.5 ? MAO_SOB : undefined} alvoD={mao > 0.01 ? [mix(0.25, -0.2, mao), mix(1.0, 0.72, mao)] : undefined} cotD={-1} t={t} semente={4} minAlt={420} inteiro nome="S11" sombra={0.25}
      filhos={(x, y, D) => { const a = mao * (0.85 + 0.15 * onda(t, PER.p48)); return <Halo x={x - 0.22 * D} y={y + 0.68 * D} r={0.55 * D} cor={CS.coral} a={0.6 * a} />; }} />
    <Rotulos t={t} lista={[[b.texto, "ACORDA DOLORIDO", "coral", Y_TXT]]} />
  </AbsoluteFill>);
};
export { E1X, tremor, bezTrans, Svg };
