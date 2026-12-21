// Linha do tempo do anúncio "Fábrica de Vídeos Curtos com IA" (9:16, 60 fps, 1770 quadros = 29,500 s).
// Quadro = round(s x 60), tempos do voice.json. Cortes, planos, transições de câmera (T1..T6), batidas, estado do
// Palito, das telas e das peças: tudo função pura do quadro (nada guarda estado entre quadros).
import * as THREE from "three";
import { clamp, EASE_CAM, EASE_OBJ, lerp, mola, smooth } from "../../../kit/propaganda-fabrica/base";
import { EXPR, POSE, type ExprPalito, type PosePalito, mixExpr, mixPose, suavePalito } from "../../kit/Palito";
import voz from "./tempo/voice.json";

export const FPS = 60;
export const TOTAL = 1770;
export const q = (s: number) => Math.round(s * FPS);

export type Linha = { id: string; texto: string; t0: number; t1: number; palavras: { w: string; t0: number; t1: number }[] };
export const VOZ = voz as Linha[];

export const CORTES = [173, 370, 613, 910, 1414, 1548];
export const PLANOS = [
  { id: "S01", ini: 0, fim: 172 },
  { id: "S02", ini: 173, fim: 369 },
  { id: "S03", ini: 370, fim: 612 },
  { id: "S04", ini: 613, fim: 909 },
  { id: "S05", ini: 910, fim: 1413 },
  { id: "S06", ini: 1414, fim: 1547 },
  { id: "S07", ini: 1548, fim: 1769 },
];
export const planoDe = (f: number) => Math.max(0, PLANOS.findIndex((p) => f >= p.ini && f <= p.fim));

export const TRANS = [
  { id: "T1", ini: 110, fim: 172, desc: "arco suave por trás do sofá, saindo da TV e aproximando o ombro do Palito" },
  { id: "T2", ini: 180, fim: 300, desc: "a câmera contorna o Palito e desce até o celular nas mãos dele, por cima do ombro" },
  { id: "T3", ini: 380, fim: 560, desc: "órbita lenta de 30 graus em volta do Palito com o celular e os ícones" },
  { id: "T4", ini: 613, fim: 720, desc: "mergulho na tela do celular (a tela enche o quadro no 642) e saída dentro da fábrica" },
  { id: "T5", ini: 920, fim: 1380, desc: "travelling lateral lento ao longo da bancada acompanhando os cartões" },
  { id: "T6", ini: 1560, fim: 1764, desc: "a lente fecha no brilho dourado da fábrica até a imagem virar a tela da TV (1647); a câmera da sala abre a lente e recua até o enquadramento do quadro 0" },
];
/** o quadro em que a tela do celular enche o quadro (T4) e em que a câmera passa pela tela da TV (T6) */
export const Q_MERGULHO = 642;
export const Q_TV = 1647;

/** relógio dos efeitos periódicos: tau = 0 no quadro 0 e -1 no 1769 (emenda exata do loop) */
export const tauDe = (f: number) => (f >= 1548 ? f - TOTAL : f);

// ------------------------------------------------------------------ câmera
export type Conj = "S" | "F";
export const OFFSET: Record<Conj, [number, number, number]> = { S: [0, 0, 0], F: [60, 0, 0] };
export type V3 = [number, number, number];
export type Cam = { conj: Conj; alvo: V3; d: number; az: number; el: number; fov: number };
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ conj: b.conj, alvo: mix3(a.alvo, b.alvo, t), d: lerp(a.d, b.d, t), az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t), fov: lerp(a.fov, b.fov, t) });
const ct = (f: number, a: number, b: number) => EASE_CAM(clamp((f - a) / (b - a)));

/** posição do Palito sentado no sofá (quadril) e do celular */
export const HIP_SOFA: V3 = [0.42, 0.62, 0.92];
export const D_MUNDO = 0.28; // diâmetro da cabeça do Palito em metros

export const CAM0: Cam = { conj: "S", alvo: [0.6, 1.5, -0.9], d: 5.2, az: 12, el: 8, fov: 44 };
/** push-in contínuo do quadro 0 (1,00 -> 1,05 ao longo do S01); a mesma velocidade fecha o loop no fim */
const V0 = 0.05 / 172;
export const camLoop = (tau: number): Cam => ({ ...CAM0, d: CAM0.d / (1 + V0 * tau) });

