// Cenas do Short "E se o SOL explodisse?". Espaço = kit (CenaEspaco + Planeta3D + Camera); cotidiano = 2D limpo.
// Todas leem o quadro ABSOLUTO (renderizadas pelo Video.tsx sem <Sequence>), então inicio/duracao do kit são s do vídeo.
// Cor reservada (laranja-ouro) só no Sol (Planeta3D) e no cronômetro; o resto em brancos, cinzas e cores frias.
import React from "react";
import { measureText } from "@remotion/layout-utils";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame } from "remotion";
import {
  Camera,
  CenaEspaco,
  EASE_IN_OUT,
  EASE_OUT_EXPO,
  FONTE_KIT,
  GanchoFrame0,
  PALETA,
  PESO_TITULO,
  Planeta3D,
  SPRING_CURTO,
  checarCaixa,
  type Vec3,
} from "../../kit";
import { APAGAO, BALANCA, CEU, CORTE, COTIDIANO, ESTOUROS, FPS, GANCHO_ATE, LUZ, MAO, QUEDAS, REBOBINA, REV, T, W } from "./tempo";

export const SOL = "#FDB813"; // laranja-ouro reservado (Sol e cronômetro)
export const CINZA_TEXTO = "#B9BEC9";
const K = 1920 / (2 * 10 * Math.tan(Math.PI / 12)); // px por unidade do mundo em z=0 (câmera z=10, fov 30)
const mundo = (px: number, py: number, z = 0): Vec3 => [(px - 540) / K, (960 - py) / K, z];
const LUZ_DE_CIMA: Vec3 = [0, 1, 0.45];
const LUZ_PADRAO: Vec3 = [-1, 0.55, 0.75];
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useT = () => useCurrentFrame() / FPS;

/** todos os rótulos fixos do vídeo (validados no frame 0 pelo Video.tsx antes de qualquer cena) */
export const ROTULOS = {
  dist150: { texto: "150", x: 670, y: 620, tam: 96 },
  distMilhoes: { texto: "milhões", x: 670, y: 728, tam: 50 },
  distKm: { texto: "de km", x: 670, y: 786, tam: 50 },
  nadaNovo: { texto: "Nada novo", x: 500, y: 900, tam: 54, alinhar: "centro" as const },
  oito: { texto: "8×", x: 700, y: 400, tam: 120 },
  mercurio: { texto: "Mercúrio", x: 558, y: 670, tam: 50 },
  venus: { texto: "Vênus", x: 572, y: 820, tam: 50 },
  terra: { texto: "Terra", x: 580, y: 990, tam: 50 },
};
/** rótulo medido (measureText) e checado na área segura; lança erro se sair */
const Rotulo: React.FC<{ texto: string; x: number; y: number; tam: number; cor?: string; alinhar?: "esq" | "centro"; opacidade?: number }> = ({ texto, x, y, tam, cor = PALETA.branco, alinhar = "esq", opacidade = 1 }) => {
  const w = measureText({ text: texto, fontFamily: FONTE_KIT, fontWeight: PESO_TITULO, fontSize: tam, validateFontIsLoaded: true }).width;
  const x0 = alinhar === "centro" ? x - w / 2 : x;
  checarCaixa(`rótulo "${texto}"`, { x: x0, y, w, h: tam * 1.1 });
  return (
    <div style={{ position: "absolute", left: x0, top: y, fontFamily: FONTE_KIT, fontWeight: PESO_TITULO, fontSize: tam, lineHeight: 1.1, color: cor, whiteSpace: "nowrap", opacity: opacidade, WebkitTextStroke: `${Math.round(tam * 0.1)}px #000`, paintOrder: "stroke fill" }}>
      {texto}
    </div>
  );
};

