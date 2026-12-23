// Material único do quarto (luar com sombra e desenho da janela, preenchimento frio, recorte quente) e a cadeia de imagem
// (alvo HDR com MSAA, oclusão de ambiente, fundo levemente desfocado, curva de tom). Tudo é função dos uniforms do quadro.
import * as THREE from "three";

export const lin = (h: string) => new THREE.Color(h); // three converte sRGB -> linear
const V3 = THREE.Vector3;
/** direção de onde vem o luar */
export const LUA = new V3(-0.42, 0.70, -0.80).normalize();

export const G = {
  uLuaDir: { value: LUA }, uLuaCor: { value: new THREE.Color(1.45, 1.85, 2.9) }, uLua: { value: 1 },
  uCeu: { value: new THREE.Color(0.17, 0.225, 0.40) }, uChao: { value: new THREE.Color(0.070, 0.066, 0.105) },
  uFrente: { value: new THREE.Color(0.30, 0.36, 0.55) }, uFrenteDir: { value: new V3(0.62, 0.62, 0.55).normalize() },
  uQuentePos: { value: new V3(2.5, 0.75, -1.15) }, uQuenteCor: { value: new THREE.Color(1.5, 0.74, 0.32) },
  uSombra: { value: null as THREE.Texture | null }, uSombraMat: { value: new THREE.Matrix4() },
  uJanela: { value: 1 }, uCortina: { value: 0 }, uFaixa: { value: new THREE.Vector2(9, 0) }, uCam: { value: new V3() }, uCorteX: { value: 9 },
  uResp: { value: 0 }, uFrio: { value: 0 }, uT: { value: 0 },
  uLocal: { value: new THREE.Vector4(0, 0, 0, 0) }, uLocalCor: { value: new THREE.Color(0, 0, 0) },
};

