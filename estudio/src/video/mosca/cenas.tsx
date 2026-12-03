// Cenas do Short "mosca": 24 planos (um por fala), todos do PONTO DE VISTA DA MOSCA, com as pontas das patas da frente
// no rodapé do quadro (HUD com câmera própria: sempre no mesmo lugar da tela). Gente só como chinelo/sola/mão, de baixo.
import React from "react";
import * as THREE from "three";
import { EASE_OUT_EXPO, NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { c01, hash, mix, pulso, rampa, useT } from "../papel/base";
import { CenaM, G, INCL, Inst, Pc, VFOV, bola, casca, cascaI, liso, mat, type CenaP, type EfeitoP, type Pov } from "./base";
import { BICA, Chinelo, Cozinha, Fileira, PAO_Y, PratoPao, noFeixe, type CozinhaP } from "./casa";
import { Anel, CorpoMosca, Gota, LuzHud, Patas, Trilha, Tromba, poseAnda, poseEsfrega, poseVoo, type Perna, type Pose } from "./mosca";
import { DIAS, DURACAO, FPS, P, PL, SUB } from "./tempo";

const idx = (t: number, cs: number[]) => { let i = 0; cs.forEach((c, j) => { if (t >= c) i = j; }); return i; };
const l3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const mp = (a: Perna, b: Perna, k: number): Perna => ({ ponta: l3(a.ponta, b.ponta, k), torn: l3(a.torn, b.torn, k), joelho: l3(a.joelho, b.joelho, k) });
const mixPose = (a: Pose, b: Pose, k: number): Pose => ({ e: mp(a.e, b.e, k), d: mp(a.d, b.d, k) });
const EASE_OUT = (x: number) => 1 - (1 - x) ** 3;

/** desfoque de fundo (foco raso da macro): borra a faixa y0..y1 do quadro, sumindo em `fade` no fim */
const Desfoque: React.FC<{ y0?: number; y1: number; forca?: number; fade?: number }> = ({ y0 = 0, y1, forca = 8, fade = 0.3 }) => { const m = `linear-gradient(to bottom, black 0%, black ${Math.round((1 - fade) * 100)}%, transparent 100%)`; return <div style={{ position: "absolute", left: 0, top: y0, width: 1080, height: y1 - y0, backdropFilter: `blur(${forca}px)`, WebkitBackdropFilter: `blur(${forca}px)`, maskImage: m, WebkitMaskImage: m }} />; };

type MundoP = Omit<CenaP, "pov" | "ef" | "children"> & { pov: Pov; h?: number; pose?: Pose; hud?: boolean; b?: number; lh?: number; pulsos?: [number, number]; patas?: boolean; coz?: CozinhaP | null; pao?: React.ReactNode; ef?: EfeitoP; corpo?: React.ReactNode; children?: React.ReactNode };
/** a cozinha vista pela mosca: câmera POV + patas (HUD por padrão; `hud={false}` = patas dentro da cena, na macro) */
const Mundo: React.FC<MundoP & { vivo?: number }> = ({ pov: pov0, vivo = 0, h = 2, pose, hud = true, b = 0.2, lh = 1, pulsos, patas = true, coz = {}, pao, ef = {}, corpo, children, ...cena }) => {
  // `vivo`: a cabeça da mosca nunca fica travada — um balanço mínimo de olhar (só rotação; a posição não muda)
  const tv = useT(), pov: Pov = vivo ? { ...pov0, yaw: (pov0.yaw ?? 0) + vivo * 0.012 * Math.sin(tv * 2.3), pitch: (pov0.pitch ?? INCL) + vivo * 0.008 * Math.sin(tv * 3.1 + 1) } : pov0;
  const ref = React.useRef<THREE.Group>(null), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, pov.yaw ?? 0, -(pov.rol ?? 0), "YXZ"));
  return (
    <CenaM pov={pov} ef={{ ...ef, hud: hud && patas ? ref : undefined }} {...cena}>
      {coz ? <Cozinha {...coz} /> : null}
      {coz ? (pao ?? <PratoPao />) : null}
      {children}
      {corpo ? <group position={pov.p} quaternion={q} scale={h / 2}>{corpo}</group> : null}
      {patas ? <group ref={ref} position={pov.p} quaternion={q} scale={h / 2}>{hud ? <LuzHud f={lh} /> : null}<Patas pose={pose ?? poseAnda(0, 0)} b={b} id={hud ? "h" : "p"} pulsos={pulsos} /></group> : null}
    </CenaM>
  );
};

