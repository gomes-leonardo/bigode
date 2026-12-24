// Kit "soluco": bolsa translúcida com líquido, bebê estilizado encolhido (olhos fechados) com soluço suave e diafragma aceso por
// baixo da pele, estômago do bebê em corte com leite e bolha de ar, e o ícone do soluço usado no cérebro.
import * as THREE from "three";
import { type Pacote, geoDe } from "../coberta/malhas";
import { G, LUZ, RUIDO, comSombra, lin, solido } from "../braço/luz";
import { clamp, lerp, smooth } from "../oleo/base";
import { COR, PRE, VC, criaDiafragma } from "./torso";

const VS = "varying vec3 vP,vN,vO;void main(){vO=position;vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}";
export const criaBolsaBebe = (pk: Pacote) => {
  const g = new THREE.Group();
  const uB = { ...G, uK: { value: 0 }, uA: { value: 1 }, uDi: { value: 0 }, uCo: { value: lin(COR.diaf) } };
  const MOV = "uniform float uK;vec3 mov(vec3 p){float t=exp(-pow(length((p-vec3(-.32,-.05,0.))*vec3(1.1,1.,.9))/.62,2.));p+=uK*(vec3(-.075,.055,0.)*t+vec3(.0,.052,0.)*smoothstep(.2,.8,p.y)+vec3(.035,.030,0.)*smoothstep(.1,.6,p.x)*(1.-smoothstep(.3,.6,p.y)));p.xz*=1.+.045*uK*t;return p;}";
  const vB = `${VC}${MOV}void main(){vC=cor;vO=position;vec4 q=modelMatrix*vec4(mov(position),1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`;
  const mB = new THREE.ShaderMaterial({ uniforms: uB, ...PRE, vertexShader: vB, fragmentShader: `precision highp float;varying vec3 vP,vN,vC,vO;uniform float uA,uDi;uniform vec3 uCo;${RUIDO}${LUZ}
    void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.);vec3 c=pow(vC,vec3(2.2))*1.12;vec3 r=ilumina(vP,n,v,c,.42,.45,.95,1.);r+=vec3(.95,.52,.40)*pow(1.-nv,2.6)*.22;
    vec2 d=vO.xy-vec2(-.44,-.40);d=mat2(.90,.43,-.43,.90)*d;float cv=d.y+.95*d.x*d.x-.05;float b=exp(-cv*cv/.016)*(1.-smoothstep(.12,.46,abs(d.x)))*smoothstep(.0,.18,vO.z);float hb=exp(-dot(d,d)/.13)*smoothstep(.0,.18,vO.z);float mk=clamp(uDi*(b*.42+hb*.36),0.,.80);r=mix(r,uCo*(.95+.35*nv)+vec3(.10,.03,.02),mk);gl_FragColor=vec4(r*uA,uA);}` });
  const corpo = comSombra(new THREE.Mesh(geoDe(pk, "beb"), mB), vB, uB); corpo.renderOrder = 6; g.add(corpo);
  // profundidade antes da cor: translúcido, o bebê mostra só a pele da frente (sem listras das faces de trás)
  const pre = new THREE.Mesh(corpo.geometry, new THREE.ShaderMaterial({ uniforms: uB, vertexShader: vB, fragmentShader: "void main(){gl_FragColor=vec4(0.);}", colorWrite: false, transparent: true })); pre.renderOrder = 5.9; pre.frustumCulled = false; g.add(pre);
  const ex = (n: string, mult: number, esp: number) => { const m = comSombra(new THREE.Mesh(geoDe(pk, n), new THREE.ShaderMaterial({ uniforms: uB, ...PRE, vertexShader: vB.replace("vC=cor;", n === "bci" ? "vC=vec3(.40,.25,.20);" : "vC=vec3(.42,.30,.25);").replace("attribute vec3 cor;", n === "bci" ? "attribute vec3 cor;" : ""), fragmentShader: `precision highp float;varying vec3 vP,vN,vC,vO;uniform float uA;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);vec3 r=${n === "bci" ? "pow(vC,vec3(2.2))*.95" : `ilumina(vP,n,v,pow(vC,vec3(2.2))*${mult.toFixed(2)},.4,${esp.toFixed(2)},.2,1.)`};gl_FragColor=vec4(r*uA,uA);}` }))); m.renderOrder = 7; g.add(m); return m; };
  ex("bfi", 0.8, 0.5); ex("bci", 0.8, 0.3);
  // cordão macio até a parede da bolsa
  { const P: THREE.Vector3[] = []; for (let i = 0; i <= 60; i++) { const t = i / 60; const e = 0.055 * Math.sin(Math.PI * t) ** 0.5; P.push(new THREE.Vector3(lerp(0.02, 1.35, t) + 0.16 * Math.sin(t * 5.2), lerp(-0.55, -1.02, t) - 0.30 * Math.sin(Math.PI * t) + e * Math.sin(t * 40), lerp(0.05, -0.75, t) + e * Math.cos(t * 40))); }
    const uC = { ...G, uA: uB.uA }; const m = comSombra(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 220, 0.052, 14), new THREE.ShaderMaterial({ uniforms: uC, ...PRE, vertexShader: VS, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform float uA;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);vec3 r=ilumina(vP,n,v,vec3(.62,.50,.62),.35,.6,.7,1.);gl_FragColor=vec4(r*uA,uA);}` }))); m.renderOrder = 5; g.add(m); }
  const uS = { ...G, uCor: { value: lin(COR.bolsa) }, uA: { value: 1 }, uK: { value: 0 }, uFa: { value: 0 } };
  const esfera = new THREE.IcosahedronGeometry(1.72, 40);
  for (const fr of [false, true]) { const m = new THREE.Mesh(esfera, new THREE.ShaderMaterial({ uniforms: uS, ...PRE, depthWrite: false, side: fr ? THREE.FrontSide : THREE.BackSide, vertexShader: `uniform float uK,uFa;varying vec3 vP,vN,vO;${RUIDO}
    float rg(vec3 d){return 1.+.045*(vn(d*1.9+uFa*.35)-.5)+.022*uK*sin(d.y*9.+d.x*5.-uK*3.)+.015*sin(d.y*4.+uFa);}
    void main(){vec3 d=normalize(position);float e=.02;vec3 a=normalize(cross(d,vec3(.31,.9,.2))),b=cross(d,a);vec3 p=d*rg(d),pa=normalize(d+a*e),pb=normalize(d+b*e);pa*=rg(pa);pb*=rg(pb);vec3 n=normalize(cross(pa-p,pb-p));if(dot(n,d)<0.)n=-n;p*=1.72;p.x*=.97;p.y*=1.03;vO=d;vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform vec3 uCor;uniform float uA,uFa;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN)${fr ? "" : "*-1."},v=normalize(uCam-vP);float nv=max(dot(n,v),0.);vec3 r=reflect(-v,n);float f=pow(1.-nv,2.5);
    ${fr ? `float s=smoothstep(.975,.992,dot(r,normalize(vec3(-.65,.62,.45))))+.5*smoothstep(.985,.996,dot(r,normalize(vec3(.7,-.35,.6))));float ca=pow(1.-abs(vn(vO*4.5+uFa*.5)-.5)*2.,9.);vec3 c=uCor*(.30+1.25*f+.30*ca)+vec3(.9,1.,1.1)*s*.14;float a=clamp(.10+.85*f+s*.10+.08*ca,0.,1.)*uA;gl_FragColor=vec4(c*a,a);`
      : `float ca=pow(1.-abs(vn(vO*3.6-uFa*.4)-.5)*2.,6.);vec3 c=uCor*vec3(.36,.50,.66)*(.50+.45*vO.y+.55*ca)+uCor*f*.5;float a=.92*uA;gl_FragColor=vec4(c*a,a);`}}` })); m.renderOrder = fr ? 24 : 2; m.frustumCulled = false; g.add(m); }
  return { g, uB, uS };
};

export const ZC = 0.16;
/** estômago do bebê em corte: parede pêssego, leite cortado pelo nível, bolha de ar e diafragma por cima */
export const criaEstomago = (pk: Pacote) => {
  const g = new THREE.Group();
  const uE = { ...G, uCor: { value: lin(COR.pessego) }, uA: { value: 1 }, uBu: { value: new THREE.Vector4(0, 9, 0, 0) }, uAp: { value: 0 } };
  const vE = `${VC}uniform vec4 uBu;uniform float uAp;void main(){vC=cor;vO=position;vec3 p=position;float t=smoothstep(1.0,1.5,p.y);float d=(p.y-uBu.y)/uBu.w;p.x+=sign(p.x+.47)*.055*exp(-d*d*2.)*t*uBu.z;p.y-=uAp*.10*smoothstep(-.6,1.2,p.y)*(1.-t);p.x*=1.+.03*uAp*(1.-t);vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`;
  const w = comSombra(new THREE.Mesh(geoDe(pk, "wal"), new THREE.ShaderMaterial({ uniforms: uE, ...PRE, vertexShader: vE, fragmentShader: `precision highp float;varying vec3 vP,vN,vC,vO;uniform vec3 uCor;uniform float uA;${RUIDO}${LUZ}
    void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float ct=smoothstep(.3,.8,vC.r),li=smoothstep(.4,.9,vC.g)*(1.-ct);float do_=sin(vO.y*13.+3.*vn(vO*2.2)+vO.x*2.)*.5+.5;vec3 c=uCor*(.96+.10*vn(vO*5.));c=mix(c,uCor*vec3(.80,.56,.52)*(.72+.38*do_),li);c=mix(c,uCor*vec3(1.05,1.12,1.16)*(.97+.06*vn(vO*14.)),ct);
    vec3 r=ilumina(vP,n,v,c,mix(.34,.55,ct),mix(.7,.25,ct),.75,1.);r+=uCor*pow(1.-max(dot(n,v),0.),2.6)*.30*(1.-ct);gl_FragColor=vec4(r*uA,uA);}` })), vE, uE); w.renderOrder = 4; g.add(w);
  const uL = { ...G, uCor: { value: lin(COR.leite) }, uNi: { value: 0 }, uOn: { value: 0.02 }, uFa: { value: 0 }, uCO: { value: new THREE.Vector3() }, uA: { value: 1 }, uBr: { value: 0 } };
  const leite = new THREE.Mesh(geoDe(pk, "lum"), new THREE.ShaderMaterial({ uniforms: uL, ...PRE, side: THREE.DoubleSide, vertexShader: VS, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform vec3 uCor,uCO;uniform float uNi,uOn,uFa,uA,uBr;${RUIDO}${LUZ}
    float on(vec2 q){return uOn*(sin(q.x*4.5+uFa*2.6)+.6*sin(q.x*8.-uFa*3.7+q.y*4.));}
    void main(){vec3 v=normalize(uCam-vP);float lv=uNi+on(vO.xz);if(vO.z>${(ZC - 0.03).toFixed(3)}||vO.y>lv)discard;vec3 rd=normalize(vO-uCO);vec3 n=normalize(vN);bool tras=dot(n,v)<0.;float br=0.;
    if(tras){float tz=(${(ZC - 0.03).toFixed(3)}-uCO.z)/rd.z;vec3 q=uCO+rd*tz;if(q.y<uNi+on(q.xz)){n=vec3(0.,.12,1.);float b=(uNi+on(q.xz)-q.y);br=smoothstep(.10,.0,b)*.18;}else{n=normalize(vec3(-uOn*4.*cos(vO.x*4.5+uFa*2.6),1.,0.25));br=.06;}n=normalize(n);}
    vec3 c=uCor*vec3(1.,.955,.86)*(.92+.05*vn(vO*2.+uFa*.2));vec3 r=ilumina(vP,n,v,c,.30,.45,.55,1.)*.74+uCor*(.06+br+uBr);gl_FragColor=vec4(r*uA,uA);}` })); leite.renderOrder = 5; leite.frustumCulled = false; g.add(leite);
  const uH = { ...G, uCor: { value: lin(COR.ar) }, uA: { value: 1 }, uFa: { value: 0 } };
  const bo = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 28), new THREE.ShaderMaterial({ uniforms: uH, ...PRE, vertexShader: "uniform float uFa;varying vec3 vP,vN,vO;void main(){vO=position;vec3 p=position*(1.+.025*sin(position.y*4.+uFa*4.)+.02*sin(position.x*5.-uFa*3.));vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=normalize(mat3(transpose(inverse(modelMatrix)))*normal);gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform vec3 uCor;uniform float uA;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.),f=pow(1.-nv,2.2);vec3 r=reflect(-v,n);float s=smoothstep(.88,.955,dot(r,normalize(vec3(-.6,.65,.5))))+.6*smoothstep(.95,.98,dot(r,normalize(vec3(.75,-.3,.6))));vec3 c=uCor*(.95+.7*f)+vec3(.95,1.,1.08)*s;float a=clamp(.30+.66*f+s*.7,0.,1.)*uA;gl_FragColor=vec4(c*a,a);}` })); bo.renderOrder = 5.5; bo.frustumCulled = false; g.add(bo);
  const dia = criaDiafragma(); dia.m.scale.set(1.62, 1.95, 1.4); dia.m.position.set(0.05, 1.42, -0.12); dia.u.uCz.value = 0.14; dia.m.renderOrder = 3; dia.u.uHi.value.set(-0.32, 0.086, 0.27, 0.8); dia.u.uZb.value = 0.2; // profundidade recuada: a cúpula nunca atravessa o estômago
  g.add(dia.m);
  // sem sombra projetada: a cúpula riscaria a parede e o leite
  delete dia.m.userData.prof; delete w.userData.prof;
  const cam = new THREE.CatmullRomCurve3([[0.42, 0.50, 0], [0.16, 0.30, 0], [-0.18, 0.28, 0], [-0.42, 0.62, 0], [-0.462, 1.12, 0], [-0.47, 1.65, 0], [-0.49, 2.4, 0], [-0.52, 3.3, 0], [-0.55, 4.3, 0]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
  const up = new THREE.Vector3(0, 1, 0);
  return { g, w, uE, uL, uH, dia, bo, cam,
    poe(o: { nivel: number; k: number; bolha: number; fase: number; cam: THREE.Vector3 }) {
      const t = clamp(o.bolha); const p = cam.getPointAt(t); const tg = cam.getTangentAt(t); const a = smooth(0.02, 0.24, t); const rx = lerp(0.56, 0.262, a), ry = lerp(0.54, 0.62, a) * (1 - 0.12 * smooth(0.62, 0.9, t)); const dir = up.clone().lerp(tg, a).normalize();
      bo.position.copy(p); bo.quaternion.setFromUnitVectors(up, dir); bo.scale.set(rx, ry, rx * lerp(0.85, 1, a)); bo.visible = o.bolha < 0.999; uH.uA.value = 1 - smooth(0.86, 0.995, t); uE.uBu.value.set(p.x, p.y, smooth(0.25, 0.45, t) * (bo.visible ? 1 : 0), ry);
      uE.uAp.value = o.k; dia.u.uK.value = o.k; uL.uNi.value = o.nivel; uL.uFa.value = o.fase; uH.uFa.value = o.fase; g.updateMatrixWorld(true); uL.uCO.value.copy(o.cam).applyMatrix4(g.matrixWorld.clone().invert());
    } };
};

/** ícone do soluço (diafragma em miniatura com duas ondas): pisca dentro do cérebro e apaga */
export const criaIcone = () => {
  const g = new THREE.Group(); const u = { ...G, uCor: { value: lin(COR.diaf) }, uK: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, ...PRE, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: "precision highp float;varying vec3 vP,vN;uniform vec3 uCor,uCam;uniform float uK;void main(){float nv=max(dot(normalize(vN),normalize(uCam-vP)),0.);float a=uK*smoothstep(0.,.35,nv);gl_FragColor=vec4((uCor*(.50+.55*nv)+vec3(.18)*pow(nv,14.))*a*1.25,a);}" });
  const pf: THREE.Vector2[] = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * (Math.PI / 2); pf.push(new THREE.Vector2(Math.sin(a) * 0.30, Math.cos(a) * 0.21)); } const cup = new THREE.Mesh(new THREE.LatheGeometry(pf.reverse(), 48), m); cup.renderOrder = 45; g.add(cup);
  const on = [0.0, 1.0].map((i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.20 + 0.10 * i, 0.024, 12, 40, Math.PI * 0.62).rotateZ(Math.PI * 0.19), m); t.position.y = 0.13 + 0.04 * i; t.renderOrder = 45; g.add(t); return t; });
  return { g, u, poe: (k: number, pulo: number) => { u.uK.value = k; cup.scale.set(1 + 0.10 * pulo, 1 - 0.38 * pulo, 1 + 0.10 * pulo); on.forEach((t, i) => (t.position.y = 0.13 + 0.05 * i + 0.05 * pulo * (i + 1))); g.visible = k > 0.004; } };
};
void solido;
