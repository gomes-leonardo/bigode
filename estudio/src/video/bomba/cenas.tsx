// As cenas do Short "bomba nuclear no Sol", presas às palavras da narração (tempo.ts). Regras da skill
// edicao-shorts-dark: mostrar a ação, algo novo a cada 1,5-2,5 s, entradas com spring/easeOutExpo, zoom-punch na
// ênfase e na revelação, Ken Burns lento, cortes secos. O último plano volta à composição do frame 0 (loop).
import React from "react";
import { spring } from "remotion";
import { Bomba, Cidade, Clarao, Cogumelo, Cronometro, Espaco, Manchete, Personagem, Planeta, Rastro, Sol, Terra, rnd } from "./pecas";
import { COR, EASE_SAIDA_EXPO, EASE_SUAVE } from "./tema";
import { DURACAO, FPS, L, Lfim, P } from "./tempo";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const prog = (f: number, a: number, b: number) => clamp((f - a) / Math.max(1, b - a));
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

// ---------- frame 0 (e o fim, para o loop): personagem em choque + bomba indo pro Sol + texto ----------
const B0 = { x: 790, y: 1030 }, BALVO = { x: 600, y: 700 }; // fora da faixa dos botões (140 px da direita)
const ANG = (Math.atan2(BALVO.y - B0.y, BALVO.x - B0.x) * 180) / Math.PI;
/** t = quadros desde o começo do vídeo (no fim, negativo: o quadro anterior ao primeiro) */
/** `pergunta` (0..1, entrada com spring) troca o título do frame 0 pela pergunta final; o resto da cena é o mesmo */
export const Gancho: React.FC<{ t: number; punchEm?: number; pergunta?: number }> = ({ t, punchEm, pergunta }) => {
  const anda = 0.004 * t + 0.0016 * Math.max(0, t - 30); // acelera depois do "explosão"
  const bx = B0.x + (BALVO.x - B0.x) * anda, by = B0.y + (BALVO.y - B0.y) * anda;
  const z = (1 + 0.05 * EASE_SUAVE(clamp(t / 104))) * (punchEm !== undefined ? punch(t, punchEm) : 1);
  const treme = t >= 1 && t < 26 ? 14 * Math.exp(-(t - 1) / 5) : 0;
  const rastro = 230 + (t >= 30 ? 90 * EASE_SAIDA_EXPO(clamp((t - 30) / 8)) : 0);
  return (
    <>
      <Camera z={z} dx={treme * Math.sin(t * 2.6)} dy={treme * Math.cos(t * 3.1)} cy={700}>
        <Espaco />
        <Sol x={560} y={210} r={580} f={t} />
        <Rastro x={bx} y={by} ang={ANG} s={0.78} f={t} comp={rastro} />
        <Bomba x={bx} y={by} ang={ANG} s={0.78} />
        {t >= 30 && [0, 1, 2].map((k) => {
          const a = ((ANG + 180) * Math.PI) / 180, off = (k - 1) * 46, o = 1 - clamp((t - 30) / 14);
          const px = bx + Math.cos(a) * 150 - Math.sin(a) * off, py = by + Math.sin(a) * 150 + Math.cos(a) * off;
          return o > 0 ? <path key={k} d={`M${px.toFixed(1)} ${py.toFixed(1)} l${(Math.cos(a) * 160).toFixed(1)} ${(Math.sin(a) * 160).toFixed(1)}`} stroke={COR.branco} strokeWidth={8} strokeLinecap="round" opacity={o} /> : null;
        })}
        {/* y = 920: o topo do cabelo (y 608) fica abaixo da caixa da pergunta final (até y 602) e o queixo (y 1158) acima da legenda */}
        <Personagem x={330} y={920} s={1.0} expr="choque" olhar={[16, -18]} />
      </Camera>
      {pergunta === undefined ? (
        <Manchete y={405} linhas={[{ t: "O SOL ENGOLIRIA", tam: 100 }, { t: "ISSO?", tam: 118, cor: COR.amarelo }]} />
      ) : (
        // 3 linhas de até 13 letras: fonte grande sem encolher; caixa entre y ~262 e ~602 (abaixo dos 260 px de cima e acima
        // do cabelo do personagem)
        <Manchete y={432} k={pergunta} linhas={[{ t: "O QUE VOCÊ", tam: 88 }, { t: "JOGARIA", tam: 88 }, { t: "NO SOL?", tam: 104, cor: COR.amarelo }]} />
      )}
    </>
  );
};

