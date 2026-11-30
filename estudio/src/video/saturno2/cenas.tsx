// As cenas do Saturno v2 (roteiro novo do Studio), presas às palavras da narração (tempo.ts). Regras da skill
// edicao-shorts-dark: mostrar a ação, algo novo a cada 1,5-2,5 s, entradas com spring/easeOutExpo, zoom-punch na ênfase
// e na revelação, cortes secos. Um mecanismo só: não tem chão, o vento te arremessa e a pressão te destrói muito antes
// do núcleo; a revelação (o planeta boiaria numa banheira) só nos últimos ~4 s. O último plano volta ao enquadramento
// do primeiro, com o personagem na beirada do trampolim, e emenda no frame 0 (loop).
import React from "react";
import { spring } from "remotion";
import { Avatar, POSES, mistura, type Pose } from "./avatar";
import { Aneis, Balanca, Banheira, Baforadas, Brilho, Coluna, CorteMeio, Espaco, Faixas, Furacao, Manchete, ParedesGas, Respingo, Riscos, Saturno, SetaH, SetasPressao, TopoNuvens, Trajetoria, Trampolim, mix, trajetoria } from "./pecas";
import { COR, EASE_SAIDA_EXPO, EASE_SUAVE, FONTE_TITULO, ROUPA } from "./tema";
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
/** pose de paraquedista (braços abertos, pernas meio dobradas) */
const PARAQUEDAS: Pose = { bE: [100, 16], bD: [100, 16], pE: [18, -34], pD: [18, -34] };

// ---------- primeiro plano (frame 0) e a volta dele no fim (loop) ----------
// t = quadros desde o começo do vídeo; no fim, negativo (t = f - DURACAO): o personagem na beirada do trampolim, a
// câmera fecha até o enquadramento do frame 0 e ele pula. t = 0 é exatamente o frame 0.
const S_PERTO = 1.42; // rosto (topo do cabelo ao queixo, 550 unidades) = 781 px = 41 % da altura
const Y_PERTO = 930;
export const Gancho: React.FC<{ t: number }> = ({ t }) => {
  // --- personagem e câmera ---
  let s = S_PERTO, y = Y_PERTO, x = 505, pose: Pose = POSES.queda, expr: "choque" | "panico" | "medo" = "choque", vento = 1, olhar: [number, number] = [0, -14], rot = 0;
  if (t < 0) {
    // beirada do trampolim: plano aberto, fecha até o rosto; nos últimos 12 quadros ele pula
    const fecha = EASE_SUAVE(prog(t, -53, -10));
    s = lerp(0.3, S_PERTO, fecha);
    y = lerp(470, Y_PERTO, fecha);
    const pulo = prog(t, -12, 0);
    pose = mistura(POSES.emPe, POSES.queda, EASE_SAIDA_EXPO(pulo));
    expr = t < -6 ? "medo" : "choque";
    vento = pulo;
    olhar = t < -6 ? [0, 14] : [0, -14];
    y -= 36 * Math.sin(Math.PI * pulo) ** 2;
  } else if (t >= 38) {
    // "e o chão nunca chega": a câmera abre e acompanha a queda
    const abre = EASE_SAIDA_EXPO(prog(t, 38, 60));
    s = lerp(S_PERTO, 0.42, abre);
    y = lerp(Y_PERTO, 640, abre);
    const agita = 0.5 + 0.5 * Math.sin((t - 38) / 4);
    pose = mistura(POSES.queda, POSES.caindo, abre * agita);
    expr = t < 44 ? "choque" : "panico";
    olhar = [0, lerp(-14, 12, abre)];
    rot = abre * 14 * Math.sin((t - 38) / 9);
  }
  const z = (t >= 0 ? 1 + 0.035 * EASE_SUAVE(clamp(t / 38)) : 1) * (t >= 0 && t < 38 ? 1 : 1);
  const treme = t >= 1 && t < 22 ? 12 * Math.exp(-(t - 1) / 5) : 0;
  // --- fundo: nuvens (sobem na queda), anéis e riscos ---
  const sobe = t < 0 ? 0 : 5 * t + (t > 38 ? 0.9 * (t - 38) ** 2 : 0);
  const yNuvem = t < 0 ? 1240 + 70 * prog(-t, 0, 53) : 1240;
  const tituloK = t < 0 ? 0 : 1 - prog(t, 34, 40);
  return (
    <>
      <Camera z={z} dx={treme * Math.sin(t * 2.6)} dy={treme * Math.cos(t * 3.1)} cy={1050}>
        <Espaco />
        <Aneis cx={600} cy={1010 - 0.5 * t - (t > 38 ? 4 * (t - 38) : 0)} rx={800} ry={700} rot={-14} />
        <TopoNuvens y={yNuvem} sobe={sobe} />
        {/* as camadas de dentro continuam a coluna logo abaixo da camada da frente e sobem na mesma velocidade */}
        <Coluna y0={yNuvem + 520 + 330 - sobe * 1.25} />
        <Riscos f={t} vertical n={18} vel={t > 50 ? 52 : 34} cor={t > 50 ? COR.branco : COR.creme} op={0.55 * clamp((t + 8) / 8)} vao={[200, 820]} />
        {t < -8 && <Trampolim x={x + 150 * s} y={y + 2130 * s} s={s} verga={0} />}
        <Avatar id="g" x={x} y={y} s={s} pose={pose} expr={expr} vento={vento} olhar={olhar} rot={rot} />
      </Camera>
      {tituloK > 0 && <Manchete y={330} k={tituloK} linhas={[{ t: "VOCÊ PULA", tam: 104 }, { t: [{ t: "EM " }, { t: "SATURNO", cor: COR.acento }], tam: 118 }]} />}
    </>
  );
};

