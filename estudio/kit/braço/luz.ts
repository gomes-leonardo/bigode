// Kit "braço" (Short arrepiado): luz comum (chave rasante com sombra, preenchimento, recorte, faixa de brilho que corre) e a
// cadeia de imagem (alvo HDR com MSAA, oclusão de ambiente, profundidade de campo por profundidade, curva de tom).
// Nada guarda estado entre quadros: tudo vem dos uniforms calculados a partir do número do quadro.
import * as THREE from "three";

export const lin = (h: string, k = 1) => new THREE.Color(h).multiplyScalar(k);
const V3 = THREE.Vector3;

export const G = {
  uKeyDir: { value: new V3(-0.8, 0.45, 0.35).normalize() },
  uKeyCor: { value: new THREE.Color(1, 1, 1) },
  uCeu: { value: new THREE.Color(0.2, 0.25, 0.35) },
  uChao: { value: new THREE.Color(0.08, 0.07, 0.08) },
  uFrente: { value: new THREE.Color(0.4, 0.38, 0.36) },
  uFrenteDir: { value: new V3(0.2, 0.5, 0.85).normalize() },
  uRimDir: { value: new V3(0.5, 0.5, -0.7).normalize() },
  uRim: { value: new THREE.Color(0.4, 0.6, 1.0) },
  uCam: { value: new V3() },
  uT: { value: 0 },
  uSombra: { value: null as THREE.Texture | null },
  uSombraMat: { value: new THREE.Matrix4() },
  uSombraB: { value: 0.012 },
  // faixa de brilho que corre pela cena: x = centro ao longo de uFxDir, y = largura, z = força
  uFx: { value: new V3(99, 0.4, 0) },
  uFxDir: { value: new V3(1, 0, 0) },
  uFxCor: { value: new THREE.Color(1, 1, 1) },
  // luz local (posição, raio)
  uLoc: { value: new THREE.Vector4(0, 0, 0, 1) },
  uLocCor: { value: new THREE.Color(0, 0, 0) },
};

export const RUIDO = /* glsl */ `
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
`;
export const LUZ = /* glsl */ `
uniform vec3 uKeyDir,uKeyCor,uCeu,uChao,uFrente,uFrenteDir,uRimDir,uRim,uCam,uFx,uFxDir,uFxCor,uLocCor;uniform vec4 uLoc;
uniform sampler2D uSombra;uniform mat4 uSombraMat;uniform float uSombraB,uT;
float sombra(vec3 p,vec3 n){
  vec4 q=uSombraMat*vec4(p+n*uSombraB,1.);vec3 s=q.xyz*.5+.5;if(s.x<.001||s.x>.999||s.y<.001||s.y>.999||s.z>1.)return 1.;
  float a=h12(floor(gl_FragCoord.xy))*6.283;float ca=cos(a),sa=sin(a);mat2 R=mat2(ca,sa,-sa,ca);float v=0.;
  for(int i=0;i<10;i++){float t=float(i)*2.39996;vec2 o=R*vec2(cos(t),sin(t))*sqrt((float(i)+.5)/10.)*.0022;v+=step(s.z-.0006,texture2D(uSombra,s.xy+o).r);}
  return v/10.;}
float faixaFx(vec3 p){float d=(dot(p,uFxDir)-uFx.x)/uFx.y;return uFx.z*exp(-d*d);}
vec3 loc(vec3 p,vec3 n,float enr){vec3 q=uLoc.xyz-p;float d=length(q);return uLocCor*clamp((dot(n,q/d)+enr)/(1.+enr),0.,1.)/(1.+pow(d/uLoc.w,2.)*3.);}
/* rug 0..1, esp = força do especular, sss = quanto a luz sangra (vermelho anda mais que azul) */
vec3 ilumina(vec3 p,vec3 n,vec3 v,vec3 cor,float rug,float esp,float sss,float ao){
  float nl=dot(n,uKeyDir);float s=nl>-.35?sombra(p,n):0.;
  vec3 enr=mix(vec3(.02),vec3(.42,.16,.10),sss);vec3 dif=clamp((vec3(nl)+enr)/(1.+enr),0.,1.);
  vec3 sm=mix(vec3(s),mix(vec3(.16,.06,.04),vec3(1.),vec3(s)),sss);
  float fx=faixaFx(p);vec3 L=uKeyCor*(1.+fx*.35);
  vec3 h=normalize(uKeyDir+v);float nv=max(dot(n,v),1e-3),nh=max(dot(n,h),0.);float g=mix(260.,5.,sqrt(rug));
  float fr=pow(1.-nv,5.);
  vec3 amb=mix(uChao,uCeu,n.y*.5+.5);float ff=clamp((dot(n,uFrenteDir)+.45)/1.45,0.,1.);
  vec3 c=cor*(L*dif*sm+(amb+uFrente*ff)*ao+loc(p,n,.4));
  c+=L*s*pow(nh,g)*(g+8.)*.04*esp*smoothstep(-.02,.15,nl);
  vec3 hf=normalize(uFrenteDir+v);c+=uFrente*pow(max(dot(n,hf),0.),g)*(g+8.)*.018*esp*ao;
  vec3 r=reflect(-v,n);c+=mix(uChao,uCeu,smoothstep(-.3,.8,r.y))*(.04+.96*fr)*esp*(1.-rug)*1.6*ao;
  float rm=pow(1.-nv,3.)*clamp(dot(n,uRimDir)*.7+.45,0.,1.);c+=uRim*rm*(.25+.75*esp)*mix(vec3(1.),cor*2.,.35);
  c+=uFxCor*fx*(cor*.75+vec3(.10)*esp)*(.35+.65*clamp(dot(n,normalize(v+vec3(0.,.6,0.))),0.,1.));
  return c;}
`;

