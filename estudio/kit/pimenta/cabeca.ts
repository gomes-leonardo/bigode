// Cabeça de vidro em corte sagital (kit "pimenta"): metade de trás (z <= 0) de uma cabeça estilizada (perfil com testa,
// nariz, lábios e queixo), vias em meia-cana de vidro rosa (cavidade nasal, boca, faringe, laringe, traqueia, esôfago),
// língua, palato, epiglote, um cérebro lilás discreto, a "porta" das pregas vocais, a fita de vapor que entra pelo nariz,
// o pedaço de pimenta da mordida e o contorno menta da boca. Coordenadas: rosto para -x, y para cima, câmera em +z.
import * as THREE from "three";
import { clamp, linear, ruido3, smooth } from "./base";
import { curva, grade, monotona, tuboVar } from "./geo";
import { type Rig, criaParticulas, matLinha, matVidro, vidroDuplo } from "./materiais";
import { criaPedaco } from "./pimenta";

const xFrente = monotona([
  [-1.75, -0.26], [-1.0, -0.28], [-0.8, -0.3], [-0.71, -0.42], [-0.66, -0.62], [-0.6, -0.76], [-0.5, -0.8], [-0.39, -0.75], [-0.31, -0.83],
  [-0.255, -0.76], [-0.2, -0.85], [-0.14, -0.84], [-0.07, -0.8], [-0.035, -0.83], [0.0, -0.95], [0.05, -1.0], [0.15, -0.93], [0.3, -0.82],
  [0.42, -0.765], [0.5, -0.8], [0.7, -0.78], [0.95, -0.68], [1.12, -0.45], [1.22, -0.2], [1.265, 0.02],
]);
const xRosto = monotona([
  [-1.75, -0.26], [-1.0, -0.28], [-0.8, -0.3], [-0.71, -0.42], [-0.62, -0.62], [-0.5, -0.71], [-0.3, -0.75], [0.0, -0.77], [0.42, -0.765],
  [0.5, -0.8], [0.7, -0.78], [0.95, -0.68], [1.12, -0.45], [1.22, -0.2], [1.265, 0.02],
]);
const xTras = monotona([
  [-1.75, 0.45], [-1.0, 0.45], [-0.6, 0.48], [-0.3, 0.56], [-0.05, 0.72], [0.2, 0.89], [0.55, 0.98], [0.9, 0.88], [1.12, 0.6], [1.22, 0.3], [1.265, 0.04],
]);
const largura = monotona([
  [-1.75, 0.42], [-1.0, 0.4], [-0.7, 0.43], [-0.5, 0.5], [-0.2, 0.62], [0.1, 0.71], [0.5, 0.74], [0.9, 0.68], [1.1, 0.5], [1.2, 0.3], [1.265, 0.0],
]);
const sigmaRosto = (y: number) => (y > -0.05 ? 0.11 : y > -0.42 ? 0.2 : 0.32);

export const CAB = { yTopo: 1.265, yBase: -1.75 };

const casca = () => {
  const NY = 230;
  const NF = 64;
  return grade(NF, NY, (i, j) => {
    const u = j / NY;
    const yy = CAB.yBase + (CAB.yTopo - CAB.yBase) * (1 - Math.pow(1 - u, 1.7));
    const phi = Math.PI * (i / NF);
    const xf = xRosto(yy);
    const xb = xTras(yy);
    const w = largura(yy);
    const xm = (xf + xb) / 2;
    const a = (xb - xf) / 2;
    const n = 2.3;
    const c = Math.cos(phi);
    const s = Math.sin(phi);
    let x = xm - a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    const z = -w * Math.pow(Math.abs(s), 2 / n);
    const prot = xFrente(yy) - xf;
    x += prot * Math.exp(-Math.pow(z / sigmaRosto(yy), 2));
    return { p: new THREE.Vector3(x, yy, z), ao: 1 };
  });
};

const meiaCana = (pts: number[][], raio: [number, number][], nT = 80, nR = 18) =>
  tuboVar({ curva: curva(pts), nT, nR, raio: monotona(raio), th0: Math.PI, th1: Math.PI * 2, plano: true });

export type Cabeca = {
  grupo: THREE.Group;
  mats: Record<string, THREE.ShaderMaterial>;
  vapor: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; curva: THREE.CatmullRomCurve3 };
  vaporPart: ReturnType<typeof criaParticulas> & { u: Record<string, { value: number }> };
  pedaco: THREE.Group;
  contorno: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial };
  porta: THREE.Group;
  brilhoGarganta: THREE.ShaderMaterial;
  pontos: Record<string, THREE.Vector3>;
};