export type Cena = { n: number; de: number; ate: number; C: React.FC<{ f: number }> };
export const CENAS: Cena[] = [
  // 0. "Você pula em Saturno e o chão nunca chega." (frame 0: rosto em choque, título; depois a câmera abre na queda)
  { n: 0, de: 0, ate: L(1), C: ({ f }) => <Gancho t={f} /> },
  // 1. "Porque não existe chão." corte do planeta inteiro: só camadas, nenhuma linha sólida; o ponto amarelo (você) passa
  //    do topo das nuvens e continua descendo
  {
    n: 1, de: L(1), ate: L(2), C: ({ f }) => {
      const de = L(1);
      const desce = EASE_SUAVE(prog(f, de, L(2) + 6));
      // o ponto (você) cai na metade de dentro, a 0,45 r do eixo: passa do topo das nuvens e continua
      const R = 370, X = 505, Y = 820, xv = X + 0.25 * R;
      const yv = lerp(Y - R - 70, Y - 0.55 * R, desce);
      return (
        <>
          <Camera z={1.04 - 0.04 * EASE_SUAVE(prog(f, de, L(2)))} cy={820}>
            <Espaco />
            <CorteMeio x={X} y={Y} r={R} id="corte1" />
            <Rotulo x={X + 0.66 * R} y={Y - 0.56 * R} t="GÁS" tam={48} />
            <Rotulo x={X + 0.55 * R} y={Y + 0.02 * R} t="LÍQUIDO" tam={48} />
            <path d={`M${f1(xv)} ${Y - R - 70} L${f1(xv)} ${f1(yv)}`} stroke={ROUPA.cor} strokeWidth={10} strokeDasharray="14 18" strokeLinecap="round" />
            <circle cx={f1(xv)} cy={f1(yv)} r={28} fill={ROUPA.cor} stroke={COR.preto} strokeWidth={8} />
          </Camera>
          <Manchete y={280} k={entra(f, P(1, "existe"))} linhas={[{ t: [{ t: "SEM " }, { t: "SUPERFÍCIE", cor: COR.acento }], tam: 100 }]} fonte="FONTE: NASA" />
        </>
      );
    },
  },
  // 2. "No topo das nuvens, a gravidade é quase a daqui. Setenta quilos viram setenta e quatro." a balança ao lado do
  //    personagem marca 70 (na Terra) e vira 74 (em Saturno)
  {
    n: 2, de: L(2), ate: L(4), C: ({ f }) => {
      const de = L(2), sat = L(3), conta = P(3, "setenta", 1), fim = P(3, "quatro");
      const bob = 10 * Math.sin((f - de) / 8);
      const valor = f < conta ? 70 : Math.min(74, 70 + Math.floor(5 * prog(f, conta, fim)));
      const kB = entra(f, de + 8);
      const emSat = f >= sat;
      return (
        <>
          <Camera z={(f < sat ? 1 + 0.04 * EASE_SUAVE(prog(f, de, sat)) : 1.17 + 0.04 * EASE_SUAVE(prog(f, sat, L(4)))) * punch(f, fim)} cx={f < sat ? 540 : 610} cy={f < sat ? 900 : 860}>
            <Espaco />
            <Aneis cx={560} cy={980} rx={820} ry={620} rot={-12} />
            <TopoNuvens y={1060} sobe={(f - de) * 0.8} />
            <Avatar id="b1" x={270} y={560 + bob} s={0.27} pose={PARAQUEDAS} expr={emSat ? "choque" : "neutro"} vento={0.6} olhar={[18, 10]} />
            <g transform={`translate(${f1((1 - kB) * 300)} ${f1(-bob * 0.6)})`}>
              <Balanca x={700} y={860} s={1.02} valor={`${valor}`} rot={-3 + 2 * Math.sin((f - de) / 10)} />
              <Rotulo x={700} y={720} t={emSat ? "EM SATURNO" : "NA TERRA"} tam={58} cor={emSat ? COR.acento : COR.branco} />
              <Rotulo x={700} y={990} t="QUILOS" tam={44} />
            </g>
          </Camera>
          <Manchete y={300} k={entra(f, P(2, "quase"))} linhas={[{ t: [{ t: "SATURNO " }, { t: "10,4 M/S²", cor: COR.acento }], tam: 80 }, { t: "TERRA 9,8 M/S²", tam: 64 }]} fonte="GRAVIDADE NO TOPO DAS NUVENS · NASA" />
        </>
      );
    },
  },
  // 3. "Aí o vento te pega. Quinhentos metros por segundo. Mil e oitocentos por hora." rajada horizontal entra no quadro,
  //    o personagem inclina e é arrastado
  {
    n: 3, de: L(4), ate: L(7), C: ({ f }) => {
      const de = L(4), pega = P(4, "vento"), q = L(5), mil = L(6);
      const queda = f - de;
      const rajada = EASE_SAIDA_EXPO(prog(f, pega, pega + 16));
      const inclina = 40 * rajada + 8 * Math.sin(queda / 6) * rajada;
      const seta = EASE_SAIDA_EXPO(prog(f, pega, pega + 10)) * (1 - prog(f, q + 6, q + 18));
      return (
        <>
          <Camera z={(f < mil ? 1 + 0.04 * EASE_SUAVE(prog(f, de, mil)) : 1.18 + 0.04 * EASE_SUAVE(prog(f, mil, L(7)))) * punch(f, q) * punch(f, mil)} cx={f < mil ? 540 : 560} cy={f < mil ? 900 : 700}>
            <Faixas sobe={queda * 22} fundo={0.12 + 0.1 * prog(f, de, L(7))} desvia={160 * rajada * Math.sin(queda / 5)} />
            <Riscos f={queda} vertical n={12} vel={40} cor={COR.branco} op={0.5 * (1 - rajada)} />
            <Riscos f={queda} vertical={false} n={28} vel={96} cor={COR.branco} op={0.85 * rajada} y0={350} y1={1250} />
            <Avatar id="v1" x={430 + 130 * rajada + 24 * Math.sin(queda / 6) * rajada} y={640} s={0.34} pose={mistura(POSES.queda, POSES.caindo, 0.4 + 0.6 * rajada)} expr="panico" vento={1} rot={inclina} olhar={[-14, 4]} />
            <SetaH x={lerp(-700, 40, seta)} y={1060} comp={600} cor={COR.creme} alt={34} />
          </Camera>
          {f >= q && f < mil && <Manchete y={300} k={entra(f, q)} linhas={[{ t: "500 M/S", tam: 130, cor: COR.acento }]} fonte="FONTE: NASA (VENTOS NO EQUADOR)" />}
          {f >= mil && <Manchete y={300} k={entra(f, mil)} linhas={[{ t: "1.800 KM/H", tam: 124, cor: COR.acento }]} fonte="NASA: 500 M/S = 1.800 KM/H" />}
        </>
      );
    },
  },
  // 4. "Cinco vezes o furacão mais forte daqui." furacão pequeno ao lado de uma seta cinco vezes maior
  {
    n: 4, de: L(7), ate: L(8), C: ({ f }) => {
      const de = L(7), vezes = P(7, "vezes"), fur = P(7, "furacão");
      // a primeira linha já entra 5 quadros antes do corte: o quadro do corte nunca fica vazio
      const k1 = entra(f, de - 5), k2 = entra(f, de);
      const cresce = EASE_SAIDA_EXPO(prog(f, de + 6, vezes + 10));
      const base = 116;
      return (
        <>
          <Camera z={1 + 0.04 * EASE_SUAVE(prog(f, de, L(8)))} cy={860}>
            <Espaco />
            <g opacity={f1(k1)} transform={`translate(${f1((1 - k1) * -160)} 0)`}>
              <g transform={`translate(180 560) scale(${f1(punch(f, fur))}) translate(-180 -560)`}><Furacao x={180} y={560} r={112} giro={-(f - de) * 9} /></g>
              <SetaH x={345} y={560} comp={base * k1} cor={COR.azulClaro} alt={30} />
              <Rotulo x={345} y={430} t="FURACÃO MAIS FORTE" tam={46} ancora="start" />
              <Rotulo x={490} y={585} t="345 KM/H" tam={66} ancora="start" />
            </g>
            <g opacity={f1(k2)} transform={`translate(${f1((1 - k2) * -160)} 0)`}>
              <Saturno x={175} y={900} r={70} id="satSeta" />
              <SetaH x={345} y={900} comp={base + (base * 5 - base) * cresce} cor={COR.acento} alt={44} />
              <Rotulo x={345} y={790} t="SATURNO" tam={54} ancora="start" />
              <Rotulo x={345} y={1050} t="1.800 KM/H" tam={76} cor={COR.acento} ancora="start" />
            </g>
            <g transform={`translate(800 760) scale(${f1(entra(f, vezes, 220))})`}>
              <Rotulo x={0} y={20} t="×5" tam={140} cor={COR.acento} />
            </g>
            <text x={505} y={1125} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={800} fontSize={30} fill={COR.fumaca} opacity={k2}>FURACÃO PATRICIA (2015): NOAA · SATURNO: NASA</text>
          </Camera>
        </>
      );
    },
  },
  // 5. "Você para de cair e passa a ser arremessado." a trajetória vira de vertical para quase horizontal
  {
    n: 5, de: L(8), ate: L(9), C: ({ f }) => {
      const de = L(8), passa = P(8, "passa"), arr = P(8, "arremessado");
      // desce reto, freia e é jogado de lado, acelerando
      const k = f < passa ? 0.4 * EASE_SUAVE(prog(f, de, passa)) : 0.4 + 0.6 * prog(f, passa, Lfim(8) + 4) ** 1.6;
      const pts = trajetoria();
      const i = Math.min(pts.length - 2, Math.floor(k * (pts.length - 1)));
      const [px, py] = pts[i], [qx, qy] = pts[i + 1];
      const ang = (Math.atan2(qy - py, qx - px) * 180) / Math.PI; // 90 = descendo, 0 = para a direita
      const queda = f - L(6);
      return (
        <>
          <Camera z={punch(f, arr) * (1 + 0.04 * EASE_SUAVE(prog(f, de, L(9))))} cy={800}>
            <Faixas sobe={queda * 10} fundo={0.3} desvia={120 * Math.sin((f - de) / 6)} />
            <Riscos f={f - de} vertical={false} n={22} vel={70 + 60 * prog(f, passa, arr)} cor={COR.branco} op={0.7} y0={300} y1={1300} />
            <g opacity={0.3}><Trajetoria k={1} cor={COR.creme} /></g>
            {[460, 900].map((yy, i) => <SetaH key={yy} x={lerp(-640, 40 + 80 * i, EASE_SAIDA_EXPO(prog(f, passa - 4 + 3 * i, passa + 12 + 3 * i)))} y={yy} comp={430} cor={COR.creme} alt={22} />)}
            <Trajetoria k={k} cor={ROUPA.cor} />
            <Avatar id="t1" x={px} y={py - 50} s={0.2} pose={mistura(POSES.queda, POSES.caindo, prog(f, passa, arr))} expr="panico" vento={1} rot={(90 - ang) * 0.85} />
          </Camera>
        </>
      );
    },
  },
  // 6. "E quanto mais fundo, mais a pressão fecha." camadas escurecendo, setas convergindo no personagem
  {
    n: 6, de: L(9), ate: L(10), C: ({ f }) => {
      const de = L(9), fundoP = P(9, "fundo"), pres = P(9, "pressão"), fecha = P(9, "fecha");
      const escuro = 0.35 + 0.55 * EASE_SUAVE(prog(f, de, Lfim(9)));
      const paredes = 0.55 * EASE_SAIDA_EXPO(prog(f, fundoP, fecha + 8));
      const setas = prog(f, pres, fecha + 6);
      return (
        <>
          <Camera z={punch(f, fecha) * (1 + 0.06 * EASE_SUAVE(prog(f, de, L(10))))} cy={760}>
            <Faixas sobe={(f - L(6)) * 12} fundo={escuro} />
            <ParedesGas k={paredes} cor={mix(COR.taupeEscuro, COR.fundo, escuro)} />
            <SetasPressao x={505} y={790} raio={420} k={setas} n={10} />
            <Avatar id="p1" x={505} y={560} s={0.34} pose={mistura(POSES.caindo, POSES.esmagado, prog(f, pres, fecha + 6))} expr={f < pres ? "medo" : "aperto"} vento={f < pres ? 1 : 0} aro={escuro > 0.5} rot={6 * Math.sin((f - de) / 7)} />
          </Camera>
        </>
      );
    },
  },
  // 7. "Ela esmaga, derrete e vaporiza." o personagem achata, encolhe e escorre, vira um brilho e some
  {
    n: 7, de: L(10), ate: L(11), C: ({ f }) => {
      const esm = P(10, "esmaga"), der = P(10, "derrete"), vap = P(10, "vaporiza");
      const achata = EASE_SAIDA_EXPO(prog(f, esm, esm + 10));
      const encolhe = EASE_SUAVE(prog(f, der, vap));
      const some = prog(f, vap, vap + 5);
      const brilho = f < vap ? 0 : spring({ frame: f - vap, fps: FPS, config: { damping: 12, stiffness: 200, mass: 0.5 } }) * (1 - prog(f, vap + 8, vap + 20));
      const s = 0.34 * (1 - 0.6 * encolhe);
      const cy = 790;
      return (
        <>
          <Camera z={punch(f, esm) * punch(f, vap) * 1.06} cy={760}>
            <Faixas sobe={(f - L(6)) * 12} fundo={0.92} />
            <ParedesGas k={0.6 + 0.15 * achata} cor={mix(COR.taupeEscuro, COR.fundo, 0.92)} />
            <SetasPressao x={505} y={cy} raio={420} k={1} n={10} />
            {some < 1 && (
              <g opacity={f1(1 - some)}>
                <Avatar id="r1" x={505} y={cy - (230 - 120 * achata) * (s / 0.34)} s={s} pose={POSES.esmagado} expr="aperto" aro esmaga={[1 + 0.3 * achata + 0.25 * encolhe, 1 - 0.42 * achata - 0.2 * encolhe]} />
                {/* derrete: gotas amarelas escorrendo */}
                {encolhe > 0 && Array.from({ length: 7 }, (_, i) => {
                  const k = prog(f, der + i * 2, vap + 4);
                  return <ellipse key={i} cx={f1(505 - 150 + i * 50)} cy={f1(cy + 120 + 160 * k * k)} rx={12} ry={f1(16 + 18 * k)} fill={ROUPA.cor} stroke={COR.preto} strokeWidth={5} opacity={f1(1 - k * 0.5)} />;
                })}
              </g>
            )}
            <Baforadas x={505} y={cy + 40} k={prog(f, vap + 2, vap + 34)} cor={COR.taupe} />
            <Brilho x={505} y={cy + 20} r={230 * brilho} giro={(f - vap) * 6} />
          </Camera>
        </>
      );
    },
  },
  // 8. "Muito antes de qualquer núcleo." corte do planeta: você acabou logo abaixo do topo, o núcleo está lá no fundo
  {
    n: 8, de: L(11), ate: L(12), C: ({ f }) => {
      const de = L(11), nuc = P(11, "núcleo");
      const abre = EASE_SUAVE(prog(f, de, nuc + 6));
      const traco = prog(f, de + 4, nuc);
      // o X (onde você acabou) fica logo abaixo do topo, na metade de dentro; a câmera sai de perto dele e abre até o núcleo
      const R = 400, X = 505, Y = 800, xX = X + 0.45 * R, yX = Y - 0.89 * R + 46;
      const nucK = 1 + 0.5 * Math.max(0, punch(f, nuc) - 1) / 0.12;
      return (
        <>
          <Camera z={lerp(1.6, 1, abre)} cx={xX} cy={yX} dx={lerp(540 - xX, 0, abre)} dy={lerp(640 - yX, 0, abre)}>
            <Espaco />
            <CorteMeio x={X} y={Y} r={R} id="corte8" nucleo={nucK} />
            <path d={`M${f1(xX)} ${f1(yX)} L${f1(xX + (X + 10 - xX) * traco)} ${f1(yX + (Y - 50 - yX) * traco)}`} stroke={COR.preto} strokeWidth={14} strokeDasharray="12 22" strokeLinecap="round" />
            <path d={`M${f1(xX)} ${f1(yX)} L${f1(xX + (X + 10 - xX) * traco)} ${f1(yX + (Y - 50 - yX) * traco)}`} stroke={COR.branco} strokeWidth={7} strokeDasharray="12 22" strokeLinecap="round" />
            <g transform={`translate(${f1(xX)} ${f1(yX)}) scale(${f1(entra(f, de, 220))})`}>
              <path d="M-26 -26 L26 26 M26 -26 L-26 26" stroke={COR.preto} strokeWidth={24} strokeLinecap="round" />
              <path d="M-26 -26 L26 26 M26 -26 L-26 26" stroke={ROUPA.cor} strokeWidth={12} strokeLinecap="round" />
            </g>
            <Rotulo x={xX + 46} y={yX + 14} t="VOCÊ" tam={40} ancora="start" />
            <g opacity={f1(entra(f, nuc))}><Rotulo x={X + 70} y={Y + 18} t="NÚCLEO" tam={46} ancora="start" /></g>
          </Camera>
        </>
      );
    },
  },
  // 9. Revelação: "E o planeta que fez isso com você é tão leve que boiaria numa banheira." zoom out até Saturno
  //    inteiro; a banheira comum já sobe no começo da fala (v3: o céu não fica vazio) e ele cai nela e boia
  {
    n: 9, de: L(12), ate: L(13), C: ({ f }) => {
      const de = L(12), leve = P(12, "leve"), boi = P(12, "boiaria"), ban = P(12, "banheira");
      const afasta = EASE_SAIDA_EXPO(prog(f, de, leve));
      const r = lerp(330, 150, afasta);
      // a banheira aparece no lugar dela com um spring (subindo de baixo ela passaria por trás da legenda)
      const tub = entra(f, de + 2, 200);
      const u = prog(f, boi + 2, ban) ** 2; // cai acelerando
      const boia = f < ban ? 0 : Math.exp(-(f - ban) / 18) * Math.sin((f - ban) / 3.2);
      const sy = lerp(lerp(650, 560, afasta), 834, u) + 40 * boia;
      const onda = f < ban ? 0 : Math.exp(-(f - ban) / 20) * Math.sin((f - ban) / 2.6);
      return (
        <>
          <Camera z={punch(f, ban) * (1 + 0.04 * EASE_SUAVE(prog(f, ban, L(13))))} cy={950}>
            <Espaco />
            {tub > 0 && <g opacity={f1(Math.min(1, tub * 1.5))}><Banheira x={505} y={900} s={0.92 * (0.55 + 0.45 * tub)} onda={onda} parte="tras" /></g>}
            <Saturno x={505} y={sy} r={r} id="satBanho" inc={-14 + 6 * boia} />
            {tub > 0 && <g opacity={f1(Math.min(1, tub * 1.5))}><Banheira x={505} y={900} s={0.92 * (0.55 + 0.45 * tub)} onda={onda} parte="frente" /></g>}
            <Respingo x={505} y={800} k={prog(f, ban, ban + 22)} />
          </Camera>
          <Manchete y={300} k={entra(f, ban)} linhas={[{ t: "MENOS DENSO", tam: 96 }, { t: "QUE A ÁGUA", tam: 96, cor: COR.acento }]} fonte="FONTE: NASA" />
        </>
      );
    },
  },
  // 10. "Ainda acha que dá pra pular?" volta ao primeiro plano: na beirada do trampolim, a câmera fecha e ele pula (loop)
  { n: 10, de: L(13), ate: DURACAO + 1, C: ({ f }) => <Gancho t={f - DURACAO} /> },
];
