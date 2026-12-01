// Esfera 3D iluminada de verdade (usar dentro de <CenaEspaco> ou de um <ThreeCanvas> com luz).
// Texturas geradas em código (lib/texturas.ts). Animação presa ao useCurrentFrame().
import React from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { texturaAnel, texturaGenerica, texturaHalo, texturaLua, texturaSaturno, texturaTerra, texturaTerraMapa, type Mapas } from "./lib/texturas";

export type TipoPlaneta = "sol" | "terra" | "lua" | "saturno" | "generico";
export type Vec3 = [number, number, number];

export type Planeta3DProps = {
  tipo: TipoPlaneta;
  /** raio em unidades do mundo (câmera padrão em z=10, fov 30 → raio 2 ≈ 56% da largura) */
  raio?: number;
  /** cor base (genérico) ou tinta do Sol */
  cor?: string;
  /** textura pronta que substitui a procedural */
  textura?: THREE.Texture;
  /** brilho próprio: true/número (intensidade). O Sol é sempre emissivo. */
  emissivo?: boolean | number;
  /** rotação em rad/s (0 = parado) */
  girar?: number;
  posicao?: Vec3;
  /** inclinação do eixo em rad */
  inclinacao?: number;
  seed?: number;
  /** Sol: direção da luz-chave falsa que dá volume à esfera (lado claro × lado escuro). Padrão = luz da cena. */
  direcaoLuz?: Vec3;
  /** Sol: 0 = disco uniforme, 1 = volume forte */
  volume?: number;
  /** Sol: 0 = normal, 1 = superfície e halo brancos (brasa) */
  branco?: number;
  /** terra: continentes de verdade (aproximados) em vez de procedurais; necessário para `marcadores` fazerem sentido */
  mapaReal?: boolean;
  /** rotação absoluta em y (rad), no lugar de `girar`. Use rotacaoParaLongitude(lon) para virar um lugar para a câmera */
  rotacao?: number;
  /** pontos na superfície (lat/lon em graus), giram junto com o planeta */
  marcadores?: Marcador[];
  /** corte transversal: metade de trás da esfera + face do corte (z = 0, virada para a câmera) com as camadas */
  corte?: boolean;
  /** com `corte`: 0 = planeta de cor única por dentro, 1 = camadas (crosta, manto, núcleos) */
  camadas?: number;
};

export type Marcador = { lat: number; lon: number; cor?: string; raio?: number; opacidade?: number; brilho?: number };

/** rotação em y que põe a longitude `lon` virada para a câmera (+z) */
export const rotacaoParaLongitude = (lon: number) => Math.PI / 2 - ((lon + 180) / 360) * Math.PI * 2;
/** posição local (sem rotação) de lat/lon numa esfera de raio r — mesma convenção do SphereGeometry/textura */
export const pontoNaEsfera = (lat: number, lon: number, r: number): Vec3 => {
  const fi = ((lon + 180) / 360) * Math.PI * 2, te = ((90 - lat) * Math.PI) / 180;
  return [-r * Math.cos(fi) * Math.sin(te), r * Math.cos(te), r * Math.sin(fi) * Math.sin(te)];
};
// camadas do corte: [raio relativo externo, cor] (de fora para dentro); cor única quando camadas = 0
export const CAMADAS: [number, string][] = [[1, "#6E5B4C"], [0.975, "#B4532A"], [0.55, "#E08A2E"], [0.19, "#FFE08A"]];
export const COR_UNICA = "#8C705C";

const INCLINACAO: Record<TipoPlaneta, number> = { sol: 0.12, terra: 0.41, lua: 0.12, saturno: 0.47, generico: 0.2 };
export const DIRECAO_LUZ_PADRAO: Vec3 = [-1, 0.55, 0.75];

const VERT = /* glsl */ `
varying vec3 vPos; varying vec3 vNormalW; varying vec3 vNormalV;
void main() {
  vPos = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vNormalV = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG_SOL = /* glsl */ `
