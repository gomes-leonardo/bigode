// Kit "soluco": Palito em 3D (cabeça creme com contorno marrom, membros de traço, tufo de 3 fios) de PERFIL, olhando para +x. O
// tronco ganhou volume para a barriga caber no corte. curva 0..1 dobra o corpo pela cintura até beber pela borda oposta do copo.
// Unidade: diâmetro da cabeça = 0,9; altura em pé = ~2,6.
import * as THREE from "three";
import { G, LUZ, RUIDO, comSombra, lin, solido } from "../braço/luz";
import { Tubo } from "../braço/corte";
import { clamp, lerp, smooth } from "../oleo/base";
import { COR, PRE } from "./torso";

const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const contorno = (e: number) => new THREE.ShaderMaterial({ side: THREE.BackSide, ...PRE, uniforms: { uCor: { value: lin("#2A1C12") }, uA: { value: 1 }, uE: { value: e } }, vertexShader: "uniform float uE;void main(){vec4 q=modelMatrix*vec4(position,1.);q.xyz+=normalize(mat3(modelMatrix)*normal)*uE;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: "precision highp float;uniform vec3 uCor;uniform float uA;void main(){gl_FragColor=vec4(uCor*uA,uA);}" });

export const criaPalito = () => {
  const g = new THREE.Group(); const traco = solido({ cor: "#3A271A", rug: 0.45, esp: 0.45 }); const creme = solido({ cor: "#F3E6CF", k: 0.86, rug: 0.5, esp: 0.35, sss: 0.35 });
  const membros = Array.from({ length: 4 }, () => { const t = new Tubo(34, 14, traco); g.add(t.m); return t; });
  const bolas = Array.from({ length: 4 }, () => { const m = comSombra(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), traco)) as THREE.Mesh; g.add(m); return m; });
  const pesc = new Tubo(12, 14, traco); g.add(pesc.m);
  // cabeça
  const cab = new THREE.Group(); g.add(cab); const R = 0.45;
  const esf = new THREE.SphereGeometry(R, 64, 44); cab.add(comSombra(new THREE.Mesh(esf, creme))); const cC = new THREE.Mesh(esf, contorno(0.020)); cab.add(cC);
  const olho = solido({ cor: "#FFFFFF", k: 0.9, rug: 0.2, esp: 0.7 }), pret = solido({ cor: "#17100A", rug: 0.2, esp: 0.8 });
  const palp: THREE.Mesh[] = [];
  for (const s of [1, -1]) {
    const a = 0.62 * s, n = V(Math.cos(a) * 0.97, 0.10, Math.sin(a)).normalize(); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n);
    const pecas: [THREE.BufferGeometry, THREE.Material, number, [number, number, number]][] = [[new THREE.SphereGeometry(1, 32, 24), traco, 0.405, [0.099, 0.128, 0.05]], [new THREE.SphereGeometry(1, 32, 24), olho, 0.416, [0.084, 0.112, 0.052]], [new THREE.SphereGeometry(1, 28, 20), pret, 0.452, [0.047, 0.060, 0.022]]];
    for (const [ge, mt, d, e] of pecas) { const m = new THREE.Mesh(ge, mt); m.position.copy(n).multiplyScalar(d); m.quaternion.copy(q); m.scale.set(...e); if (mt === pret) m.position.y -= 0.018; cab.add(m); }
    const p = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), creme); p.position.copy(n).multiplyScalar(0.418); p.quaternion.copy(q); p.scale.set(0.094, 0.120, 0.060); cab.add(p); palp.push(p);
    const sb = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.13, 6, 12), traco); const nb = V(Math.cos(a) * 0.93, 0.50, Math.sin(a) * 0.95).normalize(); sb.position.copy(nb).multiplyScalar(R + 0.006); sb.quaternion.setFromUnitVectors(V(0, 1, 0), V(-Math.sin(a), 0.10, Math.cos(a)).normalize()); cab.add(sb);
  }
  const boca = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.018, 12, 32), traco); const nb = V(1, -0.40, 0).normalize(); boca.position.copy(nb).multiplyScalar(R + 0.004); boca.quaternion.setFromUnitVectors(V(0, 0, 1), nb); cab.add(boca);
  const tufo = [-0.42, 0, 0.40].map((a, i) => { const c = new THREE.QuadraticBezierCurve3(V(-0.02 * i, 0.43, 0), V(Math.sin(a) * 0.10 - 0.03, 0.55, 0.02 * (i - 1)), V(Math.sin(a) * 0.26 - 0.08, 0.63 + (i === 1 ? 0.03 : 0), 0.03 * (i - 1))); const m = comSombra(new THREE.Mesh(new THREE.TubeGeometry(c, 14, 0.017, 10), traco)) as THREE.Mesh; cab.add(m); return m; }); void tufo;
  // tronco com volume (sólido -> translúcido)
  const uB = { ...G, uCor: { value: lin("#F3E6CF", 0.86) }, uPes: { value: lin(COR.pessego) }, uX: { value: 0 }, uAp: { value: 0 } };
  const mT = new THREE.ShaderMaterial({ uniforms: uB, ...PRE, vertexShader: "varying vec3 vP,vN;varying vec2 vU;void main(){vU=uv;vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `precision highp float;varying vec3 vP,vN;varying vec2 vU;uniform vec3 uCor,uPes;uniform float uX,uAp;${RUIDO}${LUZ}
    void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.),f=pow(1.-nv,2.);float ba=smoothstep(.06,.18,vU.x)*smoothstep(.70,.50,vU.x);vec3 c=mix(uCor,uPes,ba*uX*.75);float dob=(sin(vU.x*46.)*.5+.5)*uAp*ba;n=normalize(n+vec3(0.,.35,0.)*cos(vU.x*46.)*uAp*ba*.6);
    vec3 r=ilumina(vP,n,v,c*(1.-.22*dob),.45,.5,.4,1.);r+=mix(vec3(.0),uCor*vec3(.55,.7,.9)*f*.7,uX);float a=mix(1.,mix(.22,.92,f)+.10*dob,uX);gl_FragColor=vec4(r*a,a);}` });
  const tr = new Tubo(64, 40, mT); g.add(tr.m); const trC = new THREE.Mesh(tr.g, contorno(0.017)); trC.frustumCulled = false; g.add(trC); tr.m.renderOrder = 16; trC.renderOrder = 2;
  // esôfago, estômago, água do estômago e gole (só aparecem quando o tronco abre)
  const pes = solido({ cor: COR.pessego, rug: 0.32, esp: 0.7, sss: 0.7, decl: "uniform vec3 uG;uniform vec2 uW;uniform vec3 uAg;", extra: "float dg=length(vP-uG);float kg=exp(-dg*dg*160.)*uW.x;cor=mix(cor,uAg,clamp(kg*1.3,0.,.95));em+=uAg*kg*.35;", unis: { uG: { value: new THREE.Vector3() }, uW: { value: new THREE.Vector2() }, uAg: { value: lin(COR.agua) } } });
  const eso = new Tubo(70, 16, pes), est = new Tubo(56, 28, pes); g.add(eso.m, est.m); eso.m.renderOrder = est.m.renderOrder = 6;
  const uW = pes.uniforms.uW.value as THREE.Vector2, uG = pes.uniforms.uG.value as THREE.Vector3;
  const esp = new THREE.Vector3();
  return { g, cab, palp, uB, cC,
    /** curva 0..1, x = tronco translúcido 0..1, aperta 0..1, gole 0..1 (<0 nada), copo = {centro, eixo} no espaço do Palito, sorve 0..1 */
    poe(o: { curva: number; x: number; aperta: number; gole: number; ondula: number; copo: { c: THREE.Vector3; e: THREE.Vector3 }; resp: number; pisca: number; anda: number }) {
      const q = V(0 + 0.02 * o.curva, 0.86, 0), L = 0.92; const N = 24; const P: THREE.Vector3[] = [q.clone()], D: number[] = [];
      const A1 = lerp(0.03, 1.72, o.curva), A0 = lerp(-0.02, 0.42, o.curva); for (let i = 0; i < N; i++) { const t = (i + 0.5) / N; const a = lerp(A0, A1, smooth(0, 1, t)); P.push(P[i].clone().add(V(Math.sin(a), Math.cos(a)).multiplyScalar(L / N))); D.push(a); } D.push(A1);
      const esp0 = new THREE.CatmullRomCurve3(P); const ang = (t: number) => D[Math.min(N, Math.round(clamp(t) * N))]; const fre = (t: number) => V(Math.cos(ang(t)), -Math.sin(ang(t)));
      const raio = (t: number) => { const b = 0.150 + 0.050 * Math.exp(-(((t - 0.30) / 0.20) ** 2)) * (1 + 0.03 * o.resp) - 0.022 * Math.exp(-(((t - 0.72) / 0.14) ** 2)) - 0.030 * o.aperta * Math.exp(-(((t - 0.36) / 0.10) ** 2)); const c = Math.min(1, Math.sqrt(Math.max(0, 1 - ((0.5 - t) / 0.5) ** 6))); return Math.max(0.004, b * c); };
      const cen = (t: number) => esp0.getPoint(clamp(t)).addScaledVector(fre(t), 0.050 * Math.exp(-(((t - 0.30) / 0.22) ** 2))); tr.poe(cen, raio);
      const om = esp0.getPoint(0.90), ah = lerp(0.02, 2.02, o.curva); const cb = esp0.getPoint(1).add(V(Math.sin(lerp(0.03, 1.80, o.curva)), Math.cos(lerp(0.03, 1.80, o.curva))).multiplyScalar(0.47)); cab.position.copy(cb); cab.rotation.set(0, lerp(-0.30, -0.16, o.curva), 0); cab.rotation.order = "ZYX"; cab.rotation.z = -ah; esp.copy(cb);
      pesc.poe((t) => esp0.getPoint(0.97).lerp(cb, t * 0.5), () => 0.050);
      // pernas (joelho dobra um pouco para a frente) e braços até o copo
      const perna = (m: Tubo, b: THREE.Mesh, z: number, px: number) => { const a = q.clone().add(V(0, -0.03, z)), pe = V(px, 0.045, z * 1.35), j = a.clone().lerp(pe, 0.5).add(V(0.05 + 0.10 * o.curva, 0.02, 0)); const c = new THREE.CatmullRomCurve3([a, j, pe.clone().add(V(0, 0.02, 0))]); m.poe((t) => c.getPoint(t), () => 0.040); b.position.copy(pe).add(V(0.055, -0.005, 0)); b.scale.set(0.105, 0.046, 0.058); };
      perna(membros[0], bolas[0], 0.10, 0.05 - 0.05 * o.curva); perna(membros[1], bolas[1], -0.10, -0.10 - 0.10 * o.curva);
      const braco = (m: Tubo, b: THREE.Mesh, z: number) => { const a = om.clone().add(V(0, 0, z)); const lat = V(0, 0, 1).multiplyScalar(z > 0 ? 1 : -1); const mao = o.copo.c.clone().addScaledVector(lat, 0.205); const c = a.clone().lerp(mao, 0.5).add(V(lerp(-0.10, -0.12, o.curva), lerp(-0.16, 0.0, o.curva), z * 1.0)); const k = new THREE.QuadraticBezierCurve3(a, c, mao); m.poe((t) => k.getPoint(t), () => 0.036); b.position.copy(mao); b.scale.setScalar(0.062); };
      braco(membros[2], bolas[2], 0.13); braco(membros[3], bolas[3], -0.13);
      for (const p of palp) { const s = lerp(0.35, 0.95, o.pisca); p.scale.y = 0.120; p.rotation.x = p.rotation.x; p.scale.z = 0.060; p.visible = true; p.scale.y = 0.05 + 0.075 * s; }
      // dentro do tronco
      uB.uX.value = o.x; uB.uAp.value = o.aperta; const vis = o.x > 0.01; eso.m.visible = est.m.visible = vis; mT.depthWrite = o.x < 0.5; (trC.material as THREE.ShaderMaterial).uniforms.uA.value = 1;
      if (vis) {
        const cE = (t: number) => { const s = lerp(1.0, 0.47, t); return esp0.getPoint(s).addScaledVector(fre(s), lerp(0.0, 0.045, t)); }; const gp = clamp(o.gole / 0.86); const G0 = cE(gp); const dentro = o.gole > 0 && o.gole < 1;
        eso.poe(cE, (t) => 0.030 + (dentro && o.gole < 0.9 ? 0.030 * Math.exp(-(((t - gp) / 0.07) ** 2)) : 0));
        const fr = fre(0.35); const cS = (t: number) => { const s = lerp(0.50, 0.17, t); return esp0.getPoint(s).addScaledVector(fre(s), 0.055 + 0.055 * Math.sin(Math.PI * t) * (1 - 0.7 * o.aperta) - 0.02 * t); }; void fr;
        est.poe(cS, (t) => { const c = Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 6)); return Math.max(0.003, c * lerp(0.108, 0.062, t) * (1 - 0.26 * o.aperta * Math.exp(-(((t - 0.45) / 0.16) ** 2)) + 0.10 * o.ondula * Math.sin(t * 14))); });
        const pt = o.gole < 0.86 ? G0 : cS(clamp((o.gole - 0.86) / 0.14) * 0.45); uG.copy(pt).applyMatrix4(g.matrixWorld); uW.x = dentro ? smooth(0, 0.08, o.gole) : o.gole >= 1 ? 1 : 0;
      }
    } };
};
