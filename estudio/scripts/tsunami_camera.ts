// Velocidade da câmera por transição (limites: 90 graus/s e 3 m/s; maquete 1 unidade = 2,5 cm).
// uso: npx esbuild scripts/tsunami_camera.ts --bundle --platform=node --outfile=/tmp/c.cjs && node /tmp/c.cjs
import { camera, posDe, TRANS, CORTES, TOTAL } from "../src/video/tsunami-alternativas/linha";
const R: Record<string, number[]> = {};
for(let f=1;f<TOTAL;f++){ if(CORTES.includes(f))continue; const a=camera(f-1),b=camera(f); const p=posDe(a),q=posDe(b); const v=Math.hypot(...p.map((x,i)=>x-q[i]))*60;
 const da=p.map((x,i)=>a.alvo[i]-x),db=q.map((x,i)=>b.alvo[i]-x); const c=(da[0]*db[0]+da[1]*db[1]+da[2]*db[2])/Math.hypot(...da)/Math.hypot(...db); const an=Math.acos(Math.min(1,c))*180/Math.PI*60;
 const t=TRANS.find(t=>f>=t.ini&&f<=t.fim)?.id??"p"; R[t] ??= [0, 0]; R[t][0]=Math.max(R[t][0],v*0.025); R[t][1]=Math.max(R[t][1],an);}
for(const k in R) console.log(k,R[k][0].toFixed(2)+" m/s",R[k][1].toFixed(0)+" graus/s", R[k][0]>3||R[k][1]>90?"<<<":"");

console.log('FREIO', JSON.stringify(TRANS.map((t) => Math.round(100 * Math.min(1, 2.8 / R[t.id][0], 84 / R[t.id][1])) / 100)));