export const camSala = (f: number): Cam => {
  const pl = PLANOS[planoDe(f)].id;
  if (pl === "S01") {
    const fim: Cam = { conj: "S", alvo: [0.42, 0.84, 0.78], d: 2.82, az: 26, el: 20, fov: 40 };
    return mixCam(camLoop(f), fim, ct(f, 110, 172));
  }
  if (pl === "S02") {
    const a: Cam = { conj: "S", alvo: [0.42, 0.86, 0.88], d: 2.45, az: -146, el: 10, fov: 40 };
    const b: Cam = { conj: "S", alvo: [0.46, 0.86, 0.84], d: 2.1, az: -170, el: 22, fov: 40 };
    const c: Cam = { ...b, d: 2.02, az: -173 };
    if (f < 180) return { ...a, d: a.d - 0.02 * smooth(173, 180, f) };
    if (f <= 300) return mixCam({ ...a, d: a.d - 0.02 }, b, ct(f, 180, 300));
    return mixCam(b, c, smooth(300, 369, f));
  }
  if (pl === "S03") {
    const a: Cam = { conj: "S", alvo: [0.42, 0.86, 0.9], d: 2.5, az: -148, el: 11, fov: 40 };
    const b: Cam = { ...a, az: -168, d: 2.3, el: 14 };
    const c: Cam = { ...b, alvo: [0.48, 0.86, 0.84], d: 2.1, el: 12 };
    if (f < 380) return { ...a, d: a.d - 0.02 * smooth(370, 380, f) };
    if (f <= 560) return mixCam({ ...a, d: a.d - 0.02 }, b, ct(f, 380, 560));
    return mixCam(b, c, ct(f, 560, 612));
  }
  // S04 até a passagem (642): mergulho reto na tela do celular
  const cel = celular(f);
  const n = cel.normal;
  const az = (Math.atan2(n[0], n[2]) * 180) / Math.PI;
  const el = (Math.asin(clamp(n[1], -1, 1)) * 180) / Math.PI;
  if (pl === "S04") {
    const k = ct(f, 613, Q_MERGULHO);
    return { conj: "S", alvo: cel.pos, d: lerp(0.68, 0.27, k), az, el, fov: 40 };
  }
  // S07 depois da passagem pela TV (1647): começa no eixo da tela, a 6,4 m, com lente fechada (a tela enche o
  // quadro) e abre até o quadro 0 andando só ~1,9 m (dolly <= 3 m/s com a curva da câmera)
  const u = ct(f, Q_TV, 1764);
  return mixCam(TV_CAM, camLoop(f - TOTAL), u);
};
/** lente da passagem pela TV: a tela (1,44 m de altura) enche a altura do quadro a 6,4 m */
export const FOV_TV = (2 * Math.atan(0.705 / 6.4) * 180) / Math.PI;
export const TV_CAM: Cam = { conj: "S", alvo: [0.25, 1.55, 3.35 - 5.2], d: 5.2, az: 0, el: 0, fov: FOV_TV };

export const camFab = (f: number): Cam => {
  // T4 (613-720): a câmera virtual da fábrica (vista pela tela do celular) desce até a bancada
  if (f < 910 && f >= 600) {
    const a: Cam = { conj: "F", alvo: [-0.12, 1.45, 0.05], d: 5.25, az: 2, el: 23, fov: 40 };
    const b: Cam = { conj: "F", alvo: [-0.15, 1.34, 0.1], d: 4.45, az: 9, el: 15, fov: 40 };
    const c: Cam = { ...b, d: 3.95, az: 4, el: 13 };
    if (f <= 720) return mixCam(a, b, ct(f, 613, 720));
    return mixCam(b, c, smooth(720, 909, f));
  }
  if (f < 1414) {
    // S05: placa com o nome, depois travelling lateral para a esquerda pelos cartões (T5 920-1380)
    const a: Cam = { conj: "F", alvo: [-0.75, 1.62, 0.15], d: 3.7, az: 2, el: 4, fov: 40 };
    const b: Cam = { conj: "F", alvo: [GX, 1.72, 0.2], d: 4.6, az: -4, el: 6, fov: 40 };
    const x = XCAM(f);
    const base: Cam = { ...a, alvo: [x, lerp(1.62, 1.26, ct(f, 960, 1080)), 0.2], d: lerp(3.7, 3.45, ct(f, 960, 1080)), az: lerp(2, -6, ct(f, 920, 1380)) };
    return mixCam(base, b, ct(f, 1290, 1394));
  }
  if (f < 1548) {
    // corte de ponto de vista em 1414: a grade vista mais baixa e de lado (direita), depois assenta na etiqueta
    const b: Cam = { conj: "F", alvo: [GX + 0.05, 1.5, 0.2], d: 3.4, az: 14, el: 2, fov: 40 };
    const c: Cam = { conj: "F", alvo: [X_TAG + 0.2, 1.36, 0.25], d: 3.9, az: 3, el: 7, fov: 40 };
    const d: Cam = { ...c, d: 3.7 };
    if (f < 1500) return mixCam(b, c, ct(f, 1414, 1500));
    return mixCam(c, d, smooth(1500, 1547, f));
  }
  // S07: CTA com o Palito apontando; T6: a câmera sobe para o brilho dourado e a engrenagem acima da etiqueta e fecha a lente até
  // a lente da TV (FOV_TV) em 1647, quando a imagem da fábrica passa a ser a tela da TV da sala
  const a: Cam = { conj: "F", alvo: [X_TAG + 0.05, 1.32, 0.3], d: 2.9, az: -6, el: 8, fov: 48 };
  const b: Cam = { conj: "F", alvo: [X_TAG + 0.05, 2.3, 0.3], d: 3.0, az: -2, el: -4, fov: FOV_TV };
  if (f < 1560) return { ...a, d: a.d + 0.03 * smooth(1548, 1560, f) };
  if (f < Q_TV) return mixCam({ ...a, d: a.d + 0.03 }, b, ct(f, 1560, Q_TV));
  return { ...b, d: b.d + 0.25 * smooth(Q_TV, 1769, f) };
};

/** progresso 0..1 do travelling lateral (T5): lento 920-996, depois acompanha os cartões */
export const travel = (f: number) => 0.06 * ct(f, 920, 996) + 0.94 * ct(f, 996, 1372);

