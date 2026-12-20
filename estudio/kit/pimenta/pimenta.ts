// Pimenta vermelha cortada ao meio no comprimento (kit "pimenta"): pele com clearcoat, polpa cortada, placenta creme,
// sementes achatadas reluzentes com gotinhas, cálice e cabo verdes. Geometria paramétrica (u ao longo do comprimento,
// theta em volta), semente fixa. Coordenadas locais: comprimento em x (cabo em -x, ponta em +x), corte no plano da espinha.
import * as THREE from "three";
import { clamp, fbm3, rng, smooth } from "./base";
import { type Rig, matSolido, matVidro } from "./materiais";

export const PIMENTA = { L: 3.2, R: 0.42, achata: 0.84 };

const espinha = (u: number) => {
  const { L } = PIMENTA;
  // leve curva lateral (pimenta torta) e a ponta subindo um pouco
  return new THREE.Vector3(-L / 2 + L * u, 0.05 * Math.pow(u, 3) + 0.012 * Math.sin(u * Math.PI), 0.2 * Math.sin(Math.PI * u * 0.92) - 0.08 * u);
};
const raio = (u: number) => {
  const { R } = PIMENTA;
  const ombro = 0.78 + 0.22 * Math.sqrt(clamp(1 - Math.pow(1 - clamp(u / 0.075), 2)));
  const afina = Math.pow(clamp(1 - Math.pow(u, 1.75)), 0.85);
  const barriga = 1 + 0.07 * Math.exp(-Math.pow((u - 0.17) / 0.12, 2));
  return R * ombro * afina * barriga;
};
const raioInterno = (u: number) => Math.max(0, raio(u) * 0.83 - 0.014) * smooth(0.03, 0.085, u) * (1 - smooth(0.9, 0.985, u));

/** base local (tangente, lateral, cima) na posição u da espinha */
const base = (u: number) => {
  const a = espinha(clamp(u - 0.002, 0, 1));
  const b = espinha(clamp(u + 0.002, 0, 1));
  const t = b.sub(a).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const lat = new THREE.Vector3().crossVectors(t, up).normalize();
  const cima = new THREE.Vector3().crossVectors(lat, t).normalize();
  return { t, lat, cima };
};

