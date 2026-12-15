// Cenas 3D sem o Palito do Short "bolha": S02 (o corte da pele: o atrito solta a camada de cima e o líquido levanta o
// domo, T1), S03 (o teto barra as bactérias, anéis menta, T2), S04 (a pele nova se refaz por baixo do líquido, T3),
// S05 (a agulha fura o teto e abre uma porta para as bactérias, T4, zoom-punch único), S06 (a bolha infectada: pus e o
// anel coral, T5), S07 (dois pés: a bolha pequena e a enorme, T6) e S08 (agulha limpa no álcool fura só a borda, T7).
// Câmeras = funções fechadas do quadro (camNN), conferidas em scripts/bolha_checa.mts (≤ 90 °/s e ≤ 3 m/s).
// Escala: o corte da pele é maquete de macro (1 unidade = 1 cm de pele de verdade); os pés de vidro, 1 unidade = 25 cm.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { Bacteria, RelogioFantasma } from "../../kit/banheiro/cenarios";
import { OndasCalor, Seta3D } from "../../kit/pele/base";
import { Agulha, AnelImpacto, BlocoSapato, CBo, CORTE, CopoAlcool, CortePele, Filete, Ladrilho, PeVidro, PisoNoite, Porta, add, c01, dirMundo, hash, mix, norm, ondeBolha, peMundo, yTeto, type CorteEstado } from "../../kit/pele/bolha";
import { Halo3D } from "../../kit/sono/base";
import { Bokeh, CenaBo, Vinheta } from "./cena";
import { Rotulo, Rotulo2, bat, camMM, camOrb, golpe, graus, mola, mixO, pulso, sst, sua, useP, type Orb } from "./comum";
import { B, FPS, QI, TS, kTrans } from "./tempo";

const PI = Math.PI;
export type PropsCena = { txt?: boolean };
/** metros reais por unidade do mundo de cada plano (para a checagem de velocidade da câmera) */
export const ESCALA: Record<number, number> = { 2: 0.01, 3: 0.01, 4: 0.01, 5: 0.01, 6: 0.25, 7: 0.25, 8: 0.01 };
/** entrada de plano: a câmera chega 6–8% mais perto com mola (0,8 de amortecimento) — nada parado no corte */
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
/** ponto no topo do teto (x, z) e a normal aproximada ali */
const noTeto = (x: number, z: number, e: CorteEstado) => { const y = yTeto(x, z, e) + CORTE.ep, h = 0.01, nx = -(yTeto(x + h, z, e) - yTeto(x - h, z, e)) / (2 * h), nz = -(yTeto(x, z + h, e) - yTeto(x, z - h, e)) / (2 * h); return { p: [x, y, z] as Vec3, n: norm([nx, 1, nz]) }; };
const DOMO: CorteEstado = { vao: 0.05, H: CORTE.Hmax, liq: 1 };

