// Kit "braço": gato fofo com pelagem de fios (eriça em onda) + camada de ar quente, e cérebro translúcido com núcleo dourado.
// As malhas vêm de public/arrepiado/formas.bin (kit/braço/modelagem/formas.py).
import * as THREE from "three";
import { type Pacote, geoDe } from "../coberta/malhas";
import { G, LUZ, RUIDO, comSombra, lin, solido } from "./luz";
import { Tubo } from "./corte";

const PRE = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
} as const;
export const criaGato = (pk: Pacote) => {
  const g = new THREE.Group();
  const u = {
    ...G,
    uEr: { value: new THREE.Vector4(9, 0.5, 0, 0) },
    uVento: { value: 0 },
  };
  const ERIC =
    "uniform vec4 uEr;float eric(vec3 p,float k){return smoothstep(0.,1.,(p.x-uEr.x)/uEr.y)*k*(1.+uEr.z);}";
  const geo = geoDe(pk, "gato");
  const pele = comSombra(
    new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader:
          "attribute vec3 cor;varying vec3 vP,vN,vC;void main(){vC=cor;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}",
        fragmentShader: `precision highp float;varying vec3 vP,vN,vC;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);vec3 c=pow(vC,vec3(2.2))*.42;gl_FragColor=vec4(ilumina(vP,n,v,c,.8,.1,.1,.8),1.);}`,
      }),
    ),
  );
  g.add(pele);
  const SEG = 5,
    f = new THREE.InstancedBufferGeometry(),
    pos: number[] = [],
    idx: number[] = [];
  for (let i = 0; i <= SEG; i++) {
    pos.push(-1, i / SEG, 0, 1, i / SEG, 0);
    if (i < SEG) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  f.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  f.setIndex(idx);
  const at = (n: string, k: number, nm = false) =>
    new THREE.InstancedBufferAttribute(pk[n].a as Float32Array, k, nm);
  f.setAttribute("aP", at("pelo_p", 3));
  f.setAttribute("aN", at("pelo_n", 3, true));
  f.setAttribute("aD", at("pelo_d", 3, true));
  f.setAttribute("aC", at("pelo_c", 3, true));
  f.setAttribute("aA", at("pelo_a", 4));
  f.instanceCount = pk.pelo_p.s[0];
  const fios = comSombra(
    new THREE.Mesh(
      f,
      new THREE.ShaderMaterial({
        uniforms: u,
        side: THREE.DoubleSide,
        vertexShader: `attribute vec3 aP,aN,aD,aC;attribute vec4 aA;uniform vec3 uCam;uniform float uVento;varying vec3 vP,vN,vT,vC;varying float vt,vE;${ERIC}
void main(){float t=position.y,e=eric(aP,aA.y);float L=aA.x*.2*(.72+.56*aA.z)*(1.+1.05*e);vec3 d0=normalize(mix(aD+aN*.55,aN+aD*(.32-.25*aA.w)+vec3(0.,.12,0.),clamp(e,0.,1.)));vec3 bd=mix(aD*.45-aN*.30,aD*.16-vec3(0.,.05,0.),clamp(e,0.,1.));
bd+=vec3(sin(uVento+aP.x*5.+aP.y*3.),0.,cos(uVento+aP.x*4.))*.05;vec3 p=aP+(d0*t+bd*t*t)*L;vec3 T=normalize(d0+2.*bd*t);vec4 w=modelMatrix*vec4(p,1.);T=mat3(modelMatrix)*T;vec3 s=normalize(cross(T,uCam-w.xyz));w.xyz+=s*position.x*.0062*(.8+.5*aA.w)*pow(1.-t*.97,.75)*smoothstep(0.,.5,L/.05);
vP=w.xyz;vN=normalize(mat3(modelMatrix)*(aN+.25*d0));vT=T;vC=aC;vt=t;vE=e;gl_Position=projectionMatrix*viewMatrix*w;}`,
        fragmentShader: `precision highp float;varying vec3 vP,vN,vT,vC;varying float vt,vE;${RUIDO}${LUZ}
void main(){vec3 n=normalize(vN),t=normalize(vT),v=normalize(uCam-vP);vec3 c=pow(vC,vec3(2.2))*mix(.34,1.18,smoothstep(0.,.85,vt));float nl=dot(n,uKeyDir);float s=sombra(vP+n*.05,n);vec3 h=normalize(uKeyDir+v);float th=dot(t,h),st=sqrt(max(0.,1.-th*th));
float ff=clamp((dot(n,uFrenteDir)+.5)/1.5,0.,1.);vec3 r=c*(uKeyCor*clamp((nl+.45)/1.45,0.,1.)*mix(.18,1.,s)+mix(uChao,uCeu,n.y*.5+.5)*1.2+uFrente*ff+loc(vP,n,.7));r+=uKeyCor*s*pow(st,26.)*.055*smoothstep(-.2,.4,nl)*vt;
float rm=pow(1.-max(dot(n,v),0.),2.2);r+=uRim*rm*(.12+.35*vt)*(.5+.5*clamp(dot(n,uRimDir)+.4,0.,1.));r+=uFxCor*faixaFx(vP)*c*1.2*vt;gl_FragColor=vec4(r,1.);}`,
      }),
    ),
  );
  g.add(fios);
  // olhos fechados serenos, nariz, bigodes
  const esc = solido({ cor: "#10131F", rug: 0.4, esp: 0.4 });
  const V = (a: ArrayLike<number>, i: number) =>
    new THREE.Vector3(a[i], a[i + 1], a[i + 2]);
  for (let e = 0; e < 2; e++) {
    const a = pk.olho.a as Float32Array,
      o = e * 15 * 6;
    const pts = Array.from({ length: 15 }, (_, i) =>
      V(a, o + i * 6).addScaledVector(V(a, o + i * 6 + 3), 0.016),
    );
    const c = new THREE.CatmullRomCurve3(pts);
    const t = new Tubo(40, 10, esc);
    t.poe(
      (x) => c.getPoint(x),
      (x) => 0.0135 * Math.sin(Math.PI * (0.1 + 0.8 * x)) ** 0.6 + 0.001,
    );
    g.add(t.m);
  }
  {
    const a = pk.nariz.a,
      m = comSombra(
        new THREE.Mesh(
          new THREE.SphereGeometry(1, 28, 20),
          solido({ cor: "#C98A92", rug: 0.35, esp: 0.5, sss: 0.6 }),
        ),
      );
    m.scale.set(0.032, 0.026, 0.04);
    m.position.copy(V(a, 0)).addScaledVector(V(a, 3), 0.01);
    const fr = pk.frente.a;
    const M = new THREE.Matrix4().makeBasis(V(fr, 0), V(fr, 3), V(fr, 6));
    m.quaternion.setFromRotationMatrix(M);
    g.add(m);
  }
  {
    const a = pk.bigode.a,
      br = solido({ cor: "#E8ECF6", rug: 0.4, esp: 0.4 });
    const fr = pk.frente.a,
      S = V(fr, 6),
      U = V(fr, 3);
    for (let i = 0; i < 6; i++) {
      const s = i < 3 ? 1 : -1,
        k = (i % 3) - 1;
      const p = V(a, i * 6);
      const q = p
        .clone()
        .addScaledVector(S, s * 0.42)
        .addScaledVector(U, 0.1 * k + 0.02);
      const m = p.clone().lerp(q, 0.5).addScaledVector(U, 0.05);
      const c = new THREE.QuadraticBezierCurve3(p, m, q);
      const t = new Tubo(26, 6, br);
      t.poe(
        (x) => c.getPoint(x),
        (x) => 0.0042 * (1 - 0.85 * x),
      );
      g.add(t.m);
    }
  }
  // camada de ar presa: casca deslocada pela normal, mais forte nas costas
  const uA = {
    ...u,
    uK: { value: 0 },
    uE: { value: 0.2 },
    uCorA: { value: lin("#F08A4B") },
  };
  const ar = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms: uA,
      ...PRE,
      vertexShader:
        "uniform float uE;varying vec3 vP,vN,vO;void main(){vec3 n=normal;float k=smoothstep(.25,.80,position.y)*smoothstep(-.42,.02,position.x);vO=vec3(position.xy,k);vec3 p=position+n*uE*(.35+.65*k);vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}",
      fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform vec3 uCam,uCorA;uniform float uK,uT;${RUIDO}void main(){float nv=max(dot(normalize(vN),normalize(uCam-vP)),0.);float f=pow(1.-nv,1.7);float w=vn(vec3(vP.xy*3.,uT*.5))*.6+vn(vec3(vP.xy*7.+uT*.3,vP.z*5.))*.4;float a=uK*vO.z*(.09+1.05*f)*(.6+.7*w);gl_FragColor=vec4(uCorA*a*1.7,a*.45);}`,
    }),
  );
  ar.renderOrder = 20;
  ar.frustumCulled = false;
  g.add(ar);
  // pontos de calor presos entre os fios das costas
  const q: { p: THREE.Vector3; n: THREE.Vector3; r: number }[] = [];
  {
    const P = pk.pelo_p.a,
      N = pk.pelo_n.a,
      A = pk.pelo_a.a;
    for (let i = 0; i < pk.pelo_p.s[0] && q.length < 190; i += 97)
      if (A[i * 4 + 1] > 0.72 && N[i * 3 + 2] > -6000)
        q.push({
          p: V(P, i * 3),
          n: V(N, i * 3).multiplyScalar(1 / 32767),
          r: A[i * 4 + 2],
        });
  }
  return { g, u, uA, ar, calor: q };
};

export const criaCerebroV = (pk: Pacote) => {
  const g = new THREE.Group(),
    geo = geoDe(pk, "cer");
  const u = {
    ...G,
    uCor: { value: lin("#7FB3E0") },
    uOuro: { value: lin("#F5C95A") },
    uAc: { value: 0 },
    uOnda: { value: -1 },
    uCen: { value: new THREE.Vector3(0.0, -0.02, 0) },
  };
  const mk = (frente: boolean) => {
    const m = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        uniforms: u,
        ...PRE,
        depthWrite: frente,
        side: frente ? THREE.FrontSide : THREE.BackSide,
        vertexShader:
          "attribute vec3 cor;varying vec3 vP,vN,vO;varying float vC;void main(){vC=cor.x;vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}",
        fragmentShader: `precision highp float;varying vec3 vP,vN,vO;varying float vC;uniform vec3 uCor,uOuro,uCen;uniform float uAc,uOnda;${RUIDO}${LUZ}
void main(){vec3 n=normalize(vN)${frente ? "" : "*-1."},v=normalize(uCam-vP);float nv=max(dot(n,v),0.),f=pow(1.-nv,2.);float cr=smoothstep(.15,.95,vC);vec3 c=uCor*mix(.38,1.,cr);
vec3 r=ilumina(vP,n,v,c,.28,.75,.25,mix(.45,1.,cr))*.85+uCor*f*.42;float d=length((vO-uCen)*vec3(.8,1.,.7));float gl=exp(-d*d*4.2)*uAc;r+=uOuro*gl*(.55+.75*(1.-cr));
float o=exp(-pow((d-uOnda)/.13,2.))*step(0.,uOnda)*uAc;r+=uOuro*o*(.35+.8*(1.-cr));float a=${frente ? "mix(.60,.96,f)*mix(1.,.86,cr)" : ".7"};a*=1.-.45*gl;gl_FragColor=vec4(r*a,a);}`,
      }),
    );
    m.renderOrder = frente ? 12 : 8;
    m.frustumCulled = false;
    if (frente) comSombra(m);
    g.add(m);
    return m;
  };
  mk(false);
  mk(true);
  const uN = { ...G, uK: { value: 0 }, uOuro: u.uOuro };
  const nuc = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.21, 24),
    new THREE.ShaderMaterial({
      uniforms: uN,
      ...PRE,
      depthTest: false,
      vertexShader: `varying vec3 vN,vP;uniform float uT;${RUIDO}void main(){vec3 p=position*(1.+.16*(vn(position*9.+uT*.4)-.5));vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*normalize(position);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:
        "precision highp float;varying vec3 vN,vP;uniform vec3 uCam,uOuro;uniform float uK;void main(){float nv=max(dot(normalize(vN),normalize(uCam-vP)),0.);float a=smoothstep(0.,.75,nv)*uK;gl_FragColor=vec4(uOuro*a*(.55+.75*nv*nv),a*.75);}",
    }),
  );
  nuc.scale.set(1.35, 0.85, 1);
  nuc.renderOrder = 14;
  nuc.position.copy(u.uCen.value);
  g.add(nuc);
  return { g, u, uN, nuc };
};
