// Cenas do Short "pulmoes": 20 planos (um por fala), cada um com seus sub-cortes; todos os tempos vêm de ./tempo (voz).
// A cena 3D fica centrada em x = 500 (entre os dois medidores laterais). Nenhum rosto. AZUL-CLARO só no oxigênio,
// CORAL só no gás carbônico. O plano 20 usa o mesmo enquadramento do frame 0 (tl = t − TL) para o loop emendar.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { G, mat, type Pov } from "../mosca/base";
import { c01, hash, mix, mola, pulso, useT } from "../papel/base";
import { proj } from "../cachorro/geo";
import { Tubo } from "../cabelo/fio";
import { AMBAR, Agua, Ar, C, CenaP, Diafragma, Etq, Poeira, Proibido, Pts, Pulmoes, SAI, Torso, dentroTorso, idx, sm, std, u01 } from "./base";
import { ANEL, Alveolo, AnelSensor, Cachos, Celula, Cerebro, Comida, Coracao, Fumaca, Glote, HM, Mao, Medidor3D, Perna, Placa, RM, Tunel, Veia, curvaPts, naCurva, tunelEm, veiaPos } from "./atores";
import { BATIDAS5, BIPES, LIMITE, M, P, PL, SOLAVANCOS, SUB, TL, co2Em, o2Em, respiro8, type IdPlano } from "./tempo";

const maxP = (t: number, ts: number[], dur = 0.3) => ts.reduce((m, x) => Math.max(m, pulso(t, x, dur)), 0);
const _v = new THREE.Vector3();

// ================= o corpo: torso de vidro + pulmões + ar + diafragma =================
type CorpoP = { t: number; infla?: number; nA?: number; nC?: number; entraA?: number; entraC?: number; sA?: number; sC?: number; abre?: number; vib?: number; contrai?: number; salto?: number; destaque?: number; opaco?: number; torso?: boolean; agita?: number; dy?: number };
const Corpo: React.FC<CorpoP> = ({ t, infla = 1, nA, nC, entraA = 1, entraC = 1, sA = 1, sC = 1, abre = 0, vib = 0, contrai = 0, salto = 0, destaque = 0, opaco = 0.5, torso = true, agita = 1, dy = 0 }) => (
  <group position={[0, dy, 0]}>
    {torso ? <Torso contrai={contrai} cheio={infla} /> : null}
    <Pulmoes infla={infla} abre={abre} vib={vib} opaco={opaco} />
    <Ar infla={infla} t={t} n={nA ?? 100 * o2Em(t)} cor="azul" entra={entraA} s={sA} agita={agita} />
    <Ar infla={infla} t={t} n={Math.min(120, nC ?? 112 * co2Em(t))} cor="coral" entra={entraC} s={sC} base={120} agita={agita} />
    <Diafragma salto={salto} destaque={destaque} sobe={7 * (1 - Math.min(1, infla))} />
  </group>
);
/** o enquadramento do frame 0: órbita lenta em volta do torso (tl < 0 = o fim do vídeo chegando no loop) */
const orbita = (tl: number, k = 0): Pov => { const a = -0.26 + 0.1 * tl; return C([Math.sin(a) * 385, 16, Math.cos(a) * 385], [0, 3, 0], 30, k); };
const inflaEm = (tl: number) => (tl < 0 ? c01(-tl / 0.72) ** 1.3 : 1 - (1 - c01(tl / 0.8)) ** 2.2);

// ---------- L01: SEGURA O AR AGORA ----------
const P01: React.FC = () => {
  const t = useT(), i = idx(t, [0, SUB.dolly1, SUB.med1]), f = inflaEm(t);
  if (i === 1) { const k = u01(t, SUB.dolly1, SUB.med1); return (
    <CenaP pov={C([-34 + 10 * k, 26, 150], [-8, 11, 0], 30, 0.08 + 0.3 * k)} alvo={[-8, 11, 0]}><Poeira t={t} /><Corpo t={t} infla={f} entraA={1} opaco={0.3} agita={1.6} sA={0.72 + 0.2 * pulso(t, M.segura, 0.4)} /></CenaP>); }
  return <CenaP pov={orbita(t, 0.05 * pulso(t, M.comecou, 0.4))}><Poeira t={t} /><Corpo t={t} infla={f} entraA={i === 0 ? c01(t / 0.7) : 1} abre={i === 0 ? 1 - sm(0.5, 0.78, t) : 0} /></CenaP>;
};

