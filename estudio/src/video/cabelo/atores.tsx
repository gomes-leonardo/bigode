// Atores do Short "cabelo": as mãos em silhueta bege (montagem da L09), o calendário de 365 folhas, a mecha e o frizz,
// os cachos (molas), o nó num fio só, o pente de dentes bege, o couro cabeludo em corte com a régua, o corte do fio por
// dentro (células achatadas, imóveis) e a célula viva. Nenhum rosto. Rosa-quente só no dano e no nó.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { G, Pc, Seg, casca, cascaI, cil, cor, cx, liso, mat, pinta } from "../mosca/base";
import { c01, hash, mix } from "../papel/base";
import { C_FIO, C_ROSA, FIO, PELE, PELE_L, PELE_S, ROSA, TINTA_F, Tubo, mFio, mFioTex, mFioTexFosco, mixCor, rgb, sm } from "./fio";

const SAI = (x: number) => 1 - (1 - c01(x)) ** 3;
const V = (p: Vec3) => new THREE.Vector3(p[0], p[1], p[2]);

// ================= as mãos em silhueta (L09): o mesmo gesto, quatro situações =================
/** mecha em volta do indicador: desce do alto, dá `voltas` no dedo (eixo a→b) e a ponta cai */
const mechaNoDedo = (a: Vec3, b: Vec3, raio: number, voltas: number, k: number, topo: Vec3): Vec3[] => {
  const d = V(b).sub(V(a)).normalize(), e1 = new THREE.Vector3(0, 0, 1).cross(d).normalize(), e2 = d.clone().cross(e1), out: Vec3[] = [], L = V(b).distanceTo(V(a));
  const em = (th: number) => V(a).addScaledVector(d, L * (0.72 - 0.085 * (th / (2 * Math.PI)))).addScaledVector(e1, Math.cos(th) * raio).addScaledVector(e2, Math.sin(th) * raio);
  const th0 = 1.9 + k * 0.5, p0 = em(th0);
  for (let i = 0; i < 12; i++) { const u = i / 12; out.push([mix(topo[0], p0.x, u ** 0.8) + 1.2 * Math.sin(u * 3 + k), mix(topo[1], p0.y, u), mix(topo[2], p0.z, u)]); }
  const n = 70, tot = voltas * 2 * Math.PI; for (let i = 0; i <= n; i++) { const p = em(th0 + (tot * i) / n); out.push([p.x, p.y, p.z]); }
  const pf = em(th0 + tot), tg = em(th0 + tot + 0.05).sub(pf).normalize(), q = pf.clone(); for (let i = 1; i <= 16; i++) { const u = i / 16, dd = tg.clone().multiplyScalar(1 - sm(0, 0.6, u)).add(new THREE.Vector3(0.05, -sm(0, 0.6, u), 0)).normalize(); q.addScaledVector(dd, 1.1); out.push([q.x, q.y, q.z]); }
  return out;
};
export type Situacao = "celular" | "livro" | "controle" | "mesa";
const texTela = () => pinta("cb-tela", 256, 512, (g, r) => { g.fillStyle = "#F6EEDC"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#CDBE9E"; g.fillRect(0, 0, 256, 54); for (let i = 0; i < 9; i++) { g.fillStyle = i % 3 === 0 ? "#D9C9A8" : "#E6DAC0"; g.fillRect(22, 78 + i * 46, 60 + r() * 150, 22); } g.fillStyle = "#B9A27C"; g.fillRect(22, 78, 212, 130); });
const texPagina = () => pinta("cb-pagina", 256, 384, (g, r) => { g.fillStyle = "#FBF5E6"; g.fillRect(0, 0, 256, 384); g.fillStyle = "#8A7355"; for (let i = 0; i < 20; i++) g.fillRect(24, 28 + i * 17, 150 + r() * 58, 5); });
const texMadeiraS = () => pinta("cb-madeira", 512, 512, (g, r) => { g.fillStyle = "#D9C29A"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 110; i++) { const y = r() * 512, x = r() * 512, l = 80 + r() * 300; g.strokeStyle = r() > 0.5 ? "#B99B6A" : "#EBDAB8"; g.globalAlpha = 0.55; g.lineWidth = 1.5 + r() * 3; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + (r() - 0.5) * 10, x + l * 0.7, y + (r() - 0.5) * 10, x + l, y + (r() - 0.5) * 6); g.stroke(); } g.globalAlpha = 1; }, true);
const std = (k: string, c: string, r = 0.8, map?: THREE.Texture) => mat(`cb-std-${k}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r, map }));
/** a mão em silhueta bege (indicador esticado, os outros fechados) enrolando a mecha; `k` = fase do gesto (0..1) */
export const MaoSilhueta: React.FC<{ k: number; sit: Situacao }> = ({ k, sit }) => {
  const P = liso("#DDBF92"), K = casca(0.16, N.tinta), gira = 0.16 * Math.sin(k * Math.PI * 2), a: Vec3 = [0, 0, 0], b: Vec3 = [-2.4 + 1.3 * Math.sin(k * Math.PI * 2), 9.2, 1.1 * Math.cos(k * Math.PI * 2)];
  const mecha = [0, 1, 2, 3].map((i) => mechaNoDedo(a, b, 1.75 + 0.22 * i, 1.4 + 1.3 * k, k + i * 0.4, [-3 + i * 0.9 - 1.5, 46, 0.4 * i]));
  return (
    <group>
      <group rotation={[0, 0, gira * 0.3]}>
        <Seg a={a} b={b} r={1.5} r2={1.2} m={P} k={K} sombra={false} /><Pc g={G("cb-bolaS", () => new THREE.SphereGeometry(1, 20, 14))} m={P} k={K} p={b} s={1.22} sombra={false} />
        {[[2.1, -0.4, 1.9], [4.1, -1.3, 1.85], [5.9, -2.5, 1.65]].map(([x, y, r], i) => <Seg key={i} a={[x - 0.3, y - 1.6, 0.6]} b={[x, y + 0.6, 0.9]} r={r} m={P} k={K} sombra={false} />)}
        <Seg a={[2.6, -4.4, 1.6]} b={[-1.3, -1.2, 1.9]} r={1.7} r2={1.35} m={P} k={K} sombra={false} />
        <Seg a={[0.4, -2.2, 0]} b={[6.2, -4.6, 0]} r={3.5} m={P} k={K} sombra={false} />
        <Seg a={[5.4, -4.6, 0]} b={[24, -30, -2]} r={3.5} r2={4.6} m={P} k={K} sombra={false} />
      </group>
      {mecha.map((pts, i) => <Tubo key={i} pts={pts} r={0.42} ns={7} m={liso(i % 2 ? FIO : "#57371F")} k={casca(0.07, TINTA_F)} sombra={false} />)}
      {sit === "celular" ? <group position={[-13, -11, 6]} rotation={[-0.25, 0.5, 0.16]}>
        <Pc g={cx(11, 21, 1)} m={std("cel", "#3A2A1E", 0.5)} k={casca(0.14)} /><mesh geometry={G("cb-telaG", () => new THREE.PlaneGeometry(9.6, 19))} material={std("tela", "#FFFFFF", 0.4, texTela())} position={[0, 0, 0.52]} />
        <Seg a={[-6.6, -8, 1]} b={[-3.6, -3.6, 1.6]} r={1.7} r2={1.4} m={P} k={K} sombra={false} /><Seg a={[-8, -9, -1]} b={[-9, -24, -2]} r={4} m={P} k={K} sombra={false} />
      </group> : null}
      {sit === "livro" ? <group position={[-10, -14, 5]} rotation={[-0.95, 0.25, 0.1]}>
        <Pc g={cx(27, 19, 0.7)} m={std("capa", "#8A7355")} k={casca(0.14)} p={[0, 0, -0.9]} />
        {[-1, 1].map((l) => <group key={l} position={[l * 6.6, 0, 0]} rotation={[0, l * -0.16, 0]}><Pc g={cx(13, 18, 1.5)} m={std("folhas", "#F3EAD3")} k={casca(0.12)} /><mesh geometry={G("cb-pagG", () => new THREE.PlaneGeometry(12.4, 17.4))} material={std("pag", "#FFFFFF", 0.9, texPagina())} position={[0, 0, 0.77]} /></group>)}
      </group> : null}
      {sit === "controle" ? <group position={[-12, -10, 7]} rotation={[-0.5, 0.35, 0.5]}>
        <Pc g={cx(6.4, 22, 2)} m={std("ctrl", "#4A3828", 0.55)} k={casca(0.14)} />
        {Array.from({ length: 15 }, (_, i) => <Pc key={i} g={cil(0.72, 0.72, 0.5, 14)} m={std(i === 0 ? "btnA" : "btn", i === 0 ? "#F2E3BF" : "#CDBE9E", 0.6)} k={casca(0.07)} p={[((i % 3) - 1) * 1.8, 8.2 - Math.floor(i / 3) * 2.5 - (i > 2 ? 1.6 : 0), 1.1]} r={[Math.PI / 2, 0, 0]} s={i === 0 ? 1.4 : 1} />)}
        <Seg a={[4.6, -9, 0.5]} b={[1.2, -3.2, 1.9]} r={1.7} r2={1.4} m={P} k={K} sombra={false} /><Seg a={[6, -10, -1]} b={[2, -26, -3]} r={4} m={P} k={K} sombra={false} />
      </group> : null}
      {sit === "mesa" ? <group position={[0, -19, 0]}>
        <Pc g={cx(120, 3, 40)} m={std("mesa", "#FFFFFF", 0.85, (() => { const t = texMadeiraS().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1.5); t.needsUpdate = true; return t; })())} k={casca(0.16)} p={[0, -1.5, 0]} />
        <group position={[-12, 0, 6]}><Pc g={cil(3.6, 3, 7, 28)} m={std("xic", "#F6EEDC", 0.4)} k={casca(0.12)} p={[0, 3.5, 0]} /><Pc g={cil(3.2, 3.2, 0.3, 28)} m={std("cafe", "#6B4A2E", 0.3)} p={[0, 6.9, 0]} sombra={false} /><Pc g={G("cb-asa", () => new THREE.TorusGeometry(1.9, 0.5, 8, 20))} m={std("xic", "#F6EEDC", 0.4)} k={casca(0.1)} p={[-3.9, 3.6, 0]} /><Pc g={cil(5.6, 5, 0.6, 28)} m={std("xic", "#F6EEDC", 0.4)} k={casca(0.1)} p={[0, 0.3, 0]} /></group>
      </group> : null}
    </group>
  );
};

// ================= o calendário: bloco de folhas no cavalete; as folhas arrancadas voam =================
/** `dia` = número na folha de cima; `soltas` = instantes (s) em que cada folha voa; `t` = agora */
export const Calendario: React.FC<{ dia: number; t: number; soltas?: number[]; p?: Vec3; s?: number; r?: Vec3; resto?: number; rotulo?: string }> = ({ dia, t, soltas = [], p = [0, 0, 0], s = 1, r = [-0.2, 0, 0], resto = 1, rotulo = "DIA" }) => {
  const tex = React.useMemo(() => { const c = document.createElement("canvas"); c.width = 384; c.height = 384; const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; }, []);
  const g = (tex.image as HTMLCanvasElement).getContext("2d")!;
  g.fillStyle = "#FBF5E6"; g.fillRect(0, 0, 384, 384); g.fillStyle = "#8A7355"; g.font = `700 54px ${FONTE_NANQUIM}, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(rotulo, 192, 58);
  g.fillStyle = N.tinta; g.font = `700 ${dia > 99 ? 200 : 236}px ${FONTE_NANQUIM}, sans-serif`; g.fillText(String(dia), 192, 222); g.strokeStyle = "#D9CBAA"; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 352); g.lineTo(344, 352); g.stroke(); tex.needsUpdate = true;
  const ref = React.useRef<THREE.InstancedMesh>(null), n = Math.max(1, soltas.length), th = 0.5 + 2.6 * resto;
  React.useLayoutEffect(() => { const m = ref.current; if (!m) return; const o = new THREE.Object3D(); soltas.forEach((t0, i) => {
    const a = t - t0, vivo = a > 0 && a < 0.95, k = c01(a / 0.95), ang = (hash(i, 31) - 0.5) * 2.6, vx = Math.sin(ang) * (20 + 16 * hash(i, 32)), vy = 20 + 12 * hash(i, 33), vz = 3 + 9 * hash(i, 34);
    o.position.set(vx * a, -1 + vy * a - 26 * a * a + 4 * Math.min(1, a * 8), th + 0.4 + vz * a); o.rotation.set(-1.2 * Math.min(1, a * 6) - a * (2 + 5 * hash(i, 35)), a * (hash(i, 36) - 0.5) * 9, a * (hash(i, 37) - 0.5) * 7); const e = vivo ? (1 - 0.45 * k) * (1 - sm(0.7, 1, k)) : 0; o.scale.set(e, e, e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.count = soltas.length; m.instanceMatrix.needsUpdate = true; });
  return (
    <group position={p} rotation={r} scale={s}>
      <Pc g={cx(17, 22, 0.8)} m={std("calB", "#B9A27C")} k={casca(0.12)} p={[0, 0, -0.4]} />
      <Pc g={cx(14, 14, 1)} m={std("calF", "#EFE4C8")} k={casca(0.1)} p={[0, -2.2, th / 2]} s={[1, 1, th]} />
      <mesh geometry={G("cb-calTopo", () => new THREE.PlaneGeometry(13.9, 13.9))} material={mat("cb-calTopoM", () => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }))} position={[0, -2.2, th + 0.02]} ref={(m) => { if (m) (m.material as THREE.MeshStandardMaterial).map = tex; }} />
      <Pc g={cx(15, 4.4, 1.2)} m={std("calC", "#5A4634")} k={casca(0.1)} p={[0, 7.6, 0.4]} />
      {Array.from({ length: 7 }, (_, i) => <Pc key={i} g={G("cb-argola", () => new THREE.TorusGeometry(1.1, 0.2, 8, 18))} m={std("calA", "#D9CBAA", 0.4)} k={casca(0.05)} p={[-6 + i * 2, 5.4, th * 0.5 + 0.4]} r={[0, Math.PI / 2, 0]} sombra={false} />)}
      <Seg a={[0, 8, -1]} b={[0, -12, -9]} r={0.7} m={std("calB", "#B9A27C")} k={casca(0.1)} />
      <instancedMesh ref={ref} args={[G("cb-folha", () => new THREE.PlaneGeometry(13.9, 13.9, 1, 1)), mat("cb-folhaM", () => new THREE.MeshStandardMaterial({ color: "#F3EAD3", roughness: 0.9, side: THREE.DoubleSide })), n]} position={[0, -2.2, 0]} frustumCulled={false} castShadow />
    </group>
  );
};

