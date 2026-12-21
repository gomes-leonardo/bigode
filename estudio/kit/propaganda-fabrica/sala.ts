// SALA aconchegante à noite: paredes azul-noite com degradê, piso com reflexo suave, tapete, sofá estofado
// cinza-azulado com almofadas, rack, luminária de chão quente ao fundo e a TV grande (herói do quadro 0) com tela
// emissiva (material de telas.ts), reflexo, luz da tela projetada (RectAreaLight) e corações/setas de curtida
// subindo ao lado. Medidas em metros. criaSala() devolve o grupo e as peças que mudam por quadro.
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { PALETA, caixaRedonda, extrude, formaCoracao, formaSeta, matPadrao, rng, texGlow } from "./base";
import { criaMatTela } from "./telas";

export const TV = { c: new THREE.Vector3(0.25, 1.55, -3.05), w: 2.56, h: 1.44 } as const;
export const SOFA = { z: 1.0, x: 0, assento: 0.5 } as const;

const parede = (w: number, h: number, a: string, b: string) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
  uniforms: { uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: "uniform vec3 uA; uniform vec3 uB; varying vec2 vUv; void main(){ float k=smoothstep(0.0,1.0,vUv.y); vec3 c=mix(uA,uB,k); c*=0.85+0.15*smoothstep(0.0,0.5,min(vUv.x,1.0-vUv.x)); gl_FragColor=vec4(c,1.0); }",
}));

