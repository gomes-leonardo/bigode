// Corte do nariz: por fora vidro azul-ardósia, na face do corte e no canal coral limpo; fios de filtro enraizados na parede do vestíbulo.
import * as THREE from "three";
import { COR, Fios, type P3, type Pacote, T, cl, geoDe, lin, mix, sm, solido, vidroso } from "./base";

/** raiz e direção do fio principal, na face do corte (parede de trás do vestíbulo); medidas em formas.py */
export type EstadoN = { fase: number; vento: number; tens: number; /** ponta do fio principal (local) */ ponta: P3; corte: number; reto: number; luz: number };
export const criaNariz = (pk: Pacote, RZ: P3, DZ: P3) => {
  const g = new THREE.Group(); const geo = geoDe(pk, "nar"); geo.setAttribute("can", new THREE.BufferAttribute(pk.nar_d.a as Float32Array, 1));
  const u = { uCo: { value: lin(COR.coral) }, uAm: { value: lin(COR.ambar) }, uMn: { value: lin(COR.menta) }, uRz: { value: new THREE.Vector4(RZ[0], RZ[1], DZ[0], DZ[1]) }, uQ: { value: 0 }, uMe: { value: 0 }, uVa: { value: new THREE.Vector2(-9, 0) }, uFas: { value: 0 } };
  const mat = vidroso({ cor: COR.ardosia, k: 1.9, rug: 0.28, esp: 0.85, sss: 0.30, unis: u, decl: "varying float vK;uniform vec3 uCo,uAm,uMn;uniform vec4 uRz;uniform vec2 uVa;uniform float uQ,uMe,uFas;", extra: `
float ct=smoothstep(.62,.80,normalize(vN).z)*smoothstep(-.12,-.05,vO.z),de=clamp(vC.y,0.,1.)*(1.-ct),pr=clamp(vC.z,0.,1.);float nv=max(dot(n,v),0.);float fo=(1.-ct)*(1.-de);
/* face do corte: pele azul-ardósia fina por fora, tecido coral em camadas, forro liso do canal */
float co=vn(vec3(vO.xy*vec2(2.2,3.4),1.))*.6+vn(vec3(vO.xy*vec2(5.,8.),4.))*.4;vec3 te=mix(uCo*vec3(.93,.84,.84),uCo*vec3(1.08,1.04,1.02),smoothstep(.3,.72,co));
float fina=smoothstep(.115,.075,pr);te=mix(te,uCo*vec3(1.14,1.10,1.06),smoothstep(.20,.14,pr)*.6);te=mix(te,uCor*vec3(1.5,1.45,1.35),fina);
float fr=smoothstep(.34,.26,vK);te=mix(te,uCo*vec3(.88,.66,.66),fr*.8);te=mix(te,uCo*vec3(1.16,1.06,1.03),smoothstep(.10,.05,vK)*.85);
/* bolsa do folículo do fio principal: contorno claro dentro do tecido */
vec2 rq=vO.xy-uRz.xy;float al_=dot(rq,uRz.zw);float tr=dot(rq,vec2(-uRz.w,uRz.z));float rb=.13+.20*exp(-pow((al_+1.02)/.42,2.));float df=max(abs(tr)-rb,max(al_-.2,-1.42-al_));float dfb=length(vec2(tr/.34,(al_+1.02)/.42))-1.;df=min(df,dfb*.36);float bo=smoothstep(.03,-.02,df);te=mix(te,uCo*vec3(.62,.42,.44),bo*.9);te=mix(te,uCo*vec3(1.22,1.12,1.05),exp(-pow((df-.055)/.035,2.))*.9);
vec3 pa=uCo*mix(vec3(.80,.62,.63),vec3(1.05,.93,.92),vn(vec3(vO.x*1.6,vO.y*1.6,vO.z*3.)))*mix(.50,1.,smoothstep(-2.0,-.05,vO.z));
cor=mix(cor,te,ct);cor=mix(cor,pa,de);rug=mix(rug,.42,ct);rug=mix(rug,.24,de);esp=mix(esp,.34,ct);esp=mix(esp,.75,de);
n=normalize(n+ct*smoothstep(.14,.30,pr)*.10*(vec3(vn(vO*vec3(6.,9.,6.)),vn(vO*vec3(6.,9.,6.)+4.),.5)-.5));
em+=uCo*(ct*.05+de*.06);
/* vidro por fora: borda clara e brilho interno coral */
em+=vec3(.30,.48,.80)*fo*(.10+.95*pow(1.-nv,2.4));em+=uCo*fo*.05;
/* tensão âmbar na raiz: ondas pelo tecido */
float rr=length(rq);float on=0.;for(int i=0;i<3;i++){float p=fract(uFas+float(i)/3.);on+=exp(-pow((rr-.35-p*2.1)/(.05+.07*p),2.))*sin(3.1416*p);}em+=uAm*uQ*(ct+.35*de)*(on*.75+.85*exp(-rr*1.5));cor=mix(cor,uAm,clamp(uQ*exp(-rr*1.9)*.55,0.,.6)*ct);
em+=uMn*uMe*(ct+.4*de)*(.55*exp(-pow(length(rq+uRz.zw*.7)/1.1,2.))+.16*exp(-vK*1.6));
/* luz limpa que percorre o corte */
float va=exp(-pow((vO.y*.8+vO.x*.4-uVa.x)/.9,2.))*uVa.y;em+=(vec3(.75,.92,.95)*.22+uMn*.22)*va*(ct+de+.6*fo);
float bx=smoothstep(-3.6,-6.2,vO.x);cor*=1.-.55*bx;em*=1.-.5*bx;` }, "mix(mix(.80,.97,pow(1.-nv,1.5)),1.,clamp(ct+de,0.,1.))*smoothstep(-6.35,-4.3,vO.x+.35*sin(vO.y*.7))*smoothstep(11.4,7.6,vO.y)*smoothstep(-7.4,-5.2,vO.y)");
  mat.side = THREE.FrontSide; mat.defines = { VCOR: 1 }; mat.fragmentShader = mat.fragmentShader.replace("varying vec2 vUv;", "varying vec2 vUv;varying vec3 vC;"); mat.vertexShader = "attribute float can;varying float vK;\n" + mat.vertexShader.replace("vO=position;", "vO=position;vK=can;");
  const m = T(geo, mat); g.add(m);
  // fios de filtro
  const R = pk.fio_p.a as Float32Array, N = R.length / 8; const uF = { uQ: u.uQ, uAm: u.uAm, uMn: u.uMn, uMe: u.uMe, uVa: u.uVa };
  const mh = solido({ cor: COR.grafite, k: 1.35, rug: 0.28, esp: 1.0, unis: uF, decl: "uniform float uQ,uMe;uniform vec2 uVa;uniform vec3 uAm,uMn;", extra: "float nb=1.-max(dot(n,v),0.);em+=vec3(.16,.26,.46)*(.08+.75*pow(nb,2.));float pp=step(vUv.y,.5);float qk=pp*uQ*exp(-vUv.x*4.2);cor=mix(cor,uAm*.8,clamp(qk*.8,0.,.9));em+=uAm*qk*.75;float va=exp(-pow((vO.y*.8+vO.x*.4-uVa.x)/.9,2.))*uVa.y;em+=vec3(.55,.75,.85)*va*.45;" });
  const F = new Fios(N + 1, 34, 12, mh); g.add(F.m);
  const bul = T(new THREE.SphereGeometry(1, 40, 28), solido({ cor: "#EBD9C6", k: 0.92, rug: 0.2, esp: 0.85, sss: 0.5, unis: uF, decl: "uniform float uQ,uMe;uniform vec3 uAm,uMn;", extra: "float nb=1.-max(dot(n,v),0.);em+=uCor*.10+uAm*uQ*(.25+.5*nb*nb)+uMn*uMe*(.2+.6*nb*nb);" })); g.add(bul);
  const rz = new THREE.Vector3(...RZ), dz = new THREE.Vector3(...DZ).normalize();
  const poe = (e: EstadoN) => {
    const w = e.fase * Math.PI * 2; u.uQ.value = e.tens;
    // principal: sai do bulbo, cruza a parede e vai até a ponta
    const b0 = rz.clone().addScaledVector(dz, -1.02 + 0.10 * e.reto); b0.z = 0.05; const pt = new THREE.Vector3(...e.ponta); const saida = rz.clone(); saida.z = 0.03; const c1 = saida.clone().addScaledVector(dz, mix(0.75, 0.35, e.reto)); const cv = new THREE.CatmullRomCurve3([b0, saida, c1.lerp(saida.clone().lerp(pt, 0.35), e.reto), pt], false, "centripetal"); const q = new THREE.Vector3();
    F.poe(0, (t, o) => { cv.getPoint(t * e.corte, q); o[0] = q.x; o[1] = q.y; o[2] = q.z; }, (t) => 0.078 * (1 - 0.45 * t ** 2) * (t > 0.985 ? 0.5 : 1));
    bul.position.copy(b0); bul.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dz); bul.scale.set(0.235, 0.33, 0.20);
    for (let k = 0; k < N; k++) { const a = k * 8; const px = R[a], py = R[a + 1], pz = R[a + 2], nx = R[a + 3], ny = R[a + 4], nz = R[a + 5], fi = R[a + 6]; const s = Math.sin(k * 12.9898) * 43758.5; const r = s - Math.floor(s); const L = 0.95 + 0.42 * r; const perto = Math.hypot(px - rz.x, py - rz.y) < 0.42 && pz > -0.45 ? 0.0 : 1; const ba = 0.05 * Math.sin(w * (3 + (k % 3)) + k) + e.vento * 0.16 * Math.sin(w * 19 + k * 0.7);
      F.poe(k + 1, (t, o) => { const c = t * L * (1 - 0.30 * t), d = L * 0.62 * t * t; o[0] = px + nx * (c - 0.06) + d * (0.16 + ba); o[1] = py + ny * (c - 0.06) - d * (0.92 - 0.10 * fi); o[2] = pz + nz * (c - 0.06) + d * ba * 0.6; }, (t) => perto * 0.066 * (1 - t ** 2.4) ** 0.7 + 0.0012); }
    F.fim();
  };
  return { g, m, u, F, bul, poe, n: N };
};
void cl; void sm;
