// Planos do Short "planetas": um por fala (P01..P17). Fundo 3D toon nanquim (kit: CenaEspaco + mundos3d) com a câmera
// sempre andando; o astronauta da ficha v3 (só deste vídeo, rig do buraco v3) é ancorado em pontos 3D por projetar().
// Motivo que atravessa os cortes: o CÍRCULO (viseira, astros, boca da câmara, sol de Marte, bolhas, luas).
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { CenaEspaco, EASE_IN_OUT, EASE_OUT_EXPO, NANQUIM as N, Traco, camOrbita, projetar, type Cam } from "../../kit";
import { AstroNanquim, ChumboNanquim, NuvensNanquim, SoloNanquim, type TipoAstro } from "../../kit/mundos3d";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { Astronauta, CapaceteSolto, type AstronautaProps, type ExprAstro } from "../buraco3/Astronauta";
import { DURACAO, FPS, M, PLANOS, T, contador, fimDoPlano, fundura, grosso, queda, velocidade } from "./tempo";

const useT = () => useCurrentFrame() / FPS;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const rampa = (t: number, a: number, b: number, e: (x: number) => number = EASE_IN_OUT) => e(c01((t - a) / (b - a)));
/** zoom-punch: sobe em 4 quadros e relaxa */
const punch = (t: number, em: number, fica = 0.35) => (t < em ? 0 : t < em + 4 / FPS ? EASE_OUT_EXPO((t - em) / (4 / FPS)) : 1 - (1 - fica) * rampa(t, em + 4 / FPS, em + 0.6));
const fovP = (fov: number, e: number) => (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / (1 + 0.12 * e)) * 180) / Math.PI;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixCor = (a: string, b: string, k: number) => { const h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return "#" + [0, 1, 2].map((i) => Math.round(mix(h(a, i), h(b, i), c01(k))).toString(16).padStart(2, "0")).join(""); };
const U = 0.0042; // unidades de cena por px do rig (astronauta ≈ 3,3 de altura)
const CHAO_AO_TRONCO = 295 * U;
type Pose = Partial<AstronautaProps>;
const par = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const SOLTO: Pose = { bE: [14, 10], bD: [-14, -10], pE: [6, 4], pD: [-6, -4] };
const FECHO: [number, number] = [-25, -165];
const CAINDO: Pose = { bE: [142, 18], bD: [-150, -8], pE: [22, -42], pD: [-26, 52] };
const MOLE: Pose = { bE: [40, 20], bD: [-34, -24], pE: [16, 24], pD: [-10, -20] };

