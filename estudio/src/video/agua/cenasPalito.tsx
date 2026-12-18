// Cenas com o Palito do Short "água no ouvido": S01 (o gancho: close, careta de incômodo, cotonete encostando na entrada
// da orelha de vidro, gota azul-piscina na entrada, contorno coral pulsando na ponta), S07 (coceira, dor, ouvido tampado;
// T6 = órbita de 45°), S08 (de perfil: inclina, puxa o lóbulo, o recorte translúcido do canal se estica e a água escorre;
// T7 = guindaste descendo com as gotas), S09 (a toalha só por fora; T8 = dolly lateral), S10 (o secador frio de longe,
// com a linha menta tracejada; T9 = órbita de 35°) e S11 (sai da piscina, a mão leva o cotonete até a orelha, hesita,
// careta; T10 = push-in até o close do quadro 0: o quadro 1679 É o quadro 0).
// O Palito é 2D (billboard: a cabeça presa a um ponto 3D); orelha, cotonete, gotas, toalha, secador e piscina são 3D.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import { projetar } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { lente, quatCam } from "../../kit/banho/base";
import { AnelImpacto, CBo } from "../../kit/pele/bolha";
import { POSE, mixExpr, type ExprPalito, type FormaMao } from "../../kit/Palito";
import { ArcoSom, CO, CanalCorte, Cotonete, Gota, Piscina, Secador, Sopro, Toalha, orelhaPonto, type CanalEstado } from "../../kit/ouvido/base";
import { ABAFADO, ALIVIO, CAB, CAM_CLOSE, CARETA, CARETA2, COCA, DOR, DW, HESITA, OLHA, CenaPalito, OrelhaPal, Punho, Vinheta, Y_CLOSE, camMirada, mundoTela, orelhaDe, type Cabeca, type Orelha, type Pal } from "./cena";
import { Rotulo, RotuloSeq, bat, golpe, graus, mola, sua, useP } from "./comum";
import { B, DURACAO, FPS, QI, TRANS, TS, kTrans } from "./tempo";

const PI = Math.PI;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix2 = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sstF = (f: number, a: number, b: number) => { const k = c01((f - a) / (b - a)); return k * k * (3 - 2 * k); };
const _Z = new THREE.Vector3(0, 0, 1);
/** entrada de plano (1 no corte → 0 com mola 0,8) */
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
/** passos de câmera nas batidas (~2% mais perto por batida, rampa de 18 quadros) */
const passos = (t: number, ts: number[], a = 0.02) => ts.reduce((s, x) => s + a * bat(t, x, 18), 0);

// ---------- câmeras do mundo do Palito ----------
/** câmera mirada na cabeça `cab` para a cabeça ter D px e cair em (X, Y) */
export const camPal = (cab: Vec3, D: number, yaw: number, el: number, mm: number, X: number, Y: number): Cam => camMirada(cab, (960 * DW) / (Math.tan((lente(mm) * PI) / 360) * D), graus(yaw), graus(el), mm, X, Y);
/** o Palito inteiro (S07–S11): cabeça ~252 px em y 815 (topo do tufo ≥ 620, pés ≤ 1370: legenda em 1380–1490) */
export const D_L = 252, X_L = 455, Y_L = 815;
export const PISC = { c: [-0.2, 0.08, -2.3] as Vec3, w: 3.2, d: 2.4, prof: 0.9, esc: [0.55, 0.08, -1.1] as Vec3 };
const Fundo: React.FC<{ f: number }> = ({ f }) => <Piscina c={PISC.c} w={PISC.w} d={PISC.d} prof={PISC.prof} fase={f} escada={PISC.esc} />;

