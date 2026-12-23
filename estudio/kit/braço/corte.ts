// Kit "braço": corte didático da pele. Bloco plano com pelos (criaPele) + face cortada com camadas, folículo em diagonal que
// gira na boca, músculo eretor (feixe de fibras) com contorno menta, nervo amarelo com pulsos e células-tronco menta.
import * as THREE from "three";
import { rng } from "../oleo/base";
import { G, LUZ, RUIDO, comSombra, lin, solido } from "./luz";
import { type Pele, SUP, criaPele } from "./pele";

export const L_FOL = 2.35; // boca -> fim do bulbo
export const TH0 = 0.54,
  TH1 = 0.07; // inclinação do pelo relaxado e em pé (rad)
export const S_BOJO = 0.44; // onde o músculo prende (fração do folículo)
export const ANC = new THREE.Vector3(1.1, -0.4, 0.05); // ponta de cima do músculo, logo abaixo da epiderme
export const HAIR4: [number, number] = [0.02, -1.55]; // pelo central da vista rasante (S04)
const FORMA = /* glsl */ `
float ro(float s){float b=.215+.05*exp(-pow((s-.46)/.13,2.))+.05*smoothstep(.62,.86,s);float c=s>.84?sqrt(max(0.,1.-pow((s-.84)/.16,2.))):1.;return (b+.07*smoothstep(.70,.88,s))*c;}
float ri(float s){float b=.112+.10*smoothstep(.70,.90,s);float c=s>.84?sqrt(max(0.,1.-pow((s-.84)/.115,2.))):1.;return b*c;}
`;
const roJ = (s: number) => {
  const b = 0.215 + 0.05 * Math.exp(-(((s - 0.46) / 0.13) ** 2));
  return b;
};

/** tubo com raio variável, recalculado na CPU a cada quadro (poucos vértices) */
export class Tubo {
  g = new THREE.BufferGeometry();
  pos: Float32Array;
  nor: Float32Array;
  m: THREE.Mesh;
  constructor(
    public seg: number,
    public lados: number,
    mat: THREE.Material,
  ) {
    const n = (seg + 1) * lados;
    this.pos = new Float32Array(n * 3);
    this.nor = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2),
      idx: number[] = [];
    for (let i = 0; i <= seg; i++)
      for (let j = 0; j < lados; j++) {
        uv[(i * lados + j) * 2] = i / seg;
        uv[(i * lados + j) * 2 + 1] = j / lados;
        if (i < seg) {
          const a = i * lados + j,
            b = i * lados + ((j + 1) % lados);
          idx.push(a, b, a + lados, b, b + lados, a + lados);
        }
      }
    this.g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    this.g.setAttribute("normal", new THREE.BufferAttribute(this.nor, 3));
    this.g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    this.g.setIndex(idx);
    this.m = comSombra(new THREE.Mesh(this.g, mat)) as THREE.Mesh;
  }
  poe(c: (t: number) => THREE.Vector3, r: (t: number) => number) {
    const P = Array.from({ length: this.seg + 1 }, (_, i) => c(i / this.seg));
    let ref = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i <= this.seg; i++) {
      const d = P[Math.min(this.seg, i + 1)]
        .clone()
        .sub(P[Math.max(0, i - 1)])
        .normalize();
      const a = ref.clone().addScaledVector(d, -ref.dot(d)).normalize();
      ref = a;
      const b = d.clone().cross(a);
      const R = r(i / this.seg);
      for (let j = 0; j < this.lados; j++) {
        const w = (j / this.lados) * Math.PI * 2,
          ca = Math.cos(w),
          sa = Math.sin(w),
          k = (i * this.lados + j) * 3;
        for (const [e, ax] of [
          [0, "x"],
          [1, "y"],
          [2, "z"],
        ] as const) {
          const n = a[ax] * ca + b[ax] * sa;
          this.nor[k + e] = n;
          this.pos[k + e] = P[i][ax] + n * R;
        }
      }
    }
    this.g.attributes.position.needsUpdate = true;
    this.g.attributes.normal.needsUpdate = true;
  }
}

