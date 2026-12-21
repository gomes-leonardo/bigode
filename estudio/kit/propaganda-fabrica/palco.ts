// PALCO dos Shorts genéricos: uma cena 3D pequena (9:16) com um objeto bonito girando sobre um pedestal, fundo em
// degradê e brilhinhos. É renderizada em textura (WebGLRenderTarget) e aparece na TV, no celular e na fábrica.
// Sem texto, sem marca, sem rosto. aplica(id, t) escolhe o objeto e o tempo (s); tudo função pura.
import * as THREE from "three";
import { extrude, formaEngrenagem, rng, texGlow } from "./base";

export const FUNDOS: [string, string][] = [
  ["#FF7A59", "#6A2BD9"], // copo
  ["#1B2A6B", "#3FD8FF"], // planeta
  ["#FFB13C", "#E0336A"], // fruta
  ["#2FB98C", "#173A7A"], // osso
  ["#7B5CFF", "#FF5FA2"], // engrenagem
  ["#FF5FA2", "#FFD45C"], // donut
];
export const N_SHORTS = FUNDOS.length;

const std = (cor: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.35, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2, ...o });

const criaObjetos = () => {
  const objs: THREE.Group[] = [];
  // 0 copo de suco com canudo
  {
    const g = new THREE.Group();
    const vidro = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 1.1, 40, 1, true), std("#DDF4FF", { transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide }));
    const suco = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.32, 0.8, 40), std("#FF8A1F", { roughness: 0.2 }));
    suco.position.y = -0.13;
    const canudo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.2, 12), std("#FF3B5C"));
    canudo.position.set(0.12, 0.35, 0);
    canudo.rotation.z = -0.25;
    const fatia = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24), std("#FFE14D"));
    fatia.position.set(-0.36, 0.5, 0);
    fatia.rotation.x = Math.PI / 2;
    g.add(vidro, suco, canudo, fatia);
    objs.push(g);
  }
  // 1 planeta com anel
  {
    const g = new THREE.Group();
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), std("#7FD8FF", { roughness: 0.5 }));
    const faixa = new THREE.Mesh(new THREE.SphereGeometry(0.505, 48, 8, 0, Math.PI * 2, 1.25, 0.3), std("#3A6BFF", { roughness: 0.5 }));
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 64), std("#FFD45C", { metalness: 0.3 }));
    anel.rotation.x = Math.PI / 2.3;
    const lua = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), std("#F3E6CF"));
    lua.position.set(0.85, 0.35, 0);
    g.add(p, faixa, anel, lua);
    objs.push(g);
  }
  // 2 fruta (maçã com folha)
  {
    const g = new THREE.Group();
    const geo = new THREE.SphereGeometry(0.5, 48, 32);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), x = pos.getX(i), z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const k = 1 - 0.22 * Math.exp(-((y - 0.5) ** 2) / 0.02) * (1 - r * 1.5) - 0.12 * Math.exp(-((y + 0.5) ** 2) / 0.02);
      pos.setY(i, y * 0.92 * k);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, std("#E8283C", { roughness: 0.25 }));
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.25, 8), std("#6B3A1E"));
    cab.position.y = 0.5;
    const folha = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 8), std("#3FBF5A"));
    folha.scale.set(1, 0.25, 0.5);
    folha.position.set(0.14, 0.56, 0);
    folha.rotation.z = 0.5;
    g.add(m, cab, folha);
    objs.push(g);
  }
  // 3 osso
  {
    const g = new THREE.Group();
    const mt = std("#F6EEDC", { roughness: 0.55 });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 20), mt);
    c.rotation.z = Math.PI / 2;
    g.add(c);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), mt);
      b.position.set(sx * 0.48, sy * 0.12, 0);
      g.add(b);
    }
    g.rotation.z = 0.4;
    objs.push(g);
  }
  // 4 engrenagem
  {
    const g = new THREE.Group();
    const e = new THREE.Mesh(extrude(formaEngrenagem(12, 0.8, 0.26), 0.2, 0.03), std("#C9D2E8", { metalness: 0.85, roughness: 0.25 }));
    e.scale.setScalar(0.55);
    const e2 = new THREE.Mesh(extrude(formaEngrenagem(8, 0.75, 0.22), 0.2, 0.03), std("#FFC93C", { metalness: 0.8, roughness: 0.3 }));
    e2.scale.setScalar(0.3);
    e2.position.set(0.55, -0.42, 0.05);
    g.add(e, e2);
    objs.push(g);
  }
  // 5 donut com cobertura
  {
    const g = new THREE.Group();
    const massa = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.18, 24, 48), std("#E0A15A", { roughness: 0.6 }));
    const cob = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.185, 24, 48, Math.PI * 2), std("#FF5FA2", { roughness: 0.2 }));
    cob.scale.set(1, 1, 0.75);
    cob.position.z = 0.05;
    g.add(massa, cob);
    const r = rng(77);
    const cores = ["#FFFFFF", "#3FD8FF", "#FFD45C", "#5BE3B0"];
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, rr = 0.36 + (r() - 0.5) * 0.22;
      const gr = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.05, 2, 6), std(cores[i % 4]));
      gr.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0.2);
      gr.rotation.z = r() * 3;
      g.add(gr);
    }
    g.rotation.x = -0.5;
    objs.push(g);
  }
  return objs;
};