// ---------- L02: nunca dentro da água ----------
const P02: React.FC = () => {
  const t = useT(), i = idx(t, [PL(2), SUB.agua2, SUB.volta2]);
  if (i === 2) { const k = u01(t, SUB.volta2, PL(3)); return <CenaP pov={C([34, 50, 250], [0, 22, 0], 30, 0.32 * SAI(k))} alvo={[0, 20, 0]}><Poeira t={t} /><Corpo t={t} opaco={0.3} agita={1.4} /></CenaP>; }
  const nivel = mix(-60, -8, sm(PL(2), SUB.volta2, t)) + 3 * pulso(t, M.nunca + 0.12, 0.5), k = u01(t, i ? SUB.agua2 : PL(2), i ? SUB.volta2 : SUB.agua2);
  const d = t - M.nunca, cai = d < 0 ? 0 : 1, yP = nivel + 30 + 150 * (1 - Math.min(1, d / 0.13)) ** 2 * cai - 5 * pulso(t, M.nunca + 0.13, 0.3), some = 1 - sm(M.dentro2 - 0.12, M.dentro2, t);
  return (
    <CenaP pov={i ? C([-170 + 30 * k, 230, 560], [0, 4, 20], 30, 0.05 * pulso(t, M.nunca + 0.13, 0.3)) : C([90, 130, 430], [0, -8, 0], 30, 0.08 * k)} area={120}>
      <Corpo t={t} />
      <Agua nivel={nivel} t={t} />
      {d >= 0 ? <Proibido p={[0, yP, 62]} s={2.05 * some * (1 + 0.12 * pulso(t, M.nunca + 0.13, 0.3))} r={[-0.36, 0, 0.1 * Math.exp(-5 * d) * Math.sin(d * 30)]} /> : null}
      {d >= 0.13 ? [0, 1].map((q) => { const w = d - 0.13 - 0.16 * q; return w < 0 || w > 0.9 ? null : <mesh key={q} geometry={G("pc-onda", () => { const g = new THREE.TorusGeometry(1, 0.035, 6, 64); g.rotateX(Math.PI / 2); return g; })} material={mat("pc-ondaM", () => new THREE.MeshBasicMaterial({ color: "#F4EEDC", transparent: true, opacity: 0.7, depthWrite: false }))} position={[0, nivel + 2.5, 62]} scale={36 + 110 * w} renderOrder={10} />; }) : null}
    </CenaP>);
};

// ---------- L03: por dentro do brônquio até os alvéolos ----------
const P03: React.FC = () => {
  const t = useT(), i = idx(t, [PL(3), SUB.cacho3]);
  if (i === 0) { const u = mix(0.04, 0.66, u01(t, PL(3), SUB.cacho3)), p = tunelEm(u), a = tunelEm(u + 0.09); return (
    <CenaP pov={C(p, a, 64, 0, 0.05 * Math.sin(t * 2), 0)} alvo={p} area={40} amb={0.8}><Tunel t={t} u={u} /><group position={[0, -27, -150]} scale={1.3}><Cachos t={t} /></group></CenaP>); }
  const k = u01(t, SUB.cacho3, PL(4));
  return <CenaP pov={C([12 - 10 * k, 4, 126], [0, -3, 0], 32, 0.03 + 0.15 * k)} area={50}><Poeira t={t} c={[0, 0, -160]} raio={220} s={0.6} /><Cachos t={t} brilho={pulso(t, M.cheios, 0.45) + pulso(t, M.ar3, 0.5)} /></CenaP>;
};

