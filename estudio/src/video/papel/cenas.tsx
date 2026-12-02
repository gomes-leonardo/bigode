// Planos do Short "papel": um por fala (P01..P16). Constante: a folha / pilha de papel, sempre no centro exato da tela
// (toda câmera orbita em volta dela). Cor reservada: marfim claro = só o papel. Paleta bege claro + nanquim sépia.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing } from "remotion";
import { BlocoPapel, EASE_OUT_EXPO, GloboNanquim, NANQUIM as N, Traco } from "../../kit";
import { NuvensNanquim, SoloNanquim } from "../../kit/mundos3d";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { BEGE, CX, CY, Caderno, Cena, Cidade, Dedo, ESPACO, Estrelas3D, FocoRaso, Galaxia, HaloAtmosfera, LadoEscuro, MacoDobrado, Mesa, Numero, PilhaArco, PilhaDobrando, PilhaTorre, PoeiraFina, RasgoNoVinco, SolLiso, Svg, TeiaCosmica, Tijolo, c01, camP, foraDoArco, hash, linear, luzRasante, milhar, mix, mola, ppuDe, projetor, pulso, punch, rampa, useT } from "./base";
import { DURACAO, FPS, M, PLANOS, SUB, T } from "./tempo";

// ---------- L1 e L16: macro extremo de UMA dobra (uma única folha, vinco arredondado e contínuo) ----------
// A folha é uma malha só (PilhaArco de 1 camada), virada em "tenda": o vinco é o cume arredondado e a folha segue plana
// dos dois lados. `A` = inclinação de cada lado (rad). A face de fora da curva (onde as fibras esticam) fica para cima.
const TF = 0.07, RF = 0.3, LF = 4.4, WF = 8, XD = 1.15; // espessura, raio de dentro do vinco, lado, largura; x da borda direita
const A0 = 0.44; // inclinação de cada lado no frame 0
const LUZ_VINCO = luzRasante(1.95, 15); // rasante de 15°, vinda de trás e da esquerda, atravessando o vinco
const XG = XD - WF / 2;
/** leva um ponto local da PilhaArco (dobra de ângulo 2A) para o mundo da tenda */
const naTenda = (A: number, p: Vec3): Vec3 => { const c = Math.cos(-A), s = Math.sin(-A), y1 = p[1] * c - p[2] * s, z1 = p[1] * s + p[2] * c; return [XG - p[0], -y1 + TF * Math.cos(A) + LF * Math.sin(A), z1]; };
const Tenda: React.FC<{ A: number; rasgo?: boolean }> = ({ A, rasgo = false }) => (
  <group position={[XG, TF * Math.cos(A) + LF * Math.sin(A), 0]} rotation={[0, 0, Math.PI]}><group rotation={[-A, 0, 0]}>
    <PilhaArco phi={2 * A} T={TF} R0={RF} L={LF} W={WF} camadas={1} contorno={0.011} relevo={0.4} />
    {rasgo ? <RasgoNoVinco a0={A} x0={-WF / 2 + 0.75} x1={-WF / 2 + 1.95} T={TF} R0={RF} abre={A * 0.55} /> : null}
  </group></group>
);
const QuadroVinco: React.FC<{ t: number; A: number; e: number; k: number; dedos: number; rasgo?: boolean }> = ({ t, A, e, k, dedos, rasgo = false }) => {
  const cume = (x: number, da = 0, dr = 0.004) => naTenda(A, foraDoArco(A + da, XG - x, TF, RF, dr)), topo = cume(XD - 0.6);
  const cam = camP({ centro: [XD - 0.45, topo[1] - 0.22, 0], dist: 6.4 - 0.5 * k, giro: 0.92 - 0.16 * k, elev: 0.62 + 0.04 * k, e }), pj = projetor(cam);
  const pe = pj(cume(XD - 0.35)), pd = pj(cume(XD - 2.3));
  return (
    <Cena cam={cam} luz={LUZ_VINCO} alvo={[XD - 2, 0, 0]} amb={0.56} dir={1.2} sobre={<>
      <Svg>
        {/* fibras esticadas NO vinco: fios finos deitados sobre a curva, atravessando a dobra (não pontas soltas) */}
        {Array.from({ length: 96 }, (_, i) => { const x = XD - 0.04 - hash(i, 41) * 3.6, l = A * (0.5 + 1.3 * hash(i, 43)), m = (hash(i, 42) - 0.5) * Math.max(0, 2 * A - l) , a0 = Math.max(-A * 0.98, m - l / 2), a1 = Math.min(A * 0.98, m + l / 2), dr = 0.002 + 0.003 * hash(i, 44), dx = 0.06 * (hash(i, 45) - 0.5); return <Traco key={i} pts={[pj(cume(x - dx, a0, dr)), pj(cume(x, (a0 + a1) / 2, dr)), pj(cume(x + dx, a1, dr))]} w={i % 3 ? 2 : 2.8} seed={`fv${i}`} cor={i % 3 ? N.tintaL : "#FFFDF6"} opacidade={i % 3 ? 0.4 : 0.8} />; })}
        {rasgo ? Array.from({ length: 30 }, (_, i) => { const x = XD - 0.8 - hash(i, 51) * 1.1, w = A * (0.5 + 0.45 * hash(i, 52)); return <Traco key={`b${i}`} pts={[pj(cume(x, -w, 0.01)), pj(cume(x + 0.03 * (hash(i, 53) - 0.5), 0, 0.04)), pj(cume(x, w, 0.01))]} w={2.8} seed={`br${i}`} cor={i % 2 ? "#FFFDF6" : N.tintaL} opacidade={0.9} />; }) : null}
      </Svg>
      <FocoRaso y={960} faixa={640} forca={9} />
      {dedos > 0 ? <Svg><Dedo x={pd[0] - 1000 * (1 - dedos)} y={pd[1] - 30 + 5 * Math.sin(t * 9)} rot={-104} esc={1.0} /><Dedo x={pd[0] - 1000 * (1 - dedos) + 30} y={pd[1] + 96 + 5 * Math.sin(t * 9)} rot={-80} esc={0.95} unha={false} /><Dedo x={pe[0] + 1000 * (1 - dedos)} y={pe[1] - 20 + 5 * Math.cos(t * 8)} rot={102} esc={1.0} /><Dedo x={pe[0] + 1000 * (1 - dedos) - 20} y={pe[1] + 104 + 5 * Math.cos(t * 8)} rot={80} esc={0.95} unha={false} /></Svg> : null}
    </>}>
      <Mesa />
      <Tenda A={A} rasgo={rasgo} />
      {rasgo ? <BlocoPapel larg={0.4} esp={0.045} prof={0.28} pos={naTenda(A, [XG - (XD - 0.12), -0.04, 0.8])} rot={[A + 0.06, 0.5, 0.08]} contorno={0.012} fibra={0.8} /> : null}
    </Cena>
  );
};
export const P01: React.FC = () => {
  const t = useT(), k = rampa(t, 0, PLANOS.p02, linear), fecha = rampa(t, M.folha1, M.meio + 0.05, (x) => x * x * (3 - 2 * x)), A = mix(A0, 1.22, fecha), e = punch(t, M.meio, 0.5);
  if (t >= SUB.sombra) {
    // sub-corte: a sombra da dobra caindo na mesa (câmera baixa, de lado)
    const q = rampa(t, SUB.sombra, PLANOS.p02, linear);
    return (<Cena cam={camP({ centro: [XD - 1.6, 1.7, 0.6], dist: 17 - 1.5 * q, giro: 1.05 - 0.2 * q, elev: 0.2, e })} luz={LUZ_VINCO} alvo={[XD - 2, 0, 1]} amb={0.56} dir={1.2} area={12} sobre={<FocoRaso y={960} faixa={1000} forca={6} />}><Mesa /><Tenda A={A} /></Cena>);
  }
  return <QuadroVinco t={t} A={A} e={e} k={k} dedos={rampa(t, 0, M.folha1, EASE_OUT_EXPO)} />;
};
export const P16: React.FC = () => {
  const t = useT(), fim = (DURACAO - 1) / FPS, k = rampa(t, PLANOS.p16, fim, (x) => 1 - (1 - x) ** 3);
  return <QuadroVinco t={t - fim} A={A0} e={0} k={-0.7 * (1 - k)} dedos={0} rasgo />;
};
export const CenaCapa: React.FC = () => <QuadroVinco t={0} A={A0 * 1.15} e={0.3} k={0} dedos={0.8} />;

