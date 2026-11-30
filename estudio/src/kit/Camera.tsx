// Movimento de câmera: o mesmo cálculo serve para 3D (dentro do ThreeCanvas/CenaEspaco) e 2D (wrapper com filhos).
// <Camera ...>filhos</Camera> → 2D (scale/translate). <Camera ... /> sem filhos → 3D (mexe na câmera do ThreeCanvas).
import React from "react";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_IN_OUT, EASE_OUT_EXPO, SPRING_SUAVE } from "./lib/estilo";

export type Movimento = "dolly-in" | "dolly-out" | "orbita" | "zoom-punch" | "tremor" | "parado-vivo";

export type CameraProps = {
  movimento: Movimento;
  /** início em segundos (tire do voice.json via lib/voz.ts) */
  inicio?: number;
  /** duração em segundos */
  duracao?: number;
  /** 1 = padrão; escala a força do movimento */
  intensidade?: number;
  /** 3D: posição base da câmera (z) e alvo */
  distancia?: number;
  children?: React.ReactNode;
};

export type EstadoCamera = { escala: number; dx: number; dy: number; giro: number };

export const PUNCH_FRAMES = 4; // 1 → 1,12 em 4 frames

/** estado da câmera no frame (escala ≥ 1 = mais perto; dx/dy em px de 1080; giro em rad, para órbita) */
export const calcularCamera = (frame: number, fps: number, p: Omit<CameraProps, "children">): EstadoCamera => {
  const { movimento, inicio = 0, duracao = 2, intensidade = 1 } = p;
  const f0 = Math.round(inicio * fps);
  const nf = Math.max(1, Math.round(duracao * fps));
  const rel = frame - f0;
  const sp = spring({ frame: rel, fps, config: SPRING_SUAVE, durationInFrames: nf });
  const base: EstadoCamera = { escala: 1, dx: 0, dy: 0, giro: 0 };
  switch (movimento) {
    case "dolly-in":
      return { ...base, escala: 1 + 0.25 * intensidade * sp };
    case "dolly-out":
      return { ...base, escala: 1 + 0.25 * intensidade * (1 - sp) };
    case "orbita":
      return { ...base, giro: 0.6 * intensidade * sp, dx: -60 * intensidade * sp };
    case "zoom-punch": {
      const sobe = interpolate(rel, [0, PUNCH_FRAMES], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT_EXPO });
      const desce = interpolate(rel, [PUNCH_FRAMES, Math.max(PUNCH_FRAMES + 1, nf)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT_EXPO });
      return { ...base, escala: 1 + 0.12 * intensidade * sobe * (1 - desce) };
    }
    case "tremor": {
      if (rel < 0 || rel > nf) return base;
      const decai = 1 - EASE_OUT_EXPO(rel / nf);
      const a = 14 * intensidade * decai;
      return { ...base, dx: (random(`tx${frame}`) * 2 - 1) * a, dy: (random(`ty${frame}`) * 2 - 1) * a, escala: 1 + 0.01 * intensidade * decai };
    }
    case "parado-vivo":
      return { ...base, escala: interpolate(rel, [0, nf], [1, 1 + 0.03 * intensidade], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT }) };
  }
};

const Camera2D: React.FC<CameraProps> = ({ children, ...p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = calcularCamera(frame, fps, p);
  return (
    <AbsoluteFill style={{ scale: String(c.escala), translate: `${c.dx}px ${c.dy}px`, rotate: `${c.giro * 0.05}rad` }}>{children}</AbsoluteFill>
  );
};

/** 3D: deve estar dentro do ThreeCanvas (o <CenaEspaco camera={...}> já monta). Unidades: 1080 px ≈ largura visível em z=distancia */
export const Camera3D: React.FC<Omit<CameraProps, "children">> = (p) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const camera = useThree((s) => s.camera);
  const c = calcularCamera(frame, fps, p);
  const dist = p.distancia ?? 10;
  React.useLayoutEffect(() => {
    const persp = camera as THREE_PerspectiveLike;
    const larguraMundo = 2 * dist * Math.tan(((persp.fov ?? 30) * Math.PI) / 360) * (persp.aspect ?? width / 1920);
    const px = larguraMundo / width; // mundo por pixel
    const r = dist / c.escala;
    // imagem desloca +dx/+dy px → câmera vai no sentido oposto em x e no mesmo em y (y do mundo aponta para cima)
    camera.position.set(Math.sin(c.giro) * r - c.dx * px, c.dy * px, Math.cos(c.giro) * r);
    camera.lookAt(-c.dx * px, c.dy * px, 0);
    camera.updateProjectionMatrix();
  });
  return null;
};
type THREE_PerspectiveLike = { fov?: number; aspect?: number };

export const Camera: React.FC<CameraProps> = (p) => (p.children !== undefined ? <Camera2D {...p} /> : <Camera3D {...p} />);