// =====================================================================================================================
// S02 — corte transversal: o bloco de sapato esfrega, as setas coral acendem, a camada de cima se solta, o líquido entra
// e levanta o domo (T1 = órbita de 35° descendo até a altura do vão)
// =====================================================================================================================
const O2a: Orb = { c: [0, 0.3, -0.35], r: 4.6, yaw: graus(32), el: graus(22), mm: 35 }, O2b: Orb = { c: [0, 0.04, -0.15], r: 2.7, yaw: graus(-3), el: graus(13), mm: 35 };
export const cam02 = (f: number): Cam => { const k = kTrans("T1", f), en = entra(f, 2, B.s02.entra), o = mixO(O2a, O2b, k); return camOrb({ ...o, r: o.r * (1 + 0.08 * en) }); };
export const estado02 = (t: number): CorteEstado => {
  const b = B.s02, esfrega = sst(t, b.setas - 0.1, b.setas + 0.2) * (1 - sst(t, b.t1 + 0.2, b.solta + 0.2));
  return { vao: 0.05 * sua(t, b.solta, b.solta + 0.35), H: CORTE.Hmax * mola(t, b.texto2 - 0.08, 0.75), liq: sua(t, b.liquido, b.liquido + 0.4), coral: 0.8 * esfrega, t };
};
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f), e = estado02(t);
  // o bloco: entra deslizando para frente (2,68), volta (3,50), esfrega devagar e sai pela esquerda quando a pele se solta
  const vai = sua(t, b.sapato, b.sapato + 0.42), volta = sua(t, b.texto, b.texto + 0.42), esf = 0.12 * Math.sin((2 * PI * (t - b.texto)) / 0.5) * sst(t, b.texto + 0.3, b.texto + 0.5);
  const sai = sua(t, b.solta - 0.15, b.liquido + 0.35), xB = -0.85 + 0.95 * vai - 0.7 * volta + esf - 2.4 * sai, yB = CORTE.ep + 0.003 + 0.6 * sai * sai;
  const setas = bat(t, b.setas, 8) * (1 - sua(t, b.solta - 0.1, b.solta + 0.25));
  // gotinhas de líquido subindo da camada de baixo para o vão (entram crescendo, somem encolhendo)
  const sobe = c01((t - b.liquido + 0.05) / 0.7);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0, -0.4]} area={2.4}>
      <Bokeh c={[0, 0, -0.5]} fase={f} />
      <CortePele e={e} k="s02" />
      <BlocoSapato p={[xB, yB, -0.55]} s={0.9} />
      <Seta3D de={[-0.1, CORTE.ep + 0.36, 0.06]} dir={[1, 0, 0]} L={0.7} cor={CBo.coral} k={setas} r={0.03} chave="s02a" luz={1.1} />
      <Seta3D de={[0.1, CORTE.ep + 0.22, 0.06]} dir={[-1, 0, 0]} L={0.7} cor={CBo.coral} k={setas * bat(t, b.setas + 0.12, 8)} r={0.03} chave="s02b" luz={1.1} />
      {sobe > 0 && sobe < 1 ? Array.from({ length: 14 }, (_, i) => { const u = c01(sobe * 1.6 - 0.6 * hash(i, 3)), x = (hash(i, 1) - 0.5) * 1.0, z = -0.05 - 0.5 * hash(i, 2), s = Math.sin(PI * u) * 0.035; return s > 0.001 ? <mesh key={i} position={[x, -0.25 + 0.27 * u, z]} scale={s}><sphereGeometry args={[1, 16, 12]} /><meshPhysicalMaterial color={CBo.ambar} emissive={CBo.ambar} emissiveIntensity={0.6} roughness={0.1} clearcoat={1} /></mesh> : null; }) : null}
    </CenaBo>
    <Vinheta quente={0.6} />
    <Rotulo2 t={t} a={[b.texto, "ATRITO", "coral"]} b={[b.texto2, "LÍQUIDO", "mant"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S03 — plano aberto: o domo cheio; as bactérias chegam, batem no teto (anel menta) e quicam (T2 = dolly lateral)
// =====================================================================================================================
export const cam03 = (f: number): Cam => {
  const k = kTrans("T2", f), en = entra(f, 3, B.s03.entra), x = mix(-0.55, 0.55, k), d: Vec3 = [Math.sin(graus(-12)) * Math.cos(graus(20)), Math.sin(graus(20)), Math.cos(graus(-12)) * Math.cos(graus(20))], r = 4.4 * (1 + 0.07 * en);
  const c: Vec3 = [x, 0.28, -0.3];
  return camMM(add(c, d, r), c, 35);
};
/** as bactérias da S03: de fora → até o ponto de batida (em `th`) → quicam para longe; as sem batida boiam e se afastam */
const BAT03 = [
  { x0: [-2.6, 1.9, 0.4], hit: [-0.18, -0.22], th: B.s03.bate1 }, { x0: [2.7, 1.6, 0.6], hit: [0.28, -0.12], th: B.s03.bate2 }, { x0: [-2.4, 0.9, 1.1], hit: [-0.36, 0.0 - 0.05], th: B.s03.bate2 + 0.05 },
  { x0: [2.5, 2.3, -0.4], hit: null, th: 0 }, { x0: [-2.8, 2.6, -0.8], hit: null, th: 0 }, { x0: [2.9, 0.8, 0.3], hit: null, th: 0 }, { x0: [0.4, 2.9, 0.2], hit: null, th: 0 }, { x0: [-1.2, 2.8, 0.5], hit: null, th: 0 },
] as { x0: Vec3; hit: [number, number] | null; th: number }[];
export const bacteria03 = (i: number, t: number) => {
  const b = B.s03, q = BAT03[i], chega = sua(t, b.chegam + 0.06 * i, b.chegam + 0.06 * i + 0.55), wig = 0.04 * Math.sin(t * 7 + i), afasta = sua(t, b.afastam, b.afastam + 0.6);
  const espera: Vec3 = q.hit ? [q.hit[0] * 2.2, 0.95 + 0.2 * hash(i, 4), q.hit[1] + 0.35] : [mix(q.x0[0], 0, 0.62), mix(q.x0[1], 0.8, 0.5), mix(q.x0[2], -0.2, 0.5)];
  let p: Vec3 = lerp3(q.x0, espera, chega);
  let anel = 0;
  if (q.hit) {
    const h = noTeto(q.hit[0], q.hit[1], DOMO), ida = sua(t, q.th - 0.3, q.th), fora: Vec3 = add(h.p, h.n, 0.9);
    p = lerp3(p, add(h.p, h.n, 0.08), ida);
    const quica = c01((t - q.th) / 0.5), qk = 1 - (1 - quica) ** 3;
    if (t > q.th) p = lerp3(add(h.p, h.n, 0.08), fora, qk);
    anel = c01((t - q.th) / 0.6);
  }
  p = lerp3(p, add(p, norm([p[0], 0.8, p[2] + 0.3]), 1.6), afasta);
  return { p: [p[0] + wig, p[1] + wig * 0.6, p[2]] as Vec3, rot: [0.4 * Math.sin(t * 3 + i), 1.3 * i, PI / 2 + 0.5 * Math.sin(t * 2.2 + i)] as Vec3, anel, hit: q.hit ? noTeto(q.hit[0], q.hit[1], DOMO) : null };
};
export const S03: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(3), b = B.s03, cam = cam03(f);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0.2, -0.4]} area={2.6}>
      <Bokeh c={[0, 0, -0.5]} fase={f} />
      <CortePele e={{ ...DOMO, t, menta: 0.25 + 0.25 * golpe(t, b.bate1, 0.15, 0.4) + 0.25 * golpe(t, b.bate2, 0.15, 0.4) + 0.5 * bat(t, b.texto, 12), brilho: 1 + 0.15 * Math.sin((2 * PI * f) / 30) }} k="s03" />
      {BAT03.map((_, i) => { const q = bacteria03(i, t); return <React.Fragment key={i}>
        <Bacteria p={q.p} rot={q.rot} s={0.34} mexe={Math.sin(t * 9 + i)} k={`b3${i}`} />
        {q.hit ? <AnelImpacto p={add(q.hit.p, q.hit.n, 0.015)} n={q.hit.n} k={q.anel} R={0.2} kk={`s03${i}`} /> : null}
      </React.Fragment>; })}
    </CenaBo>
    <Vinheta quente={0.6} />
    <Rotulo2 t={t} a={[b.texto, "TETO", "menta"]} b={[b.afastam, "BARREIRA", "menta"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — por baixo do domo: os ladrilhos de pele nova se encaixam (de baixo para cima, como um quebra-cabeça se fechando)
// e o relógio fantasma gira ao fundo (T3 = guindaste descendo do teto até o chão de pele nova)
// =====================================================================================================================
export const cam04 = (f: number): Cam => {
  const k = kTrans("T3", f), en = entra(f, 4, B.s04.entra);
  const pos: Vec3 = [0.06, mix(0.62, 0.17, k), mix(0.95, 0.72, k) + 0.08 * en], alvo: Vec3 = [0, mix(0.02, 0.07, k), mix(-0.28, -0.45, k)];
  return camMM(pos, alvo, 30);
};
const LAD = 0.13;
/** ladrilhos dentro do círculo da bolha; ordem: de baixo (frente, z perto de 0) para cima (fundo) */
export const LADRILHOS = (() => {
  const L: { x: number; z: number; ord: number; enc: [number, number, number, number] }[] = [];
  for (let j = 0; j < 10; j++) for (let i = -5; i <= 5; i++) { const x = i * LAD, z = -0.04 - j * LAD; if (Math.hypot(x, z + 0.0) < CORTE.R * 0.96) L.push({ x, z, ord: j + 0.35 * Math.abs(i) / 5 + 0.15 * hash(i * 17 + j, 5), enc: [(i + j) % 2 ? 1 : -1, (i + j) % 2 ? -1 : 1, (i + j) % 2 ? 1 : -1, (i + j) % 2 ? -1 : 1] }); }
  const mx = Math.max(...L.map((q) => q.ord)); return L.map((q) => ({ ...q, u: q.ord / mx }));
})();
/** quando cada ladrilho encaixa (s): os primeiros em 9,00, mais em 9,82, o último fecha em 10,27 */
export const tLadrilho = (u: number) => (u < 0.5 ? mix(B.s04.ladrilhos, B.s04.texto, u / 0.5) : mix(B.s04.texto, B.s04.ultimo, (u - 0.5) / 0.5));
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f);
  const giro = sua(t, b.relogio, b.relogio + 0.2) * 0 + Math.max(0, t - b.relogio) * 1.4 * sst(t, b.relogio, b.relogio + 0.3);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0.1, -0.4]} area={1.4} quente={1.2}>
      <Bokeh c={[0, 0, -0.5]} fase={f} esc={0.5} />
      <CortePele e={{ ...DOMO, t, brilho: 1.2 + 0.15 * Math.sin((2 * PI * f) / 30) }} k="s04" />
      <pointLight position={[0, 0.3, -0.3]} intensity={0.9} distance={2} decay={1.4} color={CBo.ambar} />
      {LADRILHOS.map((q, i) => { const te = tLadrilho(q.u), k = bat(t, te - 0.12, 18), sobe = 1 - sua(t, te - 0.12, te + 0.05), brilho = golpe(t, te, 0.1, 0.4); return <Ladrilho key={i} p={[q.x, 0.004 - 0.05 * sobe, q.z]} L={LAD} k={k} rot={0.5 * sobe * (hash(i, 9) - 0.5)} brilho={brilho} kk={`${i % 6}`} enc={q.enc} />; })}
      <RelogioFantasma p={[0.3, 0.24, -0.62]} r={0.13} min={giro * 0.9} hora={0.2 + giro * 0.075} op={0.9} s={bat(t, b.entra, 16)} />
      {/* gotinhas âmbar boiando no líquido */}
      {Array.from({ length: 16 }, (_, i) => { const P = [90, 102, 153][i % 3], ph = (2 * PI * f) / P + 6.28 * hash(i, 1); return <Halo3D key={i} p={[-0.5 + hash(i, 2), 0.08 + 0.25 * hash(i, 3) + 0.02 * Math.sin(ph), -0.05 - 0.55 * hash(i, 4)]} r={0.025 + 0.02 * hash(i, 5)} cor={CBo.ambar} a={0.35 + 0.15 * Math.sin(ph)} k={`g4${i}`} />; })}
    </CenaBo>
    <Vinheta quente={1} />
    <Rotulo t={t} em={b.texto} texto="PELE NOVA" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S05 — a agulha desce, fura o teto, o líquido espirra um fio, o domo murcha e o rasgo vira uma PORTA que abre; as
