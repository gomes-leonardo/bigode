// Material das TELAS (TV, celular, painéis): compõe os Shorts genéricos (texturas do palco), o feed que rola, a
// interface sem texto (coração, seta, barra de curtidas: nenhum número), o brilho/reflexo do vidro e o PORTAL
// (a tela mostra a fábrica em coordenada de tela: quando a tela enche o quadro, o que se vê é exatamente a cena de
// destino, sem flash). Tudo por uniform, função do quadro.
import * as THREE from "three";

const VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uA; uniform sampler2D uB; uniform sampler2D uPortal;
uniform float uS;        // rolagem do feed 0..1 (A sobe e sai, B entra por baixo)
uniform float uAsp;      // proporção da tela (largura/altura)
uniform float uModo;     // 0 = celular (Short cobre a tela), 1 = TV (coluna 9:16 no centro)
uniform float uPortalK;  // 0..1 quanto da tela é portal
uniform float uSwipe;    // 0..1: o portal sobe e o Short entra por baixo (troca de conteúdo como rolagem)
uniform vec2 uRes;
uniform float uBri;      // exposição da tela (controlada: nunca branco chapado)
uniform float uLikes;    // barra de curtidas 0..1
uniform float uPulso;    // pulso do coração da interface 0..1
uniform float uSeta;     // seta de curtida acesa 0..1
uniform float uT;
uniform vec3 uFundoA; uniform vec3 uFundoB;
varying vec2 vUv;

float sdCoracao(vec2 p){
  p.x = abs(p.x);
  if (p.y + p.x > 1.0) return sqrt(dot(p - vec2(0.25, 0.75), p - vec2(0.25, 0.75))) - sqrt(2.0) / 4.0;
  return sqrt(min(dot(p - vec2(0.0, 1.0), p - vec2(0.0, 1.0)), dot(p - 0.5 * max(p.x + p.y, 0.0), p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y);
}
float sdSeta(vec2 p){
  // seta para cima: triângulo + haste
  float tri = max(abs(p.x) * 0.9 + p.y * 0.55 - 0.45, -p.y - 0.05);
  float haste = max(abs(p.x) - 0.16, abs(p.y + 0.4) - 0.38);
  return min(tri, haste);
}
vec3 amostraShort(sampler2D t, vec2 uv){ return texture2D(t, clamp(uv, 0.0, 1.0)).rgb; }

// conteúdo de um "quadro" de Short na tela (celular: cobre; TV: coluna central sobre fundo desfocado)
vec3 conteudo(sampler2D t, vec2 uv, float y0){
  vec2 q = vec2(uv.x, uv.y - y0);
  if (uModo < 0.5) {
    // celular: Short 9:16 cobrindo a tela (corta as sobras dos lados)
    return amostraShort(t, vec2(0.5 + (q.x - 0.5) * uAsp / (9.0 / 16.0), q.y));
  }
  // TV: coluna 9:16 no centro, altura cheia
  float larg = (9.0 / 16.0) / uAsp;
  float x0 = 0.5 - larg * 0.5;
  vec2 s = vec2((q.x - x0) / larg, q.y);
  vec3 fundo = mix(uFundoA, uFundoB, q.y) * 0.32;
  float dentro = step(0.0, s.x) * step(s.x, 1.0);
  vec3 col = amostraShort(t, s);
  vec3 c = mix(fundo, col, dentro);
  // borda suave da coluna
  c += 0.04 * exp(-pow(min(abs(s.x), abs(1.0 - s.x)) * 40.0, 2.0));
  return c;
}

void main(){
  vec2 uv = vUv;
  vec3 c;
  // feed
  float v = uv.y;
  if (v >= uS) c = conteudo(uA, uv, uS);
  else c = conteudo(uB, uv, uS - 1.0);
  // interface (sem texto): coração, seta e barra de curtidas na coluna da direita
  vec2 px = vec2(uv.x * uAsp, uv.y);
  float xr = uModo < 0.5 ? uAsp * 0.86 : uAsp * 0.5 + (9.0/16.0) * 0.5 + 0.07;
  float esc = uModo < 0.5 ? 0.07 : 0.06;
  vec2 ph = (px - vec2(xr, 0.42)) / (esc * (1.0 + 0.25 * uPulso));
  float dh = sdCoracao(vec2(ph.x, ph.y + 0.5) * 1.0);
  c = mix(c, vec3(1.0, 0.23, 0.36) * (1.0 + 0.6 * uPulso), smoothstep(0.02, -0.02, dh));
  vec2 pa = (px - vec2(xr, 0.30)) / esc;
  float da = sdSeta(pa);
  c = mix(c, mix(vec3(0.95), vec3(0.36, 0.89, 0.69), uSeta), smoothstep(0.03, -0.03, da));
  // barra de curtidas (sobe)
  float bx = abs(px.x - xr) - esc * 0.22;
  float by0 = 0.52, by1 = 0.52 + 0.26 * uLikes;
  float barra = step(bx, 0.0) * step(by0, uv.y) * step(uv.y, by1);
  float trilho = step(bx, 0.0) * step(by0, uv.y) * step(uv.y, 0.78);
  c = mix(c, vec3(0.2, 0.25, 0.4), trilho * 0.5);
  c = mix(c, vec3(1.0, 0.36, 0.48), barra);
  // barrinha de progresso embaixo
  float prog = fract(uT * 0.25);
  float pb = step(abs(uv.y - 0.025), 0.006);
  c = mix(c, vec3(0.3), pb * 0.6);
  c = mix(c, vec3(1.0), pb * step(uv.x, prog));
  c *= uBri;
  // portal: a cena de destino em coordenada de tela; o swipe empurra o portal para cima
  if (uPortalK > 0.0) {
    float dv = abs(dFdy(vUv.y)) + abs(dFdx(vUv.y));
    float hpx = 1.0 / max(dv, 1e-6);
    float sw = uSwipe;
    vec2 fc = gl_FragCoord.xy;
    if (uv.y >= sw) {
      vec3 p = texture2D(uPortal, (fc - vec2(0.0, sw * hpx)) / uRes).rgb;
      c = mix(c, p, uPortalK);
    } else {
      vec3 sh = conteudo(uA, uv, sw - 1.0) * uBri;
      c = mix(c, sh, uPortalK);
    }
  }
  // vidro: reflexo diagonal suave e vinheta leve
  float sheen = exp(-pow((uv.x * uAsp - uv.y * 0.9 - 0.15) * 4.0, 2.0)) * 0.06 * (1.0 - 0.5 * uPortalK);
  c += vec3(sheen);
  float vig = smoothstep(0.85, 0.35, length((uv - 0.5) * vec2(1.0, 1.0)));
  c *= mix(0.88, 1.0, vig);
  gl_FragColor = vec4(c, 1.0);
}`;

export const criaMatTela = (o: { asp: number; modo: 0 | 1 }) => {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      uA: { value: null }, uB: { value: null }, uPortal: { value: null },
      uS: { value: 0 }, uAsp: { value: o.asp }, uModo: { value: o.modo }, uPortalK: { value: 0 }, uSwipe: { value: 0 },
      uRes: { value: new THREE.Vector2(1080, 1920) }, uBri: { value: 1 }, uLikes: { value: 0.3 }, uPulso: { value: 0 }, uSeta: { value: 0 },
      uT: { value: 0 }, uFundoA: { value: new THREE.Color("#FF7A59") }, uFundoB: { value: new THREE.Color("#6A2BD9") },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    toneMapped: false,
  });
  return m;
};
export type MatTela = ReturnType<typeof criaMatTela>;