type Ponto = { p: THREE.Vector3; cor?: [number, number, number]; ao?: number };
const grade = (nu: number, nv: number, fn: (i: number, j: number) => Ponto, inverte = false) => {
  const pos: number[] = [];
  const uv: number[] = [];
  const cor: number[] = [];
  const ao: number[] = [];
  let temCor = false;
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const q = fn(i, j);
      pos.push(q.p.x, q.p.y, q.p.z);
      uv.push(i / nu, j / nv);
      if (q.cor) temCor = true;
      const c = q.cor ?? [1, 1, 1];
      cor.push(c[0], c[1], c[2]);
      ao.push(q.ao ?? 1);
    }
  const idx: number[] = [];
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      if (inverte) idx.push(a, b, c, b, d, c);
      else idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aAO", new THREE.Float32BufferAttribute(ao, 1));
  if (temCor) g.setAttribute("aCor", new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/** ponto da casca externa; cupula=false é a metade de baixo (corte para cima), true a de cima (casca para cima) */
const casca = (u: number, th: number, extra = 0) => {
  const e = espinha(u);
  const { lat, cima } = base(u);
  const r = raio(u) * (1 + 0.035 * Math.cos(3 * (th - Math.PI / 2)) + 0.012 * Math.sin(th * 7 + u * 5)) + extra;
  const rug = 0.006 * fbm3(u * 9, th * 1.7, 3.1) + 0.003 * Math.sin(u * 60 + th * 3);
  const rr = r + rug;
  return e.add(lat.multiplyScalar(Math.cos(th) * rr)).add(cima.multiplyScalar(Math.sin(th) * rr * PIMENTA.achata));
};

export type MetadePimenta = {
  grupo: THREE.Group;
  mats: Record<string, THREE.ShaderMaterial>;
  gotaHeroi: THREE.Mesh;
  gotaHeroiCaminho: (k: number) => THREE.Vector3;
  centroCavidade: THREE.Vector3;
  pontosVapor: [THREE.Vector3, THREE.Vector3];
  caixaLocal: THREE.Box3;
};

/** metade com o corte para cima (a "heroína": mostra polpa, placenta e sementes) */
export const criaMetadeCorte = (rig: Rig, seed = 7): MetadePimenta => {
  const grupo = new THREE.Group();
  const r = rng(seed);
  const NU = 150;
  const NT = 44;
  const T0 = Math.PI;
  const T1 = 2 * Math.PI;

  // materiais (cores sRGB; o shader converte para linear)
  const mPele = matSolido(rig, { alb: "#D7261E", gloss: 110, spec: 0.5, clear: 1.1, sss: "#7a0d05", sssK: 0.3, wrap: 0.22, rimK: 0.22, ao: true, molhado: 0.5 });
  const mPolpa = matSolido(rig, { alb: "#ffffff", gloss: 160, spec: 0.7, clear: 0.6, sss: "#ff5a2a", sssK: 0.16, wrap: 0.5, rimK: 0.2, ao: true, molhado: 1.0 });
  const mInterna = matSolido(rig, { alb: "#ffffff", gloss: 50, spec: 0.22, clear: 0.05, sss: "#ff4a20", sssK: 0.3, wrap: 0.55, rimK: 0.1, ao: true, molhado: 0.25 });
  const mSemente = matSolido(rig, { alb: "#F2E3A8", gloss: 160, spec: 1.1, clear: 1.2, sss: "#c9a04a", sssK: 0.18, wrap: 0.45, rimK: 0.35, molhado: 0.8 });
  const mGota = matVidro(rig, { alb: "#ffffff", aCentro: 0.04, aBorda: 0.55, fresPow: 2.0, refl: 2.4, rim: "#fff4ea", rimK: 0.35, frost: 0 });
  const mCalice = matSolido(rig, { alb: "#3E7A2C", gloss: 70, spec: 0.45, clear: 0.9, sss: "#1d3d10", sssK: 0.3, wrap: 0.35, rimK: 0.45, ao: true });
  const mCaboCorte = matSolido(rig, { alb: "#5E8F3C", gloss: 90, spec: 0.3, clear: 0.3, sss: "#2d5a18", sssK: 0.15, wrap: 0.4, rimK: 0.12 });
  for (const m of [mPolpa, mInterna]) m.defines = { ...m.defines, USE_VCOR: "" };

  // casca externa (metade de baixo)
  const gPele = grade(NU, NT, (i, j) => {
    const u = i / NU;
    const th = T0 + (T1 - T0) * (j / NT);
    const p = casca(u, th);
    const fundo = -Math.sin(th);
    return { p, ao: 1 - 0.35 * Math.pow(fundo, 3) };
  }, true);
  grupo.add(new THREE.Mesh(gPele, mPele));

  // parede interna (cavidade), com a nervura/placenta creme erguida no fundo
  const corInterna = (u: number, crem: number, fundo: number): [number, number, number] => {
    const verm: [number, number, number] = [0.93, 0.3 - 0.08 * fundo, 0.17 - 0.05 * fundo];
    const creme: [number, number, number] = [0.96, 0.87, 0.66];
    const k = clamp(crem);
    return [verm[0] * (1 - k) + creme[0] * k, verm[1] * (1 - k) + creme[1] * k, verm[2] * (1 - k) + creme[2] * k];
  };
  const gInt = grade(NU, NT, (i, j) => {
    const u = i / NU;
    const th = T0 + (T1 - T0) * (j / NT);
    const e = espinha(u);
    const { lat, cima } = base(u);
    const ri = raioInterno(u);
    const meio = Math.exp(-Math.pow((th - 1.5 * Math.PI) / 0.34, 2));
    const placenta = (0.5 * Math.exp(-Math.pow((u - 0.13) / 0.085, 2)) + 0.13 * (1 - smooth(0.2, 0.7, u))) * meio;
    const rr = ri * (1 - placenta) + 0.0025 * fbm3(u * 10, th * 1.5, 8.2);
    const p = e.clone().add(lat.multiplyScalar(Math.cos(th) * rr)).add(cima.clone().multiplyScalar(Math.sin(th) * rr * PIMENTA.achata));
    // a placenta cortada fica achatada logo abaixo do plano do corte
    const lim = e.y - 0.012;
    if (p.y > lim) p.y = lim;
    const fundo = clamp(-Math.sin(th));
    return { p, cor: corInterna(u, placenta * 2.6, fundo), ao: 0.62 + 0.38 * (1 - fundo * 0.8) * (0.7 + 0.3 * smooth(0.0, 0.25, u)) };
  });
  grupo.add(new THREE.Mesh(gInt, mInterna));

  // faces do corte (polpa): duas faixas no plano da espinha, da casca até a parede interna, mais a ponta e o ombro maciços
  const faixa = (lado: 1 | -1) =>
    grade(NU, 6, (i, j) => {
      const u = i / NU;
      const s = j / 6;
      const e = espinha(u);
      const { lat } = base(u);
      const thBorda = lado > 0 ? T1 : T0;
      const ext = casca(u, thBorda);
      const ri = raioInterno(u);
      const intp = e.clone().add(lat.clone().multiplyScalar(lado * ri));
      const p = ext.clone().lerp(intp, s);
      p.y = e.y;
      // anel fino de pele vermelha escura na borda, polpa clara no meio, membrana esbranquiçada perto da cavidade
      const c: [number, number, number] = s < 0.14 ? [0.62, 0.06, 0.04] : s > 0.84 ? [0.97, 0.78, 0.62] : [0.98, 0.4 + 0.2 * s, 0.24 + 0.12 * s];
      return { p, cor: c, ao: 1 };
    }, lado > 0);
  grupo.add(new THREE.Mesh(faixa(1), mPolpa));
  grupo.add(new THREE.Mesh(faixa(-1), mPolpa));

  // sementes: discos achatados presos à placenta (perto do cabo) e espalhados pela nervura
  const NS = 46;
  const geoS = new THREE.SphereGeometry(1, 20, 12);
  const sementes = new THREE.InstancedMesh(geoS, mSemente, NS);
  const m4 = new THREE.Matrix4();
  const posSem: THREE.Vector3[] = [];
  for (let k = 0; k < NS; k++) {
    const u = k < 30 ? 0.07 + 0.2 * Math.pow(r(), 1.3) : 0.22 + 0.32 * r();
    const e = espinha(u);
    const { lat, cima } = base(u);
    const ri = raioInterno(u);
    const lado = (r() - 0.5) * 1.5 * ri;
    const prof = k < 30 ? 0.02 + 0.09 * r() : 0.07 + 0.12 * r();
    const p = e.clone().add(lat.clone().multiplyScalar(lado)).add(cima.clone().multiplyScalar(-prof));
    if (p.y > e.y - 0.01) p.y = e.y - 0.01;
    posSem.push(p);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 1.1, r() * Math.PI * 2, (r() - 0.5) * 1.1));
    const tam = 0.062 + 0.018 * r();
    m4.compose(p, q, new THREE.Vector3(tam, tam * 0.17, tam * 0.8));
    sementes.setMatrixAt(k, m4);
  }
  sementes.instanceMatrix.needsUpdate = true;
  grupo.add(sementes);

  // gotinhas fixas sobre sementes e polpa
  const NG = 26;
  const gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 10), mGota, NG);
  for (let k = 0; k < NG; k++) {
    let p: THREE.Vector3;
    if (k < 14) p = posSem[Math.floor(r() * posSem.length)].clone().add(new THREE.Vector3(0, 0.016, 0));
    else {
      const u = 0.1 + 0.8 * r();
      const e = espinha(u);
      const { lat } = base(u);
      const lado = r() < 0.5 ? -1 : 1;
      const ri = raioInterno(u);
      const ro = raio(u);
      p = e.clone().add(lat.clone().multiplyScalar(lado * (ri + (ro - ri) * (0.25 + 0.5 * r()))));
      p.y = e.y + 0.004;
    }
    const s = 0.009 + 0.012 * r();
    m4.compose(p, new THREE.Quaternion(), new THREE.Vector3(s, s * 0.62, s));
    gotas.setMatrixAt(k, m4);
  }
  gotas.instanceMatrix.needsUpdate = true;
  grupo.add(gotas);

  // gota "heroína": escorre pela semente mais visível (batida 0,35 s) e volta a se formar no fim (loop)
  const alvo = posSem.reduce((a, b) => (b.y > a.y && b.x > -1.0 ? b : a), posSem[0]);
  const gotaHeroi = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mGota);
  const gotaHeroiCaminho = (k: number) => {
    // k 0..1: do topo da semente até escorrer para a polpa ao lado
    const a = alvo.clone().add(new THREE.Vector3(0, 0.022, 0));
    const b = alvo.clone().add(new THREE.Vector3(0.05, -0.006, 0.07));
    const c = alvo.clone().add(new THREE.Vector3(0.09, -0.05, 0.13));
    const t = clamp(k);
    return t < 0.5 ? a.lerp(b, t * 2) : b.lerp(c, (t - 0.5) * 2);
  };
  gotaHeroi.position.copy(gotaHeroiCaminho(0));
  gotaHeroi.scale.set(0.024, 0.017, 0.024);
  grupo.add(gotaHeroi);

  // cálice (metade de baixo, borda ondulada em 5 sépalas) e o cabo cortado
  const gCal = grade(40, NT, (i, j) => {
    const th = T0 + (T1 - T0) * (j / NT);
    const borda = 0.06 + 0.035 * (0.5 + 0.5 * Math.cos(5 * th + 0.4));
    const k = i / 40;
    const u = -0.03 + (borda + 0.03) * k;
    const uu = clamp(u, 0, 1);
    const e = espinha(0).add(new THREE.Vector3(PIMENTA.L * (u - uu), 0, 0));
    const { lat, cima } = base(0);
    const rr = (u < 0 ? 0.11 + (raio(0) + 0.012 - 0.11) * smooth(-0.03, 0.0, u) : raio(uu) + 0.012) * (1 + 0.04 * Math.cos(5 * th));
    const p = e.clone().add(lat.multiplyScalar(Math.cos(th) * rr)).add(cima.multiplyScalar(Math.sin(th) * rr * PIMENTA.achata));
    return { p, ao: 0.75 + 0.25 * k };
  }, true);
  grupo.add(new THREE.Mesh(gCal, mCalice));
  // face cortada do cálice (anel verde no plano do corte)
  const gCalCorte = grade(20, 4, (i, j) => {
    const u = -0.03 + 0.08 * (i / 20);
    const s = j / 4;
    const e = espinha(0).add(new THREE.Vector3(PIMENTA.L * u, 0, 0));
    const lado = j < 2 ? -1 : 1;
    void lado;
    const rr = raio(clamp(u, 0, 1)) + 0.012;
    const z = (s * 2 - 1) * rr;
    return { p: new THREE.Vector3(e.x, e.y + 0.001, e.z + z) };
  });
  grupo.add(new THREE.Mesh(gCalCorte, mCaboCorte));
  // cabo: meia-cana curva saindo do cálice para trás e para cima
  const cabo = new THREE.CatmullRomCurve3([
    espinha(0).add(new THREE.Vector3(-0.08, 0, 0)),
    espinha(0).add(new THREE.Vector3(-0.28, -0.02, 0.07)),
    espinha(0).add(new THREE.Vector3(-0.42, -0.05, 0.22)),
    espinha(0).add(new THREE.Vector3(-0.5, -0.09, 0.4)),
  ]);
  const gCabo = grade(30, 16, (i, j) => {
    const t = i / 30;
    const th = Math.PI + Math.PI * (j / 16);
    const c = cabo.getPoint(t);
    const tg = cabo.getTangent(t);
    const lat = new THREE.Vector3().crossVectors(tg, new THREE.Vector3(0, 1, 0)).normalize();
    const cima = new THREE.Vector3().crossVectors(lat, tg).normalize();
    const rr = 0.078 - 0.022 * t;
    return { p: c.add(lat.multiplyScalar(Math.cos(th) * rr)).add(cima.multiplyScalar(Math.sin(th) * rr)), ao: 0.85 };
  }, true);
  grupo.add(new THREE.Mesh(gCabo, mCalice));
  const gCaboCorte = grade(30, 2, (i, j) => {
    const t = i / 30;
    const c = cabo.getPoint(t);
    const tg = cabo.getTangent(t);
    const lat = new THREE.Vector3().crossVectors(tg, new THREE.Vector3(0, 1, 0)).normalize();
    const rr = 0.078 - 0.022 * t;
    return { p: c.add(lat.multiplyScalar((j / 2) * 2 * rr - rr)) };
  });
  grupo.add(new THREE.Mesh(gCaboCorte, mCaboCorte));

  const centroCavidade = espinha(0.32).add(new THREE.Vector3(0, -0.05, 0));
  const caixaLocal = new THREE.Box3().setFromObject(grupo);
  return {
    grupo,
    mats: { mPele, mPolpa, mInterna, mSemente, mGota, mCalice, mCaboCorte },
    gotaHeroi,
    gotaHeroiCaminho,
    centroCavidade,
    pontosVapor: [espinha(0.1), espinha(0.72)],
    caixaLocal,
  };
};

