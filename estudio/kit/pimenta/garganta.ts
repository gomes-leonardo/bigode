// Garganta (faringe) de vidro rosa em meia-cana (kit "pimenta"): a parede de trás vista de frente, gotas de capsaicina
// que caem e grudam (manchas laranja que brilham e um véu), sensores de dor/calor (cúpulas de vidro com núcleo que acende)
// e as fibras nervosas que sobem em feixe "para o cérebro". Coordenadas: y para cima, z para a câmera, parede em z <= 0.
import * as THREE from "three";
import { clamp, rng, smooth } from "./base";
import { curva, grade } from "./geo";
import { type Rig, matLinha, matSolido, matVidro, vidroDuplo } from "./materiais";

export const GAR = { R: 1.0, y0: -2.8, y1: 2.8 };

const raioParede = (y: number, phi: number) => GAR.R * (1 + 0.035 * Math.sin(y * 4.2 + 0.6) + 0.018 * Math.sin(y * 9.5 + phi * 2.0));
/** ponto na parede interna (phi 0..PI; PI/2 é o fundo) */
export const pontoParede = (y: number, phi: number, dentro = 0) => {
  const r = raioParede(y, phi) - dentro;
  return new THREE.Vector3(r * Math.cos(phi), y, -r * Math.sin(phi));
};
const normalParede = (y: number, phi: number) => new THREE.Vector3(-Math.cos(phi), 0, Math.sin(phi));

export type Gota = { alvo: THREE.Vector3; phi: number; y: number; ini: number; dur: number; x0: number; z0: number; tam: number };
export type Sensor = { p: THREE.Vector3; n: THREE.Vector3; ordem: number };

export type Garganta = {
  grupo: THREE.Group;
  mats: Record<string, THREE.ShaderMaterial>;
  gotas: Gota[];
  gotasMesh: THREE.InstancedMesh;
  gotasMat: THREE.ShaderMaterial;
  sensores: Sensor[];
  nucleosMats: THREE.ShaderMaterial[];
  escalaSensores: (k: number) => void;
  fibras: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial }[];
  feixe: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial };
  rolam: { de: THREE.Vector3; ate: THREE.Vector3 }[];
  rolaMesh: THREE.InstancedMesh;
  /** quadros (absolutos) das batidas: as gotas usam ini/dur */
};

