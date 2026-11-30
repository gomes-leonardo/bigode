// As cenas do Short de Saturno, presas às palavras da narração (tempo.ts). Regras da skill edicao-shorts-dark: mostrar a
// ação, algo novo a cada 1,5-2,5 s, entradas com spring/easeOutExpo, zoom-punch na ênfase e na revelação, Ken Burns
// lento, cortes secos. Um mecanismo só: não tem chão, você cai no gás até a pressão destruir o corpo, longe do núcleo.
// O último plano volta à composição do frame 0 (loop).
import React from "react";
import { spring } from "remotion";
import { Avatar, POSES, mistura } from "./avatar";
import { Aneis, Banheira, Baforadas, Corte, Espaco, Faixas, Manchete, NuvemPassa, ParedesGas, Respingo, Riscos, Saturno, Seta, SetasPressao, Terra, TopoNuvens } from "./pecas";
import { AVATAR, COR, EASE_SAIDA_EXPO, EASE_SUAVE, FONTE_TITULO } from "./tema";
import { DURACAO, FPS, L, Lfim, P } from "./tempo";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const prog = (f: number, a: number, b: number) => clamp((f - a) / Math.max(1, b - a));
const f1 = (n: number) => n.toFixed(1);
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
const Rotulo: React.FC<{ x: number; y: number; t: string; tam?: number; cor?: string }> = ({ x, y, t, tam = 46, cor = COR.branco }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={900} fontSize={tam} fill={cor} stroke={COR.preto} strokeWidth={tam * 0.18} strokeLinejoin="round" paintOrder="stroke">{t}</text>
);

// ---------- frame 0 (e o fim, para o loop): o pulo em Saturno, rosto em choque, nuvens subindo, sem chão ----------
/** t = quadros desde o começo do vídeo (no fim, negativo: os quadros antes do primeiro). `pergunta` 0..1 = a pergunta
 *  final entrando em baixo (no loop ela sai e o resto do quadro é o mesmo do frame 0) */
export const Gancho: React.FC<{ t: number; pergunta?: number; punchEm?: number }> = ({ t, pergunta, punchEm }) => {
  const z = (1 + 0.035 * EASE_SUAVE(clamp(t / 88))) * punch(t, L(1)) * (punchEm !== undefined ? punch(t, punchEm) : 1);
  const treme = t >= 1 && t < 22 ? 12 * Math.exp(-(t - 1) / 5) : 0;
  return (
    <>
      <Camera z={z} dx={treme * Math.sin(t * 2.6)} dy={treme * Math.cos(t * 3.1)} cy={1050}>
        <Espaco />
        <Aneis cx={600} cy={1010 - 0.5 * t} rx={800} ry={700} rot={-14} />
        <TopoNuvens y={1240} sobe={5 * t} />
        <Riscos f={t} vertical n={18} vel={34} cor={COR.creme} op={0.55} vao={[200, 820]} />
        {/* rosto (do topo do cabelo ao queixo) = 780 px = 41 % da altura; braços para cima saindo do quadro */}
        <Avatar id="g" x={505} y={893} s={1.42} pose={POSES.queda} expr="choque" vento={1} olhar={[0, -14]} />
      </Camera>
      <Manchete y={350} linhas={[{ t: [{ t: "CADÊ O " }, { t: "CHÃO?", cor: COR.acento }], tam: 116 }]} />
      {pergunta !== undefined && <Manchete y={1370} k={pergunta} linhas={[{ t: "VOCÊ PULARIA", tam: 96 }, { t: "EM QUAL?", tam: 110, cor: COR.acento }]} />}
    </>
  );
};

