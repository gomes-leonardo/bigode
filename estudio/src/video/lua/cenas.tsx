// As cenas da Lua (roteiro novo do Studio), presas às palavras da narração (tempo.ts). Regras da skill
// edicao-shorts-dark: mostrar a ação, algo novo a cada 1,5-2,5 s, entradas com spring/easeOutExpo, zoom-punch na
// ênfase e na revelação, cortes secos. Um mecanismo só: a maré cresce com o inverso do cubo da distância, então quanto
// mais perto a Lua, mais o mar e a crosta são puxados; a uns 18.000 km a Terra despedaça a Lua (limite de Roche) e ela
// vira um anel, sem impacto nenhum. O último plano volta ao enquadramento do primeiro, agora com o anel no céu (loop).
import React from "react";
import { spring } from "remotion";
import { Avatar, POSES, mistura, type Expr, type Pose } from "./avatar";
import { AnelCeu, AnelEscombros, Bolhas, Ceu, Cidade, Cubo, Lua, LuaRachada, Manchete, Mapa, Mar, Onda, Pessoas, Proporcional, ReguaH, Terra, TerraCorte, rnd } from "./pecas";
import { COR, EASE_SAIDA_EXPO, EASE_SUAVE, FONTE_TITULO } from "./tema";
import { DURACAO, FPS, L, P } from "./tempo";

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
  <text x={x} y={y} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={800} fontSize={30} fill={COR.fumaca} opacity={op}>{t}</text>
);

// ---------- primeiro plano (frame 0) e a volta dele no fim (loop) ----------
// O mundo (rua, prédios e o personagem de pé) fica numa camada só; a câmera parte do rosto (41 % da altura) e abre até o
// plano da rua. A Lua (ou, no fim, o anel) é a camada de longe, desenhada em coordenadas de tela.
// t = quadros desde o começo do vídeo; no fim, negativo (t = f - DURACAO): o anel no céu, plano aberto, e a câmera fecha
// no rosto até o enquadramento do frame 0.
const S_MUNDO = 0.36, PE = 1500, FACE_Y = PE - 2130 * S_MUNDO; // rosto do personagem no mundo: y 733
const Z_PERTO = 1.42 / S_MUNDO, Y_PERTO = 930;
export const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const fim = t < 0;
  const abre = fim ? 1 - EASE_SUAVE(prog(t, -64, -10)) : EASE_SAIDA_EXPO(prog(t, 40, 66));
  const z = lerp(Z_PERTO, 1, abre);
  const yFace = lerp(Y_PERTO, FACE_Y, abre);
  const cresce = fim ? 1 : 1 + 0.06 * (t / 94); // a Lua vindo
  const luaR = lerp(700, 380, abre) * cresce, luaY = lerp(470, 690, abre);
  const treme = t >= 1 && t < 22 ? 12 * Math.exp(-(t - 1) / 5) : 0;
  const expr: Expr = fim ? "esperanca" : t < 40 ? "choque" : "medo";
  const tituloK = fim ? 0 : 1 - prog(t, 36, 42);
  return (
    <>
      <g transform={`translate(${f1(treme * Math.sin(t * 2.6))} ${f1(treme * Math.cos(t * 3.1))})`}>
        <Ceu cor={COR.ceuLua} />
        {fim ? <AnelCeu y={lerp(380, 520, abre)} /> : <Lua x={560} y={luaY} r={luaR} id="luaGancho" />}
        <g transform={`translate(505 ${f1(yFace)}) scale(${z.toFixed(4)}) translate(-505 ${f1(-FACE_Y)})`}>
          <Cidade base={PE} esc={1.25} f={t} semente={7} />
          <rect x={-300} y={PE} width={1680} height={900} fill={COR.predio} />
          <path d={`M-300 ${PE} L1380 ${PE}`} stroke={COR.preto} strokeWidth={6} />
          <Pessoas base={PE + 4} n={7} esc={0.9} f={t} x0={-40} x1={1120} />
          <Avatar id="g" x={505} y={FACE_Y} s={S_MUNDO} pose={POSES.emPe} expr={expr} olhar={[0, -14]} aro={abre > 0.5} />
        </g>
      </g>
      {tituloK > 0 && <Manchete y={330} k={tituloK} linhas={[{ t: "A LUA", tam: 118 }, { t: "ESTÁ VINDO", tam: 118, cor: COR.acento }]} />}
    </>
  );
};

