// Planos do Short "papel": um por fala (P01..P16). Constante: a folha / pilha de papel, sempre no centro exato da tela
// (toda câmera orbita em volta dela). Cor reservada: marfim claro = só o papel. Paleta bege claro + nanquim sépia.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing } from "remotion";
import { BlocoPapel, EASE_OUT_EXPO, GloboNanquim, NANQUIM as N, Planeta3D, Traco } from "../../kit";
import { NuvensNanquim, SoloNanquim } from "../../kit/mundos3d";
import type { Pt } from "../../kit/lib/tinta";
import type { Vec3 } from "../../kit/Planeta3D";
import { BEGE, CX, CY, Caderno, Cena, Cidade, Coluna, Dedo, Dobra, ESP, ESPACO, Estrelas, FiaposTela, FocoRaso, Galaxia, MaoPinca, Mesa, Numero, PilhaArco, PilhaDobrando, Svg, TeiaCosmica, Tijolo, c01, camP, hash, linear, luzRasante, milhar, mix, mola, ppuDe, projetor, pulso, punch, rampa, useT } from "./base";
import { DURACAO, FPS, M, PLANOS, SUB, T } from "./tempo";

// ---------- L1 e L16: macro extremo do vinco ----------
const A0 = 0.3; // abertura de cada aba no frame 0 (rad): a folha segue plana dos dois lados do vinco
const PROF = 5, XD = 1.25; // fundo de cada aba; x da borda direita da folha (dentro do quadro: mostra a espessura)
const LUZ_VINCO = luzRasante(1.95, 15); // rasante de 15°, vinda de trás e da esquerda, atravessando o vinco
const QuadroVinco: React.FC<{ t: number; fecha: number; e: number; k: number; maos: number; rasgo?: number }> = ({ t, fecha, e, k, maos, rasgo = 0 }) => {
  const perto = A0 * (1 - fecha), longe = mix(-A0, Math.PI - 0.035, fecha), h = PROF * Math.sin(perto) + ESP;
  const cam = camP({ centro: [0, h, 0], dist: 8 - 0.6 * k, giro: 0.5 - 0.16 * k, elev: 0.74 + 0.05 * k, e }), pj = projetor(cam);
  const v0 = pj([-5, h, 0]), v1 = pj([XD, h, 0]), pe = pj([XD, ESP, PROF * Math.cos(perto)]);
  return (
    <Cena cam={cam} luz={LUZ_VINCO} alvo={[0, 0, 0]} sobre={<>
      <Svg>
        {Array.from({ length: 26 }, (_, i) => { const u = 0.06 + i * 0.036, x = mix(v0[0], v1[0], u), y = mix(v0[1], v1[1], u) + 8, l = 70 + 90 * hash(i, 71); return <line key={i} x1={x} y1={y} x2={x - l * 0.5} y2={y + l} stroke={N.tintaL} strokeWidth={3} strokeLinecap="round" opacity={0.3 * (1 - fecha)} />; })}
        <Traco pts={[v0, [mix(v0[0], v1[0], 0.5), mix(v0[1], v1[1], 0.5) + 2], v1]} w={7} seed="vinco" />
        <Traco pts={[v1, pe]} w={6} seed="bordaD" opacidade={0.9} />
        <line x1={v0[0]} y1={v0[1] - 6} x2={v1[0]} y2={v1[1] - 6} stroke="#FFFDF6" strokeWidth={4} opacity={0.9 * (1 - fecha)} />
        <FiaposTela a={v0} b={v1} n={170} tam={30} seed={3} />
        <FiaposTela a={v1} b={pe} n={70} tam={26} seed={5} lado={-1} />
        {rasgo > 0 ? <FiaposTela a={pj([-0.62, h, 0])} b={pj([0.62, h, 0])} n={120} tam={58} seed={9} /> : null}
      </Svg>
      <FocoRaso y={960} faixa={620} forca={9} />
      {maos > 0 ? <Svg><MaoPinca x={-330 + 600 * maos} y={mix(v0[1], v1[1], 0.3) + 150 * fecha + Math.sin(t * 9) * 3} lado={1} abre={1 - fecha} esc={0.8} /><MaoPinca x={1440 - 560 * maos} y={mix(v0[1], v1[1], 0.86) + 150 * fecha + Math.cos(t * 8) * 3} lado={-1} abre={1 - fecha} esc={0.8} /></Svg> : null}
    </>}>
      <Mesa />
      <Dobra perto={perto} longe={longe} rasgo={rasgo} x0={XD - 4} fiapos={0} />
      {rasgo > 0 ? <group position={[-1.5, h - 2.5 * Math.sin(perto) + 0.03, 2.5 * Math.cos(perto)]} rotation={[perto, 0.5, 0]}><BlocoPapel larg={0.62} esp={0.05} prof={0.4} pos={[0, 0.03, 0]} rot={[0.12, 0, 0.1]} contorno={0.02} fibra={0.7} /></group> : null}
    </Cena>
  );
};
export const P01: React.FC = () => {
  const t = useT(), k = rampa(t, 0, PLANOS.p02, linear), fecha = rampa(t, M.folha1, M.meio + 0.05, (x) => x * x * (3 - 2 * x)), maos = rampa(t, 0, M.folha1, EASE_OUT_EXPO), e = punch(t, M.meio, 0.5);
  if (t >= SUB.sombra) {
    // sub-corte: a sombra do vinco caindo na mesa (câmera baixa, de lado)
    const q = rampa(t, SUB.sombra, PLANOS.p02, linear), perto = A0 * (1 - fecha), longe = mix(-A0, Math.PI - 0.035, fecha);
    return (<Cena cam={camP({ centro: [XD - 2, 0.6, 1.4], dist: 15 - 1.5 * q, giro: 1.25 - 0.2 * q, elev: 0.14, e })} luz={LUZ_VINCO} sobre={<FocoRaso y={960} faixa={760} forca={7} />}><Mesa /><Dobra perto={perto} longe={longe} x0={XD - 4} fiapos={0} /></Cena>);
  }
  return <QuadroVinco t={t} fecha={fecha} e={e} k={k} maos={maos} />;
};
export const P16: React.FC = () => {
  const t = useT(), fim = (DURACAO - 1) / FPS, k = rampa(t, PLANOS.p16, fim, (x) => 1 - (1 - x) ** 3);
  return <QuadroVinco t={t - fim} fecha={0} e={0} k={-0.6 * (1 - k)} maos={0} rasgo={1} />;
};
export const CenaCapa: React.FC = () => <QuadroVinco t={0} fecha={0} e={0} k={0} maos={0.5} />;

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
export const P04: React.FC = () => {
  const t = useT();
  if (t < SUB.contagem) {
    const q = rampa(t, PLANOS.p04, SUB.contagem, linear), n = [2, 4, 8, 16, 32, 64, 128][Math.min(6, Math.floor(7 * rampa(t, T(4), M.ja, linear)))];
    return (
      <Cena cam={camP({ centro: [0, 0.64, 0.9], dist: 6.6 + 2.6 * q, giro: 0.62 - 0.2 * q, elev: 0.2 })} luz={luzRasante(2.6, 20)} sobre={<><FocoRaso y={960} faixa={760} forca={7} /><Numero txt={`${n} CAMADAS`} y={560} tam={104} esc={1 + 0.08 * pulso(t, T(4) + (Math.log2(n) - 1) * ((M.ja - T(4)) / 7), 0.12)} /></>}>
        <Mesa /><BlocoPapel larg={BL.larg} esp={1.28} prof={BL.prof} camadas={128} pos={[0, 0.64, 0]} contorno={0.03} fibra={1.6} /><Caderno pos={[4.6, 0, -9.6]} rot={0.18} larg={10.5} prof={14.8} />
      </Cena>
    );
  }
  const q = rampa(t, SUB.contagem, PLANOS.p05, linear), e = punch(t, M.caderno, 0.5);
  return (
    <Cena cam={camP({ centro: [0, 0.64, 0], dist: 40 - 5 * q, giro: 0.5 - 0.24 * q, elev: 0.2, e })} luz={luzRasante(2.6, 20)} area={22} sobre={<FocoRaso y={960} faixa={1000} forca={5} />}>
      <Mesa /><BlocoPapel larg={BL.larg} esp={1.28} prof={BL.prof} camadas={128} pos={[0, 0.64, 0]} contorno={0.05} fibra={1.6} /><Caderno pos={[4.6, 0, -9.6]} rot={0.18} larg={10.5} prof={14.8} />
    </Cena>
  );
};

