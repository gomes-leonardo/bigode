// FÁBRICA DE VÍDEOS COM IA: bancada 3D elegante (tampo escuro brilhante, filetes de luz ciano), painel com o bloco
// de prompt (linhas abstratas, sem palavras), trilhas de "edição" que se montam sozinhas sobre o tampo (quadros
// verticais com Shorts 3D, blocos de legenda, forma de onda da voz em barras ciano, ondas de SFX, faixa de música),
// engrenagens e esteira ao fundo, partículas de luz. Medidas em metros, origem no centro da bancada, no piso.
import * as THREE from "three";
import { PALETA, caixaRedonda, extrude, formaEngrenagem, matBrilho, matPadrao, rng, texGlow } from "./base";
import { criaMatTela } from "./telas";

export const BANCADA = { w: 8.0, cx: -2.2, d: 0.95, y: 0.95 } as const;
export const QUADROS_X = [-0.95, -0.55, -0.15];
export const ESTEIRA = { x: 2.15, z0: -2.6, z1: 0.6, y: 0.78 } as const;

const linhaLuz = (w: number, h: number, d: number, cor: string, k = 2.2) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matBrilho(cor, k));

/** painel do prompt (shader): caixa de vidro escuro com borda ciano, linhas abstratas que acendem, cursor */
const criaMatPrompt = () => new THREE.ShaderMaterial({
  uniforms: { uK: { value: 0 }, uLinhas: { value: 0 }, uT: { value: 0 }, uBri: { value: 1 } },
  toneMapped: false,
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: /* glsl */ `
    uniform float uK; uniform float uLinhas; uniform float uT; uniform float uBri; varying vec2 vUv;
    float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }
    void main(){
      vec2 p = (vUv - 0.5) * vec2(1.65, 1.0);
      vec3 c = vec3(0.035, 0.05, 0.11) + 0.05 * vec3(0.1, 0.4, 0.6) * (1.0 - vUv.y);
      // grade sutil
      vec2 gq = fract(vUv * vec2(33.0, 20.0)); c += 0.012 * (step(gq.x, 0.04) + step(gq.y, 0.06));
      // caixa do prompt
      float d = rbox(p - vec2(0.0, 0.04), vec2(0.66, 0.3), 0.06);
      float borda = smoothstep(0.012, 0.0, abs(d)) * uK;
      c += vec3(0.25, 0.85, 1.0) * borda * 1.6;
      c += vec3(0.25, 0.85, 1.0) * 0.08 * smoothstep(0.08, 0.0, abs(d)) * uK;
      // linhas abstratas (barras arredondadas) que acendem uma a uma
      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float on = clamp(uLinhas * 5.0 - fi, 0.0, 1.0);
        float wl = (fi == 4.0 ? 0.32 : 0.5 - 0.08 * mod(fi * 1.7, 2.0)) * on;
        vec2 q = p - vec2(-0.56 + wl, 0.24 - fi * 0.105);
        float b = rbox(q, vec2(max(wl, 0.001), 0.018), 0.018);
        vec3 cl = fi == 0.0 ? vec3(1.0, 0.83, 0.36) : vec3(0.75, 0.85, 1.0);
        c = mix(c, cl * 0.9, smoothstep(0.004, -0.004, b) * step(0.001, on));
      }
      // cursor piscando (período 30 quadros = 0,5 s)
      float n = floor(uLinhas * 5.0); float last = clamp(uLinhas * 5.0 - n, 0.0, 1.0);
      float cx = -0.56 + 2.0 * (n >= 4.0 ? 0.32 : 0.5) * last + 0.02;
      vec2 cq = p - vec2(cx, 0.24 - min(n, 4.0) * 0.105);
      float cur = smoothstep(0.004, -0.004, rbox(cq, vec2(0.008, 0.03), 0.004)) * step(0.5, fract(uT * 2.0)) * uK;
      c += vec3(0.3, 0.9, 1.0) * cur;
      // botão "gerar" (círculo com seta, sem texto)
      float bt = length(p - vec2(0.58, -0.2)) - 0.05;
      c = mix(c, vec3(0.25, 0.85, 1.0) * (0.6 + 0.6 * uK), smoothstep(0.005, -0.005, bt) * uK);
      c *= uBri;
      gl_FragColor = vec4(c, 1.0);
    }`,
});