// ================= a mecha reta (muitos fios juntos) e o frizz =================
const MECHA = Array.from({ length: 46 }, (_, i) => { const r = 7.4 * Math.sqrt((i + 0.5) / 46), a = i * 2.39996; return { y: r * Math.cos(a), z: r * Math.sin(a), f: hash(i, 51) * 6, tom: hash(i, 52) }; });
export const Mecha: React.FC<{ x0?: number; x1?: number; dano?: number }> = ({ x0 = -90, x1 = 90, dano = 0.5 }) => (
  <group>{MECHA.map((m, i) => { const pts: Vec3[] = Array.from({ length: 26 }, (_, j) => { const x = mix(x0, x1, j / 25); return [x, m.y + 0.55 * Math.sin(x * 0.07 + m.f), m.z + 0.55 * Math.cos(x * 0.06 + m.f * 1.7)]; }); const c = mixCor(C_FIO, rgb("#6A4428"), m.tom);
    return <Tubo key={i} pts={pts} r={1} ns={8} m={mFioTexFosco()} k={casca(0.1, TINTA_F)} cor={(u, j) => (hash(i * 31 + j, 53) < 0.12 * dano ? C_ROSA : c)} />; })}</group>
);
const FRIZZ = Array.from({ length: 34 }, (_, i) => ({ x: -44 + 88 * hash(i, 61) , a: hash(i, 62) * Math.PI * 2, l: 12 + 22 * hash(i, 63), f: hash(i, 64) * 6, inc: (hash(i, 65) - 0.5) * 1.4, ord: hash(i, 66) }));
/** fiozinhos arrepiados saindo da mecha em halo; `k` = quanto cresceram (0..1, um depois do outro) */
export const Frizz: React.FC<{ k: number; t: number }> = ({ k, t }) => (
  <group>{FRIZZ.map((f, i) => { const g = c01((k * 1.5 - f.ord * 0.9) / 0.6); if (g <= 0.01) return null; const pts: Vec3[] = Array.from({ length: 22 }, (_, j) => { const u = j / 21, rr = 7.2 + f.l * u, a = f.a + 0.5 * Math.sin(u * 5 + f.f) * u + 0.05 * Math.sin(t * 2.2 + i) * u; return [f.x + f.inc * f.l * u + 1.6 * Math.sin(u * 7 + f.f) * u, rr * Math.cos(a), rr * Math.sin(a)]; });
    return <Tubo key={i} pts={pts} r={(u) => 0.32 * (1 - 0.6 * u)} ns={6} m={mFio()} cor={() => C_FIO} ate={SAI(g)} sombra={false} />; })}</group>
);

