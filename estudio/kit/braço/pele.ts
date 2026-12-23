// Kit "braço": pele em macro (antebraço ou bloco plano) com poros, microrrelevo e bolinhas de pele de galinha, e pelos finos
// que giram de deitados para em pé. A onda é uma função fechada (posições das frentes nos uniforms), igual para pele e pelos.
import * as THREE from "three";
import { rng } from "../oleo/base";
import { G, LUZ, RUIDO, comSombra, lin } from "./luz";

/** superfície P(q): q = (ao longo do braço, arco) ou (x, z) no bloco plano */
export const SUP = /* glsl */ `
vec3 sup(vec2 q){
#ifdef PLANO
  return vec3(q.x,.035*sin(q.x*.9+.5)*sin(q.y*.8)*smoothstep(0.,-1.2,q.y),q.y);
#else
  float r=1.-.055*q.x+.035*sin(q.x*1.15+.7)+.03*sin(q.y*2.+q.x*.7);
  return vec3(q.x,r*.98*cos(q.y)+.05*sin(q.x*.9),r*1.05*sin(q.y));
#endif
}
void base(vec2 q,out vec3 p,out vec3 tu,out vec3 tv,out vec3 n){float e=.004;p=sup(q);tu=normalize(sup(q+vec2(e,0.))-sup(q-vec2(e,0.)));tv=normalize(sup(q+vec2(0.,e))-sup(q-vec2(0.,e)));n=normalize(cross(tv,tu));}
/* onda: uO = (frente que sobe, frente que deita, segunda frente que sobe, largura); uOC = centro radial e quanto é radial */
uniform vec4 uO;uniform vec4 uOC;uniform vec2 uLim;uniform float uMain;
float onda(vec2 q,float atraso){
  float c=mix(q.x,length((q-uOC.xy)*vec2(1.,uOC.w)),uOC.z)+atraso;
  float a=smoothstep(0.,1.,(uO.x-c)/uO.w),d=smoothstep(0.,1.,(uO.y-c)/uO.w),b=smoothstep(0.,1.,(uO.z-c)/uO.w);
  float e=mix(uLim.x,uLim.y,clamp(max(a*(1.-d),b),0.,1.));
#ifdef PLANO
  e=mix(e,uMain,smoothstep(.55,.45,length(q)));
#endif
  return e;}
`;

export type Pelinho = {
  u: number;
  v: number;
  r: [number, number, number, number];
  raio: number;
};
export type Pele = ReturnType<typeof criaPele>;

let _micro: THREE.DataTexture | null = null;
/** textura periódica 1024 do microrrelevo: linhas finas da pele (bordas de Voronoi) e poros; RG = inclinação, B = cavidade */
const texMicro = () => {
  if (_micro) return _micro;
  const n = 1024,
    C = 40,
    r = rng(41),
    px = new Float32Array(C * C * 3);
  for (let i = 0; i < C * C; i++) {
    px[i * 3] = r();
    px[i * 3 + 1] = r();
    px[i * 3 + 2] = r();
  }
  const H = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const X = (x / n) * C,
        Y = (y / n) * C,
        cx = Math.floor(X),
        cy = Math.floor(Y);
      let a = 9,
        b = 9,
        po = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const k = (((cy + j + C) % C) * C + ((cx + i + C) % C)) * 3;
          const dx = cx + i + px[k] - X,
            dy = cy + j + px[k + 1] - Y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < a) {
            b = a;
            a = d;
          } else if (d < b) b = d;
          if (px[k + 2] > 0.45) {
            const q = d / (0.1 + 0.1 * px[k + 2]);
            if (q < 1) po = Math.max(po, (1 - q * q) ** 2);
          }
        }
      const e = Math.min(1, (b - a) / 0.22);
      H[y * n + x] = 0.2 * (e * (2 - e)) - 0.95 * po;
    }
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const o = (y * n + x) * 4,
        g = (a: number, b: number) => H[((b + n) % n) * n + ((a + n) % n)];
      d[o] =
        128 +
        127 * Math.max(-1, Math.min(1, (g(x + 2, y) - g(x - 2, y)) * 1.6));
      d[o + 1] =
        128 +
        127 * Math.max(-1, Math.min(1, (g(x, y + 2) - g(x, y - 2)) * 1.6));
      d[o + 2] = 255 * Math.max(0, Math.min(1, 0.65 + 0.6 * g(x, y)));
      d[o + 3] = 255;
    }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return (_micro = t);
};