// ================= L01–L03 e L24: rente ao chão, deslizando para o norte ao lado do rodapé =================
const V0: Vec3 = [-139.5, 2, 150], VEL = 34.2, TA = P(1, 2), DSW = 0.9;
const povChao = (tl: number): Pov => { const s = Math.max(0, tl - PL(3)); return { p: [V0[0] + 1.6 * s * s, 2, V0[2] - VEL * tl], yaw: -0.45 * rampa(s, 0, 2.2), rol: 0.012 * pulso(tl, TA, 0.4) * Math.sin((tl - TA) * 38) }; };
/** o chinelo que passa por cima, vindo de trás (o pé entra pela borda de cima do quadro) e pisa logo à frente */
const Pessoa: React.FC<{ tl: number }> = ({ tl }) => {
  if (tl > 1.5) return null;
  const u = c01((tl - (TA - DSW)) / DSW), s = 1 - (1 - u) ** 2.2, sn = Math.sin(Math.PI * u), h = 0.3 + 12.5 * sn ** 0.9, th = 0.88 * sn * (1 - u) - 0.16 * Math.exp(-(((u - 0.93) / 0.05) ** 2));
  return <Chinelo pe p={[-132.5, h, mix(180, 112, s)]} r={[-th, 0.05, 0]} />;
};
const Chao: React.FC<{ tl: number; capa?: boolean }> = ({ tl, capa = false }) => {
  const base = povChao(tl), t3 = c01((tl - PL(3)) / 2);
  const cob = capa ? 0.2 : tl < PL(3) ? 0.13 + 0.17 * Math.exp(-Math.abs(tl) * 2.2) : 0.13 + 0.2 * rampa(tl, P(3, 3), P(3, 3) + 0.35) + 0.27 * rampa(tl, P(3, 6), P(3, 6) + 0.4);
  return (
    <Mundo pov={{ ...base, fov: VFOV + 6 * rampa(tl, P(2, 6), P(2, 6) + 0.4, EASE_OUT_EXPO) }} pose={poseAnda(tl * 21.4, 0.7)} ef={{ hex: 84, cob, lente: 1.5 + 0.5 * t3, emb: 0.05 + 0.15 * t3 }} area={75}>
      <Pessoa tl={tl} />
    </Mundo>
  );
};
const Piso: React.FC = () => <Chao tl={useT()} />;
export const P01 = Piso, P02 = Piso, P03 = Piso;
export const P24: React.FC = () => <Chao tl={useT() - (DURACAO - 1) / FPS} />;

// ================= L04: o mosaico toma a tela (cada faceta, um pedaço diferente da cozinha) =================
export const P04: React.FC = () => {
  const t = useT(), cs = [PL(4), SUB.hex2, SUB.hex3, SUB.hex4], i = idx(t, cs), u = t - cs[i], base = povChao(PL(4));
  const v = [{ yaw: -0.45, pitch: INCL, fov: VFOV, hex: 190 }, { yaw: -1.42, pitch: 0.03, fov: VFOV, hex: 128 }, { yaw: -0.85, pitch: 0.5, fov: VFOV, hex: 80 }, { yaw: -0.62, pitch: 0.16, fov: 100, hex: 38 }][i];
  const k = i === 3 ? rampa(t, SUB.hex4 + 0.2, PL(5) - 0.15) : 0;
  return <Mundo pov={{ p: base.p, yaw: v.yaw - 0.09 * u, pitch: v.pitch, fov: v.fov }} pose={poseAnda(t * 8, 0.22)} ef={{ hex: v.hex * (1 - (i === 3 ? 0.25 * k : 0.05 * u)), cob: 1.8, lente: mix(2.3, 0, k), emb: mix(0.42, 0, k) }} area={110} />;
};

// ================= L05: o rótulo da embalagem não resolve (facetas chapadas, cada vez maiores) =================
const ROT: Vec3 = [-84.4, 11, -122.06], NR: Vec3 = [Math.sin(0.2), 0, Math.cos(0.2)];
export const P05: React.FC = () => {
  const t = useT(), cs = [PL(5), SUB.foco2, SUB.foco3, SUB.foco4], i = idx(t, cs), u = t - cs[i];
  const d = [42, 30, 20, 13][i] * (1 - 0.06 * c01(u / 0.8)), hex = [34, 44, 60, 84][i] * (1 + 0.16 * Math.sin(u * 11) * Math.exp(-u * 3));
  return <Mundo pov={{ p: [ROT[0] + NR[0] * d, 2, ROT[2] + NR[2] * d], yaw: 0.2, pitch: Math.atan2(9, d) - 0.08 }} pose={poseAnda(t * 13, u < 0.5 ? 0.45 : 0.08)} ef={{ hex, cob: 1.8, lente: 0 }} area={50} />;
};