// ================= os cachos (molas) e o nó num fio só =================
/** um cacho pendurado: mola de raio A e passo `passo` em volta do eixo vertical (x, z); `curl` 0 = fio reto, 1 = mola */
export const cacho = (o: { x: number; z: number; A: number; passo: number; fase: number; y0: number; y1: number; n: number; curl?: number; t?: number }): Vec3[] => {
  const { x, z, A, passo, fase, y0, y1, n, curl = 1, t = 0 } = o;
  return Array.from({ length: n }, (_, i) => { const y = mix(y0, y1, i / (n - 1)), th = fase + ((y0 - y) / passo) * 2 * Math.PI, a = A * curl * (0.85 + 0.15 * Math.sin(y * 0.05 + fase)), bal = 0.6 * Math.sin(t * 1.4 + fase + y * 0.02); return [x + a * Math.cos(th) + bal, y, z + a * Math.sin(th)] as Vec3; });
};
const LOTE = Array.from({ length: 30 }, (_, i) => { const r = 10 + 60 * Math.sqrt((i + 0.5) / 30), a = i * 2.39996 + 0.7; return { x: r * Math.cos(a) * 1.5, z: r * Math.sin(a) * 0.55 - 48, A: 5.5 + 3 * hash(i, 81), passo: 9 + 5 * hash(i, 82), fase: hash(i, 83) * 6, tom: hash(i, 84) }; });
/** a mecha cacheada (fundo): muitos cachos pendurados; o herói (com o nó) fica em x = 0, z = 0 */
export const Cachos: React.FC<{ y0?: number; y1?: number; t?: number; n?: number; r?: number; quais?: number }> = ({ y0 = 140, y1 = -140, t = 0, n = 380, r = 1, quais = 30 }) => (
  <group>{LOTE.slice(0, quais).map((c, i) => <Tubo key={i} pts={cacho({ ...c, y0, y1, n, t })} r={r} ns={7} m={mFio()} cor={() => mixCor(C_FIO, rgb("#6E472A"), c.tom)} sombra={false} />)}</group>
);
const _rot = new THREE.Matrix4().makeRotationX(-0.4636);
const trevo = (tau: number, s: number) => { const c3 = Math.cos(3 * tau), q = new THREE.Vector3((2 + c3) * Math.cos(2 * tau) - 3, (2 + c3) * Math.sin(2 * tau), Math.sin(3 * tau)).applyMatrix4(_rot); return q.multiplyScalar(s); };
export const N_RAB = 60, N_NO = 170, N_FIO_NO = 2 * N_RAB + N_NO;
/** o fio com um nó (nó de trevo aberto: as pontas saem em linha): `s` = tamanho do nó (1,3 = apertado; 3 = frouxo); as
 *  pontas viram mola longe do nó (`A` = raio do cacho); `dobra` quebra a linha das pontas (o fio dobrando duro) */