export type Cena = { n: number; de: number; ate: number; C: React.FC<{ f: number }> };
export const CENAS: Cena[] = [
  // 0. Gancho: "E se jogássemos uma bomba nuclear no Sol?" + "A maior da história." (zoom-punch)
  { n: 0, de: 0, ate: L(2), C: ({ f }) => <Gancho t={f} punchEm={L(1)} /> },
  // 1. A viagem: 150 milhões de km da Terra até o Sol (contador, Vênus e Mercúrio passando)
  {
    n: 1, de: L(2), ate: L(3), C: ({ f }) => {
      const de = L(2), ate = L(3), u = EASE_SUAVE(prog(f, de + 4, ate - 4));
      const bx = 250 + 470 * u, by = 1000 - 60 * Math.sin(Math.PI * u);
      const km = Math.round(150 * u);
      return (
        <>
          <Camera z={1 + 0.05 * EASE_SUAVE(prog(f, de, ate))} dx={-20 * prog(f, de, ate)}>
            <Espaco />
            <Sol x={1230} y={980} r={470} f={f} />
            <path d="M250 1000 Q485 880 720 1000" stroke={COR.branco} strokeWidth={5} strokeDasharray="16 16" opacity={0.5} fill="none" />
            <Terra x={190} y={1000} r={62} />
            <g transform={`translate(520 956) scale(${entra(f, de + 34).toFixed(3)}) translate(-520 -956)`}><Planeta x={520} y={956} r={26} cor={COR.amarelo} /></g>
            <g transform={`translate(650 975) scale(${entra(f, de + 66).toFixed(3)}) translate(-650 -975)`}><Planeta x={650} y={975} r={16} cor={COR.fumaca} /></g>
            <Rastro x={bx} y={by} ang={-12 + 24 * u} s={0.46} f={f} comp={200} />
            <Bomba x={bx} y={by} ang={-12 + 24 * u} s={0.46} />
            <text x={485} y={860} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill={COR.branco} opacity={entra(f, P(2, "150"))} style={{ fontVariantNumeric: "tabular-nums" }}>
              {km} MI KM
            </text>
          </Camera>
          <Manchete y={410} k={entra(f, P(2, "150"))} linhas={[{ t: "150 MILHÕES DE KM", tam: 92, cor: COR.amarelo }]} fonte="FONTE: NASA/JPL" />
        </>
      );
    },
  },
  // 2. E se chegasse inteira? O Sol enche a tela por baixo; a bomba pequena cai em direção a ele
  {
    n: 2, de: L(3), ate: L(4), C: ({ f }) => {
      const de = L(3), u = prog(f, de, L(4));
      return (
        <Camera z={1 + 0.1 * EASE_SUAVE(u)} cy={900}>
          <Espaco />
          <Sol x={540} y={1650} r={820} f={f} />
          <Rastro x={540} y={520 + 120 * u} ang={90} s={0.62} f={f} comp={220} />
          <Bomba x={540} y={520 + 120 * u} ang={90} s={0.62} />
        </Camera>
      );
    },
  },
  // 3. Escala: começa na Terra (um pontinho) e abre até o Sol; no "milhão" o disco se enche de Terrinhas
  {
    n: 3, de: L(4), ate: L(5), C: ({ f }) => {
      const de = L(4), abre = EASE_SAIDA_EXPO(prog(f, de + 6, de + 40));
      const z = 7 - 6 * abre; // de 7x na Terra para 1x (o Sol inteiro)
      const enche = prog(f, P(4, "milhão"), P(4, "milhão") + 34);
      const terra = { x: 150, y: 820 };
      // o rótulo "TERRA" só aparece no fim do zoom: antes disso ele fica gigante e cortado na borda esquerda ("RRA")
      const rotulo = clamp((abre - 0.92) / 0.06);
      return (
        <>
          <Camera z={z * punch(f, P(4, "milhão") + 34)} cx={terra.x + (540 - terra.x) * abre} cy={terra.y + (900 - terra.y) * abre}>
            <Espaco />
            <Sol x={620} y={820} r={330} f={f} />
            {enche > 0 && Array.from({ length: 260 }, (_, i) => {
              const a = rnd(i + 11) * Math.PI * 2, d = 315 * Math.sqrt(rnd(i + 51));
              const v = clamp(enche * 1.6 - d / 315);
              return v > 0 ? <circle key={i} cx={(620 + d * Math.cos(a)).toFixed(1)} cy={(820 + d * Math.sin(a)).toFixed(1)} r={5 * v} fill={COR.azul} /> : null;
            })}
            <circle cx={terra.x} cy={terra.y} r={3} fill={COR.azul} />
            <circle cx={terra.x} cy={terra.y} r={20} fill="none" stroke={COR.branco} strokeWidth={3} opacity={1 - abre * 0.4} />
            <path d={`M${terra.x + 14} ${terra.y - 14} L${terra.x + 60} ${terra.y - 70}`} stroke={COR.branco} strokeWidth={3} opacity={rotulo} />
            <text x={terra.x + 66} y={terra.y - 80} fontFamily="Montserrat" fontWeight={900} fontSize={34} fill={COR.branco} opacity={rotulo}>TERRA</text>
          </Camera>
          <Manchete y={410} k={entra(f, P(4, "milhão"))} linhas={[{ t: "1,3 MILHÃO DE TERRAS", tam: 84, cor: COR.amarelo }]} fonte="FONTE: NASA" />
        </>
      );
    },
  },
  // 4. A bomba (a maior da história, sem citar o nome: ninguém conhece "Tsar Bomba"); no "cinquenta megatons",
  // zoom-punch e o cogumelo sobe sobre uma cidade minúscula
  {
    n: 4, de: L(5), ate: L(7), C: ({ f }) => {
      const de = L(5), mega = L(6);
      const k = entra(f, de);
      const cresce = EASE_SAIDA_EXPO(prog(f, mega, mega + 30));
      return (
        <>
          <Camera z={punch(f, mega) * (1 + 0.04 * EASE_SUAVE(prog(f, de, L(7))))}>
            <Espaco />
            {/* chão = preto do fundo (sem estrelas abaixo do horizonte), nunca uma faixa cinza */}
            <rect x={-200} y={1112} width={1480} height={1100} fill={COR.preto} />
            {f < mega ? (
              <g transform={`translate(${(-500 + 1040 * k).toFixed(1)} 0)`}><Bomba x={0} y={800} ang={0} s={1.45} /></g>
            ) : (
              <>
                <Cidade x={540} y={1112} w={520} />
                <Cogumelo x={540} y={1110} s={1.15} k={cresce} />
              </>
            )}
          </Camera>
          {f < mega ? (
            <Manchete y={410} k={entra(f, de + 6)} linhas={[{ t: "BOMBA NUCLEAR", tam: 104, cor: COR.amarelo }, { t: "A MAIOR DA HISTÓRIA", tam: 60 }]} />
          ) : (
            <Manchete y={410} k={entra(f, mega)} linhas={[{ t: "50 MEGATONS", tam: 110, cor: COR.amarelo }]} fonte="FONTE: BRITANNICA" />
          )}
        </>
      );
    },
  },
  // 5. Parece muito? O personagem desconfiado; o cogumelo encolhe (vira o ícone da cena seguinte: match cut)
  {
    n: 5, de: L(7), ate: L(8), C: ({ f }) => {
      const de = L(7), k = entra(f, de), enc = EASE_SAIDA_EXPO(prog(f, de + 6, L(8)));
      return (
        <Camera z={1.02}>
          <Espaco />
          <Cogumelo x={760 - 40 * enc} y={980 - 120 * enc} s={0.75 - 0.55 * enc} k={1} />
          <g transform={`translate(${((1 - k) * -560).toFixed(1)} 0)`}><Personagem x={300} y={860} s={0.8} expr="desconfiado" olhar={[18, 0]} /></g>
        </Camera>
      );
    },
  },
  // 6. O Sol solta a energia de quase 2 bilhões dessas bombas... por segundo (ícones de cogumelo saindo do Sol, um por
  // bomba; zoom-punch e cronômetro)
  {
    n: 6, de: L(8), ate: L(10), C: ({ f }) => {
      const de = L(8), seg = L(9);
      const taxa = 1 + 2 * prog(f, P(8, "2"), seg);
      return (
        <>
          <Camera z={punch(f, seg) * (1 + 0.05 * EASE_SUAVE(prog(f, de, L(10))))} cy={820}>
            <Espaco />
            {Array.from({ length: 48 }, (_, i) => {
              const per = 26 / taxa, t0 = de + (i * per) / 3;
              const u = ((f - t0) % per + per) % per / per;
              if (f < t0) return null;
              const a = rnd(i + 5) * Math.PI * 2, d = 380 + 520 * u;
              return <g key={i} opacity={1 - u}><Cogumelo x={540 + d * Math.cos(a)} y={820 + d * Math.sin(a) + 30} s={0.13} k={1} /></g>;
            })}
            <Sol x={540} y={820} r={360} f={f} />
            {f >= seg && <g transform={`translate(0 ${((1 - entra(f, seg)) * 300).toFixed(1)})`}><Cronometro x={790} y={1010} s={0.62} f={f - seg} /></g>}
          </Camera>
          <Manchete y={415} k={entra(f, P(8, "2"))} linhas={[{ t: "≈ 2 BILHÕES", tam: 104, cor: COR.amarelo }, { t: "DE BOMBAS", tam: 72 }, { t: "POR SEGUNDO", tam: 72 }].slice(0, f >= seg ? 3 : 2)} fonte="FONTE: NASA (CONTA NA DESCRIÇÃO)" />
        </>
      );
    },
  },
  // 7. E se fossem todas as 12 mil bombas nucleares do planeta? (enxame saindo da Terra em direção ao Sol)
  {
    n: 7, de: L(10), ate: L(11), C: ({ f }) => {
      const de = L(10), ate = L(11);
      const T0 = { x: 210, y: 1040 }, S0 = { x: 880, y: 560 };
      return (
        <>
          <Camera z={1 + 0.06 * EASE_SUAVE(prog(f, de, ate))} cy={800}>
            <Espaco />
            <Sol x={S0.x + 120} y={S0.y - 160} r={330} f={f} />
            <Terra x={T0.x} y={T0.y} r={110} />
            {Array.from({ length: 60 }, (_, i) => {
              const sai = de + 8 + (i % 20) * 3 + Math.floor(i / 20) * 2;
              const u = EASE_SUAVE(prog(f, sai, ate - 2));
              if (u <= 0 || u >= 1) return null;
              const off = (rnd(i + 3) - 0.5) * 140 * Math.sin(Math.PI * u);
              const x = T0.x + (S0.x - T0.x) * u + off * 0.6, y = T0.y + (S0.y - T0.y) * u - 200 * Math.sin(Math.PI * u) + off * 0.4;
              const ang = (Math.atan2(S0.y - T0.y - 200 * Math.PI * Math.cos(Math.PI * u), S0.x - T0.x) * 180) / Math.PI;
              return <g key={i}><Rastro x={x} y={y} ang={ang} s={0.13} f={f + i} comp={160} /><Bomba x={x} y={y} ang={ang} s={0.13} /></g>;
            })}
          </Camera>
          <Manchete y={410} k={entra(f, P(10, "12"))} linhas={[{ t: "12 MIL BOMBAS", tam: 104, cor: COR.amarelo }]} fonte="FONTE: SIPRI 2025" />
        </>
      );
    },
  },
  // 8. Revelação: um clarão minúsculo que some; o Sol segue igual. "E o Sol engoliria tudo, sem nem perceber."
  {
    n: 8, de: L(11), ate: L(13), C: ({ f }) => {
      const de = L(11), fim = L(12);
      // o clarão acende no impacto, fica visível enquanto ela fala "clarão minúsculo" e some antes do "E o Sol engoliria"
      const k = EASE_SAIDA_EXPO(prog(f, de, de + 6)) * (1 - EASE_SUAVE(prog(f, P(11, "minúsculo") + 12, Lfim(11) + 6)));
      const pers = entra(f, fim + 6);
      return (
        <>
          <Camera z={punch(f, de) * (1 + 0.05 * EASE_SUAVE(prog(f, de, L(13))))} cy={760}>
            <Espaco />
            <Sol x={540} y={1500} r={980} f={f} />
            <Clarao x={600} y={700} r={70} k={k} />
            {pers > 0 && <g transform={`translate(${((1 - pers) * -500).toFixed(1)} 0)`}><Personagem x={250} y={900} s={0.7} expr="impressionado" olhar={[22, -10]} /></g>}
          </Camera>
          <Manchete y={405} k={entra(f, P(12, "nem"))} linhas={[{ t: "NEM PERCEBERIA", tam: 104, cor: COR.amarelo }]} />
        </>
      );
    },
  },
  // 9. "O que você jogaria no Sol?": volta à cena do frame 0 com a pergunta na tela (o último quadro emenda no
  // primeiro; no loop só o texto volta a ser o título)
  { n: 9, de: L(13), ate: DURACAO + 1, C: ({ f }) => <Gancho t={f - DURACAO} pergunta={entra(f, L(13))} /> },
];