// ---------- L2–L3: a pilha engrossando de perfil (cada dobra dobra a espessura) ----------
const TL = 0.09; // espessura de UMA camada no macro
type Est = { k: number; L: number; D: number; cx: number; cz: number; eixo: "x" | "z"; cai: number; camX: number; dist: number };
// estado ANTES de cada dobra: a base (metade que fica) e a aba (metade que vem por cima); a quina da frente-esquerda nunca sai do lugar
const DOBRAS: Est[] = [
  { k: 1, L: 7, D: 8, cx: -3.5, cz: 0, eixo: "x", cai: M.dobro, camX: -6.2, dist: 3.3 },
  { k: 2, L: 7, D: 4, cx: -3.5, cz: 2, eixo: "z", cai: SUB.quatro + 0.14, camX: -6.2, dist: 3.9 },
  { k: 4, L: 3.5, D: 4, cx: -5.25, cz: 2, eixo: "x", cai: M.novo1, camX: -6.0, dist: 5.4 },
  { k: 8, L: 3.5, D: 2, cx: -5.25, cz: 3, eixo: "z", cai: M.e3, camX: -6.0, dist: 7.4 },
  { k: 16, L: 1.75, D: 2, cx: -6.125, cz: 3, eixo: "x", cai: M.novo2, camX: -6.125, dist: 10.5 },
];
const FINAL = { k: 32, L: 1.75, D: 2, cx: -6.125, cz: 3, camX: -6.125, dist: 14 };
const estadoPilha = (t: number) => {
  const i = DOBRAS.findIndex((d) => t < d.cai), d = i < 0 ? null : DOBRAS[i], ant = i < 0 ? DOBRAS[DOBRAS.length - 1] : i > 0 ? DOBRAS[i - 1] : null, atual = d ?? FINAL;
  const ang = d ? Math.PI * rampa(t, d.cai - 0.36, d.cai, Easing.in(Easing.quad)) : 0, q = ant ? rampa(t, ant.cai, ant.cai + 0.28, EASE_OUT_EXPO) : 1;
  // altura visível: a da base, mais a aba quando ela já vem chegando
  const H = atual.k * TL, Hant = ant ? ant.k * TL : H;
  return { d, atual, ang, camX: ant ? mix(ant.camX, atual.camX, q) : atual.camX, dist: ant ? mix(ant.dist, atual.dist, q) : atual.dist, H: mix(Hant, H, q), bate: ant ? pulso(t, ant.cai, 0.3) : 0, caiAnt: ant ? ant.cai : -9 };
};
const QuadroPilha: React.FC<{ t: number; giro: number; elev: number; aprox?: number; dedo?: boolean; e?: number }> = ({ t, giro, elev, aprox = 0, dedo = true, e = 0 }) => {
  const s = estadoPilha(t), cam = camP({ centro: [s.camX, s.H / 2 + (s.d && s.ang > 2.2 ? s.H * 0.25 : 0), 4], dist: s.dist * (1 - aprox) * (1 - 0.05 * s.bate), giro, elev, e }), pj = projetor(cam);
  const aperta = t - s.caiAnt, topo = pj([s.camX + 0.25, s.H, 3.3]);
  return (
    <Cena cam={cam} luz={luzRasante(2.45, 22)} alvo={[-5, 0, 3]} sobre={<>
      {s.bate > 0 ? <Svg>{[-1, 1].map((l) => Array.from({ length: 4 }, (_, i) => { const p0 = pj([s.camX + l * (1.2 + i * 0.5) * (s.dist / 6), s.H, 4.02]); return <Traco key={`${l}${i}`} pts={[[p0[0], p0[1] - 14], [p0[0] + l * 10, p0[1] - 14 - 70 * s.bate]]} w={7} seed={`bt${l}${i}`} opacidade={s.bate} />; }))}</Svg> : null}
      {dedo && aperta > 0.02 && aperta < 0.5 ? <Svg><Dedo x={topo[0]} y={topo[1] - 700 * (1 - rampa(aperta, 0.02, 0.14, EASE_OUT_EXPO)) - 900 * rampa(aperta, 0.32, 0.5, Easing.in(Easing.quad))} rot={8} esc={Math.min(1.3, 5 / s.dist + 0.35)} /></Svg> : null}
      <FocoRaso y={960} faixa={900} forca={6} />
    </>}>
      <Mesa />
      <PilhaDobrando k={s.atual.k} L={s.atual.L} D={s.atual.D} cx={s.atual.cx} cz={s.atual.cz} T={TL} eixo={s.d ? s.d.eixo : null} ang={s.ang} />
    </Cena>
  );
};
export const P02: React.FC = () => {
  const t = useT(), sub = t >= SUB.quatro, k = sub ? rampa(t, SUB.quatro, PLANOS.p03, linear) : rampa(t, PLANOS.p02, SUB.quatro, linear);
  return <QuadroPilha t={t} giro={sub ? -0.42 + 0.1 * k : 0.34 - 0.1 * k} elev={sub ? 0.3 : 0.2} aprox={0.08 * k} e={punch(t, M.dobro, 0.5)} />;
};
export const P03: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p03, PLANOS.p04, linear);
  return <QuadroPilha t={t} giro={0.5 - 0.22 * k} elev={0.24} aprox={0.1 * k} dedo={false} />;
};