/** câmera de render do quadro f: qual conjunto e de onde */
export const camera = (f: number): Cam => {
  const pl = PLANOS[planoDe(f)].id;
  if (pl === "S01" || pl === "S02" || pl === "S03") return camSala(f);
  if (pl === "S04") return f < Q_MERGULHO ? camSala(f) : camFab(f);
  if (pl === "S05" || pl === "S06") return camFab(f);
  return f < Q_TV ? camFab(f) : camSala(f);
};

/** posição e alvo em coordenadas do mundo */
export const posCam = (c: Cam) => {
  const az = (c.az * Math.PI) / 180;
  const el = (c.el * Math.PI) / 180;
  const o = OFFSET[c.conj];
  const alvo = new THREE.Vector3(c.alvo[0] + o[0], c.alvo[1] + o[1], c.alvo[2] + o[2]);
  const pos = alvo.clone().add(new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(c.d));
  return { pos, alvo };
};
const _cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.02, 400);
/** câmera THREE pronta (pura): usada pelo 3D e pela camada 2D do Palito (mesma projeção) */
export const montaCamera = (c: Cam, cam: THREE.PerspectiveCamera = _cam) => {
  const { pos, alvo } = posCam(c);
  cam.position.copy(pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(alvo);
  cam.fov = c.fov;
  cam.aspect = 1080 / 1920;
  cam.near = 0.02;
  cam.far = 400;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  return cam;
};
/** projeta um ponto do mundo (no conjunto c) para pixels do quadro e devolve a profundidade */
export const projeta = (cam: THREE.PerspectiveCamera, p: V3, conj: Conj) => {
  const o = OFFSET[conj];
  const v = new THREE.Vector3(p[0] + o[0], p[1] + o[1], p[2] + o[2]);
  const vc = v.clone().applyMatrix4(cam.matrixWorldInverse);
  const nd = v.clone().project(cam);
  return { x: (nd.x * 0.5 + 0.5) * 1080, y: (1 - (nd.y * 0.5 + 0.5)) * 1920, z: -vc.z };
};
export const focalPx = (fov: number) => 960 / Math.tan((fov * Math.PI) / 360);

// ------------------------------------------------------------------ celular (S01 fim até o mergulho)
const _camC = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.02, 400);
/** celular nas mãos do Palito: posição tirada da geometria 2D do boneco (na frente do peito, na tela) e levada de
 * volta ao 3D na profundidade do quadril, um pouco à frente; a tela olha para a câmera (com inclinação leve) */
const celularBase = (f: number) => {
  const c = camSala(f);
  const cam = montaCamera(c, _camC);
  const h = projeta(cam, HIP_SOFA, "S");
  const D = (D_MUNDO * focalPx(c.fov)) / h.z;
  // peito do boneco: 0,05 D à direita e 0,62 D acima do quadril (na tela)
  const sx = h.x + 0.32 * D, sy = h.y - 0.42 * D;
  const z = h.z - 0.12;
  const nd = new THREE.Vector3((sx / 1080) * 2 - 1, -((sy / 1920) * 2 - 1), 0.5).unproject(cam);
  const dir = nd.sub(cam.position).normalize();
  const fw = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
  const p = cam.position.clone().add(dir.multiplyScalar(z / dir.dot(fw)));
  const n = cam.position.clone().sub(p).normalize();
  // inclinação leve: a tela também "olha" um pouco para o rosto do Palito (para cima)
  n.add(new THREE.Vector3(0, 0.12, 0)).normalize();
  return { pos: [p.x, p.y, p.z] as V3, normal: [n.x, n.y, n.z] as V3 };
};
const CEL_MERGULHO = (() => celularBase(612))();
export const celular = (f: number) => {
  const k = f < 162 ? 0 : EASE_OBJ(clamp((f - 162) / 10));
  const b = f < 613 ? celularBase(f) : CEL_MERGULHO;
  // gesto de scroll: o celular dá um pequeno tranco junto com o polegar
  const sc = SCROLLS_CEL.reduce((s, c) => s + (f >= c - 4 && f <= c + 12 ? Math.sin(Math.PI * clamp((f - c + 4) / 16)) : 0), 0);
  const pos: V3 = [b.pos[0], b.pos[1] + 0.006 * sc, b.pos[2]];
  return { pos, normal: b.normal, escala: k, visivel: f >= 162 && f < Q_MERGULHO + 1 };
};
/** pontos do mundo nas laterais do celular (x local = ±, y local) */
export const pontoCel = (f: number, lx: number, ly: number): V3 => {
  const c = celular(f);
  const qd = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...c.normal));
  const v = new THREE.Vector3(lx, ly, 0.012).applyQuaternion(qd).add(new THREE.Vector3(...c.pos));
  return [v.x, v.y, v.z];
};
export const SCROLLS_CEL = [198, 234, 267];

