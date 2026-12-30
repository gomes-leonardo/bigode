// Copo de vidro lapidado: losangos cortados na metade de baixo, parede e fundo grossos, água. A luz é traçada no shader: entra pela face
// rasterizada, cruza vidro, água e ar (cones e planos analíticos, com reflexão total) e sai lendo a imagem do quarto atrás do copo.
import * as THREE from "three";
import { COR, G, Inst, LUZ, RUIDO, lin } from "./base";

export const CP = { H: 1.42, r0: 0.335, r1: 0.445, e: 0.052, yb: 0.12, N: 12, k: 3.1, D: 0.030 };
const Ro = (y: number) => CP.r0 + ((CP.r1 - CP.r0) * y) / CP.H; const frac = (x: number) => x - Math.floor(x);
/** rebaixo da lapidação (mesma conta do shader) */
export const lapida = (a: number, y: number) => { const q = (a / (Math.PI * 2)) * CP.N, u = Math.abs(frac(q + y * CP.k) - 0.5) * 2, v = Math.abs(frac(q - y * CP.k) - 0.5) * 2; const s = (x0: number, x1: number, x: number) => { const t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0))); return t * t * (3 - 2 * t); }; const m = s(0.045, 0.075, y) * s(0.645, 0.615, y); return -CP.D * Math.max(0, Math.max(u, v) - 0.12) * m - 0.012 * Math.exp(-(((y - 0.70) / 0.013) ** 2)) - 0.012 * Math.exp(-(((y - 0.745) / 0.013) ** 2)); };
const GL = `
uniform sampler2D uFundo;uniform mat4 uVP;uniform vec4 uPos;uniform float uNv,uMesa,uTipo,uOnd,uGan;uniform vec4 uAn[3];uniform vec3 uAg;
const float H=${CP.H.toFixed(4)},YB=${CP.yb.toFixed(4)};const vec2 RO=vec2(${CP.r0.toFixed(4)},${((CP.r1 - CP.r0) / CP.H).toFixed(6)});const vec2 RI=vec2(${(CP.r0 - CP.e).toFixed(4)},${((CP.r1 - CP.r0) / CP.H).toFixed(6)});
float lap(float a,float y){float q=a/6.2831853*${CP.N.toFixed(1)};float u=abs(fract(q+y*${CP.k.toFixed(3)})-.5)*2.,v=abs(fract(q-y*${CP.k.toFixed(3)})-.5)*2.;float m=smoothstep(.045,.075,y)*(1.-smoothstep(.615,.645,y));float a1=(y-.70)/.013,a2=(y-.745)/.013;return -${CP.D.toFixed(4)}*max(0.,max(u,v)-.12)*m-.012*exp(-a1*a1)-.012*exp(-a2*a2);}
vec3 nExt(vec3 p){float a=atan(p.z,p.x),r=length(p.xz),e=.0045;float da=(lap(a+e/r,p.y)-lap(a-e/r,p.y))/(2.*e),dy=(lap(a,p.y+e)-lap(a,p.y-e))/(2.*e)+RO.y;vec3 R=vec3(p.x/r,0.,p.z/r),A=vec3(-R.z,0.,R.x);return normalize(R-A*da-vec3(0.,dy,0.));}
vec3 nInt(vec3 p){return normalize(vec3(p.x,-RI.y*length(p.xz),p.z));}
/* ondulação da água: anéis de até 3 gotas (x, z, raio da frente, força) + balanço leve */
vec3 nAg(vec2 p){vec2 g=vec2(0.);for(int i=0;i<3;i++){vec4 q=uAn[i];if(q.w<=0.)continue;vec2 d=p-q.xy;float l=length(d)+1e-4;float x=(l-q.z)/.050;g+=d/l*cos(x*2.6)*exp(-x*x*.22)*q.w*smoothstep(0.,.03,l);}g+=uOnd*vec2(cos(p.x*17.+uT*4.)*.6+cos((p.x+p.y)*11.-uT*3.)*.4,cos(p.y*15.-uT*4.)*.6);return normalize(vec3(-g.x,1.,-g.y));}
vec3 amb(vec3 d){vec3 c=mix(vec3(.010,.017,.045),vec3(.055,.095,.23),smoothstep(-.35,.75,d.y));float a=atan(d.x,d.z);
 float b1=smoothstep(-1.42,-1.36,a)*smoothstep(-.80,-.86,a)*smoothstep(-.25,-.18,d.y)*smoothstep(.70,.62,d.y);c+=vec3(.62,.85,1.35)*1.15*b1;
 float b2=smoothstep(.98,1.03,a)*smoothstep(1.34,1.29,a)*smoothstep(-.32,-.24,d.y)*smoothstep(.62,.55,d.y);c+=vec3(1.45,.86,.42)*1.05*b2;
 float b3=smoothstep(.80,.88,d.y);c+=vec3(.55,.72,1.1)*.8*b3;float b4=smoothstep(2.35,2.42,a)*smoothstep(2.9,2.83,a)*smoothstep(-.1,0.,d.y)*smoothstep(.6,.5,d.y);c+=vec3(.5,.75,1.3)*.9*b4;return c;}
vec3 fundo(vec3 p,vec3 d){vec3 W=uPos.xyz+uPos.w*p;vec3 q;float ok=1.;if(uMesa>.5&&d.y<-.002){float t=W.y/-d.y;q=W+d*t;if(abs(q.x)>2.2||q.z<-2.7||q.z>1.3){t=min(t,7.);q=W+d*t;}}else if(d.z<-.04){float t=min((W.z+uPos.w*4.6)/-d.z,uPos.w*12.);q=W+d*t;}else{q=W+d*uPos.w*3.;ok=0.;}
 vec4 c=uVP*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;vec2 b=smoothstep(vec2(-.02),vec2(.06),u)*smoothstep(vec2(1.02),vec2(.94),u);float w=b.x*b.y*ok*step(0.,c.w);vec3 e=amb(d);if(uMesa>.5&&d.y<0.)e=mix(e,vec3(.22,.17,.15),smoothstep(0.,-.25,d.y)*.8);return mix(e,textureLod(uFundo,clamp(u,.002,.998),1.2).rgb,w);}
float cone(vec3 o,vec3 d,vec2 R,float y0,float y1){float A=R.x+R.y*o.y,B=R.y*d.y;float a=dot(d.xz,d.xz)-B*B,b=dot(o.xz,d.xz)-A*B,c=dot(o.xz,o.xz)-A*A;float h=b*b-a*c;if(h<0.||abs(a)<1e-7)return 1e3;h=sqrt(h);float t0=(-b-h)/a,t1=(-b+h)/a;if(t0>t1){float z=t0;t0=t1;t1=z;}float y=o.y+d.y*t0;if(t0>.0022&&y>=y0&&y<=y1)return t0;y=o.y+d.y*t1;if(t1>.0022&&y>=y0&&y<=y1)return t1;return 1e3;}
float idx(int m){return m==0?1.50:(m==1?1.333:1.);}
vec3 traca(vec3 p,vec3 d,int m){vec3 at=vec3(1.),ad=vec3(0.);
 for(int i=0;i<9;i++){float t=1e3,q;int s=0;
  if(m==0){q=cone(p,d,RO,0.,H);if(q<t){t=q;s=1;}if(d.y<0.){q=-p.y/d.y;if(q>.0022&&q<t){t=q;s=5;}}}
  q=cone(p,d,RI,YB,H);if(q<t){t=q;s=2;}
  q=(YB-p.y)/d.y;if(q>.0022&&q<t){vec2 z=p.xz+d.xz*q;if(length(z)<RI.x+RI.y*YB){t=q;s=3;}}
  if(m!=0){q=(uNv-p.y)/d.y;if(q>.0022&&q<t){t=q;s=4;}}
  if(d.y>0.){q=(H-p.y)/d.y;if(q>.0022&&q<t){t=q;s=6;}}
  if(s==0)break;p+=d*t;
  if(m==1){vec3 k=exp(-vec3(1.10,.34,.10)*t);ad+=at*uAg*(1.-exp(-t*.85))*.20*uGan;at*=k;}else if(m==0)at*=exp(-vec3(.34,.16,.08)*t);
  if(s==5)return ad+at*fundo(p,d);if(s==6)return ad+at*fundo(p,d);
  vec3 n;int nm=m;if(s==1){n=nExt(p);nm=2;}else if(s==2){n=nInt(p);nm=m==0?(p.y<uNv?1:2):0;float l=(p.y-uNv)/.0085;ad+=at*(uAg*.55+vec3(.35))*exp(-l*l)*.55;}else if(s==3){n=vec3(0.,1.,0.);nm=m==0?(YB<uNv?1:2):0;}else{n=nAg(p.xz);nm=m==1?2:1;}
  if(dot(n,d)>0.)n=-n;float e=idx(s==1?0:m)/(s==1?1.:idx(nm));vec3 r=refract(d,n,e);
  if(dot(r,r)<.5){d=reflect(d,n);continue;}
  float f=.03+.97*pow(1.-abs(dot(n,d)),5.);if(s==4||s==1){ad+=at*amb(reflect(d,n))*f*.6;at*=1.-f*.6;}
  if(s==1)return ad+at*fundo(p,r);d=r;m=nm;}
 return ad+at*vec3(.03,.06,.14);}`;