// ================= L06: a vista abre para quase 360° (geladeira, porta, teto e o próprio corpo) =================
export const P06: React.FC = () => {
  const t = useT(), cs = [PL(6), SUB.olho2, SUB.olho3, SUB.olho4], i = idx(t, cs), u = t - cs[i];
  const ang = [1.2, 1.9, 2.7, 4.75][i] + [0.14, 0.16, 0.2, -0.15][i] * c01(u / 0.7); // no último sub-corte o círculo inteiro (quase 360°) cabe no quadro
  return <Mundo pov={{ p: [58, 2, -58], yaw: -Math.PI / 2 + 0.05 * Math.sin(t * 1.3), pitch: 0 }} corpo={<CorpoMosca bate={0.5 + 0.5 * Math.sin(t * 9)} />} ef={{ ang, hex: 30, cob: 0.42, lente: 1 }} area={130} alvo={[70, 0, -58]} />;
};

// ================= L07–L08: a gota da torneira (lentíssima) e a tela dividida 60 · 250 =================
const C7: Vec3 = [-30, 94, -142], D7 = 35.9;
const pov7 = (y: number, fov: number): Pov => ({ p: C7, yaw: 0.282, pitch: Math.atan2(y - C7[1], D7), fov });
const naBica = (r: number, e: number): Vec3 => [BICA[0], BICA[1] - r * (1 + e) + 0.25, BICA[2]];
export const P07: React.FC = () => {
  const t = useT(), f = rampa(t, PL(7), P(7, 5)), q = Math.max(0, t - P(7, 5)), r = 0.5 + 0.75 * f;
  const p: Vec3 = q > 0 ? [BICA[0], BICA[1] - 1.75 - 4.6 * q - 2.6 * q * q, BICA[2]] : naBica(r, 0.15 + 0.5 * f);
  return (
    <Mundo vivo={1} pov={pov7(108.5 - 2.2 * rampa(t, P(7, 5), PL(8)), 36)} pose={poseAnda(0, 0)} area={45} alvo={[-34, 92, -168]} amb={0.8}>
      <Gota p={p} r={r} estica={q > 0 ? 0.3 * Math.exp(-q * 3) + 0.07 * Math.sin(q * 16) * Math.exp(-q * 2) : 0.15 + 0.5 * f} />
      {q > 0.12 ? <Gota p={naBica(0.42 * c01((q - 0.12) / 0.9), 0.1)} r={0.42 * c01((q - 0.12) / 0.9) + 0.02} estica={0.1} /> : null}
    </Mundo>
  );
};
export const P08: React.FC = () => {
  const t = useT(), ga = React.useRef<THREE.Group>(null), gb = React.useRef<THREE.Group>(null), perto = t >= SUB.perto8;
  // esquerda (pessoa): a gota cai em tempo real, borrada, uma atrás da outra — fluida
  const LS = [P(8, 0) + 0.45, P(8, 0) + 1.15, P(8, 2) + 0.7, P(8, 8)], DQ = 0.3, cai = LS.find((L) => t >= L - DQ && t < L), uq = cai !== undefined ? (t - (cai - DQ)) / DQ : -1, prox = LS.find((L) => t < L - DQ), fm = prox !== undefined ? 1 - c01((prox - DQ - t) / 0.4) : 0;
  // direita (mosca): a MESMA queda quatro vezes mais lenta, em imagens separadas (fatias)
  const us = c01((t - PL(8)) / (PL(9) - PL(8))), k0 = Math.floor(us * 27), yk = (k: number) => BICA[1] - 1.6 - 17.5 * (k / 26) ** 1.5;
  return (
    <Mundo pov={pov7(perto ? yk(k0) + 0.5 : 104.5, perto ? 21 : 36)} pose={poseAnda(0, 0)} area={45} alvo={[-34, 92, -168]} amb={0.8} ef={{ split: [ga, gb] }}
      sobre={<div style={{ position: "absolute", left: 536, top: 0, width: 8, height: 1920, backgroundColor: N.tinta }} />}>
      <group ref={ga}>
        {uq >= 0 ? <Gota p={[BICA[0], BICA[1] - 1.6 - 22 * uq * uq, BICA[2]]} r={0.95} estica={1.2 + 4.2 * uq} a={0.38} k={0.02} /> : null}
        {fm > 0.03 ? <Gota p={naBica(0.25 + 0.85 * fm, 0.2 + 0.4 * fm)} r={0.25 + 0.85 * fm} estica={0.2 + 0.4 * fm} /> : null}
      </group>
      <group ref={gb}>
        {[0, 1, 2, 3, 4].map((j) => (k0 - j >= 0 ? <Gota key={j} p={[BICA[0], yk(k0 - j), BICA[2]]} r={1.2} estica={0.12} a={[0.62, 0.34, 0.24, 0.16, 0.1][j]} k={j ? 0.02 : 0.045} /> : null))}
        <Gota p={naBica(0.3, 0.1)} r={0.3} estica={0.1} />
      </group>
    </Mundo>
  );
};