/** a outra metade, com a casca para cima (cúpula brilhante) */
export const criaMetadeCupula = (rig: Rig) => {
  const grupo = new THREE.Group();
  const mPele = matSolido(rig, { alb: "#D7261E", gloss: 90, spec: 0.55, clear: 1.25, sss: "#7a0d05", sssK: 0.55, wrap: 0.3, rimK: 0.5, ao: true, molhado: 0.6 });
  const mCalice = matSolido(rig, { alb: "#3E7A2C", gloss: 70, spec: 0.45, clear: 0.9, sss: "#1d3d10", sssK: 0.3, wrap: 0.35, rimK: 0.45, ao: true });
  const NU = 120;
  const NT = 36;
  const g = grade(NU, NT, (i, j) => {
    const u = i / NU;
    const th = Math.PI * (j / NT);
    return { p: casca(u, th), ao: 1 };
  }, true);
  grupo.add(new THREE.Mesh(g, mPele));
  const gCal = grade(30, NT, (i, j) => {
    const th = Math.PI * (j / NT);
    const borda = 0.06 + 0.035 * (0.5 + 0.5 * Math.cos(5 * th + 1.1));
    const k = i / 30;
    const u = -0.03 + (borda + 0.03) * k;
    const uu = clamp(u, 0, 1);
    const e = espinha(0).add(new THREE.Vector3(PIMENTA.L * (u - uu), 0, 0));
    const { lat, cima } = base(0);
    const rr = (u < 0 ? 0.11 + (raio(0) + 0.012 - 0.11) * smooth(-0.03, 0.0, u) : raio(uu) + 0.012) * (1 + 0.04 * Math.cos(5 * th));
    return { p: e.clone().add(lat.multiplyScalar(Math.cos(th) * rr)).add(cima.multiplyScalar(Math.sin(th) * rr * PIMENTA.achata)), ao: 0.8 + 0.2 * k };
  }, true);
  grupo.add(new THREE.Mesh(gCal, mCalice));
  return { grupo, mats: { mPele, mCalice } };
};