// bactérias entram em fila (T4 = push-in atravessando a porta)
// =====================================================================================================================
const FURO: [number, number] = [0.06, -0.2];
export const estado05 = (t: number): CorteEstado => { const b = B.s05; return { vao: 0.05, H: CORTE.Hmax, liq: 1 - 0.55 * sua(t, b.fura, b.porta + 0.3), murcha: sua(t, b.fura + 0.05, b.porta + 0.25), t, brilho: 1 }; };
const portaEm = (t: number) => noTeto(FURO[0], FURO[1], estado05(t));
const O5a: Orb = { c: [0.05, 0.18, -0.25], r: 3.3, yaw: graus(-12), el: graus(30), mm: 32 };
export const cam05 = (f: number): Cam => {
  const k = kTrans("T4", f), en = entra(f, 5, B.s05.entra), t = f / FPS, pt = portaEm(Math.max(t, B.s05.porta + 0.4)).p;
  const O5b: Orb = { c: pt, r: 0.62, yaw: graus(-6), el: graus(50), mm: 32 };
  const o = mixO(O5a, O5b, k); return camOrb({ ...o, r: o.r * (1 + 0.06 * en) });
};
export const bacteria05 = (i: number, t: number) => {
  const b = B.s05, pd = portaEm(Math.max(t, b.porta + 0.4)).p, ent = b.entram + 0.17 * i;
  const boia: Vec3 = [1.0 + 0.5 * hash(i, 1) - 0.25 * (i % 3), 0.75 + 0.3 * hash(i, 2), -0.1 - 0.4 * hash(i, 3)];
  const fila: Vec3 = [pd[0] + 0.35 + 0.22 * i, pd[1] + 0.12, pd[2] + 0.04 * Math.sin(i)];
  const vai = sua(t, b.t4 - 0.2 + 0.05 * i, b.entram - 0.1 + 0.05 * i), entra2 = sua(t, ent, ent + 0.4);
  let p = lerp3(boia, fila, vai); p = lerp3(p, [pd[0], pd[1] + 0.02, pd[2]], entra2); p = lerp3(p, [pd[0], pd[1] - 0.25, pd[2]], sua(t, ent + 0.3, ent + 0.6));
  const s = 0.3 * (1 - sua(t, ent + 0.3, ent + 0.6)) * mola(t, b.entra + 0.05 * i, 0.5);
  return { p: [p[0] + 0.03 * Math.sin(t * 6 + i), p[1], p[2]] as Vec3, rot: [0, 0.4 * Math.sin(t + i), PI / 2 - 0.9 * entra2] as Vec3, s };
};
export const S05: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(5), b = B.s05, cam = cam05(f), e = estado05(t);
  const pt = portaEm(t), pD = portaEm(Math.max(t, b.porta + 0.4));
  // a agulha: desce do alto (10,81 → fura em 11,16), entra um pouco, volta e sai por cima
  const desce = sua(t, b.entra, b.fura), sobe = sua(t, b.fura + 0.12, b.porta + 0.2);
  const pontaY = mix(2.4, pt.p[1] - 0.05, desce) + 2.6 * sobe * sobe;
  const ag: Vec3 = [FURO[0] + 0.15 * (1 - desce), pontaY, FURO[1]];
  // o fio de líquido que espirra do furo (sobe em arco e cai)
  const fio = c01((t - b.fura) / 0.55);
  const arco: Vec3[] = Array.from({ length: 8 }, (_, i) => { const u = i / 7; return [pt.p[0] + 0.5 * u, pt.p[1] + 0.02 + 0.45 * Math.sin(PI * u * 0.9), pt.p[2] + 0.15 * u]; });
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0.1, -0.3]} area={2.2}>
      <Bokeh c={[0, 0, -0.5]} fase={f} />
      <CortePele e={e} k="s05" />
      <Agulha p={ag} dir={[-0.15, 1, 0]} L={1.9} r={0.022} k="s05" />
      {fio > 0 && fio < 1 ? <Filete pts={arco} k={sua(t, b.fura, b.fura + 0.25) * (1 - 0)} r={0.016 * (1 - fio * 0.8)} kk="s05" t={t} /> : null}
      <Porta p={add(pD.p, pD.n, 0.006)} n={pD.n} w={0.32} h={0.25} abre={sua(t, b.porta + 0.08, b.porta + 0.6)} s={mola(t, b.porta - 0.06, 0.5)} />
      {Array.from({ length: 6 }, (_, i) => { const q = bacteria05(i, t); return <Bacteria key={i} p={q.p} rot={q.rot} s={q.s} mexe={Math.sin(t * 9 + i)} k={`b5${i}`} />; })}
    </CenaBo>
    <Vinheta quente={0.6} />
    <Rotulo t={t} em={b.texto} texto="ABRE UMA PORTA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// Os PÉS DE VIDRO no piso azul-noite (S06, S07): escala 4 (o pé tem ~1 unidade), calcanhar virado para a câmera
