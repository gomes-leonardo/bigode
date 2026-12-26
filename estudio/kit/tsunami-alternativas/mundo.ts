// Kit "tsunami-alternativas": a orla da maquete. Mar em x < 0, terra em x > 0, praia ao longo de z. Terreno, água (nível do mar,
// ondas, frente de inundação) e corte do diorama em z = uZc são funções fechadas, iguais no GLSL e no TypeScript.
import * as THREE from "three";
import { G, LUZ, Molde, RUIDO, comSombra, lin, material, rng, type P3 } from "../tunel-santos-guaruja/base3d";

export const COR = { agua: "#1F6F8B", areia: "#E3D2A8", concreto: "#C9CCCF", morro: "#6FA36B", manteiga: "#FFD45C", coral: "#E07A5F", fluxo: "#A9D6E5", aco: "#4A4E52", noite: "#0B1024", asfalto: "#555A61" };
export const Y0 = 2; // altura da rua e das casas
export const TOR = { x: 18, z: 0 }, CASA = { x: 16.5, z: 26 }, MORRO = { x: 64, z: -30, r: 30, h: 19 }, PONTAL = { x: -78, z: -178, r: 62, h: 30 };

/** uniformes próprios da orla */
export const U = {
  uZc: { value: 9999 }, uMor: { value: 0 }, uNiv: { value: 0 }, uDir: { value: new THREE.Vector2(1, 0) }, uCos: { value: 0 },
  uO1: { value: new THREE.Vector4(-100, 0, 4, 12) }, uO2: { value: new THREE.Vector4(-100, 0, 4, 12) }, uFl: { value: new THREE.Vector3(-300, 0, 4) }, uPar: { value: new THREE.Vector3(0, 0, 0) },
  uTorre: { value: 0 }, uFx: { value: 0 }, uMol: { value: 0.2 }, uPoc: { value: 1 }, uFaixa: { value: 0 }, uBri: { value: 0 }, uSol: { value: 0 },
  uTrem: { value: new THREE.Vector4(TOR.x, TOR.z, 0, 0) }, uRaio: { value: 0 }, uTre: { value: 0 }, uCorC: { value: lin(COR.coral, 1.05) },
};
export const RELEVO = /* glsl */ `
uniform float uZc,uMor;
float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float terreno(vec2 p){float x=p.x+1.3*sin(p.y*.055)*(1.-sst(-6.,3.,p.x));float t=clamp((x+30.)/34.,0.,1.);float y=x>-30.?-1.35+3.35*(t*.72+.28*t*t):max(-7.,-1.35+(x+30.)*.13);
 float b=1.-sst(-4.,3.5,p.x);y+=b*(.13*sin(p.x*.33+p.y*.12)+.11*sin(p.y*.27-p.x*.19));
 float r=length((p-vec2(${MORRO.x}.,${MORRO.z}.))*vec2(1.,.92))+1.6*sin(p.x*.17)*sin(p.y*.19);y+=uMor*${MORRO.h}.*(1.-sst(6.,${MORRO.r}.,r));
 float q=length((p-vec2(${PONTAL.x}.,${PONTAL.z}.))*vec2(1.,1.3))+5.*sin(p.x*.06+1.)*sin(p.y*.07);y+=uMor*(${PONTAL.h}.+7.)*(1.-sst(4.,${PONTAL.r}.,q));return y;}
`;
export const MAR = /* glsl */ `
uniform float uNiv,uCos;uniform vec2 uDir;uniform vec4 uO1,uO2;uniform vec3 uFl,uPar;
float onda(float s,vec4 o){float d=s-o.x;return o.y*exp(-pow(abs(d)/(d>0.?o.z:o.w),d>0.?2.4:1.7));}
float mar(vec2 p){float s=dot(p,uDir)+1.5*sin(p.y*.11+1.)+.7*sin(p.y*.29+2.);float k=mix(1.,1.-sst(-60.,-34.,p.x),uCos);
 float h=uNiv+(onda(s,uO1)+onda(s,uO2))*k;float fl=1.-sst(uFl.x-uFl.z,uFl.x,s);h=mix(h,max(h,uFl.y+(h-uNiv)*.6),fl);
 if(uPar.y>0.){float l=1.-sst(3.4,4.6,abs(p.y));h+=uPar.y*l*(p.x<uPar.x?1.15*exp((p.x-uPar.x)*.45):-uPar.z*sst(uPar.x,uPar.x+.3,p.x)*(1.-sst(uPar.x+7.,uPar.x+16.,p.x)));}
 return h;}
`;
// ---- os mesmos relevos em TypeScript (para pousar e boiar objetos)
const sst = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const terreno = (px: number, pz: number, mor = U.uMor.value) => {
  const x = px + 1.3 * Math.sin(pz * 0.055) * (1 - sst(-6, 3, px)), t = Math.min(1, Math.max(0, (x + 30) / 34)); let y = x > -30 ? -1.35 + 3.35 * (t * 0.72 + 0.28 * t * t) : Math.max(-7, -1.35 + (x + 30) * 0.13);
  const b = 1 - sst(-4, 3.5, px); y += b * (0.13 * Math.sin(px * 0.33 + pz * 0.12) + 0.11 * Math.sin(pz * 0.27 - px * 0.19));
  const r = Math.hypot(px - MORRO.x, (pz - MORRO.z) * 0.92) + 1.6 * Math.sin(px * 0.17) * Math.sin(pz * 0.19); y += mor * MORRO.h * (1 - sst(6, MORRO.r, r)); return y;
};
const onda = (s: number, o: THREE.Vector4) => { const d = s - o.x; return o.y * Math.exp(-((Math.abs(d) / (d > 0 ? o.z : o.w)) ** (d > 0 ? 2.4 : 1.7))); };
export const mar = (px: number, pz: number) => { const s = px * U.uDir.value.x + pz * U.uDir.value.y + 1.5 * Math.sin(pz * 0.11 + 1) + 0.7 * Math.sin(pz * 0.29 + 2); const h = U.uNiv.value + onda(s, U.uO1.value) + onda(s, U.uO2.value); const fl = 1 - sst(U.uFl.value.x - U.uFl.value.z, U.uFl.value.x, s); return h + (Math.max(h, U.uFl.value.y + (h - U.uNiv.value) * 0.6) - h) * fl; };