// ------------------------------------------------------------------ telas: qual Short em cada uma
/** TV: trocas (rolagem do feed) */
const TROCAS_TV = [24, 72, 300, 480];
const IDS_TV = [0, 1, 2, 3, 4];
export const telaTV = (f: number) => {
  const tau = tauDe(f);
  let i = 0;
  for (let k = 0; k < TROCAS_TV.length; k++) if (f >= TROCAS_TV[k]) i = k + 1;
  const c = i > 0 ? TROCAS_TV[i - 1] : -999;
  const s = EASE_OBJ(clamp((f - c) / 12));
  const rolando = s < 1 && i > 0;
  const fimLoop = f >= 1548;
  const likes = f < 96 ? 0.3 : f < 300 ? lerp(0.3, 1, EASE_OBJ(clamp((f - 96) / 22))) : 0.55;
  const seta = f < 72 ? 0 : f < 300 ? EASE_OBJ(clamp((f - 72) / 10)) : 0.4;
  // fim: portal da fábrica que sobe (swipe 1690-1712) e o Short 0 entra por baixo = estado do quadro 0
  const swipe = fimLoop ? EASE_OBJ(clamp((f - 1690) / 22)) : 0;
  const portal = fimLoop && f >= Q_TV - 2 && swipe < 1 ? 1 : 0;
  return {
    a: fimLoop ? 0 : rolando ? IDS_TV[i - 1] : IDS_TV[i],
    b: IDS_TV[i],
    s: fimLoop ? 0 : rolando ? s : 0,
    t: tau / 60,
    likes: fimLoop ? 0.3 : likes,
    seta: fimLoop ? 0 : seta,
    pulso: 0.5 + 0.5 * Math.sin((2 * Math.PI * tau) / 59),
    portal,
    swipe,
  };
};
/** celular: feed com 3 scrolls; no S04 a tela é o portal da fábrica */
export const telaCel = (f: number) => {
  const ids = [3, 4, 5, 1];
  let i = 0;
  for (let k = 0; k < SCROLLS_CEL.length; k++) if (f >= SCROLLS_CEL[k]) i = k + 1;
  const c = i > 0 ? SCROLLS_CEL[i - 1] : -999;
  const s = EASE_OBJ(clamp((f - c) / 14));
  const rolando = s < 1 && i > 0;
  const likes = 0.25 + 0.6 * EASE_OBJ(clamp((f - (c + 6)) / 30));
  return { a: rolando ? ids[i - 1] : ids[i], b: ids[i], s: rolando ? s : 0, t: f / 60 + 3.7, likes, portal: f >= 613 ? 1 : 0, pulso: 0.5 + 0.5 * Math.sin((2 * Math.PI * f) / 59) };
};

// ------------------------------------------------------------------ fábrica: peças que se montam (S04) e valor (S05/S06)
export const F_CARTAO = [1072, 1162, 1253, 1332];
/** x do alvo da câmera no travelling (S05) */
// velocidade lateral: sobe suave (940-1010), constante, desce suave (1330-1392); a posição é a soma quadro a quadro
const V_TRAV = 0.0102; // m por quadro (0,61 m/s)
const TAB_X: number[] = (() => {
  const out: number[] = [];
  let x = -0.75;
  for (let f = 0; f < 1800; f++) {
    out.push(x);
    x -= V_TRAV * smooth(940, 1010, f) * (1 - smooth(1330, 1392, f));
  }
  return out;
})();
export const XCAM = (f: number) => {
  const i = clamp(Math.floor(f), 0, 1799);
  const j = Math.min(1799, i + 1);
  return lerp(TAB_X[i], TAB_X[j], f - Math.floor(f));
};
/** cartões em fila com passo fixo de 0,92 m: cada um entra pouco antes de a câmera chegar nele */
export const X_CARTAO = F_CARTAO.map((_, i) => XCAM(F_CARTAO[0] + 28) - 0.92 * i);
export const Y_CARTAO = 0.95 + 0.45;
/** grade 2x2 final (23,10 s) */
export const GX = XCAM(1380);
export const GY = 2.04;
// a fila tem o cartão 1 mais à direita; na grade cada um mantém o lado (ninguém cruza na frente de ninguém)
export const GRADE: V3[] = [[GX + 0.37, GY + 0.47, 0.2], [GX - 0.37, GY + 0.47, 0.2], [GX + 0.37, GY - 0.47, 0.2], [GX - 0.37, GY - 0.47, 0.2]];
export const X_TAG = GX - 0.12;

/** chegada de uma peça voando: 0 longe, 1 encaixada (mola suave) */
export const chega = (f: number, f0: number, d = 26) => (f < f0 ? 0 : Math.min(1.02, mola(f, f0, d, 0.62)));