export const fioComNo = (s: number, o: { A?: number; passo?: number; L?: number; dobra?: number; t?: number; e?: number } = {}): Vec3[] => {
  const { A = 6, passo = 11, L = 160, dobra = 0, t = 0, e = 1.1 } = o, out: Vec3[] = [];
  // as duas pontas correm lado a lado (afastadas 2e em z) para não se atravessarem ao sair do nó
  const rabo = (l: number, sg: number): Vec3 => { const k = sm(5, 32, l), th = ((sg * l) / passo) * 2 * Math.PI + (sg > 0 ? 0 : 2), a = A * k; return [a * Math.cos(th) - a + dobra * sg * Math.min(l, 9) * 0.5 + 0.5 * Math.sin(t * 1.4 + l * 0.02) * k, sg * l, a * Math.sin(th) - sg * e]; };
  for (let i = N_RAB; i >= 1; i--) out.push(rabo(L * (i / N_RAB) ** 1.7, -1));
  for (let i = 0; i < N_NO; i++) { const tau = (i / (N_NO - 1)) * 2 * Math.PI, q = trevo(tau, s); out.push([q.x, q.y, q.z + e * Math.cos(tau / 2)]); }
  for (let i = 1; i <= N_RAB; i++) out.push(rabo(L * (i / N_RAB) ** 1.7, 1));
  return out;
};
/** quanto do nó há em u (0..1 ao longo do fio): 1 dentro do nó, cai nas pontas */
export const noEm = (i: number) => { const a = N_RAB - 2, b = N_RAB + N_NO + 1; return i < a ? sm(a - 5, a, i) : i > b ? 1 - sm(b, b + 5, i) : 1; };