uniform float uTempo; uniform vec3 uCorA; uniform vec3 uCorB; uniform vec3 uCorC; uniform vec3 uLuz; uniform float uVolume; uniform float uBranco;
varying vec3 vPos; varying vec3 vNormalW; varying vec3 vNormalV;
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.02; a *= 0.5; } return s; }
void main() {
  vec3 p = normalize(vPos) * 3.0;
  float t = uTempo * 0.25;
  float n = fbm(p + vec3(t, -t * 0.7, t * 0.4));
  float g = fbm(p * 4.0 - vec3(t * 1.6, t, -t));
  float v = clamp(n * 0.8 + g * 0.45 - 0.1, 0.0, 1.0);
  vec3 c = mix(uCorA, uCorB, smoothstep(0.3, 0.62, v));
  c = mix(c, uCorC, smoothstep(0.62, 0.9, v));
  float mu = clamp(dot(normalize(vNormalV), vec3(0.0, 0.0, 1.0)), 0.0, 1.0);
  c *= 0.6 + 0.4 * pow(mu, 0.6);
  float lam = dot(normalize(vNormalW), normalize(uLuz));
  c *= mix(1.0, 0.22 + 0.95 * smoothstep(-0.5, 0.8, lam), uVolume);
  c = mix(c, vec3(1.0, 0.97, 0.92) * (0.75 + 0.25 * v), uBranco);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

const FRAG_ATMOS = /* glsl */ `
uniform vec3 uCor; uniform vec3 uLuz;
varying vec3 vPos; varying vec3 vNormalW; varying vec3 vNormalV;
void main() {
  float fres = pow(1.0 - clamp(dot(normalize(vNormalV), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 3.0);
  float dia = smoothstep(-0.25, 0.6, dot(normalize(vNormalW), normalize(uLuz)));
  gl_FragColor = vec4(uCor * fres * dia * 1.4, fres * dia);
  #include <colorspace_fragment>
}`;

const useTexturas = (tipo: TipoPlaneta, cor: string, seed?: number, mapaReal = false): Mapas | null =>
  React.useMemo(() => {
    switch (tipo) {
      case "terra": return mapaReal ? texturaTerraMapa(seed) : texturaTerra(seed);
      case "lua": return texturaLua(seed);
      case "saturno": return texturaSaturno(seed);
      case "generico": return texturaGenerica(cor, seed);
      default: return null;
    }
  }, [tipo, cor, seed, mapaReal]);

const Sol: React.FC<{ raio: number; cor: string; tempo: number; luz: Vec3; volume: number; segmentos: number; branco: number }> = ({ raio, cor, tempo, luz, volume, segmentos, branco }) => {
  const material = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG_SOL,
        uniforms: {
          uTempo: { value: 0 },
          uCorA: { value: new THREE.Color("#C2410C") },
          uCorB: { value: new THREE.Color(cor) },
          uCorC: { value: new THREE.Color("#FFF6D5") },
          uLuz: { value: new THREE.Vector3() },
          uVolume: { value: 1 },
          uBranco: { value: 0 },
        },
      }),
    [cor],
  );
  material.uniforms.uTempo.value = tempo;
  material.uniforms.uLuz.value.set(...luz).normalize();
  material.uniforms.uVolume.value = volume;
  material.uniforms.uBranco.value = branco;
  const halo = React.useMemo(() => texturaHalo(cor), [cor]);
  const haloBranco = React.useMemo(() => texturaHalo("#FFFFFF"), []);
  const pulso = 1 + 0.025 * Math.sin(tempo * 2.1) + 0.015 * Math.sin(tempo * 5.3);
  return (
    <>
      <mesh material={material}>
        <sphereGeometry args={[raio, segmentos, segmentos]} />
      </mesh>
      <sprite scale={[raio * 4.4 * pulso, raio * 4.4 * pulso, 1]} renderOrder={-1}>
        <spriteMaterial map={branco > 0.5 ? haloBranco : halo} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.75} />
      </sprite>
      {/* ilumina outros corpos da cena a partir do Sol */}
      <pointLight intensity={2.2} decay={0} distance={0} color="#FFE7B8" />
    </>
  );
};

const Anel: React.FC<{ raio: number }> = ({ raio }) => {
  const geo = React.useMemo(() => {
    const ri = raio * 1.25, re = raio * 2.3;
    const g = new THREE.RingGeometry(ri, re, 160, 1);
    const pos = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      uv.setXY(i, (v.length() - ri) / (re - ri), 0.5);
    }
    return g;
  }, [raio]);
  const tex = React.useMemo(() => texturaAnel(), []);
  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <meshStandardMaterial map={tex} transparent alphaTest={0.05} side={THREE.DoubleSide} roughness={1} metalness={0} />
    </mesh>
  );
};

