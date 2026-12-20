// Teste de enquadramento do cenário da pimenta (apagar depois).
import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { criaCenaPimenta } from "../../../kit/pimenta/cenaPimenta";
import { criaVinheta } from "../../../kit/pimenta/materiais";

type Cam = { pos: [number, number, number]; alvo: [number, number, number]; fov: number };
const CAM0: Cam = { pos: [-0.2, 10.306, 7.688], alvo: [-0.2, 0.85, 0.3], fov: 24 };

const Sync: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  React.useLayoutEffect(() => {
    camera.position.set(...cam.pos);
    camera.lookAt(...cam.alvo);
    camera.fov = cam.fov;
    camera.near = 0.05;
    camera.far = 200;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
  });
  return null;
};

const Cena: React.FC<{ f: number; onBox: (b: number[]) => void }> = ({ f, onBox }) => {
  const cena = useMemo(() => criaCenaPimenta(), []);
  const vin = useMemo(() => criaVinheta(0.5), []);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  cena.atualiza({ tau: f, qtd: 0.6, dens: 1, espiral: 1.6, varre: 0, gota: 0, gotaEscala: 1, giro: 0 });
  React.useLayoutEffect(() => {
    cena.raiz.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(cena.heroi.grupo);
    const pts: THREE.Vector3[] = [];
    cena.heroi.grupo.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh) return;
      const p = m.geometry.getAttribute("position");
      for (let i = 0; i < p.count; i += 7) pts.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld));
    });
    void b;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { const q = p.clone().project(camera); const x = (q.x * 0.5 + 0.5) * 1080; const y = (1 - (q.y * 0.5 + 0.5)) * 1920; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    onBox([x0, y0, x1, y1]);
  });
  return (
    <>
      <primitive object={cena.raiz} />
      <primitive object={vin.mesh} />
    </>
  );
};

export const TesteCena: React.FC = () => {
  const f = useCurrentFrame();
  const [box, setBox] = React.useState<number[]>([0, 0, 0, 0]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ThreeCanvas width={1080} height={1920} flat gl={{ antialias: true }} camera={{ fov: 24, near: 0.05, far: 200 }}>
        <Sync cam={CAM0} />
        <Cena f={f} onBox={(b) => { if (Math.abs(b[0] - box[0]) > 0.5 || Math.abs(b[3] - box[3]) > 0.5) setBox(b); }} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: box[0], top: box[1], width: box[2] - box[0], height: box[3] - box[1], border: "3px dashed #0f0" }} />
      <div style={{ position: "absolute", left: 20, top: 1700, color: "#0f0", fontSize: 40, fontFamily: "monospace" }}>
        {`bbox x ${box[0].toFixed(0)}-${box[2].toFixed(0)} y ${box[1].toFixed(0)}-${box[3].toFixed(0)} h=${(box[3] - box[1]).toFixed(0)} cy=${((box[1] + box[3]) / 2).toFixed(0)}`}
      </div>
      <div style={{ position: "absolute", left: 135, top: 270, width: 810, height: 250, border: "3px solid rgba(255,255,255,0.5)" }} />
    </AbsoluteFill>
  );
};
