// Kit "som-de-chuva": celular com a chuva na tela (e o timer sem números), ondas sonoras em arco, cortina de som, abajur, coberta, carros,
// medidor de volume, fone, folha com gotas, coração, lupa e gráfico de sono. 1 unidade = 10 cm. Tudo é função do quadro; nada guarda estado.
import * as THREE from "three";
import { matGota } from "../cabelo-molhado/pecas";
import { G, Inst, LUZ, METAL, PRE, RUIDO, RoundedBoxGeometry, T, VERT, cxr, lin, mergeGeometries, perfil, sm, solido, torno, v3, vidroso } from "../ventilador-cara/base";
import { criaPergunta } from "../cabelo-cacheado-frizz/objetos";
import { fbm3 } from "../oleo/base";

export { criaPergunta };
/** azul = ondas da chuva; laranja = barulho de fora e "?"; verde = folha e volume baixo; coral = coração; vermelho = volume alto; menta = OK */
export const CS = { azul: "#7FC0F2", laranja: "#EE661A", verde: "#3FA45B", coral: "#D23A42", vermelho: "#E02A22", amarelo: "#F0BE3A", menta: "#6ED3CF", noite: "#10162B", grafite: "#2A3350" };
export const CELU = { w: 0.80, h: 1.44, t: 0.085 };
const quadroArred = (w: number, h: number, r: number) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; };
const lisa = (g: THREE.BufferGeometry) => g;
/** placa arredondada com chanfro, face para +z */
const placa = (w: number, h: number, t: number, r: number, c: number) => { const g = new THREE.ExtrudeGeometry(quadroArred(w - 2 * c, h - 2 * c, r - c), { depth: t - 2 * c, bevelEnabled: true, bevelThickness: c, bevelSize: c, bevelSegments: 6, curveSegments: 20 }); g.translate(0, 0, -t / 2 + c); return lisa(g); };

