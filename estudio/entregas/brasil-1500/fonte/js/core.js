import * as T from '/three/three.module.js';
export {T};
export const V=(x,y,z)=>new T.Vector3(x,y,z), C=(r,g,b)=>new T.Color(r,g,b);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// uniforms globais compartilhados
const v4=n=>Array.from({length:n},()=>new T.Vector4(0,-999,0,1));
export const U={uT:{value:0},uSun:{value:V(0,1,0)},uSunC:{value:C(1,1,1)},uTop:{value:C(.2,.4,.7)},uHor:{value:C(.7,.8,.9)},uAU:{value:C(.4,.5,.6)},uAD:{value:C(.1,.1,.08)},uFog:{value:C(.7,.7,.7)},uFD:{value:.002},uFH:{value:.03},uGlow:{value:C(1,.7,.4)},uCloud:{value:.5},uStar:{value:0},
 uFire:{value:v4(4)},uFireC:{value:Array.from({length:4},()=>C(0,0,0))},uSM:{value:null},uSMat:{value:new T.Matrix4()},uSh:{value:1},uClip:{value:0},uNoise:{value:null},uWater:{value:null},uCloudT:{value:null},uFoam:{value:null},uHT:{value:null},uRef:{value:null},uRefOn:{value:0},uRes:{value:new T.Vector2(1920,1080)},uDry:{value:0},uWind:{value:1},uSwell:{value:1},uSunD:{value:1},uMist:{value:1},uDisk:{value:1}};
