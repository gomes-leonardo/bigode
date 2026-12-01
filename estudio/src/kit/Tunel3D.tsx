// Túnel 3D (usar dentro de <CenaEspaco>/<ThreeCanvas>). Três modos:
//  "corte":   túnel reto atravessando a face de um <Planeta3D corte> (eixo y, de +raio a −raio), com `aceso` 0..1
//             acendendo de cima para baixo.
//  "interno": câmera DENTRO do túnel olhando para o fundo (eixo z); paredes de rocha e anéis passam conforme `avanco`
//             (unidades percorridas, calcule por frame). Neblina escura dá profundidade.
//  "boca":    boca de buraco com profundidade real (cilindro escurecendo para dentro + borda), inclinada para a câmera.
import React from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { texturaRocha } from "./lib/texturas";
import type { Vec3 } from "./Planeta3D";

export type Tunel3DProps = {
  modo: "corte" | "interno" | "boca";
  /** corte: raio do planeta; interno/boca: raio do túnel */
  raio?: number;
  /** corte: 0..1, quanto do túnel já acendeu (de cima para baixo) */
  aceso?: number;
  /** corte: cor da luz do túnel aceso */
  corLuz?: string;
  /** interno: distância percorrida (unidades do mundo) — move paredes e anéis */
  avanco?: number;
  /** interno: comprimento visível; boca: profundidade */
  comprimento?: number;
  /** boca: inclinação para a câmera (rad; 0 = de lado, π/2 = vista de cima) */
  inclinacao?: number;
  /** boca: cor da borda (terra, rocha) */
  corBorda?: string;
  posicao?: Vec3;
};

const Corte: React.FC<Required<Pick<Tunel3DProps, "raio" | "aceso" | "corLuz">>> = ({ raio, aceso, corLuz }) => {
  const larg = raio * 0.05;
  const alturaAcesa = 2 * raio * Math.min(1, Math.max(0, aceso));
  return (
    <group position={[0, 0, 0.02]}>
      <mesh>
        <boxGeometry args={[larg, raio * 2.02, 0.02]} />
        <meshStandardMaterial color="#120E0B" roughness={1} />
      </mesh>
      {alturaAcesa > 0 ? (
        <mesh position={[0, raio - alturaAcesa / 2, 0.012]}>
          <boxGeometry args={[larg * 0.55, alturaAcesa, 0.01]} />
          <meshStandardMaterial color={corLuz} emissive={corLuz} emissiveIntensity={1.4} />
        </mesh>
      ) : null}
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, s * raio, 0.015]}>
          <circleGeometry args={[larg * 1.3, 32]} />
          <meshStandardMaterial color="#120E0B" />
        </mesh>
      ))}
    </group>
  );
};

const Interno: React.FC<{ raio: number; avanco: number; comprimento: number }> = ({ raio, avanco, comprimento }) => {
  const tex = React.useMemo(() => {
    const t = texturaRocha();
    t.repeat.set(4, comprimento / (raio * 2.5));
    return t;
  }, [raio, comprimento]);
  tex.offset.y = (avanco / (raio * 2.5)) % 1;
  const scene = useThree((st) => st.scene);
  React.useLayoutEffect(() => {
    scene.fog = new THREE.Fog("#050403", raio * 0.5, comprimento * 0.45);
    return () => {
      scene.fog = null;
    };
  }, [scene, raio, comprimento]);
  const passo = raio * 3;
  const nAneis = Math.ceil(comprimento / passo);
  return (
    <group>
      <pointLight position={[0, 0, 9]} intensity={60} distance={comprimento} decay={1.6} color="#FFE9CF" />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 12 - comprimento / 2]}>
        <cylinderGeometry args={[raio, raio, comprimento, 48, 1, true]} />
        <meshStandardMaterial map={tex} side={THREE.BackSide} roughness={1} metalness={0} />
      </mesh>
      {Array.from({ length: nAneis }, (_, k) => {
        const z = 12 - ((((k * passo + avanco) % comprimento) + comprimento) % comprimento);
        return (
          <mesh key={k} position={[0, 0, z]}>
            <torusGeometry args={[raio * 0.98, raio * 0.06, 8, 48]} />
            <meshStandardMaterial color="#2C231C" roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
};

const Boca: React.FC<{ raio: number; comprimento: number; inclinacao: number; corBorda: string }> = ({ raio, comprimento, inclinacao, corBorda }) => {
  const geo = React.useMemo(() => {
    const g = new THREE.CylinderGeometry(raio, raio * 0.92, comprimento, 64, 12, true);
    // escurece para dentro: perto da borda clara, fundo preto (cor por vértice)
    const pos = g.attributes.position, cores = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const v = Math.pow((pos.getY(i) + comprimento / 2) / comprimento, 2.2);
      cores[i * 3] = cores[i * 3 + 1] = cores[i * 3 + 2] = v;
    }
    g.setAttribute("color", new THREE.BufferAttribute(cores, 3));
    return g;
  }, [raio, comprimento]);
  const tex = React.useMemo(() => {
    const t = texturaRocha(23);
    t.repeat.set(3, 2);
    return t;
  }, []);
  // chão invisível com furo: só escreve profundidade, esconde o cilindro fora da boca (o chão 2D atrás aparece)
  const chao = React.useMemo(() => {
    const f = new THREE.Shape();
    f.moveTo(-60, -60); f.lineTo(60, -60); f.lineTo(60, 60); f.lineTo(-60, 60); f.lineTo(-60, -60);
    const furo = new THREE.Path();
    furo.absarc(0, 0, raio * 1.0, 0, Math.PI * 2, true);
    f.holes.push(furo);
    return new THREE.ShapeGeometry(f, 64);
  }, [raio]);
  return (
    <group rotation={[inclinacao, 0, 0]}>
      <mesh geometry={chao} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-10}>
        <meshBasicMaterial colorWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo} position={[0, -comprimento / 2, 0]}>
        <meshStandardMaterial map={tex} vertexColors side={THREE.BackSide} roughness={1} metalness={0} />
      </mesh>
      <mesh position={[0, -comprimento * 0.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[raio, 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[raio * 1.04, raio * 0.09, 12, 64]} />
        <meshStandardMaterial color={corBorda} roughness={1} metalness={0} />
      </mesh>
    </group>
  );
};

export const Tunel3D: React.FC<Tunel3DProps> = ({ modo, raio, aceso = 0, corLuz = "#FFFFFF", avanco = 0, comprimento, inclinacao = 1.15, corBorda = "#6B4E36", posicao = [0, 0, 0] }) => (
  <group position={posicao}>
    {modo === "corte" ? <Corte raio={raio ?? 2} aceso={aceso} corLuz={corLuz} /> : null}
    {modo === "interno" ? <Interno raio={raio ?? 2.4} avanco={avanco} comprimento={comprimento ?? 120} /> : null}
    {modo === "boca" ? <Boca raio={raio ?? 1} comprimento={comprimento ?? 3} inclinacao={inclinacao} corBorda={corBorda} /> : null}
  </group>
);