const Cena: React.FC<{ cam: Cam; fundo?: string; luz?: Vec3; children?: React.ReactNode; sobre?: React.ReactNode; atras?: React.ReactNode }> = ({ cam, fundo = N.papel, luz = [-0.5, 0.75, 0.5], children, sobre, atras }) => (
  <CenaEspaco nanquim cam={cam} estrelas={0} fundo={fundo} direcaoLuz={luz} fundo2D={atras} camada2D={sobre}>{children}</CenaEspaco>
);
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>;
const Letra: React.FC<{ x: number; y: number; tam: number; children: React.ReactNode; cor?: string; borda?: string; rot?: number; ancora?: "start" | "middle" | "end" }> = ({ x, y, tam, children, cor = N.tinta, borda, rot = 0, ancora = "middle" }) => (
  <text x={x} y={y} fontFamily={FONTE_NANQUIM} fontWeight={700} fontSize={tam} fill={cor} textAnchor={ancora} stroke={borda} strokeWidth={borda ? tam * 0.16 : 0} paintOrder="stroke fill" strokeLinejoin="round" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{children}</text>
);
const circ = (cx: number, cy: number, r: number, n = 20, ry = r): Pt[] => Array.from({ length: n + 1 }, (_, k) => [cx + Math.cos((k / n) * Math.PI * 2) * r, cy + Math.sin((k / n) * Math.PI * 2) * ry] as Pt);
const poli = (pts: Pt[]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";

/** o capacete sai: mãos sobem até o fecho, a viseira solta e vai para a mão direita. `de` = instante em que ele sai */
const TiraCapacete: React.FC<{ t: number; de: number; x: number; y: number; esc: number; expr: ExprAstro; depois?: ExprAstro; base?: Pose; extra?: Pose }> = ({ t, de, x, y, esc, expr, depois = expr, base = SOLTO, extra = {} }) => {
  const sobe = rampa(t, de - 0.3, de - 0.05, EASE_OUT_EXPO), sai = rampa(t, de, de + 0.36, EASE_OUT_EXPO), desce = rampa(t, de + 0.3, de + 0.6);
  if (t < de) return <Astronauta x={x} y={y} escala={esc} expr={expr} {...base} bE={par(base.bE ?? [9, 8], [30, 160], sobe)} bD={par(base.bD ?? [-9, -8], [-30, -160], sobe)} {...extra} />;
  if (sai < 1) return (<>
    <Astronauta x={x} y={y} escala={esc} expr={depois} {...base} bE={[30, 160]} bD={[-30 - 26 * sai, -160 + 10 * sai]} capacete={false} {...extra} />
    <CapaceteSolto x={x + 150 * esc * sai} y={y - 130 * esc - 210 * esc * Math.sin(sai * Math.PI * 0.8)} escala={esc} rot={22 * sai} />
  </>);
  return <Astronauta x={x} y={y} escala={esc} expr={depois} {...base} bE={par([30, 160], base.bE ?? [9, 8], desce)} bD={par([-56, -150], [-22, -30], desce)} capacete={false} capaceteNaMao="D" {...extra} />;
};

// ---------- frame 0 / L1 / L17: os quatro astros em fila ----------
const FILA: { tipo: TipoAstro; lua: TipoAstro; pos: Vec3; r: number }[] = [
  { tipo: "lua", lua: "luaCalisto", pos: [-6.8, 4.2, -6], r: 1.25 }, { tipo: "marte", lua: "luaIo", pos: [-3.7, 5.7, -10], r: 1.7 },
  { tipo: "venus", lua: "luaEuropa", pos: [4.9, 5.6, -15], r: 2.2 }, { tipo: "jupiter", lua: "luaTita", pos: [12.2, 9.4, -27], r: 6.0 },
];
const camFila = (k: number, e: number): Cam => camOrbita({ centro: [0.6, 2.4, -9], dist: 62 - 3 * k, giro: -0.1 + 0.13 * k, elev: -0.03, fov: fovP(30, e), deslocPx: [-40, -150] });
const Fila: React.FC<{ luas?: boolean; aceso: (i: number) => number; giro: number }> = ({ luas, aceso, giro }) => (<>{FILA.map((a, i) => <AstroNanquim key={i} tipo={luas ? a.lua : a.tipo} raio={a.r} pos={a.pos} giro={giro * (1 + i * 0.2) + i} aceso={aceso(i)} />)}</>);
const AX = 540, AY = 1150, AE = 1.3;
export const P01: React.FC = () => {
  const t = useT(), e = punch(t, M.capacete, 0.6), solta = rampa(t, M.planeta, PLANOS.p02, EASE_OUT_EXPO), boia = Math.sin(t * 2.1) * 9;
  return (
    <Cena cam={camFila(t / PLANOS.p02, e)} sobre={
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${AX + 180}px ${AY - 150}px`, transform: `scale(${1 + 0.1 * e})` }}>
        <Astronauta x={AX} y={AY + boia} escala={AE} expr={t < M.capacete ? "neutro" : "determinacao"} {...SOLTO} bD={FECHO} bE={par([14, 10], [30, 160], solta)} corpo={-2 + Math.sin(t * 1.3) * 1.5} capacete={solta <= 0} />
        {solta > 0 ? <CapaceteSolto x={AX + 10 * solta} y={AY + boia - 130 * AE - 30 * solta} escala={AE} rot={-9 * solta} /> : null}
      </div>}>
      <Fila giro={t * 0.25} aceso={(i) => 0.42 + 0.58 * rampa(t, M.capacete + i * 0.08, M.capacete + i * 0.08 + 0.14, EASE_OUT_EXPO)} />
    </Cena>
  );
};
export const P17: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p17, DURACAO / FPS, Easing.out(Easing.quad)), boia = Math.sin(t * 2.1) * 9;
  return (
    <Cena cam={camFila(0.12 * (1 - k), 0)} sobre={<>
      <CapaceteSolto x={AX + 281} y={AY + boia * (1 - k) - 310} escala={AE} rot={6} />
      <Astronauta x={AX} y={AY + boia * (1 - k)} escala={AE} expr="confusao" {...SOLTO} bD={[-120, -55]} capacete={false} corpo={-2} />
    </>}>
      <Fila luas giro={t * 0.25} aceso={(i) => 0.5 + 0.5 * rampa(t, M.luas + i * 0.03, M.luas + i * 0.03 + 0.12, EASE_OUT_EXPO)} />
    </Cena>
  );
};

// ---------- LUA (L2–L3) ----------
const Estrelas: React.FC = () => (<Svg>{Array.from({ length: 46 }, (_, k) => <circle key={k} cx={(k * 197) % 1080} cy={(k * 331) % 1000} r={2 + (k % 3)} fill={N.papelS} opacity={0.5 + (k % 4) * 0.12} />)}<path d={poli(circ(820, 470, 58))} fill={N.petroleoL} stroke={N.papelS} strokeWidth={5} /><path d={poli(circ(838, 470, 58).slice(5, 16))} fill={N.tinta} opacity={0.55} /></Svg>);
const A0: Vec3 = [0, CHAO_AO_TRONCO, 0];
export const P02: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p02, PLANOS.p03, (x) => x), e = punch(t, M.explode);
  const cam = camOrbita({ centro: [0, 1.75, 0], dist: 12.8 - 1 * k, giro: -0.34 + 0.4 * k, elev: 0.1, fov: fovP(30, e), deslocPx: [0, -60] }), p = projetar(cam, A0), esc = p.ppu * U * (1 + 0.035 * Math.sin(c01((t - M.explode) / 0.5) * Math.PI));
  return (
    <Cena cam={cam} fundo={N.tintaS} luz={[-0.7, 0.6, 0.4]} atras={<Estrelas />} sobre={<>
      <TiraCapacete t={t} de={M.semAr} x={p.x} y={p.y} esc={esc} expr="determinacao" depois={t < M.explode ? "espanto" : "confusao"} />
      {t >= M.explode ? <Svg>{[0, 1, 2, 3, 4, 5].map((i) => { const a = -0.5 + i * 0.5 + (i > 2 ? 1.6 : 0), r0 = 430 * esc / 1, q = rampa(t, M.explode, M.explode + 0.3, EASE_OUT_EXPO); return <Traco key={i} pts={[[p.x + Math.cos(a) * r0, p.y - 120 + Math.sin(a) * r0 * 1.2], [p.x + Math.cos(a) * (r0 + 60 * q), p.y - 120 + Math.sin(a) * (r0 * 1.2 + 60 * q)]]} w={9} seed={`ok${i}`} cor={N.ocre} opacidade={1 - rampa(t, M.explode + 0.4, M.explode + 0.7)} />; })}</Svg> : null}
    </>}>
      <SoloNanquim tema="lua" />
    </Cena>
  );
};
export const P03: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p03, PLANOS.p04, (x) => x), z = rampa(t, M.zero, M.zero + 0.5, EASE_OUT_EXPO), n = contador(t);
  const cam = camOrbita({ centro: [0, 1.75 + 0.5 * z, 0], dist: 13 - 0.7 * k, giro: 0.42 + 0.3 * k, elev: 0.12, deslocPx: [-150, -40] }), p = projetar(cam, [0, CHAO_AO_TRONCO + 0.55 * z, 0]), g = (a: [number, number], b: [number, number]) => par(a, b, z);
  return (
    <Cena cam={cam} fundo={N.tintaS} luz={[-0.7, 0.6, 0.4]} atras={<Estrelas />} sobre={<>
      <Astronauta x={p.x} y={p.y} escala={p.ppu * U} expr={z > 0.2 ? "alivio" : n < 6 ? "medo" : "confusao"} bE={g([14, 10], MOLE.bE!)} bD={g([-22, -30], MOLE.bD!)} pE={g([6, 4], MOLE.pE!)} pD={g([-6, -4], MOLE.pD!)} corpo={15 * z + Math.sin(t * 2) * 2 * z} cab={10 * z} capacete={false} capaceteNaMao={z > 0.05 ? null : "D"} />
      {z > 0.05 ? <CapaceteSolto x={p.x + 190 + 60 * z} y={p.y + 250 - 330 * z} escala={p.ppu * U} rot={22 + 60 * z} /> : null}
      {t >= M.desmaia && t < M.zero + 0.16 ? (
        <div style={{ position: "absolute", left: 50, top: 390, width: 250, height: 250, display: "flex", alignItems: "center", justifyContent: "center", background: N.papel, border: `10px solid ${N.tinta}`, borderRadius: 125, fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: 160, color: n <= 5 ? N.ferrugem : N.tinta, transform: `scale(${1 + 0.05 * (1 - ((t * 15) / (M.zero - T(3))) % 1)}) rotate(-3deg)` }}>{n}</div>
      ) : null}
    </>}>
      <SoloNanquim tema="lua" />
    </Cena>
  );
};

// ---------- L4: macro da boca (líquido exposto: bolhas minúsculas de saliva na língua) ----------
export const P04: React.FC = () => {
  const t = useT(), e = punch(t, M.ferver, 0.7), k = rampa(t, PLANOS.p04, PLANOS.p05, (x) => x), s = 1.02 + 0.08 * k + 0.12 * e, abre = rampa(t, PLANOS.p04, M.saliva, EASE_OUT_EXPO), ferve = rampa(t, M.saliva, M.ferver + 0.2);
  const boca: Pt[] = circ(540, 1010, 330, 22, 150 + 150 * abre).slice(0, 22), lingua: Pt[] = [[300, 1090], [380, 1010], [540, 980], [700, 1010], [780, 1090], [700, 1180 + 60 * abre], [540, 1210 + 80 * abre], [380, 1180 + 60 * abre]];
  return (
    <AbsoluteFill style={{ background: "#E6CDA4" }}>
      <AbsoluteFill style={{ transformOrigin: "540px 1080px", transform: `scale(${s})` }}><Svg>
        {Array.from({ length: 40 }, (_, i) => <Traco key={i} pts={[[40 + ((i * 137) % 1000), 300 + ((i * 251) % 1400)], [52 + ((i * 137) % 1000), 330 + ((i * 251) % 1400)]]} w={3} seed={`pl${i}`} cor={N.tintaL} opacidade={0.3} />)}
        <Traco pts={[[450, 700], [490, 750], [540, 762], [590, 750], [630, 700]]} w={11} seed="nariz" />
        <path d={poli(boca)} fill={N.tintaS} /><path d={`M${boca.map((p) => p.join(" ")).join("L")}Z`} fill="none" />
        <path d="M250 930 Q540 880 830 930 L800 985 Q540 950 280 985 Z" fill={N.papelL} stroke={N.tinta} strokeWidth={7} />{[400, 540, 680].map((x) => <line key={x} x1={x} y1={915} x2={x} y2={968} stroke={N.tinta} strokeWidth={5} />)}
        <path d={poli(lingua)} fill={N.ferrugemL} stroke={N.tinta} strokeWidth={8} strokeLinejoin="round" /><Traco pts={[[540, 1000], [544, 1100], [540, 1180 + 60 * abre]]} w={7} seed="lingua" cor={N.ferrugemS} />
        <Traco pts={[...boca, boca[0], boca[1]]} w={26} seed="labio" cor={N.ferrugemS} /><Traco pts={[...boca, boca[0], boca[1]]} w={10} seed="labio2" />
        {Array.from({ length: 26 }, (_, i) => {
          const nasce = M.saliva + (i / 26) * (M.ferver - M.saliva + 0.5), vida = ((t - nasce) * (1.2 + (i % 3) * 0.5)) % 1, x = 380 + ((i * 89) % 330), y = 1040 + ((i * 53) % 130) - vida * 26, r = (7 + (i % 4) * 4) * (0.5 + ferve) * (0.6 + 0.6 * vida);
          return t >= nasce && vida < 0.9 ? <g key={i}><circle cx={x} cy={y} r={r} fill={N.papelL} stroke={N.tinta} strokeWidth={3} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#FFFFFF" /></g> : null;
        })}
      </Svg></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- L5: painel de arquivo (NASA, 1966) em nanquim sépia ----------
export const P05: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p05, PLANOS.p06, (x) => x), cai = rampa(t, M.nasa - 0.1, M.nasa + 0.5, Easing.in(Easing.quad)), e = punch(t, M.anoMeio, 0.8), s = 1.03 + 0.05 * k + 0.2 * e;
  return (
    <AbsoluteFill style={{ background: N.tintaS }}>
      <AbsoluteFill style={{ transformOrigin: "400px 800px", transform: `scale(${s}) rotate(${-2 + k}deg)` }}>
        <div style={{ position: "absolute", left: 90, top: 400, width: 900, height: 1050, background: N.papelS, border: `14px solid ${N.papelL}`, boxShadow: `0 0 0 6px ${N.tinta}`, overflow: "hidden", filter: "sepia(0.5) contrast(1.05)" }}>
          <Svg style={{ left: -90, top: -400 }}>
            <path d="M90 1180 H990 V1450 H90 Z" fill="#B5A27C" /><Traco pts={[[90, 1180], [990, 1184]]} w={8} seed="piso5" />
            <path d={poli(circ(400, 800, 300, 28))} fill={N.tintaL} /><path d={poli(circ(400, 800, 236, 28))} fill={N.tinta} />
            <Traco pts={circ(400, 800, 300, 28)} w={16} seed="porta5" /><Traco pts={circ(400, 800, 236, 28)} w={10} seed="porta5b" />
            {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={400 + Math.cos(a) * 268} cy={800 + Math.sin(a) * 268} r={13} fill={N.papelS} stroke={N.tinta} strokeWidth={4} />; })}
            <Traco pts={[[700, 500], [760, 480], [900, 486], [990, 470]]} w={14} seed="cano5" /><Traco pts={[[760, 480], [764, 1180]]} w={12} seed="cano5b" /><path d={poli(circ(764, 640, 46))} fill={N.papelL} stroke={N.tinta} strokeWidth={7} /><Traco pts={[[764, 640], [790, 612]]} w={6} seed="pont5" />
            {Array.from({ length: 60 }, (_, i) => <line key={i} x1={90} y1={410 + i * 17.5} x2={990} y2={410 + i * 17.5} stroke={N.tinta} strokeWidth={1.5} opacity={0.12} />)}
          </Svg>
          <div style={{ position: "absolute", left: -90, top: -400, width: 1080, height: 1920 }}><Astronauta x={610 + 70 * cai} y={1010 + 120 * cai} escala={0.62} expr={cai > 0.1 ? "medo" : "neutro"} bE={par([14, 10], [70, 30], cai)} bD={par([-14, -10], [-120, -20], cai)} pE={par([6, 4], [30, -10], cai)} pD={par([-6, -4], [-40, 30], cai)} corpo={62 * cai} /></div>
        </div>
        {t >= M.ano ? <div style={{ position: "absolute", left: 120, top: 420, padding: "6px 26px 12px", fontFamily: FONTE_NANQUIM, fontWeight: 700, fontSize: 84, color: N.ferrugemS, border: `8px solid ${N.ferrugemS}`, borderRadius: 10, background: N.papelL, transform: `rotate(-7deg) scale(${1.6 - 0.6 * rampa(t, M.ano, M.ano + 0.16, EASE_OUT_EXPO)})` }}>NASA · 1966</div> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- MARTE (L6–L8) ----------
const CEU_MARTE = "#E9C79A";
const SolMarte: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (<Svg><path d={poli(circ(x, y, r * 1.5, 28))} fill={N.papelL} opacity={0.5} /><path d={poli(circ(x, y, r, 28))} fill={N.papelL} stroke={N.ferrugemS} strokeWidth={6} /></Svg>);
export const P06: React.FC = () => {
  const t = useT(), perto = t >= M.onde, k = perto ? rampa(t, M.onde, PLANOS.p07, (x) => x) : rampa(t, PLANOS.p06, M.onde, (x) => x), anda = Math.sin(t * 9) * rampa(t, M.caminhar - 0.1, M.caminhar + 0.1);
  const cam = perto ? camOrbita({ centro: [0, 1.75, 0], dist: 12.6 - 0.8 * k, giro: 0.26 - 0.2 * k, elev: 0.09, deslocPx: [0, -60] }) : camOrbita({ centro: [0, 2.4, -6], dist: 34 - 4 * k, giro: -0.3 + 0.24 * k, elev: 0.16 });
  const A: Vec3 = perto ? A0 : [0.9, CHAO_AO_TRONCO, 4.4 - 3 * k], p = projetar(cam, A), sol = projetar(cam, perto ? [-16, 9, -80] : [-5, 7.5, -80]);
  return (
    <Cena cam={cam} fundo={CEU_MARTE} luz={[-0.5, 0.45, -0.6]} atras={<SolMarte x={sol.x} y={sol.y} r={perto ? 90 : 60} />} sobre={
      <Astronauta x={p.x} y={p.y - Math.abs(anda) * 10 * p.ppu * U} escala={p.ppu * U} expr={perto ? "alegria" : "neutro"} bE={[14 + anda * 20, 10]} bD={[-14 + anda * 20, -10]} pE={[anda * 24 * (perto ? 1 : 0.6) + (perto ? 0 : Math.sin(t * 8) * 14), 4]} pD={[-anda * 24 - (perto ? 0 : Math.sin(t * 8) * 14), -4]} />}>
      <SoloNanquim tema="marte" pegadas={Math.round(6 + 10 * rampa(t, M.deserto, PLANOS.p07, (x) => x))} />
    </Cena>
  );
};
export const P07: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p07, PLANOS.p08, (x) => x), foge = rampa(t, M.cem + 0.2, M.fino + 0.3, EASE_OUT_EXPO);
  const cam = camOrbita({ centro: [0, 1.75, 0], dist: 12.4 - 0.8 * k, giro: -0.1 - 0.26 * k, elev: 0.1, deslocPx: [0, -60] }), p = projetar(cam, A0), sol = projetar(cam, [-16, 9, -80]);
  return (
    <Cena cam={cam} fundo={CEU_MARTE} luz={[-0.5, 0.45, -0.6]} atras={<SolMarte x={sol.x} y={sol.y} r={90} />} sobre={<>
      <TiraCapacete t={t} de={M.cem} x={p.x} y={p.y} esc={p.ppu * U} expr="alegria" depois={t < M.fino ? "espanto" : "medo"} />
      <Svg>{Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2 + 0.3, r0 = 300 + (i % 3) * 50 + 420 * foge, x = p.x + Math.cos(a) * r0, y = p.y - 250 + Math.sin(a) * r0 * 1.15; return <Traco key={i} pts={[[x, y], [x + Math.cos(a + 1.4) * 46, y + Math.sin(a + 1.4) * 46], [x + Math.cos(a + 1.1) * 90, y + Math.sin(a + 1.1) * 90]]} w={8} seed={`ar${i}`} cor={N.papelL} opacidade={(0.85 - 0.85 * foge) * (0.6 + 0.4 * Math.sin(t * 5 + i))} />; })}</Svg>
    </>}>
      <SoloNanquim tema="marte" pegadas={16} />
    </Cena>
  );
};
export const P08: React.FC = () => {
  const t = useT(), ecu = t >= M.vista, k = ecu ? rampa(t, M.vista, PLANOS.p09, (x) => x) : rampa(t, PLANOS.p08, M.vista, (x) => x), cai = rampa(t, M.fim8 - 0.12, M.fim8 + 0.25, Easing.in(Easing.quad)), e = punch(t, M.melhor, 0.6);
  const cam = ecu ? camOrbita({ centro: [0, 1.9, 0], dist: 6.2 - 0.5 * k, giro: 0.12 - 0.1 * k, elev: 0.03, fov: fovP(30, e), deslocPx: [0, -40] }) : camOrbita({ centro: [0, 2.2, -4], dist: 24 - 3 * k, giro: 0.2 - 0.12 * k, elev: 0.07 });
  const baixa = 1.05 * cai, p = projetar(cam, [0, CHAO_AO_TRONCO - baixa, 0]), chao = projetar(cam, [0, 0, 0]), sol = projetar(cam, [-1.5, 5.2, -80]);
  return (
    <Cena cam={cam} fundo={mixCor(CEU_MARTE, "#DDA873", 0.6)} luz={[-0.1, 0.35, -0.9]} atras={<SolMarte x={sol.x} y={sol.y} r={ecu ? 300 : 150} />} sobre={
      <Astronauta x={p.x} y={p.y} escala={p.ppu * U} expr={cai > 0.5 ? "alivio" : "medo"} bE={par([14, 10], [34, 16], cai)} bD={par([-22, -30], [-30, -18], cai)} corpo={Math.sin(t * 1.6) * 3 * cai} cab={8 * cai} capacete={false} capaceteNaMao={cai > 0.3 ? null : "D"} corteY={chao.y + 12} />}>
      <SoloNanquim tema="marte" pegadas={16} />
    </Cena>
  );
};

// ---------- VÊNUS (L9–L11) ----------
const CEU_VENUS = "#E3BE6A";
export const P09: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p09, PLANOS.p10, (x) => x), div = rampa(t, M.dois, M.dois + 0.2, EASE_OUT_EXPO), aperta = rampa(t, M.tempo9 - 0.2, M.tempo9 + 0.15, EASE_OUT_EXPO);
  const cam = camOrbita({ centro: [0, 0, 0], dist: 21 - 2 * k, giro: -0.2 + 0.3 * k, elev: 0.2, deslocPx: [0, -200] }), p = projetar(cam, [0, 0, 0]);
  return (
    <Cena cam={cam} fundo={CEU_VENUS} luz={[0.2, 0.9, 0.4]} sobre={<>
      {div > 0 ? <>
        <div style={{ position: "absolute", left: 0, top: 0, width: 540 * div, height: 1920, background: N.ferrugem, opacity: 0.42 }} /><div style={{ position: "absolute", right: 0, top: 0, width: 540 * div, height: 1920, background: N.tintaS, opacity: 0.5 }} />
        <Svg><Traco pts={[[540, -20], [536, 900], [542, 1940]]} w={12} seed="div9" progresso={div} />
          <g transform={`translate(${-300 * (1 - div)} 0)`}><path d="M150 760 V1010" stroke={N.papelL} strokeWidth={44} strokeLinecap="round" /><circle cx={150} cy={1040} r={52} fill={N.ferrugemL} stroke={N.tinta} strokeWidth={8} /><path d={`M150 ${1010 - 230 * (0.3 + 0.7 * rampa(t, M.dois, PLANOS.p10))} V1010`} stroke={N.ferrugemL} strokeWidth={24} strokeLinecap="round" /><Traco pts={[[128, 760], [126, 1000]]} w={7} seed="t9a" /><Traco pts={[[172, 760], [174, 1000]]} w={7} seed="t9b" />
            {[0, 1, 2].map((i) => { const y = 1500 - ((t * 240 + i * 180) % 520); return <Traco key={i} pts={[[250 + i * 70, y], [280 + i * 70, y - 50], [240 + i * 70, y - 100], [276 + i * 70, y - 150]]} w={9} seed={`cal9${i}`} cor={N.papelL} opacidade={0.8} />; })}</g>
          <g transform={`translate(${300 * (1 - div)} ${20 * aperta})`}>{[0, 1, 2].map((i) => { const x = 700 + i * 120, y = 620 + ((t * 300 + i * 90) % 260); return <g key={i}><Traco pts={[[x, y - 150], [x + 2, y]]} w={16} seed={`ps9${i}`} cor={N.papelL} /><Traco pts={[[x - 34, y - 40], [x, y + 6], [x + 34, y - 40]]} w={16} seed={`ps9b${i}`} cor={N.papelL} /></g>; })}
            <path d="M760 1000 H1000 L1040 1130 H720 Z" fill={N.papelS} stroke={N.tinta} strokeWidth={9} strokeLinejoin="round" /><Traco pts={[[840, 1000], [850, 950], [910, 950], [920, 1000]]} w={10} seed="alca9" /></g>
        </Svg></> : null}
      <Astronauta x={p.x} y={p.y + Math.sin(t * 3) * 8} escala={p.ppu * U * (1 - 0.06 * aperta)} expr={div > 0.5 ? "medo" : "determinacao"} {...CAINDO} bE={[120, 24]} bD={[-126, -18]} corpo={Math.sin(t * 2.3) * 4} />
    </>}>
      <NuvensNanquim queda={t * 22} cores={[N.ocreL, N.papelL, N.ocre]} furo={5} n={130} seed={3} corContorno={N.ocreS} />
    </Cena>
  );
};
const V0: Vec3 = [0, 0, 0];
export const P10: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p10, PLANOS.p11, (x) => x), e = punch(t, M.chumbo, 0.9), larga = rampa(t, PLANOS.p10, PLANOS.p10 + 0.15, Easing.in(Easing.quad));
  const cam = camOrbita({ centro: [0, 0.3, 0], dist: 15 - 5 * rampa(t, M.chumbo, M.chumbo + 0.14, EASE_OUT_EXPO) - 0.8 * k, giro: -0.5 + 0.5 * k, elev: 0.34, fov: fovP(30, e) });
  return (
    <Cena cam={cam} fundo={CEU_VENUS} luz={[0.3, 0.8, 0.5]} sobre={<Svg>{[0, 1, 2, 3].map((i) => { const y = 1240 - ((t * 200 + i * 130) % 420); return <Traco key={i} pts={[[300 + i * 160, y], [326 + i * 160, y - 44], [290 + i * 160, y - 90]]} w={8} seed={`cal10${i}`} cor={N.papelL} opacidade={0.55} />; })}</Svg>}>
      <SoloNanquim tema="venus" /><ChumboNanquim derrete={rampa(t, M.chao10 + 0.1, PLANOS.p11 - 0.05, Easing.inOut(Easing.quad))} pos={[V0[0], 1.6 * (1 - larga), V0[2]]} esc={1.25} />
    </Cena>
  );
};
export const P11: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p11, PLANOS.p12, (x) => x), a = rampa(t, M.esmaga, M.esmaga + 0.4, EASE_OUT_EXPO), a2 = rampa(t, M.novecentos, M.agua, EASE_IN_OUT), f = fundura(t);
  const cam = camOrbita({ centro: [0, 1.75, 0], dist: 12.2 - 0.8 * k, giro: 0.3 - 0.3 * k, elev: 0.1, deslocPx: [110, -60] }), p = projetar(cam, A0), esc = p.ppu * U, sx = 1 - 0.3 * a - 0.12 * a2, sy = 1 - 0.14 * a - 0.14 * a2, treme = a > 0 ? Math.sin(t * 40) * 3 * (1 - a2 * 0.6) : 0;
  const R = { x: 110, y0: 520, y1: 1130 };
  return (
    <Cena cam={cam} fundo={mixCor(CEU_VENUS, "#B98A3E", a)} luz={[0.3, 0.8, 0.5]} sobre={<>
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${p.x}px ${p.y + 295 * esc}px`, transform: `translateX(${treme}px) scale(${sx}, ${sy})` }}><Astronauta x={p.x} y={p.y} escala={esc} expr={a > 0 ? "medo" : "determinacao"} bE={par([14, 10], [-8, -20], a)} bD={par([-14, -10], [8, 20], a)} pE={par([6, 4], [-4, 8], a)} pD={par([-6, -4], [4, -8], a)} cab={Math.sin(t * 30) * 2 * a} /></div>
      <Svg>
        {a > 0 ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const ang = (i / 8) * Math.PI * 2 + 0.2, r1 = 520 - 90 * a - 40 * a2 + Math.sin(t * 9 + i) * 10, x = p.x + Math.cos(ang) * r1, y = p.y - 120 + Math.sin(ang) * r1 * 1.25; return <g key={i} transform={`rotate(${(ang * 180) / Math.PI + 180} ${x} ${y})`}><Traco pts={[[x - 80, y], [x, y]]} w={14} seed={`es${i}`} cor={N.papelL} /><Traco pts={[[x - 30, y - 26], [x + 4, y], [x - 30, y + 26]]} w={14} seed={`esb${i}`} cor={N.papelL} /></g>; }) : null}
        {a > 0.3 ? [0, 1, 2, 3].map((i) => <Traco key={i} pts={[[p.x - 150 * sx + i * 90 * sx, p.y - 200 + i * 130], [p.x - 110 * sx + i * 90 * sx, p.y - 150 + i * 130], [p.x - 160 * sx + i * 90 * sx, p.y - 100 + i * 130]]} w={7} seed={`am${i}`} opacidade={0.8} />) : null}
        <path d={`M${R.x - 44} ${R.y0 - 8} H${R.x + 44} V${R.y1 + 8} H${R.x - 44} Z`} fill={N.papel} stroke={N.tinta} strokeWidth={8} />
        <rect x={R.x - 38} y={R.y0} width={76} height={(R.y1 - R.y0) * f} fill={N.petroleo} />
        {[0, 300, 600, 900].map((m) => { const y = R.y0 + ((R.y1 - R.y0) * m) / 900; return <g key={m}><line x1={R.x + 44} y1={y} x2={R.x + 68} y2={y} stroke={N.tinta} strokeWidth={7} /><Letra x={R.x + 76} y={y + 20} tam={62} cor={f >= m / 900 - 0.01 ? N.ocre : N.papelL} borda={N.tinta} ancora="start">{m}</Letra></g>; })}
        <Letra x={R.x + 60} y={R.y1 + 84} tam={56} cor={N.papelL} borda={N.tinta}>m de água</Letra>
        <Traco pts={[[R.x - 60, R.y0 + (R.y1 - R.y0) * f], [R.x - 40, R.y0 + (R.y1 - R.y0) * f]]} w={12} seed="marca11" cor={N.ocre} />
      </Svg>
    </>}>
      <SoloNanquim tema="venus" />
    </Cena>
  );
};

