// Cenas do Short "cabelo": 21 planos (um por fala), cada um com seus sub-cortes. Constante: a fresta onde o dedo toca o
// fio (ou o próprio fio, nos planos sem dedo) fica no centro exato da tela; a escala muda em volta.
// Nenhum rosto. Rosa-quente só nas escamas levantadas, no dano e no nó. Brilho = branco quente.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { c01, hash, mix, pulso, useT } from "../papel/base";
import { G, Pc, casca, cx, mat, type Pov } from "../mosca/base";
import { l3, olha } from "../cachorro/geo";
import { Brilho, C_FIO, CapaLisa, CenaF, Dedo3D, EXP, Escamas, FIO, Miolo, N_ENT, ROSA, TINTA_F, Tubo, enrola, mFio, sm, texCorte, type EstadoE } from "./fio";
import { M, PL, SUB, TL } from "./tempo";

export const idx = (t: number, cs: number[]) => { let i = 0; cs.forEach((c, j) => { if (t >= c) i = j; }); return i; };
export const SAI = (x: number) => 1 - (1 - c01(x)) ** 3;
export const u01 = (t: number, a: number, b: number) => c01((t - a) / (b - a));
/** câmera em p olhando para a (o alvo cai no centro exato da tela); k empurra em direção ao alvo */
export const C = (p: Vec3, a: Vec3 = [0, 0, 0], fov = 40, k = 0, rol = 0): Pov => olha(l3(p, a, k), a, fov, rol);
export const soco = (t: number, em: number, f = 0.12, dur = 0.35) => 1 - f * pulso(t, em, dur);
export const O: Vec3 = [0, 0, 0];