// ---------- L5: dez dobras = a altura de um tijolo ----------
export const P05: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p05, PLANOS.p06, linear), passos = [T(5), M.dobras5, M.altura5], n = passos.reduce((s, em) => s + mola(t, em, 0.4), 0), h = 1.28 * 2 ** n, kk = 128 * 2 ** passos.filter((em) => t >= em).length;
  const cai = rampa(t, M.tijolo - 0.3, M.tijolo, Easing.in(Easing.quad)), e = punch(t, M.tijolo, 0.5), treme = pulso(t, M.tijolo, 0.25) * Math.sin(t * 90) * 0.12;
  return (
    <Cena cam={camP({ centro: [0, Math.max(1.4, h * 0.5) + treme, 0], dist: 26 + 62 * rampa(t, T(5), M.altura5 + 0.3) - 4 * k, giro: 0.42 - 0.2 * k, elev: 0.16, e })} luz={luzRasante(2.6, 24)} area={30}>
      <Mesa /><BlocoPapel larg={BL.larg} esp={h} prof={BL.prof} camadas={kk} pos={[0, h / 2, 0]} contorno={0.06} fibra={1.6} />
      <Caderno pos={[-9.5, 0, -6]} rot={-0.3} larg={10.5} prof={14.8} />
      <Tijolo pos={[7.4, 60 * (1 - cai) ** 2, -8]} rot={-0.1} larg={9} alt={10.24} prof={19} />
    </Cena>
  );
};

