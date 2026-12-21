// CELULAR 3D (bordas arredondadas, câmera, tela emissiva com o feed de Shorts) e os ÍCONES 3D de S03:
// cubo (3D), folha com linhas (roteiro), tesoura + timeline (edição), microfone (voz). Escala do Palito
// (cabeça = 0,28 m): o celular é estilizado, do tamanho das mãos dele.
import * as THREE from "three";
import { PALETA, caixaRedonda, matPadrao } from "./base";
import { criaMatTela } from "./telas";

export const CEL = { w: 0.13, h: 0.27, d: 0.014 } as const;

export const criaCelular = () => {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(caixaRedonda(CEL.w, CEL.h, CEL.d, 0.02, 4), new THREE.MeshPhysicalMaterial({ color: "#1B1E2B", metalness: 0.6, roughness: 0.3, clearcoat: 1 }));
  const aro = new THREE.Mesh(caixaRedonda(CEL.w + 0.005, CEL.h + 0.005, CEL.d * 0.7, 0.022, 3), new THREE.MeshPhysicalMaterial({ color: "#8E97B0", metalness: 0.9, roughness: 0.25 }));
  const mat = criaMatTela({ asp: (CEL.w - 0.01) / (CEL.h - 0.012), modo: 0 });
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(CEL.w - 0.01, CEL.h - 0.012), mat);
  tela.position.z = CEL.d / 2 + 0.0012;
  const ilha = new THREE.Mesh(caixaRedonda(0.032, 0.007, 0.002, 0.0034), new THREE.MeshBasicMaterial({ color: "#05060A" }));
  ilha.position.set(0, CEL.h / 2 - 0.014, CEL.d / 2 + 0.0025);
  const brilho = new THREE.Mesh(new THREE.PlaneGeometry(CEL.w * 2.6, CEL.h * 1.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: "#7FA0FF", toneMapped: false }));
  brilho.position.z = -0.01;
  g.add(aro, corpo, tela, ilha);
  return { grupo: g, tela, mat, brilho };
};
export type Celular = ReturnType<typeof criaCelular>;

const mBril = (cor: string, k = 0.35) => new THREE.MeshPhysicalMaterial({ color: cor, emissive: new THREE.Color(cor), emissiveIntensity: k, roughness: 0.3, clearcoat: 0.8 });

/** os 4 ícones de S03 (cada um ~0,13 m) */
export const criaIcones = () => {
  // cubo 3D com arestas claras
  const cubo = new THREE.Group();
  const c = new THREE.Mesh(caixaRedonda(0.11, 0.11, 0.11, 0.015), mBril("#7B5CFF"));
  const ar = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.118, 0.118, 0.118)), new THREE.LineBasicMaterial({ color: "#D9D0FF" }));
  cubo.add(c, ar);
  // folha de roteiro
  const folha = new THREE.Group();
  const papel = new THREE.Mesh(caixaRedonda(0.1, 0.13, 0.006, 0.008), matPadrao("#F6F2EA", { roughness: 0.7, emissive: new THREE.Color("#F6F2EA"), emissiveIntensity: 0.2 }));
  folha.add(papel);
  for (let i = 0; i < 5; i++) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(i === 0 ? 0.05 : 0.07 - (i % 2) * 0.015, 0.007, 0.002), new THREE.MeshBasicMaterial({ color: i === 0 ? PALETA.coral : "#5A6480" }));
    l.position.set(i === 0 ? -0.01 : -0.003 - (i % 2) * 0.007, 0.042 - i * 0.02, 0.0045);
    folha.add(l);
  }
  // tesoura + trilha de timeline
  const tes = new THREE.Group();
  const lam = mBril("#C9D2E8", 0.15);
  (lam as THREE.MeshPhysicalMaterial).metalness = 0.9;
  for (const s of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.006), lam);
    b.position.set(0.02, 0, s * 0.002);
    b.rotation.z = s * 0.28;
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.006, 8, 20), mBril(PALETA.coral));
    anel.position.set(-0.045, s * 0.024, 0);
    tes.add(b, anel);
  }
  const trilha = new THREE.Group();
  ["#3FD8FF", "#FFC93C", "#5BE3B0"].forEach((cc, i) => {
    const t = new THREE.Mesh(caixaRedonda(0.05 + i * 0.012, 0.014, 0.006, 0.004), mBril(cc, 0.5));
    t.position.set(-0.02 + i * 0.015, -0.05 - i * 0.018, 0);
    trilha.add(t);
  });
  tes.add(trilha);
  // microfone
  const mic = new THREE.Group();
  const cab = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.035, 6, 16), new THREE.MeshPhysicalMaterial({ color: "#B8C2DC", metalness: 0.8, roughness: 0.35 }));
  cab.position.y = 0.03;
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 10), matPadrao("#2A2F44"));
  cabo.position.y = -0.025;
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.005, 8, 24, Math.PI), mBril(PALETA.ciano, 0.6));
  arco.rotation.z = Math.PI;
  arco.position.y = 0.025;
  const baseM = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.008, 18), matPadrao("#2A2F44"));
  baseM.position.y = -0.056;
  mic.add(cab, cabo, arco, baseM);
  return [cubo, folha, tes, mic];
};