export type Cena = { n: number; de: number; ate: number; C: React.FC<{ f: number }> };
export const CENAS: Cena[] = [
  // 0. "Você pulou em Saturno. Cadê o chão?" (zoom-punch na pergunta)
  { n: 0, de: 0, ate: L(2), C: ({ f }) => <Gancho t={f} /> },
  // 1. "A gravidade no topo é quase a da Terra." Terra x Saturno lado a lado; as setas da gravidade crescem quase iguais
  {
    n: 1, de: L(2), ate: L(3), C: ({ f }) => {
      const de = L(2), q = P(2, "quase");
      const kE = entra(f, de), kD = entra(f, de + 5), seta = entra(f, q, 120);
      return (
        <>
          <Camera z={1 + 0.04 * EASE_SUAVE(prog(f, de, L(3)))} cy={900}>
            <Espaco />
            <defs>
              <clipPath id="painelE"><rect x={-200} y={-200} width={740} height={2400} /></clipPath>
              <clipPath id="painelD"><rect x={540} y={-200} width={740} height={2400} /></clipPath>
            </defs>
            <g transform={`translate(${f1((1 - kE) * -120)} 0)`} clipPath="url(#painelE)">
              <Terra x={290} y={1065} r={72} id="terraIcone" />
              <Avatar id="e1" x={290} y={545 + 8 * Math.sin(f / 9)} s={0.19} pose={POSES.emPe} expr="neutro" />
              <Seta x={120} y={640} comp={300 * seta} cor={COR.azulClaro} />
              <Rotulo x={290} y={1440} t="TERRA" />
            </g>
            <g transform={`translate(${f1((1 - kD) * 120)} 0)`} clipPath="url(#painelD)">
              <Saturno x={790} y={1065} r={62} id="saturnoIcone" />
              <Avatar id="d1" x={790} y={545 + 8 * Math.sin(f / 9 + 1)} s={0.19} pose={POSES.emPe} expr="neutro" />
              <Seta x={620} y={640} comp={320 * seta} cor={COR.acento} />
              <Rotulo x={790} y={1440} t="SATURNO" />
            </g>
            <path d="M540 260 L540 1500" stroke={COR.branco} strokeWidth={8} />
          </Camera>
          <Manchete y={350} k={entra(f, q)} linhas={[{ t: [{ t: "QUASE A " }, { t: "DA TERRA", cor: COR.acento }], tam: 100 }]} fonte="FONTE: NASA" />
        </>
      );
    },
  },
  // 2. "E Saturno até flutuaria numa banheira." (a imagem da própria NASA): Saturno cai na banheira e boia
  {
    n: 2, de: L(3), ate: L(4), C: ({ f }) => {
      const de = L(3), cai = P(3, "banheira");
      const u = prog(f, de, cai) ** 2; // cai acelerando
      const boia = f < cai ? 0 : Math.exp(-(f - cai) / 18) * Math.sin((f - cai) / 3.2);
      const sy = 170 + (834 - 170) * u + 40 * boia;
      return (
        <>
          <Camera z={1 + 0.06 * EASE_SUAVE(prog(f, de, L(4)))} cy={950}>
            <Espaco />
            <Banheira x={505} y={900} s={0.92} onda={f < cai ? 0 : Math.exp(-(f - cai) / 20) * Math.sin((f - cai) / 2.6)} parte="tras" />
            <Saturno x={505} y={sy} r={150} id="saturnoBanho" inc={-14 + 6 * boia} />
            <Banheira x={505} y={900} s={0.92} onda={f < cai ? 0 : Math.exp(-(f - cai) / 20) * Math.sin((f - cai) / 2.6)} parte="frente" />
            <Respingo x={505} y={800} k={prog(f, cai, cai + 22)} />
          </Camera>
        </>
      );
    },
  },
  // 3. "Então você também flutuaria, certo?" + respiro: o personagem boia no topo das nuvens, de boia, confiante
  {
    n: 3, de: L(4), ate: L(5), C: ({ f }) => {
      const de = L(4), hold = Lfim(4);
      const bob = 12 * Math.sin((f - de) / 7);
      const relaxa = EASE_SUAVE(prog(f, hold + 2, hold + 16));
      // "tenta nadar": braços remando enquanto fala; no respiro, para, dá um pulinho e abre os braços, confiante
      const rema = f < hold ? Math.sin((f - de) / 4.5) : 0;
      const pulinho = -46 * Math.sin(Math.PI * prog(f, hold + 2, hold + 16));
      const nado = { bE: [94 + 26 * rema, 8 + 22 * rema], bD: [94 - 26 * rema, 8 - 22 * rema], pE: [12, -8], pD: [8, -12] } as Parameters<typeof mistura>[0];
      return (
        <>
          <Camera z={1 + 0.05 * EASE_SUAVE(prog(f, de, L(5)))} cy={1000}>
            <Espaco />
            <Aneis cx={600} cy={990} rx={800} ry={640} rot={-14} />
            <TopoNuvens y={1020} sobe={0} so={[0, 1]} />
            <Avatar id="b1" x={505} y={650 + bob + pulinho} s={0.34} pose={mistura(nado, { ...POSES.boiando, bE: [118, 10], bD: [118, 10] }, relaxa)} expr="esperanca" boia rot={-6 * relaxa} olhar={[10, 0]} />
            <TopoNuvens y={790} sobe={0} so={[2, 3]} />
          </Camera>
          <Manchete y={385} k={entra(f, de + 4)} linhas={[{ t: "VOCÊ TAMBÉM", tam: 88 }, { t: "FLUTUARIA?", tam: 100, cor: COR.acento }]} />
        </>
      );
    },
  },
  // 4. "Não." (corte seco, a boia estoura) + "Você atravessa as nuvens e continua caindo." (as faixas sobem, o chão nunca vem)
  {
    n: 4, de: L(5), ate: L(7), C: ({ f }) => {
      const de = L(5), cai = L(6), cont = P(6, "continua");
      const queda = Math.max(0, f - cai);
      const fundo = 0.35 * prog(f, cai, L(7));
      const rot = f < cai ? 0 : 16 * Math.sin(queda / 9);
      const estouro = prog(f, de, de + 9);
      return (
        <>
          <Camera z={punch(f, de) * (1 + 0.04 * EASE_SUAVE(prog(f, cai, L(7))))} cy={900}>
            {f < cai ? (
              <>
                <Espaco />
                <TopoNuvens y={1020 - (f - de) * 6} sobe={0} so={[0, 1]} />
                <Avatar id="q0" x={505} y={680 + (f - de) * 9} s={0.4} pose={mistura(POSES.boiando, POSES.caindo, prog(f, de, cai))} expr="panico" vento={1} olhar={[0, 14]} />
                {estouro < 1 && Array.from({ length: 10 }, (_, i) => {
                  const a = (i / 10) * Math.PI * 2, r1 = 140 + 260 * estouro, r2 = r1 + 90;
                  return <path key={i} d={`M${f1(505 + Math.cos(a) * r1)} ${f1(1060 + Math.sin(a) * r1 * 0.45)} L${f1(505 + Math.cos(a) * r2)} ${f1(1060 + Math.sin(a) * r2 * 0.45)}`} stroke={COR.branco} strokeWidth={16} strokeLinecap="round" opacity={1 - estouro} />;
                })}
                <TopoNuvens y={1020 - (f - de) * 6} sobe={0} so={[2, 3]} />
              </>
            ) : (
              <>
                <Faixas sobe={queda * 24} fundo={fundo} />
                <Riscos f={queda} vertical n={16} vel={46} cor={COR.creme} op={0.6} />
                <Avatar id="q1" x={505 + 30 * Math.sin(queda / 13)} y={720} s={0.42} pose={mistura(POSES.caindo, POSES.queda, 0.5 + 0.5 * Math.sin(queda / 8))} expr="panico" vento={1} rot={rot} olhar={[0, 14]} />
                {/* uma camada de nuvem passa NA FRENTE dele: ele atravessa as nuvens */}
                <NuvemPassa y={2100 - prog(f, P(6, "nuvens") - 6, P(6, "nuvens") + 14) * 2900} alt={300} cor={COR.creme} borda={COR.ocreEscuro} />
              </>
            )}
          </Camera>
          <Manchete y={350} k={entra(f, cont)} linhas={[{ t: [{ t: "CONTINUA " }, { t: "CAINDO", cor: COR.acento }], tam: 100 }]} />
        </>
      );
    },
  },
  // 5. "O vento chega a mil e oitocentos quilômetros por hora." (o vento arrasta tudo) + "E quanto mais fundo, pior."
  {
    n: 5, de: L(7), ate: L(9), C: ({ f }) => {
      const de = L(7), mil = P(7, "mil"), fundoDe = L(8), pior = P(8, "pior");
      const queda = f - L(6);
      const fundo = f < fundoDe ? 0.35 + 0.2 * prog(f, de, fundoDe) : 0.55 + 0.35 * EASE_SUAVE(prog(f, fundoDe, L(9)));
      const vento = f - de;
      const paredes = 0.7 * EASE_SAIDA_EXPO(prog(f, fundoDe, pior + 8));
      return (
        <>
          <Camera z={punch(f, pior) * (1 + 0.05 * EASE_SUAVE(prog(f, de, L(9))))} cy={900}>
            <Faixas sobe={queda * 24} fundo={fundo} desvia={140 * Math.sin(vento / 5)} />
            <Riscos f={vento} vertical={false} n={26} vel={90} cor={COR.creme} op={0.8} />
            <Avatar id="v1" x={470 + 90 * EASE_SUAVE(prog(f, de, de + 30)) + 26 * Math.sin(vento / 6)} y={720} s={0.42} pose={mistura(POSES.caindo, POSES.queda, 0.5 + 0.5 * Math.sin(vento / 5))} expr="panico" vento={1} rot={28 + 18 * Math.sin(vento / 7)} aro={fundo > 0.45} olhar={[-14, 6]} />
            <ParedesGas k={paredes} cor={COR.fundo} />
          </Camera>
          <Manchete y={350} k={entra(f, mil)} linhas={[{ t: "1.800 KM/H", tam: 120, cor: COR.acento }]} fonte="FONTE: NASA (500 M/S NO EQUADOR)" />
        </>
      );
    },
  },
  // 6. "E o núcleo?" corte de Saturno: você é um pontinho perto do topo e o núcleo está bem lá no fundo
  {
    n: 6, de: L(9), ate: L(10), C: ({ f }) => {
      const de = L(9);
      const desce = EASE_SUAVE(prog(f, de + 6, L(10)));
      const traco = prog(f, de + 4, de + 30);
      // a câmera desce pouco: o marcador "VOCÊ" continua abaixo da manchete
      return (
        <>
          <Camera z={1 + 0.06 * desce} cy={1300}>
            <g transform={`translate(0 ${f1(-50 * desce)})`}>
              <Espaco />
              <Corte x={505} y={1640} r={1120} />
              <path d={`M505 605 L505 ${f1(605 + (1420 - 605) * traco)}`} stroke={COR.creme} strokeWidth={10} strokeDasharray="10 26" strokeLinecap="round" />
              <circle cx={505} cy={585} r={34} fill={AVATAR.moletom} stroke={COR.branco} strokeWidth={9} />
              <Rotulo x={640} y={560} t="VOCÊ" tam={50} />
              <Rotulo x={505} y={1800} t="NÚCLEO" tam={56} cor={COR.creme} />
            </g>
          </Camera>
          <Manchete y={350} k={entra(f, de)} linhas={[{ t: [{ t: "E O " }, { t: "NÚCLEO?", cor: COR.acento }], tam: 110 }]} />
        </>
      );
    },
  },
  // 7. Revelação: "Não tem chão." + "A pressão esmaga e vaporiza você, muito antes dele." (longe do núcleo)
  {
    n: 7, de: L(10), ate: L(12), C: ({ f }) => {
      const de = L(10), aperta = L(11), esm = P(11, "esmaga"), vap = P(11, "vaporiza"), muito = P(11, "muito");
      const paredes = 0.7 + 0.3 * EASE_SUAVE(prog(f, aperta, vap));
      const achata = EASE_SAIDA_EXPO(prog(f, esm, esm + 12));
      const some = prog(f, vap, vap + 14);
      const corGas = "#4A2D16";
      return (
        <>
          {f < muito ? (
            <Camera z={punch(f, de) * punch(f, esm) * (1 + 0.05 * EASE_SUAVE(prog(f, de, muito)))} cy={900}>
              <Faixas sobe={(f - L(6)) * 10} fundo={0.92} />
              <ParedesGas k={paredes} cor={corGas} />
              <SetasPressao x={505} y={980} raio={430} k={prog(f, aperta, esm)} />
              <g opacity={f1(1 - some)}>
                <Avatar id="r1" x={505} y={720 + 120 * achata} s={0.42} pose={mistura(POSES.caindo, POSES.esmagado, prog(f, aperta, esm))} expr={f < aperta ? "panico" : "aperto"} vento={f < esm ? 1 : 0} aro esmaga={[1 + 0.3 * achata, 1 - 0.45 * achata]} />
              </g>
              <Baforadas x={505} y={1000} k={prog(f, vap, vap + 40)} cor="#8A5A24" />
            </Camera>
          ) : (
            <Camera z={1 + 0.05 * EASE_SUAVE(prog(f, muito, L(12)))} cy={1000}>
              <Espaco />
              <Corte x={505} y={960} r={500} />
              {/* onde você acabou: logo abaixo do topo das nuvens, muito longe do núcleo */}
              <path d="M505 540 L505 880" stroke={COR.creme} strokeWidth={8} strokeDasharray="10 22" opacity={entra(f, muito + 6)} />
              <g transform={`translate(505 505) scale(${f1(entra(f, muito, 220))})`}>
                <path d="M-34 -34 L34 34 M34 -34 L-34 34" stroke={COR.preto} strokeWidth={30} strokeLinecap="round" />
                <path d="M-34 -34 L34 34 M34 -34 L-34 34" stroke={COR.branco} strokeWidth={16} strokeLinecap="round" />
              </g>
              <Rotulo x={690} y={490} t="VOCÊ" tam={50} />
              <Rotulo x={505} y={1100} t="NÚCLEO" tam={46} cor={COR.creme} />
            </Camera>
          )}
          <Manchete y={350} k={entra(f, de)} linhas={[{ t: [{ t: "NÃO TEM " }, { t: "CHÃO", cor: COR.acento }], tam: 116 }]} />
        </>
      );
    },
  },
  // 8. "Você pularia em qual planeta?": volta ao pulo do frame 0 com a pergunta na tela (o último quadro emenda no primeiro)
  { n: 8, de: L(12), ate: DURACAO + 1, C: ({ f }) => <Gancho t={f - DURACAO} pergunta={entra(f, L(12))} punchEm={P(12, "planeta") - DURACAO} /> },
];
