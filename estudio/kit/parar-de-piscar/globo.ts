// Globo ocular: esclera pérola com vasinhos, íris azul-petróleo vista por refração através da córnea, pupila (que vira janela
// para a vista de dentro), película de lágrima com brilho, iridescência e falhas secas. Tudo num material só, sem estado.
import * as THREE from "three";
import { G, LUZ, RUIDO, VERT, lin } from "../braço/luz";
import { rng } from "../oleo/base";
import { GLSL_BORDA, RC, RL, ZC, ZI, perfil } from "./forma";

export const COR = { iris: "#2E7F9E", film: "#A9E4F7", esclera: "#F4F1EC", fundo: "#1E2A3A", coral: "#FF8E78", vaso: "#CC3A36", pele: "#EDC7B1" };
export const NILHAS = 18;

/** vasinhos: caminhos que nascem na periferia e param na borda da córnea. R = desenho, G = avanço (0 periferia, 1 borda) */
const texVasos = () => {
  const W = 2048, H = 768, T0 = 0.545, T1 = 1.62; const M = new Float32Array(W * H), A = new Float32Array(W * H); const R = rng(20261);
  const carimba = (fi: number, th: number, r: number, g: number, k: number) => {
    const s = Math.max(0.3, Math.sin(th)); const cx = ((fi / (Math.PI * 2)) * W + W * 4) % W, cy = ((th - T0) / (T1 - T0)) * H; const rx = (r / s / (Math.PI * 2)) * W, ry = (r / (T1 - T0)) * H;
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) { if (y < 0 || y >= H) continue; for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d >= 1) continue; const v = k * (1 - d * d); const i = y * W + ((x + W) % W); if (v > M[i]) { M[i] = v; A[i] = g; } } }
  };
  const ramo = (fi: number, th: number, g: number, r: number, fim: number, k: number, nivel: number) => {
    let dir = (R() - 0.5) * 0.6; const n = 260; const th0 = th; const f1 = 3 + 4 * R(), f2 = 9 + 8 * R(), p1 = R() * 6.28, p2 = R() * 6.28; const passo = (th0 - fim) / n; const filhos = nivel < 2 ? 2 + Math.floor(R() * 2) : 0; const onde = Array.from({ length: filhos }, () => Math.floor(n * (0.15 + 0.6 * R())));
    for (let i = 0; i <= n; i++) { const t = i / n; const thh = th0 - passo * i; const w = 0.045 * Math.sin(t * f1 * 3 + p1) + 0.016 * Math.sin(t * f2 * 3 + p2); const fii = fi + dir * t * 0.35 + (w - 0.045 * Math.sin(p1) - 0.016 * Math.sin(p2)) / Math.max(0.5, Math.sin(thh)); const gg = g + (1 - g) * t * ((th0 - fim) / Math.max(1e-3, th0 - T0)); carimba(fii, thh, r * (1 - 0.55 * t), gg, k * (1 - 0.25 * t)); if (onde.includes(i)) ramo(fii, thh, gg, r * (0.62 - 0.2 * t), thh - (thh - T0) * (0.55 + 0.42 * R()), k * 0.85, nivel + 1); }
  };
  for (let i = 0; i < 26; i++) ramo((i / 26) * Math.PI * 2 + (R() - 0.5) * 0.16, 1.60, 0, 0.0085 + 0.0055 * R(), T0 + 0.012 + 0.05 * R() * R(), 1, 0);
  const D = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) { D[i * 4] = Math.round(255 * Math.min(1, M[i])); D[i * 4 + 1] = Math.round(255 * Math.min(1, A[i])); D[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
};

/** íris: fibras radiais, colarete, anel escuro e pupila; q = posição no plano da íris */
export const GLSL_IRIS = /* glsl */ `
vec3 iris(vec2 q,float rp,out float pup){float r=length(q),t=clamp((r-rp)/(${RL}-rp),0.,1.);vec2 d=q/max(r,1e-4);float rr=r/${RL};
  float w=vn(vec3(d*5.,rr*3.))-.5;vec2 dd=mat2(cos(w*.25),sin(w*.25),-sin(w*.25),cos(w*.25))*d;
  float f1=vn(vec3(dd*21.,rr*1.7+3.)),f2=vn(vec3(dd*47.,rr*2.8+9.)),f3=vn(vec3(dd*96.,rr*4.));float fib=.50*f1+.33*f2+.17*f3;fib=smoothstep(.22,.78,fib);
  float cri=smoothstep(.62,.80,vn(vec3(dd*8.,rr*3.4+20.)))*smoothstep(.25,.45,t)*(1.-smoothstep(.70,.88,t));
  float col=exp(-pow((t-.27-.05*w)/.085,2.));
  vec3 base=vec3(.030,.180,.325);vec3 c=mix(base*.22,base*.74+vec3(.012,.012,.014),fib);c=mix(c,base*.30,cri*.65);c+=vec3(.075,.125,.145)*col*(.30+.75*f2);
  c*=mix(.55,1.18,smoothstep(.0,.30,t));c*=1.+.35*smoothstep(.35,.62,t)*(1.-smoothstep(.72,.86,t));c*=mix(1.,.12,smoothstep(.76+.05*w,.99,t));
  vec2 L=normalize(-uKeyDir.xy);float cau=smoothstep(-.35,1.,dot(q/${RL},L))*smoothstep(.10,.55,t);c*=.62+1.25*cau;
  pup=1.-smoothstep(rp-.012,rp+.010,r+.004*(f2-.5));return c;}
`;
/** o que se vê de dentro do olho: janela com luzes, w = desfoque (0 nítido) */
const GLSL_VISTA = /* glsl */ `
float cx2(vec2 p,vec2 c,vec2 h,float w){vec2 d=abs(p-c)-h;return (1.-smoothstep(-w,w,d.x))*(1.-smoothstep(-w,w,d.y));}
vec3 vista(vec2 p,float w,float t){
  vec2 jc=vec2(0.,.02);vec3 par=mix(vec3(.040,.050,.070),vec3(.075,.090,.120),smoothstep(-1.,1.,p.y));par+=vec3(.30,.17,.08)*exp(-dot((p-jc)*vec2(1.3,.9),(p-jc)*vec2(1.3,.9))*2.2)*.55;
  vec3 ceu=mix(vec3(.95,.42,.20),vec3(.16,.24,.44),smoothstep(-.34,.26,p.y+.05*sin(p.x*3.)));ceu=mix(ceu,vec3(.035,.075,.19),smoothstep(.10,.62,p.y));ceu*=.85+.35*vn(vec3(p*vec2(2.,7.),1.));
  float mo=-.22+.06*sin(p.x*5.+1.)+.03*sin(p.x*11.);ceu=mix(vec3(.22,.16,.20),ceu,smoothstep(-w-.012,w+.012,p.y-mo-.055-.03*sin(p.x*7.+2.)));ceu=mix(vec3(.030,.045,.080),ceu,smoothstep(mo-w-.008,mo+w+.008,p.y));
  for(int i=0;i<13;i++){vec2 r=h22(vec2(float(i),7.));vec2 c=vec2((r.x-.5)*.78,-.44+.24*r.y+(i<3?.45:0.));float R=.010+.012*h12(vec2(float(i),2.))+w*.62;float k=1.-smoothstep(R*.80,R*1.12+.004,length(p-c));vec3 lc=mix(vec3(1.6,.95,.42),vec3(.62,1.15,1.5),step(.68,h12(vec2(float(i),5.))));float inten=mix(1.5,.42,smoothstep(0.,.10,w));ceu+=lc*exp(-dot(p-c,p-c)/(R*R*5.))*.35*inten;ceu+=lc*k*inten*(.85+.15*sin(t*2.+float(i)*1.7));}
  float ab=cx2(p,jc,vec2(.40,.52),w+.004);vec3 c=par;float mold=cx2(p,jc,vec2(.455,.575),w+.005);c=mix(c,vec3(.30,.33,.37)*(.75+.35*p.y),mold);c=mix(c,ceu,ab);
  float bar=max(cx2(p,jc,vec2(.013,.55),w*.8+.004),cx2(p,jc+vec2(0.,.12),vec2(.42,.013),w*.8+.004))*mix(1.,.45,smoothstep(0.,.14,w));c=mix(c,vec3(.24,.27,.31),bar);
  float cor=max(cx2(p,vec2(-.52,.0),vec2(.115,.86),w+.01),cx2(p,vec2(.52,.0),vec2(.115,.86),w+.01));c=mix(c,vec3(.12,.17,.23)*(.75+.40*sin(p.x*70.)*(1.-smoothstep(.0,.05,w)))+vec3(.20,.10,.04)*smoothstep(.5,-.3,p.y),cor*.92);
  c=mix(c,vec3(.30,.31,.34),cx2(p,vec2(0.,-.605),vec2(.50,.028),w+.004));return c;}
`;
export const criaGlobo = () => {
  const NR = 200, NS = 168, p: number[] = [], n: number[] = [], id: number[] = [];
  for (let i = 0; i <= NR; i++) { const th = i < 150 ? (i / 150) * 1.12 : 1.12 + ((i - 150) / (NR - 150)) * (Math.PI - 1.12); const r = Math.sin(th); let z: number, nr: number, nz: number; if (th < 1.12) { z = perfil(r); const e = 1e-3, d = (perfil(r + e) - perfil(Math.max(0, r - e))) / (r - e < 0 ? r + e : 2 * e); const l = Math.hypot(d, 1); nr = -d / l; nz = 1 / l; if (r < 1e-6) { nr = 0; nz = 1; } } else { z = Math.cos(th); nr = r; nz = z; }
    for (let j = 0; j <= NS; j++) { const a = (j / NS) * Math.PI * 2; p.push(r * Math.cos(a), r * Math.sin(a), z); n.push(nr * Math.cos(a), nr * Math.sin(a), nz); if (i < NR && j < NS) { const k = i * (NS + 1) + j, l = k + NS + 1; id.push(k, l, k + 1, k + 1, l, l + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.setIndex(id);
  const u = { ...G, uVasos: { value: texVasos() }, uB: { value: 0 }, uPal: { value: 1 }, uPup: { value: 0.17 }, uPort: { value: 0 }, uBlur: { value: 0 }, uIlhas: { value: Array.from({ length: NILHAS }, () => new THREE.Vector4(9, 9, 0.001, 0.001)) }, uFilme: { value: 0.12 }, uBrilho: { value: 1 }, uOnda: { value: 0 }, uJan: { value: new THREE.Vector2(0, 0) }, uJan2: { value: 0 }, uVg: { value: 0 }, uVk: { value: 0 }, uAro: { value: 0 }, uCoral: { value: 0 }, uCorte: { value: 9 }, uPerto: { value: 0 }, uLus: { value: -9 }, uCorF: { value: lin(COR.film) }, uCorE: { value: lin(COR.esclera) }, uCorV: { value: lin(COR.vaso) }, uCorC: { value: lin(COR.coral) }, uWarp: { value: 1 }, uFosco: { value: 1 }, uEsc: { value: 0 }, uMacio: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: /* glsl */ `precision highp float;varying vec3 vP,vN,vO;varying vec2 vUv;
uniform sampler2D uVasos;uniform float uB,uPal,uPup,uPort,uBlur,uFilme,uBrilho,uOnda,uJan2,uVg,uVk,uAro,uCoral,uCorte,uPerto,uLus,uWarp,uFosco,uEsc,uMacio;uniform vec2 uJan;uniform vec4 uIlhas[${NILHAS}];uniform vec3 uCorF,uCorE,uCorV,uCorC;
${RUIDO}${LUZ}${GLSL_BORDA}${GLSL_IRIS}${GLSL_VISTA}
/* seco: campo de manchas que se fundem (0 = película inteira, 1 = falha) */
float campo(vec2 p){vec2 e=vec2(vn(vec3(p*4.6,1.7)),vn(vec3(p*4.6,8.3)))-.5;e+=.45*(vec2(vn(vec3(p*11.,3.1)),vn(vec3(p*11.,5.9)))-.5);p+=e*.105*uWarp;float s=0.;for(int i=0;i<${NILHAS};i++){vec4 k=uIlhas[i];vec2 d=(p-k.xy)/max(k.zw,vec2(1e-4));float q=dot(d,d);if(q<1.7){float a=1.-q/1.7;s+=a*a;}}return s;}
float janela(vec3 r,vec3 D,vec3 T,vec2 h,float w,float cruz){float c=dot(r,D);if(c<.1)return 0.;vec3 B=cross(D,T);vec2 q=vec2(dot(r,T),dot(r,B))/c;vec2 d=abs(q)-h;float a=(1.-smoothstep(-w,w,d.x))*(1.-smoothstep(-w,w,d.y));if(cruz>0.){float k=(1.-smoothstep(.012,.012+w+.012,abs(q.x)))+(1.-smoothstep(.012,.012+w+.012,abs(q.y+.05)));a*=1.-min(1.,k)*cruz;}return a;}
void main(){if(vP.x>uCorte)discard;vec3 v=normalize(uCam-vP);vec3 n=normalize(vN);float rho=length(vO.xy);float fr=step(0.,vO.z);
  if(!gl_FrontFacing){ /* por dentro (corte): casca de vidro na córnea, interior claro atrás */
    n=-n;float c=smoothstep(.53,.48,rho)*fr;float nv=max(dot(n,v),0.);vec3 dentro=vec3(.72,.46,.38)*(.30+.55*max(dot(n,normalize(vec3(.8,.3,.5))),0.)+.18*n.y);vec3 vid=mix(vec3(.075,.13,.185),vec3(.45,.72,.85),pow(1.-nv,2.2));vid+=vec3(.8)*smoothstep(.95,.985,dot(reflect(-v,n),normalize(vec3(.6,.6,.5))));gl_FragColor=vec4(mix(dentro,vid,c),1.);return;}
  float cor=smoothstep(.520,.488,rho)*fr; /* 1 = córnea */
  /* película */
  float F=fr>.5?campo(vO.xy):0.;float seco=smoothstep(mix(.17,.07,uMacio),mix(.27,.46,uMacio),F)*smoothstep(.60,.50,rho);float beira=exp(-pow((F-.165)/.055,2.))*smoothstep(.60,.50,rho)*step(.004,F);float wet=1.-seco;
  float esp=clamp(1.-F*1.4,0.,1.);
  vec3 co=vec3(vn(vO*3.1+vec3(0.,0.,uT*.25)),vn(vO*3.1+5.),vn(vO*3.1+9.+uT*.2))-.5;vec3 nf=normalize(n+co*.020*wet+seco*.10*(vec3(vn(vO*60.),vn(vO*60.+7.),vn(vO*60.+13.))-.5));
  float nv=max(dot(nf,v),0.);float fre=.035+.965*pow(1.-nv,5.);
  /* esclera */
  float s=sombra(vP,n);float dif=clamp((dot(n,uKeyDir)+.22)/1.22,0.,1.);vec3 enr=vec3(.10,.05,.035);
  vec3 lz=uKeyCor*(dif*mix(vec3(s),vec3(1.),.12)+enr*(1.-dif)*.8)+mix(uChao,uCeu,n.y*.5+.5)+uFrente*clamp((dot(n,uFrenteDir)+.5)/1.5,0.,1.);
  float th=acos(clamp(vO.z,-1.,1.));vec3 esc=uCorE*(.93+.09*vn(vO*5.));esc=mix(esc,esc*vec3(1.0,.93,.90),smoothstep(.72,1.05,rho)*.55);
  vec2 uvV=vec2(atan(vO.y,vO.x)/6.28318,(th-.545)/1.075);vec4 V=fr>.5||th<1.62?texture2D(uVasos,uvV):vec4(0.);float vk=V.r*(.26*smoothstep(.74,1.0,rho)*(1.-uVk)+uVk*smoothstep(V.g-.015,V.g+.03,uVg*1.05));vk*=1.-cor;
  esc=mix(esc,uCorV*(.80+.2*V.r),vk*.85);
  if(uPal>.5)esc=mix(esc,vec3(.86,.46,.40),smoothstep(.80,.97,abs(vO.x))*.75);esc=mix(esc,esc*vec3(.52,.62,.70),smoothstep(.615,.50,rho)*fr*.75);
  esc=mix(esc,esc*uCorC*1.12,uCoral*smoothstep(.56,1.02,rho)*.80);esc=mix(esc,uCorC*.92,uCoral*.42*exp(-pow((rho-.585)/.055,2.))*fr);
  vec3 c=esc*lz;
  /* córnea: refrata até a íris */
  if(cor>.001){vec3 r=refract(-v,n,1./1.336);float t=(vO.z-${ZI})/max(-r.z,.12);vec2 q=vO.xy+r.xy*t;float lq=length(q);if(lq>${RL})q*=${RL}/lq;float pup;vec3 ir=iris(q,uPup,pup);
    float cs=.45+.55*s;ir*=(uKeyCor*(.35+.75*cs)+uCeu*.8+uFrente)*.95;vec3 pr=vec3(.0035,.0045,.007);
    if(uPort>.001){vec4 vq=viewMatrix*vec4(vP,1.);vec2 pv=vq.xy/max(-vq.z,.05)/.2309;vec2 pv0=pv;pv+=uBlur*seco*.10*co.xy;float man=.82+.36*vn(vec3(pv*2.6,3.+uT*.3));vec3 vi=vista(pv+uBlur*.10*(vec2(vn(vec3(pv*3.,1.)),vn(vec3(pv*3.,6.)))-.5),uBlur*.17,uT)*mix(1.,man,smoothstep(.1,1.,uBlur));vi*=1.-.90*smoothstep(.62,1.12,length(pv0*vec2(1.15,.86)));pr=mix(pr,vi,smoothstep(0.,.55,uPort));}
    ir=mix(ir,pr,pup);ir=mix(ir,ir*.35+uCorE*.10*lz,smoothstep(.475,.515,rho)*.85);c=mix(c,ir,cor);}
  /* sombra de contato e umidade junto das pálpebras */
  float cimaY=bCima(vO.x,uB),baixoY=bBaixo(vO.x,uB);
  if(uPal>.5&&fr>.5){float du=cimaY-vO.y,db_=vO.y-baixoY;c*=mix(vec3(.46,.38,.37),vec3(1.),smoothstep(-.02,.17,du));c*=mix(1.,.62+.38*smoothstep(-.01,.10,db_),.9);}
  /* película: véu azul-claro, iridescência fina, beira de menisco nas falhas */
  float den=.62+.55*vn(vec3(vO.xy*vec2(2.2,5.)+vec2(0.,-uT*.22),vO.z*2.+uT*.12));float dent=mix(.30,1.,cor)*fr;
  vec3 iri=.5+.5*cos(6.2832*(esp*vec3(1.55,1.95,2.45)+vec3(.05,.35,.62)+den*.55+pow(1.-nv,1.5)*.9));
  vec3 luzF=uKeyCor*(.35+.45*dif*s)+uFrente*.7+uCeu*.6;float claro=1.-uPort*.94;
  float veu=uFilme*wet*den*dent*claro;c=mix(c,uCorF*luzF,veu*.42);c+=iri*mix(uCorF,vec3(.6,.8,.9),.3)*luzF*wet*dent*claro*uBrilho*(.012+.05*uFilme+.30*pow(1.-nv,2.));
  float gr=.80+.26*vn(vec3(vO.xy*17.,3.))+.16*vn(vec3(vO.xy*43.,8.));vec3 fos=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.50)*.70*mix(1.,.55,uEsc)+vec3(.078,.094,.106)*gr*(uKeyCor*(.35+.65*dif*s)+uCeu)*uFosco;c=mix(c,fos,seco*mix(.35,1.,cor)*(1.-uPort));
  c+=(uCorF*.9+iri*.55)*luzF*beira*mix(.34,.13,uMacio)*(1.-uPort)*(.6+.4*uBrilho)*mix(.3,1.,cor);
  c+=uFxCor*faixaFx(vP)*uCorF*(.10+.30*wet)*claro*mix(.5,1.,cor);
  /* reflexos: janela na córnea, caixa de luz lateral na esclera; a parte seca perde o reflexo */
  vec3 R=reflect(-v,nf);vec3 D=normalize(vec3(-.47+uJan.x,.60+uJan.y,.64));vec3 T=normalize(cross(vec3(0.,1.,0.),D));float sm_=mix(.45,1.,s);
  float so=1.;if(uPal>.5)so=smoothstep(.0,.10,cimaY-vO.y);
  float J=janela(R,D,T,vec2(.27,.36),mix(.022,.30,seco),.85);float K=janela(R,normalize(vec3(.86,-.30+uJan2,.42)),vec3(0.,1.,0.),vec2(.55,.10),mix(.05,.3,seco),0.);float E=janela(R,normalize(vec3(.92,.20,-.12)),normalize(vec3(.1,1.,.2)),vec2(.38,.16),.09,0.);
  J*=smoothstep(.512,.470,rho);float refl=mix(.07,1.,wet)*(1.-uPerto)*mix(.55,1.,cor)*uBrilho*so;c+=vec3(1.28,1.36,1.42)*J*1.05*refl;c+=vec3(.55,.78,.92)*K*.42*refl;c+=vec3(.75,.88,1.0)*E*.55*refl;
  c+=mix(uChao,uCeu*1.6,smoothstep(-.2,.8,R.y))*fre*1.3*wet*(1.-uPerto);
  /* varredura de brilho (a película volta a brilhar) */
  float vz=exp(-pow((vO.y+vO.x*.35-uLus)/.13,2.))*fr;c+=(uCorF*.55+iri*.30)*vz*wet*mix(.35,1.,cor)*(1.-uPerto);
  /* onda de lágrima puxada pela borda da pálpebra e menisco de baixo */
  if(uPal>.5&&fr>.5){float du=cimaY-vO.y;float ri=.75+.5*vn(vec3(vO.x*16.,vO.y*5.,uT*2.));float on=uOnda*exp(-pow(max(du-.02,0.)/.17,1.4))*ri;c+=(uCorF*.85+iri*.35)*luzF*on*.42;c+=vec3(1.)*uOnda*exp(-pow((du-.055-.02*ri)/.014,2.))*.42;
    float db_=vO.y-baixoY;c+=vec3(.95,1.05,1.1)*exp(-pow((db_-.022)/.009,2.))*(.30+.45*vn(vec3(vO.x*7.+uT*.3,2.,1.)))*(1.-uB)*(1.-uPerto);}
  /* contorno da borda da córnea e casca da rim */
  float an=exp(-pow((rho-.522)/.0125,2.))+.30*exp(-pow((rho-.522)/.05,2.));c+=uCorF*1.15*an*uAro*fr;
  c+=uRim*pow(1.-max(dot(n,v),0.),3.)*clamp(dot(n,uRimDir)*.7+.45,0.,1.)*.9*(1.-.85*uPal);
  gl_FragColor=vec4(c,1.);}` });
  const k = new THREE.Mesh(g, m); k.frustumCulled = false; return { m: k, u };
};
void RC; void ZC;