export const criaFabrica = () => {
  const g = new THREE.Group();
  // piso escuro brilhante com grade ciano sutil
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshPhysicalMaterial({ color: "#0B1022", roughness: 0.22, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.15 }));
  piso.rotation.x = -Math.PI / 2;
  const grade = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "varying vec2 vUv; void main(){ vec2 q=fract(vUv*40.0); float l=max(smoothstep(0.03,0.0,q.x),smoothstep(0.03,0.0,q.y)); float f=smoothstep(0.5,0.05,length(vUv-0.5)); gl_FragColor=vec4(0.25,0.85,1.0,l*0.22*f); }",
  }));
  grade.rotation.x = -Math.PI / 2;
  grade.position.y = 0.003;
  // fundo: parede curva azul-noite
  const fundo = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 12, 64, 1, true, Math.PI * 0.55, Math.PI * 0.9), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "varying vec3 vP; void main(){ float k=smoothstep(-2.0,6.0,vP.y); vec3 c=mix(vec3(0.07,0.1,0.22),vec3(0.02,0.03,0.08),k); c+=vec3(0.05,0.2,0.3)*exp(-pow((vP.y-1.2)*0.6,2.0))*0.6; gl_FragColor=vec4(c,1.0); }",
  }));
  fundo.position.set(0, 4, 2);
  g.add(piso, grade, fundo);

  // bancada
  const tampoMat = new THREE.MeshPhysicalMaterial({ color: "#0F1430", roughness: 0.12, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.05 });
  const tampo = new THREE.Mesh(caixaRedonda(BANCADA.w, BANCADA.d, 0.07, 0.05), tampoMat);
  tampo.rotation.x = -Math.PI / 2;
  tampo.position.set(BANCADA.cx, BANCADA.y, 0);
  const corpo = new THREE.Mesh(caixaRedonda(BANCADA.w - 0.12, BANCADA.y - 0.1, BANCADA.d - 0.14, 0.05), new THREE.MeshPhysicalMaterial({ color: "#151B3D", roughness: 0.35, metalness: 0.4, clearcoat: 0.6 }));
  corpo.position.set(BANCADA.cx, (BANCADA.y - 0.1) / 2 + 0.04, 0);
  const filetes = new THREE.Group();
  const fF = linhaLuz(BANCADA.w - 0.06, 0.012, 0.012, PALETA.ciano);
  fF.position.set(0, BANCADA.y - 0.028, BANCADA.d / 2 + 0.004);
  const fF2 = linhaLuz(BANCADA.w - 0.2, 0.008, 0.008, PALETA.ciano, 1.4);
  fF2.position.set(0, 0.12, BANCADA.d / 2 - 0.06);
  const fE = linhaLuz(0.012, 0.012, BANCADA.d - 0.06, PALETA.ciano);
  fE.position.set(-BANCADA.w / 2 - 0.004, BANCADA.y - 0.028, 0);
  const fD = fE.clone();
  fD.position.x = BANCADA.w / 2 + 0.004;
  filetes.add(fF, fF2, fE, fD);
  filetes.position.x = BANCADA.cx;
  g.add(tampo, corpo, filetes);
  const brilhoBanc = new THREE.Mesh(new THREE.PlaneGeometry(BANCADA.w * 1.5, 1.6), new THREE.MeshBasicMaterial({ map: texGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(PALETA.ciano).multiplyScalar(0.18), toneMapped: false }));
  brilhoBanc.rotation.x = -Math.PI / 2;
  brilhoBanc.position.set(BANCADA.cx, 0.01, 0.9);
  g.add(brilhoBanc);

  // painel do prompt sobre a bancada
  const painel = new THREE.Group();
  const pMold = new THREE.Mesh(caixaRedonda(1.5, 0.92, 0.05, 0.04), new THREE.MeshPhysicalMaterial({ color: "#0A0E20", metalness: 0.6, roughness: 0.3 }));
  const matPrompt = criaMatPrompt();
  const pTela = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.86), matPrompt);
  pTela.position.z = 0.027;
  const pBorda = linhaLuz(1.5, 0.008, 0.008, PALETA.ciano, 1.8);
  pBorda.position.set(0, -0.465, 0.02);
  const pHaste = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.04), matPadrao("#141A36", { metalness: 0.5 }));
  pHaste.position.set(0, -0.6, -0.03);
  painel.add(pMold, pTela, pBorda, pHaste);
  painel.position.set(0.55, BANCADA.y + 0.78, -0.26);
  painel.rotation.x = -0.08;
  g.add(painel);

  // quadros verticais com Shorts prontos (texturas do palco)
  const quadros = QUADROS_X.map((x) => {
    const q = new THREE.Group();
    const mold = new THREE.Mesh(caixaRedonda(0.3, 0.52, 0.025, 0.025), new THREE.MeshPhysicalMaterial({ color: "#0C1026", metalness: 0.5, roughness: 0.3 }));
    const mat = criaMatTela({ asp: 0.27 / 0.48, modo: 0 });
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.48), mat);
    t.position.z = 0.014;
    const aro = linhaLuz(0.3, 0.006, 0.006, PALETA.ciano, 1.6);
    aro.position.set(0, -0.265, 0.01);
    q.add(mold, t, aro);
    q.userData = { x, mat };
    g.add(q);
    return q;
  });
  // blocos de legenda (barras manteiga/brancas deitadas como trilha)
  const legendas = new THREE.Group();
  const legW = [0.22, 0.16, 0.26, 0.18];
  let lx = -1.15;
  legW.forEach((w, i) => {
    const b = new THREE.Mesh(caixaRedonda(w, 0.05, 0.03, 0.02), new THREE.MeshPhysicalMaterial({ color: i % 2 ? "#FFFFFF" : PALETA.manteiga, emissive: new THREE.Color(i % 2 ? "#FFFFFF" : PALETA.manteiga), emissiveIntensity: 0.35, roughness: 0.3 }));
    b.position.set(lx + w / 2, 0, 0);
    lx += w + 0.04;
    legendas.add(b);
  });
  g.add(legendas);
  // forma de onda da voz: barras ciano (instanciadas) numa trilha
  const NB = 36;
  const onda = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, 1, 0.018), matBrilho(PALETA.ciano, 1.8), NB);
  g.add(onda);
  const ondaBase = linhaLuz(0.95, 0.006, 0.05, "#1B4A66", 1);
  g.add(ondaBase);
  // ondas de SFX: anéis concêntricos que pulsam
  const sfx = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.05 + i * 0.035, 0.006, 8, 40), matBrilho(i === 1 ? PALETA.menta : PALETA.ciano, 1.6, { transparent: true }));
    r.rotation.x = -Math.PI / 2;
    sfx.add(r);
  }
  const sfx2 = sfx.clone();
  g.add(sfx, sfx2);
  // faixa de música (barra com notas)
  const musica = new THREE.Group();
  const mBarra = new THREE.Mesh(caixaRedonda(0.7, 0.04, 0.02, 0.015), new THREE.MeshPhysicalMaterial({ color: "#7B5CFF", emissive: new THREE.Color("#7B5CFF"), emissiveIntensity: 0.5, roughness: 0.3 }));
  musica.add(mBarra);
  for (let i = 0; i < 4; i++) {
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), matBrilho("#FFFFFF", 1.2));
    n.position.set(-0.24 + i * 0.16, 0.03 + (i % 2) * 0.02, 0.02);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.06, 0.005), matBrilho("#FFFFFF", 1.2));
    h.position.set(-0.24 + i * 0.16 + 0.016, 0.06 + (i % 2) * 0.02, 0.02);
    musica.add(n, h);
  }
  g.add(musica);

  // engrenagens ao fundo (discretas, girando)
  const engMat = new THREE.MeshPhysicalMaterial({ color: "#1C2550", metalness: 0.8, roughness: 0.35, emissive: new THREE.Color("#0A2A40"), emissiveIntensity: 0.4 });
  const engs = [
    { r: 1.1, x: -2.6, y: 2.6, z: -3.6, n: 14, v: 1 },
    { r: 0.7, x: -1.1, y: 3.2, z: -3.7, n: 10, v: -1.57 },
    { r: 0.85, x: 3.3, y: 2.9, z: -3.5, n: 12, v: 1.3 },
    { r: 0.9, x: -5.0, y: 2.65, z: -3.6, n: 12, v: -1.2 },
  ].map((e) => {
    const m = new THREE.Mesh(extrude(formaEngrenagem(e.n, 0.82, 0.3), 0.14, 0.03), engMat);
    m.scale.setScalar(e.r);
    m.position.set(e.x, e.y, e.z);
    m.userData = e;
    g.add(m);
    return m;
  });
  // esteira (à direita da bancada, vindo do fundo para a frente)
  const est = new THREE.Group();
  const estL = ESTEIRA.z1 - ESTEIRA.z0;
  const estBase = new THREE.Mesh(caixaRedonda(0.62, estL, 0.08, 0.03), new THREE.MeshPhysicalMaterial({ color: "#131936", metalness: 0.5, roughness: 0.4 }));
  estBase.rotation.x = -Math.PI / 2;
  const estFaixaMat = new THREE.ShaderMaterial({
    uniforms: { uO: { value: 0 } }, toneMapped: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform float uO; varying vec2 vUv; void main(){ float l=fract(vUv.y*24.0+uO); vec3 c=vec3(0.06,0.08,0.16)+vec3(0.05,0.25,0.35)*smoothstep(0.1,0.0,abs(l-0.5)); gl_FragColor=vec4(c,1.0); }",
  });
  const estFaixa = new THREE.Mesh(new THREE.PlaneGeometry(0.54, estL), estFaixaMat);
  estFaixa.rotation.x = -Math.PI / 2;
  estFaixa.position.y = 0.042;
  const estLuz = linhaLuz(0.01, 0.01, estL, PALETA.ciano, 1.6);
  estLuz.position.set(0.31, 0.03, 0);
  const estLuz2 = estLuz.clone();
  estLuz2.position.x = -0.31;
  est.add(estBase, estFaixa, estLuz, estLuz2);
  for (const z of [-1.2, 0.0, 1.2]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, ESTEIRA.y - 0.04, 0.06), matPadrao("#0E1330", { metalness: 0.5 }));
    p.position.set(0, -(ESTEIRA.y - 0.04) / 2, z);
    est.add(p);
  }
  est.position.set(ESTEIRA.x, ESTEIRA.y, (ESTEIRA.z0 + ESTEIRA.z1) / 2);
  g.add(est);
  // Short pronto que a esteira entrega
  const pronto = new THREE.Group();
  const prMold = new THREE.Mesh(caixaRedonda(0.34, 0.6, 0.03, 0.03), new THREE.MeshPhysicalMaterial({ color: "#0C1026", metalness: 0.5, roughness: 0.3 }));
  const prMat = criaMatTela({ asp: 0.31 / 0.56, modo: 0 });
  const prTela = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.56), prMat);
  prTela.position.z = 0.017;
  const prHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshBasicMaterial({ map: texGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(PALETA.ciano).multiplyScalar(0.5), toneMapped: false }));
  prHalo.position.z = -0.03;
  pronto.add(prHalo, prMold, prTela);
  g.add(pronto);

  // partículas de luz (instanciadas, semente fixa)
  const NP = 140;
  const part = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(PALETA.ciano).multiplyScalar(0.9), toneMapped: false }), NP);
  g.add(part);
  const semP = Array.from({ length: NP }, (_, i) => { const r = rng(4000 + i); return { x: -4 + r() * 11, y: 0.2 + r() * 3.6, z: -3.2 + r() * 4.5, f: r(), s: 0.015 + r() * 0.035, w: r() * 6 }; });

  // luzes
  const amb = new THREE.HemisphereLight("#6A86FF", "#0A0E1C", 0.7);
  const key = new THREE.DirectionalLight("#CFE0FF", 1.4);
  key.position.set(-2, 5, 4);
  const luzC = new THREE.PointLight(PALETA.ciano, 4, 6, 1.5);
  luzC.position.set(0, BANCADA.y + 0.5, 0.9);
  const luzC2 = new THREE.PointLight("#7B5CFF", 3, 8, 1.5);
  luzC2.position.set(3.5, 2.2, 1.5);
  g.add(amb, key, luzC, luzC2);

  const M = new THREE.Matrix4(), Qt = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
  /** partículas e engrenagens: tau em quadros (períodos que dividem 1770: 590, 885) */
  const ambiente = (tau: number, camQ: THREE.Quaternion) => {
    semP.forEach((p, i) => {
      const u = ((((tau / 590) + p.f) % 1) + 1) % 1;
      const s = p.s * (0.6 + 0.4 * Math.sin(Math.PI * 2 * (tau / 59) + p.w)) * Math.sin(Math.PI * u);
      P.set(p.x + 0.15 * Math.sin(u * 12 + p.w), p.y + u * 1.2, p.z);
      S.set(s, s, s);
      M.compose(P, camQ, S);
      part.setMatrixAt(i, M);
    });
    part.instanceMatrix.needsUpdate = true;
    engs.forEach((e) => { e.rotation.z = ((e.userData.v as number) * Math.PI * 2 * tau) / 885; });
    estFaixaMat.uniforms.uO.value = -tau / 59;
  };
  /** forma de onda da voz: barras com altura animada (k = 0..1 aparição, pulso = 0..1 batida) */
  const aplicaOnda = (x0: number, y: number, z: number, k: number, tau: number, pulso: number) => {
    for (let i = 0; i < NB; i++) {
      const u = i / (NB - 1);
      const env = Math.sin(Math.PI * u) ** 0.6;
      const h = (0.03 + 0.14 * env * (0.55 + 0.45 * Math.sin(tau * 0.35 + i * 0.9) * Math.sin(tau * 0.13 + i * 0.37)) * (1 + 0.6 * pulso)) * k;
      Qt.identity();
      P.set(x0 + u * 0.92, y + h / 2, z);
      S.set(1, Math.max(1e-4, h), 1);
      M.compose(P, Qt, S);
      onda.setMatrixAt(i, M);
    }
    onda.instanceMatrix.needsUpdate = true;
    ondaBase.position.set(x0 + 0.46, y, z);
    ondaBase.scale.set(Math.max(1e-3, k), 1, 1);
  };
  return { grupo: g, painel, matPrompt, quadros, legendas, onda, aplicaOnda, sfx, sfx2, musica, pronto, prMat, filetes, est, ambiente, luzC, brilhoBanc, part };
};
export type Fabrica = ReturnType<typeof criaFabrica>;