// ================= L09: voo para a luz da janela, poeira no feixe =================
const Poeira: React.FC<{ t: number; n?: number }> = ({ t, n = 420 }) => <Inst g={bola(8)} m={liso("#FFFCEC", 0.92)} n={n} sombra={false} ordem={21} f={(i, o) => { const s = (hash(i, 1) + t * 0.012 * (0.4 + hash(i, 2))) % 1, p = noFeixe(hash(i, 3), hash(i, 4), s); o.position.set(p[0] + Math.sin(t * 0.7 + i) * 1.2, p[1] + Math.cos(t * 0.5 + i * 2) * 0.8, p[2]); o.scale.setScalar(0.1 + 0.42 * hash(i, 5) ** 3); }} />;
export const P09: React.FC = () => {
  const t = useT(), k = rampa(t, PL(9), PL(10) + 0.25);
  return (
    <Mundo pov={{ p: [mix(-62, -44, k), mix(24, 150, k ** 0.9), mix(-22, -152, k)], yaw: 0.06 - 0.08 * k, pitch: mix(0.3, 0.44, k), rol: 0.04 * Math.sin(t * 2.3) }} pose={poseVoo(t)} coz={{ feixe: 1 }} ef={{ hex: 60, cob: 0.12, lente: 1.4, luz: 1 + 0.26 * rampa(t, P(9, 7), PL(10)) }} area={95} alvo={[-55, 0, -70]} dist={220}>
      <Poeira t={t} />
    </Mundo>
  );
};

// ================= L10: as trilhas de cheiro convergem; a câmera segue a mais densa =================
const TR_PAO: Vec3[] = [[-40, 78, 30], [-40.8, 80, 18], [-40.5, 84, 2], [-39.5, 92, -16], [-38, 104, -52], [-34.5, 121, -100], [-31, 136, -140], [-30, 139, -152]];
const TR_LIXO: Vec3[] = [[116, 36, 222], [92, 74, 160], [44, 112, 62], [-6, 138, -66], [-26, 147, -128], [-29, 150.5, -147]];
const TR_FRUTA: Vec3[] = [[42, 104, -168], [34, 126, -171], [4, 144, -160], [-22, 150, -151], [-29, 151, -148]];
export const P10: React.FC = () => {
  const t = useT(), cs = [PL(10), SUB.cheiro2, SUB.cheiro3, SUB.cheiro4, PL(11)], i = idx(t, cs.slice(0, 4)), k = c01((t - cs[i]) / (cs[i + 1] - cs[i]));
  const pov: Pov = [
    { p: [-27, 152 - 2 * k, -143 + 6 * k] as Vec3, yaw: Math.PI * 0.94, pitch: -0.44 },
    { p: [-31, 137 - 5 * k, -104 + 14 * k] as Vec3, yaw: Math.PI * 0.965, pitch: -0.48 },
    { p: [-35, mix(117, 105, k), mix(-52, -22, k)] as Vec3, yaw: Math.PI * 0.99, pitch: -0.54 },
    { p: [-38.5, mix(90, 86, k), mix(1, 9, k)] as Vec3, yaw: Math.PI, pitch: -0.68 },
  ][i];
  const forte = i >= 2;
  return (
    <Mundo pov={{ ...pov, rol: 0.03 * Math.sin(t * 2.1) }} pose={poseVoo(t)} ef={{ hex: 60, cob: 0.12, lente: 1.4 }} area={110} alvo={[-40, 76, 30]} dist={240}>
      <Trilha id="pao" pts={TR_PAO} t={t} r={forte ? 0.8 : 0.6} fios={forte ? 9 : 7} a={forte ? 0.8 : 0.62} larg={forte ? 3.2 : 2.4} ate={i === 0 ? 0.6 + 0.4 * k : 1} onda={forte ? 6 : 4.5} cor="#75654F" />
      <Trilha id="lixo" pts={TR_LIXO} t={t * 0.8} r={0.5} fios={5} larg={1.8} a={forte ? 0.22 : 0.5} ate={i === 0 ? 0.55 + 0.45 * k : 1} onda={4} />
      <Trilha id="fruta" pts={TR_FRUTA} t={t * 0.9} r={0.45} fios={5} larg={1.8} a={forte ? 0.22 : 0.5} ate={i === 0 ? 0.5 + 0.5 * k : 1} onda={3} />
    </Mundo>
  );
};