export const criaGarganta = (rig: Rig, o: { quedaIni: number; quedaIni2: number }): Garganta => {
  const grupo = new THREE.Group();
  const r = rng(404);

  // parede (meia-cana) com relevo de dobras; manchas (SPOTS) e véu
  const NY = 160;
  const NF = 70;
  const gP = grade(NF, NY, (i, j) => {
    const y = GAR.y0 + (GAR.y1 - GAR.y0) * (j / NY);
    const phi = Math.PI * (i / NF);
    return { p: pontoParede(y, phi), ao: 1 };
  });
  const vid = vidroDuplo(rig, { alb: "#F3A1B8", aCentro: 0.16, aBorda: 0.74, fresPow: 2.2, refl: 1.05, rim: "#FFD9E4", rimK: 0.45, frost: 0.2, spots: true, spotCor: "#FF6A2A", luz: 1.1 }, 0.6);
  const mC = new THREE.Mesh(gP, vid.costas);
  mC.renderOrder = 10;
  const mF = new THREE.Mesh(gP, vid.frente);
  mF.renderOrder = 16;
  grupo.add(mC, mF);
  // borda do corte (espessura da parede) dos dois lados
  const mBorda = matVidro(rig, { alb: "#F7B5C8", aCentro: 0.5, aBorda: 0.75, fresPow: 1.5, refl: 0.7, rim: "#FFE3EA", rimK: 0.3, frost: 0.1, duplo: true });
  for (const lado of [1, -1]) {
    const g = grade(2, 160, (i, j) => {
      const y = GAR.y0 + (GAR.y1 - GAR.y0) * (j / 160);
      const rr = raioParede(y, lado > 0 ? 0 : Math.PI);
      return { p: new THREE.Vector3(lado * (rr + 0.1 * (i / 2)), y, 0) };
    });
    const m = new THREE.Mesh(g, mBorda);
    m.renderOrder = 17;
    grupo.add(m);
  }

  // gotas de capsaicina: duas levas (caem e grudam)
  const gotas: Gota[] = [];
  const NG = 22;
  for (let k = 0; k < NG; k++) {
    const leva2 = k >= 12;
    const phi = 0.55 + 2.05 * r();
    const y = leva2 ? -1.6 + 2.6 * r() : -1.2 + 2.4 * r();
    const alvo = pontoParede(y, phi, 0.025);
    gotas.push({
      alvo, phi, y,
      ini: (leva2 ? o.quedaIni2 : o.quedaIni) + Math.floor(r() * 26),
      dur: 22 + Math.floor(r() * 10),
      x0: alvo.x * 0.55 + (r() - 0.5) * 0.5,
      z0: alvo.z * 0.3 + 0.5 + 0.4 * r(),
      tam: 0.05 + 0.03 * r(),
    });
  }
  const gotasMat = matSolido(rig, { alb: "#FF6A2A", gloss: 140, spec: 0.9, clear: 1.1, sss: "#FF6A2A", sssK: 0.4, emis: "#FF6A2A", emisK: 0.6, wrap: 0.6, rimK: 0.5 });
  const gotasMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), gotasMat, NG);
  gotasMesh.renderOrder = 30;
  grupo.add(gotasMesh);

  // sensores: aglomerado de cúpulas no fundo da parede, mais abaixo
  const sensores: Sensor[] = [];
  const posS: [number, number][] = [
    [-1.05, 1.42], [-0.92, 1.62], [-1.2, 1.7], [-0.86, 1.36], [-1.1, 1.9], [-1.3, 1.48], [-0.98, 1.84], [-1.24, 1.26],
  ];
  posS.forEach(([y, phi], k) => {
    sensores.push({ p: pontoParede(y, phi, 0.0), n: normalParede(y, phi), ordem: k });
  });
  const mCupula = vidroDuplo(rig, { alb: "#FFC3D3", aCentro: 0.2, aBorda: 0.85, fresPow: 2, refl: 1.4, rim: "#FFFFFF", rimK: 0.5, frost: 0.05, luz: 1.2 }, 0.6);
  const geoCup = new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const cupC = new THREE.InstancedMesh(geoCup, mCupula.costas, sensores.length);
  const cupF = new THREE.InstancedMesh(geoCup, mCupula.frente, sensores.length);
  const nucleoMat = matSolido(rig, { alb: "#FFE0C8", gloss: 90, spec: 0.6, clear: 0.6, sss: "#FF6A2A", sssK: 0.1, emis: "#FF6A2A", emisK: 0, wrap: 0.6, rimK: 0.3 });
  // um núcleo por sensor (material próprio: acendem um depois do outro)
  const geoNuc = new THREE.SphereGeometry(1, 14, 10);
  const nucleosMats: THREE.ShaderMaterial[] = [];
  const nucleosMesh: THREE.Mesh[] = [];
  sensores.forEach(() => {
    const m = nucleoMat.clone();
    const mesh = new THREE.Mesh(geoNuc, m);
    mesh.renderOrder = 35;
    grupo.add(mesh);
    nucleosMats.push(m);
    nucleosMesh.push(mesh);
  });
  const m4 = new THREE.Matrix4();
  const escalaSensores = (k: number) => {
    const e = Math.max(1e-4, k);
    sensores.forEach((s, i) => {
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), s.n);
      m4.compose(s.p.clone().add(s.n.clone().multiplyScalar(-0.01)), q, new THREE.Vector3(0.1 * e, 0.085 * e, 0.1 * e));
      cupC.setMatrixAt(i, m4);
      cupF.setMatrixAt(i, m4);
      nucleosMesh[i].position.copy(s.p.clone().add(s.n.clone().multiplyScalar(0.035 * e)));
      nucleosMesh[i].scale.setScalar(0.036 * e);
    });
    cupC.instanceMatrix.needsUpdate = true;
    cupF.instanceMatrix.needsUpdate = true;
  };
  escalaSensores(1);
  cupC.renderOrder = 34;
  cupF.renderOrder = 36;
  grupo.add(cupC, cupF);

  // fibras: de cada sensor para dentro da parede, juntando atrás num feixe que sobe
  const juncao = pontoParede(-0.55, 1.58, -0.32);
  const fibras: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial }[] = [];
  sensores.forEach((s, k) => {
    const a = s.p.clone().add(s.n.clone().multiplyScalar(-0.04));
    const b = s.p.clone().add(s.n.clone().multiplyScalar(-0.2)).add(new THREE.Vector3(0, 0.08, 0));
    const c = juncao.clone().add(new THREE.Vector3((k % 3) * 0.02 - 0.02, -0.12, 0));
    const cv = new THREE.CatmullRomCurve3([a, b, b.clone().lerp(c, 0.5).add(new THREE.Vector3(0, 0, -0.05)), c]);
    const mat = matLinha({ cor: "#FFB59A", corK: 0.5, base: 0.45, pulsoCor: "#FF6A2A", pulsoK: 3.4, larg: 0.07 });
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(cv, 60, 0.011, 6, false), mat);
    mesh.renderOrder = 8;
    grupo.add(mesh);
    fibras.push({ mesh, mat });
  });
  const feixeCurva = curva([
    [juncao.x, juncao.y - 0.12, juncao.z], [juncao.x + 0.05, juncao.y + 0.6, juncao.z - 0.06], [juncao.x - 0.08, 1.4, juncao.z - 0.1], [juncao.x, 3.2, juncao.z - 0.05],
  ]);
  const feixeMat = matLinha({ cor: "#FFB59A", corK: 0.55, base: 0.5, pulsoCor: "#FF6A2A", pulsoK: 3.6, larg: 0.05 });
  const feixe = { mesh: new THREE.Mesh(new THREE.TubeGeometry(feixeCurva, 120, 0.03, 8, false), feixeMat), mat: feixeMat };
  feixe.mesh.renderOrder = 8;
  grupo.add(feixe.mesh);

  // gotas que escorrem até os sensores (S04)
  const rolam = sensores.slice(0, 5).map((s, k) => ({ de: pontoParede(s.p.y + 0.55 + 0.1 * k, Math.atan2(-s.p.z, s.p.x) + 0.08 * (k % 2 ? 1 : -1), 0.03), ate: s.p.clone().add(s.n.clone().multiplyScalar(0.11)) }));
  const rolaMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), gotasMat, rolam.length);
  rolaMesh.renderOrder = 37;
  grupo.add(rolaMesh);

  void smooth;
  void clamp;
  return {
    grupo,
    mats: { paredeF: vid.frente, paredeC: vid.costas, borda: mBorda, cupulaF: mCupula.frente, cupulaC: mCupula.costas },
    gotas,
    gotasMesh,
    gotasMat,
    sensores,
    nucleosMats,
    escalaSensores,
    fibras,
    feixe,
    rolam,
    rolaMesh,
  };
};

