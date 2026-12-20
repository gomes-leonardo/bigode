// Laringe e traqueia de vidro (kit "pimenta"), em meia-peça (corte coronal: a metade da frente, z > 0, foi tirada).
// Coordenadas locais: y para cima (traqueia embaixo, entrada da laringe em cima), z para a frente, x para os lados.
// Pregas vocais em cunha que giram em volta da comissura anterior (V visto de cima, prateleiras vistas de frente),
// gotinhas de capsaicina presas no vestíbulo, ar azul-céu (partículas) e linhas de impacto coral.
import * as THREE from "three";
import { clamp, linear, smooth } from "./base";
import { grade, monotona } from "./geo";
import { type Rig, criaParticulas, matLinha, matSolido, matVidro, vidroDuplo } from "./materiais";

export const LAR = {
  yBase: -3.4, // fim da traqueia
  yTopo: 1.15, // entrada da laringe
  yPrega: 0.0, // altura da borda livre das pregas
  pivoZ: 0.34, // comissura anterior (fora da meia-peça)
  zFundo: -0.48, // fim posterior das pregas
  abertoGraus: 21,
};

/** raio interno da via aérea por altura */
export const raioLaringe = monotona([
  [-3.4, 0.46], [-0.9, 0.46], [-0.45, 0.44], [-0.15, 0.47], [0.05, 0.5], [0.18, 0.56], [0.32, 0.5], [0.55, 0.52], [0.85, 0.6], [1.15, 0.66],
]);

export type Laringe = {
  grupo: THREE.Group;
  pregas: { esq: THREE.Group; dir: THREE.Group };
  mats: Record<string, THREE.ShaderMaterial>;
  /** 0 = aberta (V), 1 = fechada */
  fecha: (k: number) => void;
  gotas: THREE.InstancedMesh;
  gotasPos: THREE.Vector3[];
  gotasMat: THREE.ShaderMaterial;
  ar: ReturnType<typeof criaParticulas> & { u: Record<string, { value: number }> };
  linhas: { mesh: THREE.Group; mat: THREE.ShaderMaterial };
  linhas2: { mesh: THREE.Group; mat: THREE.ShaderMaterial };
};

const parede = (rig: Rig) => {
  const NY = 150;
  const NF = 48;
  const y0 = LAR.yBase;
  const y1 = LAR.yTopo;
  // meia-cana (z <= 0): phi de 0 a PI; anéis da traqueia como relevo suave por fora
  const g = grade(NF, NY, (i, j) => {
    const y = y0 + (y1 - y0) * (j / NY);
    const phi = Math.PI * (i / NF);
    let r = raioLaringe(y);
    if (y < -0.75) {
      const anel = 0.5 + 0.5 * Math.cos(((y - y0) / 0.34) * Math.PI * 2);
      r += 0.028 * Math.pow(anel, 3);
    }
    return { p: new THREE.Vector3(r * Math.cos(phi), y, -r * Math.sin(phi)), ao: 1 };
  });
  return g;
};

/** uma prega vocal (lado s = +1 direita, -1 esquerda) como prisma de seção triangular ao longo de z */
const geoPrega = (s: 1 | -1, k: number) => {
  // k: 0 aberta, 1 fechada; a borda livre gira em volta de (0, pivoZ)
  const ang = ((1 - k) * LAR.abertoGraus * Math.PI) / 180;
  const NZ = 28;
  const NU = 26;
  const z0 = 0;
  const z1 = LAR.zFundo;
  const ponto = (z: number, u: number) => {
    const R = raioLaringe(LAR.yPrega) + 0.015;
    const xw = Math.sqrt(Math.max(0.0001, R * R - z * z)) * 0.98;
    const dPivo = LAR.pivoZ - z;
    const xe = Math.max(0.006, Math.sin(ang) * dPivo + 0.008) * (1 - 0.15 * smooth(0.85, 1, (z0 - z) / (z0 - z1)));
    // seção: topo quase plano (parede -> borda), embaixo o cone elástico (borda -> parede)
    if (u <= 0.5) {
      const t = u / 0.5;
      const x = xw + (xe - xw) * t;
      const y = 0.075 * (1 - t) + 0.0 * t + 0.02 * Math.sin(t * Math.PI);
      return new THREE.Vector3(s * x, y, z);
    }
    const t = (u - 0.5) / 0.5;
    const x = xe + (xw - xe) * Math.pow(t, 0.8);
    const y = -0.24 * Math.pow(t, 1.4) - 0.015 * Math.sin(t * Math.PI);
    return new THREE.Vector3(s * x, y, z);
  };
  const corpo = grade(NU, NZ, (i, j) => ({ p: ponto(z0 + (z1 - z0) * (j / NZ), i / NU) }), s < 0);
  // tampas: face do corte (z = 0) e o fundo
  const tampa = (z: number, inv: boolean) =>
    grade(NU, 4, (i, j) => {
      const p = ponto(z, i / NU);
      const c = new THREE.Vector3(s * (raioLaringe(LAR.yPrega) * 0.7), -0.06, z);
      return { p: c.lerp(p, j / 4) };
    }, inv);
  return { corpo, corte: tampa(z0, s < 0), fundo: tampa(z1, s > 0), ponto };
};