export const VERT = /* glsl */ `
#ifdef VCOR
attribute vec3 cor;varying vec3 vC;
#endif
varying vec3 vP,vN,vO;varying vec2 vUv;
void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
#ifdef VCOR
vC=cor;
#endif
vO=position;vUv=uv;vec4 w=m*vec4(position,1.);vP=w.xyz;vN=mat3(m)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;

/** material sólido de estúdio com verniz, reflexo de caixas e cor de emissão */
export type OpSolido = {
  cor: string;
  k?: number;
  rug?: number;
  esp?: number;
  sss?: number;
  metal?: number;
  emis?: string;
  emisK?: number;
  lado?: THREE.Side;
  extra?: string;
  decl?: string;
  unis?: Record<string, THREE.IUniform>;
};
export const solido = (o: OpSolido) =>
  new THREE.ShaderMaterial({
    vertexShader: VERT,
    side: o.lado ?? THREE.FrontSide,
    uniforms: {
      ...G,
      uCor: { value: lin(o.cor, o.k ?? 1) },
      uRug: { value: o.rug ?? 0.4 },
      uEsp: { value: o.esp ?? 0.5 },
      uSss: { value: o.sss ?? 0 },
      uMetal: { value: o.metal ?? 0 },
      uEmis: { value: lin(o.emis ?? "#000000", 1) },
      uEmisK: { value: o.emisK ?? 0 },
      ...(o.unis ?? {}),
    },
    fragmentShader: /* glsl */ `precision highp float;varying vec3 vP,vN,vO;varying vec2 vUv;uniform vec3 uCor,uEmis;uniform float uRug,uEsp,uSss,uMetal,uEmisK;
${RUIDO}${LUZ}
${o.decl ?? ""}
vec3 estudio(vec3 r){ /* caixas de luz macias para o reflexo ter forma */
  vec3 c=mix(uChao,uCeu,smoothstep(-.4,.7,r.y))*.9;
  float a=smoothstep(.55,.75,r.y)*(1.-smoothstep(.80,.95,r.y))*smoothstep(-.6,-.2,r.x)*(1.-smoothstep(.25,.6,r.x));c+=(uKeyCor*.6+uFrente*1.3)*a*1.5;
  float b=smoothstep(.55,.62,r.x)*(1.-smoothstep(.72,.80,r.x))*smoothstep(-.35,-.1,r.y)*(1.-smoothstep(.4,.7,r.y));c+=uFrente*1.6*b;
  float d=smoothstep(.60,.66,-r.x)*(1.-smoothstep(.80,.88,-r.x))*smoothstep(-.4,-.1,r.y)*(1.-smoothstep(.35,.6,r.y));c+=uKeyCor*.9*d;return c;}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uCam-vP);vec3 cor=uCor;float rug=uRug,esp=uEsp,ao=1.;vec3 em=uEmis*uEmisK;