const criaFace = (p: Pele) => {
  const u = {
    ...p.u,
    uTh: { value: TH0 },
    uA: { value: new THREE.Vector2() },
    uB: { value: new THREE.Vector2() },
    uW: { value: 0.13 },
    uContorno: { value: 0 },
    uRaiz: { value: 0 },
    uBojo: { value: 0 },
    uCor: { value: lin("#E8B08C") },
    uDer: { value: lin("#F0C3A8") },
    uMenta: { value: lin("#7FE0C0") },
  };
  const geo = new THREE.PlaneGeometry(8.4, 1, 520, 60);
  const m = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms: u,
      defines: { PLANO: 1 },
      vertexShader: `uniform sampler2D uRel;uniform vec4 uDom;uniform float uAlt;varying vec3 vP,vN;varying float vH;varying vec2 vO;${SUP}
void main(){vec2 q=vec2(position.x,0.);float h=texture2D(uRel,(q-uDom.xy)/uDom.zw).r*uAlt*onda(q,.05);float d=.5-position.y;vec3 p=vec3(position.x,mix(h,-4.6,d*d),0.);vH=h;vO=p.xy;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*vec3(0.,0.,1.);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `precision highp float;varying vec3 vP,vN;varying float vH;varying vec2 vO;uniform float uTh,uW,uContorno,uRaiz,uBojo;uniform vec2 uA,uB;uniform vec3 uCor,uDer,uMenta;${RUIDO}${LUZ}${FORMA}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,k=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=h22(i+g);float d=length(g+o*.85-f);if(d<a){b=a;a=d;k=o.x;}else if(d<b)b=d;}return vec3(a,b-a,k);}
float relevo(vec2 p,out vec3 cor){
  float d=vH-p.y;float ond=.055*sin(p.x*9.+sin(p.x*3.)*1.5)+.02*sin(p.x*23.);float ep=.27+ond;float hi=2.72+.12*sin(p.x*2.1+.6)+.05*sin(p.x*5.3);
  float h=0.;cor=uCor;
  if(d<ep+.0){vec3 v=vor(p*vec2(9.,13.));float c=smoothstep(0.,.22,v.y);cor=mix(uCor*vec3(.93,.74,.68),uCor*(.98+.12*v.z),c);cor=mix(cor,cor*vec3(.86,.62,.60),smoothstep(ep-.13,ep,d));h=.022*c;float cn=smoothstep(.075,.05,d);cor=mix(cor,vec3(.93,.72,.56),cn);h=mix(h,.03+.006*sin(d*220.),cn);}
  else if(d<hi){float n=vn2(p*vec2(3.,7.)+vn2(p*2.)*3.);float f=sin((p.y*13.+n*7.+sin(p.x*2.3)*2.))*.5+.5;cor=uDer*mix(vec3(.90,.76,.72),vec3(1.02,.97,.95),f)*(.93+.14*vn2(p*4.));h=.012*f;float e=smoothstep(ep+.10,ep,d);cor=mix(cor,cor*vec3(1.,.80,.74),e);h-=.03*smoothstep(ep+.03,ep,d);}
  else{vec3 v=vor(p*2.7+4.);float c=smoothstep(0.,.35,v.y);cor=mix(vec3(.80,.47,.33),vec3(.95,.70,.42)*(.93+.12*v.z),smoothstep(0.,.10,v.y));h=.09*sqrt(c)-.03;}
  return h;}
