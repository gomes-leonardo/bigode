// Vapor de capsaicina (laranja-avermelhado luminoso) e brilhos de fundo do kit "oleo" (base copiada do kit pimenta). Partículas instanciadas com
// semente fixa; todo movimento é função de uT (quadros) e todo ciclo tem período que divide 1500 (emenda do loop).
import * as THREE from "three";
import { linear } from "./base";
import { criaParticulas } from "./materiais";

/** coluna de vapor subindo em espiral a partir de um segmento (a cavidade da pimenta) */
export const criaVapor = (o: { n: number; seed: number; a: THREE.Vector3; b: THREE.Vector3; largura: number; altura: number; ordem?: number }) => {
  const uniforms = {
    uA: { value: o.a.clone() },
    uB: { value: o.b.clone() },
    uLarg: { value: o.largura },
    uAlt: { value: o.altura },
    uQtd: { value: 0.6 },
    uDens: { value: 1 },
    uEspiral: { value: 1.6 },
    uTam: { value: 1 },
    uVento: { value: new THREE.Vector3(0.22, 0, -0.08) },
    uCorJovem: { value: linear("#FF8F55", 1.0) },
    uCorMeio: { value: linear("#FF6A2A", 1.0) },
    uCorVelha: { value: linear("#C2361A", 1.0) },
    uBrilho: { value: 1.0 },
    uFade: { value: 1 },
  };
  const corpo = /* glsl */ `
    uniform vec3 uA; uniform vec3 uB; uniform float uLarg; uniform float uAlt; uniform float uQtd; uniform float uDens;
    uniform float uEspiral; uniform float uTam; uniform vec3 uVento; uniform vec3 uCorJovem; uniform vec3 uCorMeio;
    uniform vec3 uCorVelha; uniform float uBrilho; uniform float uFade;
    void particula(out vec3 centro, out float tam, out vec4 cor, out float giro, out vec2 estica){
      // período em quadros: 150, 250 ou 300 (todos dividem 1500)
      float P = aS2.w < 0.34 ? 150.0 : (aS2.w < 0.67 ? 250.0 : 300.0);
      float idade = fract((uT + aS1.x * P) / P);
      vec3 base = mix(uA, uB, aS1.y);
      vec3 dirL = normalize(cross(normalize(uB - uA), vec3(0.0, 1.0, 0.0)));
      base += dirL * (aS1.z - 0.5) * uLarg;
      float h = uAlt * pow(idade, 0.82);
      float ang = aS2.x * 6.2832 + idade * uEspiral * (0.7 + 0.6 * aS2.y);
      float rr = (0.04 + idade * 0.5) * (0.45 + aS2.z);
      centro = base + vec3(cos(ang) * rr, h, sin(ang) * rr) + uVento * idade * idade * 2.0;
      tam = mix(0.06, 0.42, pow(idade, 0.7)) * (0.55 + 0.9 * aS2.y) * uTam;
      float vida = smoothstep(0.0, 0.12, idade) * (1.0 - smoothstep(0.5, 1.0, idade));
      float ativo = 1.0 - smoothstep(uQtd - 0.1, uQtd, aS1.w);
      vec3 c = idade < 0.3 ? mix(uCorJovem, uCorMeio, idade / 0.3) : mix(uCorMeio, uCorVelha, (idade - 0.3) / 0.7);
      cor = vec4(c * uBrilho, vida * ativo * uDens * uFade * (0.2 + 0.16 * aS1.z));
      giro = aS2.x * 6.2832 + idade * (aS1.z - 0.5) * 2.5;
      estica = vec2(1.0, 1.0 + 0.35 * aS2.z);
    }
  `;
  return { ...criaParticulas({ n: o.n, seed: o.seed, corpo, uniforms, textura: true, mix: 0.35, ordem: o.ordem ?? 60 }), u: uniforms };
};

/** luzinhas desfocadas de fundo (bokeh), quentes ou frias, deriva lenta periódica (750 quadros) */
export const criaBokeh = (o: { n: number; seed: number; centro: THREE.Vector3; espalha: THREE.Vector3; cores: string[]; k: number; tam: [number, number]; ordem?: number }) => {
  const cs = o.cores.map((c) => linear(c));
  while (cs.length < 3) cs.push(cs[0]);
  const uniforms = {
    uC: { value: o.centro.clone() },
    uE: { value: o.espalha.clone() },
    uCor0: { value: cs[0] },
    uCor1: { value: cs[1] },
    uCor2: { value: cs[2] },
    uK: { value: o.k },
    uTamMin: { value: o.tam[0] },
    uTamMax: { value: o.tam[1] },
    uFade: { value: 1 },
  };
  const corpo = /* glsl */ `
    uniform vec3 uC; uniform vec3 uE; uniform vec3 uCor0; uniform vec3 uCor1; uniform vec3 uCor2; uniform float uK;
    uniform float uTamMin; uniform float uTamMax; uniform float uFade;
    void particula(out vec3 centro, out float tam, out vec4 cor, out float giro, out vec2 estica){
      float fase = uT / 750.0 * 6.2832;
      vec3 p = uC + (vec3(aS1.x, aS1.y, aS1.z) - 0.5) * 2.0 * uE;
      p.x += sin(fase + aS2.x * 6.2832) * 0.25;
      p.y += cos(fase * 2.0 + aS2.y * 6.2832) * 0.18;
      centro = p;
      tam = mix(uTamMin, uTamMax, aS2.z);
      vec3 c = aS2.w < 0.4 ? uCor0 : (aS2.w < 0.75 ? uCor1 : uCor2);
      float pisca = 0.75 + 0.25 * sin(fase * 2.0 + aS1.w * 6.2832);
      cor = vec4(c * uK * pisca, uFade * (0.45 + 0.55 * aS1.w));
      giro = 0.0;
      estica = vec2(1.0);
    }
  `;
  return { ...criaParticulas({ n: o.n, seed: o.seed, corpo, uniforms, aditivo: true, bokeh: true, ordem: o.ordem ?? -50 }), u: uniforms };
};
