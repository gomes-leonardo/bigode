// Cenas S07–S12 do Short "abelha" (60 fps): o ferrão bombeando sozinho (payoff), o cheiro de banana, o Brasil de favo, o
// enxame, a unha tirando o ferrão e o fim que volta ao quadro 0 (T9).
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { CenaB, G, c01, hash, m3, mat, mix, mixCor } from "../../kit/banho/base";
import { ALVEOLOS, Abelha, Banana, CB, Enxame, Feromonio, Ferrao, Gotas, HaloPicada, LabiosElasticos, MESA, MapaFavo, Pele, RelogioFantasma, alturaPele, mapaXZ, v3, useOp, type PeleP, type Voo } from "../../kit/abelha/base";
import { EXPR, mixExpr, mixPose, POSE } from "../../kit/Palito";
import { BORRA0, CAM0, GanchoMacro, HIP3, presaGancho, toraxDe } from "./cenas";
import { JardimCam, Luz, Macro, PalMundo, Rotulo, Rotulo2, Topo, bat, camMM, camOrb, caixaPal, doMundo, graus, mixOrb, mola, noMundo, sst, sua, useP, type Orb } from "./comum";
import { B, FPS, GANCHO, kTrans, TRANS } from "./tempo";

const PI = Math.PI;
export type PropsCena = { txt?: boolean };