export const criaPalco = (env: THREE.Texture | null) => {
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 9 / 16, 0.1, 30);
  cam.position.set(0, 0.25, 4.2);
  cam.lookAt(0, 0.05, 0);
  cena.environment = env;
  // fundo em degradê (shader numa placa atrás)
  const fundoMat = new THREE.ShaderMaterial({
    uniforms: { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uT: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: `uniform vec3 uA; uniform vec3 uB; uniform float uT; varying vec2 vUv;
      void main(){ float k = smoothstep(0.0, 1.0, vUv.y + 0.08*sin(uT*1.3 + vUv.x*3.0));
        vec3 c = mix(uA, uB, k); float r = length((vUv - vec2(0.5,0.55))*vec2(1.0,1.6));
        c += 0.25*vec3(1.0)*exp(-r*r*6.0); gl_FragColor = vec4(c*0.85, 1.0); }`,
    depthWrite: false,
  });
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(6, 9), fundoMat);
  fundo.position.z = -3;
  cena.add(fundo);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.78, 0.18, 48), new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", roughness: 0.25, clearcoat: 1 }));
  pedestal.position.y = -0.95;
  cena.add(pedestal);
  cena.add(new THREE.HemisphereLight("#FFFFFF", "#404060", 1.2));
  const key = new THREE.DirectionalLight("#FFFFFF", 2.4);
  key.position.set(2, 3, 3);
  cena.add(key);
  const rim = new THREE.DirectionalLight("#9FE8FF", 1.6);
  rim.position.set(-3, 1, -2);
  cena.add(rim);
  const objs = criaObjetos();
  const pivo = new THREE.Group();
  objs.forEach((o) => { o.visible = false; pivo.add(o); });
  cena.add(pivo);
  // brilhinhos subindo (instanciado, semente fixa)
  const NB = 18;
  const bril = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#FFFFFF" }), NB);
  cena.add(bril);
  const sem = Array.from({ length: NB }, (_, i) => { const r = rng(500 + i); return { x: (r() - 0.5) * 2.2, f: r(), s: 0.05 + r() * 0.09, z: -0.5 + r() }; });
  const M = new THREE.Matrix4();
  const cA = new THREE.Color(), cB = new THREE.Color();
  /** id do Short (0..5) e tempo t (s); `giro` extra (rad) para batidas */
  const aplica = (id: number, t: number, giro = 0) => {
    const k = ((id % N_SHORTS) + N_SHORTS) % N_SHORTS;
    objs.forEach((o, i) => { o.visible = i === k; });
    fundoMat.uniforms.uA.value.copy(cA.set(FUNDOS[k][0]));
    fundoMat.uniforms.uB.value.copy(cB.set(FUNDOS[k][1]));
    fundoMat.uniforms.uT.value = t;
    // período de giro 4 s = 240 quadros (divide 1770? não; o vídeo usa tau contínuo na emenda)
    pivo.rotation.set(0.15 * Math.sin(t * 1.1), t * 1.5708 + giro, 0.08 * Math.sin(t * 0.9));
    pivo.position.y = 0.05 + 0.06 * Math.sin(t * 2.2);
    sem.forEach((b, i) => {
      const u = (((t * 0.35 + b.f) % 1) + 1) % 1;
      const s = b.s * Math.sin(Math.PI * u);
      M.makeScale(s, s, s).setPosition(b.x, -1 + u * 2.6, b.z);
      bril.setMatrixAt(i, M);
    });
    bril.instanceMatrix.needsUpdate = true;
  };
  return { cena, cam, aplica };
};
export type Palco = ReturnType<typeof criaPalco>;
