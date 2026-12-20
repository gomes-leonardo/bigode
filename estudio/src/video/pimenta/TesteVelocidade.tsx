// Teste de custo de render (apagar depois): vidro com transmissão, clearcoat, 600 partículas, 1080x1920 a 60 fps.
import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const Env: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useMemo(() => {
    const s = new THREE.Scene();
    s.background = new THREE.Color("#050505");
    const add = (w: number, h: number, pos: [number, number, number], c: string, i: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
      m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
    };
    add(6, 1.2, [-4, 5, 3], "#fff2e0", 6);
    add(1, 8, [5, 1, -3], "#bcd8ff", 3);
    add(8, 0.6, [0, -3, 5], "#ffd8b0", 1.5);
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(s, 0.02);
    scene.environment = rt.texture;
  }, [gl, scene]);
  return null;
};

const Particulas: React.FC<{ f: number }> = ({ f }) => {
  const n = 600;
  const { geo, mat } = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const seed = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) seed[i] = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
    g.instanceCount = n;
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 } },
      vertexShader: `attribute vec4 aSeed; uniform float uT; varying vec2 vUv; varying float vA;
        void main(){ vUv = position.xy; float ph = fract(aSeed.x + uT*0.2);
          vec3 c = vec3((aSeed.y-0.5)*2.0 + sin(ph*6.28+aSeed.z*6.0)*0.4, ph*4.0-1.0, (aSeed.z-0.5)*1.5);
          vA = sin(ph*3.14159)*0.25; float s = 0.25 + aSeed.w*0.5;
          vec4 mv = modelViewMatrix * vec4(c,1.0); mv.xy += position.xy*s; gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `varying vec2 vUv; varying float vA; void main(){ float d = length(vUv); float a = smoothstep(1.0,0.0,d); a*=a; gl_FragColor = vec4(vec3(1.0,0.42,0.16)*a*vA, 1.0); }`,
    });
    return { geo: g, mat: m };
  }, []);
  mat.uniforms.uT.value = f / 60;
  return <mesh geometry={geo} material={mat} frustumCulled={false} />;
};

export const TesteVelocidade: React.FC<{ transmissao: boolean }> = ({ transmissao }) => {
  const f = useCurrentFrame();
  const tubo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-2, -0.5, 0), new THREE.Vector3(-0.5, 0.2, 0.3), new THREE.Vector3(1, -0.2, 0), new THREE.Vector3(2.2, -0.8, -0.2)]);
    return new THREE.TubeGeometry(curve, 240, 0.45, 72, false);
  }, []);
  return (
    <AbsoluteFill style={{ backgroundColor: "#14110F" }}>
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ fov: 30, position: [0, 0.5, 9] }}>
        <Env />
        <ambientLight intensity={0.1} />
        <directionalLight position={[-3, 5, 4]} intensity={2.5} color="#ffe2c0" />
        <directionalLight position={[3, 1, -4]} intensity={1.5} color="#9fc6ff" />
        <mesh geometry={tubo} rotation={[0, f * 0.002, 0]}>
          <meshPhysicalMaterial color="#D7261E" roughness={0.3} clearcoat={1} clearcoatRoughness={0.05} />
        </mesh>
        <mesh position={[0, 1.8, 0]}>
          <sphereGeometry args={[0.9, 96, 64]} />
          {transmissao ? <meshPhysicalMaterial color="#BFD7EA" transmission={1} thickness={1.2} roughness={0.25} ior={1.4} clearcoat={1} /> : <meshPhysicalMaterial color="#BFD7EA" transparent opacity={0.5} roughness={0.25} clearcoat={1} />}
        </mesh>
        <Particulas f={f} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
