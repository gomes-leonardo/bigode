// Cenas 3D sem o Palito do Short "paralisia do sono": S02 (o corpo de vidro em pé: cérebro aceso, linhas que morrem no
// caminho, a alavanca desliga o corpo; T1), S04 (as linhas menta chegam aos músculos e os cadeados coral fecham; T3),
// S06 (a linha do tempo: o olho abre e os cadeados seguem fechados, o vão coral; T5; o zoom-punch único é do Video),
// S08 (a grade de cem bonequinhos: oito acesos em manteiga, o escudo menta; T7) e S10 (a mesa do consultório:
// estetoscópio, prancheta com visto menta, abajur quente; T9).
// Câmeras = funções fechadas do quadro (camNN), conferidas em scripts/paralisia_checa.mts (≤ 90 °/s e ≤ 3 m/s reais).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { Cam } from "../../kit/nanquim3d";
import type { Vec3 } from "../../kit/Planeta3D";
import { quatCam } from "../../kit/banho/base";
import { CenaNoite, PalcoNoite, Abajur } from "../../kit/sono/base";
import { RelogioFantasma } from "../../kit/sono/espasmo";
import { ACESOS, CQ, CorpoPe, c01, Escudo, Estetoscopio, Grade, Halo3D, Mesa, Prancheta, TRILHAS, Trilhas, mix } from "../../kit/quarto/base";
import { Bokeh, Vinheta } from "./cena";
import { Rotulo, Rotulo2, bat, camMM, golpe, mola, sst, sua, useP } from "./comum";
import { B, FPS, QI, TS, kTrans } from "./tempo";

const PI = Math.PI;
export type PropsCena = { txt?: boolean };
/** metros reais por unidade do mundo de cada plano (para a checagem de velocidade da câmera) */
export const ESCALA: Record<number, number> = { 2: 1, 4: 1, 6: 0.3, 8: 0.3, 10: 0.5 };
/** entrada de plano: a câmera chega 7% mais perto com mola (0,8 de amortecimento) — nada parado no corte */
const entra = (f: number, n: number, em: number) => 1 - mola((f - QI(n)) / FPS, em - TS(n), 0.7);
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
type Vista = { c: Vec3; r: number; yaw: number; el: number; mm: number };
const g2r = (g: number) => (g * PI) / 180;
const mixV = (a: Vista, b: Vista, k: number): Vista => ({ c: lerp3(a.c, b.c, k), r: mix(a.r, b.r, k), yaw: mix(a.yaw, b.yaw, k), el: mix(a.el, b.el, k), mm: mix(a.mm, b.mm, k) });
const camV = (v: Vista, en = 0): Cam => { const r = v.r * (1 + 0.07 * en), y = g2r(v.yaw), e = g2r(v.el); return camMM([v.c[0] + r * Math.sin(y) * Math.cos(e), v.c[1] + r * Math.sin(e), v.c[2] + r * Math.cos(y) * Math.cos(e)], v.c, v.mm); };
/** o palco azul-noite dos planos internos: piso, ciclorama, luzinhas frias */
const Palco: React.FC<{ cam: Cam; f: number; alvo: Vec3; area?: number; quente?: number; raio?: number; children: React.ReactNode }> = ({ cam, f, alvo, area = 2.6, quente = 0, raio = 3.2, children }) => (
  <CenaNoite cam={cam} alvo={alvo} area={area} quente={quente} chave={0.75} amb={0.8} rim={1} near={0.02} far={60}>
    <PalcoNoite raio={raio} alvo={[alvo[0], 0, alvo[2]]} luz={0.8} />
    <Bokeh c={[alvo[0], 1, alvo[2] - 2]} fase={f} />
    {children}
  </CenaNoite>
);

