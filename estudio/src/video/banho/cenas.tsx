// Cenas do Short "banho": 20 planos (um por fala), cada um com seus sub-cortes. A câmera é macro, dentro/sobre a trama
// do lençol (fios do tamanho de cordas); só sai do nível do tecido nos planos abertos da cama e na narina (L15–L16).
// Nenhum humano: "você" é só o lençol afundando (alguém deita) e a onda de quando se vira. Verde-limão só nas bactérias.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { c01, hash, mix, pulso, rampa, useT } from "../papel/base";
import { CenaM, G, mat, type Pov } from "../mosca/base";
import { Trilha } from "../mosca/mosca";
import { l3, olha, proj } from "../cachorro/geo";
import { Acaro, Bacteria, Bolinha, Chuva, Floco, Flocos, Fuligem, Gota, IlhaPele, LUGARES, MESA, Mesa, NarinaFora, Poeira, Poeirinha, Polen, Pontos, SuorSeco, Tunel, flocosDe, pataDe, type FlocoDef } from "./atores";
import { MEL, Mundo, QuartoCima, injeta, texLonge, yT, yTopo, type MundoP } from "./tecido";
import { DURACAO, FPS, M, PL, SUB, TICKS, horaTela, type IdPlano } from "./tempo";

const TL = DURACAO / FPS;
const idx = (t: number, cs: number[]) => { let i = 0; cs.forEach((c, j) => { if (t >= c) i = j; }); return i; };
const SAI = (x: number) => 1 - (1 - c01(x)) ** 3;
const u01 = (t: number, a: number, b: number) => c01((t - a) / (b - a));
/** câmera em p olhando para a, com um empurrão k (0..1) em direção ao alvo */
const C = (p: Vec3, a: Vec3, fov = 42, k = 0): Pov => olha(l3(p, a, k), a, fov);
const soco = (t: number, em: number, f = 0.12, dur = 0.35) => 1 - f * pulso(t, em, dur);