// ---------- L04: o oxigênio passa pro sangue ----------
const CRUZA = [M.passa, P(4, 5), P(4, 6)];
const P04: React.FC = () => {
  const t = useT(), i = idx(t, [PL(4), SUB.parede4, SUB.capilar4]), k = u01(t, [PL(4), SUB.parede4, SUB.capilar4][i], [SUB.parede4, SUB.capilar4, PL(5)][i]);
  const pov = [C([-10, 8, 124], [1, -2.5, 0], 32, 0.1 * k), C([-12 + 8 * k, -4, 64], [0.8, -10.3, 2], 32, 0.07 * pulso(t, M.passa, 0.3)), C([44, 2, 50], [8.5, -9.6, 2], 34, 0.1 * k + 0.07 * pulso(t, M.sangue4, 0.35))][i];
  return <CenaP pov={pov} area={40}><Poeira t={t} c={[0, 0, -130]} raio={200} s={0.5} /><Alveolo t={t} cruza={CRUZA} fluxo={0.12 + 0.88 * u01(t, M.passa, PL(5) - 0.3)} brilho={sm(M.sangue4, M.sangue4 + 0.25, t)} /></CenaP>;
};

// ---------- L05: o sangue leva o oxigênio pro corpo inteiro ----------
const ART_CER = [-1, 1].map((l) => curvaPts(`art-cer${l}`, [[l * 1.6, -22, 2.4], [l * 3.6, -12, 4], [l * 8.2, -3, 4.5], [l * 8.6, 4, 0], [l * 6, 8.6, -5]], 40));
const P05: React.FC = () => {
  const t = useT(), i = idx(t, [PL(5), SUB.mao5, SUB.cerebro5, SUB.perna5]), k = u01(t, [PL(5), SUB.mao5, SUB.cerebro5, SUB.perna5][i], [SUB.mao5, SUB.cerebro5, SUB.perna5, PL(6)][i]);
  if (i === 0) return <CenaP pov={C([-70 + 30 * k, 6, 400], [3, 0, 0], 30, 0.1 * k + 0.03 * maxP(t, BATIDAS5))}><Poeira t={t} /><Torso /><Pulmoes infla={1} abre={0} opaco={0.3} /><Coracao t={t} bate={maxP(t, BATIDAS5, 0.28)} /></CenaP>;
  if (i === 1) return <CenaP pov={C([24 - 12 * k, 3, 262], [0, 2, 0], 30, 0.06 * k)}><Poeira t={t} c={[0, 0, -200]} raio={300} /><group rotation={[0, -0.3, 0.12]}><Mao t={t} chega={sm(M.oxi5, M.oxi5 + 0.25, t)} /></group></CenaP>;
  if (i === 2) return (
    <CenaP pov={C([84 - 12 * k, 8, 104], [0, -4.3, 0], 32, 0.05 * k)} area={40}><Poeira t={t} c={[0, 0, -130]} raio={200} s={0.5} /><Cerebro t={t} anel={false} />
      {ART_CER.map((a, j) => <Tubo key={j} pts={a} r={(u) => 0.55 - 0.25 * u} ns={8} m={std("artfina", "#C99A86", 0.5)} sombra={false} />)}
      <Pts n={30} cor="azul" f={(j, o) => { const u = ((hash(j, 171) + t * 0.9) % 1 + 1) % 1; naCurva(ART_CER[j % 2], u, o.position); o.position.x *= 1.06; o.scale.setScalar(0.5 * sm(1, 0.9, u)); }} />
    </CenaP>);
  return <CenaP pov={C([-70 + 16 * k, -6, 320], [0, -18, 0], 30, 0.05 * k)}><Poeira t={t} c={[0, 0, -200]} raio={300} /><group rotation={[0, 0.35, 0]}><Perna t={t} chega={sm(M.inteiro, M.inteiro + 0.25, t)} /></group></CenaP>;
};

