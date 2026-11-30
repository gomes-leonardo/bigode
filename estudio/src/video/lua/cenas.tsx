// As cenas da Lua v2 (roteiro refeito pelo Studio, sem personagem), presas às palavras da narração (tempo.ts). Regras da
// skill edicao-shorts-dark: mostrar a ação, algo novo a cada 1,5-2,5 s, entradas com spring/easeOutExpo, zoom-punch na
// ênfase e na revelação, cortes secos. A pergunta que carrega o vídeo: "caiu e não chegou, como?". Os telhados da cidade
// são o plano fixo: a Lua normal, depois crescendo, depois tomando metade do céu, e no fim o anel no lugar dela com a rua
// submersa (o último plano é o enquadramento do primeiro: loop).
import React from "react";
import { spring } from "remotion";
import { AnelCeu, AnelEscombros, Carro, Ceu, Fenda, Lua, LuaRachada, Manchete, Mar, Poste, Praia, Racha, Relogio, Rua, Telhados, Terra } from "./pecas";
import { COR, EASE_SAIDA_EXPO, EASE_SUAVE, FONTE_TITULO } from "./tema";
import { DURACAO, FPS, L, Lfim, P } from "./tempo";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const prog = (f: number, a: number, b: number) => clamp((f - a) / Math.max(1, b - a));
const f1 = (n: number) => n.toFixed(1);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** entrada com spring (0..1) a partir do quadro `de` */
const entra = (f: number, de: number, rigido = 170) => (f < de ? 0 : spring({ frame: f - de, fps: FPS, config: { damping: 15, stiffness: rigido, mass: 0.6 } }));
/** zoom-punch: 1 -> 1,12 em 4 quadros (easeOutExpo) e volta em 10 */
const punch = (f: number, t0: number) => {
  const d = f - t0;
  if (d < 0) return 1;
  if (d <= 4) return 1 + 0.12 * EASE_SAIDA_EXPO(d / 4);
  return 1 + 0.12 * (1 - EASE_SUAVE(clamp((d - 4) / 10)));
};
const Camera: React.FC<{ z: number; dx?: number; dy?: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ z, dx = 0, dy = 0, cx = 540, cy = 960, children }) => (
  <g transform={`translate(${(cx + dx).toFixed(1)} ${(cy + dy).toFixed(1)}) scale(${z.toFixed(4)}) translate(${-cx} ${-cy})`}>{children}</g>
);
const Rotulo: React.FC<{ x: number; y: number; t: string; tam?: number; cor?: string; ancora?: "start" | "middle" | "end" }> = ({ x, y, t, tam = 46, cor = COR.branco, ancora = "middle" }) => (
  <text x={x} y={y} textAnchor={ancora} fontFamily={FONTE_TITULO} fontWeight={900} fontSize={tam} fill={cor} stroke={COR.preto} strokeWidth={tam * 0.18} strokeLinejoin="round" paintOrder="stroke">{t}</text>
);
const Miudo: React.FC<{ x: number; y: number; t: string; op?: number }> = ({ x, y, t, op = 1 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={800} fontSize={30} fill={COR.fumaca} opacity={op} stroke={COR.preto} strokeWidth={6} paintOrder="stroke">{t}</text>
);

// ---------- os telhados (frame 0, a Lua crescendo, a Lua enorme e o fim) ----------
/** o plano fixo dos telhados; `ceu` desenha o que está no céu (a Lua ou o anel); `agua` = nível da rua submersa */
const Telhado: React.FC<{ z: number; ceu: React.ReactNode; agua?: number; f: number; treme?: number }> = ({ z, ceu, agua, f, treme = 0 }) => (
  <Camera z={z} dx={treme * Math.sin(f * 2.6)} dy={treme * Math.cos(f * 3.1)} cy={900}>
    <Ceu cor={COR.ceuLua} />
    {ceu}
    <Telhados topo={1130} semente={2} />
    {agua !== undefined && <Mar nivel={agua} f={f} amp={14} op={0.82} />}
  </Camera>
);
/** a Lua "normal" do primeiro plano */
const LUA0 = { x: 760, y: 600, r: 90 };

/** frame 0 e o primeiro plano: a Lua normal sobre os telhados, o título, zoom lento */
export const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const treme = t >= 1 && t < 20 ? 10 * Math.exp(-(t - 1) / 5) : 0;
  return (
    <>
      <Telhado z={1 + 0.05 * EASE_SUAVE(clamp(t / 96))} f={t} treme={treme} ceu={<Lua x={LUA0.x} y={LUA0.y} r={LUA0.r} id="lua0" />} />
      <Manchete y={330} linhas={[{ t: "A LUA", tam: 118 }, { t: "ESTÁ VINDO", tam: 118, cor: COR.acento }]} />
    </>
  );
};