const VERT_PELE = /* glsl */ `
uniform sampler2D uRel;uniform vec4 uDom;uniform float uAlt;varying vec2 vQ;varying vec3 vP,vTu,vTv,vN;
${SUP}
void main(){vec2 q=position.xy;vec3 p,tu,tv,n;base(q,p,tu,tv,n);float s=texture2D(uRel,(q-uDom.xy)/uDom.zw).r;p+=n*s*uAlt*onda(q,.05);
vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vQ=q;mat3 m=mat3(modelMatrix);vTu=normalize(m*tu);vTv=normalize(m*tv);vN=normalize(m*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG_PELE = /* glsl */ `precision highp float;uniform sampler2D uRel,uMicro;uniform vec4 uDom;uniform float uAlt,uMicroK,uMicroE,uFrio;uniform vec3 uCor,uTinta;varying vec2 vQ;varying vec3 vP,vTu,vTv,vN;
${RUIDO}${LUZ}${SUP}
void main(){vec4 t=texture2D(uRel,(vQ-uDom.xy)/uDom.zw);float e=onda(vQ,.05);vec3 tu=normalize(vTu),tv=normalize(vTv),n=normalize(vN);
vec3 m=texture2D(uMicro,vQ*uMicroE).rgb,m2=texture2D(uMicro,vQ.yx*uMicroE*2.7+.3).rgb;vec2 g=t.gb*uAlt*e+((m.rg-.5)*1.+(m2.rg-.5)*.45)*uMicroK;
vec3 nn=normalize(n-tu*g.x-tv*g.y);vec3 v=normalize(uCam-vP);
float a=vn2(vQ*2.1+4.),b=vn2(vQ*7.+1.),b2=vn2(vQ*21.);vec3 c=uCor*(.90+.12*a+.08*b);c=mix(c,c*vec3(1.04,.80,.74),.30*smoothstep(.45,.9,b)+.16*b2);
float topo=t.r*e;c=mix(c,c*vec3(1.05,.86,.80),.55*topo);c*=mix(1.,m.b,.42*uMicroK*2.2);c=mix(c,c*vec3(.72,.86,1.12),uFrio*(.55+.45*a));
float cova=t.a;c*=1.-.55*cova;float ao=1.-.30*e*smoothstep(.0,.22,t.r)*(1.-smoothstep(.22,.6,t.r));
vec3 r=ilumina(vP,nn,v,c,.60+.10*b,.15*mix(.7,1.15,b2),1.,ao*mix(1.,m.b,.5));r+=c*uTinta;
gl_FragColor=vec4(r,1.);}`;

const VERT_PELO = /* glsl */ `
attribute vec2 aQ;attribute vec4 aR;uniform float uComp,uRaio,uAlt,uDeita,uEmPe;varying vec3 vP,vN,vTg;varying float vT;varying float vE;
${SUP}
void main(){vec3 p,tu,tv,n;base(aQ,p,tu,tv,n);float e=onda(aQ,(aR.x-.5)*.10);
float az=(aR.y-.5)*.75;vec3 T=normalize(tu*cos(az)+tv*sin(az));p+=n*(uAlt*e*.84-.006);
float f0=mix(uDeita+.10*(aR.z-.5),uEmPe+.12*(aR.z-.5),e),k=mix(.52,.30,e)*(.7+.6*aR.w);float t=position.y,L=uComp*(.72+.5*aR.x);
vec2 c=vec2((sin(f0)-sin(f0-k*t))/k,(cos(f0-k*t)-cos(f0))/k)*L;float f=f0-k*t;vec3 dir=T*cos(f)+n*sin(f);vec3 B=normalize(cross(T,n)),M=cross(dir,B);
float r=uRaio*(.75+.5*aR.w)*(1.-.93*pow(t,1.5))*mix(.45,1.,smoothstep(0.,.05,t));vec3 nn=B*position.x+M*position.z;
p+=T*c.x+n*c.y+nn*r+B*L*.10*(aR.y-.5)*t*t;
vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*nn;vTg=mat3(modelMatrix)*dir;vT=t;vE=e;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG_PELO = /* glsl */ `precision highp float;varying vec3 vP,vN,vTg;varying float vT,vE;uniform vec3 uCor;uniform float uLuzP;
${RUIDO}${LUZ}
void main(){vec3 n=normalize(vN),t=normalize(vTg),v=normalize(uCam-vP);if(dot(n,v)<0.)n=-n;
float s=sombra(vP,n);vec3 h=normalize(uKeyDir+v);float th=dot(t,h),st=sqrt(max(0.,1.-th*th));float tl=dot(t,uKeyDir),dl=sqrt(max(0.,1.-tl*tl));
float fx=faixaFx(vP);vec3 c=uCor*(.8+.9*vT);vec3 amb=mix(uChao,uCeu,n.y*.5+.5);
vec3 r=c*(uKeyCor*dl*(.25+.75*max(0.,dot(n,uKeyDir)*.5+.5))*s+amb+uFrente*(.35+.65*max(0.,dot(n,uFrenteDir)))+loc(vP,n,.6));
r+=uKeyCor*s*(pow(st,90.)*.16+pow(st,18.)*.03)*uLuzP;
vec3 hr=normalize(uRimDir+v);float tr=dot(t,hr);float ndv=max(dot(n,v),0.);r+=uRim*(pow(sqrt(max(0.,1.-tr*tr)),30.)*.05+pow(1.-ndv,3.)*.05)*uLuzP;
r+=uFxCor*fx*(.28*pow(ndv,2.)+.12)*(.3+.7*vE)*(.4+.6*vT);gl_FragColor=vec4(r,1.);}`;

export const criaPele = (o: {
  plano?: boolean;
  dom: [number, number, number, number];
  malha: [number, number, number, number];
  seg: [number, number];
  passo: number;
  raioB: number;
  alt: number;
  comp: number;
  raio: number;
  seed: number;
  tex: [number, number];
  faixaV: [number, number];
  micro: number;
  microE: number;
  extras?: [number, number][];
  semPelo?: [number, number, number][];
}) => {
  const r = rng(o.seed),
    pelos: Pelinho[] = [];
  const [u0, v0, du, dv] = o.dom;
  for (const [u, v] of o.extras ?? [])
    pelos.push({ u, v, r: [0.5, 0.5, 0.5, 0.6], raio: o.raioB * 1.12 });
  const nu = Math.floor(du / o.passo),
    nv = Math.floor((o.faixaV[1] - o.faixaV[0]) / (o.passo * 0.88));
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const u = u0 + (i + 0.5 + (j % 2) * 0.5 + (r() - 0.5) * 0.62) * o.passo,
        v = o.faixaV[0] + (j + 0.5 + (r() - 0.5) * 0.62) * o.passo * 0.88;
      const rr: [number, number, number, number] = [r(), r(), r(), r()];
      if (
        (o.extras ?? []).some(
          ([a, b]) => Math.hypot(u - a, v - b) < o.passo * 0.8,
        )
      )
        continue;
      if (
        pelos.some(
          (p) =>
            Math.abs(p.u - u) < o.passo &&
            Math.hypot(p.u - u, p.v - v) < o.passo * 0.74,
        )
      )
        continue; // bolinhas não se atropelam
      pelos.push({ u, v, r: rr, raio: o.raioB * (0.78 + 0.4 * r()) });
    }
  // relevo das bolinhas: R = altura 0..1, GB = inclinação, A = covinha do poro do pelo
  const [W, H] = o.tex,
    d = new Float32Array(W * H * 4),
    pu = du / W,
    pv = dv / H;
  for (const p of pelos) {
    const R = p.raio,
      x0 = Math.max(0, Math.floor((p.u - R - u0) / pu)),
      x1 = Math.min(W - 1, Math.ceil((p.u + R - u0) / pu)),
      y0 = Math.max(0, Math.floor((p.v - R - v0) / pv)),
      y1 = Math.min(H - 1, Math.ceil((p.v + R - v0) / pv));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const a = u0 + (x + 0.5) * pu - p.u,
          b = v0 + (y + 0.5) * pv - p.v,
          q2 = (a * a + b * b) / (R * R);
        if (q2 >= 1) continue;
        const k = (y * W + x) * 4,
          g = Math.exp(-q2 / 0.012),
          alt = (1 - q2) ** 3 - 0.14 * g;
        const dq = -3 * (1 - q2) ** 2 + (0.14 / 0.012) * g;
        d[k] += alt;
        d[k + 1] += (dq * 2 * a) / (R * R);
        d[k + 2] += (dq * 2 * b) / (R * R);
        d[k + 3] += Math.exp(-q2 / 0.01);
      }
  }
  const hf = new Uint16Array(d.length);
  for (let i = 0; i < d.length; i++) hf[i] = THREE.DataUtils.toHalfFloat(d[i]);
  const rel = new THREE.DataTexture(
    hf,
    W,
    H,
    THREE.RGBAFormat,
    THREE.HalfFloatType,
  );
  rel.magFilter = THREE.LinearFilter;
  rel.minFilter = THREE.LinearMipmapLinearFilter;
  rel.generateMipmaps = true;
  rel.anisotropy = 4;
  rel.needsUpdate = true;
  const defines = o.plano ? { PLANO: 1 } : {};
  const u = {
    ...G,
    uRel: { value: rel },
    uMicro: { value: texMicro() },
    uDom: { value: new THREE.Vector4(...o.dom) },
    uAlt: { value: o.alt },
    uMicroK: { value: o.micro },
    uMicroE: { value: o.microE },
    uFrio: { value: 0 },
    uCor: { value: lin("#E8B08C") },
    uTinta: { value: new THREE.Color(0, 0, 0) },
    uO: { value: new THREE.Vector4(0, -99, -99, 0.7) },
    uOC: { value: new THREE.Vector4(0, 0, 0, 1) },
    uLim: { value: new THREE.Vector2(0, 1) },
    uMain: { value: 0 },
  };
  const geo = new THREE.PlaneGeometry(1, 1, o.seg[0], o.seg[1]);
  {
    const p = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++)
      p.setXYZ(
        i,
        o.malha[0] + (p.getX(i) + 0.5) * o.malha[2],
        o.malha[1] + (0.5 - p.getY(i)) * o.malha[3],
        0,
      );
  }
  const pele = comSombra(
    new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        uniforms: u,
        defines,
        vertexShader: VERT_PELE,
        fragmentShader: FRAG_PELE,
        side: THREE.DoubleSide,
      }),
    ),
  );
  // pelos
  const LADOS = 7,
    SEG = 16,
    gp = new THREE.InstancedBufferGeometry(),
    pos: number[] = [],
    idx: number[] = [];
  for (let s = 0; s <= SEG; s++)
    for (let l = 0; l < LADOS; l++) {
      const a = (l / LADOS) * Math.PI * 2;
      pos.push(Math.cos(a), s / SEG, Math.sin(a));
    }
  for (let s = 0; s < SEG; s++)
    for (let l = 0; l < LADOS; l++) {
      const a = s * LADOS + l,
        b = s * LADOS + ((l + 1) % LADOS);
      idx.push(a, b, a + LADOS, b, b + LADOS, a + LADOS);
    }
  gp.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  gp.setIndex(idx);
  const vis = pelos.filter(
    (p) =>
      !(o.semPelo ?? []).some(([a, b, R]) => Math.hypot(p.u - a, p.v - b) < R),
  );
  gp.setAttribute(
    "aQ",
    new THREE.InstancedBufferAttribute(
      new Float32Array(vis.flatMap((p) => [p.u, p.v])),
      2,
    ),
  );
  gp.setAttribute(
    "aR",
    new THREE.InstancedBufferAttribute(
      new Float32Array(vis.flatMap((p) => p.r)),
      4,
    ),
  );
  gp.instanceCount = vis.length;
  const up = {
    ...u,
    uCor: { value: lin("#3B2A22", 1.1) },
    uComp: { value: o.comp },
    uRaio: { value: o.raio },
    uDeita: { value: 0.4 },
    uEmPe: { value: 1.62 },
    uLuzP: { value: 1 },
  };
  const fios = comSombra(
    new THREE.Mesh(
      gp,
      new THREE.ShaderMaterial({
        uniforms: up,
        defines,
        vertexShader: VERT_PELO,
        fragmentShader: FRAG_PELO,
        side: THREE.DoubleSide,
      }),
    ),
  );
  const grupo = new THREE.Group();
  grupo.add(pele, fios);
  return { grupo, pele, fios, u, up, n: vis.length };
};