// ================= o pente (dentes bege) =================
export const Pente: React.FC<{ p: Vec3; r?: Vec3; s?: number; dentes?: number }> = ({ p, r = [0, 0, 0], s = 1, dentes = 15 }) => (
  <group position={p} rotation={r} scale={s}>
    <Pc g={cx(dentes * 9 + 10, 22, 7)} m={std("pente", "#E9D6B0", 0.55)} k={casca(0.35)} p={[0, 11, 0]} />
    {Array.from({ length: dentes }, (_, i) => <Seg key={i} a={[(i - (dentes - 1) / 2) * 9, 2, 0]} b={[(i - (dentes - 1) / 2) * 9, -44, 0]} r={2.7} r2={1.5} m={std("pente", "#E9D6B0", 0.55)} k={casca(0.3)} junta={false} />)}
  </group>
);

// ================= o couro cabeludo em corte (estilizado) e a régua de 1 cm =================
const texCorteCouro = () => pinta("cb-couro", 2048, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#F3DFBC"); gr.addColorStop(0.09, "#EBD2A8"); gr.addColorStop(0.1, "#E2C598"); gr.addColorStop(0.72, "#D9B988"); gr.addColorStop(1, "#D2B07E"); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  g.strokeStyle = "#B08A58"; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= 2048; x += 16) g.lineTo(x, 96 + 14 * Math.sin(x * 0.045) + 6 * Math.sin(x * 0.13)); g.stroke();
  for (let i = 0; i < 260; i++) { const x = r() * 2048, y = 140 + r() * 560, l = 40 + r() * 110; g.strokeStyle = r() > 0.5 ? "rgba(176,138,88,0.4)" : "rgba(246,231,202,0.55)"; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + (r() - 0.5) * 50, x + l * 0.7, y + (r() - 0.5) * 50, x + l, y + (r() - 0.5) * 30); g.stroke(); }
  for (let i = 0; i < 46; i++) { const x = r() * 2048, y = 800 + r() * 220, q = 44 + r() * 46; g.fillStyle = "#F4E6BE"; g.strokeStyle = "#B99B6A"; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, q, q * 0.8, 0, 0, 7); g.fill(); g.stroke(); }
  // o folículo (no meio): bainha, bulbo e glândula
  const cxm = 1024; g.fillStyle = "#C9A877"; g.strokeStyle = N.tinta; g.lineWidth = 7; g.beginPath(); g.moveTo(cxm - 44, 60); g.bezierCurveTo(cxm - 50, 300, cxm - 62, 520, cxm - 86, 640); g.bezierCurveTo(cxm - 110, 760, cxm + 110, 760, cxm + 86, 640); g.bezierCurveTo(cxm + 62, 520, cxm + 50, 300, cxm + 44, 60); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#F6E7CA"; g.beginPath(); g.ellipse(cxm, 704, 30, 34, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
  g.fillStyle = "#F4E6BE"; g.lineWidth = 5; g.beginPath(); g.ellipse(cxm + 118, 300, 62, 44, 0.5, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(cxm + 160, 240, 40, 30, 0.2, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = "#A9825A"; g.lineWidth = 14; g.beginPath(); g.moveTo(cxm - 70, 560); g.lineTo(cxm - 330, 150); g.stroke();
});
const texTopoCouro = () => pinta("cb-couro-topo", 512, 512, (g, r) => { g.fillStyle = PELE; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? "rgba(176,138,88,0.35)" : "rgba(246,231,202,0.5)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 5, 1 + r() * 3, r() * 3, 0, 7); g.fill(); } }, true);
const texRegua = () => pinta("cb-regua", 256, 1024, (g) => { g.fillStyle = "#F7EFD9"; g.fillRect(0, 0, 256, 1024); g.fillStyle = N.tinta; for (let i = 0; i <= 10; i++) { const y = 1004 - i * 86, w = i % 5 === 0 ? 150 : 86; g.fillRect(0, y - (i % 5 === 0 ? 5 : 3), w, i % 5 === 0 ? 10 : 6); } g.font = `700 76px ${FONTE_NANQUIM}, sans-serif`; g.textAlign = "right"; g.fillText("1 CM", 244, 190); g.fillText("0", 244, 1000); });
const PELOS = Array.from({ length: 16 }, (_, i) => ({ x: -26 + 52 * hash(i, 91), z: -5 - 20 * hash(i, 92), l: 26 + 22 * hash(i, 93), inc: (hash(i, 94) - 0.5) * 0.3 })).filter((p) => Math.abs(p.x) > 5);
/** bloco de couro cabeludo cortado em z = 0; o fio do meio cresce `cm` (0..1 = até a marca de 1 cm, 10 unidades) */
export const Couro: React.FC<{ cm: number; t: number }> = ({ cm, t }) => {
  const alt = 1.2 + 10 * cm, pulsa = 1 + 0.12 * Math.sin(t * 6.2);
  return (
    <group>
      <mesh geometry={G("cb-couroF", () => new THREE.PlaneGeometry(64, 30))} material={mat("cb-couroFM", () => new THREE.MeshStandardMaterial({ map: texCorteCouro(), roughness: 0.9 }))} position={[0, -15, 0]} receiveShadow />
      <Pc g={cx(64, 30, 30)} m={mat("cb-couroT", () => { const x = texTopoCouro().clone(); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(5, 2.5); x.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: x, roughness: 0.85 }); })} k={casca(0.14)} p={[0, -15, -15.02]} />
      {/* a raiz viva (bulbo): a única parte que pulsa */}
      <Pc g={G("cb-bolaC", () => new THREE.SphereGeometry(1, 24, 16))} m={mat("cb-bulbo", () => new THREE.MeshStandardMaterial({ color: "#FFF4D8", emissive: new THREE.Color("#FFE9B0"), emissiveIntensity: 0.6, roughness: 0.5 }))} k={casca(0.05)} p={[0, -20.6, 0.2]} s={[0.95 * pulsa, 1.05 * pulsa, 0.5]} sombra={false} />
      <Seg a={[0, -19.6, 0.05]} b={[0, alt, 0.05]} r={0.62} m={cor("#4E3120", 0.4)} k={casca(0.07, TINTA_F)} junta={false} />
      <Pc g={G("cb-bolaC", () => new THREE.SphereGeometry(1, 24, 16))} m={cor("#4E3120", 0.4)} k={casca(0.07, TINTA_F)} p={[0, alt, 0.05]} s={[0.62, 0.9, 0.62]} />
      {PELOS.map((p, i) => <Seg key={i} a={[p.x, -0.5, p.z]} b={[p.x + p.inc * p.l, p.l, p.z - 2]} r={0.6} r2={0.5} m={cor("#5A3A24", 0.45)} junta={false} />)}
      <group position={[4.6, 5.2, 0.6]}><Pc g={cx(3.2, 12.4, 0.4)} m={mat("cb-reguaM", () => new THREE.MeshStandardMaterial({ map: texRegua(), roughness: 0.6 }))} k={casca(0.07)} /></group>
    </group>
  );
};