${o.extra ?? ""}
vec3 c=ilumina(vP,n,v,cor*(1.-uMetal*.55),rug,esp,uSss,ao);float nv=max(dot(n,v),0.);vec3 R=estudio(reflect(-v,n));
c+=R*mix(vec3(.04+.96*pow(1.-nv,5.))*esp,cor*(.75+.6*pow(1.-nv,3.)),uMetal)*(1.-rug*.8);
gl_FragColor=vec4(c+em,1.);}`,
  });

/** marca o material de profundidade (sombra) de uma malha com vértice próprio */
export const comSombra = (
  m: THREE.Mesh | THREE.InstancedMesh,
  vert?: string,
  unis?: Record<string, THREE.IUniform>,
  defines?: Record<string, unknown>,
) => {
  const mat = m.material as THREE.ShaderMaterial;
  m.userData.prof = new THREE.ShaderMaterial({
    vertexShader: vert ?? mat.vertexShader,
    fragmentShader: "void main(){gl_FragColor=vec4(1.);}",
    uniforms: unis ?? mat.uniforms,
    defines: (defines ?? mat.defines) as any,
    side: THREE.DoubleSide,
  });
  m.frustumCulled = false;
  return m;
};

const tela = (frag: string, uniforms: Record<string, THREE.IUniform>) =>
  new THREE.ShaderMaterial({
    vertexShader:
      "varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: "precision highp float;varying vec2 vUv;\n" + frag,
    uniforms,
    depthTest: false,
    depthWrite: false,
  });
export type OpImagem = {
  foco: number;
  abre: number;
  expo: number;
  vinh: number;
  ao: number;
  centro: THREE.Vector3;
  raio: number;
  /** passe extra entre a sombra e a cena (ex.: fundo para a refração do vidro) */
  antes?: () => void;
};
export class Imagem {
  cena: THREE.WebGLRenderTarget;
  ao: THREE.WebGLRenderTarget;
  ao2: THREE.WebGLRenderTarget;
  meia: THREE.WebGLRenderTarget;
  bor: THREE.WebGLRenderTarget;
  som: THREE.WebGLRenderTarget;
  luz = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
  quad: THREE.Mesh;
  qs = new THREE.Scene();
  qc = new THREE.Camera();
  mAo;
  mBl;
  mMeia;
  mDof;
  mFim;
  constructor(w: number, h: number) {
    const hf = {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    };
    this.cena = new THREE.WebGLRenderTarget(w, h, { ...hf, samples: 4 });
    this.cena.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
    const w2 = w >> 1,
      h2 = h >> 1;
    this.ao = new THREE.WebGLRenderTarget(w2, h2, { depthBuffer: false });
    this.ao2 = new THREE.WebGLRenderTarget(w2, h2, { depthBuffer: false });
    this.meia = new THREE.WebGLRenderTarget(w2, h2, {
      ...hf,
      depthBuffer: false,
    });
    this.bor = new THREE.WebGLRenderTarget(w2, h2, {
      ...hf,
      depthBuffer: false,
    });
    this.som = new THREE.WebGLRenderTarget(2048, 2048, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
    this.som.depthTexture = new THREE.DepthTexture(2048, 2048, THREE.FloatType);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.qs.add(this.quad);
    const D = {
      uD: { value: this.cena.depthTexture },
      uPI: { value: new THREE.Matrix4() },
      uP: { value: new THREE.Matrix4() },
      uPx: { value: new THREE.Vector2(1 / w, 1 / h) },
      uFoco: { value: 5 },
      uAbre: { value: 10 },
    };
    const POS =
      "uniform sampler2D uD;uniform mat4 uPI,uP;uniform vec2 uPx;uniform float uFoco,uAbre;vec3 pos(vec2 u){float z=texture2D(uD,u).r;vec4 q=uPI*vec4(vec3(u,z)*2.-1.,1.);return q.xyz/q.w;}\nfloat coc(float z){float c=(z-uFoco)/z;float s=sign(c);c=max(abs(c)-.035,0.);return s*min(c*uAbre*3.,uAbre);}\n";
    this.mAo = tela(
      POS +
        `uniform float uR;void main(){vec3 p=pos(vUv);if(-p.z>40.){gl_FragColor=vec4(1.);return;}
      vec2 e=uPx*2.;vec3 dx1=pos(vUv+vec2(e.x,0.))-p,dx2=p-pos(vUv-vec2(e.x,0.)),dy1=pos(vUv+vec2(0.,e.y))-p,dy2=p-pos(vUv-vec2(0.,e.y));
      vec3 n=normalize(cross(abs(dx1.z)<abs(dx2.z)?dx1:dx2,abs(dy1.z)<abs(dy2.z)?dy1:dy2));
      vec2 fc=mod(floor(gl_FragCoord.xy),4.);float a0=(fc.x*4.+fc.y)/16.*6.283;float o=0.;
      for(int i=0;i<12;i++){float k=(float(i)+.5)/12.;float a=a0+float(i)*2.39996;float R=uR*(.12+k*k);vec2 s=vec2(cos(a),sin(a))*R*vec2(uP[0][0],uP[1][1])*.5/(-p.z);vec3 q=pos(vUv+s)-p;float d=length(q);
        o+=max(0.,dot(n,q)/max(d,1e-4)-.16)*smoothstep(uR*1.4,uR*.3,d);}
      gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.3,0.,1.)),1.);}`,
      { ...D, uR: { value: 0.25 } },
    );
    this.mBl = tela(
      POS +
        `uniform sampler2D uA;void main(){float z=pos(vUv).z,s=0.,w=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 u=vUv+(vec2(float(i),float(j))-1.5)*uPx*2.;float k=exp(-abs(pos(u).z-z)*22.);s+=texture2D(uA,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`,
      { ...D, uA: { value: this.ao.texture } },
    );
    this.mMeia = tela(
      POS +
        `uniform sampler2D uC,uAo;uniform float uAoK;void main(){vec3 s=vec3(0.);float ao=mix(1.,texture2D(uAo,vUv).r,uAoK);for(int i=0;i<4;i++){vec2 o=(vec2(float(i%2),float(i/2))-.5)*uPx;s+=min(texture2D(uC,vUv+o).rgb,vec3(4.));}gl_FragColor=vec4(s*.25*ao,coc(-pos(vUv).z));}`,
      {
        ...D,
        uC: { value: this.cena.texture },
        uAo: { value: this.ao2.texture },
        uAoK: { value: 1 },
      },
    );
    // disco em espiral: cada amostra só entra se o desfoque dela alcança este ponto (o nítido não vaza para o fundo)
    this.mDof = tela(
      POS +
        `uniform sampler2D uA;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec4 c=texture2D(uA,vUv);float cc=abs(c.a);vec3 s=c.rgb;float w=1.,perto=0.;float a0=h(gl_FragCoord.xy)*6.283;
      for(int i=1;i<=52;i++){float k=float(i)/52.;float r=sqrt(k)*uAbre;float a=a0+float(i)*2.39996;vec2 u=vUv+vec2(cos(a),sin(a))*r*uPx;vec4 t=texture2D(uA,u);float ct=abs(t.a);if(t.a>c.a)ct=min(ct,cc*1.6);float m=smoothstep(r-2.,r+2.,ct);s+=t.rgb*m;w+=m;if(t.a<c.a)perto+=m*step(t.a,-2.);}
      gl_FragColor=vec4(s/w,max(cc,min(uAbre,perto/52.*uAbre*2.2)));}`,
      { ...D, uA: { value: this.meia.texture } },
    );
    this.mFim = tela(
      POS +
        `uniform sampler2D uC,uAo,uB;uniform float uExp,uVin,uAoK;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 tom(vec3 x){x*=uExp;vec3 a=x*(2.51*x+.03),b=x*(2.43*x+.59)+.14;return clamp(a/b,0.,1.);}
      void main(){vec3 c=texture2D(uC,vUv).rgb*mix(1.,texture2D(uAo,vUv).r,uAoK);vec4 b=texture2D(uB,vUv)*.28;for(int i=0;i<8;i++){float a=float(i)*.7854;b+=texture2D(uB,vUv+vec2(cos(a),sin(a))*uPx*(i%2==0?2.6:3.6))*.09;}
      c=mix(c,b.rgb,smoothstep(1.2,4.,b.a));
      vec2 q=(vUv-.5)*vec2(.95,1.05);c*=1.-uVin*smoothstep(.28,.82,length(q));
      c=tom(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(c,1.);}`,
      {
        ...D,
        uC: { value: this.cena.texture },
        uAo: { value: this.ao2.texture },
        uB: { value: this.bor.texture },
        uExp: { value: 1 },
        uVin: { value: 0.5 },
        uAoK: { value: 0.9 },
      },
    );
    G.uSombra.value = this.som.depthTexture;
  }
  passa(
    r: THREE.WebGLRenderer,
    m: THREE.ShaderMaterial,
    alvo: THREE.WebGLRenderTarget | null,
  ) {
    this.quad.material = m;
    r.setRenderTarget(alvo);
    r.render(this.qs, this.qc);
  }
  desenha(
    r: THREE.WebGLRenderer,
    cena: THREE.Scene,
    cam: THREE.PerspectiveCamera,
    o: OpImagem,
  ) {
    r.autoClear = true;
    const L = this.luz,
      R = o.raio;
    L.left = -R;
    L.right = R;
    L.top = R;
    L.bottom = -R;
    L.near = 0.1;
    L.far = R * 5;
    L.position.copy(o.centro).addScaledVector(G.uKeyDir.value, R * 2.5);
    L.up.set(0, 1, 0);
    if (Math.abs(G.uKeyDir.value.y) > 0.98) L.up.set(1, 0, 0);
    L.lookAt(o.centro);
    L.updateMatrixWorld();
    L.updateProjectionMatrix();
    G.uSombraMat.value.multiplyMatrices(
      L.projectionMatrix,
      L.matrixWorldInverse,
    );
    G.uSombraB.value = R * 0.0035;
    const volta: [THREE.Mesh, THREE.Material | THREE.Material[], boolean][] =
      [];
    cena.traverse((x) => {
      const m = x as THREE.Mesh;
      if (m.isMesh) {
        volta.push([m, m.material, m.visible]);
        if (m.userData.prof) m.material = m.userData.prof;
        else m.visible = false;
      }
    });
    G.uSombra.value = null;
    r.setClearColor(0x000000, 1);
    r.setRenderTarget(this.som);
    r.clear();
    r.render(cena, L);
    for (const [m, a, v] of volta) {
      m.material = a;
      m.visible = v;
    }
    G.uSombra.value = this.som.depthTexture;
    o.antes?.();
    r.setRenderTarget(this.cena);
    r.clear();
    r.render(cena, cam);
    const ab = o.abre * (this.cena.height / 1920);
    for (const m of [this.mAo, this.mBl, this.mMeia, this.mDof, this.mFim]) {
      m.uniforms.uP.value.copy(cam.projectionMatrix);
      m.uniforms.uPI.value.copy(cam.projectionMatrixInverse);
      m.uniforms.uFoco.value = o.foco;
      m.uniforms.uAbre.value = ab;
    }
    this.mAo.uniforms.uR.value = o.ao;
    this.mFim.uniforms.uExp.value = o.expo;
    this.mFim.uniforms.uVin.value = o.vinh;
    this.passa(r, this.mAo, this.ao);
    this.passa(r, this.mBl, this.ao2);
    this.passa(r, this.mMeia, this.meia);
    this.passa(r, this.mDof, this.bor);
    this.passa(r, this.mFim, null);
  }
}

/** fundo desfocado: gradiente, névoa lenta e luzes fora de foco (o relógio uT fecha em 1590) */
export const criaFundo = () => {
  const u = {
    uA: { value: lin("#0E1A2E") },
    uB: { value: lin("#24406E") },
    uHalo: { value: new THREE.Vector4(0.3, 0.75, 0.6, 1) },
    uFase: { value: 0 },
    uBok: { value: 0.0 },
    uBokCor: { value: lin("#F5C95A") },
  };
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: u,
      depthWrite: false,
      depthTest: false,
      vertexShader:
        "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,.99999,1.);}",
      fragmentShader: `precision highp float;varying vec2 vUv;uniform vec3 uA,uB,uBokCor;uniform vec4 uHalo;uniform float uFase,uBok;${RUIDO}
    void main(){vec2 p=vUv;p.y=(p.y-.5)*1.78+.5;vec2 h=vec2(uHalo.x,(uHalo.y-.5)*1.78+.5);float d=length(p-h)/uHalo.z;float w=6.2832*uFase;
    float n=vn(vec3(p*2.2+vec2(cos(w),sin(w))*.5,sin(w)*.6))*.6+vn(vec3(p*4.7-vec2(sin(w),cos(w))*.6,cos(w)*.5))*.4;
    vec3 c=mix(uB,uA,smoothstep(0.,1.,d))*(.72+.56*n)*uHalo.w;
    for(int i=0;i<11;i++){vec2 r=h22(vec2(float(i),3.));vec2 q=vec2(r.x,r.y*1.6-.2)+.035*vec2(sin(w*2.+r.x*20.),cos(w+r.y*20.));float R=.035+.06*h12(vec2(float(i),9.));float e=length(p-q);c+=uBokCor*uBok*(smoothstep(R,R*.86,e)*(.55+.45*smoothstep(R*.5,R,e)))*(.5+.5*sin(w*3.+float(i)*2.1))*.5;}
    gl_FragColor=vec4(c,1.);}`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -100;
  return { m, u };
};