void main(){vec2 p=vO;vec2 dir=vec2(sin(uTh),cos(uTh)),pp=vec2(cos(uTh),-sin(uTh));float s=dot(p,-dir)/${L_FOL.toFixed(3)},q=dot(p,pp);float S=max(s,0.);
if(s<1.&&abs(q)<ri(S))discard;
vec3 cor,c2;float e=.008;float h=relevo(p,cor);vec2 g=vec2(relevo(p+vec2(e,0.),c2)-h,relevo(p+vec2(0.,e),c2)-h)/e;vec3 em=vec3(0.);float esp=.22,ao=1.;
float R=ro(S);float w=abs(q)-R;if(s>1.)w=.2;
float dentro=smoothstep(.008,-.008,w);float k=clamp((abs(q)-ri(S))/max(R-ri(S),1e-3),0.,1.);
{vec3 b=mix(vec3(.80,.36,.30),vec3(.90,.55,.44),smoothstep(.25,.75,k));vec3 v=vor(vec2(q*16.,s*34.));b*=.88+.20*smoothstep(0.,.2,v.y);b=mix(b,vec3(.95,.70,.58),smoothstep(.86,.97,k));cor=mix(cor,b,dentro);float lip=(k-.5)*-1.3;g=mix(g,-sign(q)*smoothstep(0.,.07,abs(q))*pp*lip*-1.,dentro);esp=mix(esp,.45,dentro);}
ao*=1.-.42*smoothstep(.16,0.,w)*(1.-dentro);ao*=mix(1.,.62+.38*smoothstep(0.,.25,k),dentro);
em+=uMenta*uBojo*dentro*exp(-pow((s-.5)/.13,2.))*.35;
{float rz=exp(-pow((s-.88)/.10,2.))*exp(-pow(q/.42,2.));em+=uMenta*uRaiz*rz*.42;}
/* contorno menta do músculo: distância ao fuso no plano do corte */
{vec2 ab=uA-uB;float l=length(ab);vec2 t=ab/l;float x=dot(p-uB,t);float y=dot(p-uB,vec2(-t.y,t.x));float a=clamp(x/l,0.,1.);float r=uW*(.34+.66*pow(sin(3.1416*clamp(a*.96+.02,0.,1.)),.8));float fx=max(max(-x,x-l),0.);float d=length(vec2(max(abs(y)-r,0.),fx));float b=smoothstep(.028,.040,d)*(1.-smoothstep(.072,.088,d));float halo=exp(-d*7.)*.30;ao*=1.-.5*exp(-d*9.);cor=mix(cor,uMenta,b*uContorno);em+=uMenta*(b*.55+halo*step(.03,d)*.5)*uContorno;}
vec3 n=normalize(vec3(-g.x*1.2,-g.y*1.2,1.));vec3 v=normalize(uCam-vP);float d=vH-p.y;ao*=mix(1.,.55,smoothstep(1.2,4.2,d));
vec3 c=ilumina(vP,n,v,cor,.55,esp,.8,ao);gl_FragColor=vec4(c+em,1.);}`,
    }),
  );
  comSombra(m);
  return { m, u };
};

const criaMusculo = () => {
  const N = 19,
    SEG = 40,
    LAD = 7;
  const pos: number[] = [],
    fib: number[] = [],
    idx: number[] = [];
  for (let f = 0; f < N; f++)
    for (let i = 0; i <= SEG; i++)
      for (let j = 0; j < LAD; j++) {
        const a = (j / LAD) * Math.PI * 2;
        pos.push(Math.cos(a), i / SEG, Math.sin(a));
        fib.push(Math.sqrt((f + 0.5) / N) * 0.86, f * 2.39996);
        const o = (f * (SEG + 1) + i) * LAD;
        if (i < SEG)
          idx.push(
            o + j,
            o + ((j + 1) % LAD),
            o + j + LAD,
            o + ((j + 1) % LAD),
            o + ((j + 1) % LAD) + LAD,
            o + j + LAD,
          );
      }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("fib", new THREE.Float32BufferAttribute(fib, 2));
  g.setIndex(idx);
  const u = {
    ...G,
    uA3: { value: ANC.clone() },
    uB3: { value: new THREE.Vector3() },
    uW: { value: 0.13 },
    uForca: { value: 0 },
    uAcende: { value: 0 },
    uCor: { value: lin("#D9655A") },
  };
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: u,
      side: THREE.DoubleSide,
      vertexShader: `attribute vec2 fib;uniform vec3 uA3,uB3;uniform float uW,uForca;varying vec3 vP,vN;varying vec2 vF;varying float vT;