// ---------- L06: a célula usa o oxigênio e solta um resíduo ----------
const COME = [M.usa, M.oxi6], SOLTA = [M.solta6, M.residuo];
const P06: React.FC = () => {
  const t = useT(), i = idx(t, [PL(6), SUB.usa6, SUB.solta6, SUB.residuo6]), k = u01(t, [PL(6), SUB.usa6, SUB.solta6, SUB.residuo6][i], [SUB.usa6, SUB.solta6, SUB.residuo6, PL(7)][i]);
  const pov = [C([6, 3, 140], [0, 0, 0], 32, 0.1 * k), C([-18, 6, 88], [-5, 1, 0], 32, 0.1 * k + 0.05 * maxP(t, COME)), C([18, 12, 110], [9, 5, 0], 32, 0.1 * k + 0.05 * pulso(t, M.solta6, 0.3)), C([36, 22, 62], [21, 12, 0], 32, 0.14 * k)][i];
  return (
    <CenaP pov={pov} area={50}><Poeira t={t} c={[0, 0, -150]} raio={220} s={0.55} />
      <Celula s={10} bate={maxP(t, [COME[0] + 0.1, COME[1] + 0.1, ...SOLTA], 0.35)} t={t} />
      <Comida t={t} come={COME} />
      <Fumaca t={t} solta={SOLTA} dir={0.55} />
    </CenaP>);
};

// ---------- L07: esse resíduo é o gás carbônico ----------
const CEL7: Vec3 = [-19, 6, -2];
const P07: React.FC = () => {
  const t = useT(), i = idx(t, [PL(7), SUB.veia7]), k = u01(t, i ? SUB.veia7 : PL(7), i ? PL(8) : SUB.veia7);
  const pov = i ? C([14 - 6 * k, -10, 62], [8, -19, 0], 32, 0.06 * k) : C([0, 2, 165], [0, -9, 0], 32, 0.08 * k);
  const tags = i ? [0, 1, 2, 3, 4, 5].map((j) => { veiaPos(j, t, _v); const q = proj(pov, [_v.x, _v.y, _v.z]); return { j, x: q[0], y: q[1] }; }).filter((q) => q.x > 230 && q.x < 770).slice(0, 3) : [];
  return (
    <CenaP pov={pov} area={70} sobre={tags.map((q) => <Etq key={q.j} x={q.x} y={q.y - 58} texto="CO2" tam={44} k={u01(t, M.gas7, M.gas7 + 0.14)} bate={pulso(t, M.gas7, 0.3)} />)}>
      <Poeira t={t} c={[0, 0, -170]} raio={240} s={0.6} />
      <Celula p={CEL7} s={7} bate={pulso(t, M.residuo7, 0.3)} t={t} />
      <Fumaca t={t} solta={[PL(7) - 1.3, PL(7) - 0.5, M.residuo7]} c={CEL7} raio={7} dir={-0.8} n={16} />
      <Veia t={t} n={i ? 10 + 16 * k : 5 + 6 * k} />
    </CenaP>);
};

// ---------- L08: respiração normal (replay em laço de 1 s) ----------
const Seta: React.FC<{ x: number; y: number; cima: boolean; k: number }> = ({ x, y, cima, k }) => (
  <svg width={110} height={170} viewBox="0 0 110 170" style={{ position: "absolute", left: x - 55, top: y - 85 + (cima ? -26 : 26) * k, opacity: 0.35 + 0.65 * c01(k * 3), transform: `rotate(${cima ? 0 : 180}deg) scale(${0.85 + 0.2 * c01(k * 2)})` }}>
    <path d="M55 8 L100 70 L72 70 L72 160 L38 160 L38 70 L10 70 Z" fill={N.papelL} stroke={N.tinta} strokeWidth={8} strokeLinejoin="round" />
  </svg>
);
const P08: React.FC = () => {
  const t = useT(), i = idx(t, [PL(8), SUB.sai8, SUB.lado8]), r = respiro8(t), cheio = sm(0, 1, r.entra) * (1 - sm(0, 1, r.sai));
  const pov = [C([50, 24, 395], [0, 5, 0], 30), C([44, 50, 190], [0, 30, 0], 30), C([330, 30, 290], [0, 8, 0], 30)][i];
  const a = proj(pov, [-12, 43, 0]), b = proj(pov, [12, 43, 0]);
  return (
    <CenaP pov={pov} sobre={<>
      <Seta x={a[0]} y={a[1]} cima={false} k={r.f < 0.48 ? r.entra : 0} /><Seta x={b[0]} y={b[1]} cima k={r.f >= 0.48 ? r.sai : 0} />
      <Etq x={500} y={524} texto="RESPIRAÇÃO NORMAL" tam={62} escura />
    </>}>
      <Poeira t={t} />
      <Corpo t={t} infla={0.25 + 0.75 * cheio} nA={70} entraA={r.entra} sA={1 - sm(0.1, 0.9, r.sai)} nC={64} entraC={1 - r.sai} sC={sm(0.05, 0.42, r.f)} abre={1} opaco={i === 1 ? 0.3 : 0.5} />
    </CenaP>);
};