// ---------- L4: sete dobras = a altura de um caderno (1 unidade = 1 cm) ----------
const BL = { larg: 2.6, prof: 1.8 }; // a pilha de 7 dobras em tamanho real: 2,6 × 1,8 × 1,28 cm
const CadernoL4: React.FC = () => <Caderno pos={[1.6, 0, -12.6]} rot={0.1} larg={15} prof={21} />;
export const P04: React.FC = () => {
  const t = useT();
  if (t < SUB.contagem) {
    const q = rampa(t, PLANOS.p04, SUB.contagem, linear), n = [2, 4, 8, 16, 32, 64, 128][Math.min(6, Math.floor(7 * rampa(t, T(4), M.ja, linear)))];
    return (
      <Cena cam={camP({ centro: [0, 0.64, 0.9], dist: 6.6 + 2.6 * q, giro: 0.62 - 0.2 * q, elev: 0.2 })} luz={luzRasante(2.6, 20)} sobre={<><FocoRaso y={960} faixa={760} forca={7} /><Numero txt={`${n} CAMADAS`} y={560} tam={104} esc={1 + 0.08 * pulso(t, T(4) + (Math.log2(n) - 1) * ((M.ja - T(4)) / 7), 0.12)} /></>}>
        <Mesa /><BlocoPapel larg={BL.larg} esp={1.28} prof={BL.prof} camadas={128} pos={[0, 0.64, 0]} contorno={0.03} fibra={1.6} /><CadernoL4 />
      </Cena>
    );
  }
  const q = rampa(t, SUB.contagem, PLANOS.p05, linear), e = punch(t, M.caderno, 0.5);
  return (
    <Cena cam={camP({ centro: [0, 0.64, 0], dist: 56 - 6 * q, giro: 0.42 - 0.22 * q, elev: 0.2, e })} luz={luzRasante(2.6, 20)} alvo={[0, 0, -8]} area={26} sobre={<FocoRaso y={960} faixa={1100} forca={5} />}>
      <Mesa /><BlocoPapel larg={BL.larg} esp={1.28} prof={BL.prof} camadas={128} pos={[0, 0.64, 0]} contorno={0.05} fibra={1.6} /><CadernoL4 />
    </Cena>
  );
};