/** eixo com miolo fino e pontas que se abrem */
const eixo = (a: number, m0: number, m1: number, b: number, na: number, nm: number, nb: number) => { const r: number[] = []; for (let i = 0; i < na; i++) r.push(m0 + (a - m0) * (1 - i / na) ** 2.6); for (let i = 0; i <= nm; i++) r.push(m0 + ((m1 - m0) * i) / nm); for (let i = 1; i <= nb; i++) r.push(m1 + (b - m1) * (i / nb) ** 2.6); return r; };
const grade = (xs: number[], zs: number[], cor: string, mt: P3) => { const g = new THREE.BufferGeometry(), p: number[] = [], n: number[] = [], c: number[] = [], m: number[] = [], ix: number[] = []; const C = lin(cor); for (const z of zs) for (const x of xs) { p.push(x, 0, z); n.push(0, 1, 0); c.push(C.r, C.g, C.b); m.push(...mt); } const W = xs.length; for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i; ix.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); } g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setAttribute("cor", new THREE.Float32BufferAttribute(c, 3)); g.setAttribute("mt", new THREE.Float32BufferAttribute(m, 3)); g.setIndex(ix); return g; };
const XS = eixo(-900, -46, 46, 900, 46, 230, 40), ZS = eixo(-900, -44, 36, 160, 50, 110, 18);

