// Cena 3D do Short da pimenta: um único ThreeCanvas com os quatro cenários (P pimenta, H cabeça, G garganta,
// C cérebro + laringe), cada um num lugar do mundo; só o cenário do plano atual fica visível. Câmera, efeitos e
// batidas saem de linha.ts (função pura do quadro).
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { criaCenaPimenta } from "../../../kit/pimenta/cenaPimenta";
import { criaCabeca } from "../../../kit/pimenta/cabeca";
import { criaGarganta, atualizaGotasGarganta, pontoParede } from "../../../kit/pimenta/garganta";
import { criaLaringe, poeGotasLaringe } from "../../../kit/pimenta/laringe";
import { criaCerebro } from "../../../kit/pimenta/cerebro";
import { criaFundo, criaRig, criaVaporLente, criaVinheta } from "../../../kit/pimenta/materiais";
import { linear, tremida } from "../../../kit/pimenta/base";
import { type Cam, type Conj, LAR_C, OFFSET, camera, clamp, estadoPimenta, lerp, mola, pulso, smooth, vaporLente, EASE_OBJ } from "./linha";

const rigAnatomia = () =>
  criaRig({
    key: [-0.5, 0.75, 0.45], keyCor: "#EEF2FF", keyK: 1.25,
    fill: [0.6, 0.2, 0.7], fillCor: "#C9D6FF", fillK: 0.35,
    rim: [0.3, 0.4, -0.9], rimCor: "#FFE6F0", rimK: 1.1,
    amb: "#2A3766", ambK: 0.38,
    chao: "#0B1024", chaoK: 0.35, ceu: "#3D4C7C", ceuK: 0.55,
    caixas: [
      { dir: [-0.8, 0.2, 0.55], tan: [0, 1, 0], w: 0.11, h: 1.2, suave: 0.06, cor: "#FFFFFF", k: 2.6 },
      { dir: [0.1, 0.95, 0.3], tan: [1, 0, 0], w: 1.0, h: 0.12, suave: 0.06, cor: "#FFFFFF", k: 2.2 },
      { dir: [0.75, 0.3, 0.6], tan: [0, 1, 0], w: 0.08, h: 1.0, suave: 0.05, cor: "#E4ECFF", k: 2.0 },
      { dir: [0.0, 0.3, 1.0], tan: [1, 0, 0], w: 0.5, h: 0.35, suave: 0.22, cor: "#FFFFFF", k: 0.7 },
    ],
  });

const ALB_NUCLEO = linear("#FFE0C8");
const ALB_LARANJA = linear("#FF6A2A");

const fundoNavy = () => criaFundo({ base: "#0E1630", baseK: 0.95, halo: "#3B55A8", haloK: 0.16, haloDir: [0.1, 0.15, -1], haloLarg: 0.55, topo: "#0B1024", topoK: 0.9 });

type Mundo = ReturnType<typeof criaMundo>;
const criaMundo = () => {
  const raiz = new THREE.Group();
  // P: estúdio da pimenta
  const P = criaCenaPimenta();
  raiz.add(P.raiz);
  // H: cabeça
  const rigH = rigAnatomia();
  const H = criaCabeca(rigH);
  const gH = new THREE.Group();
  gH.position.set(...OFFSET.H);
  gH.add(fundoNavy().mesh, H.grupo);
  raiz.add(gH);
  // G: garganta e sensores
  const rigG = rigAnatomia();
  const G = criaGarganta(rigG, { quedaIni: 284, quedaIni2: 342 });
  const gG = new THREE.Group();
  gG.position.set(...OFFSET.G);
  const fG = fundoNavy();
  gG.add(fG.mesh, G.grupo);
  raiz.add(gG);
  // C: cérebro em cima, laringe embaixo à direita (mesmo mundo: a câmera desce de um para o outro)
  const rigC = rigAnatomia();
  const L = criaLaringe(rigC);
  L.grupo.position.set(...LAR_C.pos);
  L.grupo.scale.setScalar(LAR_C.esc);
  const gC = new THREE.Group();
  gC.position.set(...OFFSET.C);
  gC.add(fundoNavy().mesh, L.grupo);
  // fim do nervo: parede esquerda da laringe, na altura das pregas (em coordenadas do cérebro = do conjunto C)
  const nervoAte = new THREE.Vector3(-0.5, 0.02, -0.1).multiplyScalar(LAR_C.esc).add(new THREE.Vector3(...LAR_C.pos));
  const B = criaCerebro(rigC, nervoAte);
  gC.add(B.grupo);
  raiz.add(gC);
  // tela inteira: vapor na lente e vinheta
  const lente = criaVaporLente();
  const vin = criaVinheta(0.5);
  raiz.add(lente.mesh, vin.mesh);
  const conj: Record<Conj, THREE.Object3D> = { P: P.raiz, H: gH, G: gG, C: gC };
  return { raiz, P, H, G, L, B, conj, lente, vin, gG };
};