// ---------- 2D por cima da cena ----------
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, color: N.tinta, letterSpacing: "-0.01em", lineHeight: 1, whiteSpace: "nowrap" };
/** etiqueta: pílula creme com contorno de tinta; `k` = entrada (0..1) */
const Etq: React.FC<{ x: number; y: number; texto: string; k?: number; tam?: number; escura?: boolean; bate?: number }> = ({ x, y, texto, k = 1, tam = 50, escura = false, bate = 0 }) => k <= 0.01 ? null : (
  <div style={{ ...TXT, left: x, top: y, fontSize: tam, padding: `${Math.round(tam * 0.24)}px ${Math.round(tam * 0.42)}px`, borderRadius: 10, backgroundColor: escura ? N.tinta : N.papelL, color: escura ? N.papelL : N.tinta, border: `4px solid ${escura ? N.papelL : N.tinta}`, transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * SAI(k)) * (1 + 0.16 * bate)})`, opacity: c01(k * 3), boxShadow: "0 5px 0 rgba(43,29,20,0.22)" }}>{texto}</div>
);
const Divisor: React.FC = () => <div style={{ position: "absolute", left: 534, top: 690, width: 12, height: 830, backgroundColor: N.tinta, border: `3px solid ${N.papelL}`, borderRadius: 6 }} />;
/** selo grande de check (tinta sobre creme; nada de verde) */
const Selo: React.FC<{ x: number; y: number; k: number; tam?: number }> = ({ x, y, k, tam = 300 }) => k <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x - tam / 2, top: y - tam / 2, width: tam, height: tam, transform: `rotate(-10deg) scale(${2.2 - 1.2 * SAI(k * 1.6)})`, opacity: c01(k * 4) }}>
    <svg viewBox="0 0 200 200" width={tam} height={tam}>
      <circle cx="100" cy="100" r="92" fill={N.papelL} stroke={N.tinta} strokeWidth="10" /><circle cx="100" cy="100" r="74" fill="none" stroke={N.tinta} strokeWidth="4" strokeDasharray="7 7" />
      <path d="M58 104 L90 134 L146 70" fill="none" stroke={N.tinta} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);
const Vinheta: React.FC<{ a: number }> = ({ a }) => a <= 0.01 ? null : <div style={{ position: "absolute", inset: 0, opacity: a, background: "radial-gradient(ellipse 66% 50% at 50% 52%, rgba(43,29,20,0) 40%, rgba(43,29,20,0.7) 100%)" }} />;

// ---------- o macro do frame 0 (e do último plano): o lençol afunda e a chuva de partículas começa ----------
const CAM0: Pov = { p: [9, 10.5, 31], yaw: 0.3, pitch: -0.13, fov: 46 };
const DIP0: [number, number] = [-4, -16];
/** quanto o lençol já afundou em tl (tl = 0 é o frame 0; começa 0,3 s antes, para o loop emendar em movimento) */
const afunda = (tl: number) => { const u = (tl + 0.3) / 1.1; return u <= 0 ? 0 : 1 - Math.exp(-2.6 * u) * (Math.cos(3.6 * u) + 0.72 * Math.sin(3.6 * u)); };
const REL0 = { em: [832, 736] as [number, number], larg: 226 };
const FL20 = flocosDe(34, 71, [-34, 30, -44, 22], 0.01, [1.2, 2.2], -9);
const Macro0: React.FC<{ tl: number; sujo?: boolean; capa?: boolean }> = ({ tl, sujo = false, capa = false }) => (
  <Mundo pov={CAM0} dip={[DIP0[0], DIP0[1], 11 * afunda(tl), 44]} mancha={sujo ? [-8, -8, 26, 0.55] : undefined} area={70} alvo={[0, 0, -12]} rel={{ h: capa ? "08:00" : "00:00", ...REL0 }} lamp={[150, 738]} longe={[900, 5]}>
    <Chuva t={tl + 0.9} n={capa ? 800 : 700} seed={11} area={[-46, 40, -70, 22]} dur={3.4} vel={21} esc={1} />
    {sujo ? <><Flocos fl={FL20} t={0} molha={(i) => (i % 3 ? 1 : 0)} /><Pontos n={capa ? 90 : 46} seed={5} area={[-30, 28, -40, 20]} s={capa ? 0.95 : 0.7} t={tl} /></> : null}
  </Mundo>
);

// ================= L01: [gancho] afundar · partículas pousando em câmera lenta · a cama inteira de cima =================
const POUSO: Vec3[] = [[-2.2, 0, 2.2], [2.2, 0, -2.2], [-2.2, 0, -2.2]];
export const P01: React.FC = () => {
  const t = useT();
  if (t < SUB.part1) return <Macro0 tl={t} />;
  if (t < SUB.aberto1) {
    const u = u01(t, SUB.part1, SUB.aberto1);
    return (
      <Mundo pov={C([13, 10.5, 20], [-0.4, 2.6, -0.6], 34, 0.08 * u)} area={30} alvo={[0, 0, 0]} longe={[720, 6]}>
        <Chuva t={1.2 + (t - SUB.part1) * 0.45} n={150} seed={21} area={[-14, 14, -20, 9]} dur={3} vel={7} esc={0.9} />
        {POUSO.map((q, i) => { const k = Math.max(0, M.pousam[i] - t), s = 0.85 - 0.07 * i, y = yT(q[0], q[2]) + s * 0.75 + 9 * k, am = 1 - 0.22 * pulso(t, M.pousam[i], 0.22), p: Vec3 = [q[0] + 0.5 * k, y * 1, q[2]];
          return i === 0 ? <Poeira key={i} p={p} s={s * am} r={[k * 3, 0.5 + k * 2, 0]} /> : i === 1 ? <Polen key={i} p={p} s={s * am} r={[k * 2, k * 3, 0]} /> : <SuorSeco key={i} p={p} s={s * am} r={[k * 2.4, 1 + k, 0.2]} />; })}
      </Mundo>
    );
  }
  const u = u01(t, SUB.aberto1, PL(2));
  return <QuartoCima pov={C([20, 830, -6], [20, 46, -46], 32, 0.05 * u)} k={0.25 + 0.75 * afunda(-0.3 + 1.3 * u)} h="00:00" />;
};

// ================= L02: as partículas grudam; montinhos; dolly-in em três escalas =================
const MONTE: Vec3 = [-2.2, 3.6, -6.6];
const Sujeira: React.FC<{ t?: number }> = ({ t = 99 }) => <Chuva t={t} n={700} seed={11} area={[-46, 40, -70, 22]} dur={3.4} vel={21} esc={1} />;
export const P02: React.FC = () => {
  const t = useT(), i = idx(t, [PL(2), SUB.esc2, SUB.esc3]), u = u01(t, [PL(2), SUB.esc2, SUB.esc3][i], [SUB.esc2, SUB.esc3, PL(3)][i]);
  const pov = [C([13, 15, 24], [MONTE[0], 3.2, MONTE[2]], 44, 0.1 * u), C([8, 12, 11], MONTE, 40, 0.1 * u), C([4.5, 10, 4], [MONTE[0], 4.4, MONTE[2]], 38, 0.1 * u)][i];
  return (
    <Mundo pov={pov} area={40} alvo={[MONTE[0], 0, MONTE[2]]} longe={i === 0 ? [640, 4] : null}>
      <Sujeira t={t - PL(2) + 2.6} />
      <Chuva t={t - PL(2) + 1.1} n={520} seed={31} dur={2.9} vel={12} esc={0.5} monte={[MONTE[0], MONTE[2], 2.2, 3.0]} />
      <Chuva t={t - PL(2) + 1.4} n={200} seed={41} dur={2.6} vel={12} esc={0.5} monte={[MONTE[0] + 9.2, MONTE[2] + 4.2, 1.7, 1.8]} />
      <Chuva t={t - PL(2) + 1.4} n={180} seed={51} dur={2.6} vel={12} esc={0.5} monte={[MONTE[0] - 8.6, MONTE[2] - 4.6, 1.6, 1.6]} />
    </Mundo>
  );
};

// ================= L03: quatro partículas, uma por vez, com etiqueta =================
const HEROIS: { x: number; s: number; nome: string }[] = [{ x: -11, s: 2.1, nome: "POEIRA" }, { x: -2.2, s: 2.2, nome: "FULIGEM" }, { x: 6.6, s: 1.9, nome: "PÓLEN" }, { x: 15.4, s: 1.9, nome: "SUOR SECO" }];
export const P03: React.FC = () => {
  const t = useT(), cs = [PL(3), SUB.ful3, SUB.pol3, SUB.suor3], i = idx(t, cs), u = u01(t, cs[i], [...cs.slice(1), PL(4)][i]), h = HEROIS[i];
  const yH = (k: number) => yTopo(HEROIS[k].x, 2.2) + HEROIS[k].s * (k === 1 ? 0.55 : 0.82);
  const alvo: Vec3 = [h.x, yH(i) - 0.5, 2.2], pov = C([h.x + 8.5, yH(i) + 6.5, 2.2 + 21], alvo, 38, 0.1 * u), e = proj(pov, [h.x, yH(i) + h.s * 1.25, 2.2]);
  return (
    <Mundo pov={pov} area={34} alvo={alvo} longe={[690, 4]} sobre={<Etq x={Math.min(800, Math.max(270, e[0]))} y={Math.max(745, e[1] - 20)} texto={h.nome} k={u01(t, M.etiquetas[i], M.etiquetas[i] + 0.16)} tam={66} />}>
      <Sujeira />
      <Poeira p={[HEROIS[0].x, yH(0), 2.2]} s={HEROIS[0].s} r={[0.3, t * 0.5, 0.2]} />
      <Fuligem p={[HEROIS[1].x, yH(1), 2.2]} s={HEROIS[1].s} r={[0, t * 0.4, 0]} />
      <Polen p={[HEROIS[2].x, yH(2), 2.2]} s={HEROIS[2].s} r={[0.2, t * 0.5, 0]} />
      <SuorSeco p={[HEROIS[3].x, yH(3), 2.2]} s={HEROIS[3].s} r={[0.1, t * 0.45, 0.15]} />
    </Mundo>
  );
};

// ================= L04: tudo escorre pro lençol e pro travesseiro (mancha de mel translúcido) =================
/** o travesseiro: um morro de tecido logo atrás; a mancha de mel do lençol sobe por ele (mesmo shader da trama) */
const Travesseiro: React.FC = () => <mesh geometry={G("btravPerto", () => { const g = new THREE.SphereGeometry(1, 64, 40); g.scale(170, 70, 64); g.translate(0, -34, -84); return g; })} material={mat("btravMM", () => { const t = texLonge().clone(); t.repeat.set(110, 44); t.needsUpdate = true; return injeta(new THREE.MeshStandardMaterial({ color: "#F6EFDD", bumpMap: t, bumpScale: 0.9, roughness: 0.95 })); })} castShadow receiveShadow />;
export const P04: React.FC = () => {
  const t = useT(), i = idx(t, [PL(4), SUB.mancha4, SUB.trav4]);
  if (i === 0) {
    const u = u01(t, PL(4), SUB.mancha4), e = rampa(t, M.escorre - 0.25, SUB.mancha4);
    return (
      <Mundo pov={C([15, 7.5, 15], [3, 2.6, 2.2], 38, 0.08 * u)} mancha={[4, 2.2, 2 + 9 * e, 1]} area={30} alvo={[3, 0, 2]} longe={[700, 5]}>
        <Sujeira />
        {[0, 1, 2].map((k) => { const x = 11 - k * 4.2 - 7 * e, z = 2.2 + 0.3 * Math.sin(k * 2); return <Gota key={k} p={[x, yT(x, z) + 0.55 - 0.1 * k, z]} s={1.25 - 0.22 * k} a={0.6} />; })}
      </Mundo>
    );
  }
  if (i === 1) {
    const u = u01(t, SUB.mancha4, SUB.trav4);
    return (
      <Mundo pov={C([4, 66, 34], [0, 0, 2], 42, 0.06 * u)} mancha={[0, 0, 11 + 22 * SAI(u01(t, SUB.mancha4, SUB.trav4 + 0.3)), 1]} area={70} alvo={[0, 0, 0]}>
        <Sujeira />
        {[[-3, 2], [5, -4], [-7, -6], [2, 8]].map(([x, z], k) => <Gota key={k} p={[x, yT(x, z) + 0.5, z]} s={1.5 - 0.2 * k} a={0.55} />)}
      </Mundo>
    );
  }
  const u = u01(t, SUB.trav4, PL(5));
  return (
    <Mundo pov={{ ...C([10, 26, 72], [0, 13, -40], 46 * soco(t, M.punch4, 0.16), 0.05 * u) }} mancha={[2, -20, 30 + 9 * SAI(u), 1]} area={80} alvo={[0, 0, -10]} trav={false} longe={[640, 4]} fora={<Travesseiro />}>
      <Sujeira />
    </Mundo>
  );
};

// ================= L05: 00:00 → 01:00; a luminária apaga; o lençol começa a respirar =================
const CAMR: Pov = { p: [0, 8, 30], yaw: 0, pitch: -0.03, fov: 46 };
const RelHeroi = (t: number, em: number, vib = 0) => ({ h: horaTela(t), em: [540, 962] as [number, number], larg: 560 * (1 + 0.1 * pulso(t, em, 0.4)), D: 260, vib });
export const P05: React.FC = () => {
  const t = useT();
  if (t < SUB.apaga5) return <Mundo pov={{ ...CAMR, fov: 46 * soco(t, M.hora5, 0.06) }} area={60} alvo={[0, 0, -10]} rel={RelHeroi(t, M.hora5)} lamp={[150, 800]} perto={[1180, 6]}><Sujeira /></Mundo>;
  const n = rampa(t, M.apaga, M.apaga + 0.12), u = u01(t, SUB.apaga5, PL(6));
  return <Mundo pov={{ p: [7, 9, 33 - 1.5 * u], yaw: 0.22, pitch: -0.085, fov: 46 }} noite={n} lampOn={1 - n} resp={rampa(t, M.apaga, M.apaga + 0.5)} area={70} alvo={[0, 0, -10]} rel={{ h: "01:00", em: [800, 792], larg: 290 }} lamp={[230, 770]} longe={[860, 3]}><Sujeira /></Mundo>;
};

// ================= L06: a ilha de pele solta escamas, que caem como neve =================
const ILHA: Vec3 = [0, 17, -8];
const FL6 = flocosDe(46, 61, [-24, 24, -24, 10], 5.2, [1.1, 2.0], -1.6);
const NaIlha: React.FC<{ t: number }> = ({ t }) => (
  <>
    <IlhaPele p={ILHA} />
    {Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + 0.3, x = ILHA[0] + 17 * Math.cos(a) * (0.6 + 0.3 * hash(i, 3)), z = ILHA[2] + 10 * Math.sin(a) * (0.6 + 0.3 * hash(i, 4)); return <Floco key={i} p={[x, ILHA[1] + 2.5 - 0.03 * ((x - ILHA[0]) ** 2 / 20 + (z - ILHA[2]) ** 2 / 9), z]} s={1.9 + 0.5 * hash(i, 5)} r={[0.1 + 0.25 * Math.max(0, Math.sin(t * 0.9 + i)), i * 1.3, 0.1]} v={i % 3} />; })}
    <Flocos fl={FL6} t={t - PL(6)} vel={7} teto={ILHA[1] - 5.2} />
  </>
);
export const P06: React.FC = () => {
  const t = useT(), i = idx(t, [PL(6), SUB.escama6, SUB.pousa6]);
  const base: Partial<MundoP> = { noite: 1, area: 60, alvo: [0, 0, -6] };
  if (i === 0) { const u = u01(t, PL(6), SUB.escama6); return <Mundo {...base} pov={C([-18, 42, 58], [0, 11, -8], 46, 0.06 * u)}><Sujeira /><NaIlha t={t} /></Mundo>; }
  if (i === 1) {
    const u = u01(t, SUB.escama6, SUB.pousa6), d = Math.max(0, t - M.solta6), sol = rampa(t, M.solta6 - 0.3, M.solta6), E: Vec3 = [15.5 + 2.2 * d, ILHA[1] + 2.2 + 1.3 * sol - 3.2 * d * d * 0.6 - 1.2 * d, -3 + 1.6 * d];
    return <Mundo {...base} pov={C([27, 25, 15], [14.5, 18, -2.5], 36, 0.08 * u)} area={40} alvo={[14, 10, -2]}><Sujeira /><NaIlha t={t} /><Floco p={E} s={2.6} r={[0.2 + 0.5 * d, 0.4 + d, -0.75 * sol - 1.6 * d]} v={1} /></Mundo>;
  }
  const u = u01(t, SUB.pousa6, PL(7));
  return <Mundo {...base} pov={C([9, 9.5, 22], [0, 3.4, -2], 42, 0.08 * u)} area={40} alvo={[0, 0, 0]} longe={[640, 4]}><Sujeira /><Flocos fl={FL6} t={t - PL(6) + 1.2} vel={7} /></Mundo>;
};

// ================= L07 e L08: duas camas (BANHO / SEM BANHO): os flocos caem igual; sem banho, vem suor e gordura =================
const PRATO: Vec3 = [11, 0, 2.2];
const FL_E = flocosDe(30, 81, [-36, -4, -30, 26], 2.2, [1.3, 2.3]);
const FL_D: FlocoDef[] = [{ x: PRATO[0], z: PRATO[2], tp: 0.4, s: 2.9, ry: 0.4 }, ...flocosDe(30, 91, [4, 36, -30, 26], 2.2, [1.3, 2.3]).filter((f) => Math.hypot(f.x - PRATO[0], f.z - PRATO[2]) > 5.5)];
const CAM_SPLIT = (k = 0): Pov => C([0, 86, 36], [0, 0, 3], 40, k), CAM_SPLIT2 = (k = 0): Pov => C([0, 44, 36], [0, 1, 1], 40, k);
const Rotulos: React.FC<{ k?: number; be?: number; bd?: number; y?: number }> = ({ k = 1, be = 0, bd = 0, y = 742 }) => <><Divisor /><Etq x={290} y={y} texto="BANHO" k={k} tam={60} bate={be} /><Etq x={762} y={y} texto="SEM BANHO" k={k} tam={60} escura bate={bd} /></>;
export const P07: React.FC = () => {
  const t = useT(), i = idx(t, [PL(7), SUB.perto7, SUB.lados7]), kE = u01(t, M.normal, M.normal + 0.16);
  if (i === 0) { const u = u01(t, PL(7), SUB.perto7); return <QuartoCima pov={C([0, 880, 0], [0, 46, -40], 40, 0.04 * u)} duas k={1} noite={1} sobre={<><Etq x={330} y={742} texto="BANHO" k={kE} tam={58} /><Etq x={750} y={742} texto="SEM BANHO" k={kE} tam={58} escura /></>} />; }
  const u = u01(t, [SUB.perto7, SUB.lados7][i - 1], [SUB.lados7, PL(8)][i - 1]), tf = t - M.todos + 0.5;
  return (
    <Mundo pov={i === 1 ? CAM_SPLIT(0.05 * u) : CAM_SPLIT2(0.05 * u)} noite={1} area={70} alvo={[0, 0, 0]} sobre={<Rotulos be={pulso(t, M.banho7, 0.3)} bd={pulso(t, M.nao7, 0.3)} />}>
      <Flocos fl={FL_E} t={tf} vel={10} /><Flocos fl={FL_D} t={tf} vel={10} />
    </Mundo>
  );
};
const GOTAS8 = [0, 3, 7];
export const P08: React.FC = () => {
  const t = useT(), i = idx(t, [PL(8), SUB.gota8, SUB.brilho8]);
  if (i === 0) { const u = u01(t, PL(8), SUB.gota8); return <Mundo pov={C([14, 34, 32], [14, 1, 0], 42, 0.07 * u)} noite={1} area={50} alvo={[14, 0, 0]} sobre={<Etq x={540} y={760} texto="SEM BANHO" tam={58} escura bate={pulso(t, M.sem8, 0.3)} />}><Flocos fl={FL_D} t={99} /></Mundo>; }
  if (i === 1) {
    const u = u01(t, SUB.gota8, SUB.brilho8), w = (k: number) => rampa(t, M.suor8 + 0.17 * k + 0.02, M.suor8 + 0.17 * k + 0.4);
    return (
      <Mundo pov={C([PRATO[0] + 6, 12, PRATO[2] + 15], [PRATO[0] + 0.5, 3.2, PRATO[2] - 0.5], 38, 0.08 * u)} noite={1} area={34} alvo={PRATO} longe={[660, 4]}>
        <Flocos fl={FL_D} t={99} molha={(j) => { const k = GOTAS8.indexOf(j); return k < 0 ? 0 : w(k); }} />
        {GOTAS8.map((j, k) => { const f = FL_D[j], q = Math.max(0, M.suor8 + 0.17 * k - t); return q > 0 ? <Gota key={k} p={[f.x, yT(f.x, f.z) + 1.2 + 26 * q, f.z]} s={0.9} a={1.25} /> : null; })}
      </Mundo>
    );
  }
  const u = u01(t, SUB.brilho8, PL(9)), g = rampa(t, M.gordura8 - 0.1, M.gordura8 + 0.3);
  return <Mundo pov={CAM_SPLIT2(0.05 * u)} noite={1} mancha={[22, 0, 20 * g, 0.5]} area={70} alvo={[0, 0, 0]} sobre={<Rotulos />}><Flocos fl={FL_E} t={99} /><Flocos fl={FL_D} t={99} molha={(j) => (GOTAS8.includes(j) ? 1 : rampa(t, M.gordura8 - 0.1 + 0.02 * j, M.gordura8 + 0.25 + 0.02 * j))} /></Mundo>;
};

// ================= L09: doze bactérias chegam e se juntam em volta do floco úmido, como em volta de uma mesa =================
const NB = 12;
/** bactéria i no tempo t: vem andando pelo tecido até o seu lugar em volta do prato */
const bacEm = (i: number, t: number, c: Vec3 = PRATO): { p: Vec3; r: Vec3; s: number } => {
  const a = (i / NB) * 6.283 + 0.26, k = SAI(u01(t, M.chegam - 0.5 + 0.11 * i, M.chegam + 0.9 + 0.13 * i)), d = mix(15 + 5 * hash(i, 9), 3.9, k), x = c[0] + d * Math.cos(a), z = c[2] + d * Math.sin(a), mexe = 0.2 * Math.sin(t * 9 + i * 2) * (1 - k) + 0.1 * Math.sin(t * 6 + i);
  return { p: [x, yT(x, z) + 0.55 + 0.12 * Math.abs(Math.sin(t * 7 + i)), z], r: [0, -a + Math.PI / 2 + mexe, Math.PI / 2], s: 1.05 };
};
const Banquete: React.FC<{ t: number; c?: Vec3 }> = ({ t, c = PRATO }) => <>{Array.from({ length: NB }, (_, i) => <Bacteria key={i} {...bacEm(i, t, c)} />)}</>;
const molhaD = (j: number) => (j % 4 === 3 ? 0.35 : 1);
export const P09: React.FC = () => {
  const t = useT(), cs = [PL(9), SUB.anda9, SUB.grupo9], i = idx(t, cs), u = u01(t, cs[i], [...cs.slice(1), PL(10)][i]);
  const pov = [C([PRATO[0] + 5, 36, PRATO[2] + 31], [PRATO[0], 1, PRATO[2] - 1], 42, 0.07 * u), C([PRATO[0] + 17, 7.5, PRATO[2] + 13], [PRATO[0] + 3.5, 3.2, PRATO[2] + 0.5], 40, 0.1 * u), C([PRATO[0] + 2.5, 19, PRATO[2] + 13], [PRATO[0], 2.6, PRATO[2] - 0.6], 40 * soco(t, M.banquete, 0.1), 0.06 * u)][i];
  return <Mundo pov={pov} noite={1} mancha={[22, 0, 20, 0.5]} area={46} alvo={PRATO} longe={i === 1 ? [690, 4] : null}><Flocos fl={FL_D} t={99} molha={molhaD} /><Banquete t={t} /></Mundo>;
};

// ================= L10: o suor sozinho não tem cheiro; o cheiro vem delas comendo =================
const GP: Vec3 = [-11, 0, 2.2];
const fumaca = (b: Vec3, i: number, alt = 9): Vec3[] => [b, [b[0] + 0.6 * Math.sin(i), b[1] + alt * 0.3, b[2] + 0.4], [b[0] - 0.9 * Math.cos(i * 2), b[1] + alt * 0.62, b[2] - 0.3], [b[0] + 1.3 * Math.sin(i * 3 + 1), b[1] + alt, b[2] + 0.5]];
const PARDO = "#8A6A45";
export const P10: React.FC = () => {
  const t = useT(), i = idx(t, [PL(10), SUB.toca10, SUB.nuvem10]);
  if (i === 2) {
    const u = u01(t, SUB.nuvem10, PL(11));
    return (
      <Mundo pov={C([PRATO[0] + 7, 13, PRATO[2] + 23], [PRATO[0], 7.5, PRATO[2]], 44, 0.06 * u)} noite={1} mancha={[22, 0, 20, 0.5]} area={46} alvo={PRATO} longe={[560, 3]}>
        <Flocos fl={FL_D} t={99} molha={molhaD} /><Banquete t={99 + t} />
        {Array.from({ length: NB }, (_, k) => { const b = bacEm(k, 99).p; return <Trilha key={k} id={`ch${k}`} pts={fumaca([b[0], b[1] + 0.4, b[2]], k, 10 + 3 * hash(k, 2))} r={0.3} fios={4} onda={2.4} larg={0.9} perto={5} a={k % 3 === 2 ? 0 : 0.15} ate={k % 2 ? rampa(t, M.comendo - 0.15, M.comendo + 0.6, (x) => x) : rampa(t, SUB.nuvem10 - 0.5, M.delas + 0.35, (x) => x)} t={t} cor={PARDO} />; })}
      </Mundo>
    );
  }
  const yF = yT(GP[0], GP[2]), enc = SAI(u01(t, M.toca - 0.5, M.toca)), bx = GP[0] + mix(7.5, 2.15, i === 0 ? 0.12 * u01(t, PL(10), SUB.toca10) : 0.12 + 0.88 * enc), come = rampa(t, M.toca, SUB.nuvem10 + 0.3), gs = 1.35 - 0.6 * come;
  const u = i === 0 ? u01(t, PL(10), SUB.toca10) : u01(t, SUB.toca10, SUB.nuvem10), pov = i === 0 ? C([GP[0] + 7, 9, GP[2] + 15], [GP[0] + 1, 4.2, GP[2]], 38, 0.08 * u) : C([GP[0] + 4.5, 7.6, GP[2] + 11], [GP[0] + 1, 4.6, GP[2]], 36, 0.08 * u), e = proj(pov, [GP[0], yF + 3.4, GP[2]]);
  const B: Vec3 = [bx, yF + 0.95 + 0.1 * Math.abs(Math.sin(t * 8)), GP[2] + 0.3];
  return (
    <Mundo pov={pov} noite={1} area={30} alvo={GP} longe={[650, 4]} sobre={i === 0 ? <Etq x={e[0]} y={Math.max(740, e[1] - 30)} texto="SEM CHEIRO" k={u01(t, M.semCheiro, M.semCheiro + 0.16)} tam={54} /> : null}>
      <Floco p={[GP[0], yF + 0.35, GP[2]]} s={3.1} r={[0, 0.6, 0]} v={2} molhado={1} />
      <Gota p={[GP[0], yF + 0.55 + gs * 0.5, GP[2]]} s={gs} a={0.7} />
      <Bacteria p={B} r={[0, 0.12 * Math.sin(t * 9), Math.PI / 2]} s={1.25} />
      {i === 1 ? <Trilha id="ch1" pts={fumaca([B[0] + 0.5, B[1] + 0.5, B[2]], 1, 8)} r={0.3} fios={4} onda={2.4} larg={0.8} perto={3.5} a={0.26} ate={rampa(t, M.cheiro, M.cheiro + 0.5, (x) => x)} t={t} cor={PARDO} /> : null}
    </Mundo>
  );
};

// ================= L11: a câmera desce pela trama; do colchão sobem silhuetas =================
export const P11: React.FC = () => {
  const t = useT();
  if (t < SUB.sobe11) {
    const u = rampa(t, M.desce - 0.1, SUB.sobe11 + 0.05);
    return <Mundo pov={{ p: [0, mix(15, -5.5, u), mix(3, 0, u)], yaw: 0.1 * u, pitch: mix(-1.25, -0.5, u), fov: 50 }} noite={1} vivo={0} area={50} alvo={[0, 0, 0]} sobre={<Vinheta a={0.5 * u} />}><Flocos fl={FL_D} t={99} molha={molhaD} /></Mundo>;
  }
  const u = u01(t, SUB.sobe11, PL(12));
  return (
    <Mundo pov={{ p: [0, -6.4, 15 - 1.2 * u], yaw: 0, pitch: -0.3, fov: 46 }} noite={1} fibras={false} area={50} alvo={[0, -10, 0]} sobre={<Vinheta a={0.55} />}>
      {[[-7, 1.5, 0.2], [5.5, 7, -0.25], [0.5, -5, 0.1], [12, -2, -0.4], [-13, -7, 0.35]].map(([x, z0, ry], k) => <Acaro key={k} p={[x, -15.4, z0 + 9 - 17 * u - 0.3 * k]} ry={Math.PI + ry} s={0.62 + 0.06 * (k % 3)} fase={t * 13 + k * 2} anda={1} sil />)}
    </Mundo>
  );
};

// ================= L12: o ácaro (creme, oito patas, lento), mastigando um floco =================
const AC: Vec3 = [0, 2.75, 0];
const ORD = [0, 1, 2, 3, 7, 6, 5, 4]; // ordem da contagem: desce por um lado, sobe pelo outro
export const P12: React.FC = () => {
  const t = useT(), cs = [PL(12), SUB.patas12, SUB.boca12], i = idx(t, cs), u = u01(t, cs[i], [...cs.slice(1), PL(13)][i]);
  const anda = i === 0 ? 1 : 0, z = i === 0 ? -5 + 5 * u : 0, come = Math.max(0, u01(t, M.come, PL(13))), fs = 2.5 - 0.9 * come - 0.3 * rampa(t, M.morta, M.morta + 0.1);
  const pov = [C([13, 10.5, 23], [0, 4.4, 2.5], 40 * soco(t, M.acaro, 0.1), 0.07 * u), C([0, 62, 7], [0, 2, 0], 40, 0.04 * u), C([8, 7, 19.5], [0.3, 3.6, 7.6], 34 * soco(t, M.morta, 0.08), 0.07 * u)][i];
  const n = TICKS.filter((x) => t >= x).length, bate = Array.from({ length: 8 }, (_, k) => { const q = ORD.indexOf(k); return pulso(t, TICKS[q], 0.28); });
  const pes = ORD.map((k) => { const sg = k >= 4 ? 1 : -1, f = pataDe(sg, k % 4); return proj(pov, [AC[0] + f[0] * 0.82, AC[1] + 0.5, AC[2] + z + f[2] * 0.86]); });
  return (
    <Mundo pov={pov} noite={1} area={34} alvo={[0, 0, 2]} longe={i === 1 ? null : [640, 4]} sobre={i === 1 ? <>
      {pes.map((e, q) => q < n ? <div key={q} style={{ ...TXT, left: e[0] - 30, top: e[1] - 30, width: 60, height: 60, borderRadius: 30, backgroundColor: N.tinta, color: N.papelL, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", border: `3px solid ${N.papelL}`, transform: `scale(${1 + 0.5 * pulso(t, TICKS[q], 0.25)})` }}>{q + 1}</div> : null)}
      <Etq x={540} y={748} texto={`PATAS: ${n}`} tam={54} escura bate={n ? pulso(t, TICKS[n - 1], 0.25) : 0} />
    </> : null}>
      <Flocos fl={FL_E} t={99} />
      <Floco p={[0.2, 3.4, 8.4]} s={fs} r={[0.1, 0.5, 0.05]} v={0} />
      <Acaro p={[AC[0], AC[1], AC[2] + z]} fase={t * 5} anda={anda} masca={i === 2 || t > M.come ? t * 15 : t * 4} bate={i === 1 ? bate : undefined} rx={i === 2 ? 0.1 : 0} />
      {i === 2 ? Array.from({ length: 7 }, (_, k) => <Bolinha key={k} p={[0.2 + 1.6 * (hash(k, 3) - 0.5), yT(0, 6.6) + 0.3 + 0.15 * Math.abs(Math.sin(t * 9 + k)), 6.6 + 0.9 * hash(k, 4)]} s={come > k / 9 ? 0.16 : 0.0001} />) : null}
    </Mundo>
  );
};

// ================= L13: eles não picam; o problema é o cocô =================
const COCOS: Vec3[] = [[1.2, 0, -8.6], [-1.6, 0, -10.4], [0.6, 0, -12.6], [-0.4, 0, -6.8]];
export const P13: React.FC = () => {
  const t = useT(), cs = [PL(13), SUB.atras13, SUB.po13], i = idx(t, cs), u = u01(t, cs[i], [...cs.slice(1), PL(14)][i]);
  const pov = [C([2, 7, 25], [0, 4.2, 4], 38, 0.07 * u), C([-12, 13, -28], [0, 8.5, -4], 38 * soco(t, M.coco, 0.14), 0.06 * u), C([-8, 8, -25], [0, 4.2, -9.5], 38, 0.06 * u)][i];
  const cai = u01(t, M.coco, M.coco + 0.25), vira = i === 2 ? rampa(t, SUB.po13, M.deles + 0.5) : 0, e = proj(pov, [0, 9.2, 3]);
  return (
    <Mundo pov={pov} noite={1} area={36} alvo={[0, 0, -4]} longe={[620, 4]} sobre={i === 0 ? <Etq x={e[0]} y={Math.max(745, e[1])} texto="NÃO PICA" k={u01(t, M.picam, M.picam + 0.16)} tam={58} /> : null}>
      <Flocos fl={FL_E} t={99} />
      <Acaro p={AC} fase={t * 4} anda={0.25} masca={t * 5} />
      {COCOS.map((c, k) => { const novo = k === 3, y = yT(c[0], c[2]) + 0.42, p: Vec3 = novo ? [c[0], mix(4.4, y, cai * cai), mix(-5, c[2], cai)] : [c[0], y, c[2]]; return (novo && (i === 0 || t < M.coco)) ? null : <Bolinha key={k} p={p} s={(0.34 + 0.04 * k) * (1 - 0.75 * vira) * (novo ? 1 + 0.5 * pulso(t, M.coco, 0.3) : 1)} />; })}
      {i === 2 ? <Poeirinha n={170} c={(k) => { const c = COCOS[k % 4]; return [c[0], yT(c[0], c[2]) + 0.6, c[2]]; }} t={t} abre={0.4 + 3.4 * vira} sobe={3.6 * vira} s={0.11} /> : null}
    </Mundo>
  );
};

// ================= L14: [virada] você se vira: a onda passa e a poeira sobe em nuvem =================
const NP = 300;
const poDe = (i: number): [number, number] => [-34 + 68 * hash(i, 21), -30 + 44 * hash(i, 22)];
const XO0 = -30, XO1 = 44, TA = PL(14) + 0.2, TB = M.onda + 0.9;
const XO = (t: number) => mix(XO0, XO1, u01(t, TA, TB)); // a crista cruza o meio do quadro em "vira"
const Nuvem: React.FC<{ t: number }> = ({ t }) => (
  <Poeirinha n={NP} seed={7} s={0.26} t={t} abre={0.01} c={(i) => { const [x, z] = poDe(i), tc = TA + ((x - XO0) / (XO1 - XO0)) * (TB - TA), d = Math.max(0, t - tc), h = (9 + 22 * hash(i, 23)) * (1 - Math.exp(-1.5 * d)); return [x + 5 * (1 - Math.exp(-1.2 * d)) + 1.6 * Math.sin(d * 2 + i) * Math.min(1, d), yT(x, z) + 0.4 + h, z + 2.5 * Math.sin(i) * Math.min(1, d)]; }} />
);
export const P14: React.FC = () => {
  const t = useT(), i = t < SUB.nuvem14 ? 0 : 1, u = i ? u01(t, SUB.nuvem14, PL(15)) : u01(t, PL(14), SUB.nuvem14);
  const pov: Pov = i ? C([66, 12 + 9 * SAI(u), -16], [0, 8 + 10 * SAI(u), -16], 48) : { p: [66, 13, -16], yaw: Math.PI / 2, pitch: -0.14, fov: 50 };
  return (
    <Mundo pov={pov} noite={1} onda={[XO(t), 9, 8.5, -16]} area={70} alvo={[10, 0, -16]} rel={i ? null : { h: "06:00", em: [832, 745], larg: 226 }} longe={i ? null : [860, 4]}>
      <Flocos fl={FL_E} t={99} /><Flocos fl={FL_D} t={99} molha={molhaD} />
      <Nuvem t={t} />
    </Mundo>
  );
};

// ================= L15: a poeira entra na narina (túnel bege-rosado, sem rosto); a parede incha e avermelha =================
const Dentro: React.FC<{ z: number; incha: number; t: number; fov?: number }> = ({ z, incha, t, fov = 62 }) => (
  <CenaM pov={{ p: [0.5 * Math.sin(t * 1.9), 0.4 * Math.sin(t * 2.6 + 1), z], yaw: 0.03 * Math.sin(t * 1.3), pitch: 0, fov }} sol={[0.1, 0.3, 1]} alvo={[0, 0, z - 30]} area={50} dist={150} amb={0.82} dir={0.35} fundo="#C98E78">
    <pointLight position={[0, 2, z + 3]} intensity={46} decay={1} color="#FFF2E0" />
    <Tunel incha={incha} t={t} />
    <Poeirinha n={70} seed={9} s={0.5} t={t} abre={0.01} c={(i) => { const a = hash(i, 31) * 6.28, r = 8.5 * hash(i, 32) ** 0.7 * (1 - 0.5 * incha), zz = z - 6 - ((hash(i, 33) * 90 + t * 34) % 90); return [r * Math.cos(a), r * Math.sin(a), zz]; }} />
  </CenaM>
);
const NAR: Vec3 = [0, 58, 2];
export const P15: React.FC = () => {
  const t = useT(), incha = rampa(t, M.acorda - 0.1, M.entupido + 0.35);
  if (t < SUB.dentro15) {
    const u = u01(t, PL(15), SUB.dentro15);
    return (
      <Mundo pov={C([2, 16 + 9 * u, 30 - 6 * u], [0, 56, 4], 52)} noite={1} area={80} alvo={[0, 40, 0]} trav={false} fora={<><directionalLight position={[10, -120, 90]} intensity={Math.PI * 0.75} /><NarinaFora p={NAR} /></>}>
        <Poeirinha n={NP} seed={7} s={0.42} t={t} abre={0.01} c={(i) => { const [x, z] = poDe(i), k = SAI(u01(t, PL(15) - 0.5 + 0.9 * hash(i, 41), PL(15) + 0.5 + 0.9 * hash(i, 41))), a = i * 2.4 + t * 2.5, y0 = 22 + 16 * hash(i, 23); return [mix(x * 0.6, 7 * Math.cos(a) * (1 - k * 0.5), k), mix(y0, NAR[1] + 14 * k, k), mix(z * 0.5, NAR[2] + 7 * Math.sin(a) * (1 - k * 0.5), k)]; }} />
      </Mundo>
    );
  }
  const z = mix(4, -58, u01(t, SUB.dentro15, PL(16)) ** 0.9);
  return <Dentro z={z} incha={incha} t={t} fov={62 * soco(t, M.entupido, 0.1)} />;
};

// ================= L16: zoom-out do túnel pro quarto; 07:59; selo de check =================
export const P16: React.FC = () => {
  const t = useT(), kS = u01(t, M.selo, M.selo + 0.22);
  if (t < SUB.quarto16) { const u = SAI(u01(t, PL(16), SUB.quarto16)); return <Dentro z={mix(-58, 22, u)} incha={mix(1, 0.15, u)} t={t} fov={mix(62, 74, u)} />; }
  if (t < SUB.rel16) { const u = u01(t, SUB.quarto16, SUB.rel16); return <QuartoCima pov={C([20, mix(600, 830, SAI(u * 1.6)), -6], [20, 46, -46], 32)} k={1} noite={1} h="07:59" sobre={<Selo x={745} y={905} k={kS} tam={330} />} />; }
  const u = u01(t, SUB.rel16, PL(17));
  return <QuartoCima pov={C([114, 66, -8], [107, 51, -80], 46, 0.06 * u)} k={1} noite={1} h="07:59" sobre={<Selo x={812} y={700} k={1} tam={230} />} />;
};

// ================= L17: o que muda é a quantidade de comida (split final) =================
const FL_E17 = FL_E.filter((_, i) => i % 4 === 0);
const FL_D17 = [...FL_D, ...flocosDe(44, 101, [4, 38, -32, 28], 0.01, [1.2, 2.2], -9)];
const Lados17: React.FC<{ t: number }> = ({ t }) => <><Flocos fl={FL_E17} t={99} /><Flocos fl={FL_D17} t={99} molha={molhaD} /><Pontos n={70} seed={13} area={[4, 38, -32, 28]} s={0.62} t={t} /></>;
export const P17: React.FC = () => {
  const t = useT(), cs = [PL(17), SUB.dir17, SUB.fim17], i = idx(t, cs), u = u01(t, cs[i], [...cs.slice(1), PL(18)][i]);
  const pov = [CAM_SPLIT(0.05 * u), C([24, 13, 27], [17, 2.4, 0], 40, 0.08 * u), { ...CAM_SPLIT2(0.04 * u), fov: 40 * soco(t, M.cama17, 0.08) }][i];
  return (
    <Mundo pov={pov} noite={1} mancha={[23, 0, 24, 0.55]} area={70} alvo={i === 1 ? [17, 0, 0] : [0, 0, 0]} longe={i === 1 ? [650, 4] : null} sobre={i === 1 ? <Etq x={540} y={760} texto="MUITA" tam={60} escura k={u01(t, M.comida, M.comida + 0.16)} /> : <>
      <Rotulos /><Etq x={290} y={1010} texto="POUCA" tam={58} k={u01(t, M.quantidade, M.quantidade + 0.16)} /><Etq x={772} y={1010} texto="MUITA" tam={58} escura k={i === 2 ? 1 : u01(t, M.comida, M.comida + 0.16)} bate={pulso(t, M.cama17, 0.3)} /></>}>
      <Lados17 t={t} />
    </Mundo>
  );
};

// ================= L18: [revelação] o lençol é a mesa posta =================
const MP: Vec3 = [0, 2.6, -2];
const Jantar: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Mesa p={MP} t={t} />
    {LUGARES.map(([x, z, ry], i) => <Bacteria key={i} p={[MP[0] + x, 2.9 + 3.5 + (z < -5 ? 3.4 : 0) + 0.35 * Math.abs(Math.sin(t * 5 + i * 1.7)), MP[2] + z]} r={[0.16 * Math.sin(t * 4 + i) * (z > 0 ? 1 : -1) + (z > 0 ? -0.2 : z < -5 ? 0.2 : 0), ry, (Math.abs(z) < 5 ? -0.2 : 0) + 0.08 * Math.sin(t * 6 + i * 2)]} s={3.3} />)}
    <Acaro p={[MP[0] + MESA.w / 2 + 7.6, 2.7, MP[2]]} ry={-Math.PI / 2} s={0.88} senta={1} masca={t * 9} fase={t * 3} anda={0.12} />
  </>
);
export const P18: React.FC = () => {
  const t = useT(), cs = [PL(18), SUB.conv18, SUB.cima18], i = idx(t, cs), u = u01(t, cs[i], [...cs.slice(1), PL(19)][i]);
  const pov = [C([-13, 42, 72], [13, 3, -2], 46 * soco(t, M.revela, 0.16, 0.45), 0.07 * u), C([7, 16, 37], [20, 7, -2], 42, 0.08 * u), C([56, 30, -2], [-2, 5, -2], 46 * soco(t, M.jantar, 0.08), 0.05 * u)][i];
  return <Mundo pov={pov} noite={0.4} resp={0.5} area={60} alvo={[0, 4, -2]} longe={i === 1 ? [640, 4] : null}><Flocos fl={FL_E17} t={99} /><Jantar t={t} /></Mundo>;
};

// ================= L19: amanheceu: 08:00, a luz da janela invade a trama, o despertador vibra =================
const Sobras: React.FC<{ t: number }> = ({ t }) => <><Flocos fl={FL_D17} t={99} molha={molhaD} /><Flocos fl={FL_E} t={99} molha={molhaD} /><Pontos n={60} seed={13} area={[-30, 34, -32, 22]} s={0.7} t={t} />{COCOS.map((c, k) => <Bolinha key={k} p={[c[0] * 3 + 6, yT(c[0] * 3 + 6, c[2] + 12) + 0.4, c[2] + 12]} s={0.6} />)}</>;
export const P19: React.FC = () => {
  const t = useT();
  if (t < SUB.luz19) return <Mundo pov={{ ...CAMR, fov: 46 * soco(t, M.amanheceu, 0.12, 0.45) }} manha={1} lampOn={0} resp={0} area={60} alvo={[0, 0, -10]} rel={RelHeroi(t, M.amanheceu, 1)} lamp={[150, 800]} perto={[1180, 6]}><Sobras t={t} /></Mundo>;
  const i = t < SUB.resto19 ? 0 : 1, u = i ? u01(t, SUB.resto19, PL(20)) : u01(t, SUB.luz19, SUB.resto19), m = i ? 1 : rampa(t, SUB.luz19, M.horas + 0.25), x = mix(1300, -500, u01(t, SUB.luz19, M.horas + 0.4));
  return (
    <Mundo pov={i ? C([13, 10, 17], [5, 3, 1], 40, 0.08 * u) : { ...CAM0, p: [CAM0.p[0], CAM0.p[1] + 1.5, CAM0.p[2] - 2 * u] }} noite={i ? 0 : 1 - m} manha={m} lampOn={0} resp={0} mancha={[-8, -8, 26, 0.55]} area={70} alvo={[0, 0, -8]} rel={i ? null : { h: "08:00", ...REL0, vib: 1 }} longe={i ? [640, 4] : [880, 4]}
      sobre={i ? null : <div style={{ position: "absolute", left: x, top: 600, width: 520, height: 1400, transform: "skewX(-24deg)", background: "linear-gradient(to right, rgba(255,244,214,0), rgba(255,244,214,0.5) 45%, rgba(255,244,214,0.5) 55%, rgba(255,244,214,0))", mixBlendMode: "screen" }} />}>
      <Sobras t={t} />
    </Mundo>
  );
};

// ================= L20: [loop] o mesmo macro do frame 0, agora sujo; o lençol afunda de novo e a chuva recomeça =================
export const P20: React.FC = () => <Macro0 tl={useT() - TL} sujo />;

export const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15, p16: P16, p17: P17, p18: P18, p19: P19, p20: P20 };

// ---------- capas ----------
export const CenaCapa1: React.FC = () => <Macro0 tl={0.35} sujo capa />;
export const CenaCapa2: React.FC = () => (
  <Mundo pov={C([17, 12, 31], [0.4, 4.6, 2], 40)} vivo={0} area={40} alvo={[0, 0, 2]} longe={[600, 4]}>
    <Flocos fl={FL_E} t={99} /><Flocos fl={FL_D} t={99} />
    <Floco p={[0.2, 3.4, 8.4]} s={3.4} r={[0.1, 0.5, 0.05]} v={0} />
    <Acaro p={AC} fase={1.2} anda={0.6} masca={1} />
  </Mundo>
);
export const CenaCapa3: React.FC = () => <Mundo pov={C([64, 38, -2], [0, 4, -2], 46)} vivo={0} area={60} alvo={[0, 4, -2]}><Flocos fl={FL_E17} t={99} /><Jantar t={0.4} /></Mundo>;
export { MEL, G };