// ---------- L5: dez dobras = a altura de um tijolo ----------
export const P05: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p05, PLANOS.p06, linear), passos = [T(5), M.dobras5, M.altura5], n = passos.reduce((s, em) => s + mola(t, em, 0.4), 0), h = 1.28 * 2 ** n, kk = 128 * 2 ** passos.filter((em) => t >= em).length;
  const cai = rampa(t, M.tijolo - 0.3, M.tijolo, Easing.in(Easing.quad)), e = punch(t, M.tijolo, 0.5), treme = pulso(t, M.tijolo, 0.25) * Math.sin(t * 90) * 0.12;
  return (
    <Cena cam={camP({ centro: [0, Math.max(1.4, h * 0.5) + treme, 0], dist: 26 + 84 * rampa(t, T(5), M.altura5 + 0.3) - 4 * k, giro: 0.36 - 0.2 * k, elev: 0.18, e })} luz={luzRasante(2.6, 24)} alvo={[2, 0, -6]} area={30}>
      <Mesa /><BlocoPapel larg={BL.larg} esp={h} prof={BL.prof} camadas={kk} pos={[0, h / 2, 0]} contorno={0.06} fibra={1.6} />
      <Caderno pos={[-11, 0, -13]} rot={-0.25} larg={15} prof={21} />
      <Tijolo pos={[5.6, 70 * (1 - cai) ** 2, -2]} rot={0.5} larg={6} alt={10.24} prof={19} />
    </Cena>
  );
};