export const Planeta3D: React.FC<Planeta3DProps> = ({
  tipo,
  raio = 2,
  cor,
  textura,
  emissivo,
  girar,
  posicao = [0, 0, 0],
  inclinacao,
  seed,
  direcaoLuz = DIRECAO_LUZ_PADRAO,
  volume = 1,
  branco = 0,
  mapaReal = false,
  rotacao,
  marcadores = [],
  corte = false,
  camadas = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tempo = frame / fps;
  const corBase = cor ?? (tipo === "sol" ? "#FDB813" : "#7C8CA6");
  const mapas = useTexturas(tipo, corBase, seed, mapaReal);
  const atmos = React.useMemo(
    () =>
      tipo === "terra"
        ? new THREE.ShaderMaterial({
            vertexShader: VERT,
            fragmentShader: FRAG_ATMOS,
            uniforms: { uCor: { value: new THREE.Color("#6FB7FF") }, uLuz: { value: new THREE.Vector3(...direcaoLuz).normalize() } },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tipo, direcaoLuz.join(",")],
  );
  const giro = rotacao ?? (girar ?? (tipo === "sol" ? 0.05 : 0.12)) * tempo;
  const meiaEsfera = React.useMemo(() => {
    if (!corte) return null;
    // metade de trás (z <= 0); o u da textura continua o do globo inteiro (0,5 → 1)
    const g = new THREE.SphereGeometry(raio, 128, 96, Math.PI, Math.PI);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 0.5 + 0.5 * uv.getX(i));
    return g;
  }, [corte, raio]);
  const segmentos = 128;
  const intensidadeEmissiva = emissivo === true ? 0.6 : typeof emissivo === "number" ? emissivo : 0;

  if (tipo === "sol") {
    return (
      <group position={posicao}>
        <Sol raio={raio} cor={corBase} tempo={tempo} luz={direcaoLuz} volume={volume} segmentos={segmentos} branco={branco} />
      </group>
    );
  }

  const pontos = marcadores.map((m, i) => {
    const r = m.raio ?? raio * 0.04;
    return (
      <mesh key={`m${i}`} position={pontoNaEsfera(m.lat, m.lon, raio * 1.004)}>
        <sphereGeometry args={[r, 24, 24]} />
        <meshStandardMaterial color={m.cor ?? "#FFFFFF"} emissive={m.cor ?? "#FFFFFF"} emissiveIntensity={m.brilho ?? 0.6} transparent opacity={m.opacidade ?? 1} depthWrite={false} />
      </mesh>
    );
  });

  if (corte && meiaEsfera) {
    const mistura = (cor: string) => new THREE.Color(COR_UNICA).lerp(new THREE.Color(cor), Math.min(1, Math.max(0, camadas)));
    return (
      <group position={posicao}>
        <mesh geometry={meiaEsfera} castShadow receiveShadow>
          <meshStandardMaterial map={textura ?? mapas?.mapa} roughness={0.8} metalness={0} />
        </mesh>
        {CAMADAS.map(([rr, cor], i) => {
          const interno = CAMADAS[i + 1]?.[0] ?? 0;
          return (
            <mesh key={i} position={[0, 0, 0.002 * (i + 1)]} receiveShadow>
              <ringGeometry args={[raio * interno, raio * rr, 160, 1]} />
              <meshStandardMaterial color={mistura(cor)} roughness={0.9} metalness={0} side={THREE.DoubleSide} emissive={i === CAMADAS.length - 1 ? mistura(cor) : "#000000"} emissiveIntensity={i === CAMADAS.length - 1 ? 0.35 * camadas : 0} />
            </mesh>
          );
        })}
      </group>
    );
  }

  return (
    <group position={posicao} rotation={[tipo === "saturno" ? 0.36 : 0, 0, inclinacao ?? INCLINACAO[tipo]]}>
      <mesh rotation={[0, giro, 0]} castShadow receiveShadow>
        <sphereGeometry args={[raio, segmentos, segmentos]} />
        <meshStandardMaterial
          map={textura ?? mapas?.mapa}
          bumpMap={textura ? undefined : mapas?.relevo}
          bumpScale={mapas?.relevo ? 2.5 : 0}
          roughness={tipo === "terra" ? 0.75 : 0.95}
          metalness={0}
          emissive={intensidadeEmissiva ? new THREE.Color(corBase) : undefined}
          emissiveIntensity={intensidadeEmissiva}
        />
      </mesh>
      {mapas?.nuvens ? (
        <mesh rotation={[0, giro * 1.25, 0]} castShadow={false} receiveShadow>
          <sphereGeometry args={[raio * 1.012, segmentos, segmentos]} />
          <meshStandardMaterial map={mapas.nuvens} transparent depthWrite={false} roughness={1} />
        </mesh>
      ) : null}
      {atmos ? (
        <mesh material={atmos}>
          <sphereGeometry args={[raio * 1.05, 64, 64]} />
        </mesh>
      ) : null}
      {tipo === "saturno" ? <Anel raio={raio} /> : null}
      {pontos.length ? <group rotation={[0, giro, 0]}>{pontos}</group> : null}
    </group>
  );
};