/** celular em pé (base em y = 0, tela em +z). uF = fase da chuva em quadros; uTi = timer 0..1; uArc = tempo que resta 0..1; uBr = brilho das gotas */
export const criaCel = () => {
  const g = new THREE.Group(), c = new THREE.Group(), { w, h, t } = CELU; c.position.y = h / 2; g.add(c);
  const u = { uF: { value: 0 }, uTi: { value: 0 }, uArc: { value: 1 }, uBr: { value: 0 }, uLz: { value: 1 } };
  c.add(T(placa(w, h, t, 0.13, 0.026), solido({ cor: "#8E9BB8", k: 0.9, metal: 0.85, rug: 0.28, esp: 1 })));
  const W = w - 0.045, H = h - 0.045; const ge = new THREE.ShapeGeometry(quadroArred(W, H, 0.108), 20);
  const tela = new THREE.Mesh(ge, new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { ...G, ...u }, fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform float uF,uTi,uArc,uBr,uLz;${RUIDO}${LUZ}
  const float W=${W.toFixed(4)},H=${H.toFixed(4)};
  float rb(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
  vec3 fundo(vec2 q){float y=q.y/H+.5;vec3 c=mix(vec3(.030,.085,.21),vec3(.075,.20,.42),smoothstep(.1,.95,y));for(int i=0;i<12;i++){vec2 r=h22(vec2(float(i),5.));vec2 o=(r-.5)*vec2(W,H*.72)-vec2(0.,H*.10);float R=.030+.035*h12(vec2(float(i),8.));float e=length(q-o);c+=mix(vec3(.16,.34,.62),vec3(.55,.42,.24),step(.72,r.x*.5+r.y*.5))*smoothstep(R,R*.75,e)*.42;}return c;}
  void main(){vec2 p=vO.xy;float T=uF/1620.;float bo=rb(p,vec2(W*.5,H*.5),.108);vec2 q=p;vec3 c;
    /* gotas que escorrem: refração do fundo e brilho */
    vec2 des=vec2(0.);float bri=0.,som=0.;for(int k=0;k<2;k++){float fk=float(k),N=k==0?5.:8.;float cx=floor((p.x/W+.5)*N);vec2 r=h22(vec2(cx+fk*17.,3.+fk));float v=floor(14.+r.y*10.)+fk*9.;float ph=fract(r.x+T*v);float yy=H*(.56-1.12*ph);float xx=((cx+.5)/N-.5)*W+(r.y-.5)*.05+.008*sin(p.y*22.+r.x*40.);vec2 d=p-vec2(xx,yy);float R=(k==0?.030:.019)*(.8+.4*r.x);float e=length(d*vec2(1.,d.y>0.?.62:1.));float m=smoothstep(R,R*.72,e);des+=-d*7.*m;bri+=m*(.35+1.5*smoothstep(.5,.0,length(d/R-vec2(-.30,.35))));som+=smoothstep(R*1.25,R,e)*(1.-m);float tr=smoothstep(R*.55,R*.15,abs(d.x))*step(0.,d.y)*exp(-d.y*3.6);des+=vec2(-d.x*5.,0.)*tr*.8;bri+=tr*.16;}
    /* gotinhas paradas no vidro */
    vec2 gq=p*17.;vec2 id=floor(gq),fr=fract(gq)-.5;vec2 r2=h22(id+7.)-.5;float e2=length(fr-r2*.6);float m2=smoothstep(.20,.13,e2)*step(.52,h12(id+2.));des+=-(fr-r2*.6)*.35*m2;bri+=m2*(.12+.9*smoothstep(.10,.0,length(fr-r2*.6-vec2(-.05,.06))));
    c=fundo(q+des*.9);c*=1.-.35*som;
    /* chuva lá fora: riscos que caem */
    float ri=0.;for(int k=0;k<3;k++){float fk=float(k),N=13.+fk*9.;float x=(p.x+p.y*.07)/W*N+fk*3.7;float cx=floor(x),r=h12(vec2(cx,fk*9.+1.));float yy=fract(p.y/H*(1.1+.5*fk)+r*7.+T*floor(58.+fk*18.+r*14.));ri+=smoothstep(.16,.0,abs(fract(x)-.5))*smoothstep(.0,.05,yy)*smoothstep(.34,.05,yy)*(.50-.11*fk);}
    c+=vec3(.42,.70,1.)*ri*.75*(1.+uBr*.6);c+=vec3(.65,.86,1.)*bri*.50*(1.+1.6*uBr);
    /* caixilho da janela */
    vec2 j=abs(p-vec2(0.,.05));float ca=min(abs(p.x)-.016,abs(p.y-.06)-.016);float mo=max(ca,-1.);float mk=smoothstep(.003,-.003,mo);float ms=smoothstep(.016,.0,mo);c*=1.-.45*ms;c=mix(c,vec3(.30,.37,.53)*(.75+.35*smoothstep(-.016,.016,p.x+p.y-.06)),mk);float pe=-H*.5+.13;float pk=smoothstep(.003,-.003,p.y-pe);c=mix(c,vec3(.34,.41,.58)*(.7+.5*smoothstep(pe-.05,pe,p.y)),pk);float br=smoothstep(-.034,-.030,bo);c=mix(c,vec3(.30,.37,.53),br);
    /* timer: anel que se esvazia e uma lua no meio, sem números */
    if(uTi>.001){vec2 m=p-vec2(0.,.03);float r=length(m);vec3 tc=mix(vec3(.030,.055,.14),c*.22,.6);float an=atan(m.x,m.y)/6.2831853;an=an<0.?an+1.:an;float s=.235*(.9+.1*uTi);float anel=smoothstep(.034,.029,abs(r-s));float ativo=smoothstep(.006,-.006,an-uArc)*step(.004,uArc);tc+=vec3(.10,.15,.27)*anel;tc=mix(tc,vec3(1.,.93,.72)*1.05,anel*ativo);float a2=uArc*6.2831853;tc+=vec3(1.,.95,.78)*smoothstep(.046,.038,length(m-s*vec2(sin(a2),cos(a2))));float lu=smoothstep(.104,.099,length(m))*smoothstep(.090,.096,length(m-vec2(.050,.030)));tc=mix(tc,vec3(.86,.91,1.),lu);for(int i=0;i<10;i++){float a=float(i)/10.*6.2831853;tc+=vec3(.25,.34,.52)*smoothstep(.012,.008,length(m-(s+.070)*vec2(sin(a),cos(a))));}c=mix(c,tc,uTi);}
    c*=uLz;c=mix(c,vec3(.006,.008,.014),smoothstep(-.016,-.010,bo));
    vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.);float di=p.x*.8+p.y*.42;c+=(uCeu*.30)*smoothstep(-.10,.0,di-.20)*smoothstep(.16,.05,di-.20)*.35;c+=uCeu*pow(1.-nv,4.)*.8;gl_FragColor=vec4(c,1.);}` }));
  tela.position.z = t / 2 + 0.002; c.add(tela);
  const il = T(placa(0.20, 0.045, 0.01, 0.0224, 0.003), solido({ cor: "#05070E", rug: 0.2, esp: 0.8 }), false); il.position.set(0, h / 2 - 0.082, t / 2 + 0.004); c.add(il);
  for (const [x, y, l] of [[w / 2, 0.20, 0.20], [-w / 2, 0.30, 0.12], [-w / 2, 0.12, 0.12]] as const) c.add(cxr(0.022, l, 0.035, x, y, 0, METAL("#8D99B4"), 0.01));
  // gotas 3D que escorrem por cima do vidro
  const mg = matGota({ a: 0.42, k: 1.35 }); const go = new Inst(new THREE.SphereGeometry(1, 22, 16), mg, 90); go.m.renderOrder = 12; c.add(go.m);
  const N = 30, R = Array.from({ length: N }, (_, i) => { const k = (n: number) => { const s = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); }; return [k(1), k(2), k(3), k(4)]; });
  return { g, c, u, mg, gotas: (f: number, q = 1) => { go.zera(); R.forEach(([a, b, d, e], i) => { const v = 6 + Math.floor(d * 9), ph = (((a + (f / 1620) * v) % 1) + 1) % 1; const par = 0.5 + 0.5 * Math.sin(ph * 40 + e * 9); const y = H * (0.49 - 0.98 * ph) + 0.01 * par, x = (b - 0.5) * (W - 0.09) + 0.010 * Math.sin(ph * 26 + e * 7); const s = q * (0.013 + 0.020 * e ** 1.6) * sm(0, 0.05, ph) * sm(1, 0.95, ph); go.poe(x, y, t / 2 + 0.004, s, s * (1.20 + 0.55 * d), s * 0.62); if (i % 2 === 0) go.poe(x + 0.004 * Math.sin(ph * 60), y + s * (2.4 + d), t / 2 + 0.003, s * 0.42, s * 0.62, s * 0.3); if (i % 4 === 0) go.poe(x, y + s * (4.1 + d), t / 2 + 0.003, s * 0.26, s * 0.36, s * 0.2); }); go.sobe(); } };
};

/** ondas sonoras: arcos 3D de tubo que crescem a partir de uma fonte. poe(base, raio, espessura, meia abertura, alfa, desfaz) */
export class Arcos {
  m: THREE.Mesh; n = 0; private geo = new THREE.InstancedBufferGeometry(); private A; private B; private C; private D; u;
  constructor(public max: number, cor: string, ordem = 20, k = 1) {
    const NX = 72, NQ = 12, p: number[] = [], id: number[] = []; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NQ; j++) { p.push((i / NX) * 2 - 1, (j / NQ) * Math.PI * 2, 0); if (i < NX && j < NQ) { const q = i * (NQ + 1) + j; id.push(q, q + 1, q + NQ + 1, q + 1, q + NQ + 2, q + NQ + 1); } }
    this.geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); this.geo.setIndex(id); const at = (n: string, s: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); this.geo.setAttribute(n, a); return a; }; this.A = at("ia", 4); this.B = at("ib", 3); this.C = at("ic", 3); this.D = at("id", 4);
    this.u = { uCor: { value: lin(cor, k) }, uCam: G.uCam, uKeyDir: G.uKeyDir, uT: G.uT };
    this.m = new THREE.Mesh(this.geo, new THREE.ShaderMaterial({ ...PRE, depthWrite: false, uniforms: this.u, vertexShader: "attribute vec4 ia,id;attribute vec3 ib,ic;varying vec3 vP,vN;varying vec4 vD;varying float vA;void main(){float a=position.x*id.x,q=position.y;vec3 X=ib,Y=ic,Z=cross(ib,ic);vec3 r=X*cos(a)+Y*sin(a);float e=position.x*position.x;float w=id.y*sqrt(max(1.-e*e,0.))+.0005;vec3 n=r*cos(q)+Z*sin(q);vec3 P=ia.xyz+r*ia.w+n*w;vP=P;vN=n;vD=id;vA=position.x;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}", fragmentShader: `precision highp float;varying vec3 vP,vN;varying vec4 vD;varying float vA;uniform vec3 uCor,uCam,uKeyDir;uniform float uT;${RUIDO}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=max(dot(n,v),0.);float ds=vn(vP*15.)*.6+vn(vP*34.)*.4;float li=vD.w*1.3-.15;if(vD.w>.001&&ds<li)discard;float a=vD.z*smoothstep(1.,.80,abs(vA))*(.82+.18*smoothstep(.15,.75,nv));if(a<.004)discard;vec3 c=uCor*(.80+.45*max(dot(n,uKeyDir),0.)+.34*pow(1.-nv,2.))+vec3(1.)*pow(max(dot(n,normalize(uKeyDir+v)),0.),40.)*.35;c+=uCor*1.2*smoothstep(li+.14,li,ds)*step(.001,vD.w);gl_FragColor=vec4(c*a,a);}` })); this.m.frustumCulled = false; this.m.renderOrder = ordem;
  }
  zera() { this.n = 0; }
  private X = new THREE.Vector3(); private Y = new THREE.Vector3();
  /** s = fonte, d = direção, cima = eixo do arco */
  poe(s: THREE.Vector3, d: THREE.Vector3, cima: THREE.Vector3, raio: number, esp: number, ab: number, alfa: number, desfaz = 0) { if (this.n >= this.max || alfa < 0.004 || raio < 0.01) return; this.X.copy(d).normalize(); this.Y.copy(cima).addScaledVector(this.X, -cima.dot(this.X)).normalize(); const i = this.n++; this.A.setXYZW(i, s.x, s.y, s.z, raio); this.B.setXYZ(i, this.X.x, this.X.y, this.X.z); this.C.setXYZ(i, this.Y.x, this.Y.y, this.Y.z); this.D.setXYZW(i, ab, esp, alfa, desfaz); }
  sobe() { for (const a of [this.A, this.B, this.C, this.D]) a.needsUpdate = true; this.geo.instanceCount = this.n; this.m.visible = this.n > 0; }
}

/** cortina uniforme de som: folha curva de ondas azuis. uK = formada 0..1 (abre a partir de uX); uIm = (x, y, raio, força) da batida do barulho */
export const criaCortina = () => {
  const u = { uK: { value: 1 }, uX: { value: -0.5 }, uA: { value: 1 }, uIm: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 1, 0)) }, uF: { value: 0 }, uC: { value: lin(CS.azul) }, uL: { value: lin(CS.laranja) }, uT: G.uT, uCam: G.uCam };
  const V = "uniform vec4 uIm[3];uniform float uF;varying vec2 q;varying vec3 vP,vN;float alt(vec2 p){float s=p.x,w=uF*6.2831853;float h=.055*sin(s*3.1-w*2.)+.030*sin(s*6.3+p.y*1.7-w*3.);for(int i=0;i<3;i++){float r=distance(p,uIm[i].xy);h+=-.16*uIm[i].w*exp(-r*r*7.)+.035*uIm[i].w*sin(r*20.-uIm[i].z*14.)*exp(-r*2.2);}return -h;}";
  const g = new THREE.PlaneGeometry(9, 2.05, 260, 70).translate(0.6, 1.0, 0); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) - 0.5; P.setZ(i, 0.10 * Math.min(x * x, 6)); }
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PRE, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: V + "void main(){vec3 p=position;q=p.xy;p.z+=alt(q);float e=.03;float a=alt(q);vN=normalize(mat3(modelMatrix)*vec3(-(alt(q+vec2(e,0.))-a)/e,-(alt(q+vec2(0.,e))-a)/e,1.));vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `precision highp float;varying vec2 q;varying vec3 vP,vN;uniform float uK,uX,uA,uF;uniform vec3 uC,uL,uCam;uniform vec4 uIm[3];void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float w=uF*6.2831853;float nv=abs(dot(n,v));float y=q.y+.045*sin(q.x*3.2-w*4.)+.020*sin(q.x*7.1+w*5.);float l=abs(fract(y*6.2)-.5);float aa=fwidth(y*6.2)*1.2;float li=smoothstep(.30+aa,.40+aa*.5,l);float br=.62+.38*sin(q.x*2.1-w*6.+floor(y*6.2+.5)*1.1);
    float d=abs(q.x-uX);float fo=smoothstep(.0,.35,uK*5.4-d);float fr=exp(-pow((d-uK*5.4+.2)*5.,2.))*step(uK,.999);float ed=smoothstep(-.02,.28,q.y)*smoothstep(2.02,1.60,q.y)*smoothstep(4.6,3.0,abs(q.x-.6));float a=(.115+.62*li*br+.20*pow(1.-nv,2.))*fo*ed*uA;vec3 c=uC*(.60+.40*li+.35*pow(1.-nv,2.)+.8*fr);float im=0.;for(int i=0;i<3;i++){float r=distance(q,uIm[i].xy);im+=uIm[i].w*exp(-r*r*10.);}c=mix(c,vec3(.82,.94,1.)*1.1,clamp(im*.8,0.,.85));a=clamp(a+im*.38*ed+fr*.25*ed*uA,0.,.92);gl_FragColor=vec4(c*a,a);}` })); m.frustumCulled = false; m.renderOrder = 16; m.position.z = -1.35; return { m, u };
};

/** abajur de mesa com cúpula de tecido que acende; altura ~1,45 */
export const criaAbajur = () => {
  const g = new THREE.Group(), u = { uAb: { value: 1 } }; g.add(T(torno(perfil([[0.0001, 0.0], [0.24, 0.0], [0.25, 0.03], [0.20, 0.06], [0.07, 0.10], [0.10, 0.22], [0.165, 0.36], [0.15, 0.50], [0.06, 0.60], [0.035, 0.66], [0.035, 0.84]], 110), 72), solido({ cor: "#4C66AE", k: 0.8, rug: 0.22, esp: 0.9 })));
  g.add(T(torno(perfil([[0.40, 0.74], [0.345, 1.02], [0.27, 1.32]], 50), 96), solido({ cor: "#F3DDB8", k: 0.55, rug: 0.9, esp: 0.05, lado: THREE.DoubleSide, unis: u, decl: "uniform float uAb;", extra: "float y=(vO.y-.74)/.58;float tr=.94+.06*sin(atan(vO.x,vO.z)*90.);em+=vec3(1.,.58,.24)*uAb*tr*(.20+.62*exp(-pow((y-.34)*2.1,2.)))*(.55+.45*max(dot(n,v),0.));" }))); for (const [r, y] of [[0.40, 0.74], [0.27, 1.32]]) g.add(T(new THREE.TorusGeometry(r, 0.012, 10, 90).rotateX(Math.PI / 2).translate(0, y, 0), solido({ cor: "#D9BE94", k: 0.7, rug: 0.7, esp: 0.1 }), false)); return { g, u };
};
/** coberta azul-noite acolchoada, dobrada perto do travesseiro; y de apoio = 0 */
export const criaCoberta = () => {
  const L = 6.4, Z0 = 2.02, C = 4.8, NX = 220, NZ = 220, p: number[] = [], id: number[] = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const s = -0.50 + (L * i) / NX, z = Z0 + (C * j) / NZ; const R = 0.22, a = Math.min(1, Math.max(0, (R - s) / (R * 1.5708))) * 1.5708, e = Math.max(0, R - s - R * 1.5708); const x = s > R ? s : R - R * Math.sin(a) - 0.06, y0 = s > R ? 0 : -R * (1 - Math.cos(a)) - e; const bo = Math.sqrt(sm(0, 0.16, z - Z0)); const gx = Math.abs(Math.sin((s / 0.62) * Math.PI)), gz = Math.abs(Math.sin(((z - Z0) / 0.62) * Math.PI)); const h = (0.07 + 0.10 * Math.sqrt(Math.min(gx, 1) * Math.min(gz, 1)) + 0.035 * fbm3(s * 1.2, 3, z * 1.2, 3)) * bo; p.push(x - (s < R ? 0.05 * bo : 0), y0 + h, z); if (i < NX && j < NZ) { const k = j * (NX + 1) + i; id.push(k, k + NX + 1, k + 1, k + 1, k + NX + 1, k + NX + 2); } }
  const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(p.filter((_, i) => i % 3 !== 1).map((x) => x * 0.3), 2)); ge.setIndex(id); ge.computeVertexNormals(); return T(ge, solido({ cor: "#25336B", k: 0.55, rug: 0.9, esp: 0.08, lado: THREE.DoubleSide, extra: "cor*=.90+.18*vn(vO*6.);em+=cor*pow(1.-max(dot(n,v),0.),2.5)*(uCeu+uFrente)*.8;" }));
};
/** carrinho estilizado, frente em +x; comprimento ~0,95, rodas no chão (y = 0) */
export const criaCarro = (cor: string) => {
  const g = new THREE.Group(), lt = solido({ cor, k: 0.60, rug: 0.22, esp: 0.9 }); const s = new THREE.Shape(); s.moveTo(-0.44, 0.10); s.lineTo(0.43, 0.10); s.quadraticCurveTo(0.47, 0.24, 0.38, 0.27); s.lineTo(0.22, 0.30); s.quadraticCurveTo(0.12, 0.47, 0.02, 0.48); s.lineTo(-0.20, 0.48); s.quadraticCurveTo(-0.32, 0.46, -0.37, 0.31); s.quadraticCurveTo(-0.47, 0.28, -0.44, 0.10); const e = (z: number, c: number) => new THREE.ExtrudeGeometry(s, { depth: z - 2 * c, bevelEnabled: true, bevelThickness: c, bevelSize: c * 0.6, bevelSegments: 5, curveSegments: 14 }).translate(0, 0, -z / 2 + c); g.add(T(e(0.42, 0.05), lt));
  const vi = solido({ cor: "#0E1A38", rug: 0.08, esp: 1 }); for (const z of [-0.214, 0.214]) { const j = new THREE.Shape(); j.moveTo(-0.29, 0.31); j.lineTo(0.17, 0.31); j.lineTo(0.05, 0.44); j.lineTo(-0.20, 0.44); g.add(T(new THREE.ExtrudeGeometry(j, { depth: 0.01, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.004, bevelSegments: 2 }).translate(0, 0, z - 0.005), vi, false)); }
  for (const x of [-0.26, 0.26]) for (const z of [-0.20, 0.20]) { g.add(T(new THREE.CylinderGeometry(0.105, 0.105, 0.09, 36).rotateX(Math.PI / 2).translate(x, 0.105, z), solido({ cor: "#141A2C", rug: 0.7, esp: 0.2 }))); g.add(T(new THREE.CylinderGeometry(0.055, 0.055, 0.10, 28).rotateX(Math.PI / 2).translate(x, 0.105, z), METAL("#C9D2E4"), false)); }
  for (const z of [-0.14, 0.14]) { const f = T(new THREE.SphereGeometry(0.035, 20, 14), solido({ cor: "#FFF1CC", k: 1, emis: "#FFF1CC", emisK: 0.9 }), false); f.position.set(0.455, 0.20, z); g.add(f); } return g;
};
/** pista onde os carros passam */
export const criaPista = () => T(new THREE.PlaneGeometry(16, 1.5).rotateX(-Math.PI / 2), solido({ cor: "#2B365C", k: 0.7, rug: 0.7, esp: 0.2, extra: "float t=step(abs(vO.z),.022)*step(.45,fract(vO.x*1.3));cor=mix(cor,vec3(.55,.62,.78),t*.8);float bd=smoothstep(.69,.71,abs(vO.z));cor=mix(cor,vec3(.30,.36,.52),bd*.7);" }));

/** medidor de volume: torre com 9 blocos (verde, amarelo, vermelho); uN = nível 0..1; uPi = pisca. Altura 1,25, base em y = 0 */
export const criaVolume = () => {
  const g = new THREE.Group(), u = { uN: { value: 0.3 }, uPi: { value: 0 } }; g.add(T(new RoundedBoxGeometry(0.42, 1.22, 0.17, 8, 0.08).translate(0, 0.66, 0), solido({ cor: "#33415F", k: 0.8, rug: 0.3, esp: 0.8 }))); g.add(T(new RoundedBoxGeometry(0.345, 1.145, 0.03, 6, 0.05).translate(0, 0.66, 0.085), solido({ cor: "#0A1022", k: 1, rug: 0.6, esp: 0.2 }), false)); g.add(T(torno(perfil([[0.0001, 0.06], [0.10, 0.055], [0.25, 0.03], [0.27, 0.0]], 30), 60), METAL("#9FABC6")));
  const N = 9; for (let i = 0; i < N; i++) { const cor = i < 4 ? CS.verde : i < 6 ? CS.amarelo : CS.vermelho; const b = T(new RoundedBoxGeometry(0.275, 0.092, 0.06, 5, 0.028), solido({ cor, k: 0.95, rug: 0.28, esp: 0.7, unis: { ...u, uI: { value: i / N } }, decl: "uniform float uN,uPi,uI;", extra: `float on=smoothstep(.0,.07,uN-uI);cor*=.16+.84*on;em+=uCor*on*(.55+.75*uPi);` }), false); b.position.set(0, 0.17 + i * 0.1225, 0.108); g.add(b); } return { g, u };
};
/** fone de ouvido estilizado: arco, hastes, conchas e almofadas; largura ~1, base em y = 0 */
export const criaFone = () => {
  const g = new THREE.Group(), R = 0.40; const co = () => solido({ cor: "#E8ECF6", k: 0.80, rug: 0.24, esp: 0.9 }), al = () => solido({ cor: "#3A4A78", k: 0.9, rug: 0.75, esp: 0.15 }); const arc = new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => { const a = Math.PI * (-0.06 + 1.12 * (i / 40)); return v3(R * Math.cos(a) * 1.02, 0.56 + 0.47 * Math.sin(a), 0); })); const faixa = (e: number, w: number, dy: number) => { const t = new THREE.TubeGeometry(arc, 110, e, 16); t.translate(0, dy, 0); t.scale(1, 1, w); return t; };
  g.add(T(faixa(0.040, 2.0, 0), co())); const ac = new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (0.22 + 0.56 * (i / 24)); return v3((R - 0.045) * Math.cos(a) * 1.02, 0.55 + 0.425 * Math.sin(a), 0); })); const ag = new THREE.TubeGeometry(ac, 80, 0.040, 16); ag.scale(1, 1, 1.9); g.add(T(ag, al()));
  for (const s of [-1, 1]) { const k = new THREE.Group(); k.add(T(torno(perfil([[0.0001, 0.115], [0.12, 0.11], [0.20, 0.075], [0.235, 0.0], [0.235, -0.05]], 50), 72).rotateZ(-Math.PI / 2), co())); k.add(T(new THREE.TorusGeometry(0.165, 0.073, 24, 72).rotateY(Math.PI / 2).translate(-0.085, 0, 0), al())); k.add(T(new THREE.TorusGeometry(0.135, 0.012, 12, 70).rotateY(Math.PI / 2).translate(0.102, 0, 0), METAL("#AEB9D2"), false)); k.position.set(s * 0.425, 0.33, 0); k.scale.set(s, 1.18, 1); k.rotation.z = s * 0.07; g.add(k); g.add(T(new THREE.CapsuleGeometry(0.030, 0.16, 8, 18).translate(s * 0.435, 0.52, 0), METAL("#AEB9D2"))); } g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) (m.material as THREE.ShaderMaterial).side = THREE.DoubleSide; }); return g;
};
/** folha 3D com nervuras; comprimento ~2 no eixo x, ponta em +x. alt(u,v) dá o ponto da superfície */
export const criaFolha = () => {
  const larg = (u: number) => 0.56 * Math.sin(Math.PI * Math.min(1, ((u + 1) / 2) ** 0.80)) ** 0.82; const pt = (u: number, v: number) => { const w = larg(u); const ner = Math.abs(Math.sin((u * 5.2 - Math.abs(v) * 1.9) * Math.PI)); return v3(u * 1.0, 0.16 * (1 - u * u) - 0.14 * sm(0.3, 1, u) + 0.13 * v * v * w * 1.9 + 0.012 * ner * (1 - v * v) - 0.030 * Math.exp(-v * v * 60) + 0.02 * Math.sin(u * 9 + v * 3) * v * v, v * w); };
  const g = new THREE.Group(), NX = 200, NV = 90, p: number[] = [], uv: number[] = [], id: number[] = []; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NV; j++) { const u = -1 + (2 * i) / NX, v = -1 + (2 * j) / NV; const q = pt(u, v); p.push(q.x, q.y, q.z); uv.push(u, v); if (i < NX && j < NV) { const k = i * (NV + 1) + j; id.push(k, k + 1, k + NV + 1, k + 1, k + NV + 2, k + NV + 1); } } const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(id); ge.computeVertexNormals();
  g.add(T(ge, solido({ cor: CS.verde, k: 0.78, rug: 0.34, esp: 0.6, sss: 0.0, lado: THREE.DoubleSide, extra: "float av=abs(vUv.y);float ne=smoothstep(.055,.018,av);float s=vUv.x*5.2-av*1.9;float l=abs(fract(s+.5)-.5);ne=max(ne,smoothstep(.07,.02,l)*smoothstep(1.,.75,av)*.8);cor=mix(cor*(.80+.30*vn(vO*9.)),vec3(.42,.72,.36),ne*.75);em+=uCor*(.07+.10*pow(1.-max(dot(n,v),0.),2.));" }))); const c = new THREE.CatmullRomCurve3([pt(-0.96, 0), v3(-1.12, 0.0, 0), v3(-1.30, -0.10, 0.02), v3(-1.55, -0.30, 0.05)]); g.add(T(new THREE.TubeGeometry(c, 50, 0.030, 14), solido({ cor: "#4E9A4C", k: 0.7, rug: 0.4, esp: 0.5 }))); return { g, pt };
};
/** coração estilizado e fofo; raio ~0,5 */
export const criaCoracao = () => {
  const NT = 200, NP = 60, p: number[] = [], id: number[] = []; for (let j = 0; j <= NP; j++) for (let i = 0; i <= NT; i++) { const t = (i / NT) * Math.PI * 2, f = ((j / NP) * 2 - 1) * Math.PI / 2; const hx = 16 * Math.sin(t) ** 3, hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); const k = Math.cos(f) ** 0.72 / 32; p.push(hx * k, (hy + 2) * k, 0.27 * Math.sin(f)); if (i < NT && j < NP) { const q = j * (NT + 1) + i; id.push(q, q + NT + 1, q + 1, q + 1, q + NT + 1, q + NT + 2); } } const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); ge.setIndex(id); ge.computeVertexNormals();
  const u = { uB: { value: 0 } }; const m = T(ge, solido({ cor: CS.coral, k: 0.92, rug: 0.26, esp: 0.75, lado: THREE.DoubleSide, unis: u, decl: "uniform float uB;", extra: "em+=uCor*(.10+.42*uB);" })); const g = new THREE.Group(); g.add(m); return { g, u };
};
/** lupa: aro de metal, vidro levemente azulado e cabo; raio do aro 0,36, centro na origem */
export const criaLupa = () => {
  const g = new THREE.Group(); g.add(T(new THREE.TorusGeometry(0.36, 0.042, 24, 110), METAL("#D5DCEC"))); const v = T(new THREE.SphereGeometry(0.355, 64, 32).scale(1, 1, 0.16), vidroso({ cor: "#CFE2F8", k: 0.5, rug: 0.06, esp: 1 }, ".10+.55*pow(1.-nv,2.)+.5*pow(max(dot(n,normalize(uKeyDir+v)),0.),90.)", false), false); v.renderOrder = 26; g.add(v); const k = new THREE.Group(); k.add(T(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 28).translate(0, -0.44, 0), METAL("#D5DCEC")), T(new THREE.CapsuleGeometry(0.060, 0.42, 10, 32).translate(0, -0.76, 0), solido({ cor: "#4C66AE", k: 0.9, rug: 0.25, esp: 0.9 }))); k.rotation.z = 0.62; g.add(k); return g;
};
/** gráfico de sono: placa, 8 barras e uma onda; uInd = barras indefinidas 0..1; uLx = x da lupa (realce) */
export const ALT = [0.62, 0.38, 0.78, 0.50, 0.88, 0.44, 0.70, 0.56];
export const criaGrafico = () => {
  const g = new THREE.Group(), u = { uInd: { value: 0 }, uLx: { value: -9 }, uF: { value: 0 } }; g.add(T(new RoundedBoxGeometry(2.12, 1.42, 0.10, 8, 0.05).translate(0, 0, -0.10), solido({ cor: "#22305C", k: 0.85, rug: 0.35, esp: 0.6, extra: "vec2 q=vO.xy;float gr=smoothstep(.006,.002,abs(fract(q.y*4.+.1)-.5)/4.)*step(abs(q.x),.94)*step(abs(q.y),.62);cor=mix(cor,vec3(.16,.22,.42),gr*.6);" }))); for (const [w, h, x, y] of [[1.92, 0.028, 0, -0.56], [0.028, 1.18, -0.95, 0.02]] as const) g.add(cxr(w, h, 0.04, x, y, -0.02, METAL("#AEB9D2"), 0.012));
  const barras = ALT.map((_, i) => { const m = T(new RoundedBoxGeometry(0.165, 1, 0.12, 5, 0.04).translate(0, 0.5, 0), solido({ cor: "#8C93E6", k: 0.85, rug: 0.3, esp: 0.7, unis: u, decl: "uniform float uInd,uLx,uF;", extra: "float di=vn(vec3(vP.xy*9.,uF*6.))*.6+vn(vec3(vP.xy*23.,uF*9.))*.4;float li=uInd*.62;if(uInd>.001&&di<li)discard;cor=mix(cor,vec3(.42,.46,.66),uInd*.6);em+=uCor*(.10+.55*exp(-pow((vP.x-uLx)*4.2,2.)))+vec3(.5,.56,.9)*smoothstep(li+.08,li,di)*step(.001,uInd)*.5;" })); m.position.set(-0.78 + i * 0.222, -0.545, 0.05); g.add(m); return m; });
  const on = new THREE.Mesh(new THREE.BufferGeometry(), solido({ cor: "#DCE4FA", k: 0.85, rug: 0.3, esp: 0.7, unis: u, decl: "uniform float uInd,uF;", extra: "float di=vn(vec3(vP.xy*12.,uF*6.));if(uInd>.001&&di<uInd*.55)discard;em+=uCor*.25;" })); g.add(on); on.frustumCulled = false;
  return { g, u, barras, poe: (h: number[], fase: number) => { barras.forEach((b, i) => (b.scale.y = Math.max(0.02, h[i]))); on.geometry.dispose(); on.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 34 }, (_, i) => { const x = -0.88 + (1.76 * i) / 33; return v3(x, 0.30 + 0.16 * Math.sin(x * 5.2 - fase) + 0.07 * Math.sin(x * 11 + fase), 0.17); })), 150, 0.018, 12); } };
};
export const criaGotas = (n: number) => { const i = new Inst(new THREE.SphereGeometry(1, 30, 22), matGota({ a: 0.45, k: 1.25 }), n); i.m.renderOrder = 14; return i; };
/** riscos de chuva ao fundo */
export const criaRiscos = (n: number) => new Inst(new THREE.SphereGeometry(1, 10, 10), solido({ cor: "#8FBCE8", k: 0.5, rug: 0.5, esp: 0.2, extra: "em+=uCor*.35;" }), n);
/** partículas do barulho que se desfaz */
export const criaGraosSom = (n: number) => new Inst(new THREE.SphereGeometry(1, 12, 9), solido({ cor: CS.laranja, k: 1, rug: 0.4, esp: 0.5, extra: "em+=uCor*.5;" }), n);
void mergeGeometries;
