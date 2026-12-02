// Fundo de espaço (estrelas fixas com seed, leve parallax) + ThreeCanvas com luz direcional, ambiente fraca e sombra.
// REGRA: frame 0 e revelação de vídeo de espaço = <CenaEspaco> + <Planeta3D>, nunca círculo SVG chapado.
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera3D, calcularCamera, type CameraProps } from "./Camera";
import { CameraLivre3D, type Cam } from "./nanquim3d";
import { DIRECAO_LUZ_PADRAO, type Vec3 } from "./Planeta3D";
import { PALETA } from "./lib/estilo";

export type CenaEspacoProps = {
  /** filhos 3D (Planeta3D, meshes...) */
  children?: React.ReactNode;
  /** camada 2D por cima do 3D (cronômetro, gancho, legenda, personagem) */
  camada2D?: React.ReactNode;
  /** camada 2D entre as estrelas e o 3D (ex.: braço de balança atrás das esferas) */
  fundo2D?: React.ReactNode;
  /** direção de onde vem a luz (do Sol) */
  direcaoLuz?: Vec3;
  intensidadeLuz?: number;
  luzAmbiente?: number;
  /** movimento de câmera 3D (mesmas props de <Camera>) */
  camera?: Omit<CameraProps, "children">;
  estrelas?: number;
  seed?: string;
  /** px por segundo de deriva das estrelas (parallax) */
  parallax?: number;
  fundo?: string;
  /** estilo nanquim: sem tone mapping (cores da paleta exatas) e luz dura para o material toon (ver nanquim3d.tsx) */
  nanquim?: boolean;
  /** câmera livre (pos/alvo/fov/rolagem), no lugar de `camera`; a mesma `Cam` serve para projetar() sprites 2D */
  cam?: Cam;
  /** ponto que a luz direcional (e a sombra) acompanha */
  alvoLuz?: Vec3;
  /** modo nanquim: multiplicadores (× π) da luz ambiente e da direta; padrão 0,25 e 0,85 (o do material toon) */
  ambNq?: number;
  luzNq?: number;
};

const LuzDura: React.FC<{ pos: Vec3; alvo: Vec3; intensidade: number }> = ({ pos, alvo, intensidade }) => {
  const ref = React.useRef<THREE.DirectionalLight>(null);
  React.useLayoutEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.target.position.set(...alvo);
    l.target.updateMatrixWorld();
  });
  return (
    <directionalLight ref={ref} position={pos} intensity={intensidade} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-camera-near={1} shadow-camera-far={90} shadow-bias={-0.0006} shadow-normalBias={0.02} />
  );
};

const Estrelas: React.FC<{ n: number; seed: string; parallax: number; escala: number }> = ({ n, seed, parallax, escala }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const lista = React.useMemo(
    () =>
      Array.from({ length: n }, (_, i) => ({
        x: random(`${seed}x${i}`) * width,
        y: random(`${seed}y${i}`) * height,
        z: 0.2 + random(`${seed}z${i}`) * 0.8, // profundidade: perto = maior e mais rápida
        fase: random(`${seed}f${i}`) * Math.PI * 2,
      })),
    [n, seed, width, height],
  );
  return (
    <svg width={width} height={height} style={{ position: "absolute", scale: String(escala) }}>
      {lista.map((s, i) => {
        const x = (((s.x - t * parallax * s.z) % width) + width) % width;
        const brilho = 0.45 + 0.4 * s.z + 0.15 * Math.sin(t * 2 + s.fase);
        return <circle key={i} cx={x} cy={s.y} r={0.6 + s.z * 1.9} fill="#FFFFFF" opacity={Math.min(1, brilho)} />;
      })}
    </svg>
  );
};

export const CenaEspaco: React.FC<CenaEspacoProps> = ({
  children,
  camada2D,
  fundo2D,
  direcaoLuz = DIRECAO_LUZ_PADRAO,
  intensidadeLuz = 3.2,
  luzAmbiente = 0.06,
  camera,
  estrelas = 260,
  seed = "ceu",
  parallax = 6,
  fundo = PALETA.fundo,
  nanquim = false,
  cam,
  alvoLuz = [0, 0, 0],
  ambNq = 0.25,
  luzNq = 0.85,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const escalaCeu = camera ? 1 + (calcularCamera(frame, fps, camera).escala - 1) * 0.15 : 1;
  const [lx, ly, lz] = direcaoLuz;
  const norma = Math.hypot(lx, ly, lz) || 1;
  const posLuz: Vec3 = [alvoLuz[0] + (lx / norma) * 30, alvoLuz[1] + (ly / norma) * 30, alvoLuz[2] + (lz / norma) * 30];
  return (
    <AbsoluteFill style={{ backgroundColor: fundo, overflow: "hidden" }}>
      <Estrelas n={estrelas} seed={seed} parallax={parallax} escala={escalaCeu} />
      {fundo2D}
      {children ? (
        <ThreeCanvas width={width} height={height} shadows flat={nanquim} camera={{ position: [0, 0, camera?.distancia ?? 10], fov: 30, near: 0.1, far: 3000 }} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={nanquim ? Math.PI * ambNq : luzAmbiente} />
          {nanquim ? <LuzDura pos={posLuz} alvo={alvoLuz} intensidade={Math.PI * luzNq} /> : null}
          {cam ? <CameraLivre3D cam={cam} /> : null}
          <directionalLight
            visible={!nanquim}
            position={posLuz}
            intensity={intensidadeLuz}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-8}
            shadow-camera-right={8}
            shadow-camera-top={8}
            shadow-camera-bottom={-8}
            shadow-camera-near={1}
            shadow-camera-far={80}
            shadow-bias={-0.0005}
          />
          {camera ? <Camera3D {...camera} /> : null}
          {children}
        </ThreeCanvas>
      ) : null}
      {camada2D}
    </AbsoluteFill>
  );
};