export const fabrica = (f: number) => {
  const tau = tauDe(f);
  const bancada = f < 666 ? 0.15 : 0.15 + 0.85 * smooth(666, 682, f); // 11,10 s: a bancada acende em ciano
  const prompt = smooth(702, 714, f); // 11,70 s
  const linhas = clamp((f - 704) / 48);
  return {
    tau,
    bancada,
    prompt,
    linhas,
    quadros: [723, 733, 743].map((q0) => chega(f, q0, 28)), // 12,05 s
    legendas: [771, 777, 783, 789].map((q0) => chega(f, q0, 22)), // 12,85 s
    onda: chega(f, 828, 24), // 13,80 s
    ondaPulso: f >= 828 ? Math.max(0, Math.sin((2 * Math.PI * (f - 828)) / 30)) * Math.exp(-(f - 828) / 90) : 0,
    sfx: chega(f, 849, 22), // 14,15 s
    musica: chega(f, 855, 24),
    pronto: f < 873 ? 0 : EASE_OBJ(clamp((f - 873) / 34)), // 14,55 s: a esteira entrega o Short pronto
    placa: f < 910 ? 0 : EASE_OBJ(clamp((f - 910) / 12)), // 15,17 s
    placaBrilho: smooth(954, 966, f) * (1 - smooth(990, 1010, f)), // 15,90 s
    placaSai: smooth(1062, 1080, f),
    cartoes: F_CARTAO.map((q0) => (f < q0 ? 0 : Math.min(1, mola(f, q0, 30, 0.7)))),
    destaque: F_CARTAO.reduce((d, q0, i) => (f >= q0 ? i : d), -1),
    check: f < 1116 ? 0 : mola(f, 1116, 20, 0.5), // 18,60 s
    folhas: [1212, 1220, 1228].map((q0) => chega(f, q0, 20)), // 20,20 s
    shortSai: f < 1290 ? 0 : EASE_OBJ(clamp((f - 1290) / 30)), // 21,50 s
    micPulso: f < 1356 ? 0 : Math.max(0, Math.sin((2 * Math.PI * (f - 1356)) / 30)) * Math.exp(-(f - 1356) / 120), // 22,60 s
    alinha: smooth(1386, 1404, f), // 23,10 s
    recuam: smooth(1414, 1444, f), // 23,57 s
    tag: f < 1414 ? -1 : (f - 1455) / 60, // tempo desde o assentar (s)
    tagBrilho: smooth(1494, 1500, f) * (1 - smooth(1518, 1530, f)), // 24,90 s
    ouro: f < 1536 ? 0 : clamp((f - 1536) / 90), // 25,60 s partículas douradas
  };
};
/** queda da etiqueta: cai de cima, assenta em 1455 (24,25 s) com quique suave */
export const tagQueda = (f: number) => {
  if (f < 1430) return { y: 3.2, rot: 0.25, k: 0 };
  if (f < 1455) {
    const u = (f - 1430) / 25;
    return { y: lerp(3.0, 0, u * u), rot: lerp(0.25, -0.12, u), k: 1 };
  }
  const t = (f - 1455) / 60;
  const b = 0.06 * Math.exp(-t * 7) * Math.abs(Math.sin(t * 15));
  return { y: b, rot: -0.12 + 0.04 * Math.exp(-t * 6) * Math.sin(t * 14), k: 1 };
};
/** zoom-punch único (2D, camada 3D): 1,08 -> 1,00 em 12 quadros na entrada da etiqueta (assenta em 1455) */
export const zoomPunch = (f: number) => (f >= 1455 && f < 1467 ? 1.08 - 0.08 * EASE_OBJ((f - 1455) / 12) : 1);

// ------------------------------------------------------------------ Palito
const E = EXPR;
export const XP = {
  admira: { ...E.neutro, palE: 0, palD: 0, pup: 1, bri: 1, oxE: 0.6, oyE: -0.35, oxD: 0.6, oyD: -0.35, sobE: 4, sobD: 4, syE: -0.04, syD: -0.04, bw: 0.11, ba: 0.95, bs: 0, perf: 0.45 },
  admira2: { ...E.neutro, palE: 0, palD: 0, pup: 1, bri: 1, oxE: 0.7, oyE: -0.3, oxD: 0.7, oyD: -0.3, sobE: 2, sobD: 2, syE: -0.06, syD: -0.06, bw: 0.13, ba: 1, bs: 0, abre: 1.1, perf: 0.5 },
  curioso: { ...E.neutro, palE: 0.05, palD: 0.05, bri: 0.7, oxE: 0.25, oyE: 0.55, oxD: 0.25, oyD: 0.55, sobE: 0, sobD: 0, syE: -0.03, syD: -0.03, bw: 0.14, ba: 0.15, bs: 0.35, perf: 0.25 },
  confuso: { ...E.neutro, palE: 0.1, palD: 0.18, oxE: 0.2, oyE: 0.6, oxD: 0.2, oyD: 0.6, sobE: -18, syE: -0.07, sobD: 10, syD: 0.01, bw: 0.13, ba: 0.05, bs: -0.15, bt: 7, perf: 0.22 },
  frustrado: { ...E.neutro, palE: 0.3, palD: 0.3, oxE: 0.1, oyE: 0.5, oxD: 0.1, oyD: 0.5, sobE: 22, sobD: 22, syE: -0.02, syD: -0.02, bw: 0.18, ba: 0, bs: -0.45, ond: 1, perf: 0.15 },
  espanto: { ...E.neutro, palE: 0, palD: 0, abre: 1.18, pup: 0.75, sobE: 0, sobD: 0, syE: -0.07, syD: -0.07, bw: 0.12, ba: 0.9, bs: 0, oxE: 0.5, oxD: 0.5, oyE: -0.1, oyD: -0.1, perf: 0.3 },
  encanto: { ...E.E5, abre: 1.1, oxE: 0.45, oxD: 0.45, oyE: -0.15, oyD: -0.15, perf: 0.3 },
  feliz: { ...E.E5, perf: 0 },
  felizEsq: { ...E.E5, oxE: -0.5, oxD: -0.5, perf: -0.3 },
  surpresoFeliz: { ...E.E5, abre: 1.16, syE: -0.075, syD: -0.075, sobE: 2, sobD: 2, bw: 0.34, ba: 0.85, bs: 1, oxE: -0.4, oxD: -0.4, perf: -0.2 },
  entusiasmo: { ...E.E5, syE: -0.065, syD: -0.065, bw: 0.32, ba: 0.75, bs: 1, oyE: 0.3, oyD: 0.3, perf: 0 },
} satisfies Record<string, ExprPalito>;