// =====================================================================================================================
// S07 — PAYOFF: de volta à pele (em corte), sem a abelha: a bolsa pulsa SOZINHA, as lancetas descem alternadas, mais fundo;
// gotas violeta descem pelo canal e se espalham na camada de baixo, que fica coral; o gânglio pisca comandando o ritmo.
// T5 = push-in até a bolsa e para dentro da pele com as gotas. A luz sobe em rampa de 10 quadros no corte.
// =====================================================================================================================
const ORB7a: Orb = { c: [0.02, 0.32, 0], r: 6.6, yaw: graus(-7), el: graus(9), mm: 85 };
const ORB7b: Orb = { c: [0.0, 0.02, 0], r: 3.6, yaw: graus(5), el: graus(3), mm: 85 };
export const cam07 = (f: number) => mixOrb(ORB7a, ORB7b, kTrans("T5", f));
/** pulso da bolsa: período de 30 quadros (0,5 s), escala 1,00 → 1,08 */
export const pulsoBolsa = (t: number) => 0.5 - 0.5 * Math.cos((2 * PI * (t - B.s07.punch)) / 0.5);
export const estadoS07 = (t: number) => {
  const b = B.s07, forte = 0.35 + 0.65 * bat(t, b.pulsa, 14), ps = pulsoBolsa(t);
  const fundo = 0.1 * sst(t, b.pulsa, 16.25), alt = 0.03 * forte * Math.sin((2 * PI * (t - b.punch)) / 0.5);
  return { pulso: 0.08 * ps * forte, desce: [-(fundo + Math.max(0, alt)), -(fundo + Math.max(0, -alt))] as [number, number], ganglio: bat(t, b.ganglio, 12) * (0.25 + 0.75 * ps ** 3) + 0.15 * ps, mancha: 0.12 + 0.25 * sst(t, b.gotas, b.texto2) + 0.45 * sst(t, b.texto2, 16.3) };
};
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f), ent = mola(t, b.entra - 0.06, 0.6), luz = sst(t, b.punch, b.punch + 10 / FPS);
  const e = estadoS07(t), pele: PeleP = { corte: true, tenda: 0.06, raioTenda: 0.4, halo: 0.75, fecha: 1, mancha: e.mancha };
  const h0 = alturaPele(0, 0, pele);
  return (<AbsoluteFill>
    <JardimCam cam={noMundo(cam)} t={t} borra={BORRA0} luz={0.5 + 0.5 * luz} />
    <Macro cam={cam} alvo={[0, 0, 0]} luz={0.55 + 0.45 * luz}>
      <Pele {...pele} />
      <LabiosElasticos k={1} desce={e.desce} />
      <group position={[0, h0 + 0.25 * (1 - ent), 0.03]}><Ferrao desce={e.desce} pBolsa={[0.01, 0.27, 0]} pulso={e.pulso} topoFio={[0.24, 0.52, 0.02]} musc={1} fio={1} ganglio={e.ganglio} /></group>
      <group position={[0, h0, 0]}><Gotas t={t} ini={b.gotas} z={0.05} /></group>
    </Macro>
    <Luz k={luz} />
    <Rotulo2 t={t} a={[b.texto, "CONTINUA BOMBEANDO", "coral"]} b={[b.texto2, "SOZINHO", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — O CHEIRO DE BANANA: da base do ferrão sobe a névoa amarelo-banana em fitas; a banana de vidro aparece e se desfaz
// em fitas. T6 = guindaste subindo com as fitas até ver de cima as abelhas que viram a cabeça e mergulham para a névoa.
// =====================================================================================================================
const ORB8a: Orb = { c: [0, 0.5, 0], r: 7.2, yaw: graus(-6), el: graus(6), mm: 85 };
const ORB8b: Orb = { c: [0.2, 3.6, 0], r: 9.5, yaw: graus(16), el: graus(42), mm: 70 };
export const cam08 = (f: number) => mixOrb(ORB8a, ORB8b, kTrans("T6", f));
/** as três abelhas lá no alto: entram pelas bordas, viram a cabeça juntas para a névoa e mergulham */
const TRES = [{ de: [-5.5, 5.4, -1.0] as Vec3, ate: [-1.6, 5.0, 0.4] as Vec3 }, { de: [5.5, 5.8, 0.5] as Vec3, ate: [1.7, 5.3, -0.2] as Vec3 }, { de: [0.8, 6.8, -4.5] as Vec3, ate: [0.3, 5.6, -1.6] as Vec3 }];
const abelhaS08 = (i: number, t: number) => {
  const b = B.s08, q = TRES[i], k = sua(t, b.abelhas + 0.05 * i, b.abelhas + 0.55 + 0.05 * i), vira = sua(t, b.texto2, b.texto2 + 0.3), mg = sua(t, b.rota + 0.04 * i, 19.25 + 0.2);
  const alvoN: Vec3 = [0.15 * (i - 1), 2.4, 0.1 * (i - 1)];
  const p = v3(v3(q.de, q.ate, k), alvoN, 0.55 * mg);
  const dirVoo = Math.atan2(q.ate[2] - q.de[2], q.ate[0] - q.de[0]), dirNevoa = Math.atan2(alvoN[2] - p[2], alvoN[0] - p[0]);
  const yaw = -mix(dirVoo, dirNevoa, vira) + PI, inc = -0.6 * mg;
  return { p: [p[0] + 0.05 * Math.sin(t * 9 + i), p[1] + 0.06 * Math.sin(t * 7 + i * 2), p[2]] as Vec3, yaw, inc };
};
const vooFundo8: Voo = (i, t) => { const b = B.s08, k = c01((t - b.mais - 0.03 * (i % 8)) / 0.8); if (k <= 0) return null; const a = 2 * PI * hash(i, 1); const p0: Vec3 = [8 * Math.cos(a), 6.5 + 1.5 * hash(i, 2), -7 + 3 * Math.sin(a)], p1: Vec3 = [1.5 * Math.cos(a), 4.6 + hash(i, 3), -3 + Math.sin(a)]; const p = v3(p0, p1, sua(k, 0, 1)); return { p, dir: [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], s: 1.3 * c01(k * 4) }; };
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f), ent = mola(t, b.entra - 0.06, 0.6);
  const pele: PeleP = { tenda: 0.06, raioTenda: 0.4, halo: 0.8, mancha: 0.3 }, h0 = alturaPele(0, 0, pele);
  const sobe = sua(t, 16.3, 18.9) * 0.85 + 0.15 * c01((t - 16.3) / 0.4), ban = mola(t, b.texto, 0.5), desfaz = sst(t, b.banana, b.banana + 0.45);
  const ps = 0.5 - 0.5 * Math.cos((2 * PI * t) / 0.5);
  return (<AbsoluteFill>
    <JardimCam cam={noMundo(cam)} t={t} borra={BORRA0} />
    <Macro cam={cam} alvo={[0, 1.5, 0]}>
      <Pele {...pele} />
      <HaloPicada a={0.45} r={0.4} y={h0 + 0.004} />
      <group position={[0, h0 - 0.2 * (1 - ent), 0]}><Ferrao pBolsa={[0.01, 0.27, 0]} pulso={0.06 * ps} topoFio={[0.24, 0.52, 0.02]} musc={1} fio={1} ganglio={0.2 + 0.6 * ps ** 3} /></group>
      <Feromonio t={t} sobe={sobe} base={[0, h0 + 0.3, 0]} />
      <group position={[0.15, h0 + 1.5 + 0.6 * desfaz, 0.2]}><Banana k={ban} desfaz={desfaz} t={t} /></group>
      {[0, 1, 2].map((i) => { if (t < b.abelhas - 0.01) return null; const a = abelhaS08(i, t); return <group key={i} position={a.p} rotation={[0, a.yaw, a.inc]} scale={0.95}><Abelha t={t} f={f} asa={1.1} simples /></group>; })}
      <Enxame n={36} t={t} voo={vooFundo8} op={0.75} />
    </Macro>
    <Rotulo2 t={t} a={[b.texto, "CHEIRO DE BANANA", "mant"]} b={[b.texto2, "CHAMA AS OUTRAS", "mant"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — O BRASIL DE FAVO: o mapa de alvéolos de cera sobre a mesa escura; as ondas âmbar acendem a partir do Sudeste;
// pequenas abelhas saem dos alvéolos acesos e se juntam numa nuvem. T7 = órbita de 45° (de cima → três quartos).
// =====================================================================================================================
const SE = mapaXZ(-46.6, -23.0);
const ORB9a: Orb = { c: [0.05, 0, 0.1], r: 11.5, yaw: graus(-10), el: graus(74), mm: 50 };
const ORB9b: Orb = { c: [SE[0] * 0.3, 0.1, SE[1] * 0.3], r: 9.5, yaw: graus(35), el: graus(36), mm: 50 };
export const cam09 = (f: number) => mixOrb(ORB9a, ORB9b, kTrans("T7", f));
const ACESOS = ALVEOLOS.map((a, i) => ({ ...a, i })).filter((a) => a.h < 0.93).sort((x, y) => hash(x.i, 9) - hash(y.i, 9)).slice(0, 80);
const NUVEM9: Vec3 = [0.4, 1.35, 0.6];
const vooS09: Voo = (i, t) => { const b = B.s09, a = ACESOS[i], t0 = b.saem + 0.006 * i, k = c01((t - t0) / 0.9); if (k <= 0) return null; const p0: Vec3 = [a.x, 0.12, a.z], ang = 2 * PI * hash(i, 4) + t * 2.2, R = 0.25 + 0.35 * hash(i, 5), p1: Vec3 = [NUVEM9[0] + R * Math.cos(ang), NUVEM9[1] + 0.35 * (hash(i, 6) - 0.5), NUVEM9[2] + R * Math.sin(ang)]; const ks = sua(k, 0, 1), p = v3(v3(p0, [p0[0], 0.7, p0[2]], ks), v3([p0[0], 0.7, p0[2]], p1, ks), ks); return { p, dir: [p1[0] - p0[0] + 0.001, p1[1] - p0[1], p1[2] - p0[2]], s: 0.13 * c01(k * 6) }; };
export const S09: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f), ent = mola(t, b.entra - 0.1, 0.7);
  return (<AbsoluteFill style={{ backgroundColor: "#0B0806" }}>
    <CenaB cam={cam} fundo={"#0B0806"} alvo={[0, 0, 0]} area={3.5} chave={0.7} amb={0.55} rim={1.1} corChave="#FFE2B0" hemi={["#FFE9C0", "#120C08"]} corRim="#FFB060" near={0.02} far={60}>
      <MESA />
      <group position={[0, 0.0, 0]}><MapaFavo t={t} entra={0.35 + 0.65 * ent} onda={Math.max(0, t - b.ondas)} /></group>
      <Enxame n={ACESOS.length} t={t} voo={vooS09} />
    </CenaB>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 50%, rgba(5,3,2,0.55) 100%)" }} />
    <Rotulo2 t={t} a={[b.texto, "NO BRASIL", "mant"]} b={[b.texto2, "QUASE TODAS AFRICANIZADAS", "mant"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — ATACAM EM GRUPO: o jardim aberto; a nuvem de abelhas vem em direção à câmera, mais densa e maior; as da frente
// ficam grandes e o enxame se abre em leque. T8 = dolly para trás, sem nunca deixar o enxame encostar na câmera.
// =====================================================================================================================
export const cam10 = (f: number): Cam => { const k = kTrans("T8", f), d = sua(f / FPS, 21.55, 23.2); return camMM([mix(0.3, 0.36, k), mix(0.95, 1.02, k), mix(2.5, 3.75, k)], [mix(0.0, 0.05, d), 0.85, mix(-1.2, -0.2, d)], 35); };
const N10 = 240;
const vooS10 = (cam: (f: number) => Cam): Voo => (i, t) => {
  const b = B.s10, ap = c01((t - b.entra + 0.06 - 0.3 * hash(i, 1) * (i > 110 ? 1 : 0) - (i > 110 ? b.densa - b.entra : 0)) / 0.25);
  if (ap <= 0) return null;
  const a = 2 * PI * hash(i, 2), r = Math.sqrt(hash(i, 3)), dt = t - 21.55, z0 = -3.6 - 1.2 * hash(i, 4);
  const avanca = 2.0 * dt + 0.9 * dt * dt * (0.6 + 0.8 * hash(i, 5)), leque = sst(t, b.leque, b.leque + 0.35) * (0.5 + hash(i, 6));
  const zc = Math.min(cam(t * FPS).pos[2] - 0.75, z0 + avanca);
  const x = 0.75 * r * Math.cos(a) * (1 + 1.4 * leque) + 0.12 * Math.sin(t * 6 + i), y = 1.0 + 0.45 * r * Math.sin(a) * (1 + 0.6 * leque) + 0.08 * Math.sin(t * 8 + i * 1.3);
  return { p: [x, y, zc], dir: [0.2 * Math.cos(a) * leque, 0.05, 1], s: 0.095 * (0.8 + 0.4 * hash(i, 7)) * bat(ap, 0, 1) };
};
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(10), b = B.s10, cam = cam10(f), ent = mola(t, b.entra - 0.06, 0.6);
  const voo = React.useMemo(() => vooS10(cam10), []);
  return (<AbsoluteFill>
    <JardimCam cam={cam} t={t} luz={0.9 + 0.1 * ent}>
      <Enxame n={N10} t={t} voo={voo} />
    </JardimCam>
    <Rotulo t={t} em={b.texto} texto="ATACAM EM GRUPO" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — TIRE O FERRÃO NA HORA: close do antebraço do Palito (a pele em 3D com o CONTORNO marrom do traço dele, escalado) e
// a mão (a bolinha marrom do Palito com o polegar): a unha raspa de lado e o conjunto do ferrão sai de uma vez, com a
// bolsa ainda pulsando; o relógio fantasma (só ponteiros) gira rápido. Câmera em dolly lento lateral.
// =====================================================================================================================
const RB = 0.62; // raio do antebraço (unidades do macro)
const corBraco = (x: number, z: number, y: number, halo: number, cc: THREE.Color) => { const r = Math.hypot(x, z) + Math.max(0, -y) * 0.4; cc.set(mixCor(CB.pessego, CB.coral, halo * Math.exp(-((r / 0.32) ** 2)) * 0.9 + halo * 0.3 * Math.exp(-((r / 0.6) ** 2)))); };
const Antebraco: React.FC<{ halo: number }> = ({ halo }) => {
  const geo = React.useMemo(() => { const g = new THREE.CylinderGeometry(RB, RB, 16, 96, 60, true); g.rotateZ(PI / 2); g.translate(0, -RB, 0); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.getAttribute("position").count * 3), 3)); return g; }, []);
  const m = mat("braco", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }));
  const borda = mat("bracoBorda", () => new THREE.MeshBasicMaterial({ color: CB.traco, side: THREE.BackSide }));
  React.useLayoutEffect(() => { const p = geo.getAttribute("position"), c = geo.getAttribute("color"), cc = new THREE.Color(); for (let i = 0; i < p.count; i++) { corBraco(p.getX(i), p.getZ(i), p.getY(i), halo, cc); c.setXYZ(i, cc.r, cc.g, cc.b); } c.needsUpdate = true; });
  return (<group>
    <mesh geometry={geo} material={m} />
    <mesh geometry={G("bracoHull", () => { const g = new THREE.CylinderGeometry(RB * 1.075, RB * 1.075, 16, 64, 1, true); g.rotateZ(PI / 2); g.translate(0, -RB, 0); return g; })} material={borda} />
  </group>);
};
const Mao: React.FC<{ p: Vec3; dedo: Vec3; op?: number }> = ({ p, dedo, op = 1 }) => {
  const mk = useOp(mat("maoM", () => new THREE.MeshStandardMaterial({ color: CB.traco, roughness: 0.55 })), op), mu = useOp(mat("unha", () => new THREE.MeshStandardMaterial({ color: CB.creme, roughness: 0.3, emissive: "#3A2A10", emissiveIntensity: 0.15 })), op);
  const ref = React.useRef<THREE.Mesh>(null), L = Math.hypot(dedo[0] - p[0], dedo[1] - p[1], dedo[2] - p[2]);
  React.useLayoutEffect(() => { const o = ref.current; if (!o) return; o.position.set(...p); o.lookAt(...dedo); o.rotateX(PI / 2); o.scale.set(0.13, L, 0.13); });
  const dir = [(dedo[0] - p[0]) / L, (dedo[1] - p[1]) / L, (dedo[2] - p[2]) / L];
  return (<group>
    <mesh geometry={G("esfMao", () => new THREE.SphereGeometry(1, 32, 24))} material={mk} position={p} scale={0.5} />
    <mesh ref={ref} geometry={G("dedoG", () => { const g = new THREE.CapsuleGeometry(1, 1, 8, 16); g.translate(0, 0.5, 0); g.scale(1, 0.85, 1); return g; })} material={mk} />
    <mesh geometry={G("unhaG", () => new THREE.SphereGeometry(1, 20, 14))} material={mu} position={[dedo[0] - dir[0] * 0.02, dedo[1] + 0.07, dedo[2] + 0.05]} scale={[0.12, 0.05, 0.1]} />
  </group>);
};
const ORB11: Orb = { c: [0.1, -0.05, 0], r: 7.4, yaw: graus(-4), el: graus(9), mm: 50 };
export const cam11 = (f: number, t: number) => { const k = sua(t, 23.2, 24.8); return camOrb({ ...ORB11, c: [mix(-0.45, 0.45, k), ORB11.c[1], ORB11.c[2]], yaw: graus(mix(-8, 4, k)) }); };
export const S11: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(11), b = B.s11, cam = cam11(f, t), ent = mola(t, b.entra - 0.06, 0.6);
  const raspa = sua(t, b.raspa - 0.05, b.raspa + 0.22), sai = t >= b.raspa + 0.05 ? t - (b.raspa + 0.05) : 0;
  const ps = 0.5 - 0.5 * Math.cos((2 * PI * t) / 0.5), clareia = sst(t, b.cai, b.cai + 0.4);
  // o ferrão: preso → arrancado para a esquerda, gira e cai (gravidade), saindo pela borda de baixo
  const fp: Vec3 = sai > 0 ? [-1.6 * sai - 0.4 * sai * sai, 0.9 * sai - 3.6 * sai * sai, 0.4 * sai] : [0, 0, 0];
  const giro = sai > 0 ? 7 * sai + 3 * sai * sai : 0;
  const dedo: Vec3 = [mix(0.62, -0.55, raspa) + 2.4 * (1 - ent), 0.06 + 0.2 * (1 - ent), mix(0.22, 0.18, raspa)];
  const palma: Vec3 = [dedo[0] + 1.25, dedo[1] + 0.55 - 0.1 * raspa, dedo[2] + 0.75];
  return (<AbsoluteFill>
    <JardimCam cam={noMundo(cam, [0.6, 0.5, 1.4])} t={t} borra={BORRA0} />
    <Macro cam={cam} alvo={[0, 0, 0]}>
      <group position={[0, -0.5 * (1 - ent), 0]}><Antebraco halo={0.85 * (1 - 0.7 * clareia)} /></group>
      <HaloPicada a={0.5 * (1 - 0.7 * clareia)} r={0.45} y={0.006} />
      <group position={fp} rotation={[0, 0, giro]}><Ferrao pBolsa={[0.01, 0.27, 0]} pulso={0.07 * ps} topoFio={[0.22, 0.5, 0.02]} musc={1} fio={1} ganglio={0.2 + 0.6 * ps ** 3} desce={[0.04 * raspa, 0.04 * raspa]} /></group>
      <Mao p={palma} dedo={dedo} />
      <group position={[-0.95, 1.55, -0.9]} scale={0.62}><RelogioFantasma t={t} k={mola(t, b.texto, 0.5)} giro={2 * PI * 1.8 * Math.max(0, t - b.texto)} /></group>
    </Macro>
    <Rotulo t={t} em={b.texto} texto="TIRE NA HORA" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S12 — E SAIA DE PERTO (+ LOOP): o jardim aberto; o Palito levanta do banco e sai andando rápido para a direita, saindo
// do quadro por inteiro. T9 = a câmera sobe, atravessa a nuvem de abelhas e mergulha no macro da abelha presa (o grupo
// do macro mora no jardim, em escala de maquete), chegando no enquadramento EXATO do quadro 0 no quadro 1589.
// =====================================================================================================================
const P12a: Vec3 = [0.22, 0.58, 2.6], A12a: Vec3 = [0.02, 0.4, 0];
const C12: Vec3 = [-0.05, 1.38, 2.05], CA12: Vec3 = [-0.35, 0.9, 0.7];
const CAM0M = noMundo(CAM0);
const bz = (a: Vec3, c: Vec3, b: Vec3, k: number) => v3(v3(a, c, k), v3(c, b, k), k);
export const cam12 = (f: number): Cam => {
  if (f >= TRANS.T9.b) return CAM0M;
  const k = kTrans("T9", f), pre = sua(f / FPS, 24.8, 24.95);
  const pos = bz([P12a[0] + 0.03 * pre, P12a[1], P12a[2]], C12, CAM0M.pos, k), alvo = bz(A12a, CA12, CAM0M.alvo, k);
  const mm = mix(35, 85, k ** 2.2);
  return { pos, alvo, fov: 2 * Math.atan(18 / mm) * 180 / PI, rolagem: 0 };
};
/** a nuvem de abelhas no caminho da câmera (some saindo para cima e encolhendo antes do fim) */
const NUVEM12: Vec3 = [-0.12, 1.28, 1.7];
const vooS12: Voo = (i, t) => { const a = 2 * PI * hash(i, 1) + t * (1.2 + 0.8 * hash(i, 2)) * (i % 2 ? 1 : -1), r = 0.12 + 0.32 * Math.sqrt(hash(i, 3)), el = (hash(i, 4) - 0.5) * 0.5;
  const dis = sst(t, 25.95 + 0.15 * hash(i, 5), 26.3 + 0.1 * hash(i, 5)), p: Vec3 = [NUVEM12[0] + r * Math.cos(a) * (1 + 2 * dis), NUVEM12[1] + el + 1.2 * dis, NUVEM12[2] + r * Math.sin(a) * (1 + 2 * dis)];
  const s = 0.055 * (0.8 + 0.4 * hash(i, 6)) * (1 - sst(t, 26.05 + 0.1 * hash(i, 7), 26.3 + 0.1 * hash(i, 7)));
  return s > 0.0005 ? { p, dir: [-Math.sin(a), 0.15, Math.cos(a)], s } : null; };
export const HIP12a = HIP3;
const HIP12b: Vec3 = [HIP3[0] + 0.02, 0.32, HIP3[2] + 0.12];
export const R12 = { x0: -0.7, x1: 0.75, y0: -1.72, y1: 0.85 };
export const palS12 = (t: number) => {
  const b = B.s12, lev = sua(t, b.entra - 0.02, b.entra + 0.25), anda = Math.max(0, t - 25.0);
  const x = 1.35 * anda * Math.min(1, anda / 0.25 + 0.0) - (anda < 0.25 ? 1.35 * anda * (1 - anda / 0.25) * 0.5 : 0);
  const hip: Vec3 = [mix(HIP12a[0], HIP12b[0], lev) + x, mix(HIP12a[1], HIP12b[1], lev) + 0.015 * Math.abs(Math.sin((PI * anda) / 0.36)) * c01(anda * 4), mix(HIP12a[2], HIP12b[2], lev) - 1.8 * x];
  const ciclo = 0.5 - 0.5 * Math.cos((2 * PI * anda) / 0.72), andaK = c01(anda / 0.15);
  const pose = mixPose(mixPose(POSE.sentado, POSE.emPe, lev), mixPose(POSE.passo, POSE.passo2, ciclo), andaK * 0.9);
  return { hip, pose: { ...pose, tr: pose.tr * 0.4, cab: pose.cab * 0.3 }, lev };
};
/** quadro em que o Palito começa a sair pela borda direita (até aí ele fica inteiro) */
export const SAI12 = (() => { for (let f = 1488; f < 1590; f++) { const c = caixaPal(cam12(f), palS12(f / FPS).hip, R12); if (c.x1 > 1080) return f; } return 1590; })();
export const FORA12 = (() => { for (let f = 1488; f < 1590; f++) { const c = caixaPal(cam12(f), palS12(f / FPS).hip, R12); if (c.x0 > 1080) return f; } return 1590; })();
export const S12: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(12), b = B.s12, cam = cam12(f), tau = f - 1589, tt = tau / FPS, ent = mola(t, b.entra - 0.06, 0.6);
  const k = kTrans("T9", f), borra = BORRA0 * sst(k, 0.5, 1), op = sst(f, 1543, 1572);
  const p = palS12(t), fora = f >= FORA12;
  const serio = { ...EXPR.neutro, sobE: 8, sobD: 8, syE: 0.012, syD: 0.012, bw: 0.16, ba: 0, bs: -0.05, oxE: 0.5, oxD: 0.5, perf: 0.35 * c01((t - 24.95) * 6) };
  const camL = doMundo(cam);
  return (<AbsoluteFill>
    <JardimCam cam={cam} t={tt} borra={borra} luz={0.92 + 0.08 * ent}>
      <Enxame n={150} t={t} voo={vooS12} />
    </JardimCam>
    {!fora ? <PalMundo cam={cam} ancora3={p.hip} nome="S12" t={t} semente={7} pose={p.pose} caixaRel={R12} minAlt={420} inteiro={f < SAI12} faixa={f < SAI12 ? [0, 1320] : undefined} sombra={0} expr={mixExpr(EXPR.neutro, serio, c01((t - b.entra) * 5))} /> : null}
    {op > 0.002 ? <GanchoMacro t={tt} tau={tau} cam={f >= TRANS.T9.b ? CAM0 : camL} op={op} /> : null}
    <Rotulo t={t} em={b.texto} texto="E SAIA DE PERTO" tom="menta" mostra={txt} ate={b.gancho - 12 / FPS} />
    {txt ? <Topo linhas={GANCHO} em={b.gancho - 10 / FPS} t={t} q={10} /> : null}
  </AbsoluteFill>);
};
export { presaGancho, toraxDe, m3, Abelha, Pele, Ferrao };
