// Cenas do Short "E se você cavasse um buraco até o OUTRO LADO da Terra?". Three.js é o padrão: globo (mapa real),
// corte transversal com camadas, túnel por dentro e bocas de buraco são 3D (kit: CenaEspaco, Planeta3D, Tunel3D,
// Camera). A pessoa (Personagem2D, verde-limão, a cor reservada) é camada 2D SEMPRE no centro exato (540, 960): o
// mundo é que se move por ela. Quintal e mar são 2D com a boca do buraco em 3D. Todas as cenas leem o quadro absoluto.
import React from "react";
import { interpolate, random, spring, useCurrentFrame } from "remotion";
import {
  Camera,
  CenaEspaco,
  EASE_IN_OUT,
  EASE_OUT_EXPO,
  FONTE_KIT,
  PESO_TITULO,
  Personagem2D,
  Planeta3D,
  SPRING_CURTO,
  Tunel3D,
  rotacaoParaLongitude,
  type Pose,
  type Vec3,
} from "../../kit";
import {
  CORTE, FPS, L0, L1, L2, L5, L6, L7, LOOP, QUINTAL, REV, T, T_MEIO, avancoAcelerando, avancoFreando, kmPorSegundo, sDaPessoa, sPendulo,
} from "./tempo";

export const LIMAO = "#B5FF3B"; // cor reservada: só a pessoa
export const CINZA_TEXTO = "#B9BEC9";
const K = 1920 / (2 * 10 * Math.tan(Math.PI / 12)); // px por unidade do mundo em z=0 (câmera z=10, fov 30)
const CX = 540, CY = 960; // centro exato da tela: onde a pessoa fica
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useT = () => useCurrentFrame() / FPS;
const sp = (t: number, t0: number, d = 10) => (t < t0 ? 0 : spring({ frame: Math.round((t - t0) * FPS), fps: FPS, config: SPRING_CURTO, durationInFrames: d }));
const LUZ: Vec3 = [-1, 0.55, 0.75];

/** a pessoa, no centro exato da tela (corpo inteiro: base em CY + metade da altura do recorte) */
export const Pessoa: React.FC<{ pose: Pose; altura?: number; expressao?: "neutro" | "susto" | "riso" | "medo"; giro?: number }> = ({ pose, altura = 380, expressao = "susto", giro = 0 }) => (
  <div style={{ position: "absolute", inset: 0, rotate: `${giro}deg`, transformOrigin: `${CX}px ${CY}px` }}>
    <Personagem2D pose={pose} cor={LIMAO} x={CX} y={CY + (altura * 1.15) / 2} altura={altura} expressao={expressao} />
  </div>
);
/** close do rosto no centro exato (cabeça+tronco ≥ 35% da altura do quadro) */
export const PessoaClose: React.FC<{ pose: Pose; expressao: "neutro" | "susto" | "riso" | "medo" }> = ({ pose, expressao }) => (
  <Personagem2D pose={pose} cor={LIMAO} x={CX} y={CY + 410} altura={820} close larguraClose={52} expressao={expressao} />
);