/** pontos da trajetória da Lua (espiral para dentro) que para antes da Terra */
const espiral = (E: { x: number; y: number }, d0: number, d1: number, a0: number, varre: number, n = 50): [number, number][] =>
  Array.from({ length: n + 1 }, (_, j) => {
    const u = j / n, d = lerp(d0, d1, u), a = a0 - varre * u;
    return [E.x + Math.cos(a) * d, E.y + Math.sin(a) * d];
  });

export type Cena = { n: number; de: number; ate: number; C: React.FC<{ f: number }> };
export const CENAS: Cena[] = [
  // 0. "Se a Lua caísse na Terra, o impacto seria a parte boa." frame 0: rosto em choque, a Lua enorme; a câmera abre:
  //    a Lua grande e baixa sobre a cidade, o personagem parado olhando
  { n: 0, de: 0, ate: L(1), C: ({ f }) => <Gancho t={f} /> },
  // 1. "Porque ele nunca ia acontecer." a trajetória da Lua é desenhada e para antes da Terra; o impacto é riscado
  {
    n: 1, de: L(1), ate: L(2), C: ({ f }) => {
      const de = L(1), ac = P(1, "acontecer");
      const E = { x: 540, y: 980 }, RT = 150, LX = 880, LY = 400;
      const a0 = Math.atan2(LY - E.y, LX - E.x), d0 = Math.hypot(LX - E.x, LY - E.y), d1 = 2.9 * RT;
      const pts = espiral(E, d0, d1, a0, (130 * Math.PI) / 180);
      const k = EASE_SUAVE(prog(f, de - 6, ac - 2));
      const m = Math.max(1, Math.round(k * (pts.length - 1)));
      const d = pts.slice(0, m + 1).map(([x, y], i) => `${i ? "L" : "M"}${f1(x)} ${f1(y)}`).join(" ");
      const [ex, ey] = pts[pts.length - 1];
      const alvoA = Math.atan2(ey - E.y, ex - E.x), ax = E.x + Math.cos(alvoA) * RT, ay = E.y + Math.sin(alvoA) * RT;
      const risca = EASE_SAIDA_EXPO(prog(f, ac, ac + 8));
      return (
        <>
          <Camera z={1 + 0.04 * EASE_SUAVE(prog(f, de, L(2)))} cy={900}>
            <Ceu />
            <Terra x={E.x} y={E.y} r={RT} id="terra1" />
            {/* mira do impacto na superfície */}
            <g transform={`translate(${f1(ax)} ${f1(ay)})`}>
              <circle r={34} fill="none" stroke={COR.preto} strokeWidth={14} />
              <circle r={34} fill="none" stroke={COR.acento} strokeWidth={6} />
              <path d="M-52 0 L-20 0 M20 0 L52 0 M0 -52 L0 -20 M0 20 L0 52" stroke={COR.acento} strokeWidth={6} />
            </g>
            <path d={d} fill="none" stroke={COR.preto} strokeWidth={22} strokeLinecap="round" strokeDasharray="30 24" />
            <path d={d} fill="none" stroke={COR.branco} strokeWidth={11} strokeLinecap="round" strokeDasharray="30 24" />
            {/* a linha para: barra de fim */}
            {k >= 1 && <path d={`M${f1(ex - 30)} ${f1(ey - 18)} L${f1(ex + 30)} ${f1(ey + 18)}`} stroke={COR.acento} strokeWidth={12} strokeLinecap="round" />}
            <Lua x={LX} y={LY} r={92} id="lua1" />
            <g transform={`translate(${E.x} ${E.y + 20})`}>
              <Rotulo x={0} y={0} t="IMPACTO" tam={52} />
              {risca > 0 && <path d={`M-120 -18 L${f1(-120 + 240 * risca)} -18`} stroke={COR.acento} strokeWidth={12} strokeLinecap="round" />}
            </g>
          </Camera>
        </>
      );
    },
  },
  // 2. "Maré é uma força que cresce com o cubo da distância." a fórmula na tela (maré proporcional a 1/d³) e três
  //    cubinhos empilhando
  {
    n: 2, de: L(2), ate: L(3), C: ({ f }) => {
      const de = L(2), forca = P(2, "força"), cresce = P(2, "cresce"), cubo = P(2, "cubo"), dist = P(2, "distância");
      const kM = entra(f, de - 4), kP = entra(f, forca - 2), kF = entra(f, cresce - 2), kD = entra(f, dist - 2);
      return (
        <>
          <Camera z={1 + 0.05 * EASE_SUAVE(prog(f, de, L(3)))} cy={760}>
            <Ceu />
            <g transform={`translate(505 470) scale(${f1(0.8 + 0.2 * kM)})`} opacity={f1(kM)}><Rotulo x={0} y={40} t="MARÉ" tam={130} /></g>
            {kP > 0 && <g opacity={f1(kP)}><Proporcional x={505} y={590} s={1.5 * (0.8 + 0.2 * kP)} cor={COR.acento} /></g>}
            {kF > 0 && (
              <g transform={`translate(430 790) scale(${f1(0.8 + 0.2 * kF)})`} opacity={f1(kF)}>
                <Rotulo x={0} y={0} t="1/d" tam={150} />
                <Rotulo x={150} y={-70} t="3" tam={84} cor={COR.acento} />
              </g>
            )}
            {/* três cubinhos caindo e empilhando ao lado do expoente */}
            {[0, 1, 2].map((i) => {
              const k = entra(f, cubo + i * 5, 220);
              if (k <= 0) return null;
              return <Cubo key={i} x={790} y={860 - i * 84 - (1 - k) * 260} a={84} cor={COR.acento} escura="#C99A1E" clara="#FFE08A" />;
            })}
            {kD > 0 && (
              <g opacity={f1(kD)}>
                <Terra x={250} y={1040} r={44} id="terra2" />
                <Lua x={760} y={1040} r={26} id="lua2" />
                <path d="M310 1040 L720 1040" stroke={COR.branco} strokeWidth={6} />
                <path d="M310 1040 L340 1022 M310 1040 L340 1058 M720 1040 L690 1022 M720 1040 L690 1058" stroke={COR.branco} strokeWidth={6} strokeLinecap="round" />
                <Rotulo x={515} y={1012} t="d = DISTÂNCIA" tam={40} />
              </g>
            )}
          </Camera>
        </>
      );
    },
  },
  // 3. "Corta a distância pela metade, e a maré fica oito vezes mais forte." a régua cai pela metade e a onda cresce de
  //    1 para 8
  {
    n: 3, de: L(3), ate: L(4), C: ({ f }) => {
      const de = L(3), metade = P(3, "metade"), mare = P(3, "maré"), oito = P(3, "oito");
      const corta = EASE_SAIDA_EXPO(prog(f, metade, metade + 12));
      const TX = 180, TY = 560, RT = 110;
      const luaX = lerp(900, 540, corta);
      const x0 = TX + RT + 12, xCheio = 900 - 70 - 12, xMeio = (x0 + xCheio) / 2;
      const cai = prog(f, metade, metade + 22);
      const nivel = f < mare ? 1 : Math.min(8, 1 + Math.floor(8 * prog(f, mare, oito + 1)));
      const alt = 46 + 38 * (nivel - 1);
      return (
        <>
          <Camera z={punch(f, oito) * (1 + 0.04 * EASE_SUAVE(prog(f, de, L(4))))} cy={800}>
            <Ceu />
            <Terra x={TX} y={TY} r={RT} id="terra3" />
            <Lua x={luaX} y={TY} r={70} id="lua3" />
            <ReguaH x0={x0} x1={xMeio} y={TY + 170} />
            {/* a metade de fora da régua cai e gira */}
            {cai < 1 && (
              <g transform={`translate(${f1(xMeio)} ${f1(TY + 170 + 900 * cai * cai)}) rotate(${f1(40 * cai)}) translate(${f1(-xMeio)} ${f1(-(TY + 170))})`} opacity={f1(1 - cai)}>
                <ReguaH x0={xMeio} x1={xCheio} y={TY + 170} />
              </g>
            )}
            <Rotulo x={f < metade ? (x0 + xCheio) / 2 : (x0 + xMeio) / 2} y={TY + 260} t={f < metade ? "d" : "d/2"} tam={64} cor={COR.acento} />
            <Onda x={505} base={1130} larg={640} alt={alt} f={f} />
          </Camera>
          {f >= mare - 2 && <Manchete y={300} k={entra(f, mare - 2)} linhas={[{ t: [{ t: "MARÉ " }, { t: `${nivel}×`, cor: COR.acento }], tam: 120 }]} fonte="METADE DA DISTÂNCIA: 2 × 2 × 2 = 8" />}
        </>
      );
    },
  },
  // 4. "O oceano inteiro começa a subir atrás dela." mapa-múndi: a água se acumula embaixo da Lua e vai atrás dela
  {
    n: 4, de: L(4), ate: L(5), C: ({ f }) => {
      const de = L(4), inteiro = P(4, "inteiro"), comeca = P(4, "começa"), atras = P(4, "atrás");
      const MX = 40, MY = 640;
      const luaX = lerp(250, 470, EASE_SUAVE(prog(f, de, atras))) + lerp(0, 330, EASE_SUAVE(prog(f, atras, L(5) + 4)));
      const bojoX = luaX - MX - 70 * prog(f, atras, atras + 10);
      const bojo = 0.25 * prog(f, inteiro, comeca) + 0.75 * EASE_SUAVE(prog(f, comeca, atras + 6));
      return (
        <>
          <Camera z={1 + 0.05 * EASE_SUAVE(prog(f, de, L(5)))} cy={820}>
            <Ceu />
            <Mapa x={MX} y={MY} s={1} bojoX={bojoX} bojo={bojo} f={f} id="mapa4" />
            <path d={`M${f1(luaX)} 500 L${f1(luaX)} ${MY + 150}`} stroke={COR.branco} strokeWidth={5} strokeDasharray="10 14" opacity={0.7} />
            <Lua x={luaX} y={430} r={84} id="lua4" />
            <Miudo x={540} y={1080} t="MAPA: NATURAL EARTH" op={0.8} />
          </Camera>
        </>
      );
    },
  },
  // 5. "Litoral some. E não uma vez: toda vez que ela passa por cima." cidade costeira submergindo e voltando, a cada
  //    passagem da Lua; o contador sobe
  {
    n: 5, de: L(5), ate: L(7), C: ({ f }) => {
      const de = L(5), some = P(5, "some"), PER = 29;
      const picos = [0, 1, 2, 3].map((i) => some + i * PER);
      // nível do mar: sobe até cobrir a cidade em cada pico (a Lua por cima) e desce entre eles
      const onda = (x: number) => Math.max(0, Math.cos((2 * Math.PI * (x - some)) / PER));
      const nivel = f < some - PER / 2 ? lerp(1110, 900, prog(f, de, some - PER / 2)) : 1110 - 560 * onda(f) ** 1.3;
      const conta = picos.filter((p) => f >= p).length;
      const luaX = -160 + ((((f - some + PER / 2) % PER) + PER) % PER / PER) * 1340;
      return (
        <>
          <Camera z={(1 + 0.04 * EASE_SUAVE(prog(f, de, L(7)))) * (conta > 0 ? punch(f, picos[conta - 1]) : 1)} cy={820}>
            <Ceu cor={COR.ceuLua} />
            <Lua x={luaX} y={360} r={90} id="lua5" />
            <Cidade base={1060} esc={0.8} f={f} semente={9} x0={400} x1={1180} />
            {/* água um pouco transparente: a cidade continua visível embaixo dela (submersa) */}
            <Mar nivel={nivel} f={f} amp={16} op={0.8} />
            <path d="M380 1060 L1400 1060 L1400 2200 L380 2200 Z" fill={COR.terra} stroke={COR.preto} strokeWidth={6} />
          </Camera>
          {conta > 0 && <Manchete y={300} k={entra(f, picos[0])} linhas={[{ t: `${conta}×`, tam: 130, cor: COR.acento }]} />}
        </>
      );
    },
  },
  // 6. "A crosta entorta junto. Terremoto e vulcão viram rotina." corte da Terra esticando na direção da Lua, rachaduras
  //    acendendo, vulcões em erupção e o quadro tremendo
  {
    n: 6, de: L(7), ate: L(9), C: ({ f }) => {
      const de = L(7), ent = P(7, "entorta"), junto = P(7, "junto"), terr = L(8), vul = P(8, "vulcão"), rot = P(8, "rotina");
      const estica = EASE_SUAVE(prog(f, de, ent + 6)) * (0.85 + 0.15 * Math.sin((f - de) / 5));
      const racha = prog(f, ent, junto + 12);
      const erupcao = prog(f, vul - 4, vul + 8);
      const treme = [terr, rot].reduce((s, t0) => s + (f >= t0 && f < t0 + 22 ? 14 * Math.exp(-(f - t0) / 6) : 0), 0);
      return (
        <>
          <Camera z={punch(f, terr) * (1 + 0.05 * EASE_SUAVE(prog(f, de, L(9))))} dx={treme * Math.sin(f * 2.9)} dy={treme * Math.cos(f * 3.3)} cy={780}>
            <Ceu />
            <Lua x={1040} y={760} r={170} id="lua6" />
            <TerraCorte x={450} y={800} r={300} estica={estica} racha={racha} erupcao={erupcao} f={f} id="corte6" />
          </Camera>
        </>
      );
    },
  },
  // 7. "Aí, a uns dezoito mil quilômetros, a Terra vence." régua marcando 18.000 km; a Lua começa a rachar
  {
    n: 7, de: L(9), ate: L(10), C: ({ f }) => {
      const de = L(9), dez = P(9, "dezoito"), terra = P(9, "Terra"), vence = P(9, "vence");
      const TX = 230, TY = 760, RT = 140, roche = 2.9 * RT;
      const luaX = lerp(880, TX + roche, EASE_SUAVE(prog(f, de, dez + 10)));
      const circ = entra(f, dez - 2);
      const regua = EASE_SAIDA_EXPO(prog(f, dez, dez + 14));
      const estica = prog(f, terra, vence + 8);
      return (
        <>
          <Camera z={punch(f, vence) * (1 + 0.04 * EASE_SUAVE(prog(f, de, L(10))))} cy={800}>
            <Ceu />
            {circ > 0 && <circle cx={TX} cy={TY} r={f1(roche * (0.9 + 0.1 * circ))} fill="none" stroke={COR.acento} strokeWidth={6} strokeDasharray="18 16" opacity={f1(circ * 0.9)} />}
            <Terra x={TX} y={TY} r={RT} id="terra7" />
            <g transform={`translate(${f1(luaX)} ${TY}) scale(${f1(1 + 0.12 * estica)} ${f1(1 - 0.06 * estica)}) translate(${f1(-luaX)} ${-TY})`}>
              <Lua x={luaX} y={TY} r={78} id="lua7" />
              <LuaRachada x={luaX} y={TY} r={78} k={prog(f, terra - 2, vence + 6)} />
            </g>
            <ReguaH x0={TX} x1={TX + roche * regua} y={TY + 210} />
            {regua > 0.6 && <Rotulo x={TX + roche / 2} y={TY + 300} t="18.000 KM" tam={72} cor={COR.acento} />}
            <Miudo x={505} y={TY + 360} t="LIMITE DE ROCHE, DO CENTRO DA TERRA" op={regua} />
          </Camera>
        </>
      );
    },
  },
  // 8. Revelação: "Ela despedaça a Lua antes de encostar nela. E a Lua vira um anel." a Lua se abre em escombros que
  //    correm pela órbita e viram um anel em volta da Terra
  {
    n: 8, de: L(10), ate: L(12), C: ({ f }) => {
      const desp = P(10, "despedaça"), antes = P(10, "antes"), vira = P(11, "vira"), anelF = P(11, "anel");
      const CX = 470, CY = 820, RX = 430, RY = 120, INC = -10;
      const luaAng = 0, luaR = 100;
      const quebra = prog(f, desp, desp + 14);
      const espalha = EASE_SUAVE(prog(f, antes, anelF));
      const anel = prog(f, vira, anelF + 4);
      const luaPos = [CX + Math.cos((INC * Math.PI) / 180) * RX, CY + Math.sin((INC * Math.PI) / 180) * RX];
      const comum = { cx: CX, cy: CY, rx: RX, ry: RY, inc: INC, luaAng, luaR, quebra, espalha, anel, f };
      return (
        <>
          <Camera z={punch(f, desp) * punch(f, anelF) * lerp(1.25, 0.98, EASE_SUAVE(prog(f, L(10), anelF)))} cx={700} cy={820}>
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
        </>
      );
    },
  },
  // 9. "A gente nunca chega no impacto. Já morreu na maré." o personagem submerso (a cidade lá embaixo, debaixo d'água) e
  //    o anel brilhando no céu, acima da superfície
  {
    n: 9, de: L(12), ate: L(14), C: ({ f }) => {
      const de = L(12), morreu = L(13);
      const SUP = 540;
      let sup = `M-300 ${SUP}`;
      for (let x = -300; x < 1380; x += 90) sup += ` Q${x + 45} ${f1(SUP - 14 * Math.sin((x + f * 8) / 60))} ${x + 90} ${SUP}`;
      const deriva = (f - de) / 30;
      const pose: Pose = mistura(POSES.boiando, { bE: [150, 30], bD: [146, 34], pE: [14, -20], pD: [6, -26] }, 0.5 + 0.5 * Math.sin(deriva * 1.3));
      return (
        <>
          <Camera z={lerp(1, 1.2, EASE_SUAVE(prog(f, morreu - 4, L(14))))} cy={lerp(900, 820, prog(f, morreu - 4, L(14)))}>
            <Ceu />
            <AnelCeu y={250} />
            <path d={`${sup} L1380 2300 L-300 2300 Z`} fill={COR.mar} stroke={COR.preto} strokeWidth={6} />
            <rect x={-300} y={SUP + 380} width={1680} height={2000} fill={COR.marEscuro} />
            <rect x={-300} y={SUP + 820} width={1680} height={2000} fill={COR.marFundo} />
            {/* a cidade inundada lá embaixo */}
            {Array.from({ length: 9 }, (_, i) => {
              const w = 90 + 70 * rnd(i + 3), x = -60 + i * 140, h = 240 + 360 * rnd(i + 11);
              return <rect key={i} x={f1(x)} y={f1(1920 - h)} width={f1(w)} height={f1(h + 200)} fill="#08183F" stroke={COR.preto} strokeWidth={4} />;
            })}
            <Bolhas x={505} y={700 + 10 * Math.sin(deriva)} f={f} n={f < morreu ? 12 : 5} />
            <Avatar id="sub" x={505 + 20 * Math.sin(deriva)} y={760 + 14 * Math.sin(deriva * 1.7)} s={0.3} pose={pose} expr={f < morreu ? "medo" : "fechado"} olhar={[0, -12]} rot={-8 + 10 * Math.sin(deriva * 0.9)} aro />
          </Camera>
        </>
      );
    },
  },
  // 10. "Você preferia ver o anel, ou não ver nada?" volta ao primeiro plano, agora com o anel no céu (emenda no frame 0)
  { n: 10, de: L(14), ate: DURACAO + 1, C: ({ f }) => <Gancho t={f - DURACAO} /> },
];