// ---------- frame 0 e loop: Sol estourando no alto ----------
export const SOL_F0 = { x: 500, y: 870, r: 190 };
const Estouros: React.FC<{ tempos: number[] }> = ({ tempos }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {tempos.map((t0, i) => {
        const p = (t - t0) / 0.75;
        if (p < 0 || p > 1) return null;
        const e = EASE_OUT_EXPO(p);
        const r = SOL_F0.r * (1.05 + 1.9 * e);
        return (
          <g key={i} opacity={1 - p}>
            <circle cx={SOL_F0.x} cy={SOL_F0.y} r={r} fill="none" stroke="#FFF4D6" strokeWidth={18 * (1 - p) + 3} />
            {Array.from({ length: 14 }, (_, k) => {
              const a = (k / 14) * Math.PI * 2 + i;
              const r0 = SOL_F0.r * (1 + 0.6 * e), r1 = r0 + 120 * (1 - p) + 40 * random(`raio${i}-${k}`);
              return <line key={k} x1={SOL_F0.x + Math.cos(a) * r0} y1={SOL_F0.y + Math.sin(a) * r0} x2={SOL_F0.x + Math.cos(a) * r1} y2={SOL_F0.y + Math.sin(a) * r1} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />;
            })}
          </g>
        );
      })}
    </svg>
  );
};
/** fagulhas que saem do Sol (a partir de "segundos") */
const Fagulhas: React.FC<{ de: number }> = ({ de }) => {
  const t = useT();
  if (t < de) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {Array.from({ length: 26 }, (_, k) => {
        const a = random(`fa${k}`) * Math.PI * 2, v = 260 + 380 * random(`fv${k}`);
        const d = (t - de) * v, r = SOL_F0.r + d;
        return <circle key={k} cx={SOL_F0.x + Math.cos(a) * r} cy={SOL_F0.y + Math.sin(a) * r} r={5 + 6 * random(`fr${k}`)} fill="#FFF1CC" opacity={Math.max(0, 1 - (t - de) / 1.4)} />;
      })}
    </svg>
  );
};
export const CenaFrame0: React.FC = () => {
  const t = useT();
  const pulso = ESTOUROS.reduce((acc, t0) => acc + Math.max(0, 1 - Math.abs(t - t0 - 0.05) / 0.2) * 0.06, 0);
  const cam = { movimento: "dolly-in" as const, inicio: 0, duracao: T(1), intensidade: 0.5 };
  return (
    <CenaEspaco
      camera={cam}
      direcaoLuz={LUZ_PADRAO}
      camada2D={
        <>
          <Camera {...cam}>
            <Estouros tempos={ESTOUROS} />
            <Fagulhas de={W(0, "segundos")} />
          </Camera>
          <GanchoFrame0 texto="E se o SOL explodisse?" cor={PALETA.branco} corBase={CINZA_TEXTO} y={372} ate={GANCHO_ATE} />
        </>
      }
    >
      <Planeta3D tipo="sol" raio={(SOL_F0.r / K) * (1 + pulso)} posicao={mundo(SOL_F0.x, SOL_F0.y)} direcaoLuz={LUZ_PADRAO} />
    </CenaEspaco>
  );
};
/** loop: o mesmo enquadramento do frame 0, mudado (Sol inteiro e calmo, sem estouro, cronômetro parado em 8:20) */
export const CenaLoop: React.FC = () => {
  const t = useT();
  const pulso = Math.max(0, 1 - Math.abs(t - W(9, "dois")) / 0.25) * 0.04;
  return (
    <CenaEspaco camera={{ movimento: "parado-vivo", inicio: CORTE.loop, duracao: 1.8, intensidade: 0.5 }} direcaoLuz={LUZ_PADRAO}>
      <Planeta3D tipo="sol" raio={(SOL_F0.r / K) * (1 + pulso)} posicao={mundo(SOL_F0.x, SOL_F0.y)} direcaoLuz={LUZ_PADRAO} />
    </CenaEspaco>
  );
};