// ---------- L6: vinte dobras = um prédio de trinta andares (1 unidade = 10 m) ----------
const CenaCidade: React.FC<{ dist: number; cy: number; giro: number; e?: number; nuvem?: number; elev?: number }> = ({ dist, cy, giro, e = 0, nuvem = 0, elev = 0.14 }) => (
  <Cena cam={camP({ centro: [0, cy, 0], dist, giro, elev, e })} luz={luzRasante(2.55, 26)} area={36} fundo="#F3EBD6"><Cidade nuvem={nuvem} /><PilhaTorre de={0} ate={10.6} larg={1.35} prof={1.0} passo={0.3} seed={3} contorno={0.035} /></Cena>
);
export const P06: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p06, PLANOS.p07, linear), z = rampa(t, PLANOS.p06, M.dobras6, EASE_OUT_EXPO);
  return <CenaCidade dist={mix(5.5, 47, z) - 3 * k} cy={mix(1.2, 5.4, z)} giro={0.7 - 0.32 * k} e={punch(t, M.predio, 0.4) + punch(t, M.andares, 0.4)} nuvem={rampa(t, M.dobras6, PLANOS.p07 + 1.5, linear)} />;
};

// ---------- L7: o papel não cresceu (a folha intacta); quem cresceu foi a conta (tela dividida) ----------
const CenaFolha: React.FC<{ dist: number; giro: number }> = ({ dist, giro }) => (
  <Cena cam={camP({ centro: [0, 0.02, 0], dist, giro, elev: 0.62 })} luz={luzRasante(2.3, 24)}><Mesa /><BlocoPapel larg={2.97} esp={0.03} prof={2.1} pos={[0, 0.016, 0]} contorno={0.014} fibra={1.2} /></Cena>
);
const Metade: React.FC<{ lado: 0 | 1; children: React.ReactNode }> = ({ lado, children }) => (
  <div style={{ position: "absolute", left: lado * 540, top: 0, width: 540, height: 1920, overflow: "hidden" }}><div style={{ position: "absolute", left: -270, top: 0, width: 1080, height: 1920 }}>{children}</div></div>
);
export const P07: React.FC = () => {
  const t = useT();
  if (t < SUB.tela2) { const q = rampa(t, PLANOS.p07, SUB.tela2, linear); return <AbsoluteFill><CenaFolha dist={11 - 1.6 * q - 0.8 * punch(t, M.nao7, 0.4)} giro={0.5 - 0.25 * q} /><FocoRaso y={960} faixa={1000} forca={6} /></AbsoluteFill>; }
  const q = rampa(t, SUB.tela2, PLANOS.p08, linear), n = 2 ** (1 + 19 * rampa(t, M.quem, M.conta, linear));
  return (
    <AbsoluteFill style={{ background: BEGE }}>
      <Metade lado={0}><CenaFolha dist={15 - 1.5 * q} giro={0.3 + 0.2 * q} /></Metade>
      <Metade lado={1}><CenaCidade dist={52 - 4 * q} cy={5.4} giro={0.5 - 0.2 * q} /></Metade>
      <Svg><Traco pts={[[CX, -20], [CX + 3, 960], [CX, 1940]]} w={12} seed="divide" /></Svg>
      <Numero txt={`${milhar(n)} CAMADAS`} y={452} tam={88} esc={1 + 0.07 * pulso(t, M.conta, 0.25)} />
    </AbsoluteFill>
  );
};

// ---------- L8: trinta dobras passam o céu dos aviões (1 unidade = 1 km) ----------
export const P08: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p08, PLANOS.p09, linear), sobe = 7 + 7 * rampa(t, PLANOS.p08, PLANOS.p09, Easing.inOut(Easing.quad)), av = rampa(t, M.avioes - 0.25, PLANOS.p09, linear), xa = 1180 - 1300 * av, ya = 1010 - 60 * av;
  return (
    <Cena cam={camP({ centro: [0, sobe, 0], dist: 34 - 3 * k, giro: 0.62 - 0.3 * k, elev: 0.03, e: punch(t, M.ceu, 0.4) })} luz={luzRasante(2.5, 30)} alvo={[0, sobe, 0]} area={40} fundo="#F3EBD6" atras={<AbsoluteFill style={{ background: `linear-gradient(to bottom, ${N.petroleoS} 0%, ${N.petroleo} ${16 - 8 * k}%, #9DB7B5 ${46 - 14 * k}%, #F3EBD6 ${78 - 10 * k}%)` }} />} sobre={<Svg>
      {t >= M.avioes - 0.25 ? <g><Traco pts={[[xa + 60, ya + 4], [xa + 300, ya + 14], [xa + 620, ya + 30]]} w={7} seed="rastro8" cor="#F3EBD6" opacidade={0.9} /><g transform={`translate(${xa} ${ya}) rotate(4) scale(0.62)`}><path d="M-80 0 L56 -15 L90 0 L56 15 Z M-6 -8 L-44 -70 L-12 -70 L30 -10 Z M-6 8 L-44 70 L-12 70 L30 10 Z M-74 -4 L-98 -34 L-80 -34 L-58 -6 Z" fill={N.tinta} transform="scale(-1 1)" /></g></g> : null}
    </Svg>}>
      <group position={[0, 2.6, 0]}><NuvensNanquim queda={0} altura={3.4} raio={48} furo={2.2} n={230} tamanho={0.5} cores={["#F4EEDF", "#E9E1CE", "#DDD4BE"]} corContorno="#A89878" seed={8} /></group>
      <PilhaTorre de={-4} ate={sobe + 13} larg={1.5} prof={1.15} passo={0.5} seed={5} contorno={0.045} />
    </Cena>
  );
};

