/// <reference lib="dom" />
// Momentos 3D de vídeo longo no traço nanquim (usar dentro de <CenaEspaco nanquim>): fibra nervosa com pulso
// saltando de nó em nó, fio com raio de luz, régua de tinta que parte ao meio e fila enorme de pessoas-silhueta
// (mais gente no meio, menos nas pontas) com marcador âmbar e derretimento em tinta.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "./lib/estilo";
import { Solido, gradiente, matContorno } from "./nanquim3d";
import type { Vec3 } from "./Planeta3D";

const DEITADO: Vec3 = [0, 0, Math.PI / 2];
const liga = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();

/** fibra nervosa ao longo de +x: axônio fino + bainhas em segmentos; `pulso` = posição (em nós) do sinal âmbar */
export const FibraNanquim: React.FC<{ nos?: number; passo?: number; pulso: number; pos?: Vec3 }> = ({ nos = 24, passo = 2.4, pulso, pos = [0, 0, 0] }) => {
  const g = React.useMemo(() => ({ axonio: new THREE.CylinderGeometry(0.11, 0.11, nos * passo, 12), bainha: new THREE.CapsuleGeometry(0.4, passo - 1.25, 6, 18), no: new THREE.TorusGeometry(0.2, 0.06, 8, 20), luz: new THREE.SphereGeometry(1, 16, 12) }), [nos, passo]);
  return (
    <group position={pos}>
      <Solido geo={g.axonio} cor={N.tintaL} rot={DEITADO} pos={[(nos * passo) / 2, 0, 0]} sombra={false} />
      {Array.from({ length: nos }, (_, k) => {
        const perto = Math.max(0, 1 - Math.abs(pulso - (k + 0.5)) * 1.3);
        return <Solido key={k} geo={g.bainha} cor={liga(N.papelS, N.ocreL, perto * 0.7)} contorno={0.035} rot={DEITADO} pos={[(k + 0.5) * passo, 0, 0]} sombra={false} />;
      })}
      {Array.from({ length: nos + 1 }, (_, k) => {
        const a = Math.max(0, 1 - Math.abs(pulso - k) * 1.5);
        return (
          <group key={k} position={[k * passo, 0, 0]}>
            <Solido geo={g.no} cor={liga(N.tintaL, N.ocre, a)} rot={[0, Math.PI / 2, 0]} sombra={false} />
            {a > 0.02 ? <><Solido geo={g.luz} cor={N.ocre} basico opacidade={0.45 * a} esc={0.5 + 0.55 * a} sombra={false} /><Solido geo={g.luz} cor={N.ocreL} basico esc={0.16 + 0.2 * a} sombra={false} /></> : null}
          </group>
        );
      })}
    </group>
  );
};
/** fio (cobre) ao longo de +x; `raio` = posição x da cabeça do raio de luz (null = sem raio); `rastro` 0..1 = brilho que fica */
export const FioNanquim: React.FC<{ comprimento?: number; pos?: Vec3; raio?: number | null; rastro?: number }> = ({ comprimento = 60, pos = [0, 0, 0], raio = null, rastro = 0 }) => {
  const g = React.useMemo(() => ({ fio: new THREE.CylinderGeometry(0.09, 0.09, comprimento, 10), capa: new THREE.CylinderGeometry(0.19, 0.19, comprimento, 12), luz: new THREE.CapsuleGeometry(0.2, 5, 6, 12) }), [comprimento]);
  return (
    <group position={pos}>
      <Solido geo={g.fio} cor="#C9A877" contorno={0.03} rot={DEITADO} pos={[comprimento / 2, 0, 0]} sombra={false} />
      {rastro > 0.01 ? <Solido geo={g.capa} cor={N.ocreL} basico opacidade={0.75 * rastro} rot={DEITADO} pos={[comprimento / 2, 0, 0]} sombra={false} /> : null}
      {raio !== null ? <Solido geo={g.luz} cor="#FFF3CF" basico rot={DEITADO} pos={[raio, 0, 0]} sombra={false} /> : null}
    </group>
  );
};
/** régua de tinta (6 de comprimento) com marcas claras; `quebra` 0..1 parte ao meio (as metades caem e giram, lascas voam) */
export const ReguaNanquim: React.FC<{ quebra?: number; pos?: Vec3; rot?: Vec3; esc?: number }> = ({ quebra = 0, pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => {
  const g = React.useMemo(() => ({ meia: new THREE.BoxGeometry(3, 0.72, 0.09), marca: new THREE.BoxGeometry(0.035, 1, 0.02), lasca: new THREE.TetrahedronGeometry(0.11) }), []);
  const q = Math.min(1, Math.max(0, quebra));
  const metade = (l: -1 | 1) => (
    <group position={[l * 0.22 * q, -0.32 * q * q - (l > 0 ? 0.1 * q : 0), l * 0.15 * q]} rotation={[0.25 * q * l, 0, -l * 0.5 * q]}>
      <Solido geo={g.meia} cor={N.tinta} contorno={0.022} pos={[l * 1.5, 0, 0]} />
      {Array.from({ length: 15 }, (_, k) => <Solido key={k} geo={g.marca} cor={N.papelL} basico pos={[l * (0.1 + k * 0.2), 0.36 - (k % 5 === 0 ? 0.17 : 0.1), 0.05]} esc={[1, k % 5 === 0 ? 0.34 : 0.2, 1]} sombra={false} />)}
    </group>
  );
  return (
    <group position={pos} rotation={rot} scale={esc}>
      {metade(-1)}{metade(1)}
      {q > 0 ? [0, 1, 2, 3, 4, 5].map((k) => { const a = k * 1.05 + 0.4; return <Solido key={k} geo={g.lasca} cor={N.tinta} pos={[Math.cos(a) * q * 1.3, Math.sin(a) * q * 1.1 - q * q * 0.9, Math.sin(a * 2) * q * 0.6]} rot={[q * 5 + k, q * 3, k]} esc={1 - 0.5 * q} sombra={false} />; }) : null}
    </group>
  );
};

const mulberry = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** z de um ponto u (0 = começo, 1 = fim) da fila */
export const zDaFila = (u: number, comprimento = 300) => -u * comprimento;
/** fila enorme de pessoas-silhueta ao longo de −z: larga no meio, rala nas pontas; `some` 0..1 derrete em tinta
 *  (do fim para o começo); `marcador` = u do marcador âmbar (null = sem); `tempo` = quadro (a fila respira) */
export const FilaNanquim: React.FC<{ comprimento?: number; fileiras?: number; some?: number; marcador?: number | null; tempo?: number; alturaMarcador?: number }> = ({ comprimento = 300, fileiras = 210, some = 0, marcador = null, tempo = 0, alturaMarcador = 3.4 }) => {
  const gente = React.useMemo(() => {
    const r = mulberry(77), out: { x: number; z: number; a: number; s: number; u: number }[] = [];
    for (let i = 0; i < fileiras; i++) {
      const u = i / (fileiras - 1), larg = Math.max(1, Math.round(12 * Math.exp(-(((u - 0.5) / 0.2) ** 2) / 2)));
      for (let j = 0; j < larg; j++) out.push({ x: (j - (larg - 1) / 2) * 1.25 + (r() - 0.5) * 0.5, z: zDaFila(u, comprimento) + (r() - 0.5) * 0.7, a: r(), s: 0.88 + r() * 0.26, u });
    }
    return out;
  }, [comprimento, fileiras]);
  const g = React.useMemo(() => ({ corpo: new THREE.CylinderGeometry(0.2, 0.31, 1.3, 8).translate(0, 0.65, 0), cabeca: new THREE.SphereGeometry(0.25, 10, 8), chao: new THREE.PlaneGeometry(6000, 6000), seta: new THREE.ConeGeometry(0.62, 1.3, 4), haste: new THREE.CylinderGeometry(0.2, 0.2, 1.3, 8) }), []);
  const corpos = React.useRef<THREE.InstancedMesh>(null), cabecas = React.useRef<THREE.InstancedMesh>(null);
  const casca = React.useMemo(() => matContorno(0.06), []);
  React.useLayoutEffect(() => {
    const o = new THREE.Object3D();
    gente.forEach((p, i) => {
      const m = Math.min(1, Math.max(0, some * 1.7 - (1 - p.u) * 0.5 - p.a * 0.2)), resp = 1 + 0.025 * Math.sin(tempo / 9 + p.a * 20);
      o.position.set(p.x, 0, p.z + m * 1.6); o.rotation.set(0, 0, 0); o.scale.set(p.s * (1 + 1.3 * m), p.s * resp * (1 - 0.96 * m), p.s * (1 + 5 * m)); o.updateMatrix(); corpos.current?.setMatrixAt(i, o.matrix);
      o.position.set(p.x, p.s * resp * 1.58 * (1 - m), p.z + m * 0.8); o.scale.setScalar(p.s * (1 - m)); o.updateMatrix(); cabecas.current?.setMatrixAt(i, o.matrix);
    });
    if (corpos.current) corpos.current.instanceMatrix.needsUpdate = true;
    if (cabecas.current) cabecas.current.instanceMatrix.needsUpdate = true;
  });
  const zm = marcador === null ? 0 : zDaFila(marcador, comprimento), sobe = Math.sin(tempo / 7) * 0.18;
  return (
    <group>
      <mesh geometry={g.chao} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><meshBasicMaterial color={N.papel} /></mesh>
      <instancedMesh ref={corpos} args={[g.corpo, undefined, gente.length]} frustumCulled={false}><meshToonMaterial color={N.tinta} gradientMap={gradiente()} /></instancedMesh>
      <instancedMesh ref={cabecas} args={[g.cabeca, undefined, gente.length]} frustumCulled={false}><meshToonMaterial color={N.tinta} gradientMap={gradiente()} /></instancedMesh>
      {marcador !== null ? (
        <group position={[0, alturaMarcador + sobe, zm]}>
          <mesh geometry={g.seta} rotation={[Math.PI, Math.PI / 4, 0]}><meshBasicMaterial color={N.ocre} /></mesh><mesh geometry={g.seta} rotation={[Math.PI, Math.PI / 4, 0]} material={casca} />
          <mesh geometry={g.haste} position={[0, 1.2, 0]}><meshBasicMaterial color={N.ocre} /></mesh><mesh geometry={g.haste} position={[0, 1.2, 0]} material={casca} />
        </group>
      ) : null}
    </group>
  );
};