export const R={x0:-420,x1:420,z0:-430,z1:330}; // região do mapa de altura
export const GL=`
precision highp float; precision highp sampler2DArray;
uniform float uT,uFD,uFH,uCloud,uStar,uSh,uClip,uRefOn,uDry,uWind,uSwell,uMist,uDisk;
uniform vec3 uSun,uSunC,uTop,uHor,uAU,uAD,uFog,uGlow; uniform vec4 uFire[4]; uniform vec3 uFireC[4];
uniform sampler2D uSM,uNoise,uWater,uCloudT,uFoam,uHT,uRef; uniform mat4 uSMat; uniform vec2 uRes;
float sat(float x){return clamp(x,0.,1.);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float hgt(vec2 xz){return texture(uHT,(xz-vec2(${R.x0}.,${R.z0}.))/vec2(${R.x1-R.x0}.,${R.z1-R.z0}.)).r;}
float shadow(vec3 P,vec3 N){ if(uSh<.01) return 1.; vec4 s=uSMat*vec4(P+N*.06,1.); vec3 c=s.xyz*.5+.5; if(c.x<.0||c.x>1.||c.y<0.||c.y>1.||c.z>1.) return 1.;
 float r=h21(gl_FragCoord.xy)*6.283; mat2 m=mat2(cos(r),sin(r),-sin(r),cos(r)); float o=0.; const float e=1.4/2048.;
 o+=step(c.z-.0009,texture(uSM,c.xy+m*vec2(e,0.)).r); o+=step(c.z-.0009,texture(uSM,c.xy+m*vec2(-e*.6,e)).r); o+=step(c.z-.0009,texture(uSM,c.xy+m*vec2(-e*.5,-e*1.1)).r); o+=step(c.z-.0009,texture(uSM,c.xy).r);
 vec2 q=abs(c.xy-.5)*2.; return mix(1.,mix(o*.25,1.,smoothstep(.85,1.,max(q.x,q.y))),uSh); }
vec3 fires(vec3 P,vec3 N,float wrap){ vec3 a=vec3(0.); for(int i=0;i<4;i++){ if(uFire[i].y<-900.) continue; vec3 d=uFire[i].xyz-P; float l2=dot(d,d); a+=uFireC[i]*(max(dot(N,d)/sqrt(l2)+wrap,0.)/(1.+wrap))/(1.+l2*uFire[i].w);} return a;}
vec3 lit(vec3 al,vec3 N,vec3 P,float ao,float sh,float tr){ float d=dot(N,uSun); return al*(uSunC*(max(d,0.)+tr*max(-d,0.))*sh+mix(uAD,uAU,N.y*.5+.5)*ao+fires(P,N,.15)); }
vec3 skyc(vec3 d,float cl){ float y=max(d.y,0.); float s=max(dot(d,uSun),0.); vec3 c=mix(uHor,uTop,1.-exp(-y*3.6)); c+=uGlow*(pow(s,6.)*.35+pow(s,48.)*.6)*(1.-.5*y);
 if(cl>.0){ vec2 q=d.xz/(d.y+.14); float a=texture(uCloudT,q*.055+uT*.0012).r, b=texture(uCloudT,q*.16-uT*.002).b; float w=texture(uCloudT,q*vec2(.03,.05)+.3+uT*.0007).g;
  float m=smoothstep(.62-uCloud*.35,.95-uCloud*.25,a*.8+b*.25)*smoothstep(.0,.16,d.y); float ed=texture(uCloudT,(q+uSun.xz*.35)*.055+uT*.0012).r;
  vec3 cc=mix(uHor*1.05+uSunC*.1,uAU*.9,sat((a+ed-1.05)*1.6))+uGlow*pow(s,5.)*.7+uSunC*.12*sat(1.4-ed*1.5); c=mix(c,cc,m*cl*.85); c=mix(c,uHor*1.1+uGlow*.15*s,smoothstep(.55,.95,w)*.3*cl*smoothstep(.02,.25,d.y)*uCloud); }
 return c; }
vec3 fog(vec3 c,vec3 P){ vec3 d=P-cameraPosition; float l=length(d); d/=l; float hh=uFH*d.y; float k=abs(hh*l)<1e-3?l:(1.-exp(-hh*l))/hh; float n=1.; if(uMist>0.) n=mix(1.,texture(uNoise,P.xz*.0045+vec2(uT*.004,0.)).r*2.,.55*uMist);
 float f=1.-exp(-uFD*k*exp(-uFH*max(cameraPosition.y,0.))*n); float s=max(dot(d,uSun),0.); vec3 fc=uFog+uGlow*(pow(s,5.)*.45+pow(s,24.)*.35); return mix(c,fc,sat(f)); }
`;
export function mat(vs,fs,un={},o={}){ return new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:'precision highp sampler2DArray;'+vs,fragmentShader:GL+'layout(location=0) out highp vec4 O;\n'+fs,uniforms:{...U,...un},...o}); }
export const DEPTH=new T.ShaderMaterial({vertexShader:`#include <skinning_pars_vertex>
void main(){vec3 transformed=position;
#include <skinbase_vertex>
#include <skinning_vertex>
 vec4 w=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 w=instanceMatrix*w;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*w;}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:T.DoubleSide});
// material genérico para objetos sólidos
export function solid(body,un={},o={}){ return mat(`out vec3 P,Nn,L0,Cc; out vec2 Uv; 
#ifdef PART
attribute float part; attribute vec3 bind; out float Pt; out vec3 Bd;
#endif
#include <skinning_pars_vertex>
void main(){ vec3 transformed=position; vec3 objectNormal=normal; Uv=uv; L0=position; Cc=vec3(1.);
#ifdef USE_COLOR
 Cc=color;
#endif
#ifdef PART
 Pt=part; Bd=position;
#endif
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
 vec4 w=vec4(transformed,1.); vec3 n=objectNormal;
#ifdef USE_INSTANCING
 w=instanceMatrix*w; n=mat3(instanceMatrix)*n; L0.x+=float(gl_InstanceID)*3.7;
#endif
#ifdef USE_INSTANCING_COLOR
 Cc*=instanceColor;
#endif
 w=modelMatrix*w; P=w.xyz; Nn=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*w; }`,
`in vec3 P,Nn,L0,Cc; in vec2 Uv;
#ifdef PART
in float Pt; in vec3 Bd;
#endif
uniform vec3 uCol; uniform float uRough,uSpec,uFade;
void main(){ if(uClip>.5&&P.y<-.05) discard; vec3 N=normalize(Nn); if(!gl_FrontFacing) N=-N; vec3 Vw=normalize(cameraPosition-P); vec3 al=uCol*Cc; float ao=1.,rough=uRough,spec=uSpec,tr=0.; vec3 em=vec3(0.);
${body}
 float sh=shadow(P,N); vec3 c=lit(al,N,P,ao,sh,tr)+em; if(spec>0.){ vec3 H=normalize(uSun+Vw); float g=2./(rough*rough*rough*rough+.001)-2.; float F=.04+.96*pow(1.-max(dot(N,Vw),0.),5.); c+=spec*(uSunC*sh*pow(max(dot(N,H),0.),g)*(g+8.)*.03*max(dot(N,uSun),0.)+skyc(reflect(-Vw,N),0.)*F*(1.-rough)*ao);
  for(int i=0;i<4;i++){ if(uFire[i].y<-900.) continue; vec3 d=uFire[i].xyz-P; float l2=dot(d,d); c+=spec*uFireC[i]*pow(max(dot(N,normalize(normalize(d)+Vw)),0.),g)*(g+8.)*.02/(1.+l2*uFire[i].w);} }
 O=vec4(fog(c,P),uFade); }`,{uCol:{value:C(.5,.5,.5)},uRough:{value:.7},uSpec:{value:0},uFade:{value:1},...un},{side:T.DoubleSide,...o}); }
export const WOODG=`{ float g=texture(uNoise,vec2(L0.x*.9+L0.z*.7,L0.y*.12+Uv.y*.3)).g, g2=texture(uNoise,vec2(L0.x*4.+L0.z*3.,L0.y*.5)).r; al*=.62+.55*g+.3*g2; N=normalize(N+(texture(uNoise,vec2(Uv.x*3.,Uv.y*.6)).rga-.5)*.5); }`;
export const texs={}; const TL=new T.TextureLoader();
export async function tex(n,srgb=false,rep=true){ if(texs[n]) return texs[n]; const t=await TL.loadAsync('/tex/'+n+'.png'); t.colorSpace=T.NoColorSpace; if(rep) t.wrapS=t.wrapT=T.RepeatWrapping; t.generateMipmaps=true; t.minFilter=T.LinearMipmapLinearFilter; t.anisotropy=4; t.premultiplyAlpha=false; return texs[n]=t; }
export const FONT='Escrita';
export function textCanvas(lines,{w=2048,h=512,px=260,lh=1,blur=0,color='#fff',bg=null}={}){ const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'); if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h);} g.fillStyle=color;g.font=`${px}px ${FONT}`;g.textAlign='center';g.textBaseline='middle'; if(blur) g.filter=`blur(${blur}px)`; lines=[].concat(lines); lines.forEach((l,i)=>g.fillText(l,w/2,h/2+(i-(lines.length-1)/2)*px*lh)); return c; }
export function ctex(c){const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;return t;}