// ---------- luz viajando do Sol até a Terra ----------
const SOL_LUZ = { x: 500, y: 430, r: 120 }, TERRA_LUZ = { x: 500, y: 1010, r: 80 };
export const CenaLuz: React.FC = () => {
  const t = useT();
  const p = interpolate(t, [LUZ.sai, LUZ.chega], [0, 1], { ...cl, easing: EASE_IN_OUT });
  const y0 = SOL_LUZ.y + SOL_LUZ.r + 8, y1 = TERRA_LUZ.y - TERRA_LUZ.r - 8;
  const yc = y0 + (y1 - y0) * p;
  const chegou = interpolate(t, [LUZ.chega, LUZ.chega + 0.4], [1, 0], cl);
  const pulso = Math.max(0, 1 - Math.abs(t - LUZ.pulso) / 0.2) * 0.08;
  const rot = t >= LUZ.rotulo;
  const entra = spring({ frame: Math.round((t - LUZ.rotulo) * FPS), fps: FPS, config: SPRING_CURTO, durationInFrames: 8 });
  return (
    <CenaEspaco
      direcaoLuz={LUZ_DE_CIMA}
      camera={{ movimento: "parado-vivo", inicio: CORTE.luz, duracao: 2.5 }}
      camada2D={
        <>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            {/* régua da distância */}
            <g stroke={CINZA_TEXTO} strokeWidth={5} opacity={0.9}>
              <line x1={630} y1={y0} x2={630} y2={y1} strokeDasharray="14 12" />
              <line x1={610} y1={y0} x2={650} y2={y0} />
              <line x1={610} y1={y1} x2={650} y2={y1} />
            </g>
            {p > 0 && (
              <>
                <line x1={SOL_LUZ.x} y1={y0} x2={SOL_LUZ.x} y2={yc} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.9} />
                <circle cx={SOL_LUZ.x} cy={yc} r={22} fill="#FFFFFF" opacity={0.95} />
                <circle cx={SOL_LUZ.x} cy={yc} r={48} fill="#FFFFFF" opacity={0.25} />
              </>
            )}
            {t >= LUZ.chega && <circle cx={TERRA_LUZ.x} cy={TERRA_LUZ.y} r={TERRA_LUZ.r * (1.1 + 0.8 * (1 - chegou))} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={chegou} />}
          </svg>
          {rot && (
            <div style={{ position: "absolute", inset: 0, scale: String(0.7 + 0.3 * entra), transformOrigin: "800px 740px", opacity: entra }}>
              <Rotulo {...ROTULOS.dist150} />
              <Rotulo {...ROTULOS.distMilhoes} cor={CINZA_TEXTO} />
              <Rotulo {...ROTULOS.distKm} cor={CINZA_TEXTO} />
            </div>
          )}
        </>
      }
    >
      <Planeta3D tipo="sol" raio={(SOL_LUZ.r / K) * (1 + pulso)} posicao={mundo(SOL_LUZ.x, SOL_LUZ.y)} direcaoLuz={LUZ_DE_CIMA} />
      <Planeta3D tipo="terra" raio={TERRA_LUZ.r / K} posicao={mundo(TERRA_LUZ.x, TERRA_LUZ.y)} direcaoLuz={LUZ_DE_CIMA} />
    </CenaEspaco>
  );
};