// ------------------------------------------------------------------ cartões de valor e etiqueta de preço
/** cartão 3D de vidro fosco com borda luminosa, ícone 3D e texto (textura) */
export const criaCartao = (tex: THREE.Texture, icone: THREE.Object3D, corBorda: string) => {
  const g = new THREE.Group();
  const W = 0.66, H = 0.86;
  const vidro = new THREE.Mesh(caixaRedonda(W, H, 0.035, 0.06), new THREE.MeshPhysicalMaterial({ color: "#9FB4FF", roughness: 0.35, metalness: 0, transparent: true, opacity: 0.32, clearcoat: 1, clearcoatRoughness: 0.2, depthWrite: false }));
  const fundo = new THREE.Mesh(caixaRedonda(W - 0.02, H - 0.02, 0.01, 0.055), new THREE.MeshBasicMaterial({ color: "#0D1638", transparent: true, opacity: 0.78 }));
  fundo.position.z = -0.006;
  const borda = new THREE.Mesh(new THREE.ShapeGeometry((() => {
    const s = new THREE.Shape();
    const ext = (w: number, h: number, r: number, path: THREE.Path | THREE.Shape, inv = false) => {
      const x = -w / 2, y = -h / 2;
      const pts: [number, number][] = [];
      const n = 6;
      const canto = (cx: number, cy: number, a0: number) => { for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI / 2); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
      canto(x + w - r, y + r, -Math.PI / 2); canto(x + w - r, y + h - r, 0); canto(x + r, y + h - r, Math.PI / 2); canto(x + r, y + r, Math.PI);
      if (inv) pts.reverse();
      path.moveTo(pts[0][0], pts[0][1]);
      pts.slice(1).forEach((p) => path.lineTo(p[0], p[1]));
      path.closePath();
    };
    ext(W + 0.012, H + 0.012, 0.066, s);
    const h = new THREE.Path();
    ext(W - 0.008, H - 0.008, 0.056, h, true);
    s.holes.push(h);
    return s;
  })()), matBrilho(corBorda, 1.8, { transparent: true }));
  borda.position.z = 0.019;
  const texto = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.08, (W - 0.08) * 0.6), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.9, 0.92, 0.94), transparent: true, toneMapped: false, depthWrite: false }));
  texto.position.set(0, -0.2, 0.021);
  texto.renderOrder = 3;
  icone.position.set(0, 0.17, 0.07);
  g.add(fundo, vidro, borda, texto, icone);
  g.userData = { borda, texto, icone, W, H };
  return g;
};