// ---------- 2D por cima da cena ----------
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, color: N.tinta, letterSpacing: "-0.01em", lineHeight: 1, whiteSpace: "nowrap" };
/** etiqueta: pílula creme com contorno de tinta; `k` = entrada (0..1) */
export const Etq: React.FC<{ x: number; y: number; texto: string; k?: number; tam?: number; escura?: boolean; bate?: number; rot?: number }> = ({ x, y, texto, k = 1, tam = 50, escura = false, bate = 0, rot = 0 }) => k <= 0.01 ? null : (
  <div style={{ ...TXT, left: x, top: y, fontSize: tam, padding: `${Math.round(tam * 0.24)}px ${Math.round(tam * 0.42)}px`, borderRadius: 10, backgroundColor: escura ? N.tinta : N.papelL, color: escura ? N.papelL : N.tinta, border: `4px solid ${escura ? N.papelL : N.tinta}`, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${(0.6 + 0.4 * SAI(k)) * (1 + 0.16 * bate)})`, opacity: c01(k * 3), boxShadow: "0 5px 0 rgba(43,29,20,0.22)" }}>{texto}</div>
);

// ================= o dedo e o fio em escala de mão (L01, L02, L21, capas) =================
/** quanto o fio já deu de volta (rad) em tl (tl = 0 é o frame 0; antes dele o loop chega em movimento) */
const voltas = (tl: number) => {
  if (tl < 0) return Math.PI * (1.6 + tl + 0.18 * tl * tl);
  if (tl < SUB.cima1) return Math.PI * (2 - 0.4 * Math.exp(-2.5 * tl));
  if (tl < SUB.nova1) return Math.PI * (1.95 + 2.05 * sm(SUB.cima1, M.estica + 0.1, tl));
  return Math.PI * (4 - 0.7 * sm(M.escorrega, M.escorrega + 0.5, tl) + 2.1 * sm(M.volta3, M.volta3 + 1.0, tl));
};
const folgaEm = (tl: number) => tl < SUB.cima1 ? 1.1 * (1 - sm(-0.4, M.aperta1, tl)) - 0.35 * pulso(tl, M.aperta1, 0.5) : tl < SUB.nova1 ? 0.5 * (1 - sm(SUB.cima1, M.estica, tl)) - 0.3 * pulso(tl, M.estica, 0.4) : 1.5 * sm(M.escorrega, M.escorrega + 0.35, tl) * (1 - sm(M.volta3 + 0.3, M.volta3 + 0.9, tl));
const R_MAO = 1.35;
/** pintas rosa-quente no fio (as escamas levantadas, vistas de longe) */
const Pintas: React.FC<{ pts: Vec3[]; n?: number; s?: number }> = ({ pts, n = 46, s = 0.5 }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => { const m = ref.current; if (!m) return; const o = new THREE.Object3D(); for (let i = 0; i < n; i++) {
    const j = Math.min(pts.length - 2, N_ENT - 14 + Math.floor((i / n) * 150 + hash(i, 5) * 3)), p = pts[j], q = pts[j + 1], t = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), a = new THREE.Vector3(0.3, 0.2, 1).cross(t).normalize(), b = t.clone().cross(a), an = (hash(i, 6) - 0.5) * 2.6 - 1.57;
    o.position.set(p[0] + (Math.cos(an) * a.x + Math.sin(an) * b.x) * R_MAO * 0.98, p[1] + (Math.cos(an) * a.y + Math.sin(an) * b.y) * R_MAO * 0.98, p[2] + (Math.cos(an) * a.z + Math.sin(an) * b.z) * R_MAO * 0.98); const e = s * (0.7 + 0.6 * hash(i, 7)); o.scale.set(e, e, e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.instanceMatrix.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[G("cb-pinta", () => new THREE.IcosahedronGeometry(1, 1)), mat("cb-pintaM", () => new THREE.MeshStandardMaterial({ color: ROSA, roughness: 0.5, emissive: new THREE.Color(ROSA), emissiveIntensity: 0.35 })), n]} frustumCulled={false} />;
};
export const CAM_A: Pov = C([-150, 20, 133], O, 40), CAM_B: Pov = C([14, 196, 84], O, 40), CAM_C: Pov = C([125, -33, 158], O, 36);
/** o macro do frame 0 (e do último plano): o fio dá a volta no dedo e aperta; `dano` = pintas rosa-quente no fio */
export const Mao0: React.FC<{ tl: number; pov: Pov; dano?: boolean; sobre?: React.ReactNode; pintas?: number; children?: React.ReactNode }> = ({ tl, pov, dano = false, sobre, pintas = 46, children }) => {
  const pts = enrola(voltas(tl), { folga: folgaEm(tl), t: tl, desliza: 0.3 * sm(M.escorrega, M.escorrega + 0.5, tl) }), c = pts[N_ENT];
  return (
    <CenaF pov={pov} area={150} alvo={[20, -10, -10]} amb={0.56} dir={1.05} sobre={sobre}>
      {/* a fresta (onde o fio toca o dedo) fica sempre na origem = centro exato da tela */}
      <group position={[-c[0], -c[1], -c[2]]}>
        <Dedo3D aperta={pulso(tl, M.aperta1, 0.5) + pulso(tl, M.estica, 0.4)} />
        <Tubo pts={pts} r={(u) => R_MAO * (1 - 0.9 * sm(0.985, 1, u))} ns={12} m={mFio()} k={casca(0.16, TINTA_F)} cor={() => C_FIO} />
        {dano ? <Pintas pts={pts} n={pintas} /> : null}
      </group>
      {children}
    </CenaF>
  );
};

// ================= L01: [gancho] a volta fechando · o mesmo gesto de cima · o fio escorrega e uma nova volta começa =================
export const P01: React.FC = () => {
  const t = useT(), s = idx(t, [0, SUB.cima1, SUB.nova1]);
  const vivo = (p: Pov, a: number): Pov => C([p.p[0] + a * Math.sin(t * 1.9), p.p[1] + a * 0.7 * Math.sin(t * 2.6 + 1), p.p[2]], O, p.fov);
  if (s === 0) return <Mao0 tl={t} pov={vivo(C(CAM_A.p, O, 40, 0.1 * SAI(t / 0.8)), 2)} />;
  if (s === 1) return <Mao0 tl={t} pov={vivo(C(CAM_B.p, O, 40, 0.08 * u01(t, SUB.cima1, SUB.nova1) + 0.05 * pulso(t, M.estica, 0.4)), 2)} />;
  return <Mao0 tl={t} pov={vivo(C(CAM_C.p, O, 36, 0.12 * u01(t, SUB.nova1, PL(2))), 2)} />;
};

// ================= L02: zoom contínuo da mão para o fio: o dedo vira fundo desfocado e o fio enche a tela como um cano =================
export const P02: React.FC = () => {
  const t = useT(), k = sm(PL(2), M.cano + 0.12, t), D = 200 * Math.pow(10.5 / 200, k), tl = PL(2) - 0.01 + (t - PL(2)) * 0.25;
  const d = new THREE.Vector3(mix(0.5, 0, k), mix(-0.14, 0, k), 1).normalize(), alvo: Vec3 = [0, 0, mix(0, R_MAO, k)];
  const pts = enrola(voltas(tl), { folga: folgaEm(tl) * (1 - k), t: tl, desliza: 0.3 }), c = pts[N_ENT];
  return (
    <CenaF pov={olha([alvo[0] + d.x * D, alvo[1] + d.y * D, alvo[2] + d.z * D], alvo, mix(36, 40, k))} area={mix(150, 26, k)} alvo={[0, 0, 0]} amb={0.6} dir={1.05}>
      <group position={[-c[0], -c[1], -c[2]]}>
        <Dedo3D relevo={1 - 0.6 * k} />
        <Tubo pts={pts} r={R_MAO} ns={24} m={mFio()} k={casca(mix(0.16, 0.03, k), TINTA_F)} cor={() => C_FIO} />
      </group>
    </CenaF>
  );
};

// ================= o fio em macro (reto em x, raio 1) =================
export const K0 = -110, K1 = 110;
type FioP = { estado?: (k: number, j: number) => EstadoE | null; capa?: [number, number] | null; k0?: number; k1?: number; children?: React.ReactNode };
export const FioMacro: React.FC<FioP> = ({ estado, capa = null, k0 = K0, k1 = K1, children }) => (
  <group>
    <Miolo x0={k0 * EXP - 0.5} x1={k1 * EXP + 1.2} />
    <Escamas k0={k0} k1={k1} estado={estado} />
    {capa ? <CapaLisa x0={capa[0]} x1={capa[1]} /> : null}
    {children}
  </group>
);
export const SOL_RAS: Vec3 = [-0.8, 0.42, 0.42];

// ================= L03: o fio gira 90° (liso e brilhante) · a luz rasante passa · o relevo das escamas =================
export const P03: React.FC = () => {
  const t = useT(), s = idx(t, [PL(3), SUB.luz3, SUB.perto3]);
  const xf = t < SUB.luz3 ? -17 : t < SUB.perto3 ? mix(-7, 8, u01(t, SUB.luz3, SUB.perto3)) : mix(8, 22, sm(SUB.perto3, PL(4), t)); // frente da luz: atrás dela as escamas aparecem
  const corpo = <FioMacro capa={[xf, 38]}><Brilho x={0} larg={60} forca={0.55} ang={0.75} x0={xf} x1={38} r={1.22} /><Brilho x={xf} larg={1.6} forca={1.5} ang={0.75} fino={0.9} x0={xf - 5} x1={xf + 5} r={1.3} /></FioMacro>;
  if (s === 0) { const k = sm(PL(3), M.liso + 0.25, t); return <CenaF pov={C([mix(0, -3.5, k), mix(0, 3.2, k), 15], O, 40, 0, (Math.PI / 2) * (1 - k))} area={24} longe={[620, 6]} perto={[1320, 6]}>{corpo}</CenaF>; }
  if (s === 1) { const k = u01(t, SUB.luz3, SUB.perto3); return <CenaF pov={C([mix(-9, -4, k), 4.2, 12.5], [xf * 0.25, 0, 0], 40)} sol={SOL_RAS} area={24} longe={[600, 6]} perto={[1340, 6]}>{corpo}</CenaF>; }
  const k = u01(t, SUB.perto3, PL(4));
  return <CenaF pov={C([mix(1.5, 3.2, k), 3.1, 5.6], [mix(2.2, 3.6, k), 0.75, 0], 40)} sol={SOL_RAS} area={12} dir={1.15} longe={[560, 7]} perto={[1380, 7]}>{corpo}</CenaF>;
};

// ================= L04: corte ao longo do fio: as escamas entram uma a uma · a pilha de perto · telhas de telhado =================
const KA = -4; // primeiro anel que entra em cena na L04
const Telhado: React.FC<{ k: number; some: number }> = ({ k, some }) => {
  const m = React.useMemo(() => ({ telha: new THREE.MeshStandardMaterial({ color: "#B98A5A", roughness: 0.85, transparent: true }), ripa: new THREE.MeshStandardMaterial({ color: "#B9A27C", roughness: 0.9, transparent: true }) }), []);
  m.telha.opacity = 1 - some; m.ripa.opacity = 1 - some;
  const g = G("cb-telha", () => { const c = new THREE.CylinderGeometry(0.42, 0.5, 1.9, 20, 1, true, -Math.PI / 2, Math.PI); c.rotateZ(Math.PI / 2); return c; });
  if (k <= 0.01 || some >= 0.99) return null;
  return (
    <group position={[0.4, 2.5, -0.2]} scale={0.4 * (0.6 + 0.4 * SAI(k))}>
      <Pc g={cx(11, 0.22, 1.2)} m={m.ripa} k={some > 0.02 ? null : casca(0.03, TINTA_F)} p={[0, -0.3, 0]} r={[0, 0, -0.07]} />
      {Array.from({ length: 8 }, (_, i) => { const e = c01(k * 2.2 - i * 0.12); return e <= 0 ? null : <group key={i} position={[-4.6 + i * 1.22, 0.06 + i * -0.085 + (1 - SAI(e)) * 1.4, 0]} rotation={[0, 0, -0.17]}><mesh geometry={g} material={m.telha} castShadow />{some > 0.02 ? null : <mesh geometry={g} material={casca(0.03, TINTA_F)} />}</group>; })}
    </group>
  );
};
export const P04: React.FC = () => {
  const t = useT(), s = idx(t, [PL(4), SUB.pilha4, SUB.telha4]);
  // as escamas dos anéis KA.. entram uma a uma (3 quadros entre uma e a próxima), caindo no lugar
  const estado = (k: number, j: number): EstadoE | null => { if (k < KA) return null; const e = (t - (PL(4) + 0.1 + (k - KA) * 0.1 + j * 0.011)) / 0.22; return e <= 0 ? { vis: 0 } : { vis: c01(e * 3), alto: 1.6 * (1 - SAI(e)) }; };
  const meio = (
    <group>
      {/* metade de trás do miolo + a face do corte (z = 0): o fio por dentro, fibroso */}
      <mesh geometry={G("cb-meio", () => { const g = new THREE.CylinderGeometry(1.035, 1.035, 80, 32, 1, true, Math.PI / 2, Math.PI); g.rotateZ(Math.PI / 2); return g; })} material={mat("cb-meioM", () => new THREE.MeshStandardMaterial({ color: FIO, roughness: 0.6, side: THREE.DoubleSide }))} castShadow receiveShadow />
      <mesh geometry={G("cb-face", () => new THREE.PlaneGeometry(80, 2.07))} material={mat("cb-faceM", () => { const x = texCorte().clone(); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(5, 1); x.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: x, roughness: 0.85 }); })} position={[0, 0, 0]} receiveShadow />
      <Escamas k0={-60} k1={60} estado={estado} arco={(fi) => Math.sin(fi) < 0.12} />
    </group>
  );
  if (s === 0) return <CenaF pov={C([mix(-2.5, 0.5, u01(t, PL(4), SUB.pilha4)), 3.6, 9], [0.6, 0.75, 0], 40)} sol={[-0.5, 0.7, 0.5]} area={16} longe={[520, 5]} perto={[1400, 6]}>{meio}</CenaF>;
  if (s === 1) return <CenaF pov={C([mix(0.6, 1.6, u01(t, SUB.pilha4, SUB.telha4)), 1.9, 4.4], [mix(0.8, 1.6, u01(t, SUB.pilha4, SUB.telha4)), 1.12, 0], 40)} sol={[-0.5, 0.7, 0.5]} area={10} longe={[500, 6]} perto={[1420, 7]}>{meio}</CenaF>;
  return <CenaF pov={C([0.4, 1.9, mix(12.8, 12, u01(t, SUB.telha4, PL(5)))], [0.4, 0.7, 0], 40)} sol={[-0.5, 0.7, 0.5]} area={14} perto={[1440, 6]}>{meio}<Telhado k={u01(t, M.igual - 0.03, M.igual + 0.3)} some={sm(M.telhas + 0.05, M.telhas + 0.5, t)} /></CenaF>;
};

// ================= L05: deitadas = brilho: a luz rasante corre pelo fio liso e a câmera vai junto =================
export const P05: React.FC = () => {
  const t = useT(), s = idx(t, [PL(5), SUB.fio5]);
  const xb = mix(-14, 9, sm(PL(5) + 0.1, M.brilha + 0.35, t)), f = 0.9 + 1.3 * pulso(t, M.brilha, 0.5);
  const corpo = <FioMacro><Brilho x={xb} larg={5.5} forca={f} ang={0.7} /><Brilho x={0} larg={70} forca={0.35} ang={0.7} /></FioMacro>;
  if (s === 0) return <CenaF pov={C([mix(-7, -4, u01(t, PL(5), SUB.fio5)), 4.4, 13], [xb * 0.3, 0, 0], 40)} sol={SOL_RAS} area={24} longe={[600, 6]} perto={[1340, 6]}>{corpo}</CenaF>;
  return <CenaF pov={C([xb - 2.4, 2.9, 7.2 * soco(t, M.brilha, 0.1)], [xb, 0.4, 0], 40)} sol={SOL_RAS} area={16} longe={[580, 6]} perto={[1360, 7]}>{corpo}</CenaF>;
};

export const P21: React.FC = () => { const t = useT(); return <Mao0 tl={t - TL} pov={C([CAM_A.p[0] + 2 * Math.sin((t - TL) * 1.9), CAM_A.p[1] + 1.4 * Math.sin((t - TL) * 2.6 + 1), CAM_A.p[2]], O, 40, 0.1 * SAI((t - TL) / 0.8))} dano />; };