// ---------- cotidiano (2D) ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    {children}
  </svg>
);
const Passaro: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const asa = Math.sin(t * 18) * 14 * s;
  return <path d={`M ${x - 26 * s} ${y - asa} Q ${x - 12 * s} ${y - 8 * s} ${x} ${y} Q ${x + 12 * s} ${y - 8 * s} ${x + 26 * s} ${y - asa}`} stroke="#2B3344" strokeWidth={5 * s} fill="none" strokeLinecap="round" />;
};
export const CenaRua: React.FC = () => {
  const t = useT();
  const carroX = interpolate(t, [CORTE.rua, CORTE.xicara + 0.3], [1180, 260], { ...cl, easing: EASE_IN_OUT });
  const passaro = t >= COTIDIANO.passaro ? interpolate(t, [COTIDIANO.passaro, COTIDIANO.passaro + 1.2], [-60, 1100], cl) : null;
  const predios = [
    { x: 40, w: 230, h: 620, c: "#9AA6B8" }, { x: 280, w: 200, h: 820, c: "#AEB8C7" }, { x: 490, w: 250, h: 560, c: "#8F9BAE" }, { x: 750, w: 290, h: 720, c: "#A5B0C0" },
  ];
  return (
    <Camera movimento="parado-vivo" inicio={CORTE.rua} duracao={CORTE.xicara - CORTE.rua}>
      <AbsoluteFill style={{ background: "linear-gradient(#BFDDF5 0%, #E8F1F6 55%, #F2EEE6 100%)" }}>
        <Svg>
          {predios.map((p, i) => (
            <g key={i}>
              <rect x={p.x} y={1150 - p.h} width={p.w} height={p.h} fill={p.c} stroke="#5E6878" strokeWidth={4} />
              {Array.from({ length: Math.floor(p.h / 110) * 3 }, (_, k) => (
                <rect key={k} x={p.x + 24 + (k % 3) * ((p.w - 48) / 3)} y={1150 - p.h + 40 + Math.floor(k / 3) * 110} width={(p.w - 48) / 3 - 16} height={60} fill={random(`jan${i}${k}`) > 0.75 ? "#F4F7FA" : "#6E7C90"} />
              ))}
            </g>
          ))}
          <rect x={0} y={1150} width={1080} height={70} fill="#C8C6C0" />
          <rect x={0} y={1220} width={1080} height={700} fill="#4B5160" />
          {Array.from({ length: 6 }, (_, k) => <rect key={k} x={k * 220 - 40} y={1400} width={120} height={14} fill="#E9E9E9" />)}
          <g transform={`translate(${carroX} 1300)`}>
            <rect x={-150} y={-70} width={300} height={80} rx={26} fill="#5B7A99" stroke="#1E2430" strokeWidth={6} />
            <path d="M -95 -70 L -60 -130 L 70 -130 L 105 -70 Z" fill="#7F9BB6" stroke="#1E2430" strokeWidth={6} />
            <circle cx={-90} cy={14} r={34} fill="#1E2430" /><circle cx={90} cy={14} r={34} fill="#1E2430" />
          </g>
          {passaro !== null && <Passaro x={passaro} y={420} t={t} />}
        </Svg>
      </AbsoluteFill>
    </Camera>
  );
};
const Mesa: React.FC = () => (
  <>
    <rect x={0} y={0} width={1080} height={1060} fill="#E9E5DE" />
    <rect x={0} y={1060} width={1080} height={860} fill="#BDB4A6" />
    <rect x={0} y={1060} width={1080} height={16} fill="#A69C8D" />
  </>
);
export const CenaXicara: React.FC = () => {
  const t = useT();
  const forca = interpolate(t, [COTIDIANO.vapor, COTIDIANO.vapor + 0.3], [0.45, 1], cl);
  return (
    <Camera movimento="dolly-in" inicio={CORTE.xicara} duracao={1.2} intensidade={0.3}>
      <AbsoluteFill>
        <Svg>
          <Mesa />
          <ellipse cx={500} cy={1080} rx={260} ry={46} fill="#D9D4CC" stroke="#3A3F4A" strokeWidth={6} />
          <path d="M 330 760 L 350 1060 Q 500 1100 650 1060 L 670 760 Z" fill="#5E7C8F" stroke="#1F2630" strokeWidth={8} />
          <path d="M 665 820 Q 790 830 760 930 Q 735 1000 655 990" fill="none" stroke="#1F2630" strokeWidth={34} />
          <path d="M 665 820 Q 790 830 760 930 Q 735 1000 655 990" fill="none" stroke="#5E7C8F" strokeWidth={18} />
          <ellipse cx={500} cy={760} rx={170} ry={40} fill="#4A3A30" stroke="#1F2630" strokeWidth={8} />
          {[0, 1, 2].map((k) => {
            const x = 430 + k * 70, fase = t * 3 + k * 2.1;
            const d = `M ${x} 720 C ${x + 40 * Math.sin(fase)} 640, ${x - 40 * Math.sin(fase + 1)} 560, ${x + 30 * Math.sin(fase + 2)} ${470 - 40 * forca}`;
            return <path key={k} d={d} stroke="#FFFFFF" strokeWidth={22} fill="none" strokeLinecap="round" opacity={(0.45 + 0.25 * Math.sin(fase * 1.3)) * forca} />;
          })}
        </Svg>
      </AbsoluteFill>
    </Camera>
  );
};
export const CenaCelular: React.FC = () => {
  const t = useT();
  const acende = interpolate(t, [COTIDIANO.tela, COTIDIANO.tela + 0.2], [0, 1], cl);
  const sino = t >= COTIDIANO.sino ? spring({ frame: Math.round((t - COTIDIANO.sino) * FPS), fps: FPS, config: SPRING_CURTO, durationInFrames: 8 }) : 0;
  return (
    <Camera movimento="parado-vivo" inicio={CORTE.celular} duracao={1.4}>
      <AbsoluteFill>
        <Svg>
          <Mesa />
          <rect x={290} y={380} width={420} height={800} rx={56} fill="#15181F" stroke="#000" strokeWidth={8} />
          <rect x={312} y={402} width={376} height={756} rx={40} fill={acende ? `rgb(${30 + 40 * acende},${36 + 46 * acende},${48 + 60 * acende})` : "#0B0D12"} />
          <rect x={455} y={420} width={90} height={22} rx={11} fill="#000" />
          {sino > 0 && (
            <g transform={`translate(500 760) scale(${0.6 + 0.4 * sino})`} opacity={sino}>
              <path d="M -60 40 Q -60 -60 0 -70 Q 60 -60 60 40 L 75 60 L -75 60 Z" fill="none" stroke="#FFFFFF" strokeWidth={12} strokeLinejoin="round" />
              <circle cx={0} cy={80} r={14} fill="#FFFFFF" />
              <line x1={-80} y1={-80} x2={80} y2={95} stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" />
            </g>
          )}
        </Svg>
        {acende > 0 && <div style={{ opacity: acende }}><Rotulo {...ROTULOS.nadaNovo} cor={CINZA_TEXTO} /></div>}
      </AbsoluteFill>
    </Camera>
  );
};

