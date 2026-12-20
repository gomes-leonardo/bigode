// Cérebro de vidro lilás (kit "pimenta"): dois hemisférios com giros e sulcos (ruído em crista), cerebelo com folhas,
// tronco encefálico e o nervo que desce até a garganta. O alarme acende laranja em rampa (nunca flash).
// Coordenadas locais: x para os lados, y para cima, z para a frente (testa em +z).
import * as THREE from "three";
import { clamp, fbm3, ruido3, smooth } from "./base";
import { grade, curva, tuboVar } from "./geo";
import { type Rig, matLinha, vidroDuplo } from "./materiais";

const hemisferio = (s: 1 | -1) => {
  const NU = 120;
  const NV = 90;
  return grade(NU, NV, (i, j) => {
    const th = (i / NU) * Math.PI * 2; // volta no plano horizontal
    const ph = (j / NV) * Math.PI; // de cima (0) para baixo (PI)
    let x = Math.sin(ph) * Math.cos(th);
    let y = Math.cos(ph);
    let z = Math.sin(ph) * Math.sin(th);
    // forma: mais longo atrás, base achatada, lobo temporal saliente embaixo na frente
    const rx = 0.5;
    const ry = 0.6;
    const rz = z > 0 ? 0.92 : 1.0;
    x *= rx;
    y *= ry;
    z *= rz;
    if (y < -0.12) y = -0.12 + (y + 0.12) * 0.55;
    const temporal = Math.exp(-Math.pow((z - 0.25) / 0.35, 2) - Math.pow((y + 0.22) / 0.16, 2)) * 0.07;
    x += Math.sign(x || 1) * temporal;
    // face medial achatada (fissura longitudinal)
    if (x < -0.33) x = -0.33 + (x + 0.33) * 0.3;
    let p = new THREE.Vector3(x + 0.36, y + 0.05, z);
    // giros: sulcos finos onde o ruído cruza zero (crista), mais fortes em cima e dos lados
    const n = ruido3(p.x * 3.3 + 11, p.y * 3.3, p.z * 3.3);
    const n2 = ruido3(p.x * 6.8, p.y * 6.8 + 5, p.z * 6.8);
    const sulco = Math.pow(1 - Math.abs(n), 6) * 0.06 + Math.pow(1 - Math.abs(n2), 8) * 0.025;
    const medial = smooth(-0.2, 0.05, x + 0.36 - 0.36);
    const len = p.clone().sub(new THREE.Vector3(0.36, 0.05, 0)).length();
    const dir = p.clone().sub(new THREE.Vector3(0.36, 0.05, 0)).normalize();
    p = new THREE.Vector3(0.36, 0.05, 0).add(dir.multiplyScalar(len - sulco * (0.4 + 0.6 * medial)));
    p.x *= s;
    return { p, ao: 1 - sulco * 6 };
  }, s > 0);
};

const cerebelo = () => {
  const NU = 70;
  const NV = 40;
  return grade(NU, NV, (i, j) => {
    const th = (i / NU) * Math.PI * 2;
    const ph = (j / NV) * Math.PI;
    let x = Math.sin(ph) * Math.cos(th) * 0.6;
    let y = Math.cos(ph) * 0.26;
    let z = Math.sin(ph) * Math.sin(th) * 0.34;
    const folha = 0.5 + 0.5 * Math.sin(y * 70);
    const k = 1 - 0.035 * folha / Math.max(0.2, Math.hypot(x / 0.6, y / 0.26, z / 0.34));
    x *= k;
    y *= k;
    z *= k;
    return { p: new THREE.Vector3(x, y - 0.42, z - 0.55), ao: 1 - 0.3 * folha };
  }, true);
};

export type Cerebro = {
  grupo: THREE.Group;
  mats: { frente: THREE.ShaderMaterial; costas: THREE.ShaderMaterial; cereF: THREE.ShaderMaterial; tronco: THREE.ShaderMaterial };
  nervo: THREE.Mesh;
  nervoMat: THREE.ShaderMaterial;
  alarme: (k: number) => void;
  /** ponto de chegada do nervo no tronco (local) */
  topoNervo: THREE.Vector3;
};