// ================= L11–L15: em cima do pão (macro): pouso, gosto pela pata, tromba, saliva, canudo =================
const PAO_C: Vec3 = [-40, PAO_Y + 0.75, 31.6], ESC = 0.375, SOLM: Vec3 = [0.35, 0.5, -0.8];
const ALVO_T: Vec3 = [0, -1.84, -2.93], EM: [number, number] = [0, 0.5]; // onde a esponja encosta (referencial do corpo) = centro da poça no pão
const peT: Pose = { e: { ponta: [-1.05, -2, -3.4], torn: [-1.2, -1.88, -1.85], joelho: [-1.75, -0.45, -0.8] }, d: { ponta: [1.45, -2, -4.0], torn: [1.95, -1.88, -2.6], joelho: [2.4, -0.45, -1.4] } };
const pe = (x: number, z = -3.2): Pose => ({ e: { ponta: [-x, -2, z], torn: [-x - 0.14, -1.88, z + 1.55], joelho: [-1.75, -0.45, z + 2.6] }, d: { ponta: [x, -2, z], torn: [x + 0.14, -1.88, z + 1.55], joelho: [1.75, -0.45, z + 2.6] } });
type MacroP = { pov: Pov; pose: Pose; cratera?: [number, number]; sol?: Vec3; pulsos?: [number, number]; desfoque?: number; children?: React.ReactNode; noPao?: React.ReactNode; corpo?: React.ReactNode };
const Macro: React.FC<MacroP> = ({ pov, pose, cratera = [0, 0], sol = SOLM, pulsos, desfoque = 760, children, noPao, corpo }) => (
  <Mundo vivo={0.5} pov={pov} h={0.75} hud={false} pose={pose} pulsos={pulsos} sol={sol} area={8} dist={34} alvo={[-40, PAO_Y, 30.4]} amb={0.6} dir={1.05} pao={<PratoPao cratera={cratera} em={EM}>{noPao}</PratoPao>} corpo={corpo} sobre={<Desfoque y1={desfoque} forca={7} />}>
    {children}
  </Mundo>
);
export const P11: React.FC = () => {
  const t = useT(), toca = P(11, 5), k = rampa(t, PL(11), toca, EASE_OUT), q = t - toca, afunda = q > 0 ? 0.07 * Math.exp(-q * 8) * Math.cos(q * 20) : 0;
  return <Macro pov={{ p: [mix(-40.7, PAO_C[0], k), mix(84.5, PAO_C[1], k) - afunda, mix(43, PAO_C[2], k)], yaw: 0, pitch: mix(-0.62, INCL, k ** 1.5), rol: 0.03 * Math.sin(t * 3) * (1 - k) }} pose={mixPose(poseVoo(t), pe(0.78, -3.4), c01((k - 0.7) / 0.3))} desfoque={mix(300, 800, k)} />;
};
const TOQ: [number, number][] = [[P(12, 1), -1], [P(12, 3), 1], [P(12, 4), -1], [P(12, 6), 1]];
export const P12: React.FC = () => {
  const t = useT();
  const um = (s: number): Perna => { const sobe = Math.max(...TOQ.filter((x) => x[1] === s).map(([tq]) => (t > tq - 0.3 && t <= tq ? 0.42 * Math.sin(Math.PI * c01((t - (tq - 0.3)) / 0.3)) : 0))); return { ponta: [s * 0.15, -2 + sobe, -3.0 - 0.3 * sobe], torn: [s * 0.8, -1.82 + 0.5 * sobe, -2.35], joelho: [s * 1.7, -1.0, -1.4] }; };
  const pl = (s: number) => { const a = TOQ.filter((x) => x[1] === s && t >= x[0]).pop(); const k = a ? (t - a[0]) / 0.45 : -1; return k >= 0 && k <= 1 ? 0.5 * k : -1; };
  return (
    <Macro pov={{ p: PAO_C, yaw: 0, pitch: -0.525, fov: 40 }} pose={{ e: um(-1), d: um(1) }} pulsos={[pl(-1), pl(1)]} desfoque={430}>
      {TOQ.map(([tq, s], i) => <Anel key={i} p={[PAO_C[0] + s * 0.15 * ESC, PAO_Y + 0.15, PAO_C[2] - 3.0 * ESC]} k={(t - tq) / 0.6} r={0.2} />)}
    </Macro>
  );
};
const PRS = [P(13, 3), P(13, 4), P(13, 5), P(13, 6)];
export const P13: React.FC = () => {
  const t = useT(), desce = rampa(t, P(13, 2), P(13, 2) + 0.22), ap = Math.max(...PRS.map((tp) => (t > tp - 0.06 && t < tp + 0.2 ? Math.sin(Math.PI * c01((t - (tp - 0.06)) / 0.26)) : 0)));
  return (
    <Macro pov={{ p: PAO_C, yaw: 0, pitch: -0.6 }} pose={peT} cratera={[0.42, 0.04 * ap]} desfoque={470}
      corpo={<Tromba alvo={ALVO_T} sobe={0.9 * (1 - desce) + (t > PRS[0] ? 0.16 * (1 - ap) : 0)} aperto={ap} />} />
  );
};
/** a poça de saliva + miolo derretido dentro da cratera (coordenadas do topo do pão) */
const Poca: React.FC<{ r: number; y: number; bolhas?: number }> = ({ r, y, bolhas = 0 }) => (r < 0.02 ? null : (
  <group position={[EM[0], y, EM[1]]}>
    <mesh geometry={G("poca", () => new THREE.CircleGeometry(1, 48))} material={mat("mpoca", () => new THREE.MeshStandardMaterial({ color: "#EFE4C4", roughness: 0.05, transparent: true, opacity: 0.93 }))} rotation={[-Math.PI / 2, 0, 0]} scale={r} receiveShadow />
    <mesh geometry={G("pocaB", () => new THREE.RingGeometry(0.93, 1, 48))} material={liso("#8E7B5E", 0.8)} rotation={[-Math.PI / 2, 0, 0]} scale={r} position={[0, 0.002, 0]} />
    <mesh geometry={G("pocaL", () => new THREE.RingGeometry(0.55, 0.68, 32, 1, 0.4, 1.5))} material={liso("#FFFFFF", 0.85)} rotation={[-Math.PI / 2, 0, 0]} scale={r} position={[0, 0.003, 0]} />
    {bolhas > 0 ? [0, 1, 2, 3, 4, 5, 6].map((i) => { const f = (bolhas * (1.3 + 0.5 * hash(i, 2)) + hash(i, 3)) % 1; return <Pc key={i} g={bola(12)} m={liso("#FFFDF2", 0.75)} k={casca(0.06, "#8E7B5E")} p={[(hash(i, 4) - 0.5) * 1.4 * r, 0.004, (hash(i, 5) - 0.5) * 1.4 * r]} s={[0.05 * r + 0.07 * r * f, 0.02, 0.05 * r + 0.07 * r * f]} sombra={false} />; }) : null}
  </group>
));
export const P14: React.FC = () => {
  const t = useT(), sai = P(14, 2), solta = P(14, 3), bate = P(14, 4), der = rampa(t, P(14, 6), P(14, 6) + 1.0), mol = c01((t - bate) / 0.2);
  const R = 0.2 * mol + 0.44 * der, D = 0.02 * mol + 0.19 * der, giro = 0.95 * der, sol: Vec3 = [SOLM[0] * Math.cos(giro) - SOLM[2] * Math.sin(giro) * 0.6, SOLM[1], SOLM[2] * Math.cos(giro) + SOLM[0] * Math.sin(giro)];
  const yPad = PAO_Y + (ALVO_T[1] + 2 + 1.0) * ESC - 0.07, zPad = PAO_C[2] + (ALVO_T[2] + 0.35) * ESC, cai = c01((t - solta) / (bate - solta)), rg = 0.105 * c01((t - sai) / 0.2);
  return (
    <Macro pov={{ p: PAO_C, yaw: 0, pitch: -0.6 }} pose={peT} cratera={[R, D]} sol={sol} desfoque={470} corpo={<Tromba alvo={ALVO_T} sobe={1.0} aperto={0.5 * pulso(t, sai, 0.3)} />} noPao={<Poca r={R * 0.92} y={0.015 - D * 0.4} bolhas={der > 0 && der < 1 ? t * 2.4 : 0} />}>
      {t >= sai && t < bate ? <Gota p={[PAO_C[0], mix(yPad - rg, PAO_Y + 0.1, cai * cai), zPad]} r={rg + 0.001} estica={t < solta ? 0.3 : 0.15} k={0.008} cor="#F4F6EE" /> : null}
    </Macro>
  );
};
export const P15: React.FC = () => {
  const t = useT(), enc = rampa(t, P(15, 1) - 0.18, P(15, 1)), bebe = rampa(t, P(15, 1), P(15, 5), (x) => x), fim = rampa(t, P(15, 5) + 0.08, P(15, 5) + 0.3);
  return (
    <Macro pov={{ p: PAO_C, yaw: 0, pitch: -0.6 }} pose={peT} cratera={[0.64, 0.21]} desfoque={470}
      corpo={<Tromba alvo={ALVO_T} sobe={1.0 * (1 - enc) - 0.2 * enc - 0.25 * bebe * enc + 0.9 * fim} aperto={0.25 * enc * (1 - fim)} gole={enc >= 1 && bebe < 1 ? (t * 1.7) % 1 : -1} />}
      noPao={<Poca r={0.59 * (1 - 0.72 * bebe)} y={0.015 - 0.21 * (0.4 + 0.52 * bebe)} />} />
  );
};