// ---------- mão e sombra no chão (linha 3) e apagão (linha 5) ----------
const PELE = "#E7C3A8", CONTORNO_MAO = "#3A2E28";
const Mao: React.FC<{ abre: number; fill: string; stroke?: string }> = ({ abre, fill, stroke }) => {
  const dedos = [
    { a: -32, l: 150, x: -58 }, { a: -10, l: 185, x: -22 }, { a: 6, l: 195, x: 18 }, { a: 22, l: 170, x: 54 },
  ];
  const sw = stroke ? 7 : 0;
  return (
    <g>
      {dedos.map((d, i) => (
        <g key={i} transform={`translate(${d.x} -70) rotate(${d.a * (0.55 + 0.6 * abre)})`}>
          <rect x={-24} y={-d.l} width={48} height={d.l + 40} rx={24} fill={fill} stroke={stroke} strokeWidth={sw} />
        </g>
      ))}
      <g transform={`translate(-85 10) rotate(${-55 - 25 * abre})`}>
        <rect x={-26} y={-130} width={52} height={150} rx={26} fill={fill} stroke={stroke} strokeWidth={sw} />
      </g>
      <ellipse cx={0} cy={20} rx={105} ry={118} fill={fill} stroke={stroke} strokeWidth={sw} />
      <rect x={-70} y={110} width={140} height={260} fill={fill} stroke={stroke} strokeWidth={sw} />
      {stroke && <ellipse cx={0} cy={20} rx={98} ry={111} fill={fill} />}
    </g>
  );
};
const Piso: React.FC<{ luz: number; escuro: number }> = ({ luz, escuro }) => (
  <>
    <rect x={0} y={0} width={1080} height={1920} fill="#A99C86" />
    {Array.from({ length: 8 }, (_, k) => <rect key={k} x={k * 140} y={0} width={136} height={1920} fill={k % 2 ? "#B3A68F" : "#A6987F"} />)}
    {Array.from({ length: 8 }, (_, k) => <line key={k} x1={k * 140 + 70} y1={(k * 380) % 1920} x2={k * 140 + 70} y2={((k * 380) % 1920) + 6} stroke="#8D7F69" strokeWidth={4} />)}
    <polygon points="140,560 980,640 1060,1180 220,1110" fill="#FFF6E2" opacity={0.5 * luz} />
    <rect x={0} y={0} width={1080} height={1920} fill="#05060B" opacity={escuro} />
  </>
);
export const CenaMao: React.FC<{ apagao?: boolean }> = ({ apagao = false }) => {
  const t = useT();
  const abre = apagao ? 1 : interpolate(t, [MAO.abre, MAO.abre + 0.25], [0.3, 1], { ...cl, easing: EASE_OUT_EXPO });
  const desce = apagao ? 1 : interpolate(t, [MAO.chao, MAO.chao + 0.4], [0, 1], { ...cl, easing: EASE_OUT_EXPO });
  const mexe = !apagao && t >= MAO.nitida ? Math.sin((t - MAO.nitida) * 6) * 10 : 0;
  const pisca = apagao ? 1 - 0.5 * Math.max(0, 1 - Math.abs(t - APAGAO.pisca - 0.08) / 0.12) : 1;
  const sombra = apagao ? interpolate(t, [APAGAO.someSombra, APAGAO.someSombra + 0.25], [1, 0], cl) : 1;
  const luz = apagao ? interpolate(t, [APAGAO.someLuz, APAGAO.someLuz + 0.25], [1, 0], cl) * pisca : 1;
  const escuro = apagao ? interpolate(t, [APAGAO.escurece, APAGAO.escurece + 0.35], [0, 0.75], cl) : 0;
  const mx = 470 + mexe, my = 520 + 40 * desce;
  const cam = apagao
    ? { movimento: "parado-vivo" as const, inicio: CORTE.apagao, duracao: CORTE.preto - CORTE.apagao }
    : { movimento: "zoom-punch" as const, inicio: MAO.punch, duracao: 0.5 };
  return (
    <Camera {...cam}>
      <Camera movimento="parado-vivo" inicio={apagao ? CORTE.apagao : CORTE.mao} duracao={1.6} intensidade={0.6}>
        <AbsoluteFill>
          <Svg>
            <Piso luz={luz} escuro={escuro} />
            {/* sombra nítida no chão (só existe onde bate luz) */}
            <g transform={`translate(${mx + 90} ${my + 380 - 30 * desce}) scale(1.02 0.92) skewX(-8)`} opacity={0.62 * sombra * luz}>
              <Mao abre={abre} fill="#1C1814" />
            </g>
            <g transform={`translate(${mx} ${my}) scale(1.05)`} opacity={1 - escuro * 0.6}>
              <Mao abre={abre} fill={PELE} stroke={CONTORNO_MAO} />
            </g>
          </Svg>
        </AbsoluteFill>
      </Camera>
    </Camera>
  );
};