/** pedaço mordido (para a cabeça em corte): um gomo curto da metade com corte, com casca, polpa e duas sementes */
export const criaPedaco = (rig: Rig) => {
  const grupo = new THREE.Group();
  const mPele = matSolido(rig, { alb: "#D7261E", gloss: 90, spec: 0.6, clear: 1.2, sss: "#7a0d05", sssK: 0.5, wrap: 0.3, rimK: 0.5, ao: true, molhado: 0.6 });
  const mPolpa = matSolido(rig, { alb: "#F2603A", gloss: 140, spec: 0.8, clear: 1.0, sss: "#ff5a2a", sssK: 0.25, wrap: 0.5, rimK: 0.25, molhado: 1.2 });
  const mSemente = matSolido(rig, { alb: "#F2E3A8", gloss: 160, spec: 1.1, clear: 1.2, sss: "#c9a04a", sssK: 0.18, wrap: 0.45, rimK: 0.35 });
  const U0 = 0.34;
  const U1 = 0.48;
  const NU = 24;
  const NT = 24;
  const g = grade(NU, NT, (i, j) => {
    const u = U0 + (U1 - U0) * (i / NU);
    const th = Math.PI + Math.PI * (j / NT);
    return { p: casca(u, th), ao: 1 };
  }, true);
  grupo.add(new THREE.Mesh(g, mPele));
  // tampa do corte e das duas pontas da mordida (polpa)
  const topo = grade(NU, 6, (i, j) => {
    const u = U0 + (U1 - U0) * (i / NU);
    const e = espinha(u);
    const { lat } = base(u);
    const rr = raio(u);
    return { p: e.clone().add(lat.multiplyScalar((j / 6) * 2 * rr - rr)) };
  });
  grupo.add(new THREE.Mesh(topo, mPolpa));
  for (const u of [U0, U1]) {
    const tampa = grade(NT, 4, (i, j) => {
      const th = Math.PI + Math.PI * (i / NT);
      const e = espinha(u);
      const { lat, cima } = base(u);
      const rr = raio(u) * (j / 4);
      return { p: e.clone().add(lat.multiplyScalar(Math.cos(th) * rr)).add(cima.multiplyScalar(Math.sin(th) * rr * PIMENTA.achata)) };
    }, u === U1);
    grupo.add(new THREE.Mesh(tampa, mPolpa));
  }
  const sem = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 10), mSemente, 2);
  const m4 = new THREE.Matrix4();
  [[0.38, -0.08], [0.44, 0.07]].forEach(([u, l], k) => {
    const e = espinha(u);
    const { lat } = base(u);
    m4.compose(e.add(lat.multiplyScalar(l)).add(new THREE.Vector3(0, 0.012, 0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3 * k, 0.7 + k, 0.2)), new THREE.Vector3(0.066, 0.017, 0.056));
    sem.setMatrixAt(k, m4);
  });
  sem.instanceMatrix.needsUpdate = true;
  grupo.add(sem);
  // centraliza o gomo na origem local
  const c = espinha((U0 + U1) / 2);
  grupo.children.forEach((ch) => ch.position.sub(c));
  return { grupo, mats: { mPele, mPolpa, mSemente } };
};