const VS = "varying vec3 vO,vP,vN;void main(){vO=position;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}";
export const criaCopo = () => {
  const g = new THREE.Group(); const u = { ...G, uFundo: { value: null as THREE.Texture | null }, uVP: { value: new THREE.Matrix4() }, uPos: { value: new THREE.Vector4(0, 0, 0, 1) }, uNv: { value: 0.74 }, uMesa: { value: 1 }, uOnd: { value: 0.03 }, uGan: { value: 1 }, uAn: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uAg: { value: lin(COR.agua) }, uBri: { value: 0 } };
  const mat = (tipo: number) => new THREE.ShaderMaterial({ uniforms: { ...u, uTipo: { value: tipo } }, vertexShader: VS, side: THREE.FrontSide, fragmentShader: `precision highp float;varying vec3 vO,vP,vN;uniform float uBri;${RUIDO}${LUZ}${GL}
  vec3 pinta(vec3 vO,vec3 vP,vec3 vN){vec3 I=normalize(vP-uCam);vec3 n;int m=0;vec3 p=vO;float fos=0.;
   ${tipo === 0 ? "n=vO.y>.004&&vO.y<H-.004?nExt(vO):normalize(vN);float mi=vn(vO*70.)*.6+vn(vO*160.)*.4;fos=smoothstep(.45,.95,mi)*(1.-smoothstep(uNv+.02,uNv+.22,vO.y))*smoothstep(.62,.68,vO.y+.0);n=normalize(n+fos*.06*(vec3(vn(vO*170.),vn(vO*170.+5.),vn(vO*170.+9.))-.5));" : tipo === 1 ? "n=-nInt(vO);if(vO.y<YB+.004)n=vec3(0.,1.,0.);" : tipo === 2 ? "n=nAg(vO.xz);m=1;" : "n=normalize(vN);"}
   if(dot(n,I)>0.)n=normalize(n-1.02*dot(n,I)*I);float f=.04+.96*pow(1.-max(dot(n,-I),0.),5.);vec3 d=refract(I,n,1./idx(m));vec3 c=traca(p+d*.0004,d,m);c=mix(c,amb(reflect(I,n)),f*.92);
   vec3 h=normalize(uKeyDir-I);c+=uKeyCor*(pow(max(dot(n,h),0.),420.)*5.+pow(max(dot(n,h),0.),60.)*.18);c+=vec3(1.3,.80,.42)*pow(max(dot(n,normalize(uRimDir-I)),0.),160.)*1.3;
   ${tipo === 2 ? "float ri=length(vO.xz)/(RI.x+RI.y*uNv);c+=uAg*(.10+.55*smoothstep(.93,1.,ri));for(int i=0;i<3;i++){vec4 q=uAn[i];if(q.w<=0.)continue;float x=(length(vO.xz-q.xy)-q.z)/.020;c+=vec3(.42,.72,.95)*exp(-x*x)*min(q.w*1.3,.55);float x2=(length(vO.xz-q.xy)-q.z*.62)/.016;c+=vec3(.34,.62,.85)*exp(-x2*x2)*min(q.w*.9,.34)*smoothstep(.02,.09,q.z);}" : ""}
   c+=vec3(.55,.72,1.)*fos*.030;c*=1.+uBri*.35;c+=uFxCor*faixaFx(vP)*(.10+.5*f);return min(c,vec3(2.6));}
  void main(){${tipo === 3 ? "gl_FragColor=vec4(pinta(vO,vP,vN),1.);" : "vec3 ax=dFdx(vO),ay=dFdy(vO),bx=dFdx(vP),by=dFdy(vP),s=vec3(0.);for(int i=0;i<4;i++){vec2 o=i==0?vec2(-.125,-.375):i==1?vec2(.375,-.125):i==2?vec2(.125,.375):vec2(-.375,.125);s+=pinta(vO+ax*o.x+ay*o.y,vP+bx*o.x+by*o.y,vN);}gl_FragColor=vec4(s*.25,1.);"}}` });
  const seg = 384, RY = 230; const ext = new THREE.BufferGeometry(); { const P: number[] = [], N: number[] = [], id: number[] = []; for (let i = 0; i <= RY; i++) { const y = (i / RY) * CP.H; for (let j = 0; j <= seg; j++) { const a = (j / seg) * Math.PI * 2; const r = Ro(y) + lapida(a, y); P.push(Math.cos(a) * r, y, Math.sin(a) * r); N.push(Math.cos(a), 0, Math.sin(a)); if (i < RY && j < seg) { const k = i * (seg + 1) + j; id.push(k, k + seg + 1, k + 1, k + 1, k + seg + 1, k + seg + 2); } } } ext.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); ext.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); ext.setIndex(id); }
  const add = (ge: THREE.BufferGeometry, t: number, o: number) => { const k = new THREE.Mesh(ge, mat(t)); k.frustumCulled = false; k.renderOrder = o; g.add(k); return k; };
  const mE = add(ext, 0, 6); const ri = (y: number) => Ro(y) - CP.e;
  const inn = new THREE.LatheGeometry([new THREE.Vector2(0.0001, CP.yb), new THREE.Vector2(ri(CP.yb) - 0.02, CP.yb), new THREE.Vector2(ri(CP.yb), CP.yb + 0.012), new THREE.Vector2(ri(CP.H), CP.H)], 160); const mI = add(inn, 1, 4); (mI.material as THREE.ShaderMaterial).side = THREE.DoubleSide;
  const bor: THREE.Vector2[] = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (i / 16); bor.push(new THREE.Vector2(Ro(CP.H) - CP.e / 2 + (CP.e / 2) * Math.cos(a), CP.H + 0.020 * Math.sin(a))); } add(new THREE.LatheGeometry(bor, 160), 3, 5);
  const ag = add(new THREE.CircleGeometry(1, 128).rotateX(-Math.PI / 2), 2, 5);
  // gotas de condensação: lentes pequenas, com a imagem do fundo invertida, borda escura em cima e luz embaixo
  const mg = new THREE.ShaderMaterial({ uniforms: { ...u }, vertexShader: "varying vec3 vP,vN,vO;void main(){vO=position;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*mat3(instanceMatrix)*(normal/vec3(1.,.42,1.));gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `precision highp float;varying vec3 vP,vN,vO;uniform float uBri;${RUIDO}${LUZ}${GL}void main(){vec3 n=normalize(vN),I=normalize(vP-uCam);float nv=max(dot(n,-I),0.);vec4 q=uVP*vec4(vP,1.);vec2 uv=q.xy/q.w*.5+.5;vec3 c=textureLod(uFundo,clamp(uv-n.xy*vec2(.10,.055),.002,.998),2.).rgb*.75+uAg*.045;c+=uAg*smoothstep(.1,-.8,n.y)*.26*nv;c*=mix(.38,1.,smoothstep(.12,.55,nv));c=mix(c,amb(reflect(I,n)),.05+.75*pow(1.-nv,4.));vec3 h=normalize(uKeyDir-I);c+=uKeyCor*(pow(max(dot(n,h),0.),240.)*4.5*(1.+uBri));c+=vec3(1.4,.85,.45)*pow(max(dot(n,normalize(uRimDir-I)),0.),50.)*.7;gl_FragColor=vec4(min(c,vec3(5.)),1.);}` });
  const gota = new Inst(new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), mg, 420); gota.m.renderOrder = 7; g.add(gota.m);
  /** gota pousada no vidro: ângulo, altura, raio, esticada na vertical */
  const poeGota = (a: number, y: number, r: number, est = 1) => { const R = Ro(y) + lapida(a, y) - r * 0.04; const n: [number, number, number] = [Math.cos(a), -0.066, Math.sin(a)]; const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...n).normalize()); void q; if (est === 1) gota.poe(Math.cos(a) * R, y, Math.sin(a) * R, r, r * 0.42, r, n); else { const M = new THREE.Matrix4(), X = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), N = new THREE.Vector3(...n).normalize(), Z = new THREE.Vector3().crossVectors(X, N); M.makeBasis(X, N, Z).scale(new THREE.Vector3(r, r * 0.42, r * est)); M.setPosition(Math.cos(a) * R, y, Math.sin(a) * R); if (gota.n < gota.max) gota.m.setMatrixAt(gota.n++, M); } };
  const nivel = (y: number) => { u.uNv.value = y; ag.position.y = 0; const r = ri(y); ag.scale.set(r, 1, r); ag.geometry.translate(0, y - (ag.userData.y ?? 0), 0); ag.userData.y = y; };
  // a posição local da água precisa ser a do copo (o shader usa vO): escala entra na geometria
  const base = ag.geometry.clone(); const nivel2 = (y: number) => { const r = ri(y); ag.geometry.dispose(); ag.geometry = base.clone().scale(r, 1, r).translate(0, y, 0); ag.scale.set(1, 1, 1); u.uNv.value = y; }; void nivel; void mE; let ult = -1;
  return { g, u, gota, poeGota, nivel: (y: number) => { if (y !== ult) { nivel2(y); ult = y; } }, poe: (x: number, y: number, z: number, s = 1) => { g.position.set(x, y, z); g.scale.setScalar(s); u.uPos.value.set(x, y, z, s); } };
};