// ---------- céu azul ----------
export const CenaCeu: React.FC = () => {
  const t = useT();
  const nuvens = [
    { x: 260, y: 520, s: 1.2, v: 18 }, { x: 760, y: 800, s: 0.9, v: 26 }, { x: 380, y: 1020, s: 1.0, v: 14 },
  ];
  const nova = t >= CEU.nuvem ? interpolate(t, [CEU.nuvem, CEU.nuvem + 1.5], [1200, 980], cl) : null;
  const pass = t >= CEU.passaro ? interpolate(t, [CEU.passaro, CEU.passaro + 1.0], [-80, 1150], cl) : null;
  const Nuvem = ({ x, y, s }: { x: number; y: number; s: number }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#FFFFFF" opacity={0.95}>
      <ellipse cx={0} cy={0} rx={150} ry={60} /><circle cx={-60} cy={-30} r={60} /><circle cx={30} cy={-55} r={75} /><circle cx={100} cy={-15} r={55} />
    </g>
  );
  return (
    <Camera movimento="parado-vivo" inicio={CORTE.ceu} duracao={CORTE.apagao - CORTE.ceu}>
      <AbsoluteFill style={{ background: "linear-gradient(#2F7FD6 0%, #5DA6E8 50%, #A9D6F6 100%)" }}>
        <Svg>
          {nuvens.map((n, i) => <Nuvem key={i} x={n.x + (t - CORTE.ceu) * n.v} y={n.y} s={n.s} />)}
          {nova !== null && <Nuvem x={nova} y={640} s={0.7} />}
          {pass !== null && (<><Passaro x={pass} y={700} s={1.3} t={t} /><Passaro x={pass - 90} y={760} s={1.1} t={t + 0.2} /></>)}
        </Svg>
      </AbsoluteFill>
    </Camera>
  );
};

// ---------- preto: cronômetro congelado rebobinando (o cronômetro fica no canto, no Video.tsx) ----------
export const CenaPreto: React.FC = () => {
  const t = useT();
  const ativo = t >= REBOBINA.de && t < REBOBINA.a + 0.1;
  const e = ativo ? spring({ frame: Math.round((t - REBOBINA.de) * FPS), fps: FPS, config: SPRING_CURTO, durationInFrames: 6 }) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Svg>
        {ativo && (
          <>
            {Array.from({ length: 7 }, (_, k) => {
              const y = ((random(`sl${k}`) * 1920 + (t - REBOBINA.de) * 2600 * (0.6 + random(`sv${k}`))) % 1600) + 250;
              return <rect key={k} x={0} y={y} width={1080} height={4 + 6 * random(`sh${k}`)} fill="#FFFFFF" opacity={0.12} />;
            })}
            <g transform={`translate(500 860) scale(${0.6 + 0.4 * e})`} opacity={e}>
              <path d="M 0 -110 L -150 0 L 0 110 Z M 150 -110 L 0 0 L 150 110 Z" fill="#FFFFFF" />
            </g>
          </>
        )}
        {/* congelado: sinal de pausa da linha 6 até o rebobinar */}
        {t >= T(6) - 2 / FPS && t < REBOBINA.de && (
          <g opacity={0.85}>
            <rect x={430} y={760} width={45} height={200} rx={10} fill="#FFFFFF" />
            <rect x={525} y={760} width={45} height={200} rx={10} fill="#FFFFFF" />
          </g>
        )}
        {/* um fio de luz na tela preta para o quadro nunca congelar */}
        <rect x={0} y={1900 - ((t * 40) % 20)} width={1080} height={2} fill="#FFFFFF" opacity={0.04} />
      </Svg>
    </AbsoluteFill>
  );
};