export const criaLaringe = (rig: Rig): Laringe => {
  const grupo = new THREE.Group();
  const vid = vidroDuplo(rig, { alb: "#F3A6BC", aCentro: 0.13, aBorda: 0.72, fresPow: 2.4, refl: 1.1, rim: "#FFD9E4", rimK: 0.45, frost: 0.18, faixa: true, faixaCor: "#FF6A2A" }, 0.6);
  vid.frente.uniforms.uFaixa.value.set(-0.35, 0.4, 0.12, 0);
  vid.costas.uniforms.uFaixa.value.set(-0.35, 0.4, 0.12, 0);
  const gP = parede(rig);
  const mCostas = new THREE.Mesh(gP, vid.costas);
  mCostas.renderOrder = 10;
  const mFrente = new THREE.Mesh(gP, vid.frente);
  mFrente.renderOrder = 12;
  grupo.add(mCostas, mFrente);

  // borda do corte (a espessura da parede vista de frente): fita fina mais densa
  const borda = (lado: 1 | -1) =>
    grade(2, 150, (i, j) => {
      const y = LAR.yBase + (LAR.yTopo - LAR.yBase) * (j / 150);
      const r = raioLaringe(y);
      const x = lado * (r + 0.07 * (i / 2));
      return { p: new THREE.Vector3(x, y, 0) };
    }, lado < 0);
  const mBorda = matVidro(rig, { alb: "#F7B9CB", aCentro: 0.55, aBorda: 0.75, fresPow: 1.5, refl: 0.7, rim: "#FFE3EA", rimK: 0.3, frost: 0.1, duplo: true });
  for (const l of [1, -1] as const) {
    const m = new THREE.Mesh(borda(l), mBorda);
    m.renderOrder = 14;
    grupo.add(m);
  }

  // anéis de cartilagem (meio-anel em C) da traqueia, vidro mais fosco
  const mAnel = matVidro(rig, { alb: "#FBE3EA", aCentro: 0.22, aBorda: 0.7, fresPow: 2, refl: 0.9, rim: "#ffffff", rimK: 0.3, frost: 0.35 });
  for (let y = LAR.yBase + 0.17; y < -0.85; y += 0.34) {
    const r = raioLaringe(y) + 0.045;
    const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.032, 10, 40, Math.PI), mAnel);
    t.rotation.x = Math.PI / 2;
    t.position.y = y;
    t.renderOrder = 11;
    grupo.add(t);
  }

  // pregas vocais (rosa mais denso) e pregas vestibulares (fixas, discretas)
  const mPrega = vidroDuplo(rig, { alb: "#FF9DB8", aCentro: 0.42, aBorda: 0.88, fresPow: 1.8, refl: 1.3, rim: "#FFE0E8", rimK: 0.55, frost: 0.08, luz: 1.25 }, 0.7);
  const mPregaCorte = matVidro(rig, { alb: "#FF8AAA", aCentro: 0.72, aBorda: 0.85, fresPow: 1.2, refl: 0.6, rim: "#FFE0E8", rimK: 0.25, frost: 0.05, luz: 1.35, duplo: true });
  const pregas = { esq: new THREE.Group(), dir: new THREE.Group() };
  const meshesPrega: { s: 1 | -1; corpoF: THREE.Mesh; corpoC: THREE.Mesh; corte: THREE.Mesh; fundo: THREE.Mesh }[] = [];
  for (const s of [1, -1] as const) {
    const g = geoPrega(s, 0);
    const corpoC = new THREE.Mesh(g.corpo, mPrega.costas);
    const corpoF = new THREE.Mesh(g.corpo, mPrega.frente);
    const corte = new THREE.Mesh(g.corte, mPregaCorte);
    const fundo = new THREE.Mesh(g.fundo, mPregaCorte);
    corpoC.renderOrder = 20;
    corpoF.renderOrder = 22;
    corte.renderOrder = 23;
    fundo.renderOrder = 21;
    const alvo = s > 0 ? pregas.dir : pregas.esq;
    alvo.add(corpoC, corpoF, corte, fundo);
    alvo.position.y = LAR.yPrega;
    grupo.add(alvo);
    meshesPrega.push({ s, corpoF, corpoC, corte, fundo });
  }
  // pregas vestibulares (falsas), menores, logo acima
  for (const s of [1, -1] as const) {
    const NZ = 20;
    const NU = 16;
    const gv = grade(NU, NZ, (i, j) => {
      const z = LAR.zFundo * (j / NZ);
      const R = raioLaringe(0.32) + 0.01;
      const xw = Math.sqrt(Math.max(0.0001, R * R - z * z)) * 0.98;
      const u = i / NU;
      const xe = xw - 0.13;
      const t = u <= 0.5 ? u / 0.5 : (u - 0.5) / 0.5;
      const x = u <= 0.5 ? xw + (xe - xw) * t : xe + (xw - xe) * t;
      const y = u <= 0.5 ? 0.1 * (1 - t) : -0.07 * t;
      return { p: new THREE.Vector3(s * x, 0.32 + y, z) };
    }, s < 0);
    const m = new THREE.Mesh(gv, mPrega.frente);
    m.renderOrder = 19;
    grupo.add(m);
  }

  const fecha = (k: number) => {
    for (const mp of meshesPrega) {
      const g = geoPrega(mp.s, clamp(k));
      for (const [mesh, geo] of [[mp.corpoF, g.corpo], [mp.corpoC, g.corpo], [mp.corte, g.corte], [mp.fundo, g.fundo]] as const) {
        const a = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
        a.copy(geo.getAttribute("position") as THREE.BufferAttribute);
        a.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
      }
      for (const geo of [g.corpo, g.corte, g.fundo]) geo.dispose();
    }
  };

  // gotinhas de capsaicina presas no vestíbulo (acima das pregas); a tosse leva todas embora
  const gotasPos: THREE.Vector3[] = [];
  const NG = 12;
  for (let k = 0; k < NG; k++) {
    const y = 0.38 + 0.7 * ((k * 0.618) % 1);
    const phi = 0.35 + 2.45 * ((k * 0.382 + 0.11) % 1);
    const r = raioLaringe(y) - 0.03;
    gotasPos.push(new THREE.Vector3(r * Math.cos(phi), y, -r * Math.sin(phi)));
  }
  const gotasMat = matSolido(rig, { alb: "#FF6A2A", gloss: 120, spec: 0.8, clear: 1.0, sss: "#FF6A2A", sssK: 0.35, emis: "#FF6A2A", emisK: 0.55, wrap: 0.6, rimK: 0.4, transparente: true });
  const gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), gotasMat, NG);
  gotas.renderOrder = 30;
  grupo.add(gotas);

  // ar (azul-céu): sobe pela traqueia, para sob as pregas fechadas, gira preso, comprime e sai em rajada
  const arU = {
    uFluxo: { value: 0 }, // 0..1 avanço da frente do fluxo
    uTrava: { value: 0 }, // 0..1 parado sob as pregas
    uGiro: { value: 0 }, // 0..1 redemoinho preso
    uPressao: { value: 0 }, // 0..1 compressão/brilho
    uRajada: { value: 0 }, // 0..1 progresso da rajada (tosse)
    uVis: { value: 0 },
    uYPrega: { value: LAR.yPrega },
    uYBase: { value: LAR.yBase },
    uCor: { value: linear("#8FD3FF", 1) as unknown as number },
    uCorQ: { value: linear("#D6F0FF", 1) as unknown as number },
  };
  const arCorpo = /* glsl */ `
    uniform float uFluxo; uniform float uTrava; uniform float uGiro; uniform float uPressao; uniform float uRajada; uniform float uVis;
    uniform float uYPrega; uniform float uYBase; uniform vec3 uCor; uniform vec3 uCorQ;
    void particula(out vec3 centro, out float tam, out vec4 cor, out float giro, out vec2 estica){
      float a = aS1.x * 6.2832;
      float rr = 0.4 * sqrt(aS1.y);
      // posição ao longo da subida: cada partícula tem um atraso; uFluxo empurra todas para cima
      float h0 = uYBase + 0.2 + (uYPrega - 0.32 - uYBase - 0.2) * aS1.z;
      float sobe = uFluxo * 3.6 - (1.0 - aS1.z) * 1.4;
      float y = min(h0 + max(sobe, 0.0) * 0.9, uYPrega - 0.09 - 0.55 * aS2.x * aS2.x);
      y = mix(uYBase + 0.1 + aS1.z * 1.0, y, smoothstep(0.0, 0.25, uFluxo));
      // presas: redemoinho sob as pregas (função de uT, período 150 quadros)
      float w = uT / 150.0 * 6.2832 * (0.6 + 0.8 * aS2.y) * uGiro;
      float aa = a + w;
      float rp = rr * (1.0 - 0.25 * uPressao);
      vec3 p = vec3(cos(aa) * rp, y, -abs(sin(aa)) * rp * 0.9 - 0.05);
      p.y += sin(uT / 75.0 * 6.2832 + aS2.z * 6.2832) * 0.03 * uGiro;
      // rajada: atravessa a fenda e sobe rápido, esticando
      float ini = aS2.w * 0.35;
      float r = clamp((uRajada - ini) / 0.65, 0.0, 1.0);
      float sobeR = r * r * (3.0 - 2.0 * r);
      vec3 q = vec3(p.x * mix(1.0, 0.25, smoothstep(0.0, 0.25, r)) * (1.0 + 2.2 * smoothstep(0.35, 1.0, r)), uYPrega + sobeR * (2.6 + 1.8 * aS2.y), p.z * mix(1.0, 0.4, smoothstep(0.0, 0.3, r)));
      centro = mix(p, q, step(0.0001, r));
      float vel = r > 0.0 && r < 1.0 ? 1.0 : 0.0;
      tam = (0.026 + 0.03 * aS2.z) * (1.0 + 0.3 * uPressao);
      estica = vec2(1.0, 1.0 + vel * (2.5 + 3.0 * aS2.y));
      giro = 0.0;
      vec3 c = mix(uCor, uCorQ, uPressao * 0.6 + vel * 0.3);
      float fadeR = 1.0 - smoothstep(0.75, 1.0, r);
      float apareceu = smoothstep(0.0, 0.08, uFluxo + 0.04 - (1.0 - aS1.z) * 0.02);
      cor = vec4(c * (0.85 + 0.12 * uPressao), uVis * apareceu * fadeR * (0.5 + 0.35 * aS1.w));
    }
  `;
  const ar = criaParticulas({ n: 420, seed: 909, corpo: arCorpo, uniforms: arU as unknown as Record<string, { value: unknown }>, ordem: 40 });
  grupo.add(ar.mesh);

  // linhas de impacto coral (fechamento): traços curtos saindo da linha do meio, sobre as pregas
  const fazLinhas = (seed: number) => {
    const g = new THREE.Group();
    const mat = matLinha({ cor: "#E0533F", corK: 1.0, base: 1, larg: 0.2 });
    const n = 10;
    for (let k = 0; k < n; k++) {
      const lado = k % 2 === 0 ? 1 : -1;
      const z = -0.04 - 0.4 * ((k * 0.37 + seed * 0.13) % 1);
      const a0 = new THREE.Vector3(lado * 0.05, 0.1, z);
      const a1 = new THREE.Vector3(lado * (0.2 + 0.08 * ((k * 0.53) % 1)), 0.16 + 0.05 * ((k * 0.71) % 1), z + 0.03 * lado);
      const tubo = new THREE.TubeGeometry(new THREE.LineCurve3(a0, a1), 4, 0.011, 6, false);
      const m = new THREE.Mesh(tubo, mat);
      m.renderOrder = 50;
      g.add(m);
    }
    g.position.y = LAR.yPrega;
    return { mesh: g, mat };
  };
  const linhas = fazLinhas(1);
  const linhas2 = fazLinhas(2);
  grupo.add(linhas.mesh, linhas2.mesh);

  return {
    grupo,
    pregas,
    mats: { paredeF: vid.frente, paredeC: vid.costas, borda: mBorda, anel: mAnel, pregaF: mPrega.frente, pregaC: mPrega.costas, pregaCorte: mPregaCorte },
    fecha,
    gotas,
    gotasPos,
    gotasMat,
    ar: { ...ar, u: arU as unknown as Record<string, { value: number }> },
    linhas,
    linhas2,
  };
};

/** posiciona as gotinhas: solta = 0 presas na parede; 1 = arrancadas pela rajada (sobem e somem) */
export const poeGotasLaringe = (L: Laringe, solta: number, escala = 1) => {
  const m4 = new THREE.Matrix4();
  L.gotasPos.forEach((p, k) => {
    const atraso = (k % 5) * 0.06;
    const t = clamp((solta - atraso) / 0.7);
    const e = t * t * (3 - 2 * t);
    const q = p.clone();
    q.x *= 1 - 0.7 * e;
    q.z *= 1 - 0.7 * e;
    q.y += e * (2.2 + 0.25 * (k % 3));
    const s = 0.045 * escala * (1 - smooth(0.7, 1, t)) * (1 + 0.15 * (k % 3));
    m4.compose(q, new THREE.Quaternion(), new THREE.Vector3(s, s * (1 + 0.8 * e), s));
    L.gotas.setMatrixAt(k, m4);
  });
  L.gotas.instanceMatrix.needsUpdate = true;
};