// ---------- L09: a saída está fechada ----------
const P09: React.FC = () => {
  const t = useT(), i = idx(t, [PL(9), SUB.porta9]), k = u01(t, i ? SUB.porta9 : PL(9), i ? PL(10) : SUB.porta9);
  const pov = i ? C([24, 10, 86], [0, -3, 0], 34, 0.06 * k + 0.12 * pulso(t, M.fechada, 0.35)) : C([56 - 14 * k, 12, 140], [0, -9, 0], 32, 0.08 * k);
  return <CenaP pov={pov} area={60}><Poeira t={t} c={[0, 0, -170]} raio={240} s={0.6} /><Glote t={t} abre={1 - SAI(u01(t, M.fechada - 0.13, M.fechada))} vib={0.7 * pulso(t, M.fechada, 0.4)} fechaEm={M.fechada} /></CenaP>;
};

// ---------- L10: o gás carbônico só sobe ----------
const P10: React.FC = () => {
  const t = useT(), i = idx(t, [PL(10), SUB.enche10, SUB.seg10]), k = u01(t, [PL(10), SUB.enche10, SUB.seg10][i], [SUB.enche10, SUB.seg10, PL(11)][i]);
  const pov = [C([-80 + 20 * k, 34, 385], [0, 4, 0], 30, 0.08 * k), C([-70, 12, 200], [-13, 4, 0], 30, 0.16 * k), C([110, -36, 300], [0, 3, 0], 30, 0.08 * k)][i];
  return <CenaP pov={pov}><Poeira t={t} /><Corpo t={t} opaco={i === 1 ? 0.3 : 0.5} agita={1.5} sC={1.1} /></CenaP>;
};

// ---------- L11: o cérebro tem um sensor ----------
const P11: React.FC = () => {
  const t = useT(), i = idx(t, [PL(11), SUB.anel11]), k = u01(t, i ? SUB.anel11 : PL(11), i ? PL(12) : SUB.anel11), ac = t >= M.sensor ? 1 : 0;
  const pov = i ? C([9, -8, 36], ANEL, 32, 0.2 * k + 0.66 * sm(M.ele11, PL(12), t) ** 2) : C([86 - 14 * k, 8, 110], [0, -4.3, 0], 32, 0.07 * k);
  return <CenaP pov={pov} area={40}><Poeira t={t} c={[0, 0, -130]} raio={200} s={0.5} /><Cerebro t={t} aceso={ac} bip={pulso(t, M.sensor, 0.4)} /></CenaP>;
};

// ---------- L12: quanto mais gás carbônico, mais o alarme apita ----------
const P12: React.FC = () => {
  const t = useT(), i = idx(t, [PL(12), SUB.fluxo12, SUB.frente12, SUB.ondas12]), k = u01(t, [PL(12), SUB.fluxo12, SUB.frente12, SUB.ondas12][i], [SUB.fluxo12, SUB.frente12, SUB.ondas12, PL(13)][i]), bip = maxP(t, BIPES, 0.16);
  if (i === 3) return (
    <CenaP pov={C([66 - 10 * k, -2, 108], [0, -4.3, 2], 32, 0.04 * bip)} area={40}><Poeira t={t} c={[0, 0, -130]} raio={200} s={0.5} /><Cerebro t={t} aceso={1} bip={bip} />
      {BIPES.map((b, j) => { const d = t - b; return d < 0 || d > 0.6 ? null : <mesh key={j} geometry={G("pc-alarme", () => new THREE.TorusGeometry(1.45, 0.07, 8, 56))} material={mat(`pc-alarmeM${Math.round((1 - d / 0.6) * 5)}`, () => new THREE.MeshBasicMaterial({ color: AMBAR, transparent: true, opacity: 0.14 + 0.16 * Math.round((1 - d / 0.6) * 5), depthWrite: false }))} position={ANEL} scale={1.3 + 16 * (d / 0.6)} renderOrder={9} />; })}
    </CenaP>);
  const pov = [C([0, 3, 100], [0, 0, 0], 32, 0.06 * bip), C([74 - 14 * k, 14, 64], [0, 0, 2], 32, 0.05 * bip), C([-8, -8, 66], [0, 0, 0], 32, 0.07 * bip + 0.06 * k)][i];
  return <CenaP pov={pov} area={50}><AnelSensor t={t} bip={bip} ondas={BIPES} nCoral={[9, 17, 26][i]} /></CenaP>;
};