/** ícones dos cartões: escada/checklist, balão de prompt, play num quadro vertical, microfone com onda */
export const iconesCartoes = () => {
  const mb = (c: string, k = 0.4) => new THREE.MeshPhysicalMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: k, roughness: 0.3, clearcoat: 0.8 });
  const escada = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const d = new THREE.Mesh(caixaRedonda(0.07, 0.05 + i * 0.045, 0.07, 0.012), mb(i === 3 ? PALETA.menta : "#8FA8FF"));
    d.position.set(-0.11 + i * 0.075, -0.08 + (0.05 + i * 0.045) / 2, 0);
    escada.add(d);
  }
  const check = new THREE.Group();
  const c1 = new THREE.Mesh(caixaRedonda(0.05, 0.018, 0.018, 0.008), mb(PALETA.menta, 1));
  c1.rotation.z = -Math.PI / 4;
  c1.position.set(-0.02, 0, 0);
  const c2 = new THREE.Mesh(caixaRedonda(0.1, 0.018, 0.018, 0.008), mb(PALETA.menta, 1));
  c2.rotation.z = Math.PI / 4;
  c2.position.set(0.025, 0.025, 0);
  check.add(c1, c2);
  check.position.set(0.12, 0.12, 0.04);
  escada.add(check);
  escada.userData.check = check;
  const balao = new THREE.Group();
  const bb = new THREE.Mesh(caixaRedonda(0.26, 0.17, 0.05, 0.05), mb("#3FD8FF", 0.35));
  const rabo = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 3), mb("#3FD8FF", 0.35));
  rabo.position.set(-0.07, -0.1, 0);
  rabo.rotation.z = 0.5;
  balao.add(bb, rabo);
  for (let i = 0; i < 3; i++) {
    const l = new THREE.Mesh(caixaRedonda(0.17 - i * 0.04, 0.016, 0.01, 0.008), new THREE.MeshBasicMaterial({ color: "#0E1630" }));
    l.position.set(-0.02 * i, 0.04 - i * 0.035, 0.028);
    balao.add(l);
  }
  const play = new THREE.Group();
  const pq = new THREE.Mesh(caixaRedonda(0.15, 0.25, 0.03, 0.025), mb("#7B5CFF", 0.35));
  const tri = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 3), mb("#FFFFFF", 0.8));
  tri.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
  tri.position.z = 0.025;
  play.add(pq, tri);
  const mic = new THREE.Group();
  const cab = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.06, 6, 16), new THREE.MeshPhysicalMaterial({ color: "#C9D2E8", metalness: 0.8, roughness: 0.3 }));
  cab.position.y = 0.04;
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.008, 8, 24, Math.PI), mb(PALETA.menta, 0.8));
  arco.rotation.z = Math.PI;
  arco.position.y = 0.035;
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 8), mb("#8FA8FF", 0.2));
  pe.position.y = -0.055;
  mic.add(cab, arco, pe);
  const ondas: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) for (const s of [-1, 1]) {
    const o = new THREE.Mesh(new THREE.TorusGeometry(0.1 + i * 0.04, 0.006, 6, 20, Math.PI * 0.5), matBrilho(PALETA.menta, 1.6, { transparent: true }));
    o.rotation.z = s < 0 ? Math.PI * 0.75 : -Math.PI * 0.25;
    o.position.y = 0.04;
    mic.add(o);
    ondas.push(o);
  }
  mic.userData.ondas = ondas;
  return [escada, balao, play, mic];
};