export const RUIDO = /* glsl */ `
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
`;
export const LUZ = /* glsl */ `
uniform vec3 uLuaDir,uLuaCor,uCeu,uChao,uFrente,uFrenteDir,uQuentePos,uQuenteCor,uCam,uLocalCor;uniform float uLua,uJanela,uCortina,uFrio,uT;uniform vec2 uFaixa;uniform vec4 uLocal;
uniform sampler2D uSombra;uniform mat4 uSombraMat;
float sombraLua(vec3 p,vec3 n){
  vec4 q=uSombraMat*vec4(p+n*.022+uLuaDir*.012,1.);vec3 s=q.xyz*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;
  float a=h12(floor(gl_FragCoord.xy))*6.283;float ca=cos(a),sa=sin(a);mat2 R=mat2(ca,sa,-sa,ca);float v=0.;
  for(int i=0;i<16;i++){float k=(float(i)+.5)/16.;float t=float(i)*2.39996;vec2 o=R*vec2(cos(t),sin(t))*sqrt(k)*.0085;v+=step(s.z-.0012,texture2D(uSombra,s.xy+o).r);}
  return v/16.;}
// desenho da janela projetado pelo luar: caixilho e cortina macios
float janela(vec3 p){
  float k=(p.z+1.93)/(-uLuaDir.z);vec3 q=p+uLuaDir*k;float d=clamp(k*.055,.02,.16);
  vec2 w=vec2(q.x+1.02,q.y-1.72);float cx=uCortina*(.75+.25*sin(q.y*2.2));
  float m=smoothstep(-1.22-d,-1.22+d,w.x-cx)*(1.-smoothstep(1.22-d,1.22+d,w.x+cx*.4))*smoothstep(-1.25-d,-1.25+d,w.y)*(1.-smoothstep(1.3-d,1.3+d,w.y));
  float c=1.-.62*(1.-smoothstep(.02,.035+d,abs(w.x)))-.55*(1.-smoothstep(.02,.035+d,abs(w.y-.15)));
  return m*max(c,.25);}
vec3 ilumina(vec3 p,vec3 n,vec3 v,vec3 cor,float rug,float esp,float veludo,float enrola){
  float nl=dot(n,uLuaDir);float dif=clamp((nl+enrola)/(1.+enrola),0.,1.);
  float s=dif>0.?sombraLua(p,n):0.;float jan=mix(1.,.10+.90*janela(p),uJanela);
  float fx=uFaixa.y*exp(-pow((p.x*.75+p.z*.66-uFaixa.x)/.34,2.));
  vec3 L=uLuaCor*uLua*jan*s*(1.+fx);
  vec3 h=normalize(uLuaDir+v);float nh=max(dot(n,h),0.),nv=max(dot(n,v),1e-3);float g=mix(180.,6.,sqrt(rug));
  float sp=pow(nh,g)*(g+8.)*.04*esp*max(nl,0.);float fr=pow(1.-nv,4.);
  vec3 amb=mix(uChao,uCeu,n.y*.5+.5);
  float ff=clamp((dot(n,uFrenteDir)+.35)/1.35,0.,1.);vec3 hf=normalize(uFrenteDir+v);
  vec3 q=uQuentePos-p;float qd=length(q);q/=qd;float qn=clamp((dot(n,q)+.15)/1.15,0.,1.);vec3 Q=uQuenteCor*qn/(.6+qd*qd);
  vec3 lq=uLocal.xyz-p;float ld=length(lq);lq/=ld;vec3 LL=uLocalCor*clamp((dot(n,lq)+.4)/1.4,0.,1.)/(1.+pow(ld/max(uLocal.w,.01),2.)*4.);
  vec3 c=cor*(L*dif+amb+uFrente*ff+Q+LL);
  c+=L*sp*vec3(1.)+uFrente*pow(max(dot(n,hf),0.),g)*esp*(g+8.)*.02+Q*esp*pow(max(dot(n,normalize(q+v)),0.),g)*(g+8.)*.03;
  c+=(uCeu*1.6+uFrente*.5)*fr*esp*(1.-rug)*1.4;
  c+=mix(cor,vec3(.75,.85,1.),.25)*veludo*pow(1.-nv,2.4)*(L*clamp(nl+.45,0.,1.)*.55+amb*1.1+Q*.7+uFrente*.25);
  return c;}
`;
const VERT = /* glsl */ `
attribute vec3 cor;attribute vec3 morfo;varying vec3 vP,vN,vC,vO;varying vec2 vUv;uniform float uMorfo,uResp,uRespK,uOlho;uniform vec4 uRef;uniform mat3 uRefM;
void main(){vec3 p=position;vC=cor;
#ifdef MORFO
p+=morfo*uMorfo;
#endif
if(uRespK>0.){float g=exp(-pow((p.z+.28)/.26,2.))*smoothstep(.02,.30,p.y);p.y+=uResp*uRespK*g*.011;p.x+=uResp*uRespK*g*.006;}
#ifdef CILIO
vec3 q=uRefM*(p-uRef.xyz)/uRef.w;float t=clamp((abs(q.z)-uC.z)/uC.w,-1.,1.);p+=(transpose(uRefM)*vec3(.35,1.,0.))*uRef.w*uOlho*uA*(1.-t*t);
#endif
vO=p;vUv=uv;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = /* glsl */ `
precision highp float;varying vec3 vP,vN,vC,vO;varying vec2 vUv;
uniform vec3 uCor,uCor2,uEmis;uniform float uRug,uEsp,uVel,uEnr,uCorteX,uCalorC,uOndaA,uOndaT,uOlho,uAlfa,uPreen;uniform vec4 uRef;uniform mat3 uRefM;uniform vec3 uCalorCor;
${RUIDO}${LUZ}
void main(){
#ifdef CORTE
if(vP.x>uCorteX)discard;
#endif
vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uCam-vP);vec3 c=uCor;float rug=uRug,esp=uEsp;vec3 em=uEmis;
#ifdef VCOR
c=pow(vC,vec3(2.2));
#endif
#ifdef MADEIRA
{vec3 q=vO*EIXO;float a=vn(q*vec3(3.,34.,34.)+vn(q*2.)*3.);float b=vn(q*vec3(1.2,9.,9.));c=mix(uCor,uCor2,a*.45+b*.5);rug=uRug+.15*a;}
#endif
#ifdef PISO
{vec2 q=vP.xz;float f=floor(q.x/.16);float j=floor((q.y+h12(vec2(f,3.))*1.3)/1.3);float k=h12(vec2(f,j));float a=vn(vec3(q.x*42.+k*9.,q.y*2.6+k*20.,k*7.));c=mix(uCor,uCor2,a*.6+k*.5);
float g=smoothstep(.0,.006,abs(fract(q.x/.16)-.5)*-.16+.08);c*=mix(.45,1.,g);esp*=.6+.5*a;}
#endif
#ifdef PAREDE
{float a=vn(vP*3.)*.6+vn(vP*11.)*.4;c*=.9+.2*a;float y=vP.y;c*=mix(1.,.80,smoothstep(.34,.36,-y+.05));float r=smoothstep(.006,.0,abs(y+.30)-.012);c*=1.+.5*r;}
#endif
#ifdef TECIDO
{vec3 t=vO*900.;float w=sin(t.x+t.z*.3)*sin(t.z-t.x*.3)*.5+.5;c*=.95+.07*w*smoothstep(3.,1.,length(uCam-vP));c*=.965+.07*vn(vO*14.);}
#endif
#ifdef LISTRA
{float a=abs(fract((vO.y*.9+vO.x*.35)*21.+vn(vO*6.)*.12)-.5);c*=mix(vec3(1.),vec3(.76,.80,.93),smoothstep(.085,.05,a)*step(.2,c.b));}
#endif
#ifdef OLHO
{vec3 q=uRefM*(vO-uRef.xyz)/uRef.w;float az=abs(q.z);float t=(az-uC.z)/uC.w;float yl=uC.y-uC.w*.375+uC.w*.375*t*t;float yu=yl+uOlho*uA*(1.-t*t);
if(uOlho>.01&&q.x>uC.x-.004&&abs(t)<1.){float e=.0006;float m=smoothstep(yl-e,yl+e,q.y)*smoothstep(yu+e,yu-e,q.y);vec2 ic=vec2(q.y-(uC.y+uA*.12),az-uC.z);float r=length(ic)/(uC.w*.55);
vec3 o=mix(vec3(.10,.055,.035),vec3(.86,.88,.95),smoothstep(.92,1.02,r));o=mix(vec3(.01),o,smoothstep(.42,.50,r));o+=vec3(1.4)*smoothstep(.26,.16,length(ic/(uC.w*.55)-vec2(.38,.25)));c=mix(c,o,m);esp=mix(esp,.6,m);}}
#endif
vec3 r=ilumina(vP,n,v,c,rug,esp,uVel,uEnr);r+=c*uPreen*vec3(.42,.47,.62)*(.55+.45*max(dot(n,v),0.));
float nv=max(dot(n,v),0.);
#ifdef CORPO
r+=uCalorCor*uCalorC*(.42+1.0*pow(1.-nv,1.6))*(.72+.4*vn(vO*9.+vec3(0,-uT*.6,0)));
{float d=min(length((vO-vec3(.0,.30,-.36))*vec3(1.1,1.,1.)),length(vO-vec3(.12,.24,.12)));float w=0.;for(int i=0;i<3;i++){float R=uOndaT*.62-float(i)*.17;w+=smoothstep(.040,.0,abs(d-R))*step(0.,R)*exp(-R*1.1);}r+=vec3(.21,.75,.53)*w*uOndaA*1.9;}
#endif
r+=em;gl_FragColor=vec4(r,uAlfa);}`;
export type OpMat = { cor?: string; cor2?: string; rug?: number; esp?: number; vel?: number; enr?: number; tipo?: string[]; emis?: THREE.Color; lado?: THREE.Side; resp?: number; ref?: { c: THREE.Vector3; m: THREE.Matrix3; s: number; olho: [number, number, number, number]; abre: number }; eixo?: [number, number, number]; preen?: number };
export const mat = (o: OpMat) => {
  const defines: Record<string, any> = {};
  for (const t of o.tipo ?? []) defines[t] = 1;
  if (defines.MADEIRA) defines.EIXO = `vec3(${(o.eixo ?? [1, 1, 1]).map((x) => x.toFixed(3)).join(",")})`;
  const pre = o.ref ? `const vec4 uC=vec4(${o.ref.olho.map((x) => x.toFixed(5)).join(",")});const float uA=${o.ref.abre.toFixed(5)};\n` : "";
  return new THREE.ShaderMaterial({
    vertexShader: pre + VERT, fragmentShader: pre + FRAG, defines, side: o.lado ?? THREE.FrontSide,
    uniforms: {
      ...G, uCor: { value: lin(o.cor ?? "#ffffff") }, uCor2: { value: lin(o.cor2 ?? o.cor ?? "#ffffff") }, uEmis: { value: o.emis ?? new THREE.Color(0, 0, 0) }, uRug: { value: o.rug ?? 0.6 }, uEsp: { value: o.esp ?? 0.25 }, uVel: { value: o.vel ?? 0 }, uEnr: { value: o.enr ?? 0.1 },
      uMorfo: { value: 0 }, uRespK: { value: o.resp ?? 0 }, uCalorC: { value: 0 }, uCalorCor: { value: lin("#F08A4B") }, uOndaA: { value: 0 }, uOndaT: { value: 0 }, uOlho: { value: 0 }, uAlfa: { value: 1 }, uPreen: { value: o.preen ?? 0 },
      uRef: { value: o.ref ? new THREE.Vector4(o.ref.c.x, o.ref.c.y, o.ref.c.z, o.ref.s) : new THREE.Vector4() }, uRefM: { value: o.ref?.m ?? new THREE.Matrix3() },
    },
  });
};

// ------------------------------------------------------------------ cadeia de imagem
const tela = (frag: string, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: "varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "precision highp float;varying vec2 vUv;\n" + frag, uniforms, depthTest: false, depthWrite: false });
export class Imagem {
  cena: THREE.WebGLRenderTarget; ao: THREE.WebGLRenderTarget; ao2: THREE.WebGLRenderTarget; b1: THREE.WebGLRenderTarget; b2: THREE.WebGLRenderTarget; som: THREE.WebGLRenderTarget;
  lua = new THREE.OrthographicCamera(-2.1, 2.1, 1.9, -1.9, 0.1, 9); quad: THREE.Mesh; qs = new THREE.Scene(); qc = new THREE.Camera(); prof = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  mAo; mBl; mB; mFim;
  constructor(w: number, h: number) {
    const hf = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.cena = new THREE.WebGLRenderTarget(w, h, { ...hf, samples: 4 }); this.cena.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
    const w2 = w >> 1, h2 = h >> 1;
    this.ao = new THREE.WebGLRenderTarget(w2, h2, { depthBuffer: false }); this.ao2 = new THREE.WebGLRenderTarget(w2, h2, { depthBuffer: false });
    this.b1 = new THREE.WebGLRenderTarget(w >> 2, h >> 2, { ...hf, depthBuffer: false }); this.b2 = new THREE.WebGLRenderTarget(w >> 2, h >> 2, { ...hf, depthBuffer: false });
    this.som = new THREE.WebGLRenderTarget(1400, 1400, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.som.depthTexture = new THREE.DepthTexture(1400, 1400, THREE.FloatType);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs.add(this.quad);
    const D = { uD: { value: this.cena.depthTexture }, uPI: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2(1 / w, 1 / h) } };
    const POS = "uniform sampler2D uD;uniform mat4 uPI,uP;uniform vec2 uPx;vec3 pos(vec2 u){float z=texture2D(uD,u).r;vec4 q=uPI*vec4(vec3(u,z)*2.-1.,1.);return q.xyz/q.w;}\n";
    this.mAo = tela(POS + `void main(){vec3 p=pos(vUv);if(-p.z>30.){gl_FragColor=vec4(1.);return;}
      vec2 e=uPx*2.;vec3 dx1=pos(vUv+vec2(e.x,0.))-p,dx2=p-pos(vUv-vec2(e.x,0.)),dy1=pos(vUv+vec2(0.,e.y))-p,dy2=p-pos(vUv-vec2(0.,e.y));
      vec3 n=normalize(cross(abs(dx1.z)<abs(dx2.z)?dx1:dx2,abs(dy1.z)<abs(dy2.z)?dy1:dy2));
      vec2 fc=mod(floor(gl_FragCoord.xy),4.);float a0=(fc.x*4.+fc.y)/16.*6.283;float o=0.;
      for(int i=0;i<14;i++){float k=(float(i)+.5)/14.;float a=a0+float(i)*2.39996;float R=(.05+.42*k*k);vec2 s=vec2(cos(a),sin(a))*R*vec2(uP[0][0],uP[1][1])*.5/(-p.z);vec3 q=pos(vUv+s)-p;float d=length(q);
        o+=max(0.,dot(n,q)/max(d,1e-4)-.14)*smoothstep(.62,.12,d);}
      gl_FragColor=vec4(vec3(clamp(1.-o/14.*2.5,0.,1.)),1.);}`, D);
    this.mBl = tela(POS + `uniform sampler2D uA;void main(){float z=pos(vUv).z,s=0.,w=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 u=vUv+(vec2(float(i),float(j))-1.5)*uPx*2.;float k=exp(-abs(pos(u).z-z)*28.);s+=texture2D(uA,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`, { ...D, uA: { value: this.ao.texture } });
    // desfoque só do fundo: amostras de objetos próximos não entram (sem halo em volta da cama)
    this.mB = tela(POS + `uniform sampler2D uA;uniform vec2 uDir;uniform float uFoco,uPri;void main(){float zc=-pos(vUv).z;vec3 s=vec3(0.);float w=1e-4,a=0.;for(int i=-6;i<=6;i++){vec2 u=vUv+uDir*float(i);vec4 t=texture2D(uA,u);float k=exp(-float(i*i)/14.);float zs=-pos(u).z;float m=smoothstep(uFoco+.7,uFoco+1.3,zs)*smoothstep(-.45,-.15,zs-zc)*(uPri>.5?1.:t.a);s+=min(t.rgb,vec3(3.))*k*m;w+=k*m;a+=k;}gl_FragColor=vec4(s/w,w/a);}`, { ...D, uA: { value: null }, uDir: { value: new THREE.Vector2() }, uFoco: { value: 3 }, uPri: { value: 1 } });
    this.mFim = tela(POS + `uniform sampler2D uC,uAo,uB;uniform float uFoco,uExp;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 tom(vec3 x){x*=uExp;vec3 a=x*(2.51*x+.03),b=x*(2.43*x+.59)+.14;return clamp(a/b,0.,1.);}
      void main(){vec4 t=texture2D(uC,vUv);float z=-pos(vUv).z;float ao=texture2D(uAo,vUv).r;vec3 c=t.rgb;vec3 b=texture2D(uB,vUv).rgb;
      c*=mix(vec3(ao),vec3(1.),.12);c=mix(c,b*mix(ao,1.,.4),smoothstep(uFoco+.9,uFoco+2.8,z)*.72);
      vec2 q=(vUv-.5)*vec2(.95,1.08);c*=1.-.62*smoothstep(.30,.80,length(q));
      c=tom(c);c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.93);c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy)-.5)/170.;gl_FragColor=vec4(c,1.);}`,
      { ...D, uC: { value: this.cena.texture }, uAo: { value: this.ao2.texture }, uB: { value: this.b1.texture }, uFoco: { value: 3 }, uExp: { value: 0.92 } });
    G.uSombra.value = this.som.depthTexture;
  }
  passa(r: THREE.WebGLRenderer, m: THREE.ShaderMaterial, alvo: THREE.WebGLRenderTarget | null) { this.quad.material = m; r.setRenderTarget(alvo); r.render(this.qs, this.qc); }
  desenha(r: THREE.WebGLRenderer, cena: THREE.Scene, cam: THREE.PerspectiveCamera, centro: THREE.Vector3, foco: number) {
    r.autoClear = true;
    this.lua.position.copy(centro).addScaledVector(LUA, 4.5); this.lua.up.set(0, 1, 0); this.lua.lookAt(centro); this.lua.updateMatrixWorld(); this.lua.updateProjectionMatrix(); this.lua.layers.set(1);
    G.uSombraMat.value.multiplyMatrices(this.lua.projectionMatrix, this.lua.matrixWorldInverse);
    G.uSombra.value = null; cena.overrideMaterial = this.prof; r.setRenderTarget(this.som); r.clear(); r.render(cena, this.lua); cena.overrideMaterial = null; G.uSombra.value = this.som.depthTexture;
    r.setClearColor(0x05070f, 1); r.setRenderTarget(this.cena); r.clear(); r.render(cena, cam);
    this.mB.uniforms.uFoco.value = foco;
    for (const m of [this.mAo, this.mBl, this.mB, this.mFim]) { m.uniforms.uP.value.copy(cam.projectionMatrix); m.uniforms.uPI.value.copy(cam.projectionMatrixInverse); }
    this.passa(r, this.mAo, this.ao); this.passa(r, this.mBl, this.ao2);
    this.mB.uniforms.uPri.value = 1; this.mB.uniforms.uA.value = this.cena.texture; this.mB.uniforms.uDir.value.set(1.6 / this.b1.width, 0); this.passa(r, this.mB, this.b2);
    this.mB.uniforms.uPri.value = 0; this.mB.uniforms.uA.value = this.b2.texture; this.mB.uniforms.uDir.value.set(0, 1.6 / this.b1.height); this.passa(r, this.mB, this.b1);
    this.mFim.uniforms.uFoco.value = foco; this.passa(r, this.mFim, null);
  }
}