export type Cena = { n: number; de: number; ate: number; C: React.FC<{ f: number }> };
export const CENAS: Cena[] = [
  // 0. "Se a Lua caísse na Terra, ela nunca chegaria aqui." Lua no céu noturno sobre os telhados, tamanho normal
  { n: 0, de: 0, ate: L(1), C: ({ f }) => <Gancho t={f} /> },
  // 1. "Hoje ela está a quase quatrocentos mil quilômetros." linha fina ligando Terra e Lua, com a distância escrita
  {
    n: 1, de: L(1), ate: L(2), C: ({ f }) => {
      const de = L(1), q = P(1, "quatrocentos");
      const linha = EASE_SAIDA_EXPO(prog(f, de - 4, de + 22));
      const kT = entra(f, q - 2);
      return (
        <>
          <Camera z={1 + 0.04 * EASE_SUAVE(prog(f, de, L(2)))} cy={760}>
            <Ceu />
            <path d={`M232 760 L${f1(232 + (898 - 232) * linha)} 760`} stroke={COR.branco} strokeWidth={5} strokeDasharray="14 12" />
            <Terra x={150} y={760} r={80} id="terra1" />
            <Lua x={930} y={760} r={30} id="lua1" />
            <g transform={`translate(560 690) scale(${f1(0.8 + 0.2 * kT)})`} opacity={f1(kT)}><Rotulo x={0} y={0} t="384.400 KM" tam={84} cor={COR.acento} /></g>
            <Miudo x={560} y={850} t="DISTÂNCIA MÉDIA TERRA-LUA · NASA" op={kT} />
            <Rotulo x={150} y={900} t="TERRA" tam={40} />
            <Rotulo x={930} y={845} t="LUA" tam={40} />
          </Camera>
        </>
      );
    },
  },
  // 2. "Ela começa a se aproximar. Primeiro, só fica maior no céu." mesmo enquadramento dos telhados, a Lua crescendo
  //    devagar em três etapas
  {
    n: 2, de: L(2), ate: L(4), C: ({ f }) => {
      const etapas = [P(2, "aproximar"), P(3, "fica"), P(3, "céu")];
      const k = etapas.reduce((s, e) => s + EASE_SUAVE(prog(f, e, e + 12)), 0); // 0..3
      const r = lerp(LUA0.r, 300, k / 3), x = lerp(LUA0.x, 560, k / 3), y = lerp(LUA0.y, 600, k / 3);
      return <Telhado z={1.05 + 0.02 * EASE_SUAVE(prog(f, L(2), L(4)))} f={f} ceu={<Lua x={x} y={y} r={r} id="lua2" />} />;
    },
  },
  // 3. "Na metade do caminho, a maré já é oito vezes maior." praia vista de lado: a marca da maré de hoje na areia e a
  //    água passando muito acima dela
  {
    n: 3, de: L(4), ate: L(5), C: ({ f }) => {
      const de = L(4), oito = P(4, "oito");
      const MARCA = 960;
      const sobe = EASE_SUAVE(prog(f, oito - 6, oito + 22));
      const nivel = lerp(1050, 520, sobe) + 6 * Math.sin(f / 5);
      return (
        <>
          <Camera z={punch(f, oito) * (1 + 0.04 * EASE_SUAVE(prog(f, de, L(5))))} cy={860}>
            <Ceu />
            <Lua x={190} y={340} r={150} id="lua3" />
            <Praia marca={MARCA} />
            <Rotulo x={760} y={MARCA - 30} t="MARÉ DE HOJE" tam={44} />
            <Mar nivel={nivel} f={f} amp={14} op={0.88} />
          </Camera>
          {f >= oito - 2 && <Manchete y={300} k={entra(f, oito - 2)} linhas={[{ t: [{ t: "MARÉ " }, { t: "8×", cor: COR.acento }], tam: 120 }]} fonte="METADE DA DISTÂNCIA: 2 × 2 × 2 = 8" />}
        </>
      );
    },
  },
  // 4. "A água entra na rua, volta, e entra de novo. Duas vezes por dia." rua de bairro litorâneo: a água sobe até os
  //    carros, escoa e sobe outra vez; o relógio marca as duas marés altas do dia
  {
    n: 4, de: L(5), ate: L(7), C: ({ f }) => {
      const e1 = P(5, "entra", 0), volta = P(5, "volta"), e2 = P(5, "entra", 1), duas = L(6);
      const alto = 1450, baixo = 1760;
      const nivel = f < volta ? lerp(baixo, alto, EASE_SUAVE(prog(f, e1 - 8, e1 + 10))) : f < e2 ? lerp(alto, baixo, EASE_SUAVE(prog(f, volta, e2 - 2))) : lerp(baixo, alto, EASE_SUAVE(prog(f, e2 - 2, e2 + 14)));
      const h = 24 * prog(f, duas, Lfim(6) + 4); // o ponteiro dá duas voltas (24 h) enquanto ela fala
      const marcas = [12.4, 24.8].filter((m) => h >= m && f >= duas);
      return (
        <>
          <Camera z={1.02 + 0.04 * EASE_SUAVE(prog(f, L(5), L(7)))} cy={1000}>
            <Ceu cor={COR.ceuLua} />
            <Lua x={190} y={290} r={170} id="lua4" />
            <Rua />
            <Mar nivel={nivel + 8 * Math.sin(f / 4)} f={f} amp={12} op={0.82} />
          </Camera>
          {f >= duas - 2 && <g transform={`translate(860 330) scale(${f1(entra(f, duas - 2))})`}><Relogio x={0} y={0} r={110} h={h} marcas={marcas} /></g>}
        </>
      );
    },
  },
  // 5. "Mais perto, o chão cede. Terremoto de manhã, vulcão de tarde." asfalto rachando, poste tombando (de manhã), depois
  //    corte para uma fenda com luz laranja saindo (fim de tarde)
  {
    n: 5, de: L(7), ate: L(9), C: ({ f }) => {
      const chao = P(7, "chão"), cede = P(7, "cede"), terr = L(8), vul = P(8, "vulcão");
      const racha = prog(f, chao - 4, cede + 8);
      const abre = 6 + 30 * prog(f, cede, terr + 20);
      const treme = f >= terr && f < vul ? 14 * Math.exp(-(f - terr) / 10) * (0.6 + 0.4 * Math.sin(f)) : 0;
      const tomba = 84 * prog(f, terr + 4, terr + 24) ** 2;
      if (f < vul) {
        return (
          <Camera z={1.02 + 0.04 * EASE_SUAVE(prog(f, L(7), vul))} dx={treme * Math.sin(f * 2.9)} dy={treme * Math.cos(f * 3.3)} cy={1000}>
            <rect x={-300} y={-300} width={1680} height={2600} fill={COR.ceuManha} />
            <circle cx={200} cy={330} r={80} fill={COR.sol} stroke={COR.preto} strokeWidth={8} />
            <Telhados topo={820} semente={8} />
            <rect x={-300} y={1080} width={1680} height={60} fill={COR.calcada} stroke={COR.preto} strokeWidth={5} />
            <rect x={-300} y={1140} width={1680} height={1000} fill={COR.asfalto} stroke={COR.preto} strokeWidth={5} />
            <path d="M-300 1480 L1380 1480" stroke={COR.acento} strokeWidth={14} strokeDasharray="90 70" />
            <Carro x={60} y={1330} cor={COR.calcada} />
            <Racha y={1420} k={racha} abre={abre} />
            <Poste x={820} y={1100} ang={tomba} />
          </Camera>
        );
      }
      return (
        <Camera z={punch(f, vul) * (1 + 0.04 * EASE_SUAVE(prog(f, vul, L(9))))} cy={1000}>
          <rect x={-300} y={-300} width={1680} height={2600} fill={COR.ceuTarde} />
          <circle cx={820} cy={760} r={110} fill={COR.sol} stroke={COR.preto} strokeWidth={8} />
          <Telhados topo={860} semente={13} />
          {/* chão e fenda acima da faixa da legenda */}
          <rect x={-300} y={940} width={1680} height={1300} fill={COR.terra} stroke={COR.preto} strokeWidth={5} />
          <Fenda y={1070} k={EASE_SAIDA_EXPO(prog(f, vul, vul + 16))} f={f} />
        </Camera>
      );
    },
  },
  // 6. "A Lua ocupa metade do céu." os mesmos telhados do começo, agora com a Lua tomando metade do quadro
  {
    n: 6, de: L(9), ate: L(10), C: ({ f }) => {
      const cresce = EASE_SAIDA_EXPO(prog(f, L(9) - 2, P(9, "metade") + 6));
      const r = lerp(300, 480, cresce), y = lerp(600, 620, cresce), x = lerp(560, 540, cresce);
      return <Telhado z={1.04 + 0.03 * EASE_SUAVE(prog(f, L(9), L(10)))} f={f} ceu={<Lua x={x} y={y} r={r} id="lua6" />} />;
    },
  },
  // 7. "Aí a Terra puxa um lado dela mais forte do que ela consegue aguentar." close na Lua: o lado virado para a Terra
  //    estufa (a Terra puxa mais o lado de perto: seta longa; o lado de longe: seta curta) e as rachaduras abrem
  {
    n: 7, de: L(10), ate: L(11), C: ({ f }) => {
      const puxa = P(10, "puxa"), forte = P(10, "forte"), ag = P(10, "aguentar");
      const estufa = EASE_SUAVE(prog(f, puxa, ag + 10));
      const CX = 430, CY = 700, R = 440;
      const kS = entra(f, puxa - 2);
      return (
        <>
          <Camera z={1 + 0.05 * EASE_SUAVE(prog(f, L(10), L(11)))} cy={720}>
            <Ceu />
            {/* a Terra, logo ali à direita, fora do quadro */}
            <circle cx={1500} cy={700} r={480} fill={COR.mar} stroke={COR.preto} strokeWidth={10} />
            <g transform={`translate(${CX - R} ${CY}) scale(${f1(1 + 0.2 * estufa)} ${f1(1 - 0.05 * estufa)}) translate(${-(CX - R)} ${-CY})`}>
              <Lua x={CX} y={CY} r={R} id="lua7" />
              <LuaRachada x={CX} y={CY} r={R} k={prog(f, forte - 4, ag + 6)} lado={0} />
            </g>
            {/* o puxão diferencial: forte no lado de perto, fraco no de longe */}
            {kS > 0 && (
              <g opacity={f1(kS)}>
                {[[CX + R * (1 + 0.2 * estufa) - 70, 1, 230], [CX - R + 40, 0.42, 110]].map(([x0, esp, comp], i) => (
                  <g key={i} transform={`translate(${f1(x0 as number)} ${CY}) scale(${f1(0.7 + 0.3 * kS)})`}>
                    <path d={`M0 ${-22 * (esp as number) - 8} L${f1((comp as number) - 60)} ${-22 * (esp as number) - 8} L${f1((comp as number) - 60)} -46 L${comp} 0 L${f1((comp as number) - 60)} 46 L${f1((comp as number) - 60)} ${22 * (esp as number) + 8} L0 ${22 * (esp as number) + 8} Z`} fill={COR.acento} stroke={COR.preto} strokeWidth={8} strokeLinejoin="round" />
                  </g>
                ))}
              </g>
            )}
          </Camera>
        </>
      );
    },
  },
  // 8. Revelação: "A Lua racha e se desmancha num anel de pedras. Ela nunca encosta aqui." a Lua se abre em milhares de
  //    blocos que se espalham num anel em volta da Terra
  {
    n: 8, de: L(11), ate: L(13), C: ({ f }) => {
      const racha = P(11, "racha"), desm = P(11, "desmancha"), anelF = P(11, "anel"), pedras = P(11, "pedras"), nunca = P(12, "nunca");
      const CX = 470, CY = 820, RX = 430, RY = 120, INC = -10, luaR = 100;
      const quebra = prog(f, racha, racha + 14);
      const espalha = EASE_SUAVE(prog(f, desm - 4, pedras + 4));
      const anel = prog(f, anelF - 6, pedras + 6);
      const luaPos = [CX + Math.cos((INC * Math.PI) / 180) * RX, CY + Math.sin((INC * Math.PI) / 180) * RX];
      const comum = { cx: CX, cy: CY, rx: RX, ry: RY, inc: INC, luaAng: 0, luaR, quebra, espalha, anel, f, n: 150, tam: 0.7 };
      return (
        <>
          <Camera z={punch(f, racha) * punch(f, anelF) * lerp(1.25, 0.98, EASE_SUAVE(prog(f, L(11), pedras)))} cx={700} cy={820}>
            <Ceu />
            <AnelEscombros {...comum} parte="tras" />
            <Terra x={CX} y={CY} r={170} id="terra8" />
            {quebra < 1 && (
              <g opacity={f1(1 - quebra)}>
                <Lua x={luaPos[0]} y={luaPos[1]} r={luaR} id="lua8" />
                <LuaRachada x={luaPos[0]} y={luaPos[1]} r={luaR} k={1} />
              </g>
            )}
            <AnelEscombros {...comum} parte="frente" />
          </Camera>
          <Miudo x={505} y={1120} t="A ~18.000 KM DA TERRA, A LUA SE DESFAZ (LIMITE DE ROCHE)" op={entra(f, nunca - 4)} />
        </>
      );
    },
  },
  // 9. "Isso te deixa mais tranquilo?" volta aos telhados do primeiro plano, agora com o anel no lugar da Lua e a rua
  //    submersa (o último quadro emenda no frame 0)
  {
    n: 9, de: L(13), ate: DURACAO + 1, C: ({ f }) => (
      <Telhado z={1 + 0.05 * EASE_SUAVE(prog(f, L(13), DURACAO))} f={f} ceu={<AnelCeu y={420} />} agua={1500} />
    ),
  },
];