/** estado das gotas no quadro f: caem, achatam na parede e acendem a mancha correspondente */
export const atualizaGotasGarganta = (G: Garganta, f: number, oculta = 1) => {
  const m4 = new THREE.Matrix4();
  const spots = G.mats.paredeF.uniforms.uSpots.value as THREE.Vector4[];
  const spotsC = G.mats.paredeC.uniforms.uSpots.value as THREE.Vector4[];
  G.gotas.forEach((g, k) => {
    const t = clamp((f - g.ini) / g.dur);
    const queda = t * t; // acelera (gravidade)
    const p0 = new THREE.Vector3(g.x0, g.y + 2.6, g.z0);
    const p = p0.clone().lerp(g.alvo, queda);
    const grudou = clamp((f - g.ini - g.dur) / 10);
    const n = normalParede(g.y, g.phi);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    const achata = 1 - 0.62 * smooth(0, 1, grudou);
    const alonga = 1 + 0.6 * (t > 0 && t < 1 ? 1 : 0);
    const s = g.tam * (f < g.ini ? 0 : smooth(0, 0.2, t)) * oculta;
    if (grudou > 0) m4.compose(p, q, new THREE.Vector3(s * (1 + 0.35 * grudou), s * achata, s * (1 + 0.35 * grudou)));
    else m4.compose(p, new THREE.Quaternion(), new THREE.Vector3(s, s * alonga, s));
    G.gotasMesh.setMatrixAt(k, m4);
    const brilho = smooth(0, 1, grudou) * oculta;
    if (k < spots.length) {
      spots[k].set(g.alvo.x, g.alvo.y, g.alvo.z, brilho * 0.9);
      spotsC[k].set(g.alvo.x, g.alvo.y, g.alvo.z, brilho * 0.5);
    }
  });
  G.gotasMesh.instanceMatrix.needsUpdate = true;
};