// ---------- L13 [virada]: aparece a vontade de respirar ----------
const P13: React.FC = () => {
  const t = useT(), i = idx(t, [PL(13), SUB.peito13]), ct = Math.max(pulso(t, M.vontade, 0.5), pulso(t, M.respirar, 0.4), pulso(t, M.respirar + 0.3, 0.35)), sh = pulso(t, M.vontade, 0.32);
  const pov = i ? C([-36, 14, 250], [0, 6, 0], 30, 0.07 * ct) : C([60, -44, 385], [2.4 * sh * Math.sin(t * 71), 2 + 1.8 * sh * Math.cos(t * 83), 0], 30, 0.06 * ct);
  return <CenaP pov={pov}><Poeira t={t} /><Corpo t={t} contrai={ct} infla={1 - 0.08 * ct} salto={0.25 * ct} vib={0.5 * ct} agita={1.8} /></CenaP>;
};

// ---------- L14: os solavancos do diafragma ----------
const P14: React.FC = () => {
  const t = useT(), i = idx(t, [PL(14), SUB.j1, SUB.j2, SUB.j3]), s = maxP(t, SOLAVANCOS, 0.3);
  const pov = [C([20, -84, 250], [0, -21, 0], 30, 0.08 * u01(t, PL(14), SUB.j1)), C([0, -32, 176], [0, -19, 0], 30, 0.07 * s), C([150, -56, 140], [0, -19, 0], 30, 0.07 * s), C([-180, -24, 120], [0, -17, 0], 30, 0.07 * s)][i];
  return <CenaP pov={pov} alvo={[0, -18, 0]}><Poeira t={t} /><Corpo t={t} salto={s} destaque={1} opaco={0.3} infla={1 + 0.07 * s} contrai={0.5 * s} dy={1.6 * s * Math.sin(t * 58)} vib={s} agita={2} /></CenaP>;
};

// ---------- L15: o corpo respirando sem pedir licença ----------
const P15: React.FC = () => {
  const t = useT(), i = idx(t, [PL(15), SUB.lado15, SUB.perto15]), k = u01(t, [PL(15), SUB.lado15, SUB.perto15][i], [SUB.lado15, SUB.perto15, PL(16)][i]), hit = pulso(t, M.licenca, 0.4);
  if (i === 1) { const s = maxP(t, [M.respirando, M.respirando + 0.22], 0.2); return <CenaP pov={C([250, 4, 110], [0, 2, 0], 30, 0.05 * s)}><Poeira t={t} c={[-260, 0, 0]} /><Corpo t={t} salto={s} destaque={1} vib={1} contrai={0.4 * s} infla={1 + 0.05 * s} dy={1.2 * s * Math.sin(t * 58)} agita={2} /></CenaP>; }
  const pov = i ? C([16, 9, 56], [0, 0, 0], 34, 0.05 * k + 0.14 * hit) : C([13, -40, 26], [0, -3, 0], 50, 0.1 * k, 0, 0);
  return <CenaP pov={pov} area={60}><Poeira t={t} c={[0, 0, -170]} raio={240} s={0.6} /><Glote t={t} abre={0.02 * Math.abs(Math.sin(t * 31)) + 0.05 * hit} vib={0.55 + 0.5 * k * i + 1.3 * hit} fechaEm={PL(15) - 4} pressao={1} n={54} /></CenaP>;
};