const posCam = (c: Cam) => {
  const az = (c.az * Math.PI) / 180;
  const el = (c.el * Math.PI) / 180;
  const o = OFFSET[c.conj];
  const alvo = new THREE.Vector3(c.alvo[0] + o[0], c.alvo[1] + o[1], c.alvo[2] + o[2]);
  const pos = alvo.clone().add(new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(c.d));
  return { pos, alvo, up: new THREE.Vector3(...c.up).normalize() };
};

/** aplica o quadro f em todos os objetos (sem estado: tudo recalculado a partir de f) */
export const aplicaQuadro = (m: Mundo, f: number, cam: THREE.PerspectiveCamera) => {
  const c = camera(f);
  for (const k of Object.keys(m.conj) as Conj[]) m.conj[k].visible = k === c.conj;
  const { pos, alvo, up } = posCam(c);
  cam.position.copy(pos);
  cam.up.copy(up);
  cam.lookAt(alvo);
  cam.fov = c.fov;
  cam.near = 0.02;
  cam.far = 300;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);

  const vl = vaporLente(f);
  m.lente.mat.uniforms.uCobre.value = vl.cobre;
  m.lente.mat.uniforms.uAbre.value = vl.abre;
  m.lente.mat.uniforms.uT.value = f;

  // ---------------- P (S01 e S10)
  if (c.conj === "P") m.P.atualiza(estadoPimenta(f));

  // ---------------- H (S02 e S09)
  if (c.conj === "H") {
    const H = m.H;
    const s09 = f >= 1195;
    // fita de vapor entrando pelo nariz até a garganta
    const rev = s09 ? 0.55 * smooth(1249, 1276, f) + 0.45 * smooth(1276, 1298, f) : 0.6 * smooth(212, 238, f) + 0.4 * smooth(238, 256, f);
    H.vapor.mat.uniforms.uRevela.value = rev;
    H.vapor.mat.uniforms.uIni.value = s09 ? 0.0 : 0.0;
    const pv = s09 ? pulso(f, 1262, 1300, 0, 1) : pulso(f, 222, 258, 0, 1);
    H.vapor.mat.uniforms.uPulsos.value.set(pv, pv - 0.3, -9, -9);
    H.vapor.mat.uniforms.uOpac.value = rev > 0 ? 1 - (s09 ? smooth(1310, 1324, f) * 0.3 : 0) : 0;
    H.vaporPart.u.uRev.value = rev;
    H.vaporPart.u.uVis.value = rev > 0 ? 1 : 0;
    H.vaporPart.mat.uniforms.uT.value = f;
    // calor na garganta quando o vapor chega
    const calor = s09 ? smooth(1272, 1284, f) : smooth(236, 248, f);
    const sp = H.mats.viasF.uniforms.uSpots.value as THREE.Vector4[];
    const spC = H.mats.viasC.uniforms.uSpots.value as THREE.Vector4[];
    const pts: [number, number, number][] = [[0.16, -0.12, -0.08], [0.15, -0.33, -0.09], [0.1, -0.55, -0.08], [0.06, 0.02, -0.08]];
    pts.forEach((p, i) => {
      sp[i].set(p[0], p[1], p[2], calor * 0.9);
      spC[i].set(p[0], p[1], p[2], calor * 0.5);
    });
    H.mats.viasF.uniforms.uVeu.value = 1.3 * calor;
    H.mats.viasC.uniforms.uVeu.value = 0.8 * calor;
    // pedaço de pimenta: entra pela boca (mordida em 182) e fica dentro; some no fim do plano
    const ent = EASE_OBJ(clamp((f - 166) / 18));
    const morde = mola(f, 182, 20, 0.45);
    const fora = new THREE.Vector3(-1.45, -0.18, 0.12);
    const dentro = new THREE.Vector3(-0.5, -0.22, -0.02);
    const pp = fora.clone().lerp(dentro, ent);
    H.pedaco.position.copy(pp);
    const sq = 1 - 0.18 * Math.sin(Math.min(1, morde) * Math.PI);
    const vis = s09 ? 0 : smooth(158, 168, f) * (1 - smooth(244, 260, f));
    H.pedaco.scale.set(vis * (1 + 0.1 * (1 - sq)), vis * sq, vis);
    H.pedaco.visible = vis > 0.001;
    H.pedaco.rotation.set(0.4 + 0.5 * ent, 0.3 - 0.4 * ent, -0.2);
    // contorno menta da boca vazia (S09)
    const cont = s09 ? EASE_OBJ(clamp((f - 1222) / 22)) : 0;
    H.contorno.mat.uniforms.uRevela.value = cont;
    H.contorno.mat.uniforms.uOpac.value = s09 ? 1 - 0.6 * smooth(1300, 1324, f) : 0;
    // a porta das pregas fecha por um instante (S09, 1300)
    const fecha = s09 ? smooth(1294, 1302, f) * (1 - smooth(1310, 1322, f)) : smooth(240, 250, f) * (1 - smooth(252, 262, f)) * 0.6;
    H.porta.rotation.z = lerp(-1.2, 0, fecha);
  }

  // ---------------- G (fim do S01, S03, S04)
  if (c.conj === "G") {
    const G = m.G;
    const s03 = f >= 263 && f < 420;
    const esc = s03 ? 0.8 + 0.2 * mola(f, 266, 30, 0.55) : 1;
    m.gG.scale.setScalar(1);
    G.grupo.scale.setScalar(esc);
    atualizaGotasGarganta(G, f, 1);
    G.mats.paredeF.uniforms.uVeu.value = 0.55 * smooth(395, 407, f);
    G.mats.paredeC.uniforms.uVeu.value = 0.3 * smooth(395, 407, f);
    // sensores (S04): crescem no corte de 420, gotas escorrem até eles (444), acendem um a um (492)
    const s04 = f >= 420;
    G.escalaSensores(s04 ? 0.45 + 0.55 * mola(f, 420, 26, 0.5) : 1);
    const m4 = new THREE.Matrix4();
    G.rolam.forEach((r, k) => {
      const t = EASE_OBJ(clamp((f - 428 - 3 * k) / 18));
      const p = r.de.clone().lerp(r.ate, t);
      const s = s04 ? 0.04 * (1 - 0.35 * smooth(0.85, 1, t)) * (1 - smooth(470, 500, f) * 0.3) : 0;
      m4.compose(p, new THREE.Quaternion(), new THREE.Vector3(s, s * (1 + 0.5 * (t > 0 && t < 1 ? 1 : 0)), s));
      G.rolaMesh.setMatrixAt(k, m4);
    });
    G.rolaMesh.instanceMatrix.needsUpdate = true;
    G.nucleosMats.forEach((mat, k) => {
      const ac = s04 ? smooth(486 + 5 * k, 496 + 5 * k, f) : 0;
      mat.uniforms.uEmis.value.set(1, 0.144, 0.023).multiplyScalar(1.1 * ac);
      (mat.uniforms.uAlb.value as THREE.Vector3).copy(ALB_NUCLEO).lerp(ALB_LARANJA, ac);
    });
    G.fibras.forEach((fb, k) => {
      const p1 = pulso(f, 515 + 2 * k, 533 + 2 * k, 0, 1);
      const p2 = pulso(f, 532 + 2 * k, 550 + 2 * k, 0, 1);
      fb.mat.uniforms.uPulsos.value.set(p1, p2, -9, -9);
      fb.mat.uniforms.uAcende.value = 0.9 * smooth(519, 531, f);
    });
    G.feixe.mat.uniforms.uPulsos.value.set(pulso(f, 538, 562, 0, 1), pulso(f, 548, 572, 0, 1), -9, -9);
    G.feixe.mat.uniforms.uAcende.value = 0.9 * smooth(540, 552, f);
    void pontoParede;
  }

  // ---------------- C (S05 a S08)
  if (c.conj === "C") {
    const B = m.B;
    const L = m.L;
    const s05 = f < 750;
    B.grupo.scale.setScalar(s05 ? 0.72 + 0.28 * mola(f, 563, 30, 0.55) : 1);
    // alarme laranja do cérebro: duas piscadas em rampa (8-12 quadros), nunca flash
    const al = s05 ? smooth(643, 653, f) * (1 - smooth(655, 667, f)) + smooth(667, 677, f) * (1 - smooth(682, 696, f)) * 0.9 + 0.25 * smooth(696, 712, f) * (1 - smooth(735, 749, f)) : 0;
    B.alarme(al);
    // pulsos no nervo: chegam ao cérebro (588) e um volta para a garganta (729)
    const subida = pulso(f, 568, 592, 1, 0.22);
    const subida2 = pulso(f, 578, 602, 1, 0.22);
    const volta = pulso(f, 729, 760, 0.22, 1);
    const chega = pulso(f, 764, 782, 0.6, 1);
    B.nervoMat.uniforms.uPulsos.value.set(s05 ? subida : chega, s05 ? subida2 : -9, s05 ? volta : -9, -9);
    B.nervoMat.uniforms.uAcende.value = 0.4 * smooth(588, 600, f);
    // a laringe aparece ao lado do cérebro em 674 (com calor) e segue nos planos seguintes
    const apar = s05 ? EASE_OBJ(clamp((f - 674) / 16)) : 1;
    const escL = LAR_C.esc * (s05 ? 0.86 + 0.14 * mola(f, 674, 24, 0.55) : 1);
    L.grupo.scale.setScalar(escL);
    for (const mat of Object.values(L.mats)) mat.uniforms.uOpac.value = apar;
    L.gotasMat.uniforms.uOpac.value = apar;
    const calor = s05 ? smooth(680, 692, f) : 1 - smooth(752, 800, f);
    L.mats.paredeF.uniforms.uFaixa.value.w = 1.3 * calor;
    L.mats.paredeC.uniforms.uFaixa.value.w = 0.7 * calor;
    // pregas: aberta (V) -> aproxima (808) -> FECHA (832) -> selada -> bate de novo (889) -> fechada; tosse abre (1101)
    let fe = 0;
    if (f < 808) fe = 0;
    else if (f < 822) fe = 0.3 * smooth(808, 822, f);
    else if (f < 834) fe = 0.3 + 0.7 * EASE_OBJ((f - 822) / 10);
    else if (f < 874) fe = 1;
    else if (f < 884) fe = 1 - 0.32 * smooth(874, 884, f);
    else if (f < 892) fe = 0.68 + 0.32 * EASE_OBJ((f - 884) / 6);
    else if (f < 1101) fe = 1;
    else fe = 1 - EASE_OBJ(clamp((f - 1101) / 9));
    L.fecha(fe);
    // linhas coral de impacto (fechamento 832 e batida 889): rampa curta, somem em 12+ quadros
    L.linhas.mat.uniforms.uOpac.value = smooth(830, 838, f) * (1 - smooth(846, 864, f));
    L.linhas2.mat.uniforms.uOpac.value = smooth(887, 895, f) * (1 - smooth(902, 920, f));
    L.linhas.mat.uniforms.uRevela.value = 1;
    L.linhas2.mat.uniforms.uRevela.value = 1;
    // tremida do objeto (925)
    const tr = tremida(f, 925, 0.012, 34, 5);
    L.grupo.position.set(LAR_C.pos[0] + tr, LAR_C.pos[1], LAR_C.pos[2] + tr * 0.5);
    L.grupo.rotation.z = tremida(f, 925, 0.02, 34, 4);
    // ar azul-céu (S07/S08)
    const u = L.ar.u;
    u.uVis.value = smooth(978, 990, f);
    u.uFluxo.value = smooth(984, 1011, f);
    u.uTrava.value = smooth(1008, 1016, f);
    u.uGiro.value = smooth(1030, 1060, f);
    u.uPressao.value = smooth(1077, 1101, f) * (1 - smooth(1101, 1120, f));
    u.uRajada.value = clamp((f - 1101) / 80);
    L.ar.mat.uniforms.uT.value = f;
    // gotinhas de capsaicina no vestíbulo: arrancadas pela rajada (1160-1195)
    poeGotasLaringe(L, smooth(1158, 1192, f), 1);
  }
};

export const Cena3D: React.FC<{ f: number }> = ({ f }) => {
  const mundo = useMemo(() => criaMundo(), []);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  aplicaQuadro(mundo, f, camera);
  React.useLayoutEffect(() => {
    aplicaQuadro(mundo, f, camera);
  });
  return <primitive object={mundo.raiz} />;
};

export { criaMundo };
export type { Mundo };