// ================= o fio por dentro: corte transversal (células achatadas, cinza-bege, imóveis) =================
const RS = 8;
const CELS = (() => { const out: { x: number; y: number; h: number; tom: number; r: number; rot: number }[] = []; const d = 0.98; for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * d + (hash(i, j) - 0.5) * 0.22, y = j * d * 0.866 + (hash(i + 30, j) - 0.5) * 0.22, rr = Math.hypot(x, y); if (rr > RS - 1.25) continue; out.push({ x, y, h: 0.25 + 0.6 * hash(i, j + 50), tom: hash(i + 7, j + 3), r: rr < 1.3 ? 0.42 : 0.56 + 0.06 * hash(i, j + 9), rot: hash(i, j + 70) * 1 }); } return out; })();
const TONS_C = ["#B4A78E", "#A2957C", "#BDB19A", "#AA9E86"].map((h) => new THREE.Color(h)), TOM_MED = new THREE.Color("#8F806A");
export const SecaoFio: React.FC<{ comp?: number }> = ({ comp = 70 }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null), kref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => { const m = ref.current, k = kref.current; if (!m) return; const o = new THREE.Object3D(); CELS.forEach((c, i) => { o.position.set(c.x, c.y, c.h / 2 - 0.2); o.rotation.set(Math.PI / 2, c.rot, 0); o.scale.set(c.r, c.h + 0.6, c.r * 0.82); o.updateMatrix(); m.setMatrixAt(i, o.matrix); k?.setMatrixAt(i, o.matrix); m.setColorAt(i, Math.hypot(c.x, c.y) < 1.3 ? TOM_MED : TONS_C[Math.floor(c.tom * 4) % 4]); }); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; if (k) k.instanceMatrix.needsUpdate = true; });
  const gc = G("cb-celG", () => new THREE.CylinderGeometry(1, 1, 1, 6));
  return (
    <group>
      {/* o corpo do fio para trás (−z) */}
      <mesh geometry={G("cb-corpoS", () => { const g = new THREE.CylinderGeometry(RS, RS, 1, 64, 1, true); g.rotateX(Math.PI / 2); return g; })} material={mat("cb-corpoSM", () => { const m = mFioTex(1).clone() as THREE.MeshStandardMaterial; const a = m.map!.clone(), b = m.bumpMap!.clone(); [a, b].forEach((x) => { x.repeat.set(7, comp / 7.2); x.needsUpdate = true; }); m.map = a; m.bumpMap = b; m.vertexColors = false; m.color = new THREE.Color("#6E472A"); return m; })} position={[0, 0, -comp / 2]} scale={[1, 1, comp]} castShadow receiveShadow />
      <mesh geometry={G("cb-corpoS", () => new THREE.CylinderGeometry(RS, RS, 1, 64, 1, true))} material={casca(0.12, TINTA_F)} position={[0, 0, -comp / 2]} scale={[1, 1, comp]} />
      {/* a cutícula em corte: lâminas finas em volta */}
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={G(`cb-lam${i}`, () => new THREE.RingGeometry(RS - 1.2 + i * 0.24, RS - 1.0 + i * 0.24, 72))} material={mat(`cb-lamM${i % 2}`, () => new THREE.MeshStandardMaterial({ color: i % 2 ? "#8E5C36" : "#6E4426", roughness: 0.6 }))} position={[0, 0, 0.02 + 0.03 * i]} />)}
      <mesh geometry={G("cb-fundoS", () => new THREE.CircleGeometry(RS - 1.1, 64))} material={mat("cb-fundoSM", () => new THREE.MeshStandardMaterial({ color: "#7C6E5A", roughness: 0.9 }))} position={[0, 0, -0.1]} />
      <instancedMesh ref={kref} args={[gc, cascaI(0.05, "#4A3F32"), CELS.length]} frustumCulled={false} />
      <instancedMesh ref={ref} args={[gc, mat("cb-celM", () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.9 })), CELS.length]} castShadow receiveShadow frustumCulled={false} />
    </group>
  );
};
/** uma célula viva (da pele): translúcida, com núcleo, pulsando; nada de rosa */
export const CelulaViva: React.FC<{ p: Vec3; s?: number; bate: number; t: number }> = ({ p, s = 1, bate, t }) => {
  const e = s * (1 + 0.1 * bate + 0.025 * Math.sin(t * 5)), b = G("cb-bolaV", () => new THREE.SphereGeometry(1, 40, 28));
  return (
    <group position={p} scale={e}>
      <mesh geometry={b} material={mat("cb-halo", () => new THREE.MeshBasicMaterial({ color: "#FFF4D8", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.BackSide }))} scale={1.25 + 0.12 * bate} />
      <Pc g={b} m={mat("cb-nucleo", () => new THREE.MeshStandardMaterial({ color: "#C98F4A", roughness: 0.5, emissive: new THREE.Color("#E9B467"), emissiveIntensity: 0.35 }))} k={casca(0.035)} p={[0.25 * Math.sin(t * 1.3), 0.2 * Math.cos(t * 1.7), 0.1]} s={0.42 + 0.03 * bate} sombra={false} />
      {Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + t * 0.5 * (i % 2 ? 1 : -1), r = 0.62 + 0.1 * Math.sin(i * 2.1); return <Pc key={i} g={b} m={mat(`cb-org${i % 2}`, () => new THREE.MeshStandardMaterial({ color: i % 2 ? "#E9C98A" : "#F6E7CA", roughness: 0.5 }))} k={casca(0.02)} p={[r * Math.cos(a), r * Math.sin(a) * 0.8, 0.2 * Math.sin(i + t)]} s={[0.13, 0.07, 0.07]} r={[0, 0, a + 1]} sombra={false} />; })}
      <mesh geometry={b} material={mat("cb-membrana", () => new THREE.MeshStandardMaterial({ color: "#F8E6BE", roughness: 0.25, transparent: true, opacity: 0.5, depthWrite: false }))} renderOrder={3} />
      <mesh geometry={b} material={casca(0.03, N.tinta)} />
    </group>
  );
};