// ---------- L16–L18: os dois medidores ----------
const PO: Vec3 = [-13, 0, 10], PC: Vec3 = [17, 0, -20];
const rotulo = (pov: Pov, p: Vec3, texto: string, tam = 60) => { const q = proj(pov, [p[0], p[1] + HM / 2 + 6.2, p[2]]); return <Etq key={texto} x={q[0]} y={q[1]} texto={texto} tam={tam} escura />; };
const P16: React.FC = () => {
  const t = useT(), k = u01(t, PL(16), PL(17)), pov = C([-36 + 10 * k, 8, 345], [1, 3, 0], 30, 0.04 * k + 0.05 * pulso(t, M.olha, 0.3));
  return <CenaP pov={pov} sobre={<>{rotulo(pov, PO, "O2")}{rotulo(pov, PC, "CO2")}</>}><Poeira t={t} /><Medidor3D p={PO} nivel={o2Em(t)} cor="azul" t={t} bate={pulso(t, M.oxi16, 0.3)} destaque={sm(M.oxi16, M.oxi16 + 0.2, t)} /><Medidor3D p={PC} nivel={co2Em(t)} cor="coral" t={t} marca={LIMITE} /></CenaP>;
};
const P17: React.FC = () => {
  const t = useT(), k = u01(t, PL(17), PL(18)), z = pulso(t, M.sobra, 0.35), pov = C([-34, 8, 282], [PO[0] + 6, 2, PO[2]], 30, 0.05 * k + 0.1 * z);
  const a = proj(pov, [PO[0] - RM - 4, -HM / 2, PO[2]]), b = proj(pov, [PO[0] - RM - 4, -HM / 2 + HM * o2Em(t), PO[2]]), e = sm(M.sobra, M.sobra + 0.15, t);
  return (
    <CenaP pov={pov} sobre={<>
      {e > 0.01 ? <div style={{ position: "absolute", left: a[0] - 34, top: b[1], width: 30, height: (a[1] - b[1]) * e, borderLeft: `9px solid ${N.tinta}`, borderTop: `9px solid ${N.tinta}`, borderBottom: `9px solid ${N.tinta}`, borderRadius: "10px 0 0 10px", transformOrigin: "50% 100%", transform: `scale(${1 + 0.08 * z})` }} /> : null}
    </>}><Poeira t={t} /><Medidor3D p={PO} nivel={o2Em(t)} cor="azul" t={t} destaque={0.4 + 0.6 * e} bate={z} /><Medidor3D p={PC} nivel={co2Em(t)} cor="coral" t={t} marca={LIMITE} /></CenaP>);
};
const P18: React.FC = () => {
  const t = useT(), i = idx(t, [PL(18), SUB.porta18, SUB.placa18, SUB.lado18]), k = u01(t, [PL(18), SUB.porta18, SUB.placa18, SUB.lado18][i], [SUB.porta18, SUB.placa18, SUB.lado18, PL(19)][i]), z = pulso(t, M.se, 0.4);
  if (i === 1) return <CenaP pov={C([-18, 6, 58], [0, -2, 0], 34, 0.06 * k + 0.06 * pulso(t, M.soltou, 0.3))} area={60}><Poeira t={t} c={[0, 0, -170]} raio={240} s={0.6} /><Glote t={t} abre={0.04 * Math.abs(Math.sin(t * 37))} vib={1.3} fechaEm={PL(18) - 4} pressao={1} n={58} /></CenaP>;
  if (i === 2) return <CenaP pov={C([14 - 10 * k, 6, 250], [0, 3, 0], 32, 0.05 * k + 0.07 * pulso(t, M.nao18, 0.35))}><Poeira t={t} /><Placa t={t} cai={t - M.nao18} /></CenaP>;
  if (i === 0) { const pov = C([26, 14, 345], [2.5 * z * Math.sin(t * 73), 3 + 2 * z * Math.cos(t * 81), 0], 30, 0.05 * k + 0.1 * z); return <CenaP pov={pov} sobre={rotulo(pov, [0, 0, 0], "CO2", 66)}><Poeira t={t} /><Medidor3D nivel={co2Em(t)} cor="coral" t={t} marca={LIMITE} tDerr={t - M.se} destaque={1} bate={z} /></CenaP>; }
  const pov = C([0, 8, 352], [0, 3, 0], 30, 0.05 * k + 0.05 * pulso(t, M.oxi18, 0.3)), A: Vec3 = [-15.5, 0, 0], B: Vec3 = [15.5, 0, 0];
  return <CenaP pov={pov} sobre={<>{rotulo(pov, A, "O2")}{rotulo(pov, B, "CO2")}</>}><Poeira t={t} /><Medidor3D p={A} nivel={o2Em(t)} cor="azul" t={t} destaque={sm(M.oxi18, M.oxi18 + 0.2, t)} bate={pulso(t, M.oxi18, 0.3)} /><Medidor3D p={B} nivel={co2Em(t)} cor="coral" t={t} marca={LIMITE} tDerr={t - M.se} /></CenaP>;
};