/** etiqueta de preço 3D dourada (forma de tag com furo), com o texto como textura na face */
export const criaEtiqueta = (tex: THREE.Texture) => {
  const g = new THREE.Group();
  const W = 1.25, H = 0.66;
  const s = new THREE.Shape();
  const r = 0.08;
  s.moveTo(-W / 2, 0);
  s.lineTo(-W / 2 + 0.24, H / 2);
  s.lineTo(W / 2 - r, H / 2);
  s.quadraticCurveTo(W / 2, H / 2, W / 2, H / 2 - r);
  s.lineTo(W / 2, -H / 2 + r);
  s.quadraticCurveTo(W / 2, -H / 2, W / 2 - r, -H / 2);
  s.lineTo(-W / 2 + 0.24, -H / 2);
  s.closePath();
  const furo = new THREE.Path();
  furo.absarc(-W / 2 + 0.17, 0, 0.045, 0, Math.PI * 2, true);
  s.holes.push(furo);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 4, curveSegments: 16 });
  geo.translate(0, 0, -0.03);
  geo.computeVertexNormals();
  const ouro = new THREE.MeshPhysicalMaterial({ color: PALETA.dourado, metalness: 0.85, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, emissive: new THREE.Color("#8A5A00"), emissiveIntensity: 0.25 });
  const corpo = new THREE.Mesh(geo, ouro);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88 * 0.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  face.position.set(0.1, 0, 0.0601);
  // brilho que percorre a etiqueta (faixa aditiva recortada pelo próprio desenho da etiqueta)
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(0.16, H * 0.92), new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFF2B0").multiplyScalar(0.8), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  faixa.position.z = 0.064;
  faixa.rotation.z = -0.18;
  const cordao = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 8, 32, Math.PI * 1.2), new THREE.MeshPhysicalMaterial({ color: "#F3E6CF", roughness: 0.6 }));
  cordao.position.set(-W / 2 + 0.17, 0.12, 0);
  cordao.rotation.z = Math.PI * 0.35;
  g.add(corpo, face, faixa, cordao);
  g.userData = { ouro, faixa, W, H };
  return g;
};