// ---------- L6: vinte dobras = um prédio de trinta andares (1 unidade = 10 m) ----------
const Torre: React.FC<{ alt?: number }> = ({ alt = 10.5 }) => <BlocoPapel larg={0.7} esp={alt} prof={0.7} camadas={640} pos={[0, alt / 2, 0]} contorno={0.045} fibra={1.2} />;
const CenaCidade: React.FC<{ dist: number; cy: number; giro: number; e?: number; nuvem?: number; elev?: number }> = ({ dist, cy, giro, e = 0, nuvem = 0, elev = 0.14 }) => (
  <Cena cam={camP({ centro: [0, cy, 0], dist, giro, elev, e })} luz={luzRasante(2.55, 26)} area={36} fundo="#F3EBD6"><Cidade nuvem={nuvem} /><Torre /></Cena>
);
export const P06: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p06, PLANOS.p07, linear), z = rampa(t, PLANOS.p06, M.dobras6, EASE_OUT_EXPO);
  return <CenaCidade dist={mix(4.5, 47, z) - 3 * k} cy={mix(0.9, 5.4, z)} giro={0.62 - 0.3 * k} e={punch(t, M.predio, 0.4) + punch(t, M.andares, 0.4)} nuvem={rampa(t, M.dobras6, PLANOS.p07 + 1.5, linear)} />;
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
  if (t < SUB.tela2) { const q = rampa(t, PLANOS.p07, SUB.tela2, linear); return <AbsoluteFill><CenaFolha dist={11 - 1.6 * q + 0.8 * punch(t, M.nao7, 0.4) * -1} giro={0.5 - 0.25 * q} /><FocoRaso y={960} faixa={1000} forca={6} /></AbsoluteFill>; }
  const q = rampa(t, SUB.tela2, PLANOS.p08, linear), n = 2 ** (1 + 19 * rampa(t, M.quem, M.conta, linear));
  return (
    <AbsoluteFill style={{ background: BEGE }}>
      <Metade lado={0}><CenaFolha dist={15 - 1.5 * q} giro={0.3 + 0.2 * q} /></Metade>
      <Metade lado={1}><CenaCidade dist={52 - 4 * q} cy={5.4} giro={0.4 - 0.2 * q} /></Metade>
      <Svg><Traco pts={[[CX, -20], [CX + 3, 960], [CX, 1940]]} w={12} seed="divide" /></Svg>
      <Numero txt={`${milhar(n)} CAMADAS`} y={452} tam={88} esc={1 + 0.07 * pulso(t, M.conta, 0.25)} />
    </AbsoluteFill>
  );
};