export const criaTerreno = () => {
  const topo = new THREE.Mesh(grade(XS, ZS, COR.areia, [0.95, 0, 0]), material({ unis: U, lado: THREE.DoubleSide, vd: RELEVO,
    va: "pos.z=min(pos.z,uZc);pos.y=terreno(pos.xz);float e=.25;nor=normalize(vec3(terreno(pos.xz-vec2(e,0.))-terreno(pos.xz+vec2(e,0.)),2.*e,terreno(pos.xz-vec2(0.,e))-terreno(pos.xz+vec2(0.,e))));",
    fd: `uniform float uMol,uPoc,uFaixa,uBri,uSol,uRaio;uniform vec4 uTrem;uniform vec3 uCorC;float gPo=0.;${RELEVO}`,
    extra: `vec2 p=vP.xz;float dc=length(uCam-vP);float lo=1.-smoothstep(30.,120.,dc);float g1=vn2(p*.35),g2=vn2(p*2.1),g3=vn2(p*11.);
    vec3 sand=vC*(.80+.14*g1+.10*g2+.07*g3*lo);float md=uMol+(g1-.5)*.35;float w=1.-smoothstep(md-.18,md+.45,vP.y);
    vec3 wet=vC*vec3(.60,.55,.50)*(.85+.25*g1+.1*g2);
    float rp=sin(p.x*3.4+p.y*.8+vn2(p*.7)*5.);
    cor=mix(sand,wet,w);rug=mix(.95,.32,w);esp=mix(.3,1.15,w);n=normalize(n+vec3(.10,0.,.04)*rp*lo*(1.-smoothstep(1.4,2.,vP.y))*mix(1.,.55,w));
    float pn=vn2(p*vec2(.17,.10)+3.)*.62+vn2(p*vec2(.52,.27)+9.)*.38;gPo=smoothstep(.60-.13*uPoc,.63-.13*uPoc,pn)*w*uPoc*(1.-smoothstep(1.,1.7,vP.y));if(gPo>.01){n=normalize(mix(n,vec3(.03*sin(p.x*2.+uT*1.5),1.,.03*sin(p.y*2.3-uT*1.2)),gPo));cor=mix(cor,vec3(.13,.25,.28),gPo*.8);rug=mix(rug,.05,gPo);}
    if(p.x>3.4){vec3 cal=vec3(.60,.565,.50)*(.9+.12*g2);vec2 tj=abs(fract(p*vec2(1.,1.))-.5);cal*=1.-.14*smoothstep(.45,.49,max(tj.x,tj.y))*lo;
      float ox=fract(p.x*.55);vec3 ond=mix(cal,vec3(.80,.78,.73),step(.5,fract(p.x*.55+.18*sin(p.y*1.9)))*.55);
      vec3 rua=lin3(.085,.092,.105)*(.88+.22*g3*lo+.10*g1);float ln=max(step(abs(p.x-8.4),.055),step(abs(p.x-10.4),.055))*step(fract(p.y*.28),.52);ln=max(ln,step(abs(p.x-6.62),.05)+step(abs(p.x-12.18),.05));rua=mix(rua,vec3(.78),ln*.85);
      vec3 lote=mix(vec3(.50,.46,.37),vec3(.24,.36,.17),smoothstep(.40,.62,vn2(p*.42+5.)))*(.80+.30*g2);
      vec2 qx=vec2(p.x-24.4,mod(p.y+18.,22.));float via=max(step(abs(qx.x),1.25),step(min(qx.y,22.-qx.y),1.25))*step(p.x,46.)*step(13.,p.x);lote=mix(lote,vec3(.105,.112,.125)*(.9+.2*g3),via);
      vec3 campo=mix(vec3(.255,.36,.165),vec3(.44,.42,.23),smoothstep(.4,.62,vn2(floor(p*.055+vec2(0.,floor(p.x*.055)*.37)))))*(.82+.3*vn2(p*.3));lote=mix(lote,campo,smoothstep(42.,52.,p.x));
      cor=p.x<6.4?mix(cor,ond,smoothstep(3.6,3.7,p.x)):p.x<12.4?rua:p.x<13.5?cal:lote;rug=.92;esp=.3;w=0.;gPo=0.;float mf=max(1.-smoothstep(0.,.09,abs(p.x-6.4)),1.-smoothstep(0.,.09,abs(p.x-12.4)));cor=mix(cor,vec3(.70),mf*.8);}
    float hm=smoothstep(2.35,3.3,vP.y);if(uMor>.5&&hm>0.){float g=vn2(p*.5)*.5+vn2(p*2.6)*.5;vec3 v1=vec3(.158,.366,.147);cor=mix(cor,v1*(.62+.72*g),hm);rug=.95;}
    /* fundo do mar */if(vP.y<-2.4)cor*=mix(1.,.6,smoothstep(-2.4,-6.,vP.y));`.replace(/lin3\(/g, "vec3("),
    fim: `if(gPo>.01){vec3 r=reflect(-v,n);float fr=.12+.75*pow(1.-max(dot(n,v),0.),3.);c=mix(c,ceuR(r),fr*gPo);}
    float fx=exp(-pow((vP.x*.8+vP.z*.35-uFaixa)/3.2,2.))*uBri;c+=vec3(.60,.62,.58)*fx*(gPo*.9+.10*w);if(uSol!=0.)c*=1.+uSol*uBri*vec3(1.,.95,.84)*exp(-pow((vP.x*.8+vP.z*.35-uFaixa*1.7-22.)/17.,2.));
    if(uTrem.w>0.){vec2 q=vP.xz-uTrem.xy;float r=length(q);float zz=r+.42*abs(fract(atan(q.y,q.x)*7.)-.5)*2.;float k=fract(zz/3.6-uTrem.z);float L=smoothstep(0.,.06,k)*(1.-smoothstep(.17,.24,k))*smoothstep(4.4,4.9,zz)*(1.-smoothstep(uRaio-2.,uRaio,r))*(1.-smoothstep(16.,30.,r));c=mix(c,uCorC*1.25,L*uTrem.w);}` }));
  topo.frustumCulled = false;
  // face do corte: camadas de terra
  const xs = eixo(-600, -46, 46, 600, 30, 230, 30); const face = new THREE.Mesh(grade(xs, [0, 1], "#8A7B66", [0.9, 0, 2]), material({ unis: U, lado: THREE.DoubleSide, vd: RELEVO, va: "float vv=pos.z;pos.z=uZc;pos.y=mix(-46.,terreno(vec2(pos.x,uZc)),vv);nor=vec3(0.,0.,1.);",
    fd: `uniform vec4 uTrem;uniform vec3 uCorC;uniform float uRaio;${RELEVO}`, extra: "float dt=terreno(vec2(vO.x,uZc))-vO.y;vec3 ar=vec3(.62,.50,.32)*(.85+.25*vn2(vO.xy*vec2(1.2,5.)));cor=mix(ar,cor,smoothstep(.35,.9,dt+.3*vn2(vO.xx*.8)));if(vO.x>6.4&&vO.x<12.4)cor=mix(vec3(.10,.105,.115),cor,smoothstep(.22,.26,dt));cor*=vec3(2.1,1.85,1.5);",
    fim: "if(uTrem.w>0.){float r=length(vec2(vO.x-uTrem.x,(vO.y-2.)*1.25));float zz=r+.5*abs(fract(atan(vO.y-2.,vO.x-uTrem.x)*3.82)-.5)*2.;float k=fract(zz/3.6-uTrem.z);float L=smoothstep(0.,.06,k)*(1.-smoothstep(.17,.24,k))*smoothstep(3.5,3.9,zz)*(1.-smoothstep(uRaio-2.,uRaio,r))*(1.-smoothstep(13.,24.,r))*smoothstep(.25,.4,terreno(vec2(vO.x,uZc))-vO.y);c=mix(c,uCorC*1.2,L*uTrem.w);}" }));
  face.frustumCulled = false; return { topo, face };
};

export const criaMar = () => {
  const unis = { ...G, ...U }; const cab = `precision highp float;varying vec3 vP,vN;varying float vA;uniform float uTorre,uFx,uFaixa,uBri,uSol;${RUIDO}${LUZ}${RELEVO}${MAR}`;
  const sup = new THREE.Mesh(grade(XS, ZS, COR.agua, [0, 0, 0]), new THREE.ShaderMaterial({ uniforms: unis, transparent: true, depthWrite: true, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vP,vN;varying float vA;${RELEVO}${MAR}void main(){vec3 p=position;p.z=min(p.z,uZc);float h=mar(p.xz);p.y=h;float e=.22;vN=normalize(vec3(mar(p.xz-vec2(e,0.))-mar(p.xz+vec2(e,0.)),2.*e,mar(p.xz-vec2(0.,e))-mar(p.xz+vec2(0.,e))));vA=h-uNiv;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `${cab}
    float R(vec2 p){float t=uT;return vn2(p*.42+vec2(t*.20,-t*.12))*.55+vn2(p*1.3-vec2(t*.30,t*.19))*.28+vn2(p*3.9+vec2(-t*.45,t*.4))*.14;}
    void main(){vec2 p=vP.xz;float pr=vP.y-terreno(p);if(pr<=.0)discard;vec3 v=normalize(uCam-vP);float d=length(uCam-vP);vec3 N=normalize(vN);float e=.06+d*.0011;float h=R(p);
      float per=1.-smoothstep(40.,260.,d)*.85;vec3 n=normalize(N+vec3(-(R(p+vec2(e,0.))-h)/e*.17*per,0.,-(R(p+vec2(0.,e))-h)/e*.17*per));if(!gl_FrontFacing)n=-n;
      float inc=1.-N.y;float am=max(uO1.y,uO2.y);float so=dot(p,uDir)+1.5*sin(p.y*.11+1.)+.7*sin(p.y*.29+2.);float oh=(onda(so,uO1)+onda(so,uO2))*mix(1.,1.-sst(-60.,-34.,p.x),uCos);float cr=am>.3?smoothstep(.45,1.,oh/am):0.;
      float s=sombra(vP,vec3(0.,1.,0.));float nv=max(dot(n,v),0.);float fr=.03+.97*pow(1.-nv,5.);vec3 r=reflect(-v,n);r.y=abs(r.y);
      float fundo=1.-exp(-pr*.42);vec3 raso=uAgCor*vec3(2.6,1.55,1.20)+vec3(.02,.04,.03);vec3 base=mix(raso,uAgCor*vec3(1.5,.96,.84),fundo)*(1.02+.42*(h-.4));
      base*=(.62+.38*s)*(.72+.45*max(dot(N,uKeyDir),0.));base=mix(base,base*vec3(.62,.72,.78),smoothstep(.10,.55,inc)*(1.-cr*.8)*.75);base+=vec3(.03,.16,.18)*cr*smoothstep(.02,.3,inc+.1);
      vec3 c=mix(base,ceuR(r),clamp(fr*.95+.03,0.,.72)*(1.-.6*smoothstep(.1,.5,inc)));float a=mix(.50,.95,fundo);
      vec3 hh=normalize(uKeyDir+v);c+=vec3(1.,.95,.86)*pow(max(dot(n,hh),0.),240.)*5.*s*per;
      /* espuma: beira, crista, frente da inundação, riscos do fluxo e esteira das colunas */
      float nf=vn2(p*1.5+vec2(-uFx*1.5,uT*.25))*.55+vn2(p*4.3+vec2(-uFx*4.3,-uT*.4))*.45;float bk=uFl.x>60.&&p.x>3.?.22:1.;float es=(1.-smoothstep(.05,.50,pr))*smoothstep(.18,.50,nf+.16)*bk;es=max(es,(1.-smoothstep(.0,.14,pr))*.9*bk);a*=mix(1.,smoothstep(0.,.5,pr),step(bk,.5));
      float st=vn2(vec2(p.y*2.2,vP.y*.9-uT*1.2))*.5+vn2(vec2(p.y*6.,vP.y*2.2-uT*2.))*.5;
      es=max(es,smoothstep(.80,.99,oh/max(am,.3))*step(.8,am)*smoothstep(.22,.52,nf+.22));es=max(es,smoothstep(.12,.42,inc)*smoothstep(.50,.78,st)*.55*step(.5,oh));
      float dF=uFl.x-dot(p,uDir)-1.5*sin(p.y*.11+1.)-.7*sin(p.y*.29+2.);if(uFl.x>-200.){float k=step(uNiv+.3,vP.y);es=max(es,k*(1.-smoothstep(.2,uFl.z*1.15+1.5,dF))*smoothstep(.22,.55,nf+.14));
        float rs=vn2(vec2(p.x*.30-uFx*.30,p.y*1.7))*.6+vn2(vec2(p.x*.8-uFx*.8,p.y*4.1))*.4;es=max(es,k*smoothstep(.56,.76,rs)*.62);}
      if(uTorre>.5){for(int i=0;i<4;i++){vec2 q=p-vec2(${TOR.x}.+(i<2?-2.9:2.9),(i==0||i==2)?-2.4:2.4);float bd=length(max(abs(q)-.62,0.));float an=(1.-smoothstep(.0,.55,bd));float wk=step(0.,q.x)*exp(-q.x*.16)*(1.-smoothstep(.5,.95+q.x*.10,abs(q.y)));es=max(es,max(an*.9,wk*.8*smoothstep(.36,.62,nf+.05)));}}
      c=mix(c,vec3(.86,.93,.94)*(.72+.30*s),clamp(es,0.,1.)*.92);a=max(a,es*.95);
      float fx=exp(-pow((p.x*.8+p.y*.35-uFaixa)/3.2,2.))*uBri;c+=vec3(.38,.46,.48)*fx*smoothstep(.45,.66,h);if(uSol!=0.)c*=1.+uSol*uBri*vec3(1.,.97,.9)*exp(-pow((p.x*.8+p.y*.35-uFaixa*1.7-22.)/17.,2.));
      gl_FragColor=vec4(nevoa(c,vP),clamp(a,0.,1.));}` }));
  sup.renderOrder = 5; sup.frustumCulled = false;
  const xs = eixo(-600, -46, 46, 600, 30, 300, 30); const face = new THREE.Mesh(grade(xs, [0, 1], COR.agua, [0, 0, 0]), new THREE.ShaderMaterial({ uniforms: unis, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vP,vN;varying float vA;${RELEVO}${MAR}void main(){float vv=position.z;vec2 q=vec2(position.x,uZc);float t=terreno(q),h=max(t,mar(q));vP=vec3(q.x,mix(t,h,vv),uZc+.012);vA=h;vN=vec3(0.,0.,1.);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    fragmentShader: `${cab}void main(){float pr=vA-vP.y,tot=vA-terreno(vec2(vP.x,uZc));if(tot<.02)discard;float d=length(uCam-vP)*.0011;float ln=1.-smoothstep(.05+d,.11+d*1.6,pr+.03*sin(vP.x*2.1+uT*2.));
      float nf=vn2(vec2(vP.x*1.6-uFx*1.6,vP.y*2.2+uT*.3))*.6+vn2(vec2(vP.x*4.-uFx*4.,vP.y*5.))*.4;float dF=uFl.x-vP.x-3.;float fr=uFl.x>-200.?(1.-smoothstep(0.,uFl.z+2.,dF))*step(uNiv+.2,vA):0.;
      float ra=smoothstep(.55,.85,vn2(vec2(vP.x*.6+vP.y*.4-uFx*.6,vP.y*.7+4.)))*exp(-pr*.35);float bo=smoothstep(.62,.8,nf)*exp(-pr*1.1);
      vec3 c=uAgCor*vec3(1.7,1.,.86)*mix(1.55,.95,smoothstep(0.,5.,pr));c=mix(c,vec3(.80,.93,.95),max(ln,max(bo*.6,ra*.22)));c=mix(c,vec3(.84,.92,.93),fr*smoothstep(.25,.6,nf+.1)*.8);
      gl_FragColor=vec4(nevoa(c,vP),clamp(max(ln*.92,.60+.12*smoothstep(0.,4.,pr)+fr*.25+bo*.2),0.,1.));}` }));
  face.renderOrder = 6; face.frustumCulled = false; return { sup, face };
};

// ------------------------------------------------------------------ casas, quiosques, coqueiros
/** material da cidade: some na frente do corte e balança no tremor */
export const CIDADE = material({ unis: U, vd: "uniform float uTre,uT;", va: `pos.x+=uTre*max(0.,pos.y-${Y0}.)*sin(uT*30.+floor(pos.z*.2)*2.1);`, fd: "uniform float uZc;", extra: "if(vP.z>uZc)discard;", lado: THREE.DoubleSide });
export const comCorte = (m: THREE.Mesh) => { comSombra(m); const p = m.userData.prof as THREE.ShaderMaterial; p.fragmentShader = "precision highp float;varying vec3 vP;uniform float uZc;void main(){if(vP.z>uZc)discard;gl_FragColor=vec4(1.);}"; return m; };
export const PECA = material({ unis: U, fd: "uniform float uZc;", extra: "if(vP.z>uZc)discard;", lado: THREE.DoubleSide });
const PAR = ["#EADFC6", "#E3D2B0", "#F0E8D8", "#D9C8A8", "#E8D9C2", "#DDE0DC", "#E6CFA9"], TEL = ["#A9765A", "#B58968", "#8F7A6B", "#9A6A54", "#8C979C", "#B79A78"];
const V2 = (q: number[]) => q as [number, number];
/** casinha: fachada para -x (rua e mar), com beiral, porta, janelas com moldura e degrau */
export const poeCasinha = (M: Molde, x: number, z: number, w: number, d: number, h: number, sem: number, vira = 0, y = Y0) => {
  const R = rng(sem), p = PAR[Math.floor(R() * PAR.length)], t = TEL[Math.floor(R() * TEL.length)], cr = h * (0.42 + 0.14 * R()); M.em(x, y, z, [0, vira, 0]);
  M.cx(0, h / 2, 0, w, h, d, p, { c: 0, rug: 0.9 }).cx(0, 0.09, 0, w + 0.12, 0.18, d + 0.12, "#A39C8E", { c: 0, rug: 0.95 });
  // telhado de duas águas com espessura (cumeeira ao longo de x) e empenas
  M.em(x, y, z, [0, vira + Math.PI / 2, 0]); const D = d / 2, o = 0.32; M.extr([V2([-D, h - 0.02]), V2([D, h - 0.02]), V2([0, h + cr])], -w / 2 + 0.01, w / 2 - 0.01, p, { rug: 0.9 });
  const s = cr / D; M.extr([V2([-D - o, h - o * s]), V2([0, h + cr]), V2([D + o, h - o * s]), V2([D + o, h - o * s + 0.17]), V2([0, h + cr + 0.19]), V2([-D - o, h - o * s + 0.17])], -w / 2 - 0.26, w / 2 + 0.26, t, { t: 7, rug: 0.9 }); M.cx(0, h + cr + 0.2, 0, 0.18, 0.1, w + 0.56, t, { c: 0.02 }); M.em(x, y, z, [0, vira, 0]);
  const jan = (px: number, py: number, pz: number, l: number, a: number, eixo: "x" | "z") => { const f = Math.sign(eixo === "x" ? px : pz); const cx = (e: number, L: number, A: number, c: string, g: number) => (eixo === "x" ? M.cx(px + f * e, py, pz, g, A, L, c, { c: 0, rug: c === "#22343F" ? 0.12 : 0.6 }) : M.cx(px, py, pz + f * e, L, A, g, c, { c: 0, rug: c === "#22343F" ? 0.12 : 0.6 })); cx(0.01, l + 0.16, a + 0.16, "#F6F3EA", 0.07); cx(0.03, l, a, "#22343F", 0.06); if (eixo === "x") M.cx(px + f * 0.07, py, pz, 0.03, a, 0.05, "#F6F3EA", { c: 0 }).cx(px + f * 0.08, py - a / 2 - 0.1, pz, 0.14, 0.07, l + 0.24, "#D8D2C4", { c: 0 }); else M.cx(px, py, pz + f * 0.07, 0.05, a, 0.03, "#F6F3EA", { c: 0 }).cx(px, py - a / 2 - 0.1, pz + f * 0.08, l + 0.24, 0.07, 0.14, "#D8D2C4", { c: 0 }); };
  const pt = R() < 0.5 ? -1 : 1; M.cx(-w / 2 - 0.02, 0.18 + 0.85, pt * d * 0.22, 0.09, 1.7, 0.86, "#F6F3EA", { c: 0 }).cx(-w / 2 - 0.05, 0.18 + 0.8, pt * d * 0.22, 0.09, 1.6, 0.7, ["#6B4F3A", "#4F6F78", "#7A5E46"][Math.floor(R() * 3)], { c: 0.01 }).cx(-w / 2 - 0.4, 0.07, pt * d * 0.22, 0.7, 0.14, 1.1, "#B9B2A4", { c: 0 });
  jan(-w / 2, h * 0.56, -pt * d * 0.22, 1.0, 0.95, "x"); jan(w / 2, h * 0.56, 0, 1.1, 0.95, "x"); for (const e of [-1, 1]) { jan(-w * 0.22, h * 0.56, (e * d) / 2, 0.95, 0.95, "z"); jan(w * 0.24, h * 0.56, (e * d) / 2, 0.95, 0.95, "z"); }
  if (R() < 0.4) M.cx(w * 0.2, h + cr * 0.9, d * 0.2, 0.4, 0.9, 0.4, "#C9BFAE", { c: 0.02 }); M.em();
};
const arv = (M: Molde, x: number, z: number, r: number) => { const y = Y0; M.cil(x, y + r * 0.55, z, r * 0.14, r * 0.1, r * 1.2, "#6B5140", { s: 6 }); const c = lin("#5E8F55").lerp(lin("#86B078"), (((x * 7.3 + z * 3.1) % 1) + 1) % 1); for (const [a, b, c2, k] of [[0, 1.65, 0, 1], [0.55, 1.3, 0.3, 0.68], [-0.5, 1.25, -0.25, 0.62], [0.05, 1.3, -0.55, 0.6]]) M.add(new THREE.IcosahedronGeometry(r * k, 2), x + r * a, y + r * b, z + r * c2, c, { rug: 0.95, t: 4, esc: [1, 0.86, 1] }); };
export const criaCidade = (tipo: "A" | "B") => {
  const M = new Molde(), R = rng(tipo === "A" ? 5 : 9); const xs = [16.6, 21.0, 28.0, 32.6, 37.2, 41.8]; let s = 1;
  for (let i = 0; i < xs.length; i++) for (let k = -26; k <= 8; k++) { const z = k * 4.4 + 1.8 * 0; const x = xs[i]; s++; const via = ((((z + 18) % 22) + 22) % 22); if (Math.min(via, 22 - via) < 3.0) continue; if (tipo === "B" && x < 46 && Math.abs(z) < 13) continue; if (tipo === "A" && x < 24 && Math.abs(z) < 7.5) continue; if (tipo === "B" && x < 24 && Math.abs(z - CASA.z) < 6.5) continue; if (tipo === "B" && z > CASA.z - 6.5 && x < 36) continue; if (tipo === "A" && terreno(x + 3, z, 1) > 2.35) continue; if (i > 3 && R() < 0.35) { arv(M, x + R() - 0.5, z + R() - 0.5, 0.9 + 0.4 * R()); continue; } if (R() < 0.12) { arv(M, x - 0.8, z - 0.9, 0.9); arv(M, x + 0.9, z + 0.8, 1.05); continue; } poeCasinha(M, x + 0.3 * (R() - 0.5), z, 3.1 + 0.5 * R(), 3.1 + 0.35 * R(), 2.15 + 0.5 * R(), s * 7 + (tipo === "A" ? 0 : 500), i % 2 ? Math.PI : 0); if (R() < 0.3) arv(M, x + 2.4, z + 1.9, 0.6 + 0.25 * R()); }
  if (tipo === "B") { for (const [x, z, r] of [[33, -9, 1.2], [36.5, -11, 1.1], [34, 9.5, 1.2]]) arv(M, x, z, r); }
  if (tipo === "A") for (let i = 0; i < 170; i++) { const a = R() * 6.283, r = 9.5 + 17 * R(); const x = MORRO.x + r * Math.cos(a), z = MORRO.z + r * Math.sin(a); if (naTrilha(x, z)) continue; const q = 0.55 + 0.6 * R(); const y = terreno(x, z, 1); if (y < 2.6) continue; const c = lin("#5E8F55").lerp(lin("#7FAE70"), R()); M.add(new THREE.IcosahedronGeometry(q, 1), x, y + q * 0.75, z, c, { rug: 0.95, esc: [1, 0.95, 1] }).add(new THREE.IcosahedronGeometry(q * 0.7, 1), x + q * 0.6, y + q * 0.45, z + q * 0.3, c, { rug: 0.95 }); }
  // quiosques e guarda-sóis na areia seca
  for (let i = 0; i < 9; i++) { const z = -96 + i * 14.5 + (tipo === "A" ? 2 : 6); if (tipo === "B" && z > -8) continue; quiosque(M, 1.4, z, i); }
  for (let i = 0; i < 26; i++) { const z = -100 + i * 5.2 + 2 * R(), x = -1.2 - 3.6 * R(); if (tipo === "B" && z > -7) continue; guardaSol(M, x, z, i); }
  for (let i = 0; i < 24; i++) { const z = -112 + i * 6.6 + 1.2; M.cil(6.05, Y0 + 1.9, z, 0.06, 0.045, 3.8, "#6D747B", { s: 8 }).cx(6.55, Y0 + 3.8, z, 1.1, 0.07, 0.09, "#6D747B", { c: 0 }).cx(7.0, Y0 + 3.74, z, 0.42, 0.07, 0.18, "#F4F1E4", { c: 0 }); if (i % 2) M.cx(4.3, Y0 + 0.32, z, 0.5, 0.08, 1.5, "#9A7652", { c: 0.01 }).cx(4.3, Y0 + 0.16, z, 0.36, 0.3, 1.1, "#B9B2A4", { c: 0 }); }
  return comCorte(new THREE.Mesh(M.geo(), CIDADE));
};
const quiosque = (M: Molde, x: number, z: number, i: number) => { const y = terreno(x, z, 0); M.cx(x, y + 0.12, z, 2.7, 0.3, 2.7, "#B08A5E", { t: 7, c: 0.02 }).cx(x + 0.1, y + 0.85, z, 1.7, 1.25, 1.7, "#EFE6D2", { c: 0.03 }).cx(x - 0.1, y + 1.5, z, 2.0, 0.1, 2.0, "#A47A4F", { t: 7, c: 0.01 }); for (const a of [-1, 1]) for (const b of [-1, 1]) M.cil(x + a * 1.1, y + 1.3, z + b * 1.1, 0.055, 0.055, 2.3, "#8B6B4A", { s: 6 }); M.add(new THREE.ConeGeometry(2.15, 1.25, 4, 1), x, y + 3.0, z, ["#C9B27C", "#BFA56C"][i % 2], { rot: [0, Math.PI / 4, 0], rug: 1, t: 7 }).add(new THREE.ConeGeometry(0.8, 0.6, 4, 1), x, y + 3.6, z, "#A98F58", { rot: [0, Math.PI / 4, 0], rug: 1 }); };
const guardaSol = (M: Molde, x: number, z: number, i: number) => { const y = terreno(x, z, 0); M.cil(x, y + 0.9, z, 0.035, 0.035, 1.9, "#E9E5DA", { s: 6 }).add(new THREE.ConeGeometry(1.05, 0.42, 10, 1), x, y + 1.85, z, ["#F0EBDD", "#5C8FA8", "#E9D9B4", "#7D9E8A"][i % 4], { rug: 0.8 }); M.cx(x + 0.9, y + 0.16, z + 0.2, 1.3, 0.09, 0.5, "#E9E3D2", { c: 0.02 }).cx(x + 1.5, y + 0.36, z + 0.2, 0.09, 0.5, 0.5, "#E9E3D2", { c: 0.02, rot: [0, 0, -0.5] }); };
/** coqueiro de altura ~5,4 com tronco curvo em gomos, folhas arqueadas com folíolos e cocos (base em 0) */
export const geoCoqueiro = () => {
  const M = new Molde(); let a: P3 = [0, 0, 0]; const n = 11; for (let i = 1; i <= n; i++) { const t = i / n; const b: P3 = [0.75 * t * t, 4.7 * t, 0.12 * Math.sin(t * 3)]; M.barra(a, b, 0.17 - 0.075 * t, i % 2 ? "#8B7359" : "#7C6650", { rug: 0.95 }); a = b; }
  for (let k = 0; k < 11; k++) { const az = (k / 11) * 6.283 + 0.2 * Math.sin(k * 5), L = 2.35 + 0.25 * Math.sin(k * 3.1), sobe = 0.55 + 0.35 * Math.sin(k * 2.3); const P: number[] = [], I: number[] = []; const N = 21; for (let i = 0; i <= N; i++) { const u = i / N; const x = L * u * (1 - 0.12 * u), y = sobe * u * 1.5 - 1.95 * u * u; const w = 0.40 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.92)) ** 0.8 * (i % 2 ? 1 : 0.50); P.push(x, y - 0.42 * w, -w, x, y, 0, x, y - 0.42 * w, w); if (i < N) { const q = i * 3; I.push(q, q + 1, q + 3, q + 1, q + 4, q + 3, q + 1, q + 2, q + 4, q + 2, q + 5, q + 4); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); M.add(g, a[0], a[1], a[2], k % 3 ? "#6FA36B" : "#5C8F55", { rot: [0, az, 0], rug: 0.8 }); }
  for (let k = 0; k < 4; k++) M.esf(a[0] + 0.17 * Math.cos(k * 1.6), a[1] - 0.14, a[2] + 0.17 * Math.sin(k * 1.6), 0.13, "#6B5637", { rug: 0.8 }); return M.geo();
};
/** trilha: sai da rua, passa pela travessa entre as casas e sobe o morro em curva até o topo */
export const TRILHA: P3[] = (() => { const c = new THREE.CatmullRomCurve3([[9.4, -18], [13.5, -18], [20, -18], [27, -18], [34, -18], [39.5, -19], [44.5, -21.5], [48.5, -26], [52, -31], [56, -34.5], [60.5, -34], [63, -31]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal"); return c.getSpacedPoints(110).map((p) => [p.x, terreno(p.x, p.z, 1) + 0.28, p.z] as P3); })();
const naTrilha = (x: number, z: number) => TRILHA.some((p) => Math.hypot(p[0] - x, p[2] - z) < 2.2);