// ================= a ponta quebrada: o fio parte e desfia (zona de quebra em rosa-quente) =================
const FIAPOS = Array.from({ length: 13 }, (_, i) => ({ a: (i / 13) * Math.PI * 2 + hash(i, 101), l: 1.6 + 2.6 * hash(i, 102), ab: 0.25 + 0.75 * hash(i, 103), r: 0.14 + 0.1 * hash(i, 104) }));
/** pedaço de fio de `a` até `b` com a ponta em `b` desfiada */
export const PontaQuebrada: React.FC<{ a: Vec3; b: Vec3; abre?: number; r?: number }> = ({ a, b, abre = 1, r = 1 }) => {
  const d = V(b).sub(V(a)), L = d.length(); d.normalize(); const e1 = new THREE.Vector3(0.2, 0.1, 1).cross(d).normalize(), e2 = d.clone().cross(e1);
  const corpo: Vec3[] = Array.from({ length: 24 }, (_, i) => { const u = i / 23; return [a[0] + d.x * L * u, a[1] + d.y * L * u, a[2] + d.z * L * u] as Vec3; });
  return (
    <group>
      <Tubo pts={corpo} r={(u) => r * (1 - 0.25 * sm(0.9, 1, u))} ns={14} m={mFioTex(1)} k={casca(0.1, TINTA_F)} cor={(u) => mixCor(C_FIO, C_ROSA, sm(0.84, 0.99, u))} />
      {FIAPOS.map((f, i) => { const pts: Vec3[] = Array.from({ length: 8 }, (_, j) => { const u = j / 7, rr = r * 0.62 + f.ab * abre * u * u * 2.2 * r, q = V(b).addScaledVector(d, f.l * u * r).addScaledVector(e1, Math.cos(f.a) * rr).addScaledVector(e2, Math.sin(f.a) * rr); return [q.x, q.y, q.z] as Vec3; }); return <Tubo key={i} pts={pts} r={(u) => f.r * r * (1 - 0.7 * u)} ns={6} m={mFio()} cor={() => (i % 3 ? C_ROSA : mixCor(C_FIO, C_ROSA, 0.5))} sombra={false} />; })}
    </group>
  );
};
export { PELE_L, PELE_S, ROSA };