// ---------- L8: trinta dobras passam o céu dos aviões (1 unidade = 1 km) ----------
export const P08: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p08, PLANOS.p09, linear), sobe = 7 + 7 * rampa(t, PLANOS.p08, PLANOS.p09, Easing.inOut(Easing.quad)), av = rampa(t, M.avioes - 0.25, PLANOS.p09, linear), xa = 1180 - 1300 * av, ya = 1010 - 60 * av;
  return (
    <Cena cam={camP({ centro: [0, sobe, 0], dist: 34 - 3 * k, giro: 0.35 - 0.3 * k, elev: 0.03, e: punch(t, M.ceu, 0.4) })} luz={luzRasante(2.6, 30)} area={40} fundo="#F3EBD6" atras={<AbsoluteFill style={{ background: `linear-gradient(to bottom, ${N.petroleoS} 0%, ${N.petroleo} ${16 - 8 * k}%, #9DB7B5 ${46 - 14 * k}%, #F3EBD6 ${78 - 10 * k}%)` }} />} sobre={<Svg>
      {t >= M.avioes - 0.25 ? <g><Traco pts={[[xa + 60, ya + 4], [xa + 300, ya + 14], [xa + 620, ya + 30]]} w={7} seed="rastro8" cor="#F3EBD6" opacidade={0.9} /><g transform={`translate(${xa} ${ya}) rotate(4) scale(0.62)`}><path d="M-80 0 L56 -15 L90 0 L56 15 Z M-6 -8 L-44 -70 L-12 -70 L30 -10 Z M-6 8 L-44 70 L-12 70 L30 10 Z M-74 -4 L-98 -34 L-80 -34 L-58 -6 Z" fill={N.tinta} transform="scale(-1 1)" /></g></g> : null}
    </Svg>}>
      <group position={[0, 2.6, 0]}><NuvensNanquim queda={0} altura={3.4} raio={48} furo={1.5} n={230} tamanho={0.5} cores={["#F4EEDF", "#E9E1CE", "#DDD4BE"]} corContorno="#A89878" seed={8} /></group>
      <Coluna de={-8} ate={160} raio={0.34} contorno={0.05} passo={5} />
    </Cena>
  );
};