type Chave<T> = [number, T];
/** troca interpolada em 14 quadros com cubic-bezier(0.16, 1, 0.3, 1), nunca seca */
const linhaExpr = (f: number, ch: Chave<ExprPalito>[]) => {
  let e = ch[0][1];
  for (let i = 1; i < ch.length; i++) if (f >= ch[i][0]) e = mixExpr(e, ch[i][1], suavePalito(clamp((f - ch[i][0]) / 14)));
  return e;
};
const linhaPose = (f: number, ch: Chave<PosePalito>[], dur = 14) => {
  let p = ch[0][1];
  for (let i = 1; i < ch.length; i++) if (f >= ch[i][0]) p = mixPose(p, ch[i][1], suavePalito(clamp((f - ch[i][0]) / dur)));
  return p;
};
const P = POSE;
const SENTA: PosePalito = { ...P.sentadoLado, tr: 6, cab: 4 };
const SENTA_FRENTE: PosePalito = { ...P.sentadoLado, tr: 15, cab: 7 };
const SENTA_CEL: PosePalito = { ...P.sentadoLado, tr: 3, cab: 8 };
const SENTA_TORTO: PosePalito = { ...P.sentadoLado, tr: -3, cab: -16 };
const EM_PE: PosePalito = { ...P.emPe };
const ABRE: PosePalito = { tr: 0, cab: 0, bE: [-118, -142], bD: [118, 142], pE: [-12, -6], pD: [12, 6] };

export type EstadoPalito = {
  conj: Conj; hip: V3; expr: ExprPalito; pose: PosePalito; visivel: boolean;
  /** mãos (ponto do mundo): o braço resolve sozinho */ maoE?: V3; maoD?: V3; formaD?: "dedo" | "palma"; formaE?: "dedo" | "palma";
  /** mão apontando para um ponto da TELA (px) em vez do mundo */ apontaTela?: [number, number];
  /** 0..1: a mão esquerda vai coçar a cabeça */ cocaE?: number;
  andando?: number; sombra: boolean; t: number; luzTV: number;
};

export const palito = (f: number): EstadoPalito => {
  const tau = tauDe(f);
  const t = tau / 60;
  const pl = PLANOS[planoDe(f)].id;
  if (pl === "S01" || pl === "S02" || pl === "S03" || (pl === "S04" && f < Q_MERGULHO) || (pl === "S07" && f >= Q_TV)) {
    const expr = linhaExpr(f, [
      [-9999, XP.admira], [48, XP.admira2], [140, XP.admira], [173, XP.curioso], [288, XP.confuso], [345, XP.frustrado],
      [370, XP.confuso], [515, XP.frustrado], [1548, XP.admira],
    ]);
    const pose = linhaPose(f, [
      [-9999, SENTA], [48, SENTA_FRENTE], [100, SENTA], [162, SENTA_CEL], [345, SENTA_TORTO], [370, SENTA_CEL], [536, SENTA_TORTO], [600, SENTA_CEL], [1548, SENTA],
    ], 18);
    const comCel = f >= 162 && f < Q_MERGULHO;
    // mãos nas laterais do celular; o polegar direito sobe nos scrolls; em 536 (8,93 s) a esquerda coça a cabeça
    const sc = SCROLLS_CEL.reduce((s, c) => s + (f >= c - 6 && f <= c + 14 ? Math.sin(Math.PI * clamp((f - c + 6) / 20)) : 0), 0);
    const coca = f >= 530 && f < 600 ? smooth(530, 546, f) * (1 - smooth(584, 600, f)) : f >= 340 && f < 369 ? smooth(340, 352, f) : 0;
    const maoD: V3 | undefined = comCel ? pontoCel(f, 0.066, -0.05 + 0.08 * sc) : undefined;
    const maoE: V3 | undefined = comCel ? pontoCel(f, -0.068, -0.045) : undefined;
    return { conj: "S", hip: HIP_SOFA, expr, pose, visivel: f < 613 || f >= Q_TV, maoE, maoD, cocaE: coca, sombra: true, t, luzTV: 1 };
  }
  if (pl === "S04") {
    // pequeno, na ponta esquerda da bancada; aparece em 13,10 s (786), espanto e depois encanto (14,55 s)
    const hip: V3 = [-1.62, 0.95 + 0.8 * D_MUNDO, 0.22];
    const expr = linhaExpr(f, [[-9999, XP.espanto], [873, XP.encanto]]);
    const pose = linhaPose(f, [[-9999, EM_PE], [873, { ...EM_PE, bE: [-40, -70], bD: [40, 70] }]]);
    return { conj: "F", hip, expr, pose, visivel: f >= 786, sombra: true, t, luzTV: 0 };
  }
  if (pl === "S05" || pl === "S06") {
    // anda pela bancada junto com o travelling e aponta para cada cartão quando ele entra
    const xCam = XCAM(f);
    const x = f < 1414 ? lerp(xCam + 0.38, GX + 0.6, smooth(1380, 1400, f)) : X_TAG + 0.66;
    const hip: V3 = [x, 0.95 + 0.8 * D_MUNDO, f < 1380 ? 0.38 : lerp(0.38, 0.55, smooth(1380, 1400, f))];
    const v = (XCAM(f + 1) - xCam) * 60; // m/s
    const andando = f < 1414 ? clamp(Math.abs(v) / 0.5) : 0;
    const exprS5 = linhaExpr(f, [[-9999, XP.feliz], [1044, XP.felizEsq], [1386, XP.entusiasmo], [1414, XP.feliz], [1505, XP.surpresoFeliz]]);
    const aponta = F_CARTAO.reduce((a, q0, i) => (f >= q0 - 4 && f < q0 + 46 ? i : a), -1);
    const kAp = aponta >= 0 ? smooth(F_CARTAO[aponta] - 4, F_CARTAO[aponta] + 8, f) * (1 - smooth(F_CARTAO[aponta] + 36, F_CARTAO[aponta] + 46, f)) : 0;
    let pose = linhaPose(f, [[-9999, EM_PE], [1386, ABRE], [1414, EM_PE], [1505, { ...EM_PE, bE: [-60, -110], bD: [60, 110] }]]);
    if (andando > 0.02 && f < 1386) {
      const ph = Math.sin((2 * Math.PI * f) / 36);
      pose = mixPose(pose, ph > 0 ? mixPose(P.emPe, { ...P.passo, tr: 0, cab: 0 }, ph) : mixPose(P.emPe, { ...P.passo2, tr: 0, cab: 0 }, -ph), andando * 0.8);
    }
    const maoE: V3 | undefined = kAp > 0.01 && aponta >= 0 ? mix3([x - 0.12, hip[1] + 0.05, hip[2]], [X_CARTAO[aponta] + 0.2, Y_CARTAO + 0.1, 0.3], kAp * 0.55) : undefined;
    return { conj: "F", hip, expr: exprS5, pose, visivel: f >= 1040, maoE, formaE: kAp > 0.3 ? "dedo" : undefined, andando, sombra: true, t, luzTV: 0 };
  }
  // S07 na fábrica (1548-1646): aponta para baixo/para o link; em 1600 sai correndo para a direita (volta ao sofá)
  const sai = smooth(1606, 1640, f);
  const hip: V3 = [X_TAG + 0.55 + 1.6 * sai * sai, 0.95 + 0.8 * D_MUNDO + 0.08 * Math.abs(Math.sin((f - 1606) * 0.25)) * sai, 0.55];
  const expr = linhaExpr(f, [[-9999, XP.entusiasmo], [1606, XP.feliz]]);
  let pose = linhaPose(f, [[-9999, EM_PE], [1600, EM_PE]]);
  if (sai > 0.01) {
    const ph = Math.sin((2 * Math.PI * f) / 22);
    pose = mixPose(pose, ph > 0 ? mixPose(P.emPe, P.passo, ph) : mixPose(P.emPe, P.passo2, -ph), clamp(sai * 3));
  }
  const kAp = smooth(1548, 1556, f) * (1 - smooth(1598, 1610, f));
  return { conj: "F", hip, expr, pose, visivel: sai < 0.98, apontaTela: kAp > 0.01 ? [760, 1560] : undefined, formaD: "dedo", sombra: true, t, luzTV: 0, maoD: undefined, andando: kAp };
};