/** cérebro; `nervoAte` é o ponto (local) onde o nervo termina embaixo (garganta/laringe) */
export const criaCerebro = (rig: Rig, nervoAte: THREE.Vector3): Cerebro => {
  const grupo = new THREE.Group();
  const vid = vidroDuplo(rig, { alb: "#B9A2FF", aCentro: 0.17, aBorda: 0.8, fresPow: 2.2, refl: 1.15, rim: "#E6DCFF", rimK: 0.5, frost: 0.2, emis: "#FF6A2A", emisK: 0, luz: 1.15 }, 0.65);
  for (const s of [1, -1] as const) {
    const g = hemisferio(s);
    const c = new THREE.Mesh(g, vid.costas);
    c.renderOrder = 10;
    const f = new THREE.Mesh(g, vid.frente);
    f.renderOrder = 14;
    grupo.add(c, f);
  }
  const vc = vidroDuplo(rig, { alb: "#A88EF2", aCentro: 0.2, aBorda: 0.8, fresPow: 2.2, refl: 1.0, rim: "#E6DCFF", rimK: 0.45, frost: 0.2, emis: "#FF6A2A", emisK: 0 }, 0.65);
  const gc = cerebelo();
  const cc = new THREE.Mesh(gc, vc.costas);
  cc.renderOrder = 9;
  const cf = new THREE.Mesh(gc, vc.frente);
  cf.renderOrder = 13;
  grupo.add(cc, cf);
  // tronco encefálico (tubo que afina) e o nervo até a garganta
  const tronco = curva([[0, -0.15, -0.18], [0, -0.55, -0.24], [0, -0.95, -0.2], [0, -1.25, -0.12]]);
  const vt = vidroDuplo(rig, { alb: "#A991F0", aCentro: 0.22, aBorda: 0.8, fresPow: 2, refl: 0.9, rim: "#E6DCFF", rimK: 0.4, frost: 0.15, emis: "#FF6A2A", emisK: 0 }, 0.6);
  const gt = tuboVar({ curva: tronco, nT: 40, nR: 24, raio: (t) => 0.17 - 0.06 * t });
  const tc = new THREE.Mesh(gt, vt.costas);
  tc.renderOrder = 8;
  const tf = new THREE.Mesh(gt, vt.frente);
  tf.renderOrder = 12;
  grupo.add(tc, tf);

  const topoNervo = new THREE.Vector3(0, -1.2, -0.12);
  const meio = topoNervo.clone().lerp(nervoAte, 0.5).add(new THREE.Vector3(0.25, 0, 0.35));
  const nervoCurva = new THREE.CatmullRomCurve3([topoNervo.clone().add(new THREE.Vector3(0, 0.9, -0.1)), topoNervo, meio, nervoAte.clone()], false, "catmullrom", 0.5);
  const nervoMat = matLinha({ cor: "#FFB48A", corK: 0.55, base: 0.5, pulsoCor: "#FF6A2A", pulsoK: 3.2, larg: 0.045 });
  const nervo = new THREE.Mesh(new THREE.TubeGeometry(nervoCurva, 160, 0.022, 8, false), nervoMat);
  nervo.renderOrder = 30;
  grupo.add(nervo);

  const alarme = (k: number) => {
    const e = clamp(k);
    vid.frente.uniforms.uEmisK.value = 1.25 * e;
    vid.costas.uniforms.uEmisK.value = 0.7 * e;
    vc.frente.uniforms.uEmisK.value = 0.9 * e;
    vt.frente.uniforms.uEmisK.value = 0.9 * e;
  };
  void fbm3;
  return { grupo, mats: { frente: vid.frente, costas: vid.costas, cereF: vc.frente, tronco: vt.frente }, nervo, nervoMat, alarme, topoNervo };
};