// ---------- L9 (virada): na dobra 42 o papel sai da Terra ----------
const corMix = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), c01(k)).getHexString()}`;
export const CenaTerra: React.FC<{ kk: number; t: number; e?: number }> = ({ kk, t, e = 0 }) => {
  const h = 0.5 + 29.5 * kk ** 2.2, dist = mix(7, 62, kk), atmos = React.useMemo(() => ({ g: new THREE.SphereGeometry(5.22, 64, 40), m: new THREE.MeshBasicMaterial({ color: N.petroleoL, side: THREE.BackSide, transparent: true, opacity: 0.55 }), g2: new THREE.SphereGeometry(5.5, 64, 40), m2: new THREE.MeshBasicMaterial({ color: N.petroleo, side: THREE.BackSide, transparent: true, opacity: 0.35 }) }), []);
  return (
    <Cena cam={camP({ centro: [0, 5 + h, 0], dist, giro: 0.3 - 0.3 * kk, elev: 0.08, e })} luz={[0.75, 0.35, 0.55]} area={12} amb={0.4} dir={1.2} fundo={corMix(N.petroleoS, ESPACO, kk * 2.4)} atras={<Estrelas t={t} op={c01(kk * 2.6 - 0.15)} desce={kk * 260} />}>
      <GloboNanquim raio={5} lat={-12} lon={-50 + 20 * kk} />
      <mesh geometry={atmos.g} material={atmos.m} /><mesh geometry={atmos.g2} material={atmos.m2} />
      <Coluna de={4.9} ate={520} raio={0.13 + 0.004 * dist} contorno={0.02 + 0.0012 * dist} passo={3 + dist * 0.12} />
    </Cena>
  );
};
export const P09: React.FC = () => { const t = useT(); return <CenaTerra kk={rampa(t, PLANOS.p09, PLANOS.p10, Easing.inOut(Easing.quad))} t={t} e={punch(t, M.quarenta, 0.4) + punch(t, M.sai, 0.4)} />; };

// ---------- L10: ele encosta na Lua ----------
export const P10: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p10, PLANOS.p11, linear), cai = rampa(t, PLANOS.p10, M.encosta, Easing.in(Easing.quad)), y0 = 4.5 * (1 - cai), d = t - M.encosta, treme = pulso(t, M.encosta, 0.3) * Math.sin(t * 80) * 0.08;
  const g = React.useMemo(() => ({ bola: new THREE.SphereGeometry(1, 16, 12), m: new THREE.MeshStandardMaterial({ color: "#D8CCB0", roughness: 1 }), aro: new THREE.TorusGeometry(1, 0.1, 8, 40), ma: new THREE.MeshStandardMaterial({ color: "#B5A27C", roughness: 1 }) }), []);
  return (
    <Cena cam={camP({ centro: [0, 0.9 + treme, 0], dist: 17 - 2.5 * k, giro: 0.5 - 0.35 * k, elev: 0.13, e: punch(t, M.encosta, 0.5) + punch(t, M.lua, 0.3) })} luz={luzRasante(2.7, 24)} area={24} amb={0.4} dir={1.3} fundo={ESPACO} atras={<Estrelas t={t} />}>
      <SoloNanquim tema="lua" seed={4} />
      <mesh geometry={g.aro} material={g.ma} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[3.2, 3.2, 1.6]} receiveShadow castShadow />
      <Coluna de={y0} ate={400} raio={0.42} contorno={0.05} passo={5} />
      {d > 0 ? Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2 + 0.3, r = 0.8 + 3.0 * (1 - Math.exp(-d * 3.2)) * (0.6 + 0.6 * hash(i, 3)), s = (0.2 + 0.24 * hash(i, 4)) * Math.max(0, 1 - d / 1.5) * Math.min(1, d * 12); return s > 0.02 ? <mesh key={i} geometry={g.bola} material={g.m} position={[Math.cos(a) * r, 0.15 + 0.7 * Math.sin(Math.min(1, d * 1.4) * Math.PI) * (0.4 + hash(i, 5)), Math.sin(a) * r]} scale={[s * 1.6, s * 0.8, s * 1.6]} /> : null; }) : null}
      <GloboNanquim raio={2.2} lat={10} lon={-40} pos={[-7, 26, -34]} />
    </Cena>
  );
};

// ---------- L11: cinquenta e uma dobras passam do Sol ----------
export const P11: React.FC = () => {
  const t = useT(), z = rampa(t, M.uma11, PLANOS.p12, Easing.inOut(Easing.cubic)), dist = 17 * (520 / 17) ** z, k = rampa(t, PLANOS.p11, PLANOS.p12, linear);
  const g = React.useMemo(() => ({ aro: new THREE.TorusGeometry(1, 0.006, 6, 128), m: new THREE.MeshBasicMaterial({ color: "#CDBE9C" }), cx: new THREE.BoxGeometry(1, 1, 1), ms: new THREE.MeshBasicMaterial({ color: N.tintaS }), bola: new THREE.SphereGeometry(1, 16, 12), mp: new THREE.MeshBasicMaterial({ color: "#B49F78" }) }), []), esc = 0.3 + dist * 0.012;
  return (
    <Cena cam={camP({ centro: [0, 0, 0], dist, giro: 0.25 - 0.2 * k, elev: 0.3 * z, e: punch(t, M.sol, 0.4) })} amb={0.9} dir={0} fundo={ESPACO} atras={<Estrelas t={t} op={0.4 + 0.6 * z} />}>
      <Planeta3D tipo="sol" raio={5} cor="#F2D98C" posicao={[0, 0, -7]} volume={0.6} branco={0.55} />
      {[14, 22, 34, 60, 110].map((r, i) => <group key={i} position={[0, 0, -7]} rotation={[Math.PI / 2 - 0.42, 0, 0.1]}><mesh geometry={g.aro} material={g.m} scale={[r, r, 1 + dist * 0.03]} /><mesh geometry={g.bola} material={g.mp} position={[Math.cos(t * (0.9 - i * 0.15) + i * 2) * r, Math.sin(t * (0.9 - i * 0.15) + i * 2) * r, 0]} scale={0.5 + dist * 0.006} /></group>)}
      <Coluna de={-2600} ate={2600} raio={0.14 * esc} contorno={0.05 * esc} basico />
      {z < 0.45 ? <mesh geometry={g.cx} material={g.ms} position={[0, 0, 0.02]} scale={[0.14 * esc * 2 + 0.1 * esc, 9.6, 0.14 * esc * 2]} /> : null}
    </Cena>
  );
};

// ---------- L12: oitenta e três dobras atravessam a galáxia ----------
export const P12: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p12, PLANOS.p13, linear), sobe = rampa(t, M.atravessa - 0.1, M.inteira, Easing.inOut(Easing.quad)), dist = 60 - 6 * k, ppu = ppuDe(dist), topo = mix(0.5, 11.4, sobe);
  return (
    <Cena cam={camP({ centro: [0, 0, 0], dist, giro: 0.2 * k, elev: 0.05, e: punch(t, M.inteira, 0.4) })} amb={1} dir={0} fundo={ESPACO} atras={<Estrelas t={t} op={0.7} />} sobre={<Svg>{pulso(t, M.inteira, 0.5) > 0 ? <circle cx={CX} cy={CY - 11.4 * ppu} r={30 + 90 * (1 - pulso(t, M.inteira, 0.5))} fill="none" stroke={N.papelL} strokeWidth={8 * pulso(t, M.inteira, 0.5)} /> : null}</Svg>}>
      <group rotation={[0, 0.6, Math.PI / 2]}><Galaxia giro={t * 0.18} tam={0.2} /></group>
      <Coluna de={-11.4} ate={topo} raio={0.11} contorno={0.07} basico />
    </Cena>
  );
};

// ---------- L13–L14: a teia cósmica e a borda de tudo que dá pra enxergar ----------
const CenaCosmos: React.FC<{ t: number; dist: number; meia: number; giro: number; e?: number; pontas?: [number, number] }> = ({ t, dist, meia, giro, e = 0, pontas = [0, 0] }) => {
  const ppu = ppuDe(dist, e), R = 10 * ppu * 1.012, casca = React.useMemo(() => ({ g: new THREE.SphereGeometry(10.1, 48, 32), m: new THREE.MeshBasicMaterial({ color: "#241B14", side: THREE.BackSide }) }), []);
  return (
    <Cena cam={camP({ centro: [0, 0, 0], dist, giro: 0, elev: 0.12, e })} amb={1} dir={0} fundo={ESPACO} sobre={<Svg>
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={N.tinta} strokeWidth={16} /><circle cx={CX} cy={CY} r={R} fill="none" stroke="#CDBE9C" strokeWidth={6} strokeDasharray="3 16" strokeLinecap="round" />
      {pontas.map((p, i) => (p > 0 ? <circle key={i} cx={CX} cy={CY + (i ? 1 : -1) * R} r={26 + 80 * (1 - p)} fill="none" stroke={N.papelL} strokeWidth={9 * p} /> : null))}
    </Svg>}>
      <mesh geometry={casca.g} material={casca.m} />
      <TeiaCosmica giro={giro} tam={0.24} />
      <Coluna de={-meia} ate={meia} raio={0.1 + dist * 0.0009} contorno={0.06 + dist * 0.0006} basico />
    </Cena>
  );
};
export const P13: React.FC = () => {
  const t = useT(), z = rampa(t, PLANOS.p13, M.chega, EASE_OUT_EXPO), k = rampa(t, PLANOS.p13, PLANOS.p14, linear), toca = pulso(t, M.borda, 0.5);
  return <CenaCosmos t={t} dist={mix(30, 84, z) - 2 * k} meia={mix(5.5, 10, rampa(t, M.chega, M.borda, Easing.inOut(Easing.quad)))} giro={0.15 * (t - PLANOS.p13)} e={punch(t, M.tudo13, 0.5)} pontas={[toca, toca]} />;
};
export const P14: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p14, PLANOS.p15, linear);
  return <CenaCosmos t={t} dist={82 - 5 * k} meia={10} giro={0.15 * (PLANOS.p14 - PLANOS.p13) + 0.34 * (t - PLANOS.p14)} e={punch(t, M.enxergar, 0.3)} pontas={[pulso(t, M.ponta1, 0.45), pulso(t, M.ponta2, 0.45)]} />;
};

// ---------- L15 (revelação): na vida real o papel trava na sétima ----------
export const P15: React.FC = () => {
  const t = useT(), k = rampa(t, PLANOS.p15, PLANOS.p16, linear), forca = rampa(t, M.vida, M.trava, Easing.out(Easing.quad)), volta = mola(t, M.setima, 0.5), treme = t >= M.papel15 && t < M.setima ? Math.sin(t * 70) * 0.012 : 0;
  const phi = 1.25 + 0.72 * forca - 0.42 * volta + treme, T15 = 0.9, R0 = 0.22, rc = R0 + T15, W = 2.4, e = punch(t, M.mas, 0.5) + punch(t, M.trava, 0.5);
  const cam = camP({ centro: [0, 1.2, -0.2], dist: 13.5 - 1.5 * k, giro: 1.2 - 0.25 * k, elev: 0.2, e }), pj = projetor(cam), rasga = c01(forca * 1.3 - 0.2) * (1 - 0.3 * volta);
  // pontos da face de FORA da curva (onde as fibras esticam e rasgam): ângulo a ao longo do arco, x ao longo da largura
  const fora = (a: number, x: number): Vec3 => [x, T15 + R0 - Math.cos(a) * rc, -Math.sin(a) * rc];
  return (
    <Cena cam={cam} luz={luzRasante(2.5, 52)} alvo={[0, 0, 0]} amb={0.58} dir={0.55} sobre={<>
      <Svg>
        {rasga > 0.02 ? [0.32, 0.5, 0.66].map((u, i) => { const a = phi * u, pts: Pt[] = Array.from({ length: 9 }, (_, j) => pj(fora(a + 0.035 * Math.sin(j * 2.3 + i), -W / 2 + (W * j) / 8))); return (<g key={i}><Traco pts={pts} w={5 + 12 * rasga * (i === 1 ? 1 : 0.6)} seed={`rg${i}`} progresso={c01(rasga * 1.4 - i * 0.12)} /><FiaposTela a={pts[0]} b={pts[8]} n={Math.round(70 * rasga)} tam={20 + 34 * rasga} seed={40 + i} /></g>); }) : null}
      </Svg>
      <FocoRaso y={960} faixa={760} forca={8} />
    </>}>
      <Mesa /><PilhaArco phi={phi} T={T15} R0={R0} W={W} />
    </Cena>
  );
};