// ---------- o cotonete na mão (ponta, ângulo na tela e comprimento em D) ----------
export type Cot = { ponta: [number, number]; ang: number; L: number; contorno: number };
const uAng = (ang: number): [number, number] => [Math.cos(graus(ang)), Math.sin(graus(ang))];
/** a mão (em D, relativa ao centro da cabeça) segura o cabo a 78% do comprimento */
export const maoCot = (c: Cot): [number, number] => { const u = uAng(c.ang); return [c.ponta[0] + 0.78 * c.L * u[0], c.ponta[1] + 0.78 * c.L * u[1]]; };
const Cot3D: React.FC<{ h: Cabeca; c: Cot; k: string }> = ({ h, c, k }) => {
  const u = uAng(c.ang), tx = h.x + c.ponta[0] * h.D, ty = h.y + c.ponta[1] * h.D, Lp = c.L * h.D;
  const A = mundoTela(h, tx, ty, 0.06), Bp = mundoTela(h, tx + u[0] * Lp, ty + u[1] * Lp, 0.1), d = sub(Bp, A), L = Math.hypot(...d);
  return <Cotonete p={A} dir={d} L={L} k={k} contorno={c.contorno} duasPontas />;
};
const PunhoCot: React.FC<{ h: Cabeca; c: Cot }> = ({ h, c }) => { const m = maoCot(c), u = uAng(c.ang); return <Punho x={h.x + m[0] * h.D} y={h.y + m[1] * h.D} D={h.D} ang={Math.atan2(u[0], u[1])} />; };
/** a entrada da orelha relativa ao centro da cabeça (D) */
const entRel = (h: Cabeca, o: Orelha): [number, number] => [(o.entTela[0] - h.x) / h.D, (o.entTela[1] - h.y) / h.D];
/** a gota azul-piscina na entrada da orelha (um pouco abaixo e à frente) */
const GotaEnt: React.FC<{ h: Cabeca; o: Orelha; k: string; brilho: number; treme: number; r?: number }> = ({ h, o, k, brilho, treme, r = 0.03 }) => {
  const p = mundoTela(h, o.entTela[0] + 0.012 * h.D, o.entTela[1] + 0.05 * h.D, 0.07);
  return <Gota p={p} r={r * DW * (1 + 0.06 * Math.sin(treme * 9))} k={k} brilho={brilho} treme={treme} q={quatCam(h.cam)} />;
};
const qBill = (h: Cabeca, ang = 0) => quatCam(h.cam).multiply(new THREE.Quaternion().setFromAxisAngle(_Z, ang));