// ================= L16–L18: o teto escurece de um lado só; a sola desce devagar; sobra tempo de sair andando =================
const LuzBaixo: React.FC = () => <directionalLight position={[30, -60, 40]} intensity={Math.PI * 0.55} color="#FFF4D8" />;
/** a sola na mão de alguém, vista de baixo: centro (x, z) e altura h acima do pão; NUNCA encosta na mosca */
const Sola: React.FC<{ x: number; z: number; h: number; t: number }> = ({ x, z, h, t }) => <Chinelo mao p={[x, PAO_Y + 0.3 + h, z]} r={[0.07 + 0.02 * Math.sin(t * 1.7), 0.1, -0.1 + 0.02 * Math.sin(t * 1.3)]} />;
export const P16: React.FC = () => {
  const t = useT(), k = rampa(t, PL(16) - 0.25, P(16, 6), (x) => x);
  return (
    <Mundo pov={{ p: PAO_C, yaw: 0, pitch: 1.25 }} h={0.75} pose={pe(0.78, -3.4)} ef={{ luz: 1 - 0.12 * rampa(t, PL(16), P(16, 6)) }} area={60} dist={160} alvo={[-45, PAO_Y, 32]}>
      <LuzBaixo /><Sola x={mix(-58, -47, k)} z={mix(72, 31, k)} h={mix(60, 30, k)} t={t} />
    </Mundo>
  );
};
export const P17: React.FC = () => {
  const t = useT(), cs = [PL(17), SUB.sola2, SUB.sola3, SUB.sola4], i = idx(t, cs), u = t - cs[i], h = mix(30, 9, c01((t - PL(17)) / (PL(18) - PL(17))));
  const v = [{ yaw: 0.3, pitch: 1.3, fov: VFOV }, { yaw: 0.2, pitch: 1.43, fov: 104 }, { yaw: 1.45, pitch: 0.82, fov: VFOV }, { yaw: 0.9, pitch: 1.16, fov: 44 }][i];
  return (
    <Mundo pov={{ p: PAO_C, yaw: v.yaw + 0.03 * u, pitch: v.pitch, fov: v.fov }} h={0.75} pose={pe(0.78, -3.4)} ef={{ luz: 0.9 }} area={60} dist={160} alvo={[-45, PAO_Y, 32]}>
      <LuzBaixo /><Sola x={-47} z={31} h={h} t={t} />
    </Mundo>
  );
};
export const P18: React.FC = () => {
  const t = useT(), bate = P(18, 4), u = c01((t - PL(18)) / (bate - PL(18))), q = t - bate, anda = rampa(t, PL(18), PL(19), (x) => x);
  return (
    <Mundo pov={{ p: [mix(-40, -36.6, anda), PAO_C[1], mix(31.6, 28.2, anda)], yaw: 1.5, pitch: mix(0.3, 0.02, u), rol: q > 0 ? 0.03 * Math.exp(-q * 7) * Math.sin(q * 46) : 0 }} h={0.75} pose={poseAnda(t * 12, 0.55, 0.78, 0.8)} ef={{ luz: 0.92 }} area={40} dist={120} alvo={[-44, PAO_Y, 31]} sobre={<Desfoque y1={1380} forca={9} fade={0.22} />}>
      <LuzBaixo /><Chinelo mao p={[-47, PAO_Y + 0.25 + 9 * (1 - u * u), 31]} r={[0.07 * (1 - u), 0.1, -0.1 * (1 - u)]} />
      {q > 0 ? <Inst g={bola(8)} m={liso("#D9C69C")} k={cascaI(0.02)} n={44} sombra={false} f={(i, o) => { const g = 26, vy = 5 + 9 * hash(i, 1), y = Math.max(0, vy * q - g * q * q); o.position.set(-41.6 + (0.4 + 2.2 * hash(i, 2)) * q * 3, PAO_Y + 0.05 + y, 20 + 22 * hash(i, 3)); o.scale.setScalar(0.03 + 0.07 * hash(i, 4)); }} /> : null}
    </Mundo>
  );
};