// =====================================================================================================================
export const PE4 = 4;
const ROT_PE: Vec3 = [0, -(PI - 0.6), 0];
/** a bolha do pé em p (mundo) */
const bolhaDe = (p: Vec3, rot: Vec3 = ROT_PE) => { const ob = ondeBolha(); return { p: peMundo(ob.p, p, rot, PE4), n: dirMundo(ob.n, rot) }; };
// ---------- S06 — a bolha infectada: o líquido fica turvo, o anel coral nasce e cresce, ondas de calor (T5) ----------
const P6: Vec3 = [0, 0, 0];
export const cam06 = (f: number): Cam => {
  const k = kTrans("T5", f), en = entra(f, 6, B.s06.entra), bp = bolhaDe(P6).p;
  return camOrb({ c: [bp[0], bp[1] - 0.02, bp[2] - 0.05], r: mix(1.45, 2.0, k) * (1 + 0.07 * en), yaw: graus(mix(-22, 23, k)), el: graus(mix(52, 47, k)), mm: 35 });
};
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f), bp = bolhaDe(P6);
  const turva = sua(t, b.turva, b.turva + 0.6), anel = bat(t, b.anel, 24), cresce = 0.32 + 0.28 * sua(t, b.anel, b.anel + 0.5) + 0.32 * sua(t, b.cresce, b.cresce + 0.6);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={bp.p} area={1.2}>
      <Bokeh c={[0, 0, 0]} fase={f} />
      <PisoNoite y={0} r={5} />
      <PeVidro p={P6} rot={ROT_PE} s={PE4} k="s06" barato e={{ t, bolha: { R: 0.021, H: 0.02, pus: turva, brilho: 1 - 0.6 * turva + 0.1 * Math.sin((2 * PI * f) / 30), dor: 0.35 * anel }, anel: { a: cresce, k: anel * (0.9 + 0.1 * Math.sin((2 * PI * f) / 45)) } }} />
      <OndasCalor p={add(bp.p, [0, 0.03, 0])} t={t} t0={b.texto} n={4} stagger={0.14} vida={1.0} r0={0.06} r1={0.2} sobe={0.34} />
      <OndasCalor p={add(bp.p, [0, 0.03, 0])} t={t} t0={b.texto2} n={4} stagger={0.12} vida={0.9} r0={0.06} r1={0.22} sobe={0.34} />
    </CenaBo>
    <Vinheta quente={0.5} />
    <Rotulo2 t={t} a={[b.texto, "INFECTOU", "coral"]} b={[b.texto2, "PUS", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};
// ---------- S07 — dois pés: a bolha pequena com o selo menta e a enorme com pulsos coral de dor (T6 = dolly lateral) ----------
const P7E: Vec3 = [-0.62, 0, 0], P7D: Vec3 = [0.62, 0, 0];
export const cam07 = (f: number): Cam => {
  const k = kTrans("T6", f), en = entra(f, 7, B.s07.entra), x = mix(-0.6, 0.6, k), d: Vec3 = [0.12, 0.62, 1];
  const c: Vec3 = [x, 0.2, 0.05], r = 2.05 * (1 + 0.07 * en);
  return camMM(add(c, norm(d), r), c, 35);
};
/** pulsos coral de dor em ritmo irregular (s) */
export const PULSOS = [B.s07.pulso, B.s07.pulso + 0.27, B.s07.pulso + 0.71, B.s07.pulso + 0.9];
export const S07: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(7), b = B.s07, cam = cam07(f), bD = bolhaDe(P7D);
  const incha = mola(t, b.enorme, 0.6), dor = PULSOS.reduce((s, p) => Math.max(s, golpe(t, p, 0.1, 0.35)), 0);
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[0, 0.2, 0]} area={1.6}>
      <Bokeh c={[0, 0, 0]} fase={f} />
      <PisoNoite y={0} r={5} />
      <PeVidro p={P7E} rot={ROT_PE} s={PE4} k="s07e" barato e={{ t, bolha: { R: 0.012, H: 0.006, murcha: 0.45, brilho: 0.6 }, selo: bat(t, b.selo, 14) }} />
      <PeVidro p={P7D} rot={ROT_PE} s={PE4} k="s07d" barato e={{ t, bolha: { R: mix(0.016, 0.026, incha), H: mix(0.012, 0.026, incha) * (1 + 0.04 * dor), brilho: 1.1 + 0.4 * dor, dor } }} />
      {PULSOS.map((p, i) => <AnelImpacto key={i} p={add(bD.p, bD.n, 0.11)} n={bD.n} k={c01((t - p) / 0.7)} R={0.2 + 0.04 * i} kk={`p7${i}`} cor={CBo.coral} />)}
    </CenaBo>
    <Vinheta quente={0.6} />
    <Rotulo t={t} em={b.texto} texto="ENORME E DOLOROSA" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — o copo de álcool ao lado do corte: a agulha mergulha e sai brilhando em menta, toca SÓ A BORDA do domo, o filete