// ------------------------------------------------------------------ batidas (para eventos-por-janela.txt)
export const BATIDAS: [number, string][] = [
  [0, "S01 TV brilhando com o Short 3D, corações subindo, gancho cheio, push-in"], [24, "S01 o Short da TV troca (novo objeto)"],
  [48, "S01 leva de corações + o Palito se inclina para frente"], [72, "S01 nova troca na TV + seta de curtida acende"],
  [96, "S01 contador de curtidas da TV dispara"], [111, "S01 T1 começa (arco por trás do sofá)"], [138, "S01 a câmera passa pelo ombro"],
  [162, "S01 o celular aparece nas mãos"], [173, "CORTE S02 Palito com o celular"], [180, "S02 T2 começa"], [198, "S02 scroll 1"],
  [234, "S02 scroll 2 + curtidas"], [267, "S02 scroll 3"], [288, "S02 sobrancelha levanta (confuso)"], [306, "S02 PARECE IMPOSSÍVEL?"],
  [345, "S02 cabeça inclinada, boca ondulada"], [370, "CORTE S03 cubo 3D sai da tela + texto 3D"], [380, "S03 T3 órbita"],
  [407, "S03 folha de roteiro + ROTEIRO"], [440, "S03 tesoura/timeline + EDIÇÃO"], [485, "S03 microfone + VOZ"],
  [515, "S03 os 4 ícones embolam"], [536, "S03 coça a cabeça + DIFÍCIL DEMAIS?"], [570, "S03 a câmera se aproxima da tela"],
  [613, "CORTE S04 mergulho na tela"], [642, "S04 a tela ocupa o quadro (passagem)"], [666, "S04 sai na fábrica, a bancada acende"],
  [702, "S04 bloco de prompt acende"], [723, "S04 quadros 3D voam e encaixam + COM IA"], [771, "S04 blocos de legenda"],
  [786, "S04 Palito aparece + SEM APARECER"], [828, "S04 forma de onda da voz"], [849, "S04 ondas de SFX + SEM SABER EDITAR"],
  [873, "S04 a esteira entrega o Short pronto; o Palito sorri"], [910, "CORTE S05 nome do produto em 3D"], [954, "S05 brilho ciano no nome"],
  [996, "S05 T5 travelling"], [1044, "S05 o Palito entra sorrindo"], [1072, "S05 cartão 1"], [1116, "S05 check menta"],
  [1162, "S05 cartão 2"], [1212, "S05 folhas de prompt empilham"], [1253, "S05 cartão 3"], [1290, "S05 Short sai do cartão 3"],
  [1332, "S05 cartão 4"], [1356, "S05 onda menta do microfone"], [1386, "S05 cartões alinhados, braços abertos"],
  [1414, "CORTE S06 cartões recuam"], [1455, "S06 etiqueta R$ 27 assenta (zoom-punch)"], [1467, "S06 POR SÓ R$ 27"],
  [1494, "S06 brilho dourado"], [1505, "S06 Palito arregala os olhos e sorri"], [1536, "S06 partículas douradas"],
  [1548, "CORTE S07 Palito aponta"], [1560, "S07 T6 a lente fecha"], [1563, "S07 etiqueta desliza para fora"], [1570, "S07 CLICA NO LINK"], [1606, "S07 o Palito corre de volta"],
  [1619, "S07 COMEÇA HOJE"], [1647, "S07 passa pela tela da TV"], [1662, "S07 sala, sofá e TV aparecem"], [1683, "S07 Palito sentado olhando a TV"],
  [1692, "S07 corações sobem + o Short da TV entra rolando"], [1722, "S07 TODO MUNDO TÁ VENDO volta"], [1752, "S07 enquadramento do quadro 0"],
];

