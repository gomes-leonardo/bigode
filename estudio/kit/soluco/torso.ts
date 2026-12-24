// Kit "soluco": torso translúcido em corte (casca com janela), pulmões que acompanham o diafragma, diafragma em cúpula que dá o
// solavanco, via aérea com a glote em V, golfada de ar, anel de onda, esôfago+estômago e nervo vago com pulsos.
// 1 unidade = ~10 cm. Tudo é função dos parâmetros recebidos no quadro (nada guarda estado).
import * as THREE from "three";
import { type Pacote, geoDe } from "../coberta/malhas";
import { G, LUZ, RUIDO, comSombra, lin, solido } from "../braço/luz";

export const COR = { torso: "#BFD3E6", pulmao: "#D9A7B8", diaf: "#E0604F", ar: "#7FD4E8", agua: "#6FC3E8", pessego: "#E8B08C", nervo: "#F2E35A", menta: "#7FE0C0", bolsa: "#9FD0F0", leite: "#F6EEDC", cerebro: "#7FB3E0" };
export const PRE = { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;
export const VC = "attribute vec3 cor;varying vec3 vP,vN,vC,vO;";
/** mesma fórmula de kit/soluco/modelagem/formas.py, com o solavanco k (0 = relaxado, 1 = desceu) */
export const CUP = /* glsl */ `
float cup(vec2 q,float k){float r=min(length(q/vec2(1.36,.80)),1.);float s=q.y/.80/max(r,1e-3);float b=-.80+.20*s*r*r-.05*k;
float a=(q.x+.55)/.42,c=(q.x-.60)/.42,d=q.x/.22;float H=.98+.10*exp(-a*a)+.04*exp(-c*c)-.06*exp(-d*d);return b+H*(1.-.50*k)*pow(max(1.-pow(r,2.4),0.),.60);}`;

/** diafragma: folha com espessura, fibras em leque, tendão claro no meio; corte opcional em z */
export const criaDiafragma = () => {
  const NR = 46, NT = 120, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= NR * 2; i++) for (let j = 0; j <= NT; j++) { const s = i / NR; pos.push(s <= 1 ? s : 2 - s, (j / NT) * Math.PI * 2, s <= 1 ? 1 : 0); if (i < NR * 2 && j < NT) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const u = { ...G, uK: { value: 0 }, uCz: { value: 9 }, uCor: { value: lin(COR.diaf) }, uAc: { value: 0 }, uA: { value: 1 }, uOn: { value: new THREE.Vector2(-1, 0) }, uHi: { value: new THREE.Vector4(0, 0, 0, 1) }, uZb: { value: 0 } };
  const vert = `uniform float uK,uZb;uniform vec2 uOn;varying vec3 vP,vN,vQ;varying float vS;${CUP}
  float alt(vec2 q){float r=length(q/vec2(1.36,.80));float o=(r-uOn.x)/.16;return cup(q,uK)+uOn.y*.05*exp(-o*o);}
  void main(){float r=1.-pow(1.-position.x,1.8);r=min(r,.996);vec2 q=vec2(1.36*cos(position.y),.80*sin(position.y))*r;float h=alt(q);float e=.012;float t=min(r,.965)/max(r,1e-4);vec2 qn=q*t;
  vec3 n=normalize(vec3(alt(qn-vec2(e,0.))-alt(qn+vec2(e,0.)),2.*e,alt(qn-vec2(0.,e))-alt(qn+vec2(0.,e))));float th=.085*(.55+.45*smoothstep(.2,.8,r));
  vec3 p=vec3(q.x,h,q.y)-n*th*(1.-position.z)*step(position.x,.9999)*1.;vS=position.z;vQ=vec3(position.y,r,p.z);vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*(position.z>.5?n:-n);vec4 cv=viewMatrix*w;gl_Position=projectionMatrix*cv;if(uZb>0.){vec4 c2=projectionMatrix*(cv-vec4(0.,0.,uZb,0.));gl_Position.z=c2.z/c2.w*gl_Position.w;}}`;
  const m = comSombra(new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, side: THREE.DoubleSide, ...PRE, fragmentShader: `precision highp float;varying vec3 vP,vN,vQ;varying float vS;uniform vec3 uCor;uniform float uCz,uAc,uA;uniform vec4 uHi;${RUIDO}${LUZ}
  void main(){if(vQ.z>uCz)discard;{vec2 h=vec2(1.36*cos(vQ.x)*vQ.y-uHi.x,(vQ.z-uHi.y)*uHi.w);if(length(h)<uHi.z)discard;}vec3 n=normalize(vN),v=normalize(uCam-vP);float dn=dot(n,v);bool corte=dn<0.;float r=vQ.y;float th=vQ.x;
  float fb=sin(th*78.+2.2*vn(vec3(cos(th)*4.,sin(th)*4.,r*3.)))*.5+.5;float te=1.-smoothstep(.34,.60,r+.07*sin(th*3.+1.)+.03*sin(th*7.));
  vec3 c=uCor*mix(.70,1.12,fb*(1.-te));c=mix(c,vec3(.93,.52,.42),te*.62);c*=.92+.16*vn(vP*5.);
  vec3 b=normalize(vec3(-sin(th),0.,cos(th)));n=normalize(n+b*cos(th*78.)*.16*(1.-te)*smoothstep(.3,.6,r));if(corte){n=vec3(0.,0.,1.);c=uCor*vec3(1.05,1.25,1.25);}
  vec3 o=ilumina(vP,n,v,c,.34,.75,.75,1.);o+=uCor*pow(1.-abs(dn),2.5)*.30;o+=uCor*uAc*(.55+.5*fb);gl_FragColor=vec4(o*uA,uA);}` })), vert, u);
  return { m, u };
};