/** camada de ar rente à pele (laranja translúcido): casca deslocada pela normal, visível na borda */
export const criaCamadaAr = (
  p: Pele,
  malha: [number, number, number, number],
) => {
  const geo = new THREE.PlaneGeometry(1, 1, 120, 90);
  const a = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++)
    a.setXYZ(
      i,
      malha[0] + (a.getX(i) + 0.5) * malha[2],
      malha[1] + (0.5 - a.getY(i)) * malha[3],
      0,
    );
  const u = {
    ...p.u,
    uEsp: { value: 0.1 },
    uK: { value: 0 },
    uCorA: { value: lin("#F08A4B") },
  };
  const m = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `uniform float uEsp;varying vec3 vP,vN;varying vec2 vQ;${SUP}void main(){vec3 p,tu,tv,n;base(position.xy,p,tu,tv,n);p+=n*uEsp;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;vQ=position.xy;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `precision highp float;uniform vec3 uCam,uCorA;uniform float uK,uT;varying vec3 vP,vN;varying vec2 vQ;${RUIDO}void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=abs(dot(n,v));float f=pow(1.-nv,2.4);float w=vn(vec3(vQ*3.,uT*.5))*.6+vn(vec3(vQ*7.,uT*.8))*.4;float a=uK*(.05+.85*f)*(.65+.7*w);gl_FragColor=vec4(uCorA*a*1.5,a*.55);}`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 20;
  return { m, u };
};