export { clamp, smooth, mola, EASE_OBJ, EASE_CAM, lerp, mix3 };

// ------------------------------------------------------------------ posições puras dos textos 3D (usadas pela cena e pela validação)
/** cartão i no quadro f: posição, giro, escala e destaque */
export const posCartao = (i: number, f: number) => {
  const fb = fabrica(f);
  const k = fb.cartoes[i];
  const fimRow = new THREE.Vector3(X_CARTAO[i], Y_CARTAO + 0.05 * Math.sin(i * 2.1), 0.22 - 0.04 * i);
  const ini = new THREE.Vector3(X_CARTAO[i] - 0.5, 2.9, 0.9);
  const p = ini.lerp(fimRow, k);
  p.y += (GY - 0.47 - Y_CARTAO) * ct(f, 1290, 1394) * (1 - fb.alinha); // sobem junto com o recuo da câmera
  // na grade, a fila de cima sobe antes de andar para o lado (passa por cima da fila de baixo, sem cruzar texto)
  const g = GRADE[i];
  const ky = i < 2 ? smooth(1376, 1396, f) : fb.alinha;
  p.set(lerp(p.x, g[0], fb.alinha), lerp(p.y, g[1], ky), lerp(p.z, g[2], fb.alinha));
  // S06: os cartões abrem para os lados e para trás, deixando a etiqueta sozinha no centro
  p.add(new THREE.Vector3((i % 2 ? -1 : 1) * 1.7 * fb.recuam, -0.1 * fb.recuam, -0.9 * fb.recuam));
  const tilt = (1 - fb.alinha) * 0.08 * Math.sin(i * 1.7 + 1);
  const rot: V3 = [0, (1 - k) * Math.PI * 2 + 0.09 * (1 - fb.alinha) * (i % 2 ? -1 : 1), tilt];
  const dest = fb.destaque === i && fb.alinha < 0.5;
  const esc = (dest ? 1 : 0.9) * lerp(1, 0.86, fb.recuam);
  return { p: [p.x, p.y, p.z] as V3, rot, esc, k, dest, visivel: k > 0.001 };
};
export const posPlaca = (f: number) => {
  const fb = fabrica(f);
  // acompanha o travelling (fica inteira no quadro); 0,52 da escala: 1,2 m de largura cabem na lente a 3,7 m
  return { p: [XCAM(f) - 0.06, 1.98 + 0.3 * fb.placaSai, 0.1] as V3, esc: 0.52 * (0.9 + 0.1 * fb.placa) * (1 - fb.placaSai), visivel: f >= 910 && f < 1414 && fb.placa > 0.001 && fb.placaSai < 0.999 };
};
export const posTag = (f: number) => {
  const tq = tagQueda(f);
  // S07 (1562-1590): a etiqueta desliza para a esquerda e sai do quadro (abre espaço para a lente fechar)
  const sai = f >= 1548 ? EASE_OBJ(clamp((f - 1562) / 28)) : 0;
  return { p: [X_TAG - 2.4 * sai, 0.95 + 0.28 + tq.y, 0.42] as V3, rot: [-0.05, 0.12 + 0.3 * sai, tq.rot + 0.06] as V3, esc: 0.72, visivel: f >= 1430 && sai < 0.999, sai };
};
/** retângulo em px (projetado) de um plano de texto w x h com centro local c dentro de um objeto (p, rot, esc) */
export const retTexto3D = (cam: THREE.PerspectiveCamera, conj: Conj, p: V3, rot: V3, esc: number, c: V3, w: number, h: number) => {
  const M = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(esc, esc, esc));
  const xs: number[] = [], ys: number[] = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const v = new THREE.Vector3(c[0] + (sx * w) / 2, c[1] + (sy * h) / 2, c[2]).applyMatrix4(M);
    const r = projeta(cam, [v.x, v.y, v.z], conj);
    xs.push(r.x);
    ys.push(r.y);
  }
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