// âmbar escorre pelo furo e o teto continua no lugar com contorno menta (T7 = órbita de 50° da agulha até o corte)
// =====================================================================================================================
const COPO: Vec3 = [1.45, -0.0, 1.2];
const BORDA = (() => { const x = CORTE.R * 0.86, y = yTeto(x, 0.0, DOMO) + CORTE.ep * 0.5; return [x, y, -0.02] as Vec3; })();
export const cam08 = (f: number): Cam => {
  const k = kTrans("T7", f), en = entra(f, 8, B.s08.entra);
  const o = mixO({ c: [COPO[0] - 0.45, 0.6, COPO[2] - 0.35], r: 2.9, yaw: graus(-28), el: graus(20), mm: 35 }, { c: [BORDA[0] + 0.15, BORDA[1] + 0.02, BORDA[2]], r: 2.3, yaw: graus(22), el: graus(16), mm: 35 }, k);
  return camOrb({ ...o, r: o.r * (1 + 0.07 * en) });
};
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f);
  const e: CorteEstado = { ...DOMO, t, H: CORTE.Hmax * (1 - 0.14 * sua(t, b.toca + 0.1, b.texto2)), menta: bat(t, b.texto2, 12), brilho: 1.1 + 0.1 * Math.sin((2 * PI * f) / 30) };
  // a agulha: acima do copo → mergulha → sai brilhando → vai até a borda (ponta encostando) → recua um pouco
  const acima: Vec3 = [COPO[0], 1.4, COPO[2]], dentro: Vec3 = [COPO[0], 0.35, COPO[2]];
  const mer = sua(t, b.mergulha - 0.12, b.mergulha + 0.2), sai = sua(t, b.sai - 0.1, b.sai + 0.25), vai = sua(t, b.t7 - 0.1, b.toca);
  const borda: Vec3 = add(BORDA, [0.04, 0.02, 0.05]);
  let ponta = lerp3(acima, dentro, mer); ponta = lerp3(ponta, acima, sai); ponta = lerp3(ponta, add(borda, [0.55, 0.45, 0.2]), sua(t, b.sai + 0.2, b.t7 + 0.6)); ponta = lerp3(ponta, borda, vai);
  ponta = lerp3(ponta, add(borda, [0.18, 0.2, 0.08]), sua(t, b.toca + 0.25, b.texto + 0.1));
  const dirAg = norm(lerp3([0, 1, 0], [0.75, 0.62, 0.22], sua(t, b.sai + 0.1, b.t7 + 0.5)));
  const menta = bat(t, b.sai, 12);
  const fil: Vec3[] = [add(BORDA, [0.02, 0, 0.03]), add(BORDA, [0.12, -0.03, 0.05]), [BORDA[0] + 0.24, CORTE.ep + 0.012, 0.06], [BORDA[0] + 0.48, CORTE.ep + 0.012, 0.08], [BORDA[0] + 0.7, CORTE.ep + 0.01, 0.1]];
  return (<AbsoluteFill>
    <CenaBo cam={cam} alvo={[-1, 0.3, 0]} area={3}>
      <Bokeh c={[-1, 0, 0]} fase={f} />
      <PisoNoite y={CORTE.y3 - 0.001} r={7} />
      <CortePele e={e} k="s08" />
      <CopoAlcool p={[COPO[0], CORTE.y3, COPO[2]]} r={0.38} h={1.7} s={mola(t, b.entra, 0.55)} onda={c01((t - b.mergulha) / 0.6)} nivel={0.6} />
      <Agulha p={ponta} dir={dirAg} L={1.7} r={0.02} menta={menta} k="s08" />
      <Filete pts={fil} k={sua(t, b.texto, b.texto + 0.5)} r={0.018} kk="s08" t={t} />
      {t > b.toca ? <Halo3D p={BORDA} r={0.09} cor={CBo.menta} a={0.6 * golpe(t, b.toca, 0.1, 0.5)} k="pic8" /> : null}
    </CenaBo>
    <Vinheta quente={0.6} />
    <Rotulo2 t={t} a={[b.texto, "SÓ A BORDA", "menta"]} b={[b.texto2, "O TETO FICA", "menta"]} mostra={txt} />
  </AbsoluteFill>);
};
export { pulso };