// ================= L19: a câmera gira 180° — o chão vira teto, os móveis ficam pendurados =================
export const P19: React.FC = () => {
  const t = useT(), g = rampa(t, PL(19) + 0.02, P(19, 1) + 0.28), anda = rampa(t, P(19, 3) - 0.1, PL(20), (x) => x), k = (t - PL(19)) / (PL(20) - PL(19));
  return <Mundo pov={{ p: [mix(-75, -71, k), 258, mix(305, 296, k) - 44 * anda], yaw: 0, pitch: -0.2, rol: Math.PI * g, fov: 100 }} pose={g < 1 ? mixPose(poseVoo(t), poseAnda(0, 0), g) : poseAnda(t * 13, 0.6 * (anda > 0 ? 1 : 0))} coz={{ sol: 0.9 }} sol={[0.25, -0.8, -0.45]} amb={0.74} dir={0.36} area={90} dist={160} ef={{ luz: 0.97 }} />;
};

// ================= L20–L22: a janela apaga; no escuro só as patas; e os vinte amanheceres piscam =================
const povMesa = (t: number, assenta = 1): Pov => ({ p: [-52, 77.6 - 0.28 * assenta + 0.012 * Math.sin(t * 2.2), 62], yaw: -0.06 + 0.004 * Math.sin(t * 1.7), pitch: 0.13 - 0.03 * assenta });
export const P20: React.FC = () => {
  const t = useT(), n = rampa(t, PL(20) + 0.15, P(20, 5)), para = rampa(t, P(20, 6), P(20, 7) + 0.1);
  return <Mundo pov={povMesa(t, para)} pose={mixPose(poseAnda(t * 11, 0.5), poseAnda(0, 0), para)} coz={{ dia: 1 - 0.94 * n, sol: 1 - n }} amb={0.62 - 0.3 * n} dir={0.95 * (1 - n)} ef={{ luz: 1 - 0.86 * n }} b={0.2 + 0.45 * n} lh={1 - 0.62 * n} area={70} />;
};
const Noite: React.FC<{ t: number }> = ({ t }) => <Mundo pov={povMesa(t)} pose={poseEsfrega(t, rampa(t, PL(21), PL(21) + 0.3))} coz={{ dia: 0.06, sol: 0 }} amb={0.32} dir={0} ef={{ luz: 0.13 }} b={0.65} lh={0.38} area={70} />;
export const P21: React.FC = () => <Noite t={useT()} />;
export const P22: React.FC = () => {
  const t = useT();
  if (t < DIAS.de) return <Noite t={t} />;
  const K = Math.min(DIAS.n - 0.5, ((t - DIAS.de) / (DIAS.ate - DIAS.de)) * DIAS.n), f = K % 1, pu = Math.sin(Math.PI * c01(f)) ** 0.8, abre = rampa(t, DIAS.de, DIAS.de + 0.1);
  return <Mundo pov={povMesa(t)} pose={poseEsfrega(t * 0.6, 0.6)} coz={{ dia: 0.14 + 0.86 * pu, sol: pu, feixe: 0.6 * pu }} amb={0.5 + 0.06 * pu} dir={0.55 + 0.25 * pu} ef={{ luz: mix(0.13, 0.74 + 0.1 * pu, abre) }} b={0.3} lh={0.9} area={70} />;
};