// =====================================================================================================================
// O ESTADO DO GANCHO (S01) em função de t01 (s desde o quadro 0). A S11 chama a mesma função no fim com
// t01 = (f − 1679)/60: o quadro 1679 dá EXATAMENTE o quadro 0. Efeitos periódicos: 30 quadros (divide 1680).
// =====================================================================================================================
const T01 = TS(2);
export const ORELHA_G = { u: 0.47, v: 0.04, alt: 0.46 };
export const zoomGancho = (t01: number) => Math.max(1, 1.003 + (0.05 * t01) / T01);
export const estadoGancho = (t01: number) => {
  const b = B.s01, fase = t01 * FPS;
  const aperta = bat(t01, b.aperta, 14), incl = bat(t01, b.inclina, 18), av = bat(t01, b.avanca, 14), ac = bat(t01, b.acao, 10);
  const tr = golpe(t01, b.tremeC, 0.06, 0.5), trem = tr * Math.sin(2 * PI * 11 * t01);
  const contorno = 0.62 + 0.28 * Math.sin((2 * PI * fase) / 30) + 0.5 * golpe(t01, b.avanca, 9 / 60, 0.45) + 0.3 * tr;
  const expr: ExprPalito = mixExpr(CARETA, CARETA2, aperta);
  return {
    t: t01, fase, expr, cab: 6 + 7 * incl,
    /** a ponta relativa à ENTRADA da orelha (D) */
    pontaEnt: [0.045 - 0.012 * ac - 0.028 * av + 0.008 * trem, -0.012 + 0.005 * trem] as [number, number],
    ang: 115 + 2.5 * trem, contorno,
    gota: { brilho: 0.3 + 0.7 * golpe(t01, b.brilha, 9 / 60, 0.5), treme: golpe(t01, b.treme, 0.06, 0.45) * Math.sin(2 * PI * 9 * t01) + 0.4 * golpe(t01, b.treme, 0.06, 0.45) },
  };
};
export type Gancho = ReturnType<typeof estadoGancho>;
const palGancho = (g: Gancho, cab: Vec3 = CAB): Pal => ({ cab, expr: g.expr, pose: { ...POSE.emPe, cab: g.cab }, molhado: 0.55, gotas: 1, punho: "D", cotD: 1 });
/** desenha o Palito do gancho (S01 e o fim da S11): `cot(h, o)` devolve o cotonete; `extra` mais 3D */
const CenaCot: React.FC<{ cam: Cam; t: number; fase: number; pal: Pal; cot: (h: Cabeca, o: Orelha) => Cot; gota: { brilho: number; treme: number }; k: string; ore?: typeof ORELHA_G; f: number }> = ({ cam, t, fase, pal, cot, gota, k, ore = ORELHA_G, f }) => {
  // a mão precisa do cotonete, que precisa da orelha projetada: resolve com a cabeça desta câmera
  const pre = (h: Cabeca) => { const o = orelhaDe(h, 1, ore.u, ore.v, ore.alt); return { o, c: cot(h, o) }; };
  const palM: Pal = { ...pal, alvoD: undefined };
  return (<CenaPalito cam={cam} t={t} fase={fase} pal={palM} fundo={<Fundo f={f} />} alvo={CAB}
    palFn={(h) => ({ ...pal, alvoD: maoCot(pre(h).c) })}
    frente={(h) => { const { o, c } = pre(h); return <>
      <OrelhaPal o={o} k={`${k}o`} />
      <GotaEnt h={h} o={o} k={`${k}g`} brilho={gota.brilho} treme={gota.treme} />
      <Cot3D h={h} c={c} k={`${k}c`} />
    </>; }}
    topo={(h) => <PunhoCot h={h} c={pre(h).c} />} />);
};
export const S01: React.FC = () => {
  const { f, t } = useP(1), g = estadoGancho(t);
  return (<AbsoluteFill style={{ transform: `scale(${zoomGancho(t)})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <CenaCot cam={CAM_CLOSE} t={g.t} fase={g.fase} f={f} pal={palGancho(g)} cot={(h, o) => ({ ponta: [entRel(h, o)[0] + g.pontaEnt[0], entRel(h, o)[1] + g.pontaEnt[1]], ang: g.ang, L: 0.62, contorno: g.contorno })} gota={g.gota} k="g" />
    <Vinheta />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S07 — coceira, dor, ouvido tampado: o Palito inteiro coça a orelha (COCEIRA), careta de dor com anéis coral saindo
// da orelha (DOR), bate de leve na orelha e as ondas sonoras azul-claras somem (OUVIDO TAMPADO), balança a cabeça.
// T6 = órbita de 45° (15° de deriva lenta desde o corte + 30° na janela).
// =====================================================================================================================
const RESTO: [number, number] = [0.22, 1.28];
export const cab07 = (t: number): Vec3 => [CAB[0] + 0.25 * (1 - mola(t, B.s07.entra - 0.05, 0.6)), CAB[1], CAB[2]];
export const cam07 = (f: number): Cam => {
  const t = f / FPS, b = B.s07, en = entra(f, 7, b.entra), yaw = -22 + 21 * sstF(f, QI(7), TRANS.T6.a) + 24 * kTrans("T6", f);
  return camPal(CAB, D_L * (1 - 0.07 * en) * (1 + passos(t, [b.coca, b.dor])), yaw, 9, 20, X_L, Y_L);
};
export const S07: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f);
  const coc = sua(t, b.coca - 0.12, b.coca + 0.05) * (1 - sua(t, b.coca + 0.45, b.dor)), bate = golpe(t, b.bate, 0.08, 0.35), mao = Math.max(coc, sua(t, b.bate - 0.14, b.bate) * (1 - sua(t, b.bate + 0.15, b.balanca + 0.1)));
  let expr = mixExpr(HESITA, COCA, sua(t, b.coca - 0.05, b.coca + 0.1)); expr = mixExpr(expr, DOR, sua(t, b.dor - 0.03, b.dor + 0.12)); expr = mixExpr(expr, ABAFADO, sua(t, b.bate + 0.05, b.bate + 0.25));
  const bal = 9 * Math.sin(2 * PI * 3 * (t - b.balanca)) * golpe(t, b.balanca, 0.05, 0.5);
  const forma: FormaMao = t < b.dor ? "dedo" : "palma";
  const pal: Pal = { cab: cab07(t), expr, pose: { ...POSE.emPe, cab: bal }, molhado: 0.5, gotas: 1, forma: { D: forma }, cotD: 1 };
  const ore = (h: Cabeca) => orelhaDe(h, 1, 0.47, 0.04, 0.46);
  const alvo = (h: Cabeca): [number, number] => { const e = entRel(h, ore(h)), esc = 0.035 * Math.sin(2 * PI * 7 * t) * coc; return mix2(RESTO, [e[0] + 0.07 + esc, e[1] + 0.02 - 0.6 * esc + 0.04 * bate], mao); };
  const verm = 0.1 + 0.9 * sua(t, b.dor - 0.05, b.dor + 0.3);
  return (<AbsoluteFill>
    <CenaPalito cam={cam} t={t} fase={f} pal={pal} fundo={<Fundo f={f} />} alvo={CAB} palFn={(h) => ({ ...pal, alvoD: alvo(h) })}
      frente={(h) => { const o = ore(h), q = qBill(h), som = 1 - sua(t, b.bate, b.bate + 0.25);
        return <>
          <OrelhaPal o={o} k="s7o" vermelho={verm} />
          {[0, 1, 2].map((i) => { const ph = ((t * 1.3 + i / 3) % 1), d = (0.9 - 0.6 * ph) * DW, op = som * 0.85 * Math.sin(PI * ph) * c01((t - TS(7)) / 0.2 + 1); return <ArcoSom key={i} p={add(o.ent, mundoDir(h, 1, 0), d)} q={q} R={(0.12 + 0.1 * (1 - ph)) * DW} op={op} k={`s7a${i}`} />; })}
          {[b.dor, b.dor + 0.18, b.bate].map((em, i) => <AnelImpacto key={i} p={add(o.ent, mundoDir(h, 0, 0, 1), 0.02)} n={mundoDir(h, 0, 0, 1)} k={c01((t - em) / 0.6)} R={(i === 2 ? 0.22 : 0.3) * DW} kk={`s7r${i}`} cor={i === 2 ? CO.claro : CO.coral} />)}
          <AnelImpacto p={add(o.ent, mundoDir(h, 0, 0, 1), 0.02)} n={mundoDir(h, 0, 0, 1)} k={c01((t - b.coca) / 0.6)} R={0.2 * DW} kk="s7c" cor={CO.coral} />
        </>; }} />
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.coca, "COCEIRA", "coral"], [b.dor, "DOR", "coral"], [b.bate, "OUVIDO TAMPADO", "coral"]]} mostra={txt} />
  </AbsoluteFill>);
};
/** direção do mundo que corresponde a (x→direita, y→baixo, z→para a câmera) na tela */
const mundoDir = (h: Cabeca, x: number, y: number, z = 0): Vec3 => { const v = new THREE.Vector3(x, -y, z).applyQuaternion(quatCam(h.cam)).normalize(); return [v.x, v.y, v.z]; };

// =====================================================================================================================
// S08 — de perfil: inclina a cabeça (a orelha aponta para baixo), puxa o lóbulo de leve; no recorte translúcido (lupa
// ao lado) o canal se estica, a película rompe e a água escorre; as gotas caem da orelha até o chão.
// T7 = guindaste descendo (a câmera desce ~16° mantendo a cabeça no lugar da tela, o chão sobe ao encontro das gotas).
// =====================================================================================================================
const PERFIL: ExprPalito = { ...OLHA, perf: -0.85, oxE: -0.6, oxD: -0.6, oyE: 0.25, oyD: 0.25, bs: 0.15, sobE: 2, sobD: 2 };
const PERFIL_F: ExprPalito = { ...PERFIL, palE: 0.55, palD: 0.55, bs: -0.1, sobE: -8, sobD: -8 };
export const cab08 = (t: number): Vec3 => [CAB[0] + 0.25 * (1 - mola(t, B.s08.entra - 0.05, 0.6)), CAB[1], CAB[2]];
export const cam08 = (f: number): Cam => {
  const t = f / FPS, b = B.s08, en = entra(f, 8, b.entra), k = kTrans("T7", f), pre = sstF(f, QI(8), TRANS.T7.a);
  return camPal(CAB, D_L * (1 - 0.07 * en) * (1 + passos(t, [b.inclina, b.puxa])), -4 - 4 * pre, 12 - 2 * pre - 14 * k, 35, X_L, Y_L);
};
const ORE8 = { u: 0.2, v: 0.03, alt: 0.5 };
const LUPA = { u: 1.25, v: -0.15, r: 0.55 };
export const T_GOTAS = [B.s08.escorre, B.s08.escorre + 0.14, B.s08.escorre + 0.3, B.s08.ultimas, B.s08.ultimas + 0.16];
const G_GRAV = 5.5;
export const S08: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f);
  const incl = bat(t, b.inclina, 20), lob = sua(t, b.puxa - 0.05, b.puxa + 0.3), mao = sua(t, b.puxa - 0.4, b.puxa - 0.02);
  const expr = mixExpr(PERFIL, PERFIL_F, sua(t, b.puxa - 0.05, b.puxa + 0.15));
  const pal: Pal = { cab: cab08(t), expr, pose: { ...POSE.emPe, cab: 32 * incl }, molhado: 0.5, gotas: 1, forma: { D: "pinca" }, cotD: 1 };
  const ore = (h: Cabeca) => orelhaDe(h, 1, ORE8.u, ORE8.v, ORE8.alt);
  const lobTela = (h: Cabeca, o: Orelha) => { const w = orelhaPonto([0.03, -0.4 - 0.07 * lob, 0.05], o.p, o.q, o.s, 1), q = projetar(h.cam, w); return [(q.x - h.x) / h.D, (q.y - h.y) / h.D] as [number, number]; };
  const alvo = (h: Cabeca): [number, number] => { const l = lobTela(h, ore(h)); return mix2(RESTO, [l[0] + 0.03, l[1] + 0.05 + 0.04 * lob], mao); };
  // a lupa (recorte translúcido) aparece quando ele inclina
  const kl = mola(t, b.inclina + 0.1, 0.55);
  const esc = sua(t, b.escorre - 0.1, b.ultimas + 0.25), rompe = sua(t, b.rompe, b.rompe + 0.25);
  const est: CanalEstado = { t, agua: 0.62 - 0.95 * esc > 0.03 ? { u0: Math.max(0.0, 0.3 - 0.75 * esc), u1: 0.62 - 0.95 * esc, balanca: 0.3 + golpe(t, b.rompe, 0.08, 0.5) + golpe(t, b.puxa, 0.1, 0.5), brilho: 0.4 } : null,
    pelicula: 1 - rompe, peliTreme: golpe(t, b.puxa, 0.08, 0.4), cera: { u: 0.47, k: 1 }, estica: sua(t, b.puxa - 0.05, b.puxa + 0.4), umido: 0.25 };
  const lupaC = (h: Cabeca) => [h.x + LUPA.u * h.D, h.y + LUPA.v * h.D] as [number, number];
  return (<AbsoluteFill>
    <CenaPalito cam={cam} t={t} fase={f} pal={pal} fundo={<Fundo f={f} />} alvo={CAB} palFn={(h) => ({ ...pal, alvoD: alvo(h) })}
      meio={(h) => { const o = ore(h), [lx, ly] = lupaC(h), r = LUPA.r * h.D * kl; if (kl < 0.01) return null;
        const ax = lx - r * 0.98, ay = ly + r * 0.25;
        return <g opacity={c01(kl * 1.4)}>
          <defs><radialGradient id="aLupa"><stop offset="0" stopColor="#0E1630" stopOpacity={0.92} /><stop offset={1 - 14 / Math.max(15, r)} stopColor="#0E1630" stopOpacity={0.88} /><stop offset="1" stopColor="#0E1630" stopOpacity={0} /></radialGradient></defs>
          <path d={`M ${o.entTela[0] + 0.04 * h.D} ${o.entTela[1]} Q ${(o.entTela[0] + ax) / 2} ${Math.max(o.entTela[1], ay) + 0.15 * h.D} ${ax} ${ay}`} fill="none" stroke="#C8D4F0" strokeWidth={4} strokeDasharray="10 12" strokeLinecap="round" opacity={0.7} />
          <circle cx={lx} cy={ly} r={r + 10} fill="url(#aLupa)" />
          <circle cx={lx} cy={ly} r={r * 0.97} fill="none" stroke="#C8D4F0" strokeWidth={5} opacity={0.8} />
        </g>; }}
      frente={(h) => { const o = ore(h), [lx, ly] = lupaC(h), s = 0.16 * DW * 2 * (LUPA.r / 0.55) * kl, q = qBill(h, graus(28)), pc = mundoTela(h, lx, ly, 0.0), base = add(pc, (() => { const v = new THREE.Vector3(-1.45 * s, 0, 0).applyQuaternion(q); return [v.x, v.y, v.z] as Vec3; })());
        const g0 = mundoTela(h, o.entTela[0], o.entTela[1] + 0.03 * h.D, 0.07), gotaEnt = t < b.escorre ? 0.014 + 0.008 * sua(t, b.rompe, b.rompe + 0.3) : 0;
        return <>
          <OrelhaPal o={o} k="s8o" lobulo={lob} />
          {kl > 0.01 ? <group position={base} quaternion={q}><CanalCorte e={est} k="s8c" s={s} cabeca={false} orelha={false} /></group> : null}
          {kl > 0.01 ? <AnelImpacto p={pc} n={mundoDir(h, 0, 0, 1)} k={c01((t - b.rompe) / 0.6)} R={0.32 * DW} kk="s8r" cor={CO.claro} /> : null}
          {gotaEnt > 0 ? <Gota p={g0} r={gotaEnt} k="s8e" brilho={0.5 + 0.5 * golpe(t, b.rompe, 0.08, 0.4)} treme={golpe(t, b.puxa, 0.06, 0.4)} q={quatCam(h.cam)} /> : null}
          {T_GOTAS.map((t0, i) => { const tt = t - t0; if (tt < 0) return null; const y = g0[1] - 0.5 * G_GRAV * tt * tt, tl = t0 + Math.sqrt((2 * (g0[1] - 0.012)) / G_GRAV);
            return <React.Fragment key={i}>
              {y > 0.012 ? <Gota p={[g0[0] + 0.01 * i, y, g0[2]]} r={0.02 - 0.002 * i} k={`s8g${i}`} brilho={0.6} estica={c01(tt * 2)} /> : null}
              <AnelImpacto p={[g0[0] + 0.01 * i, 0.012, g0[2]]} n={[0, 1, 0]} k={c01((t - tl) / 0.6)} R={0.22} kk={`s8p${i}`} cor={CO.piscina} />
            </React.Fragment>; })}
        </>; }} />
    <Vinheta />
    <RotuloSeq t={t} seq={[[b.texto, "INCLINA + PUXA O LÓBULO", "menta"], [b.escorre, "DEIXA ESCORRER", "menta"]]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S09 — a toalha só por fora: o Palito leva a toalha macia até a orelha e encosta só por fora; as gotinhas da orelha
// somem com anéis menta; mais uma secada leve. T8 = dolly lateral curto até a orelha.
// =====================================================================================================================
export const cab09 = (t: number): Vec3 => [CAB[0] + 0.25 * (1 - mola(t, B.s09.entra - 0.05, 0.6)), CAB[1], CAB[2]];
export const cam09 = (f: number): Cam => {
  const t = f / FPS, b = B.s09, en = entra(f, 9, b.entra), k = kTrans("T8", f), pre = sstF(f, QI(9), TRANS.T8.a);
  return camPal(CAB, D_L * (1 - 0.07 * en) * (1 + passos(t, [b.encosta, b.texto])), -16 + 3 * pre + 11 * k, 8, 35, mix(mix(520, 505, pre), 430, k), Y_L);
};
const GOT_OR: Vec3[] = [[0.2, 0.26, 0.09], [0.31, 0.02, 0.09], [0.06, -0.34, 0.1]];
export const S09: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(9), b = B.s09, cam = cam09(f);
  const sobe = sua(t, b.encosta - 0.4, b.encosta), dab = golpe(t, b.seca, 0.1, 0.35), some = sua(t, b.texto - 0.1, b.texto + 0.3);
  const expr = mixExpr(OLHA, ALIVIO, sua(t, b.texto, b.texto + 0.2));
  const pal: Pal = { cab: cab09(t), expr, pose: { ...POSE.emPe, cab: -4 * sobe }, molhado: 0.5, gotas: 1, forma: { D: "palma" }, cotD: 1 };
  const ore = (h: Cabeca) => orelhaDe(h, 1, 0.47, 0.04, 0.46);
  const mao = (h: Cabeca): [number, number] => { const e = entRel(h, ore(h)); return mix2([0.5, 1.12], [e[0] + 0.1 + 0.02 * dab, e[1] + 0.06 - 0.03 * dab], sobe); };
  return (<AbsoluteFill>
    <CenaPalito cam={cam} t={t} fase={f} pal={pal} fundo={<Fundo f={f} />} alvo={CAB} palFn={(h) => ({ ...pal, alvoD: mao(h) })}
      frente={(h) => { const o = ore(h), m = mao(h), mx = h.x + m[0] * h.D, my = h.y + m[1] * h.D;
        const de = mundoTela(h, mx + mix(0.0, 0.03, sobe) * h.D, my + mix(-0.02, 0.3, sobe) * h.D, mix(0.05, 0.09, sobe)), ate = mundoTela(h, mx + mix(0.04, -0.02, sobe) * h.D, my + mix(0.45, -0.3, sobe) * h.D, mix(0.05, 0.1, sobe));
        return <>
          <OrelhaPal o={o} k="s9o" />
          {GOT_OR.map((g, i) => <Gota key={i} p={orelhaPonto(g, o.p, o.q, o.s, 1)} r={0.012 * (1 - some)} k={`s9g${i}`} brilho={0.5} q={quatCam(h.cam)} />)}
          <Toalha de={de} ate={ate} larg={0.42 * DW} normal={mundoDir(h, 0, 0, 1)} k="s9t" amassa={sobe + dab} t={t} cai={0.04} />
          {[b.encosta, b.texto, b.seca].map((em, i) => <AnelImpacto key={i} p={add(o.ent, mundoDir(h, 0, 0, 1), 0.05)} n={mundoDir(h, 0, 0, 1)} k={c01((t - em) / 0.6)} R={(0.3 + 0.08 * i) * DW} kk={`s9r${i}`} cor={CBo.menta} />)}
        </>; }} />
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="TOALHA POR FORA" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — o secador frio, de longe: o Palito segura o secador de vidro azul-claro com o braço esticado para baixo e para
// fora; o floco de frio acende; a linha menta tracejada mostra a distância; o sopro sai e as gotinhas da orelha evaporam
// em brilhos menta. T9 = órbita de 35° (12° de deriva lenta + 23° na janela) do secador até a orelha.
// =====================================================================================================================
export const cab10 = (t: number): Vec3 => [CAB[0] + 0.22 * (1 - mola(t, B.s10.entra - 0.05, 0.6)), CAB[1], CAB[2]];
export const cam10 = (f: number): Cam => {
  const t = f / FPS, b = B.s10, en = entra(f, 10, b.entra), k = kTrans("T9", f), pre = sstF(f, QI(10), TRANS.T9.a);
  return camPal(CAB, D_L * (1 - 0.07 * en) * (1 + passos(t, [b.frio, b.linha])), -18 + 16 * pre + 19 * k, 8, 20, mix(415, 455, k), Y_L);
};
const S_SEC = 0.3 * DW, MAO10: [number, number] = [0.78, 0.95];
/** o secador: a mão segura o cabo; o bocal aponta para a orelha */
const secadorDe = (h: Cabeca, o: Orelha, mao: [number, number]) => {
  const mx = h.x + mao[0] * h.D, my = h.y + mao[1] * h.D, dx = o.entTela[0] - mx, dy = o.entTela[1] - my, n = Math.hypot(dx, dy);
  // local −x (o bocal) → (dx, −dy)/n no quadro da câmera
  const q = qBill(h, Math.atan2(dy / n, -dx / n)), hW = mundoTela(h, mx, my, 0.12), g = new THREE.Vector3(0.2 * S_SEC, -1.1 * S_SEC, 0).applyQuaternion(q);
  const c: Vec3 = [hW[0] - g.x, hW[1] - g.y, hW[2] - g.z], bz = new THREE.Vector3(-1.32 * S_SEC, 0, 0).applyQuaternion(q), noz: Vec3 = [c[0] + bz.x, c[1] + bz.y, c[2] + bz.z];
  return { q, c, noz, nozTela: (() => { const p = projetar(h.cam, noz); return [p.x, p.y] as [number, number]; })() };
};
const BRILHOS = [[0.32, 0.1], [0.42, -0.08], [0.26, -0.18], [0.5, 0.12], [0.36, 0.24]];
export const S10: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(10), b = B.s10, cam = cam10(f);
  const sobe = mola(t, b.entra - 0.05, 0.6), frio = sua(t, b.frio, b.frio + 0.2), lin = sua(t, b.linha, b.linha + 0.35), so = sua(t, b.sopro, b.sopro + 0.25), evap = sua(t, b.sopro + 0.1, b.sopro + 0.45);
  const mao: [number, number] = mix2([0.42, 1.2], MAO10, sobe);
  const expr = mixExpr(OLHA, ALIVIO, sua(t, b.sopro + 0.1, b.sopro + 0.3));
  const pal: Pal = { cab: cab10(t), expr, pose: { ...POSE.emPe, cab: -3 }, molhado: 0.5 * (1 - 0.5 * evap), gotas: 1 - 0.6 * evap, punho: "D", alvoD: mao, cotD: -1 };
  const ore = (h: Cabeca) => orelhaDe(h, 1, 0.47, 0.04, 0.46);
  return (<AbsoluteFill>
    <CenaPalito cam={cam} t={t} fase={f} pal={pal} fundo={<Fundo f={f} />} alvo={CAB}
      frente={(h) => { const o = ore(h), s = secadorDe(h, o, mao), dir = sub(o.ent, s.noz);
        return <>
          <OrelhaPal o={o} k="s10o" />
          {GOT_OR.map((g, i) => <Gota key={i} p={orelhaPonto(g, o.p, o.q, o.s, 1)} r={0.012 * (1 - evap)} k={`s10g${i}`} brilho={0.5} q={quatCam(h.cam)} />)}
          <Secador p={s.c} q={s.q} s={S_SEC * mola(t, TS(10) - 0.2, 0.4)} frio={frio} k="s10" />
          <Sopro p={s.noz} dir={dir} L={Math.hypot(...dir) * 0.92} k={so} t={t} ch="s10" />
          <AnelImpacto p={add(s.c, mundoDir(h, 0, 0, 1), 0.1)} n={mundoDir(h, 0, 0, 1)} k={c01((t - b.frio) / 0.6)} R={0.4 * DW} kk="s10f" cor={CO.claro} />
          <AnelImpacto p={add(o.ent, mundoDir(h, 0, 0, 1), 0.05)} n={mundoDir(h, 0, 0, 1)} k={c01((t - b.sopro - 0.2) / 0.6)} R={0.32 * DW} kk="s10e" cor={CBo.menta} />
        </>; }}
      topo={(h) => { const o = ore(h), s = secadorDe(h, o, mao), [ax, ay] = s.nozTela, [bx, by] = o.entTela, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, a0 = 0.12, a1 = 0.88, k = lin;
        const x0 = ax + ux * L * a0, y0 = ay + uy * L * a0, x1 = ax + ux * L * mix(a0, a1, k), y1 = ay + uy * L * mix(a0, a1, k), tk = 18;
        return <>
          <Punho x={h.x + mao[0] * h.D} y={h.y + mao[1] * h.D} D={h.D} ang={0.6} />
          {k > 0.01 ? <g stroke={CBo.menta} strokeWidth={6} strokeLinecap="round" fill="none" opacity={c01(k * 3)}>
            <line x1={x0} y1={y0} x2={x1} y2={y1} strokeDasharray="14 14" />
            <line x1={x0 - uy * tk} y1={y0 + ux * tk} x2={x0 + uy * tk} y2={y0 - ux * tk} />
            {k > 0.98 ? <line x1={x1 - uy * tk} y1={y1 + ux * tk} x2={x1 + uy * tk} y2={y1 - ux * tk} /> : null}
          </g> : null}
          {BRILHOS.map(([u, v], i) => { const g = golpe(t, b.sopro + 0.15 + 0.06 * i, 0.08, 0.4); if (g < 0.01) return null; const cx = h.x + u * h.D, cy = h.y + v * h.D - 0.08 * h.D * g, r = 0.05 * h.D * g;
            return <path key={i} d={`M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`} fill={CBo.menta} opacity={g} />; })}
        </>; }} />
    <Vinheta />
    <Rotulo t={t} em={b.linha} texto="SECADOR FRIO, DE LONGE" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S11 — lembre: o Palito sai da piscina pela escada e desliza até o lugar; a mão leva o cotonete até a orelha, chega,
// hesita, careta. T10 = push-in até o close do quadro 0. Da "chegada" em diante tudo converge para
// estadoGancho(f − 1679): o quadro 1679 É o quadro 0.
// =====================================================================================================================
export const CAM_LARGA = camPal(CAB, D_L, -6, 10, 24, X_L, Y_L);
export const cam11 = (f: number): Cam => {
  const t = f / FPS, b = B.s11, en = entra(f, 11, b.entra), k = kTrans("T10", f);
  if (k >= 1) return CAM_CLOSE;
  const a = camPal(CAB, D_L * (1 - 0.07 * en) * (1 + passos(t, [b.mao], 0.015)), -6, 10, 24, X_L, Y_L), c = CAM_CLOSE;
  return { pos: lerp3(a.pos, c.pos, k), alvo: lerp3(a.alvo, c.alvo, k), fov: mix(a.fov ?? 40, c.fov ?? 40, k), rolagem: 0 };
};
export const ESCADA_CAB: Vec3 = [0.55, 0.96, -0.95];
export const cab11 = (t: number): Vec3 => { const k = mola(t, B.s11.entra - 0.08, 0.7); return lerp3(ESCADA_CAB, CAB, k); };
const COT_BAIXO: Cot = { ponta: [0.6, 0.56], ang: 90, L: 0.62, contorno: 0 };
export const S11: React.FC<{ txt?: boolean }> = ({ txt = true }) => {
  const { f, t } = useP(11), b = B.s11, cam = cam11(f), t01 = (f - (DURACAO - 1)) / FPS, g = estadoGancho(t01);
  const sobe = sua(t, b.mao, b.mao + 0.45), chega = sua(t, b.chega - 0.32, b.chega), car = sua(t, b.careta - 0.05, b.careta + 0.1);
  let expr = mixExpr(ALIVIO, OLHA, sua(t, b.mao - 0.05, b.mao + 0.15)); expr = mixExpr(expr, HESITA, sua(t, b.chega - 0.1, b.chega + 0.08)); expr = mixExpr(expr, g.expr, car);
  const pal: Pal = { ...palGancho(g, cab11(t)), expr, pose: { ...POSE.emPe, cab: g.cab * sua(t, b.chega - 0.2, b.careta) } };
  const cot = (h: Cabeca, o: Orelha): Cot => {
    const e = entRel(h, o), perto: Cot = { ponta: [e[0] + 0.16, e[1] - 0.02], ang: 102, L: 0.62, contorno: 0 }, fim: Cot = { ponta: [e[0] + g.pontaEnt[0], e[1] + g.pontaEnt[1]], ang: g.ang, L: 0.62, contorno: g.contorno * sua(t, b.chega - 0.05, b.careta) };
    const a: Cot = { ponta: mix2(COT_BAIXO.ponta, perto.ponta, sobe), ang: mix(COT_BAIXO.ang, perto.ang, sobe), L: 0.62, contorno: 0 };
    return { ponta: mix2(a.ponta, fim.ponta, chega), ang: mix(a.ang, fim.ang, chega), L: 0.62, contorno: fim.contorno };
  };
  const gota = { brilho: mix(0.3, g.gota.brilho, chega), treme: g.gota.treme * chega };
  return (<AbsoluteFill style={{ transform: `scale(${zoomGancho(t01)})`, transformOrigin: `540px ${Y_CLOSE}px` }}>
    <CenaCot cam={cam} t={t01} fase={g.fase} f={f} pal={pal} cot={cot} gota={gota} k="s11" />
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="LEMBRE:" tom="menta" ate={B.s11.gancho - 12 / FPS} mostra={txt} />
  </AbsoluteFill>);
};
