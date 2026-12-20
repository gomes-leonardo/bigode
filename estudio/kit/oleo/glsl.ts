// Trechos GLSL comuns do kit "oleo" (base copiada do kit pimenta): saída com ombro suave + sRGB, reflexo de caixas de luz de estúdio
// (reflexos especulares longos), ambiente em gradiente e pontilhado contra faixas (banding) no H.264.

export const GLSL_SAIDA = /* glsl */ `
vec3 ombro(vec3 c){
  // até 0.72 é linear; acima disso comprime suave para nunca estourar em branco chapado
  vec3 e = max(c - 0.72, 0.0);
  return min(c, vec3(0.72)) + 0.28 * (1.0 - exp(-e / 0.28));
}
vec3 paraSRGB(vec3 c){
  c = max(c, vec3(0.0));
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
float hash12(vec2 p){
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec3 saida(vec3 linearCor){
  vec3 s = paraSRGB(ombro(linearCor));
  // pontilhado de +-0,5/255 contra faixas nas sombras e gradientes
  s += (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
  return s;
}
`;

export const GLSL_RIG = /* glsl */ `
uniform vec3 uKeyDir; uniform vec3 uKeyCol;
uniform vec3 uFillDir; uniform vec3 uFillCol;
uniform vec3 uRimDir; uniform vec3 uRimCol;
uniform vec3 uAmb;
uniform vec3 uChao; uniform vec3 uCeu;
uniform vec3 uBoxD[4]; uniform vec3 uBoxT[4]; uniform vec4 uBoxS[4]; uniform vec3 uBoxC[4];
uniform float uExpo;
vec3 caixas(vec3 R){
  vec3 s = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec3 D = uBoxD[i];
    float c = dot(R, D);
    if (c <= 0.05) continue;
    vec3 T = uBoxT[i];
    vec3 B = cross(D, T);
    float a = dot(R, T) / c;
    float b = dot(R, B) / c;
    vec4 S = uBoxS[i];
    float m = (1.0 - smoothstep(S.x - S.z, S.x + S.z, abs(a))) * (1.0 - smoothstep(S.y - S.z, S.y + S.z, abs(b)));
    s += uBoxC[i] * m;
  }
  return s;
}
vec3 ambiente(vec3 R){
  return mix(uChao, uCeu, smoothstep(-0.45, 0.75, R.y));
}
`;