// ---------- balança: 1 Sol × 8 Sóis ----------
const FUL = { x: 500, y: 740 }, BRACO = 340, CORDA = 200;
const R_UM = 62, R_OITO = 34;
const OFFS_OITO: [number, number][] = [
  [-102, 0], [-34, 0], [34, 0], [102, 0], [-68, -59], [0, -59], [68, -59], [0, -118],
];
export const CenaBalanca: React.FC = () => {
  const t = useT();
  const caidos = QUEDAS.filter((q) => t >= q).length;
  // braço: começa pendendo para o 1 Sol (-8°); cada Sol que cai empurra; no "massa" pende de vez (+18°)
  const alvo = (n: number) => -8 + (n / 8) * 20;
  let ang = alvo(0);
  QUEDAS.forEach((q, i) => {
    if (t >= q) ang += (alvo(i + 1) - alvo(i)) * spring({ frame: Math.round((t - q) * FPS), fps: FPS, config: { damping: 12, stiffness: 120 }, durationInFrames: 12 });
  });
  if (t >= BALANCA.pende) ang += 6 * spring({ frame: Math.round((t - BALANCA.pende) * FPS), fps: FPS, config: { damping: 10, stiffness: 140 }, durationInFrames: 14 });
  const rad = (ang * Math.PI) / 180;
  const esq = { x: FUL.x - BRACO * Math.cos(rad), y: FUL.y - BRACO * Math.sin(rad) };
  const dir = { x: FUL.x + BRACO * Math.cos(rad), y: FUL.y + BRACO * Math.sin(rad) };
  const pratoE = { x: esq.x, y: esq.y + CORDA }, pratoD = { x: dir.x, y: dir.y + CORDA };
  const brilho = Math.max(0, 1 - Math.abs(t - W(7, "estrela")) / 0.25) * 0.12;
  const rot8 = t >= BALANCA.rotulo8 ? spring({ frame: Math.round((t - BALANCA.rotulo8) * FPS), fps: FPS, config: SPRING_CURTO, durationInFrames: 8 }) : 0;
  const Prato = ({ p, de }: { p: { x: number; y: number }; de: { x: number; y: number } }) => (
    <>
      <line x1={de.x} y1={de.y} x2={p.x - 100} y2={p.y} stroke="#8A8F9C" strokeWidth={5} />
      <line x1={de.x} y1={de.y} x2={p.x + 100} y2={p.y} stroke="#8A8F9C" strokeWidth={5} />
      <ellipse cx={p.x} cy={p.y + 6} rx={130} ry={22} fill="#6B7180" stroke="#C9CDD6" strokeWidth={5} />
    </>
  );
  return (
    <Camera movimento="zoom-punch" inicio={BALANCA.pende} duracao={0.5}>
      <CenaEspaco
        direcaoLuz={LUZ_DE_CIMA}
        camera={{ movimento: "parado-vivo", inicio: CORTE.balanca, duracao: 4.2 }}
        fundo2D={
          <Svg>
            <polygon points={`${FUL.x},${FUL.y} ${FUL.x - 60},1110 ${FUL.x + 60},1110`} fill="#4A4F5C" stroke="#C9CDD6" strokeWidth={5} />
            <rect x={FUL.x - 140} y={1106} width={280} height={24} rx={8} fill="#4A4F5C" stroke="#C9CDD6" strokeWidth={5} />
            <line x1={esq.x} y1={esq.y} x2={dir.x} y2={dir.y} stroke="#C9CDD6" strokeWidth={16} strokeLinecap="round" />
            <circle cx={FUL.x} cy={FUL.y} r={16} fill="#C9CDD6" />
            <Prato p={pratoE} de={esq} />
            <Prato p={pratoD} de={dir} />
          </Svg>
        }
        camada2D={rot8 > 0 ? <div style={{ opacity: rot8, scale: String(0.6 + 0.4 * rot8), transformOrigin: "760px 450px", position: "absolute", inset: 0 }}><Rotulo {...ROTULOS.oito} /></div> : null}
      >
        <Planeta3D tipo="sol" raio={(R_UM / K) * (1 + brilho)} posicao={mundo(pratoE.x, pratoE.y - R_UM)} direcaoLuz={LUZ_DE_CIMA} />
        {OFFS_OITO.slice(0, caidos + 1).map(([dx, dy], i) => {
          const q = QUEDAS[i];
          if (t < q - 0.2) return null;
          const queda = interpolate(t, [q - 0.2, q], [-420, 0], { ...cl, easing: (x: number) => x * x });
          return <Planeta3D key={i} tipo="sol" raio={R_OITO / K} posicao={mundo(pratoD.x + dx, pratoD.y - R_OITO + dy + queda)} direcaoLuz={LUZ_DE_CIMA} seed={i} />;
        })}
      </CenaEspaco>
    </Camera>
  );
};