export const criaSala = () => {
  RectAreaLightUniformsLib.init();
  const g = new THREE.Group();
  // paredes e piso
  const fundo = parede(12, 6, "#15204A", "#0A1026");
  fundo.position.set(0, 3, -3.25);
  const esq = parede(12, 6, "#121B40", "#090E22");
  esq.position.set(-3.7, 3, 0);
  esq.rotation.y = Math.PI / 2;
  const dir = parede(12, 6, "#121B40", "#090E22");
  dir.position.set(3.9, 3, 0);
  dir.rotation.y = -Math.PI / 2;
  const tras = parede(12, 6, "#121B40", "#090E22");
  tras.position.set(0, 3, 6);
  tras.rotation.y = Math.PI;
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshPhysicalMaterial({ color: "#2A2440", roughness: 0.32, metalness: 0.05, clearcoat: 0.5, clearcoatRoughness: 0.35 }));
  piso.rotation.x = -Math.PI / 2;
  // tábuas do piso (faixas sutis)
  const tabuas = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "varying vec2 vUv; void main(){ float l = fract(vUv.x*40.0); float a = smoothstep(0.0,0.03,l)*smoothstep(1.0,0.97,l); gl_FragColor=vec4(0.0,0.0,0.0,(1.0-a)*0.25); }",
  }));
  tabuas.rotation.x = -Math.PI / 2;
  tabuas.position.y = 0.002;
  g.add(fundo, esq, dir, tras, piso, tabuas);
  // rodapé
  const rod = new THREE.Mesh(new THREE.BoxGeometry(12, 0.1, 0.03), matPadrao("#0A0F22"));
  rod.position.set(0, 0.05, -3.23);
  g.add(rod);
  // tapete
  const tapete = new THREE.Mesh(caixaRedonda(3.6, 2.6, 0.03, 0.18), matPadrao("#2E3D72", { roughness: 0.95 }));
  tapete.rotation.x = -Math.PI / 2;
  tapete.position.set(0.1, 0.016, -0.4);
  const tapete2 = new THREE.Mesh(caixaRedonda(3.2, 2.2, 0.031, 0.15), matPadrao("#3A4C8A", { roughness: 0.95 }));
  tapete2.rotation.x = -Math.PI / 2;
  tapete2.position.set(0.1, 0.018, -0.4);
  g.add(tapete, tapete2);

  // sofá estofado
  const tecido = matPadrao("#56658A", { roughness: 0.88 });
  const tecido2 = matPadrao("#62729A", { roughness: 0.85 });
  const sofa = new THREE.Group();
  const base = new THREE.Mesh(caixaRedonda(2.5, 0.34, 0.95, 0.08), tecido);
  base.position.set(0, 0.27, 0);
  const encosto = new THREE.Mesh(caixaRedonda(2.5, 0.62, 0.26, 0.1), tecido);
  encosto.position.set(0, 0.68, 0.38);
  const bE = new THREE.Mesh(caixaRedonda(0.24, 0.6, 0.98, 0.1), tecido);
  bE.position.set(-1.25, 0.42, 0.0);
  const bD = bE.clone();
  bD.position.x = 1.25;
  sofa.add(base, encosto, bE, bD);
  for (const x of [-0.56, 0.56]) {
    const assento = new THREE.Mesh(caixaRedonda(1.1, 0.16, 0.78, 0.07), tecido2);
    assento.position.set(x, 0.5, -0.06);
    const enc = new THREE.Mesh(caixaRedonda(1.05, 0.42, 0.2, 0.09), tecido2);
    enc.position.set(x, 0.82, 0.24);
    enc.rotation.x = -0.18;
    sofa.add(assento, enc);
  }
  const alm = new THREE.Mesh(caixaRedonda(0.42, 0.4, 0.14, 0.1), matPadrao("#E0A24A", { roughness: 0.9 }));
  alm.position.set(-0.98, 0.72, 0.12);
  alm.rotation.set(-0.2, 0.25, 0.12);
  const alm2 = new THREE.Mesh(caixaRedonda(0.4, 0.38, 0.14, 0.1), matPadrao("#3FB8C9", { roughness: 0.9 }));
  alm2.position.set(0.98, 0.72, 0.12);
  alm2.rotation.set(-0.2, -0.3, -0.1);
  sofa.add(alm, alm2);
  for (const x of [-1.2, 1.2]) for (const z of [-0.38, 0.38]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.1, 10), matPadrao("#2A1C12"));
    p.position.set(x, 0.05, z);
    sofa.add(p);
  }
  sofa.position.set(SOFA.x, 0, SOFA.z);
  g.add(sofa);

  // rack da TV
  const rack = new THREE.Mesh(caixaRedonda(3.0, 0.42, 0.45, 0.04), matPadrao("#3B2A22", { roughness: 0.55 }));
  rack.position.set(TV.c.x, 0.26, -2.95);
  const rackL = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.012, 0.01), new THREE.MeshBasicMaterial({ color: "#C98A4B" }));
  rackL.position.set(TV.c.x, 0.3, -2.72);
  g.add(rack, rackL);
  // TV: moldura fina preta fosca + tela
  const moldura = new THREE.Mesh(caixaRedonda(TV.w + 0.08, TV.h + 0.08, 0.06, 0.03), matPadrao("#0B0B10", { roughness: 0.7, metalness: 0.2 }));
  moldura.position.copy(TV.c);
  const pe = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.25), matPadrao("#111118", { metalness: 0.4, roughness: 0.4 }));
  pe.position.set(TV.c.x, 0.5, -2.98);
  const haste = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.05), matPadrao("#111118"));
  haste.position.set(TV.c.x, 0.68, -3.02);
  const matTV = criaMatTela({ asp: TV.w / TV.h, modo: 1 });
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(TV.w, TV.h), matTV);
  tela.position.set(TV.c.x, TV.c.y, TV.c.z + 0.032);
  g.add(moldura, pe, haste, tela);
  // brilho da tela no ar (halo) e reflexo no piso
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(TV.w * 2.0, TV.h * 2.2), new THREE.MeshBasicMaterial({ map: texGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color("#3A5BFF").multiplyScalar(0.35), toneMapped: false }));
  halo.position.set(TV.c.x, TV.c.y, TV.c.z - 0.02);
  const reflexo = new THREE.Mesh(new THREE.PlaneGeometry(TV.w * 1.3, 2.6), new THREE.MeshBasicMaterial({ map: texGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color("#6A7BFF").multiplyScalar(0.18), toneMapped: false }));
  reflexo.rotation.x = -Math.PI / 2;
  reflexo.position.set(TV.c.x, 0.02, -1.9);
  g.add(halo, reflexo);
  // luz da tela projetada no sofá e no Palito
  const luzTV = new THREE.RectAreaLight("#8FA8FF", 6, TV.w, TV.h);
  luzTV.position.set(TV.c.x, TV.c.y, TV.c.z + 0.05);
  luzTV.lookAt(TV.c.x, TV.c.y - 0.3, 2);
  g.add(luzTV);

  // luminária de chão quente ao fundo
  const lum = new THREE.Group();
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.55, 10), matPadrao("#1A1410", { metalness: 0.6, roughness: 0.4 }));
  poste.position.y = 0.78;
  const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.03, 24), matPadrao("#1A1410", { metalness: 0.6 }));
  const cupula = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 0.32, 32, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFB46A").multiplyScalar(1.15), side: THREE.DoubleSide, toneMapped: false }));
  cupula.position.y = 1.62;
  const lHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: texGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color("#FFA050").multiplyScalar(0.5), toneMapped: false }));
  lHalo.position.y = 1.62;
  lum.add(poste, pBase, cupula, lHalo);
  lum.position.set(-2.75, 0, -2.6);
  const luzLum = new THREE.PointLight("#FFA860", 3.2, 7, 1.6);
  luzLum.position.set(-2.75, 1.6, -2.55);
  g.add(lum, luzLum);
  // mesinha lateral com vaso
  const mesa = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.5, 28), matPadrao("#3B2A22", { roughness: 0.5 }));
  mesa.position.set(-1.75, 0.25, 1.05);
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.22, 20), matPadrao("#E0533F", { roughness: 0.4 }));
  vaso.position.set(-1.75, 0.61, 1.05);
  g.add(mesa, vaso);
  // quadro na parede (abstrato) e estante
  const quadro = new THREE.Mesh(caixaRedonda(0.7, 0.9, 0.03, 0.02), matPadrao("#1E2C5E"));
  quadro.position.set(-3.66, 1.8, -0.8);
  quadro.rotation.y = Math.PI / 2;
  const quadroC = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), matPadrao("#FFC93C", { roughness: 0.5 }));
  quadroC.position.set(-3.64, 1.85, -0.8);
  quadroC.rotation.y = Math.PI / 2;
  g.add(quadro, quadroC);
  // luz ambiente noturna
  const amb = new THREE.HemisphereLight("#5468B8", "#120E1C", 0.55);
  const lua = new THREE.DirectionalLight("#6F86FF", 0.5);
  lua.position.set(3, 4, 4);
  g.add(amb, lua);

  // corações e setas de curtida subindo ao lado da TV (instanciado, semente fixa)
  const NC = 22, NS = 8;
  const cor = new THREE.InstancedMesh(extrude(formaCoracao(), 0.08, 0.025), new THREE.MeshStandardMaterial({ color: PALETA.vermelho, emissive: new THREE.Color(PALETA.vermelho), emissiveIntensity: 0.9, roughness: 0.3 }), NC);
  const set = new THREE.InstancedMesh(extrude(formaSeta(), 0.06, 0.02), new THREE.MeshStandardMaterial({ color: "#FFFFFF", emissive: new THREE.Color(PALETA.menta), emissiveIntensity: 0.6, roughness: 0.3 }), NS);
  g.add(cor, set);
  const semC = Array.from({ length: NC }, (_, i) => { const r = rng(900 + i); return { x: TV.c.x + TV.w / 2 - 0.45 + r() * 0.9, z: TV.c.z + 0.25 + r() * 0.6, f: r(), s: 0.1 + r() * 0.1, w: r() * 6, leva: i < 8 }; });
  const semS = Array.from({ length: NS }, (_, i) => { const r = rng(1300 + i); return { x: TV.c.x + TV.w / 2 - 0.1 + r() * 0.4, z: TV.c.z + 0.3 + r() * 0.3, f: r(), s: 0.08 + r() * 0.05 }; });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  /** tau em quadros (contínuo na emenda do loop); leva 0..1 = rajada extra de corações; k = 0..1 visibilidade */
  const particulas = (tau: number, leva: number, k: number) => {
    semC.forEach((c, i) => {
      // período 118 quadros (divide 1770)
      const u = ((((tau / 118) + c.f) % 1) + 1) % 1;
      const extra = c.leva ? leva : 0;
      const s = c.s * Math.sin(Math.PI * u) * (k + extra * 0.6) * (1 + 0.6 * extra);
      E.set(0, 0.5 * Math.sin(u * 6 + c.w), 0.25 * Math.sin(u * 5 + c.w));
      Q.setFromEuler(E);
      P.set(c.x + 0.12 * Math.sin(u * 7 + c.w), TV.c.y - 0.7 + u * 2.1, c.z);
      S.set(s, s, s);
      M.compose(P, Q, S);
      cor.setMatrixAt(i, M);
    });
    semS.forEach((c, i) => {
      const u = ((((tau / 177) + c.f) % 1) + 1) % 1;
      const s = c.s * Math.sin(Math.PI * u) * k;
      Q.identity();
      P.set(c.x, TV.c.y - 0.6 + u * 1.9, c.z);
      S.set(s, s, s);
      M.compose(P, Q, S);
      set.setMatrixAt(i, M);
    });
    cor.instanceMatrix.needsUpdate = true;
    set.instanceMatrix.needsUpdate = true;
  };
  return { grupo: g, matTV, tela, luzTV, halo, reflexo, particulas, coracoes: cor, setas: set };
};
export type Sala = ReturnType<typeof criaSala>;
