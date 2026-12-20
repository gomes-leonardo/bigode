// Cenário "estúdio da pimenta" (kit "pimenta"): fundo grafite com halo quente, mesa escura com sombra de contato,
// metade cortada (heroína) + metade com a casca para cima, vapor de capsaicina, luzinhas quentes desfocadas.
import * as THREE from "three";
import { linear } from "./base";
import { GLSL_SAIDA } from "./glsl";
import { type Rig, criaFundo, criaRig } from "./materiais";
import { type MetadePimenta, criaMetadeCorte, criaMetadeCupula } from "./pimenta";
import { criaBokeh, criaVapor } from "./vapor";

export type EstadoPimenta = {
  tau: number; // tempo dos efeitos periódicos (quadros); tau = 0 no quadro 0 e no último quadro
  qtd: number; dens: number; espiral: number; // vapor
  varre: number; // 0 = brilho na posição do quadro 0; 1 = brilho depois de deslizar pela pele
  gota: number; // 0 = gota parada no topo da semente; 1 = escorreu
  gotaEscala: number; // 0..1
  giro: number; // órbita leve da pimenta (rad)
};

const criaMesa = () => {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uBase: { value: linear("#1d1714") },
      uLuz: { value: linear("#5a3a28", 0.35) },
      uSombraC: { value: new THREE.Vector2(0, 0) },
      uSombraEixo: { value: new THREE.Vector2(1, 0) },
      uSombraTam: { value: new THREE.Vector2(1.7, 0.34) },
    },
    vertexShader: /* glsl */ `varying vec3 vP; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `
      ${GLSL_SAIDA}
      uniform vec3 uBase; uniform vec3 uLuz; uniform vec2 uSombraC; uniform vec2 uSombraEixo; uniform vec2 uSombraTam;
      varying vec3 vP;
      void main(){
        vec2 q = vP.xz - uSombraC;
        vec2 e = vec2(dot(q, uSombraEixo), dot(q, vec2(-uSombraEixo.y, uSombraEixo.x)));
        float sd = length(e / uSombraTam);
        float sombra = 1.0 - 0.8 * (1.0 - smoothstep(0.35, 1.25, sd));
        float poca = exp(-dot(vP.xz - vec2(-0.3, -0.4), vP.xz - vec2(-0.3, -0.4)) / 5.5);
        float longe = smoothstep(3.0, 11.0, length(vP.xz));
        vec3 c = (uBase + uLuz * poca) * sombra;
        c = mix(c, uBase * 0.55, longe);
        gl_FragColor = vec4(saida(c), 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -90;
  return { mesh, mat };
};

export type CenaPimenta = {
  raiz: THREE.Group;
  rig: Rig;
  heroi: MetadePimenta;
  pivo: THREE.Group;
  atualiza: (e: EstadoPimenta) => void;
  fundoMat: THREE.ShaderMaterial;
  vaporU: ReturnType<typeof criaVapor>["u"];
};

export const ANG_PIMENTA = -0.96; // rad: a pimenta deitada na diagonal (cabo no fundo à esquerda, ponta na frente à direita)

export const criaCenaPimenta = (): CenaPimenta => {
  const rig = criaRig({
    key: [-0.55, 0.85, 0.32], keyCor: "#FFE2C2", keyK: 1.85,
    fill: [0.65, 0.3, 0.75], fillCor: "#B9C7DC", fillK: 0.32,
    rim: [0.35, 0.45, -0.9], rimCor: "#9EC6FF", rimK: 1.4,
    amb: "#3a241a", ambK: 0.2,
    chao: "#1c130f", chaoK: 0.12, ceu: "#463c36", ceuK: 0.3,
    caixas: [
      { dir: [-0.35, 0.92, 0.2], tan: [0.82, 0, 0.57], w: 1.4, h: 0.1, suave: 0.06, cor: "#FFF1E2", k: 7.5 },
      { dir: [0.62, 0.38, -0.69], tan: [0, 1, 0], w: 0.16, h: 1.1, suave: 0.08, cor: "#D9E8FF", k: 3.2 },
      { dir: [0.15, 0.7, 0.7], tan: [1, 0, 0], w: 0.55, h: 0.32, suave: 0.22, cor: "#FFE3CC", k: 1.4 },
      { dir: [-0.85, 0.5, 0.15], tan: [0.15, 0.2, 0.97], w: 0.07, h: 0.9, suave: 0.05, cor: "#FFFFFF", k: 5.5 },
    ],
    expo: 1,
  });
  const raiz = new THREE.Group();

  const fundo = criaFundo({ base: "#14110F", baseK: 0.55, halo: "#8a3a14", haloK: 0.07, haloDir: [0.0, -0.25, -1], haloLarg: 0.3, topo: "#0e0b0a", topoK: 0.5 });
  raiz.add(fundo.mesh);
  const mesa = criaMesa();
  raiz.add(mesa.mesh);

  const pivo = new THREE.Group();
  raiz.add(pivo);
  const heroi = criaMetadeCorte(rig, 7);
  // assenta a casca na mesa (y=0)
  heroi.grupo.position.y = -heroi.caixaLocal.min.y;
  const heroiBase = new THREE.Group();
  heroiBase.add(heroi.grupo);
  heroiBase.rotation.y = ANG_PIMENTA;
  pivo.add(heroiBase);

  const outra = criaMetadeCupula(rig);
  outra.mats.mPele.uniforms.uAlb.value.multiplyScalar(0.72);
  outra.mats.mPele.uniforms.uClear.value = 0.42;
  outra.mats.mPele.uniforms.uSpec.value = 0.3;
  const outraBase = new THREE.Group();
  outra.grupo.position.y = -new THREE.Box3().setFromObject(outra.grupo).min.y;
  outraBase.add(outra.grupo);
  outraBase.rotation.y = ANG_PIMENTA + 0.3;
  outraBase.position.set(1.5, 0, -0.2);
  pivo.add(outraBase);

  // vapor saindo da cavidade (pontos em coordenadas de mundo)
  raiz.updateMatrixWorld(true);
  const a = heroi.grupo.localToWorld(heroi.pontosVapor[0].clone());
  const b = heroi.grupo.localToWorld(heroi.pontosVapor[1].clone());
  a.y += 0.05;
  b.y += 0.05;
  const vapor = criaVapor({ n: 380, seed: 31, a, b, largura: 0.42, altura: 2.6, ordem: 60 });
  raiz.add(vapor.mesh);

  const bokeh = criaBokeh({ n: 18, seed: 5, centro: new THREE.Vector3(0.5, 0.0, -14), espalha: new THREE.Vector3(9, 1.0, 3), cores: ["#FF9A4A", "#E0602A", "#FFC27A"], k: 0.12, tam: [0.35, 0.9] });
  raiz.add(bokeh.mesh);

  // sombra de contato alinhada com a pimenta
  const c = new THREE.Vector3();
  heroi.grupo.getWorldPosition(c);
  mesa.mat.uniforms.uSombraC.value.set(c.x, c.z);
  mesa.mat.uniforms.uSombraEixo.value.set(Math.cos(-ANG_PIMENTA), Math.sin(-ANG_PIMENTA));

  // caixa 3 = brilho que desliza pela pele: gira em volta do eixo vertical
  const dirVarre = (k: number) => {
    const ang = -2.35 + k * 1.25;
    return new THREE.Vector3(Math.cos(ang) * 0.86, 0.48, Math.sin(ang) * 0.86).normalize();
  };

  const atualiza = (e: EstadoPimenta) => {
    vapor.mat.uniforms.uT.value = e.tau;
    vapor.u.uQtd.value = e.qtd;
    vapor.u.uDens.value = e.dens;
    vapor.u.uEspiral.value = e.espiral;
    bokeh.mat.uniforms.uT.value = e.tau;
    const d = dirVarre(e.varre);
    rig.uBoxD.value[3].copy(d);
    rig.uBoxT.value[3].copy(new THREE.Vector3(0, 1, 0).cross(d).normalize());
    heroi.gotaHeroi.position.copy(heroi.gotaHeroiCaminho(e.gota));
    const s = Math.max(1e-4, e.gotaEscala);
    heroi.gotaHeroi.scale.set(0.024 * s, 0.017 * s * (1 + 0.4 * e.gota), 0.024 * s);
    heroi.gotaHeroi.visible = e.gotaEscala > 0.001;
    pivo.rotation.y = e.giro;
  };

  return { raiz, rig, heroi, pivo, atualiza, fundoMat: fundo.mat, vaporU: vapor.u };
};