// ---------- revelação: o Sol incha, engole Mercúrio, Vênus e a Terra, e encolhe num ponto branco ----------
export const SOL_REV = { x: 500, y: 470 };
const PLANETAS = [
  { nome: "Mercúrio", y: 700, r: 28, tipo: "generico" as const, cor: "#9C9A96", some: REV.mercurio, rot: ROTULOS.mercurio },
  { nome: "Vênus", y: 850, r: 42, tipo: "generico" as const, cor: "#D8CFB8", some: REV.venus, rot: ROTULOS.venus },
  { nome: "Terra", y: 1020, r: 50, tipo: "terra" as const, cor: undefined, some: REV.terra, rot: ROTULOS.terra },
];
export const raioSolRev = (t: number) =>
  interpolate(
    t,
    [REV.inicio, REV.mercurio, REV.explodir, REV.inflar, REV.venus, REV.terra, REV.virar, REV.brasa, REV.brasa + 0.5],
    [150, 700 - 470 + 32, 280, 300, 850 - 470 + 46, 1020 - 470 + 70, 1020 - 470 + 70, 60, 9],
    { ...cl, easing: EASE_IN_OUT },
  );
export const CenaRevelacao: React.FC = () => {
  const t = useT();
  const r = raioSolRev(t);
  const branco = interpolate(t, [REV.virar, REV.brasa + 0.3], [0, 1], cl);
  const falha = (t - REV.explodir) / 0.6; // anel que sai e volta: tenta explodir e não consegue
  const anel = falha >= 0 && falha <= 1 ? Math.sin(Math.PI * falha) : 0;
  return (
    <Camera movimento="tremor" inicio={REV.terra} duracao={0.6} intensidade={1.2}>
      <CenaEspaco
        direcaoLuz={LUZ_DE_CIMA}
        camera={{ movimento: "zoom-punch", inicio: REV.inicio, duracao: 0.5 }}
        camada2D={
          <>
            {anel > 0 && (
              <Svg>
                <circle cx={SOL_REV.x} cy={SOL_REV.y} r={r * (1 + 0.45 * anel)} fill="none" stroke="#FFF4D6" strokeWidth={14} opacity={0.8 * anel} />
              </Svg>
            )}
            {PLANETAS.map((p) =>
              t < p.some ? <Rotulo key={p.nome} {...p.rot} cor={CINZA_TEXTO} /> : null,
            )}
          </>
        }
      >
        {PLANETAS.map((p) =>
          t < p.some + 0.4 ? <Planeta3D key={p.nome} tipo={p.tipo} cor={p.cor} raio={p.r / K} posicao={mundo(500, p.y)} direcaoLuz={LUZ_DE_CIMA} girar={0.2} /> : null,
        )}
        <Planeta3D tipo="sol" raio={r / K} posicao={mundo(SOL_REV.x, SOL_REV.y, 0)} direcaoLuz={LUZ_DE_CIMA} branco={branco} volume={1 - 0.5 * branco} />
      </CenaEspaco>
    </Camera>
  );
};

// ---------- capa: OITO MINUTOS, Sol estourando, cronômetro 8:20 ----------
export const CenaCapa: React.FC = () => (
  <CenaEspaco
    direcaoLuz={LUZ_PADRAO}
    camada2D={
      <>
        <Estouros tempos={[-0.2, -0.45]} />
        <GanchoFrame0 texto="OITO MINUTOS" cor={PALETA.branco} corBase={PALETA.branco} y={372} tamanhoMax={130} />
      </>
    }
  >
    <Planeta3D tipo="sol" raio={(SOL_F0.r / K) * 1.15} posicao={mundo(SOL_F0.x, SOL_F0.y)} direcaoLuz={LUZ_PADRAO} />
  </CenaEspaco>
);