const pontos = (...p: number[][]) => new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(q[0], q[1], q[2])));
export const criaTorso = (pk: Pacote) => {
  const g = new THREE.Group();
  const uS = { ...G, uCor: { value: lin(COR.torso) }, uA: { value: 1 }, uPerto: { value: 0 }, uK: { value: 0 } };
  const mCasca = (tarde: boolean) => {
    const m = new THREE.Mesh(geoDe(pk, "tor"), new THREE.ShaderMaterial({ uniforms: uS, ...PRE, depthWrite: !tarde, vertexShader: `${VC}uniform float uK;void main(){vC=cor;vO=position;vec3 p=position;float w=exp(-pow((p.y+.2)/1.1,2.));p.xz*=1.+.022*uK*w;p.y-=.03*uK*w;vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`,
      fragmentShader: `precision highp float;varying vec3 vP,vN,vC,vO;uniform vec3 uCor;uniform float uA,uPerto;${RUIDO}${LUZ}
      void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float dentro=smoothstep(.4,.6,vC.g);${tarde ? "if(dentro>.5)discard;" : "if(dentro<=.5)discard;"}
      float nv=max(dot(n,v),0.),f=pow(1.-nv,2.4);float per=mix(1.,smoothstep(.9,3.2,length(uCam-vP)),uPerto);
      ${tarde
        ? `float ct=smoothstep(.35,.75,vC.r);vec3 c=uCor*vec3(.70,.82,.96)*(.96+.08*vn(vO*3.));vec3 r=ilumina(vP,n,v,mix(c*.80,vec3(.86,.92,1.),ct*.75),mix(.42,.26,ct),mix(.75,.55,ct),.35,1.);
        r+=uCor*f*vec3(.34,.44,.62)+vec3(.30,.42,.60)*ct*.42;float lz=exp(-pow((vC.b)*9.,2.))*.35;r+=vec3(.35,.55,.85)*lz;float a=mix(mix(.50,.97,f),.95,ct)*per*uA;gl_FragColor=vec4(r*a,a);`
        : `vec3 c=uCor*vec3(.17,.23,.36);vec3 r=c*(uCeu*1.5+uFrente*.9+uKeyCor*(.16+.34*smoothstep(-.5,1.,dot(n,normalize(uKeyDir)))));float gr=smoothstep(-2.6,.8,vO.y);r*=mix(.40,1.,gr);float a=uA*mix(1.,per,.0);gl_FragColor=vec4(r*a,a);`}}` }));
    m.renderOrder = tarde ? 30 : 1; m.frustumCulled = false; g.add(m); return m;
  };
  const mDentro = mCasca(false), mFora = mCasca(true);

  // pulmões
  const uP = { ...G, uK: { value: 0 }, uInf: { value: 0 }, uCor: { value: lin(COR.pulmao) }, uAr: { value: lin(COR.ar) }, uArF: { value: new THREE.Vector2(0, 0) }, uA: { value: 1 } };
  const vP_ = `attribute vec3 cor;uniform float uK,uInf;varying vec3 vP,vN,vO;${CUP}void main(){vec3 p=position;vO=p;float y0=cup(p.xz,0.);float w=1.-smoothstep(0.,1.25,p.y-y0);p.y+=(cup(p.xz,uK)-y0)*w;float s=1.+.085*uInf;p.x=sign(p.x)*(.12+(abs(p.x)-.12)*s);p.z*=1.+.10*uInf;vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`;
  const pul = ["puD", "puE"].map((n) => { const m = comSombra(new THREE.Mesh(geoDe(pk, n), new THREE.ShaderMaterial({ uniforms: uP, ...PRE, vertexShader: vP_, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform vec3 uCor,uAr;uniform vec2 uArF;uniform float uA;${RUIDO}${LUZ}
    void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.);float l=vn(vO*7.)*.6+vn(vO*15.)*.4;float cel=abs(vn(vO*vec3(5.,5.,5.)+3.)-.5)*2.;vec3 c=uCor*vec3(.86,.70,.86)*mix(vec3(.80,.70,.76),vec3(1.06,1.02,1.03),smoothstep(.02,.22,cel))*(.90+.2*l);
    vec3 r=ilumina(vP,normalize(n+.10*(vec3(vn(vO*11.),vn(vO*11.+5.),vn(vO*11.+9.))-.5)),v,c,.36,.62,.8,1.);r+=uCor*pow(1.-nv,2.6)*.34;
    float d=length((vO-vec3(sign(vO.x)*.30,.55,0.))*vec3(1.,.85,.7));float fr=smoothstep(uArF.x,uArF.x-.45,d)*uArF.y;float ra=.45+.55*smoothstep(.35,.75,vn(vec3(vO.xy*6.,uT*2.)));r+=uAr*fr*ra*(.42+.6*pow(nv,1.5))*.85;gl_FragColor=vec4(r*uA,uA);}` })), vP_, uP); m.renderOrder = 4; g.add(m); return m; });

  const dia = criaDiafragma(); dia.m.renderOrder = 5; g.add(dia.m);

  // via aérea translúcida e laringe
  const uV = { ...G, uA: { value: 1 } };
  const via = new THREE.Mesh(geoDe(pk, "via"), new THREE.ShaderMaterial({ uniforms: uV, ...PRE, vertexShader: "varying vec3 vP,vN,vO;void main(){vO=position;vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform float uA;${RUIDO}${LUZ}
    void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float f=pow(1.-max(dot(n,v),0.),2.);float lar=smoothstep(1.55,1.72,vO.y);float cav=(1.-smoothstep(.70,1.02,length((vO.xy-vec2(0.,1.99))/vec2(.225,.245))))*smoothstep(.30,.20,vO.z)*step(0.,vO.z);
    vec3 c=mix(vec3(.62,.74,.86),vec3(.90,.66,.62),lar);c=mix(c,vec3(.17,.05,.075),cav);vec3 r=ilumina(vP,n,v,c,.30,.8*(1.-cav*.7),.6,1.-.4*cav);r+=vec3(.5,.7,.9)*f*.35*(1.-cav);float a=mix(mix(.52,.92,f),1.,lar)*uA;gl_FragColor=vec4(r*a,a);}` }));
  via.renderOrder = 7; g.add(via);
  // pregas da glote em V: vértice embaixo, abrem e fecham de estalo
  const gl = new THREE.Group(); gl.position.set(0, 1.80, 0.215); g.add(gl);
  const mPrega = solido({ cor: "#FBEFE6", rug: 0.25, esp: 0.8, sss: 0.55, emis: "#FBEFE6", emisK: 0.16 }); mPrega.transparent = true;
  const pregas = [1, -1].map((s) => { const e = new THREE.CapsuleGeometry(0.042, 0.29, 10, 24); e.translate(0, 0.185, 0); const p = e.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = 0.75 + 0.75 * Math.sin(Math.min(1, Math.max(0, y / 0.37)) * Math.PI) ** 0.8; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * 1.25); } e.computeVertexNormals(); const m = comSombra(new THREE.Mesh(e, mPrega)) as THREE.Mesh; m.renderOrder = 9; m.userData.s = s; gl.add(m); return m; });

  // golfada de ar: coluna luminosa que desce pela traqueia e se divide
  const uA = { ...G, uCor: { value: lin(COR.ar) }, uF: { value: new THREE.Vector3(0, 0, 0) } }; // frente, cauda, força
  const mAr = new THREE.ShaderMaterial({ uniforms: uA, ...PRE, depthWrite: false, vertexShader: "attribute float s;varying vec3 vP,vN,vO;varying float vS;void main(){vS=s;vO=position;vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `precision highp float;varying vec3 vP,vN,vO;varying float vS;uniform vec3 uCor,uCam,uF;uniform float uT;${RUIDO}
    void main(){float nv=abs(dot(normalize(vN),normalize(uCam-vP)));float w=smoothstep(uF.x,uF.x-.10,vS)*smoothstep(uF.y-.02,uF.y+.12,vS);float e=vn(vec3(vO.x*9.,vO.y*3.2+uF.x*9.,vO.z*9.));float b=smoothstep(.30,.75,e);float a=w*uF.z*smoothstep(0.,.55,nv)*(.42+.58*b);gl_FragColor=vec4(uCor*(1.05+.75*b)*a,a*.72);}` });
  const tuboAr = (c: THREE.Curve<THREE.Vector3>, r: (t: number) => number, s0: number, s1: number) => { const n = 90, L = 18, t = new THREE.TubeGeometry(c, n, 1, L); const p = t.attributes.position, nn = t.attributes.normal, s = new Float32Array(p.count); for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), R = r(i / n); for (let j = 0; j <= L; j++) { const k = i * (L + 1) + j; p.setXYZ(k, q.x + nn.getX(k) * R, q.y + nn.getY(k) * R, q.z + nn.getZ(k) * R); s[k] = s0 + ((s1 - s0) * i) / n; } } t.setAttribute("s", new THREE.BufferAttribute(s, 1)); const m = new THREE.Mesh(t, mAr); m.renderOrder = 8; m.frustumCulled = false; g.add(m); return m; };
  const arM = [tuboAr(pontos([0.10, 3.5, 0.55], [0.02, 2.75, 0.42], [0, 2.25, 0.26], [0, 1.95, 0.2], [0, 1.6, 0.14], [0, 0.86, 0.06]), (t) => (t < 0.45 ? 0.30 - 0.36 * t : 0.138), 0, 0.72), tuboAr(pontos([0, 0.92, 0.05], [0.16, 0.74, 0.05], [0.42, 0.52, 0.02]), () => 0.09, 0.70, 1), tuboAr(pontos([0, 0.92, 0.05], [-0.16, 0.74, 0.05], [-0.42, 0.5, 0.02]), () => 0.09, 0.70, 1)];

  // anéis de onda da garganta
  const aneis = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 14, 90), new THREE.ShaderMaterial({ uniforms: { ...G, uCor: { value: lin(COR.ar) }, uAl: { value: 0 } }, ...PRE, depthWrite: false, depthTest: false, vertexShader: "varying vec3 vP,vN;void main(){vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: "precision highp float;varying vec3 vP,vN;uniform vec3 uCor,uCam;uniform float uAl;void main(){float nv=max(dot(normalize(vN),normalize(uCam-vP)),0.);float a=uAl*smoothstep(0.,.7,nv);gl_FragColor=vec4((uCor*1.15+vec3(.5)*pow(nv,8.))*a,a*.8);}" })); m.position.set(0, 1.99, 0.42); m.renderOrder = 40; g.add(m); return m; });

  // esôfago + estômago adulto com gole
  const uE = { ...G, uCor: { value: lin(COR.pessego) }, uAg: { value: lin(COR.agua) }, uGo: { value: new THREE.Vector4(0, 9, 0, 0) }, uA: { value: 1 }, uAc: { value: 0 } };
  const vE = "uniform vec4 uGo;varying vec3 vP,vN,vO;varying float vG;void main(){vO=position;float d=length((position-uGo.xyz)*vec3(1.,.72,1.));vG=exp(-d*d*13.)*uGo.w;vec3 p=position+normal*vG*.085;p.y=min(p.y,2.335);vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}";
  const adu = comSombra(new THREE.Mesh(geoDe(pk, "adu"), new THREE.ShaderMaterial({ uniforms: uE, ...PRE, vertexShader: vE, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;varying float vG;uniform vec3 uCor,uAg;uniform float uA,uAc;${RUIDO}${LUZ}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.);float an=smoothstep(.0,.2,vO.y)*(.5+.5*sin(vO.y*46.));vec3 c=uCor*(.93-.10*an+.12*vn(vO*6.));vec3 r=ilumina(vP,n,v,c,.30,.8,.8,1.);r+=uCor*pow(1.-nv,2.6)*.32+uCor*uAc*.25;r=mix(r,uAg*(.55+1.0*nv),clamp(vG*1.15,0.,.90));gl_FragColor=vec4(r*uA,uA);}` })), vE, uE); adu.renderOrder = 3; g.add(adu);
  const cEso = pontos([0, 2.34, -0.22], [0, 1.6, -0.24], [0, 0.9, -0.22], [0.02, 0.3, -0.16], [0.1, -0.05, -0.1], [0.3, -0.4, -0.02], [0.55, -0.75, 0.06]);

  // nervo vago
  const uN = { ...G, uCor: { value: lin(COR.nervo) }, uAte: { value: 0 }, uPu: { value: new THREE.Vector3(-1, -1, -1) }, uGr: { value: 0 } };
  const mN = (halo: boolean) => new THREE.ShaderMaterial({ uniforms: uN, ...PRE, depthWrite: !halo, vertexShader: `attribute float s,fi;varying vec3 vP,vN;varying float vS;uniform vec3 uPu;void main(){vS=s;vec3 d=(vec3(s)-uPu)/.055;float b=exp(-d.x*d.x)+exp(-d.y*d.y)+exp(-d.z*d.z);vec3 p=position+normal*(${halo ? "(.075+.09*b)*fi" : ".022*b*fi"});vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `precision highp float;varying vec3 vP,vN;varying float vS;uniform vec3 uCor,uPu;uniform float uAte,uGr;${RUIDO}${LUZ}void main(){if(vS>uAte)discard;vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.);vec3 d=(vec3(vS)-uPu)/.06;float b=exp(-d.x*d.x)+exp(-d.y*d.y)+exp(-d.z*d.z);b+=exp(-pow((vS-uAte)/.05,2.))*step(uAte,.995);
    ${halo ? "float a=pow(nv,2.2)*(.10+.75*min(b,1.2))*uGr;gl_FragColor=vec4(uCor*a*1.1,a*.25);" : "vec3 r=ilumina(vP,n,v,uCor*.92,.25,.8,.3,1.)+uCor*(.16+1.5*min(b,1.2));gl_FragColor=vec4(r,1.);"}}` });
  const ner = new THREE.Group(); g.add(ner); const m1 = mN(false), m2 = mN(true);
  const fio = (c: THREE.Curve<THREE.Vector3>, r0: number, r1: number, s0: number, s1: number) => { for (const [mt, o] of [[m1, 12], [m2, 32]] as const) { const n = 130, L = 12, t = new THREE.TubeGeometry(c, n, 1, L); const p = t.attributes.position, nn = t.attributes.normal, s = new Float32Array(p.count), fi = new Float32Array(p.count); for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), pt = Math.min(1, (n - i) / 5), R = (r0 + ((r1 - r0) * i) / n) * Math.sqrt(1 - (1 - pt) ** 2); const F = Math.min(1, (n - i) / 26); for (let j = 0; j <= L; j++) { const k = i * (L + 1) + j; p.setXYZ(k, q.x + nn.getX(k) * R, q.y + nn.getY(k) * R, q.z + nn.getZ(k) * R); s[k] = s0 + ((s1 - s0) * i) / n; fi[k] = F * F * (3 - 2 * F); } } t.setAttribute("s", new THREE.BufferAttribute(s, 1)); t.setAttribute("fi", new THREE.BufferAttribute(fi, 1)); const m = new THREE.Mesh(t, mt); m.renderOrder = o; m.frustumCulled = false; if (o === 12) comSombra(m); ner.add(m); } };
  fio(pontos([-0.26, 2.34, -0.02], [-0.25, 1.9, 0.0], [-0.17, 1.4, -0.02], [0.02, 0.98, -0.02], [0.14, 0.60, 0.0], [0.12, 0.22, 0.06], [0.22, -0.12, 0.12], [0.40, -0.34, 0.33], [0.62, -0.62, 0.50], [0.60, -1.0, 0.52]), 0.044, 0.030, 0, 1);
  fio(pontos([0.14, 0.60, 0.0], [0.36, 0.52, 0.10], [0.62, 0.44, 0.12], [0.86, 0.30, 0.10]), 0.032, 0.020, 0.52, 0.82);
  fio(pontos([0.02, 0.98, -0.02], [-0.16, 0.72, 0.06], [-0.40, 0.55, 0.12], [-0.66, 0.42, 0.12]), 0.032, 0.020, 0.40, 0.76);
  fio(pontos([0.40, -0.34, 0.33], [0.24, -0.62, 0.42], [0.22, -0.95, 0.44], [0.26, -1.22, 0.46]), 0.030, 0.018, 0.74, 1);

  return {
    g, dia, uS, uP, uV, uE, uN, ner, via, pul, adu, gl, cEso, mDentro, mFora,
    /** k = solavanco 0..1; f = glote fechada 0..1; ar = [frente, cauda, força]; aneis = progresso 0..1 de cada onda (<0 = nada); infla */
    poe(o: { k: number; fecha: number; ar: [number, number, number]; aneis: [number, number]; infla: number; brilhoAr: [number, number] }) {
      uS.uK.value = o.k; uP.uK.value = o.k; uP.uInf.value = o.infla; dia.u.uK.value = o.k; uA.uF.value.set(...o.ar); uP.uArF.value.set(...o.brilhoAr);
      for (const m of arM) m.visible = o.ar[2] > 0.003;
      for (const p of pregas) { const s = p.userData.s as number; p.rotation.z = -s * (0.50 - 0.43 * o.fecha); p.position.x = s * (0.012 + 0.030 * o.fecha); }
      aneis.forEach((a, i) => { const t = o.aneis[i]; a.visible = t > 0 && t < 1; if (!a.visible) return; const r = 0.26 + 1.25 * (1 - (1 - t) ** 2.2); a.scale.set(r, r, 1 + 0.4 * (1 - t)); (a.material as THREE.ShaderMaterial).uniforms.uAl.value = Math.min(1, t * 9) * (1 - t) ** 1.3 * 0.95; });
    },
  };
};

/** relógio redondo sem números */
export const criaRelogio = () => {
  const g = new THREE.Group(); const S = (m: THREE.Mesh) => { comSombra(m); g.add(m); return m; };
  const aro = S(new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.085, 28, 90), solido({ cor: "#2B3E78", rug: 0.22, esp: 0.9, metal: 0.35 }))); void aro;
  const costa = S(new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.70, 0.16, 72).rotateX(Math.PI / 2).translate(0, 0, -0.05), solido({ cor: "#1B2A58", rug: 0.35, esp: 0.6 }))); void costa;
  S(new THREE.Mesh(new THREE.CircleGeometry(0.70, 72).translate(0, 0, 0.035), solido({ cor: "#DDE4F2", k: 0.78, rug: 0.5, esp: 0.25 })));
  const mk = solido({ cor: "#24356B", rug: 0.4, esp: 0.4 });
  for (let i = 0; i < 12; i++) { const gr = i % 3 === 0; const m = S(new THREE.Mesh(new THREE.CapsuleGeometry(gr ? 0.022 : 0.013, gr ? 0.10 : 0.05, 6, 12), mk)); const a = (i / 12) * Math.PI * 2; m.position.set(Math.sin(a) * 0.58, Math.cos(a) * 0.58, 0.055); m.rotation.z = -a; }
  const pont = (L: number, r: number, cor: string, z: number) => { const p = new THREE.Group(); const m = comSombra(new THREE.Mesh(new THREE.CapsuleGeometry(r, L, 8, 16).translate(0, L / 2 - 0.06, 0), solido({ cor, rug: 0.3, esp: 0.7 }))) as THREE.Mesh; m.scale.z = 0.6; p.add(m); p.position.z = z; g.add(p); return p; };
  const hora = pont(0.28, 0.034, "#24356B", 0.085), minuto = pont(0.46, 0.026, "#24356B", 0.12);
  const pino = S(new THREE.Mesh(new THREE.SphereGeometry(0.058, 24, 16), solido({ cor: "#FFD45C", rug: 0.25, esp: 0.8 }))); pino.position.z = 0.13;
  const vid = new THREE.Mesh(new THREE.SphereGeometry(1.5, 48, 16, 0, Math.PI * 2, 0, 0.49).rotateX(Math.PI / 2).translate(0, 0, -1.22), new THREE.ShaderMaterial({ uniforms: G, ...PRE, depthWrite: false, vertexShader: "varying vec3 vP,vN;void main(){vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: "precision highp float;varying vec3 vP,vN;uniform vec3 uCam;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP),r=reflect(-v,n);float b=smoothstep(.30,.42,r.y+.5*r.x)*smoothstep(.62,.50,r.y+.5*r.x);float f=pow(1.-max(dot(n,v),0.),3.);float a=.16*b+.3*f;gl_FragColor=vec4(vec3(.8,.9,1.)*a,a*.6);}" })); vid.renderOrder = 33; g.add(vid);
  return { g, hora, minuto };
};