// ---------- JÚPITER (L12–L16) ----------
type Tons = [string, string, string];
const CAMADAS: { cores: Tons; fundo: string }[] = [
  { cores: [N.papelL, N.ocreL, N.papelS], fundo: "#EBD9B0" }, { cores: [N.ocreL, N.ocre, "#C9A877"], fundo: "#DDB877" }, { cores: [N.ocre, N.ferrugemL, N.ocreS], fundo: "#C4874E" },
  { cores: [N.ferrugemL, N.ferrugem, "#A8762A"], fundo: "#9A5A36" }, { cores: [N.ferrugem, N.ferrugemS, N.tintaL], fundo: "#5E3423" }, { cores: [N.tintaL, "#3E2B1F", N.tinta], fundo: "#22160F" },
];
const camada = (x: number) => { const i = Math.min(CAMADAS.length - 2, Math.max(0, Math.floor(x))), k = c01(x - i), a = CAMADAS[i], b = CAMADAS[i + 1]; return { cores: a.cores.map((c, j) => mixCor(c, b.cores[j], k)) as Tons, fundo: mixCor(a.fundo, b.fundo, k) }; };
export const P12: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p12, PLANOS.p13, (x) => x), sai = rampa(t, PLANOS.p12 + 0.1, M.pior + 0.25, Easing.inOut(Easing.cubic)), dist = 7.5 * (150 / 7.5) ** sai;
  const cam = camOrbita({ centro: [0, 0.3, 0], dist, giro: -0.12 + 0.2 * k, elev: 0.02 + 0.06 * sai }), p = projetar(cam, [0, 0, 0]);
  return (
    <Cena cam={cam} fundo={N.tintaS} luz={[-0.6, 0.5, 0.6]} sobre={<Astronauta x={p.x} y={p.y + Math.sin(t * 2) * 6} escala={p.ppu * U} expr="espanto" {...SOLTO} corpo={-4 + 8 * k} />}>
      <AstroNanquim tipo="jupiter" raio={230} pos={[50, -30, -340]} giro={0.6 + t * 0.02} inclinacao={0.08} contorno={0} />
    </Cena>
  );
};
/** nuvem que atravessa a câmera (borda dura, nunca fade): sobe pelo quadro em ~7 quadros */
const Atravessa: React.FC<{ t: number; em: number; cor: string; borda: string }> = ({ t, em, cor, borda }) => {
  const q = (t - em + 0.1) / 0.3;
  if (q < 0 || q > 1) return null;
  const y = 2300 - 3300 * q;
  return <Svg><path d={`M-80 ${y + 260} Q200 ${y - 40} 430 ${y + 90} Q640 ${y - 120} 820 ${y + 60} Q1000 ${y - 30} 1160 ${y + 220} V${y + 1300} Q800 ${y + 1460} 540 ${y + 1340} Q260 ${y + 1470} -80 ${y + 1280} Z`} fill={cor} stroke={borda} strokeWidth={12} strokeLinejoin="round" /></Svg>;
};
const Riscos: React.FC<{ t: number; v: number; cor: string }> = ({ t, v, cor }) => (<Svg>{Array.from({ length: 12 }, (_, i) => { const x = 60 + ((i * 173) % 980), y = 1900 - ((t * (900 + (i % 4) * 260) + i * 310) % 2100), l = (90 + (i % 3) * 70) * v; return Math.abs(x - 540) > 200 && l > 6 ? <Traco key={i} pts={[[x, y], [x, y + l]]} w={7} seed={`rq${i}`} cor={cor} opacidade={0.55 * v} /> : null; })}</Svg>);
const Caindo: React.FC<{ t: number; x: number; y: number; esc: number; v: number; expr: ExprAstro }> = ({ t, x, y, esc, v, expr }) => {
  const w = Math.sin(t * 9) * v, base = CAINDO, fim = SOLTO, k = 1 - v;
  return <Astronauta x={x} y={y + Math.sin(t * 2.2) * 8} escala={esc} expr={expr} bE={par([base.bE![0] + w * 12, base.bE![1]], fim.bE!, k)} bD={par([base.bD![0] + w * 10, base.bD![1]], fim.bD!, k)} pE={par([base.pE![0] + w * 9, base.pE![1]], fim.pE!, k)} pD={par([base.pD![0] - w * 9, base.pD![1]], fim.pD!, k)} corpo={Math.sin(t * 1.7) * 7 * v + 6 * k * Math.sin(t * 0.7)} />;
};
const camQueda = (t: number, k: number, giro: number, e = 0): Cam => camOrbita({ centro: [0, 0, 0], dist: 13 - 1.2 * k, giro, elev: 0.16, fov: fovP(30, e), deslocPx: [0, -90] });
export const P13: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p13, PLANOS.p14, (x) => x), c = camada(0.2 + 0.8 * k), cam = camQueda(t, k, -0.3 + 0.2 * k), p = projetar(cam, [0, 0, 0]);
  return (
    <Cena cam={cam} fundo={c.fundo} luz={[-0.4, 0.8, 0.5]} sobre={<><Riscos t={t} v={1} cor={N.papelL} /><Caindo t={t} x={p.x} y={p.y} esc={p.ppu * U} v={1} expr="medo" /><Atravessa t={t} em={M.chao13} cor={N.papelL} borda={N.ocreS} /><Atravessa t={t} em={M.nenhum + 0.12} cor={N.ocreL} borda={N.ocreS} /></>}>
      <NuvensNanquim queda={queda(t)} cores={c.cores} seed={11} corContorno={N.ocreS} />
    </Cena>
  );
};
export const P14: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p14, PLANOS.p15, (x) => x), e = punch(t, M.bate, 0.5), nivel = 1 + rampa(t, M.cai, M.cai + 0.12, EASE_OUT_EXPO) + rampa(t, M.nunca, M.nunca + 0.12, EASE_OUT_EXPO) + 0.8 * rampa(t, M.bate, M.bate + 0.12, EASE_OUT_EXPO);
  const c = camada(nivel), cam = camQueda(t, k, -0.1 + 0.3 * k, e), p = projetar(cam, [0, 0, 0]);
  return (
    <Cena cam={cam} fundo={c.fundo} luz={[-0.4, 0.8, 0.5]} sobre={<><Riscos t={t} v={1} cor={N.papelL} /><Caindo t={t} x={p.x} y={p.y} esc={p.ppu * U} v={1} expr="medo" /><Atravessa t={t} em={M.cai} cor={CAMADAS[2].cores[0]} borda={N.ferrugemS} /><Atravessa t={t} em={M.nunca} cor={CAMADAS[3].cores[0]} borda={N.ferrugemS} /><Atravessa t={t} em={M.bate} cor={CAMADAS[3].cores[1]} borda={N.tinta} /></>}>
      <NuvensNanquim queda={queda(t)} cores={c.cores} seed={11} corContorno={nivel > 2.4 ? N.tinta : N.ocreS} />
    </Cena>
  );
};
export const P15: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p15, PLANOS.p16, (x) => x), g = grosso(t), v = velocidade(t), c = camada(3.8 + 1.2 * g), cam = camQueda(t, k, 0.2 + 0.25 * k), p = projetar(cam, [0, 0, 0]);
  return (
    <Cena cam={cam} fundo={c.fundo} luz={[-0.4, 0.8, 0.5]} sobre={<><Riscos t={t} v={v} cor={N.ocreL} /><Caindo t={t} x={p.x} y={p.y} esc={p.ppu * U} v={v} expr={g > 0.6 ? "confusao" : "medo"} />
      <Svg style={{ opacity: 0.5 * g }}>{Array.from({ length: 46 }, (_, i) => <line key={i} x1={-200 + i * 42} y1={0} x2={-700 + i * 42} y2={1920} stroke={N.tintaS} strokeWidth={5} />)}</Svg></>}>
      <NuvensNanquim queda={queda(t)} cores={c.cores} seed={11} tamanho={1 + 0.7 * g} n={150} corContorno={N.tintaS} />
    </Cena>
  );
};
export const P16: React.FC = () => {
  const t = useT(), fim = fimDoPlano("p16"), k = rampa(t, PLANOS.p16, fim, (x) => x), chega = rampa(t, PLANOS.p16, M.boiando, EASE_OUT_EXPO), orb = rampa(t, M.boiando, fim, Easing.inOut(Easing.quad)), e = punch(t, M.sempre, 0.7), v = velocidade(t);
  const c = camada(5), cam = camOrbita({ centro: [0, 0.2, 0], dist: 15 - 3.4 * chega, giro: 0.45 + 1.05 * orb, elev: 0.16 - 0.1 * orb, fov: fovP(30, e), deslocPx: [0, -90] }), p = projetar(cam, [0, 0, 0]);
  return (
    <Cena cam={cam} fundo={c.fundo} luz={[-0.4, 0.8, 0.5]} sobre={<>
      <Svg style={{ opacity: 0.5 }}>{Array.from({ length: 46 }, (_, i) => <line key={i} x1={-200 + i * 42 + k * 30} y1={0} x2={-700 + i * 42 + k * 30} y2={1920} stroke={N.tintaS} strokeWidth={5} />)}</Svg>
      <Astronauta x={p.x} y={p.y + Math.sin(t * 1.4) * 10} escala={p.ppu * U} vista={orb > 0.5 ? "Q" : "F"} expr={t < M.para ? "confusao" : t < M.sempre ? "neutro" : "alivio"} bE={par(CAINDO.bE!, [34, 14], c01(1 - v * 3))} bD={par(CAINDO.bD!, [-30, -18], c01(1 - v * 3))} pE={[12, 14]} pD={[-8, -12]} corpo={-6 + Math.sin(t * 0.9) * 5 + 8 * orb} cab={4 * orb} />
    </>}>
      <NuvensNanquim queda={queda(t) + (t - M.para > 0 ? (t - M.para) * 0.35 : 0)} cores={c.cores} seed={11} tamanho={1.7} n={150} furo={9} corContorno={N.tintaS} />
    </Cena>
  );
};

/** capa: ele tirando o capacete, os quatro planetas atrás */
export const CenaCapa: React.FC = () => (
  <Cena cam={camFila(0.6, 0.4)} sobre={<><Astronauta x={AX} y={AY} escala={AE} expr="determinacao" {...SOLTO} bE={[30, 160]} bD={[-56, -150]} capacete={false} /><CapaceteSolto x={AX + 190} y={AY - 130 * AE - 230} escala={AE} rot={20} /></>}>
    <Fila giro={0.4} aceso={() => 1} />
  </Cena>
);