// ---------- L19: foi gás carbônico demais ----------
const P19: React.FC = () => {
  const t = useT(), i = idx(t, [PL(19), SUB.abre19]), k = u01(t, i ? SUB.abre19 : PL(19), i ? PL(20) : SUB.abre19);
  if (i === 0) return (
    <CenaP pov={C([-50 + 16 * k, 22, 390], [0, 3, 0], 30, 0.07 * k)}><Poeira t={t} /><Corpo t={t} vib={1} agita={2} />
      <Pts n={300} cor="coral" f={(j, o) => { dentroTorso(j, o.position); o.position.x += 1.2 * Math.sin(t * 2.3 + j); o.position.y += 1.4 * Math.sin(t * 1.9 + j * 2); const e = c01((0.25 + 1.0 * k - hash(j, 181)) * 4); o.scale.setScalar(1.3 * e); }} />
    </CenaP>);
  const z = pulso(t, M.abre, 0.4);
  return <CenaP pov={C([36 - 8 * k, 12, 116], [0, 1, 0], 32, 0.04 * k + 0.1 * z)} area={60}><Poeira t={t} c={[0, 0, -170]} raio={240} s={0.6} /><Glote t={t} abre={SAI(u01(t, M.abre, M.abre + 0.14))} vib={1.2 * (1 - sm(M.abre, M.abre + 0.1, t)) + 0.5 * z} fechaEm={PL(19) - 4} abreEm={M.abre} pressao={1} n={64} azulEm={M.demais} /></CenaP>;
};

// ---------- L20 [loop]: tenta de novo — mesmo enquadramento do frame 0 ----------
const P20: React.FC = () => { const t = useT(), tl = t - TL, f = inflaEm(tl); return <CenaP pov={orbita(tl)}><Poeira t={t} /><Corpo t={t} infla={f} entraA={f} abre={1} /></CenaP>; };

export const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15, p16: P16, p17: P17, p18: P18, p19: P19, p20: P20 };

// ================= capas =================
/** capa 1: pulmões cheios dentro do torso translúcido (o enquadramento do frame 0) */
export const CenaCapa1: React.FC = () => <CenaP pov={orbita(1.2, 0.04)}><Poeira t={1} /><Corpo t={1.3} infla={1} nA={104} nC={9} /></CenaP>;
/** capa 2: close dos pulmões com o gás carbônico se acumulando */
export const CenaCapa2: React.FC = () => <CenaP pov={C([-70, 26, 300], [0, 8, 0], 30)}><Poeira t={2} /><Corpo t={45} infla={1} nA={88} nC={84} opaco={0.3} sC={1.15} /></CenaP>;
/** capa 3: o diafragma em solavanco */
export const CenaCapa3: React.FC = () => <CenaP pov={C([60, -12, 330], [0, -2, 0], 30)} alvo={[0, -14, 0]}><Poeira t={3} /><Corpo t={42} infla={1.05} nA={84} nC={118} salto={0.75} destaque={1} opaco={0.3} contrai={0.4} /></CenaP>;
export { mola };