// ---------- L9 (virada): na dobra 42 o papel sai da Terra ----------
const corMix = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), c01(k)).getHexString()}`;
export const CenaTerra: React.FC<{ kk: number; e?: number }> = ({ kk, e = 0 }) => {
  const h = 0.8 + 29 * kk ** 2.2, dist = mix(14, 62, kk), yc = 5 + h;
  return (
    <Cena cam={camP({ centro: [0, yc, 0], dist, giro: 0.7 - 0.45 * kk, elev: 0.1, e })} luz={[1, 0.22, 0.2]} alvo={[0, yc, 0]} area={30} amb={0.24} dir={1.45} fundo={corMix(N.petroleoS, ESPACO, kk * 2.4)}>
      <Estrelas3D op={c01(kk * 2.6 - 0.1)} />
      <GloboNanquim raio={5} lat={-12} lon={-50 + 26 * kk} /><LadoEscuro raio={5} luz={[1, 0.22, 0.2]} />
      <HaloAtmosfera raio={5} espessura={0.13} />
      <PilhaTorre de={4.9} ate={yc + 24} larg={0.5 + 0.03 * dist} prof={0.38 + 0.023 * dist} passo={0.36} seed={7} contorno={0.02 + 0.0012 * dist} />
    </Cena>
  );
};
export const P09: React.FC = () => { const t = useT(); return <CenaTerra kk={rampa(t, PLANOS.p09, PLANOS.p10, Easing.inOut(Easing.quad))} e={punch(t, M.quarenta, 0.4) + punch(t, M.sai, 0.4)} />; };

// ---------- L10: ele encosta na Lua ----------
export const P10: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p10, PLANOS.p11, linear), cai = rampa(t, PLANOS.p10, M.encosta, Easing.in(Easing.quad)), y0 = 4.5 * (1 - cai), d = t - M.encosta, treme = pulso(t, M.encosta, 0.3) * Math.sin(t * 80) * 0.08;
  const g = React.useMemo(() => ({ aro: new THREE.TorusGeometry(1, 0.1, 8, 40), ma: new THREE.MeshStandardMaterial({ color: "#B5A27C", roughness: 1 }) }), []);
  return (
    <Cena cam={camP({ centro: [0, 0.9 + treme, 0], dist: 17 - 2.5 * k, giro: 0.6 - 0.4 * k, elev: 0.13, e: punch(t, M.encosta, 0.5) + punch(t, M.lua, 0.3) })} luz={luzRasante(2.7, 22)} area={24} amb={0.3} dir={1.5} fundo={ESPACO}>
      <Estrelas3D />
      <SoloNanquim tema="lua" seed={4} />
      <mesh geometry={g.aro} material={g.ma} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[3.2, 3.2, 1.6]} receiveShadow castShadow />
      <PilhaTorre de={y0} ate={y0 + 22} larg={0.44} prof={0.34} passo={0.16} seed={9} contorno={0.02} />
      <PoeiraFina d={d} />
      <GloboNanquim raio={2.2} lat={10} lon={-40} pos={[-7, 26, -34]} /><LadoEscuro raio={2.2} luz={luzRasante(2.7, 22)} pos={[-7, 26, -34]} /><HaloAtmosfera raio={2.2} espessura={0.14} pos={[-7, 26, -34]} />
    </Cena>
  );
};

// ---------- L11: cinquenta e uma dobras passam do Sol ----------
export const P11: React.FC = () => {
  const t = useT(), z = rampa(t, M.uma11, PLANOS.p12, Easing.inOut(Easing.cubic)), dist = 17 * (520 / 17) ** z, k = rampa(t, PLANOS.p11, PLANOS.p12, linear);
  const g = React.useMemo(() => ({ aro: new THREE.TorusGeometry(1, 0.006, 6, 128), m: new THREE.MeshBasicMaterial({ color: "#CDBE9C" }), bola: new THREE.SphereGeometry(1, 24, 16), mp: ["#B49F78", "#8FB0B4", "#D9C9A0", "#C9A877", "#A89878"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1 })) }), []);
  return (
    <Cena cam={camP({ centro: [0, 0, 0], dist, giro: 0.55 - 0.3 * k, elev: 0.06 + 0.3 * z, e: punch(t, M.sol, 0.4) })} luz={[-0.9, 0.3, 0.6]} amb={0.2} dir={0.5} fundo={ESPACO}>
      <Estrelas3D raio={900} op={0.5 + 0.5 * z} />
      <pointLight position={[0, 0, -7]} intensity={Math.PI * 1.6} decay={0} />
      <SolLiso raio={5} pos={[0, 0, -7]} />
      {[14, 22, 34, 60, 110].map((r, i) => <group key={i} position={[0, 0, -7]} rotation={[Math.PI / 2 - 0.42, 0, 0.1]}><mesh geometry={g.aro} material={g.m} scale={[r, r, 1 + dist * 0.03]} /><mesh geometry={g.bola} material={g.mp[i]} position={[Math.cos(t * (0.9 - i * 0.15) + i * 2) * r, Math.sin(t * (0.9 - i * 0.15) + i * 2) * r, 0]} scale={0.6 + dist * 0.008 + i * 0.3} /></group>)}
      <PilhaTorre de={-36 * 0.016 * dist} ate={36 * 0.016 * dist} larg={0.034 * dist} prof={0.026 * dist} passo={0.016 * dist} seed={11} contorno={0.0016 * dist} />
    </Cena>
  );
};

// ---------- L12: oitenta e três dobras atravessam a galáxia ----------
export const P12: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p12, PLANOS.p13, linear), sobe = rampa(t, M.atravessa - 0.1, M.inteira, Easing.inOut(Easing.quad)), dist = 60 - 6 * k, ppu = ppuDe(dist), topo = mix(0.6, 11.4, sobe);
  return (
    <Cena cam={camP({ centro: [0, 0, 0], dist, giro: -0.3 + 0.6 * k, elev: 0.05 + 0.1 * k, e: punch(t, M.inteira, 0.4) })} luz={[0.9, 0.25, 0.5]} area={16} amb={0.35} dir={1.2} fundo={ESPACO} sobre={<Svg>{pulso(t, M.inteira, 0.5) > 0 ? <circle cx={CX} cy={CY - 11.4 * ppu} r={30 + 90 * (1 - pulso(t, M.inteira, 0.5))} fill="none" stroke={N.papelL} strokeWidth={8 * pulso(t, M.inteira, 0.5)} /> : null}</Svg>}>
      <fog attach="fog" args={[ESPACO, dist - 2, dist + 15]} />
      <Estrelas3D raio={500} op={0.8} />
      <group rotation={[0, 0.6, Math.PI / 2]}><Galaxia giro={t * 0.2} tam={0.2} /></group>
      <PilhaTorre de={-11.4} ate={topo} larg={0.95} prof={0.72} passo={0.52} seed={13} contorno={0.07} />
    </Cena>
  );
};

// ---------- L13–L14: a teia cósmica e a borda de tudo que dá pra enxergar ----------
const CenaCosmos: React.FC<{ dist: number; meia: number; giro: number; orbita: number; e?: number; pontas?: [number, number] }> = ({ dist, meia, giro, orbita, e = 0, pontas = [0, 0] }) => {
  const ppu = ppuDe(dist, e), R = 10 * ppu * 1.012, casca = React.useMemo(() => ({ g: new THREE.SphereGeometry(10.1, 48, 32), m: new THREE.MeshBasicMaterial({ color: "#2A2018", side: THREE.BackSide, fog: false }) }), []), passo = 0.0085 * dist;
  return (
    <Cena cam={camP({ centro: [0, 0, 0], dist, giro: orbita, elev: 0.12, e })} luz={[0.9, 0.25, 0.5]} area={16} amb={0.35} dir={1.2} fundo={ESPACO} sobre={<Svg>
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={N.tinta} strokeWidth={16} /><circle cx={CX} cy={CY} r={R} fill="none" stroke="#CDBE9C" strokeWidth={6} strokeDasharray="3 16" strokeLinecap="round" />
      {pontas.map((p, i) => (p > 0 ? <circle key={i} cx={CX} cy={CY + (i ? 1 : -1) * R} r={26 + 80 * (1 - p)} fill="none" stroke={N.papelL} strokeWidth={9 * p} /> : null))}
    </Svg>}>
      <fog attach="fog" args={[ESPACO, dist - 3, dist + 13]} />
      <Estrelas3D raio={700} op={0.6} />
      <mesh geometry={casca.g} material={casca.m} />
      <TeiaCosmica giro={giro} tam={0.26} />
      <PilhaTorre de={-meia} ate={meia} larg={0.011 * dist} prof={0.0085 * dist} passo={passo} seed={15} contorno={0.0009 * dist} />
    </Cena>
  );
};
export const P13: React.FC = () => {
  const t = useT(), z = rampa(t, PLANOS.p13, M.chega, EASE_OUT_EXPO), k = rampa(t, PLANOS.p13, PLANOS.p14, linear), toca = pulso(t, M.borda, 0.5);
  return <CenaCosmos dist={mix(30, 84, z) - 2 * k} meia={mix(5.5, 10, rampa(t, M.chega, M.borda, Easing.inOut(Easing.quad)))} giro={0.15 * (t - PLANOS.p13)} orbita={-0.2 + 0.3 * k} e={punch(t, M.tudo13, 0.5)} pontas={[toca, toca]} />;
};
export const P14: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p14, PLANOS.p15, linear);
  return <CenaCosmos dist={82 - 5 * k} meia={10} giro={0.15 * (PLANOS.p14 - PLANOS.p13) + 0.34 * (t - PLANOS.p14)} orbita={0.1 + 0.45 * k} e={punch(t, M.enxergar, 0.3)} pontas={[pulso(t, M.ponta1, 0.45), pulso(t, M.ponta2, 0.45)]} />;
};

// ---------- L15 (revelação): na vida real o papel trava na sétima ----------
const MC = { n: 10, t: 0.062, folga: 0.03, R0: 0.09, L: 1.05, W: 1.7 };
export const P15: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p15, PLANOS.p16, linear), forca = rampa(t, M.vida, M.trava, Easing.out(Easing.quad)), volta = mola(t, M.setima, 0.5), treme = t >= M.papel15 && t < M.setima ? Math.sin(t * 70) * 0.012 : 0;
  const phi = 1.15 + 0.85 * forca - 0.45 * volta + treme, e = punch(t, M.mas, 0.5) + punch(t, M.trava, 0.5), C = MC.n * (MC.t + MC.folga) + MC.R0;
  const cam = camP({ centro: [0.2, C * 0.9, 0.1], dist: 8.2 - 0.9 * k, giro: 0.95 - 0.22 * k, elev: 0.24, e }), pj = projetor(cam), rasga = c01(forca * 1.3 - 0.2) * (1 - 0.3 * volta);
  // face de FORA da curva do maço (a camada de baixo é a de fora): raio C
  const fora = (a: number, x: number): Vec3 => [x, C - Math.cos(a) * (C + 0.01), -Math.sin(a) * (C + 0.01)];
  return (
    <Cena cam={cam} luz={luzRasante(2.5, 52)} alvo={[0, 0, 0]} amb={0.58} dir={0.55} sobre={<>
      <Svg>
        {rasga > 0.02 ? [0.34, 0.5, 0.64].map((u, i) => { const a = phi * u, pts: Pt[] = Array.from({ length: 9 }, (_, j) => pj(fora(a + 0.04 * Math.sin(j * 2.3 + i), -MC.W / 2 + (MC.W * j) / 8))); return (<g key={i}>
          <Traco pts={pts} w={4 + 10 * rasga * (i === 1 ? 1 : 0.6)} seed={`rg${i}`} progresso={c01(rasga * 1.4 - i * 0.12)} />
          {Array.from({ length: Math.round(34 * rasga) }, (_, j) => { const x = -MC.W / 2 + MC.W * hash(j, 30 + i), w = 0.05 + 0.09 * hash(j, 33 + i); return <Traco key={j} pts={[pj(fora(a - w, x)), pj(fora(a, x + 0.02))  , pj(fora(a + w, x))]} w={2.6} seed={`fb${i}${j}`} cor={j % 2 ? "#FFFDF6" : N.tintaL} opacidade={0.85} />; })}
        </g>); }) : null}
      </Svg>
      <FocoRaso y={960} faixa={820} forca={8} />
    </>}>
      <Mesa /><MacoDobrado phi={phi} {...MC} />
    </Cena>
  );
};