export const criaCabeca = (rig: Rig): Cabeca => {
  const grupo = new THREE.Group();
  // casca de vidro claro
  const vc = vidroDuplo(rig, { alb: "#E4ECF4", aCentro: 0.04, aBorda: 0.62, fresPow: 2.6, refl: 1.2, rim: "#F2F6FF", rimK: 0.55, frost: 0.12, luz: 0.9 }, 0.55);
  const gc = casca();
  const cc = new THREE.Mesh(gc, vc.costas);
  cc.renderOrder = 5;
  const cf = new THREE.Mesh(gc, vc.frente);
  cf.renderOrder = 40;
  grupo.add(cc, cf);
  // borda do corte: contorno do perfil (linha clara fina no plano z = 0)
  const perfil: THREE.Vector3[] = [];
  for (let k = 0; k <= 120; k++) {
    const y = CAB.yBase + (CAB.yTopo - CAB.yBase) * (k / 120);
    perfil.push(new THREE.Vector3(xFrente(y), y, 0.002));
  }
  for (let k = 120; k >= 0; k--) {
    const y = CAB.yBase + (CAB.yTopo - CAB.yBase) * (k / 120);
    perfil.push(new THREE.Vector3(xTras(y), y, 0.002));
  }
  const mPerfil = matLinha({ cor: "#EAF2FF", corK: 0.55, base: 1, larg: 0.1 });
  const linhaPerfil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(perfil), 600, 0.008, 6, false), mPerfil);
  linhaPerfil.renderOrder = 41;
  grupo.add(linhaPerfil);

  // cérebro lilás discreto dentro do crânio
  const vb = vidroDuplo(rig, { alb: "#B9A2FF", aCentro: 0.07, aBorda: 0.45, fresPow: 2.2, refl: 0.7, rim: "#E6DCFF", rimK: 0.3, frost: 0.2, luz: 1.0 }, 0.6);
  const gb = grade(70, 50, (i, j) => {
    const th = Math.PI + Math.PI * (i / 70);
    const ph = Math.PI * (j / 50);
    let p = new THREE.Vector3(Math.sin(ph) * Math.cos(th) * 0.74, Math.cos(ph) * 0.44, Math.sin(ph) * Math.sin(th) * 0.58);
    if (p.y < -0.1) p.y = -0.1 + (p.y + 0.1) * 0.5;
    const n = ruido3(p.x * 4 + 3, p.y * 4, p.z * 4);
    p = p.multiplyScalar(1 - 0.05 * Math.pow(1 - Math.abs(n), 6));
    return { p: p.add(new THREE.Vector3(0.12, 0.68, 0)) };
  }, true);
  const bc = new THREE.Mesh(gb, vb.costas);
  bc.renderOrder = 6;
  const bf = new THREE.Mesh(gb, vb.frente);
  bf.renderOrder = 7;
  grupo.add(bc, bf);

  // vias (meia-cana rosa)
  const vr = vidroDuplo(rig, { alb: "#F3A1B8", aCentro: 0.2, aBorda: 0.8, fresPow: 2, refl: 1.0, rim: "#FFD9E4", rimK: 0.45, frost: 0.15, luz: 1.15, spots: true, spotCor: "#FF6A2A" }, 0.6);
  const vias = [
    // cavidade nasal
    meiaCana([[-0.84, -0.03], [-0.62, 0.05], [-0.32, 0.1], [-0.05, 0.09], [0.13, 0.03]], [[0, 0.045], [0.25, 0.1], [0.6, 0.12], [1, 0.11]]),
    // boca (espaço entre língua e palato)
    meiaCana([[-0.74, -0.25], [-0.5, -0.2], [-0.2, -0.18], [0.02, -0.22], [0.13, -0.3]], [[0, 0.04], [0.2, 0.075], [0.7, 0.08], [1, 0.09]]),
    // faringe -> laringe -> traqueia
    meiaCana([[0.14, 0.13], [0.18, -0.08], [0.16, -0.34], [0.1, -0.58], [0.02, -0.78], [-0.04, -1.05], [-0.07, -1.4], [-0.08, -1.76]], [[0, 0.1], [0.2, 0.125], [0.42, 0.115], [0.55, 0.1], [0.65, 0.085], [1, 0.085]], 120),
  ];
  for (const g of vias) {
    const c = new THREE.Mesh(g, vr.costas);
    c.renderOrder = 20;
    const f = new THREE.Mesh(g, vr.frente);
    f.renderOrder = 24;
    grupo.add(c, f);
  }
  // esôfago (atrás da traqueia, mais discreto)
  const ve = matVidro(rig, { alb: "#E7A3B6", aCentro: 0.08, aBorda: 0.45, fresPow: 2, refl: 0.6, rim: "#FFD9E4", rimK: 0.25, frost: 0.2, duplo: true });
  const ges = meiaCana([[0.16, -0.55], [0.19, -0.9], [0.18, -1.3], [0.17, -1.76]], [[0, 0.04], [0.3, 0.055], [1, 0.055]], 60, 12);
  const mes = new THREE.Mesh(ges, ve);
  mes.renderOrder = 18;
  grupo.add(mes);
  // língua (meio-domo rosa mais denso), palato e epiglote
  const vl = vidroDuplo(rig, { alb: "#FF9DB8", aCentro: 0.3, aBorda: 0.85, fresPow: 1.8, refl: 1.1, rim: "#FFE0E8", rimK: 0.45, frost: 0.08, luz: 1.2 }, 0.7);
  const gl = grade(48, 30, (i, j) => {
    const th = Math.PI + Math.PI * (i / 48);
    const ph = Math.PI * (j / 30);
    let x = Math.sin(ph) * Math.cos(th);
    let y = Math.cos(ph);
    const z = Math.sin(ph) * Math.sin(th) * 0.3;
    x *= 0.42;
    y = y > 0 ? y * 0.12 : y * 0.1;
    // raiz da língua desce em direção à faringe
    const atras = smooth(0.05, 0.42, x);
    const p = new THREE.Vector3(x - 0.3, y - 0.33 - 0.12 * atras * atras, z);
    p.x += 0.03 * Math.sin(y * 8);
    return { p };
  }, true);
  const lc = new THREE.Mesh(gl, vl.costas);
  lc.renderOrder = 21;
  const lf = new THREE.Mesh(gl, vl.frente);
  lf.renderOrder = 25;
  grupo.add(lc, lf);
  const mPal = matVidro(rig, { alb: "#F7B5C8", aCentro: 0.35, aBorda: 0.8, fresPow: 1.8, refl: 0.8, rim: "#FFE3EA", rimK: 0.35, frost: 0.1, duplo: true });
  const palato = tuboVar({ curva: curva([[-0.7, -0.11], [-0.35, -0.085], [-0.02, -0.1], [0.08, -0.17], [0.1, -0.23]]), nT: 50, nR: 10, raio: monotona([[0, 0.02], [0.6, 0.026], [0.85, 0.03], [1, 0.012]]), th0: Math.PI, th1: Math.PI * 2, plano: true });
  const epi = tuboVar({ curva: curva([[0.06, -0.62], [0.09, -0.52], [0.13, -0.45]]), nT: 20, nR: 8, raio: monotona([[0, 0.012], [0.5, 0.02], [1, 0.01]]), th0: Math.PI, th1: Math.PI * 2, plano: true });
  for (const g of [palato, epi]) {
    const m = new THREE.Mesh(g, mPal);
    m.renderOrder = 26;
    grupo.add(m);
  }
  // a "porta" das pregas vocais (vista de lado): uma lâmina que atravessa a laringe quando fecha
  const porta = new THREE.Group();
  const mPorta = matVidro(rig, { alb: "#FF8FAE", aCentro: 0.6, aBorda: 0.9, fresPow: 1.5, refl: 0.9, rim: "#FFE0E8", rimK: 0.4, frost: 0.05, luz: 1.3, duplo: true });
  const lam = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.028, 0.12), mPorta);
  lam.position.x = 0.085;
  lam.renderOrder = 27;
  porta.add(lam);
  porta.position.set(-0.07, -0.79, -0.06);
  grupo.add(porta);

  // fita de vapor: do ar na frente do nariz, entra pela narina, atravessa a cavidade nasal e desce até a garganta
  const caminho = curva([
    [-1.75, -0.32, 0.16], [-1.3, -0.12, 0.1], [-0.98, -0.04, 0.04], [-0.84, -0.02, -0.02], [-0.6, 0.06, -0.04], [-0.3, 0.1, -0.04], [-0.04, 0.08, -0.04],
    [0.14, 0.0, -0.04], [0.17, -0.25, -0.04], [0.13, -0.52, -0.04], [0.05, -0.72, -0.04], [0.0, -0.8, -0.04],
  ]);
  const mVap = matLinha({ cor: "#FF6A2A", corK: 1.0, base: 0.9, pulsoCor: "#FFB070", pulsoK: 1.3, larg: 0.05 });
  const fita = new THREE.Mesh(new THREE.TubeGeometry(caminho, 260, 0.018, 8, false), mVap);
  fita.renderOrder = 60;
  grupo.add(fita);
  // nuvenzinhas ao longo do caminho (só até onde a fita chegou)
  const pts = caminho.getSpacedPoints(15);
  const vpU: Record<string, { value: unknown }> = {
    uRev: { value: 0 },
    uVis: { value: 0 },
    uCam: { value: pts },
    uCor: { value: linear("#FF6A2A") },
    uCor2: { value: linear("#FF9A55") },
  };
  const vpCorpo = /* glsl */ `
    uniform float uRev; uniform float uVis; uniform vec3 uCam[16]; uniform vec3 uCor; uniform vec3 uCor2;
    void particula(out vec3 centro, out float tam, out vec4 cor, out float giro, out vec2 estica){
      float s = aS1.x;
      float f = s * 15.0;
      int i = int(floor(f));
      float k = fract(f);
      vec3 a = uCam[0]; vec3 b = uCam[1];
      for (int j = 0; j < 15; j++) { if (j == i) { a = uCam[j]; b = uCam[j + 1]; } }
      vec3 p = mix(a, b, k);
      float fase = uT / 150.0 * 6.2832;
      p += vec3(sin(fase + aS2.x * 6.2832), cos(fase * 2.0 + aS2.y * 6.2832), 0.0) * 0.025 * (0.5 + aS1.z);
      p += (vec3(aS2.x, aS2.y, aS2.z * 0.3) - 0.5) * 0.07;
      centro = p;
      tam = 0.035 + 0.05 * aS1.y;
      float ok = 1.0 - smoothstep(uRev - 0.04, uRev, s);
      vec3 c = mix(uCor, uCor2, aS1.w * 0.6);
      cor = vec4(c * 0.9, uVis * ok * (0.25 + 0.3 * aS1.z));
      giro = aS2.w * 6.2832;
      estica = vec2(1.0);
    }
  `;
  const vp = criaParticulas({ n: 180, seed: 77, corpo: vpCorpo, uniforms: vpU, textura: true, mix: 1.0, ordem: 58 });
  grupo.add(vp.mesh);

  // brilho de calor na garganta (faixa do material das vias)
  const brilhoGarganta = vr.frente;

  // pedaço de pimenta (mordida)
  const pedRig = rig;
  const ped = criaPedaco(pedRig);
  const pedaco = new THREE.Group();
  ped.grupo.scale.setScalar(0.42);
  ped.grupo.rotation.set(0.4, 0.3, -0.2);
  pedaco.add(ped.grupo);
  pedaco.renderOrder = 30;
  grupo.add(pedaco);

  // contorno menta da boca vazia
  const loop: THREE.Vector3[] = [];
  for (let k = 0; k < 64; k++) {
    const a = Math.PI - (k / 64) * Math.PI * 2;
    loop.push(new THREE.Vector3(-0.36 + Math.cos(a) * 0.47, -0.25 + Math.sin(a) * 0.15 - 0.03 * Math.cos(a), 0.03));
  }
  const cLoop = new THREE.CatmullRomCurve3(loop, true);
  const mCont = matLinha({ cor: "#7FE7C4", corK: 0.9, base: 1, larg: 0.1 });
  const contorno = { mesh: new THREE.Mesh(new THREE.TubeGeometry(cLoop, 200, 0.015, 8, true), mCont), mat: mCont };
  contorno.mesh.renderOrder = 62;
  grupo.add(contorno.mesh);

  void clamp;
  return {
    grupo,
    mats: { cascaF: vc.frente, cascaC: vc.costas, viasF: vr.frente, viasC: vr.costas, lingua: vl.frente, cerebroF: vb.frente, perfil: mPerfil, porta: mPorta },
    vapor: { mesh: fita, mat: mVap, curva: caminho },
    vaporPart: { ...vp, u: vpU as unknown as Record<string, { value: number }> },
    pedaco,
    contorno,
    porta,
    brilhoGarganta,
    pontos: {
      boca: new THREE.Vector3(-0.78, -0.25, 0),
      bocaDentro: new THREE.Vector3(-0.42, -0.24, -0.05),
      narina: new THREE.Vector3(-0.86, -0.03, 0),
      laringe: new THREE.Vector3(0.02, -0.8, 0),
      garganta: new THREE.Vector3(0.15, -0.3, 0),
      centro: new THREE.Vector3(-0.1, -0.15, 0),
    },
  };
};