// =====================================================================================================================
// S02 — o corpo de vidro em pé: o cérebro acende em menta e dispara linhas que morrem no caminho; a alavanca do peito
// vira para baixo (luzinha coral) e o corpo apagado respira. T1 = guindaste descendo do cérebro até a alavanca.
// =====================================================================================================================
const V2a: Vista = { c: [0, 1.5, 0], r: 1.45, yaw: 18, el: 5, mm: 35 }, V2b: Vista = { c: [0, 1.0, 0], r: 2.6, yaw: -10, el: 9, mm: 35 };
export const cam02 = (f: number): Cam => camV(mixV(V2a, V2b, kTrans("T1", f)), entra(f, 2, B.s02.entra));
export const S02: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(2), b = B.s02, cam = cam02(f);
  const cer = 0.25 + 0.75 * bat(t, b.acende, 14), pul = golpe(t, b.acende, 9 / 60, 0.4) + golpe(t, b.linhas, 9 / 60, 0.4) + 0.6 * golpe(t, b.texto, 9 / 60, 0.4) + 0.25 * (0.5 + 0.5 * Math.sin((2 * PI * f) / 60));
  // duas levas de linhas: descem pela coluna e apagam na metade (o corpo não recebe)
  const leva = (em: number) => ({ ate: 0.55 * sua(t, em, em + 0.45), op: 1 - sst(t, em + 0.4, em + 0.62) });
  const l1 = leva(b.linhas), l2 = leva(b.texto + 0.1), L = t < b.texto + 0.1 ? l1 : l2;
  const alS = bat(t, b.alavanca - 0.28, 14), al = sua(t, b.alavanca, b.alavanca + 0.22), led = al * (0.55 + 0.45 * Math.cos((2 * PI * (f - QI(2))) / 30));
  const resp = sst(t, b.respira - 0.05, b.respira + 0.2) * (0.5 + 0.5 * Math.sin((2 * PI * f) / 78));
  return (<AbsoluteFill>
    <Palco cam={cam} f={f} alvo={[0, 1, 0]}>
      <CorpoPe t={t} k="s02" cerebro={cer} pulso={Math.min(1, pul)} coluna={L.ate} linhasOp={L.op} somem={sua(t, b.linhas, b.linhas + 0.6)} escurece={0.45 + 0.55 * sua(t, b.alavanca, b.alavanca + 0.4)} alavanca={al} led={led} alavancaS={0.85 * alS} respira={resp} />
      <pointLight position={[0.2, 1.9, 0.8]} intensity={0.6 * cer} distance={0} decay={0} color={CQ.menta} />
    </Palco>
    <Vinheta coral={0.35 * al} />
    <Rotulo2 t={t} a={[b.texto, "CÉREBRO LIGADO", "menta"]} b={[b.texto2, "CORPO DESLIGADO", "coral"]} mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S04 — as linhas menta saem do cérebro, descem a coluna e entram nos braços e pernas; os cadeados coral fecham um a um
// e os músculos escurecem. T3 = guindaste descendo e girando, seguindo as linhas até as pernas.
// =====================================================================================================================
const V4a: Vista = { c: [0, 1.15, 0], r: 2.1, yaw: -10, el: 7, mm: 35 }, V4b: Vista = { c: [0, 1.0, 0], r: 2.3, yaw: 10, el: 4, mm: 35 };
export const cam04 = (f: number): Cam => camV(mixV(V4a, V4b, kTrans("T3", f)), entra(f, 4, B.s04.entra));
export const S04: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(4), b = B.s04, cam = cam04(f);
  const cad = [b.cad1, b.cads, b.cads + 0.1, b.cads + 0.2].map((em) => (t < em - 0.12 ? -1 : sua(t, em - 0.12, em + 0.12)));
  const cadLuz = [b.cad1, b.cads, b.cads + 0.1, b.cads + 0.2].map((em) => golpe(t, em + 0.1, 9 / 60, 0.35) + 0.35 * sst(t, em + 0.2, em + 0.5) * (0.5 + 0.5 * Math.cos((2 * PI * f) / 60)));
  return (<AbsoluteFill>
    <Palco cam={cam} f={f} alvo={[0, 1, 0]}>
      <CorpoPe t={t} k="s04" cerebro={1} pulso={golpe(t, b.linhas, 9 / 60, 0.4) + 0.3 * (0.5 + 0.5 * Math.sin((2 * PI * f) / 60))} coluna={0.15 + 0.85 * sua(t, b.linhas - 0.05, b.linhas + 0.25)} bracos={sua(t, b.linhas + 0.1, b.cad1 - 0.05)} pernas={sua(t, b.linhas + 0.25, b.cads - 0.05)} escurece={sua(t, b.cad1, b.texto)} cad={cad} cadLuz={cadLuz} />
      <pointLight position={[0.6, 1.0, 1.0]} intensity={0.8 * sst(t, b.cad1, b.cads + 0.3)} distance={0} decay={0} color={CQ.coral} />
    </Palco>
    <Vinheta coral={0.5 * sst(t, b.cad1, b.texto)} />
    <Rotulo t={t} em={b.texto} texto="O CÉREBRO TRAVA OS MÚSCULOS" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S06 — a linha do tempo: o relógio fantasma corre; o OLHO da trilha de cima acende em menta enquanto os cadeados da
// trilha de baixo seguem fechados; o VÃO coral acende entre os dois. T5 = travelling lateral ao longo das trilhas.
// =====================================================================================================================
const V6a: Vista = { c: [-0.95, 0.42, 0], r: 2.1, yaw: -18, el: 13, mm: 35 }, V6b: Vista = { c: [0.75, 0.36, 0], r: 2.4, yaw: 16, el: 11, mm: 35 };
export const cam06 = (f: number): Cam => camV(mixV(V6a, V6b, kTrans("T5", f)), entra(f, 6, B.s06.entra));
export const S06: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(6), b = B.s06, cam = cam06(f);
  const corre = Math.max(0, t - b.relogio), min = 0.05 + 0.55 * corre, hora = 0.12 + 0.05 * corre;
  const olho = bat(t, b.olho, 16), vao = sua(t, b.vao - 0.05, b.vao + 0.35);
  const cadLuz = 0.35 + 0.65 * (golpe(t, b.fechados, 9 / 60, 0.35) + 0.4 * sst(t, b.vao, b.vao + 0.3));
  return (<AbsoluteFill>
    <Palco cam={cam} f={f} alvo={[-0.2, 0.3, 0]} raio={4.2}>
      <Trilhas olho={olho} vao={vao} cadLuz={Math.min(1, cadLuz)} k="s06" t={t} />
      <RelogioFantasma p={[TRILHAS.xOlho - 0.35, 1.18, -0.3]} s={0.2 * (0.9 + 0.1 * bat(t, b.relogio - 0.1, 12))} min={min} hora={hora} op={1} />
      <pointLight position={[TRILHAS.xOlho, 1.1, 0.8]} intensity={0.9 * olho} distance={0} decay={0} color={CQ.menta} />
    </Palco>
    <Vinheta coral={0.45 * vao} />
    <Rotulo t={t} em={b.texto} texto="OLHOS ABREM, MÚSCULOS TRAVADOS" tom="coral" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S08 — a grade de cem bonequinhos de vidro: oito acendem em manteiga, em ondas; o escudo menta pulsa sobre a grade
// (assusta, mas é inofensiva). T7 = guindaste subindo até ver a grade inteira de cima.
// =====================================================================================================================
const V8a: Vista = { c: [0.25, 0.3, 0.35], r: 2.3, yaw: 24, el: 14, mm: 35 }, V8b: Vista = { c: [0, 0.05, 0.1], r: 5.4, yaw: -8, el: 58, mm: 35 };
export const cam08 = (f: number): Cam => camV(mixV(V8a, V8b, kTrans("T7", f)), entra(f, 8, B.s08.entra));
export const S08: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(8), b = B.s08, cam = cam08(f);
  const ent = 0.62 + 0.38 * sua(t, b.entra - 0.06, b.entra + 0.55);
  const luz = (i: number) => { const j = ACESOS.indexOf(i); return Math.min(1, bat(t, b.ondas + 0.07 * j, 12) * (0.8 + 0.2 * Math.cos((2 * PI * f) / 60 + j)) + 0.5 * golpe(t, b.pulsam, 9 / 60, 0.4)); };
  const e = new THREE.Euler().setFromQuaternion(quatCam(cam)), esc = mola(t, b.escudo - 0.1, 0.6);
  const pul = golpe(t, b.escudo, 9 / 60, 0.4) + 0.35 * sst(t, b.escudo, b.escudo + 0.3) * (0.5 + 0.5 * Math.sin((2 * PI * f) / 60));
  return (<AbsoluteFill>
    <Palco cam={cam} f={f} alvo={[0, 0.2, 0]} raio={4.4}>
      <Grade entra={ent} luz={luz} k="s08" t={t} />
      <Escudo p={[0, 1.05, -0.2]} s={0.95 * esc} pulso={Math.min(1, pul)} rot={[e.x, e.y, e.z]} k="s08" />
    </Palco>
    <Vinheta />
    <Rotulo t={t} em={b.texto} texto="CERCA DE 8 EM 100" tom="mant" mostra={txt} />
  </AbsoluteFill>);
};

// =====================================================================================================================
// S10 — a mesa do consultório: o estetoscópio de vidro pousa, a prancheta acende e o visto menta se desenha; o abajur
// quente na ponta da mesa. T9 = órbita de 40° em volta da mesa.
// =====================================================================================================================
const V10a: Vista = { c: [0, 0.84, 0], r: 1.95, yaw: -22, el: 30, mm: 35 }, V10b: Vista = { c: [0.08, 0.82, 0], r: 1.7, yaw: 14, el: 38, mm: 35 };
/** push-in da S10: a lente fecha de 35 para 40,25 mm em 10 quadros (a imagem cresce 15%) sem transladar a câmera (limite 3 m/s) */
const push10 = (f: number) => bat(f / FPS, B.s10.push, 10);
export const cam10 = (f: number): Cam => { const v = mixV(V10a, V10b, kTrans("T9", f)), k = push10(f); return camV({ ...v, mm: v.mm * (1 + 0.15 * k) }, entra(f, 10, B.s10.entra)); };
/** a folha de exame grande (2D, sem texto): entra rápido pela direita em 8 quadros, fica, e sai inteira pela esquerda em 22 quadros */
const FolhaExame: React.FC<{ t: number }> = ({ t }) => {
  const b = B.s10, en = bat(t, b.folha, 8), sai = sua(t, b.push - 0.2, b.push + 0.17);
  if (en <= 0.001 || sai >= 0.999) return null;
  const W = 540, H = 920, x = mix(1100, 470, en) - 1150 * sai, y = 300, rot = mix(14, -4, en) - 10 * sai;
  const onda = Array.from({ length: 41 }, (_, i) => { const u = i / 40, yy = 0.5 + 0.32 * Math.sin(u * 2 * PI * 3) * (u < 0.55 ? 0.35 : 1) * (0.6 + 0.4 * Math.cos(u * 9)); return `${i ? "L" : "M"} ${50 + u * (W - 100)} ${520 + yy * 150}`; }).join(" ");
  return (<AbsoluteFill><svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(${x} ${y}) rotate(${rot} ${W / 2} ${H / 2})`}>
      <rect x={10} y={16} width={W} height={H} rx={26} fill="#050814" opacity={0.35} />
      <rect width={W} height={H} rx={26} fill="#EEF3FB" stroke="#9AA8C4" strokeWidth={6} />
      <rect x={W / 2 - 90} y={-22} width={180} height={56} rx={14} fill="#DCE6F8" stroke="#7D8CA8" strokeWidth={5} />
      {[110, 170, 230, 290, 350].map((yy, i) => <rect key={i} x={50} y={yy} width={(W - 100) * [0.8, 0.62, 0.72, 0.5, 0.66][i]} height={22} rx={11} fill="#B9C7E6" />)}
      <rect x={40} y={480} width={W - 80} height={230} rx={18} fill="#DCE6F8" />
      <path d={onda} fill="none" stroke="#2B3B66" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      {[770, 830].map((yy, i) => <rect key={i} x={50} y={yy} width={(W - 100) * [0.7, 0.45][i]} height={22} rx={11} fill="#B9C7E6" />)}
    </g>
  </svg></AbsoluteFill>);
};
/** o selo menta grande (ícone de visto, sem texto): pop de escala 0,6 → 1 com mola */
const SeloVisto: React.FC<{ t: number }> = ({ t }) => {
  const b = B.s10, k = mola(t, b.selo, 0.45), op = c01((t - b.selo) * FPS / 4);
  if (op <= 0) return null;
  const L = 650, x0 = 540 - L / 2, y0 = 555, s = 0.6 + 0.4 * k, d = sua(t, b.selo + 0.05, b.selo + 0.3);
  return (<AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `540px ${y0 + L / 2}px`, opacity: op }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={x0} y={y0} width={L} height={L} rx={90} fill="#0E1630" fillOpacity={0.93} stroke={CQ.menta} strokeWidth={14} />
      <circle cx={540} cy={y0 + L / 2} r={250} fill={CQ.menta} fillOpacity={0.16} />
      <path d={`M ${540 - 170} ${y0 + L / 2 + 10} L ${540 - 50} ${y0 + L / 2 + 130} L ${540 + 190} ${y0 + L / 2 - 140}`} fill="none" stroke={CQ.menta} strokeWidth={64} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - d} />
    </svg>
  </AbsoluteFill>);
};
export const S10: React.FC<PropsCena> = ({ txt = true }) => {
  const { f, t } = useP(10), b = B.s10, cam = cam10(f);
  const cai = mola(t, b.esteto - 0.2, 0.6), pr = bat(t, b.prancheta, 14), vi = sua(t, b.visto, b.visto + 0.32);
  return (<AbsoluteFill>
    <Palco cam={cam} f={f} alvo={[0, 0.8, 0]} quente={0.35} raio={3.4}>
      <Mesa />
      <Estetoscopio p={[-0.3, 0.775 + 0.45 * (1 - cai), 0.08]} rotY={0.5 + 0.6 * (1 - cai)} k="s10" />
      <Prancheta p={[0.22, 0.785, 0.02]} rot={[-PI / 2, 0, -0.18]} luz={pr + 0.4 * golpe(t, b.visto + 0.3, 9 / 60, 0.35)} visto={vi} k="s10" />
      <Abajur p={[0.62, 0.77, -0.26]} luz={0.9} />
      <Halo3D p={[0.62, 1.12, -0.2]} r={0.55} cor={CQ.mant} a={0.3} k="s10ab" />
      <pointLight position={[0.62, 1.15, -0.26]} intensity={1.3} distance={0} decay={0} color="#FFD9A0" />
    </Palco>
    <Vinheta />
    <FolhaExame t={t} />
    <SeloVisto t={t} />
    <Rotulo t={t} em={b.texto} texto="SE REPETE: MÉDICO" tom="menta" mostra={txt} />
  </AbsoluteFill>);
};