// ================= L23: os vinte amanheceres numa fileira; um acende (1 de 20 dias) =================
export const P23: React.FC = () => {
  const t = useT(), on = rampa(t, P(23, 2), P(23, 2) + 0.14), k = (t - PL(23)) / (PL(24) - PL(23));
  return (
    <Mundo vivo={0.6} pov={{ p: [-300 + 14 * k, 2, 40], yaw: -1.047, pitch: 0.24 }} coz={null} amb={0.44 - 0.12 * on} dir={0.12} ef={{ luz: 0.95 }} b={0.3} area={120} alvo={[-200, 0, -60]}>
      <Fileira aceso={0} forca={on} base={0.42 * (1 - on) + 0.07} />
    </Mundo>
  );
};

// ================= capas =================
export const CenaCapa1: React.FC = () => <Chao tl={0} capa />;
export const CenaCapa2: React.FC = () => (
  <Mundo pov={{ p: PAO_C, yaw: 0.25, pitch: 1.4, fov: 100 }} h={0.75} pose={pe(0.78, -3.4)} ef={{ hex: 64, cob: 1.8, lente: 1.25, luz: 0.95 }} area={60} dist={160} alvo={[-45, PAO_Y, 32]}
    sobre={<div style={{ position: "absolute", inset: 0, backdropFilter: "blur(9px)", WebkitBackdropFilter: "blur(9px)", maskImage: "radial-gradient(ellipse 62% 56% at 50% 52%, transparent 55%, black 100%)", WebkitMaskImage: "radial-gradient(ellipse 62% 56% at 50% 52%, transparent 55%, black 100%)" }} />}>
    <LuzBaixo /><Sola x={-46} z={31} h={17} t={0} />
  </Mundo>
);
export const CenaCapa3: React.FC = () => <Mundo pov={{ p: [-120, 132, 300], yaw: -0.36, pitch: -0.1, fov: 92 }} pose={poseVoo(0)} coz={{ feixe: 0.8 }} ef={{ hex: 25, cob: 1.8, lente: 0 }} area={220} dist={320} alvo={[-20, 0, 40]} />;