// ---------- quintal (frame 0 e loop): 2D com a boca do buraco em 3D ----------
const BOCA = { y: 1420, r: 270 };
const Quintal: React.FC<{ t: number; folha?: number }> = ({ t, folha }) => {
  const roupas = [
    { x: 170, c: "#3E6FB0", w: 120 }, { x: 330, c: "#FFFFFF", w: 100 }, { x: 760, c: "#C8423A", w: 110 }, { x: 900, c: "#F0D36B", w: 90 },
  ];
  const vento = Math.sin(t * 2.2) * 4;
  const fy = folha !== undefined && t >= folha ? interpolate(t, [folha, folha + 1.2], [600, 1250], cl) : null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="ceu" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7FBCEB" /><stop offset="1" stopColor="#CFE6F5" /></linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={600} fill="url(#ceu)" />
      <g fill="#FFFFFF" opacity={0.9} transform={`translate(${200 + t * 8} 170)`}><ellipse cx={0} cy={0} rx={110} ry={38} /><circle cx={-40} cy={-20} r={42} /><circle cx={30} cy={-32} r={50} /></g>
      {/* muro caiado com telhas e um pé de manga atrás */}
      <circle cx={880} cy={430} r={170} fill="#2F5D34" /><circle cx={760} cy={470} r={120} fill="#376B3B" />
      <rect x={0} y={560} width={1080} height={640} fill="#D9D6CF" />
      <rect x={0} y={540} width={1080} height={34} fill="#A5462E" />
      {Array.from({ length: 12 }, (_, k) => <rect key={k} x={k * 92} y={600 + ((k * 37) % 5) * 90} width={40} height={14} fill="#CBC7BF" />)}
      <rect x={60} y={720} width={210} height={300} fill="#5C4A3A" stroke="#3A2E25" strokeWidth={8} />
      <rect x={80} y={740} width={170} height={120} fill="#9CC4DE" />
      {/* varal */}
      <path d={`M 40 640 Q 540 ${700 + vento} 1040 640`} stroke="#4A4A4A" strokeWidth={4} fill="none" />
      {roupas.map((r, i) => (
        <rect key={i} x={r.x - r.w / 2} y={660 + Math.sin(t * 2.2 + i) * 3} width={r.w} height={130} rx={10} fill={r.c} stroke="#2B2B2B" strokeWidth={4} transform={`rotate(${vento * 0.6} ${r.x} 660)`} />
      ))}
      {/* chão de terra batida, tufos de grama escura, piso de cimento */}
      <rect x={0} y={1180} width={1080} height={740} fill="#B48D62" />
      <rect x={0} y={1180} width={1080} height={22} fill="#8F6E4B" />
      {Array.from({ length: 14 }, (_, k) => (
        <path key={k} d={`M ${40 + k * 78} ${1240 + (k % 3) * 210} l 10 -34 l 8 30 l 10 -26 l 6 30`} stroke="#4F7A3A" strokeWidth={6} fill="none" />
      ))}
      {fy !== null && <ellipse cx={720 + Math.sin(t * 4) * 40} cy={fy} rx={22} ry={10} fill="#5E8A3A" transform={`rotate(${t * 120} ${720 + Math.sin(t * 4) * 40} ${fy})`} />}
    </svg>
  );
};
const BocaQuintal: React.FC = () => (
  <Tunel3D modo="boca" raio={BOCA.r / K} comprimento={2.4} inclinacao={0.38} corBorda="#7A5838" posicao={[0, (CY - BOCA.y) / K, 0]} />
);
/** monte de terra + pá (na frente da boca) e torrões voando no "cava" */
const Monte: React.FC<{ t: number; torroes?: boolean }> = ({ t, torroes = true }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <path d="M 760 1560 Q 880 1440 1000 1560 Z" fill="#8F6A45" stroke="#5A4030" strokeWidth={6} />
    <g transform="rotate(18 900 1400)">
      <rect x={893} y={1210} width={14} height={230} fill="#7A5A3A" stroke="#3B2B1E" strokeWidth={4} />
      <path d="M 870 1430 L 930 1430 L 925 1500 Q 900 1525 875 1500 Z" fill="#9AA0A8" stroke="#3B3F46" strokeWidth={5} />
    </g>
    {torroes && t >= QUINTAL.cava && t < QUINTAL.cava + 0.9 &&
      Array.from({ length: 10 }, (_, k) => {
        const u = (t - QUINTAL.cava) / 0.9, vx = (random(`tx${k}`) - 0.5) * 700, vy = -500 - 500 * random(`ty${k}`);
        return <circle key={k} cx={CX + vx * u} cy={BOCA.y - 40 + vy * u + 900 * u * u} r={9 + 8 * random(`tr${k}`)} fill="#7A5838" opacity={1 - u} />;
      })}
  </svg>
);
export const CenaQuintal: React.FC<{ gancho: React.ReactNode }> = ({ gancho }) => {
  const t = useT();
  const cam = { movimento: "dolly-in" as const, inicio: 0, duracao: 1.6, intensidade: 0.25 };
  const poeira = t >= QUINTAL.buraco ? Math.max(0, 1 - (t - QUINTAL.buraco) / 0.7) : 0;
  return (
    <CenaEspaco
      estrelas={0}
      luzAmbiente={0.55}
      camera={cam}
      direcaoLuz={LUZ}
      fundo2D={<Camera {...cam}><Quintal t={t} /></Camera>}
      camada2D={
        <>
          <Camera {...cam}>
            <PessoaClose pose="sentado" expressao="susto" />
            <Monte t={t} />
            {poeira > 0 && <svg width={1080} height={1920} style={{ position: "absolute" }}><ellipse cx={CX} cy={BOCA.y - 20} rx={330 * (2 - poeira)} ry={70 * (2 - poeira)} fill="#C9A77E" opacity={0.5 * poeira} /></svg>}
          </Camera>
          {gancho}
        </>
      }
    >
      <BocaQuintal />
    </CenaEspaco>
  );
};
export const CenaLoop: React.FC = () => {
  const t = useT();
  // boca vazia: poeira sobe no "tempo", pedrinhas pulam no "alguém"; no fim a pessoa sobe de relance pela boca e o
  // último quadro a pega no mesmo lugar do close do frame 0 (só aparece acima da boca: sai de dentro do buraco)
  const poeira = t >= LOOP.poeira ? Math.max(0, 1 - (t - LOOP.poeira) / 0.9) : 0;
  const pedras = t >= LOOP.alguem && t < LOOP.alguem + 0.6 ? (t - LOOP.alguem) / 0.6 : -1;
  const passa = t >= LOOP.passa;
  const dy = interpolate(t, [LOOP.passa, LOOP.fim], [1300, 0], { ...cl, easing: EASE_OUT_EXPO });
  return (
    <CenaEspaco
      estrelas={0}
      luzAmbiente={0.55}
      direcaoLuz={LUZ}
      camera={{ movimento: "parado-vivo", inicio: CORTE.loop, duracao: 2, intensidade: 0.3 }}
      fundo2D={<Quintal t={t} folha={LOOP.folha} />}
      camada2D={
        <>
          <Monte t={t} torroes={false} />
          {(poeira > 0 || pedras >= 0) && (
            <svg width={1080} height={1920} style={{ position: "absolute" }}>
              {poeira > 0 && <ellipse cx={CX} cy={BOCA.y - 60 - 120 * (1 - poeira)} rx={240 + 80 * (1 - poeira)} ry={70} fill="#C9A77E" opacity={0.5 * poeira} />}
              {pedras >= 0 &&
                Array.from({ length: 6 }, (_, k) => (
                  <circle key={k} cx={CX - 220 + k * 88} cy={BOCA.y - 70 - 90 * Math.sin(Math.PI * pedras) * (0.6 + 0.4 * random(`pd${k}`))} r={10} fill="#6B4E36" />
                ))}
            </svg>
          )}
          {passa && (
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0px 0px ${1920 - BOCA.y}px 0px)` }}>
              <div style={{ position: "absolute", inset: 0, translate: `0px ${dy}px` }}>
                <PessoaClose pose="sentado" expressao="susto" />
              </div>
            </div>
          )}
        </>
      }
    >
      <BocaQuintal />
    </CenaEspaco>
  );
};

// ---------- corte transversal 3D: o globo anda, a pessoa fica no centro ----------
/** globo cortado com o túnel; o ponto `s` do túnel fica na origem (centro da tela) */
const GloboCortado: React.FC<{ s: number; rgPx: number; camadas?: number; aceso?: number; corLuz?: string }> = ({ s, rgPx, camadas = 1, aceso = 0, corLuz = "#FFFFFF" }) => {
  const RG = rgPx / K;
  return (
    <group position={[0, s * RG, 0]}>
      <Planeta3D tipo="terra" mapaReal corte camadas={camadas} raio={RG} />
      <Tunel3D modo="corte" raio={RG} aceso={aceso} corLuz={corLuz} />
    </group>
  );
};
/** posição na tela de um ponto do túnel (s2) quando a pessoa está em s */
const yTela = (s: number, s2: number, rgPx: number) => CY + (s2 - s) * rgPx;

export const CenaCorte0: React.FC = () => {
  const t = useT();
  const s = sDaPessoa(t);
  const marca = interpolate(t, [L0.lado - 0.3, L0.lado + 0.2], [0, 1], { ...cl, easing: EASE_OUT_EXPO });
  return (
    <CenaEspaco direcaoLuz={LUZ} camera={{ movimento: "dolly-in", inicio: L0.pula, duracao: 1.2, intensidade: 0.4 }} camada2D={<Pessoa pose={t < L0.pula ? "sentado" : "caindo"} altura={300} />}>
      <GloboCortado s={s} rgPx={300} camadas={1} aceso={marca} corLuz="#9AA3B2" />
    </CenaEspaco>
  );
};

// ---------- globo com o mapa: São Paulo → China descartada ----------
const SP = { lat: -23.55, lon: -46.63 }, CHINA = { lat: 35, lon: 103 }, SAIDA = { lat: 23.5, lon: 133.4 }, ILHA = { lat: 25.85, lon: 131.25 };
/** globo de mapa real virando `alvo` para a câmera, um pouco acima do centro (a pessoa fica no centro) */
const GloboMapa: React.FC<{ rgPx: number; lat: number; lon: number; acima?: number; marcadores?: React.ComponentProps<typeof Planeta3D>["marcadores"] }> = ({ rgPx, lat, lon, acima = 0.45, marcadores }) => (
  <group rotation={[((lat * Math.PI) / 180) - acima, 0, 0]}>
    <Planeta3D tipo="terra" mapaReal raio={rgPx / K} inclinacao={0} rotacao={rotacaoParaLongitude(lon)} marcadores={marcadores} />
  </group>
);
export const CenaGlobo1: React.FC = () => {
  const t = useT();
  const g = sp(t, L1.gira, 18);
  const lat = SP.lat + (CHINA.lat - SP.lat) * g, lon = SP.lon + (CHINA.lon - SP.lon) * g;
  const pulsoSP = t >= L1.paulo ? 1 + 0.4 * Math.max(0, Math.sin((t - L1.paulo) * 9)) : 0;
  const acende = interpolate(t, [L1.china - 0.05, L1.china + 0.1], [0, 1], cl);
  const cinza = interpolate(t, [L1.cinza, L1.cinza + 0.25], [0, 1], cl);
  const R = 330 / K;
  return (
    <CenaEspaco direcaoLuz={LUZ} camera={{ movimento: "parado-vivo", inicio: CORTE.globo1, duracao: 2.5 }} camada2D={<Pessoa pose="caindo" altura={220} />}>
      <GloboMapa
        rgPx={330}
        lat={lat}
        lon={lon}
        marcadores={[
          ...(pulsoSP ? [{ lat: SP.lat, lon: SP.lon, raio: R * 0.035 * pulsoSP, cor: "#FFFFFF", brilho: 1 }] : []),
          ...(acende > 0 ? [{ lat: CHINA.lat, lon: CHINA.lon, raio: R * 0.2, cor: cinza > 0.5 ? "#6E737E" : "#FFFFFF", opacidade: 0.55 * acende, brilho: 1.2 * (1 - cinza) }] : []),
        ]}
      />
    </CenaEspaco>
  );
};

// ---------- linha 2: túnel acende até a saída; escala para a saída no mar com a ilha ----------
export const CenaCorte2: React.FC = () => {
  const t = useT();
  const s = sDaPessoa(t);
  const aceso = interpolate(t, [T(2), L2.filipinas], [0, 1], { ...cl, easing: EASE_IN_OUT });
  const marca = sp(t, L2.mar, 8);
  const yS = yTela(s, 1, 260);
  return (
    <CenaEspaco
      direcaoLuz={LUZ}
      camera={{ movimento: "parado-vivo", inicio: CORTE.corte2, duracao: 2 }}
      camada2D={
        <>
          <Pessoa pose="caindo" altura={220} />
          {marca > 0 && (
            <svg width={1080} height={1920} style={{ position: "absolute" }}>
              <circle cx={CX} cy={yS} r={46 * marca} fill="none" stroke="#FFFFFF" strokeWidth={8} />
              <circle cx={CX} cy={yS} r={12} fill="#FFFFFF" />
            </svg>
          )}
        </>
      }
    >
      <GloboCortado s={s} rgPx={260} aceso={aceso} />
    </CenaEspaco>
  );
};
export const CenaZoom2: React.FC = () => {
  const t = useT();
  const ilha = sp(t, L2.ilha, 8);
  const pulso = 1 + 0.35 * Math.max(0, Math.sin((t - L2.japonesa) * 10)) * (t >= L2.japonesa ? 1 : 0);
  const R = 1100 / K;
  return (
    <CenaEspaco direcaoLuz={LUZ} camera={{ movimento: "dolly-in", inicio: CORTE.zoom2, duracao: 1.8, intensidade: 0.4 }} camada2D={<Pessoa pose="caindo" altura={220} />}>
      <GloboMapa
        rgPx={1100}
        lat={SAIDA.lat}
        lon={SAIDA.lon}
        acima={0.26}
        marcadores={[
          { lat: SAIDA.lat, lon: SAIDA.lon, raio: R * 0.012 * pulso, cor: "#FFFFFF", brilho: 1.2 },
          ...(ilha > 0 ? [{ lat: ILHA.lat, lon: ILHA.lon, raio: R * 0.006 * ilha, cor: "#C9B27A", brilho: 0.4 }] : []),
        ]}
      />
    </CenaEspaco>
  );
};

// ---------- túnel por dentro (3D): paredes correm, a pessoa fica no centro ----------
const Velocimetro: React.FC<{ v: number }> = ({ v }) => {
  const a = -210 + (v / 9) * 240; // graus
  const rad = (a * Math.PI) / 180;
  const x0 = 830, y0 = 1010, r = 92;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <circle cx={x0} cy={y0} r={r + 14} fill="rgba(5,6,11,0.8)" stroke="#FFFFFF" strokeWidth={6} />
      {Array.from({ length: 10 }, (_, k) => {
        const b = ((-210 + (k / 9) * 240) * Math.PI) / 180;
        return <line key={k} x1={x0 + Math.cos(b) * (r - 18)} y1={y0 + Math.sin(b) * (r - 18)} x2={x0 + Math.cos(b) * r} y2={y0 + Math.sin(b) * r} stroke="#FFFFFF" strokeWidth={5} />;
      })}
      <line x1={x0} y1={y0} x2={x0 + Math.cos(rad) * (r - 10)} y2={y0 + Math.sin(rad) * (r - 10)} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
      <circle cx={x0} cy={y0} r={10} fill="#FFFFFF" />
      <text x={x0} y={y0 + 70} fontFamily={FONTE_KIT} fontWeight={PESO_TITULO} fontSize={54} fill="#FFFFFF" textAnchor="middle" stroke="#000" strokeWidth={8} paintOrder="stroke">
        {v.toFixed(1).replace(".", ",")}
      </text>
    </svg>
  );
};
export const VELOCIMETRO_TEXTO = { amostra: "8,0", tam: 54, cx: 830, larguraMax: 200 };
export const CenaTunel: React.FC<{ freando?: boolean; extra?: React.ReactNode }> = ({ freando = false, extra }) => {
  const t = useT();
  const avanco = freando ? avancoFreando(t) : avancoAcelerando(t);
  const v = kmPorSegundo(t);
  return (
    <CenaEspaco
      estrelas={0}
      direcaoLuz={LUZ}
      camera={{ movimento: "tremor", inicio: freando ? CORTE.tunel7 : T(3), duracao: freando ? 1.5 : 4, intensidade: freando ? 0.3 : 0.15 + 0.35 * (v / 8) }}
      camada2D={
        <>
          <Pessoa pose="caindo" altura={380} giro={Math.sin(t * 1.3) * 6} />
          <Velocimetro v={v} />
          {extra}
        </>
      }
    >
      <Tunel3D modo="interno" raio={2.4} comprimento={120} avanco={avanco} />
    </CenaEspaco>
  );
};

// ---------- linhas 5–6: planeta de cor única → camadas; centro do planeta, gravidade vira ----------
export const CenaCorte5: React.FC = () => {
  const t = useT();
  const camadas = interpolate(t, [L5.medindo, L5.medindo + 0.5], [0, 1], { ...cl, easing: EASE_OUT_EXPO });
  // "igual": o planeta de cor única dá uma piscada (realça que é um bloco só)
  const pisca = t >= L5.igual && t < L5.igual + 0.3 ? 0.2 : 0;
  return (
    <CenaEspaco direcaoLuz={LUZ} camera={{ movimento: "orbita", inicio: L5.planeta, duracao: 4, intensidade: 0.5 }} camada2D={<Pessoa pose="caindo" altura={300} />}>
      <GloboCortado s={sDaPessoa(t)} rgPx={330} camadas={Math.max(camadas, pisca)} />
    </CenaEspaco>
  );
};
const SetasGravidade: React.FC<{ t: number }> = ({ t }) => {
  const entra = sp(t, L6.gravidade, 8);
  const vira = sp(t, L6.vira, 6);
  if (entra <= 0) return null;
  const ang = 180 * vira; // 0 = apontando para baixo (para o centro, à frente); 180 = para cima (para trás)
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }} opacity={entra}>
      {[[300, 830], [300, 1090], [780, 830], [780, 1090]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${ang}) scale(${0.6 + 0.4 * entra})`}>
          <path d="M 0 -70 L 0 40 M -36 8 L 0 52 L 36 8" stroke="#000" strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 0 -70 L 0 40 M -36 8 L 0 52 L 36 8" stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
};
export const CenaCorte6: React.FC = () => {
  const t = useT();
  const brilho = Math.max(0, 1 - Math.abs(t - T_MEIO) / 0.4);
  return (
    <CenaEspaco
      direcaoLuz={LUZ}
      camera={{ movimento: "orbita", inicio: CORTE.corte6, duracao: 2.6, intensidade: 0.6 }}
      camada2D={
        <>
          {brilho > 0 && <svg width={1080} height={1920} style={{ position: "absolute" }}><circle cx={CX} cy={CY} r={200 + 120 * brilho} fill="#FFF3C4" opacity={0.25 * brilho} /></svg>}
          <Pessoa pose="caindo" altura={380} giro={t >= L6.vira ? 180 * sp(t, L6.vira, 10) : 0} />
          <SetasGravidade t={t} />
        </>
      }
    >
      <GloboCortado s={sDaPessoa(t)} rgPx={560} />
    </CenaEspaco>
  );
};

// ---------- linha 7: sai no mar e para no ar ----------
const Mar: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <defs>
      <linearGradient id="ceuMar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5FA8E6" /><stop offset="1" stopColor="#CBE5F6" /></linearGradient>
      <linearGradient id="agua" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2C78B8" /><stop offset="1" stopColor="#0F3E6E" /></linearGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={1240} fill="url(#ceuMar)" />
    <rect x={0} y={1240} width={1080} height={680} fill="url(#agua)" />
    {Array.from({ length: 9 }, (_, k) => (
      <path key={k} d={`M ${-60 + ((k * 160 + t * 60) % 1200)} ${1290 + (k % 3) * 120} q 30 -14 60 0 t 60 0`} stroke="#9CCBEB" strokeWidth={6} fill="none" opacity={0.7} />
    ))}
    {/* a ilha minúscula ao longe */}
    <path d="M 120 1242 q 40 -26 90 0 Z" fill="#6C8E4E" />
  </svg>
);
export const CenaMar7: React.FC = () => {
  const t = useT();
  // a boca sobe por baixo da pessoa (ela sai pela boca) e para no "parado"
  const yBoca = interpolate(t, [CORTE.mar7, L7.parado], [1180, 1430], { ...cl, easing: EASE_OUT_EXPO });
  const respingo = t - CORTE.mar7;
  return (
    <CenaEspaco
      estrelas={0}
      luzAmbiente={0.55}
      direcaoLuz={LUZ}
      camera={{ movimento: "parado-vivo", inicio: CORTE.mar7, duracao: 1.6 }}
      fundo2D={<Mar t={t} />}
      camada2D={
        <>
          {respingo < 0.8 && (
            <svg width={1080} height={1920} style={{ position: "absolute" }}>
              {Array.from({ length: 16 }, (_, k) => {
                const a = -Math.PI * random(`ra${k}`), v = 300 + 400 * random(`rv${k}`), u = respingo;
                return <circle key={k} cx={CX + Math.cos(a) * v * u} cy={yBoca - 30 + Math.sin(a) * v * u + 900 * u * u} r={8 + 6 * random(`rr${k}`)} fill="#DDF0FF" opacity={1 - u / 0.8} />;
              })}
            </svg>
          )}
          <Pessoa pose={t >= L7.parado ? "em-pe" : "caindo"} altura={380} expressao="medo" />
          <Velocimetro v={kmPorSegundo(t)} />
        </>
      }
    >
      <Tunel3D modo="boca" raio={230 / K} comprimento={2.4} inclinacao={0.38} corBorda="#6F757E" posicao={[0, (CY - yBoca) / K, 0]} />
    </CenaEspaco>
  );
};

// ---------- revelação: close do rosto e o vai e volta de ponta a ponta ----------
export const CenaRevelacao: React.FC = () => {
  const t = useT();
  const close = t < CORTE.pendulo;
  const s = close ? 1 : sPendulo(t);
  const subindo = !close && Math.sin((2 * Math.PI * (t - REV.se)) / 1.6) > 0;
  const top = yTela(s, -1, 260), base = yTela(s, 1, 260);
  return (
    <Camera movimento="zoom-punch" inicio={REV.se} duracao={0.5}>
      <CenaEspaco
        direcaoLuz={LUZ}
        camera={{ movimento: "zoom-punch", inicio: REV.se, duracao: 0.5 }}
        camada2D={
          close ? (
            <PessoaClose pose="susto" expressao="medo" />
          ) : (
            <>
              <svg width={1080} height={1920} style={{ position: "absolute" }}>
                {/* trajetória: vai e volta de ponta a ponta, sempre desenhada */}
                <line x1={CX + 90} y1={top + 10} x2={CX + 90} y2={base - 10} stroke="#FFFFFF" strokeWidth={6} strokeDasharray="18 14" strokeDashoffset={-t * 120} opacity={0.85} />
                <path d={`M ${CX + 66} ${top + 40} L ${CX + 90} ${top + 8} L ${CX + 114} ${top + 40}`} stroke="#FFFFFF" strokeWidth={8} fill="none" />
                <path d={`M ${CX + 66} ${base - 40} L ${CX + 90} ${base - 8} L ${CX + 114} ${base - 40}`} stroke="#FFFFFF" strokeWidth={8} fill="none" />
              </svg>
              <Pessoa pose="caindo" altura={220} expressao="medo" giro={subindo ? 180 : 0} />
            </>
          )
        }
      >
        <GloboCortado s={s} rgPx={close ? 560 : 260} aceso={close ? 0 : 1} />
      </CenaEspaco>
    </Camera>
  );
};

// ---------- capa: 38 MINUTOS DE QUEDA ----------
export const CenaCapa: React.FC<{ texto: React.ReactNode }> = ({ texto }) => (
  <CenaEspaco direcaoLuz={LUZ} camada2D={<><Pessoa pose="caindo" altura={420} expressao="susto" />{texto}</>}>
    <GloboCortado s={-0.45} rgPx={420} aceso={0.6} />
  </CenaEspaco>
);