vec3 eixo(float t,vec3 X,vec3 Y){vec3 z=vec3(0.,0.,1.);float w=uW*(.34+.66*pow(max(0.,sin(3.1416*(t*.96+.02))),.8));float a=fib.y+t*1.5;return uB3+X*t*length(uA3-uB3)-Y*.05*(1.-uForca)*sin(3.1416*t)+(Y*cos(a)+z*sin(a))*w*fib.x*.92;}
void main(){vec3 X=normalize(uA3-uB3),Y=normalize(cross(vec3(0.,0.,1.),X));float t=position.y;vec3 c=eixo(t,X,Y),d=normalize(eixo(min(t+.01,1.),X,Y)-eixo(max(t-.01,0.),X,Y));vec3 A=normalize(cross(d,vec3(0.,0.,1.))),B=cross(d,A);float w=uW*(.34+.66*pow(max(0.,sin(3.1416*(t*.96+.02))),.8));
vec3 n=A*position.x+B*position.z;vec3 p=c+n*w*.262;vF=fib;vT=t;vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*q;}`,
      fragmentShader: `precision highp float;varying vec3 vP,vN;varying vec2 vF;varying float vT;uniform vec3 uCor;uniform float uForca,uAcende;${RUIDO}${LUZ}
void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);if(dot(n,v)<0.)n=-n;float r=h12(vec2(vF.y,1.));float est=sin(vT*mix(95.,95.,uForca)+r*9.)*.5+.5;vec3 c=uCor*(.86+.24*r)*(.90+.14*est);float pt=smoothstep(.10,0.,vT)+smoothstep(.90,1.,vT);c=mix(c,vec3(.93,.66,.57),pt*.75);
vec3 k=ilumina(vP,n,v,c,.34,.55,.7,1.);k+=c*(.10+.45*uAcende);gl_FragColor=vec4(k,1.);}`,
    }),
  );
  comSombra(m);
  return { m, u };
};

const matNervo = () => {
  const u = {
    uPulso: { value: -1 },
    uRev: { value: 1 },
    uBase: { value: 1 },
    uLarg: { value: 0.05 },
  };
  return {
    u,
    mat: solido({
      cor: "#F2E35A",
      k: 0.85,
      rug: 0.35,
      esp: 0.5,
      sss: 0.3,
      unis: u,
      decl: "uniform float uPulso,uRev,uBase,uLarg;",
      extra:
        "if(vUv.x>uRev)discard;float pu=exp(-pow((vUv.x-uPulso)/uLarg,2.));em+=vec3(1.0,.80,.20)*(.10*uBase+pu*2.6);cor*=.86+.14*sin(vUv.x*160.);",
    }),
  };
};

export const criaCorte = () => {
  const grupo = new THREE.Group();
  const pele = criaPele({
    plano: true,
    dom: [-4.2, -7.2, 8.4, 7.6],
    malha: [-4.2, -7.1, 8.4, 7.1],
    seg: [560, 480],
    passo: 0.8,
    raioB: 0.46,
    alt: 0.24,
    comp: 1.75,
    raio: 0.034,
    seed: 77,
    tex: [2048, 1856],
    faixaV: [-7.0, -0.35],
    micro: 0.17,
    microE: 0.23,
    extras: [[0, 0], HAIR4],
    semPelo: [[0, 0, 0.3]],
  });
  const face = criaFace(pele),
    mus = criaMusculo();
  grupo.add(pele.grupo, face.m, mus.m);
  // folículo: parede côncava atrás do furo + haste do pelo; tudo num grupo que gira na boca
  const fol = new THREE.Group();
  grupo.add(fol);
  {
    const g = new THREE.PlaneGeometry(1, 1, 24, 90);
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms: { ...G, uRaiz: face.u.uRaiz, uMenta: face.u.uMenta },
        vertexShader: `varying vec3 vP,vN;varying float vS;${FORMA}void main(){float s=.5-position.y,a=3.14159*(1.+position.x+.5);float r=ri(s)+.004;vec3 p=vec3(cos(a)*r,-s*${L_FOL.toFixed(3)},sin(a)*r);vS=s;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*vec3(-cos(a),0.,-sin(a));gl_Position=projectionMatrix*viewMatrix*w;}`,
        fragmentShader: `precision highp float;varying vec3 vP,vN;varying float vS;uniform float uRaiz;uniform vec3 uMenta;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);vec3 c=mix(vec3(.62,.24,.20),vec3(.74,.33,.27),vn(vec3(vP.xy*9.,1.)));vec3 r=ilumina(vP,n,v,c,.5,.3,.8,.7);r+=uMenta*uRaiz*exp(-pow((vS-.88)/.12,2.))*.45;gl_FragColor=vec4(r,1.);}`,
      }),
    );
    m.frustumCulled = false;
    fol.add(m);
  }
  const uH = { uRaiz: face.u.uRaiz, uBr: { value: 0 } };
  const matHaste = solido({
    cor: "#3B2A22",
    k: 1.7,
    rug: 0.42,
    esp: 0.45,
    unis: uH,
    decl: "uniform float uRaiz,uBr;",
    extra: `float y=vO.y;float es=sin(y*70.+vn(vO*vec3(30.,6.,30.))*5.);n=normalize(n+vec3(0.,.025*es,0.));cor*=.85+.25*vn(vO*vec3(40.,3.,40.));cor=mix(cor,vec3(.40,.20,.14),smoothstep(-1.75,-2.05,y));em+=vec3(.95,.66,.28)*uRaiz*smoothstep(-1.45,-2.1,y)*.55;em+=vec3(1.,.86,.62)*uBr*.05;`,
  });
  const haste = new Tubo(90, 18, matHaste);
  const Y0 = -0.95 * L_FOL,
    Y1 = 2.05;
  haste.poe(
    (t) => {
      const y = Y0 + (Y1 - Y0) * t;
      return new THREE.Vector3(0.11 * Math.max(0, y) ** 1.8 * 0.55, y, 0);
    },
    (t) => {
      const y = Y0 + (Y1 - Y0) * t;
      const s = -y / L_FOL;
      const bulbo =
        s > 0.7 ? 0.085 * Math.sin(Math.PI * Math.min(1, (s - 0.7) / 0.25)) : 0;
      const po = t < 0.02 ? Math.sqrt(t / 0.02) : 1;
      return (
        (0.062 * (y > 0.6 ? 1 - 0.8 * ((y - 0.6) / (Y1 - 0.6)) ** 1.5 : 1) +
          bulbo) *
          po +
        0.001
      );
    },
  );
  fol.add(haste.m);
  // células-tronco no meio do folículo, dos dois lados da haste
  const uC = { uAc: { value: 0 }, uEs: { value: 0 } };
  const NC = 30,
    r = rng(23);
  const cel = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 28, 20),
    solido({
      cor: "#7FE0C0",
      k: 0.62,
      rug: 0.25,
      esp: 0.6,
      sss: 0.4,
      unis: uC,
      decl: "uniform float uAc;",
      extra:
        "float nv0=max(dot(n,v),0.);float nuc=smoothstep(.80,.93,nv0);cor=mix(cor*(.72+.5*pow(1.-nv0,2.)),cor*vec3(.34,.55,.55),nuc*.8);em+=vec3(.21,.75,.53)*uAc*(.55+.8*pow(1.-nv0,1.5)+.9*nuc);",
    }),
    NC,
  );
  comSombra(cel);
  const vagas = Array.from({ length: NC }, (_, i) => {
    const lado = i % 2 ? 1 : -1,
      s =
        0.34 +
        0.27 * ((Math.floor(i / 2) + 0.5) / (NC / 2)) +
        (r() - 0.5) * 0.012,
      R = 0.052 + 0.018 * r();
    return {
      p: new THREE.Vector3(
        lado * (0.165 + 0.055 * (Math.floor(i / 2) % 2) + 0.012 * r()),
        -s * L_FOL,
        0.02 + 0.03 * r(),
      ),
      R,
      s,
      a: r(),
    };
  });
  fol.add(cel);
  // nervo: tronco que se enrola no músculo + ramo para as células
  const n1 = matNervo(),
    n2 = matNervo(),
    tr = new Tubo(200, 10, n1.mat),
    ra = new Tubo(110, 10, n2.mat);
  grupo.add(tr.m, ra.m);
  const gal = [0, 1, 2].map(() => {
    const n = matNervo();
    const t = new Tubo(30, 8, n.mat);
    grupo.add(t.m);
    return { n, t };
  });
  // a sombra do nervo cresce junto com ele (o material de profundidade precisa do mesmo descarte)
  [
    { m: tr.m, u: n1.u },
    { m: ra.m, u: n2.u },
    ...gal.map((g) => ({ m: g.t.m, u: g.n.u })),
  ].forEach((x) => {
    const p = x.m.userData.prof as THREE.ShaderMaterial;
    p.fragmentShader =
      "varying vec2 vUv;uniform float uRev;void main(){if(vUv.x>uRev)discard;gl_FragColor=vec4(1.);}";
    p.uniforms = { ...p.uniforms, uRev: x.u.uRev };
  });
  const cam1 = {
    c: null as unknown as (t: number) => THREE.Vector3,
    r: null as unknown as (t: number) => THREE.Vector3,
  };
  const Z = new THREE.Vector3(0, 0, 1),
    M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    E = new THREE.Vector3();

  /** contrai 0..1; retorna os caminhos do nervo para a luz do pulso */
  const poe = (o: {
    contrai: number;
    contorno: number;
    acendeM: number;
    nervo: number;
    ramo: number;
    pulso1: number;
    pulso2: number;
    celulas: number;
    acendeC: (s: number) => number;
    raiz: number;
    cresce: number;
    t: number;
  }) => {
    const th = TH0 + (TH1 - TH0) * o.contrai;
    fol.rotation.z = -th;
    face.u.uTh.value = th;
    face.u.uRaiz.value = o.raiz;
    face.u.uContorno.value = o.contorno;
    haste.m.position.y = 0.16 * o.cresce;
    const s = S_BOJO,
      d = new THREE.Vector3(Math.sin(th), Math.cos(th), 0),
      pp = new THREE.Vector3(Math.cos(th), -Math.sin(th), 0);
    const B = d
      .clone()
      .multiplyScalar(-s * L_FOL)
      .addScaledVector(pp, roJ(s) - 0.03);
    B.z = 0.05;
    const len = ANC.distanceTo(B),
      W = 0.155 * Math.pow(1.58 / len, 1.25);
    mus.u.uB3.value.copy(B);
    mus.u.uW.value = W;
    mus.u.uForca.value = o.contrai;
    mus.u.uAcende.value = o.acendeM;
    face.u.uA.value.set(ANC.x, ANC.y);
    face.u.uB.value.set(B.x, B.y);
    face.u.uW.value = W;
    const X = ANC.clone().sub(B).normalize(),
      Y = new THREE.Vector3(-X.y, X.x, 0);
    const naM = (t: number, w: number, R: number) =>
      B.clone()
        .addScaledVector(X, t * len)
        .addScaledVector(Y, Math.cos(w) * R)
        .addScaledVector(Z, Math.sin(w) * R);
    const wM = (t: number) =>
      W * (0.34 + 0.66 * Math.sin(Math.PI * (t * 0.96 + 0.02)) ** 0.8);
    const T0 = 0.8,
      T1 = 0.22,
      VOL = 3.25;
    const pHel = (k: number) => {
      const t = T0 + (T1 - T0) * k;
      return naM(t, Math.PI * 1.35 + k * VOL * Math.PI * 2, wM(t) + 0.035);
    };
    const h0 = pHel(0);
    const tronco = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(1.75, -3.35, 0.05),
        new THREE.Vector3(1.3, -2.75, 0.07),
        new THREE.Vector3(1.16, -2.05, 0.08),
        new THREE.Vector3(1.04, -1.35, 0.09),
        new THREE.Vector3(h0.x + 0.1, h0.y - 0.16, 0.1),
        h0,
      ],
      false,
      "centripetal",
    );
    const KT = 0.46;
    cam1.c = (t) =>
      t < KT ? tronco.getPoint(t / KT) : pHel((t - KT) / (1 - KT));
    const c1 = cam1.c;
    tr.poe(c1, (t) => 0.036 * (1 - 0.35 * t) + 0.0025 * Math.sin(t * 60));
    n1.u.uRev.value = o.nervo;
    n1.u.uPulso.value = o.pulso1;
    tr.m.visible = o.nervo > 0.001;
    const noF = (sx: number, lado: number, extra: number) => {
      const v = d
        .clone()
        .multiplyScalar(-sx * L_FOL)
        .addScaledVector(pp, lado * (roJ(sx) + extra));
      v.z = 0.09;
      return v;
    };
    const alvo = noF(0.6, 1, 0.26);
    const ramo = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(1.16, -2.05, 0.08),
        new THREE.Vector3(0.96, -1.72, 0.12),
        new THREE.Vector3(
          (alvo.x + 0.96) / 2,
          (alvo.y - 1.72) / 2 + 0.05,
          0.13,
        ),
        alvo,
      ],
      false,
      "centripetal",
    );
    cam1.r = (t) => ramo.getPoint(t);
    ra.poe(cam1.r, (t) => 0.033 * (1 - 0.2 * t));
    n2.u.uRev.value = Math.min(1, o.ramo * 1.35);
    n2.u.uPulso.value = o.pulso2;
    ra.m.visible = o.ramo > 0.001;
    gal.forEach((g, i) => {
      const fim = noF([0.505, 0.575, 0.65][i], 1, -0.055);
      const meio = alvo
        .clone()
        .lerp(fim, 0.55)
        .add(new THREE.Vector3(0.02, [0.07, 0, -0.07][i], 0.05));
      const cv = new THREE.CatmullRomCurve3([alvo.clone(), meio, fim]);
      const k = Math.max(0, Math.min(1, (o.ramo - 0.72) / 0.28));
      g.t.poe(
        (t) => cv.getPoint(t),
        (t) =>
          0.024 * (1 - 0.35 * t) +
          0.03 * Math.exp(-(((t - 0.93) / 0.07) ** 2)) * (t > 0.99 ? 0.3 : 1),
      );
      g.n.u.uRev.value = k;
      g.n.u.uLarg.value = 0.3;
      g.n.u.uPulso.value = (o.pulso2 - 1) * 4;
      g.t.m.visible = k > 0.001;
    });
    cel.visible = o.celulas > 0.001;
    vagas.forEach((v, i) => {
      const k = o.celulas;
      const pul =
        1 + 0.1 * o.acendeC(v.s) + 0.025 * Math.sin(o.t * 0.09 + v.a * 9);
      E.setScalar(v.R * k * pul);
      M.compose(v.p, Q, E);
      cel.setMatrixAt(i, M);
    });
    cel.instanceMatrix.needsUpdate = true;
    uC.uAc.value = o.acendeC(0.5);
    face.u.uBojo.value = o.acendeC(0.5) * o.celulas;
    pele.u.uMain.value = o.contrai;
  };
  return { grupo, pele, face, mus, fol, poe, cam1, uH };
};
