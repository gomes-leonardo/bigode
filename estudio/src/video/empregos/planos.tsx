// Os 11 planos do Short "e se a IA substituísse todos os empregos", presos às falas. O primeiro quadro já mostra o dado
// mais forte escrito na tela (sem introdução); a parte imaginada leva o selo "E SE…? HIPÓTESE"; o último plano devolve
// a grade e a mesma frase, para o vídeo fechar em loop.
import React from "react";
import {
  AMARELO, Arco, Busto, CICLO, Caixa, Cartao, Cofre, E, Fabrica, Fundo, Gente, Grade, Hipotese, MapaFinlandia, Moeda, Robo, Rosto,
  Texto, VERDE, X, prog, rnd, saida, suave,
} from "./pecas";
import { CORTE, DURACAO } from "./tempo";

export type Plano = { n: number; de: number; ate: number; Cena: React.FC<{ f: number }> };
const k8 = (f: number, de: number) => prog(f, de, de + 8);
const G = (graus: number) => (graus * Math.PI) / 180;

/** a frase do gancho, com a fonte: no primeiro quadro e de novo no fim (loop) */
export const Gancho: React.FC<{ op?: number }> = ({ op = 1 }) => (
  <g opacity={op}>
    <Texto y={262} t="QUASE 40%" tam={150} cor={AMARELO} />
    <Texto y={362} t="DOS EMPREGOS DO MUNDO" tam={62} />
    <Texto y={444} t="ESTÃO EXPOSTOS À IA" tam={62} />
    <Texto y={508} t="FMI, 2024" tam={34} cor="#c9d3e6" />
  </g>
);
export const Abertura: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Fundo tema="noite" />
    <Grade f={f} />
    <Gancho />
  </>
);
/** a capa: um robô na mesa de trabalho e a pergunta curta, com o "e se" */
export const CapaCena: React.FC = () => (
  <>
    <Fundo tema="noite" />
    <rect x={180} y={1290} width={720} height={40} rx={12} fill="#8a6a4a" stroke="#07090f" strokeWidth={7} />
    <rect x={560} y={1160} width={230} height={140} rx={14} fill="#2c3850" stroke="#07090f" strokeWidth={7} />
    <rect x={580} y={1178} width={190} height={100} rx={8} fill="#5ec8ff" opacity={0.85} />
    <Robo x={400} y={1040} s={1.45} />
    {Array.from({ length: 6 }, (_, i) => <Moeda key={i} x={160 + i * 150} y={720 + 40 * Math.sin(i * 1.7)} s={0.9} op={0.85} />)}
    <Texto y={330} t="E SE A IA" tam={150} />
    <Texto y={480} t="FIZESSE TUDO?" tam={106} cor={AMARELO} />
  </>
);

// o ciclo (planos 4 a 7 e 10): a empresa em cima, a gente embaixo, o cofre à direita
const FAB = { x: 540, y: 625 }, GENTE = { x: 540, y: 1195 }, COFRE = { x: CICLO.cx + CICLO.r, y: CICLO.cy };
const Ciclo: React.FC<{
  f: number; salario: number; compras: number; robos?: number; cinza?: boolean; cofre?: number; renda?: number; imposto?: number; xs?: [number, number];
}> = ({ f, salario, compras, robos = 0, cinza = false, cofre = 0, renda = 0, imposto = 0, xs = [0, 0] }) => (
  <>
    {cofre === 0 && <Arco a0={G(-62)} a1={G(62)} f={f} vivo={salario} />}
    {cofre > 0 && <Arco a0={G(-62)} a1={G(-16)} f={f} vivo={imposto} moeda="%" op={cofre} />}
    {cofre > 0 && <Arco a0={G(16)} a1={G(62)} f={f} vivo={renda} op={cofre} />}
    <Arco a0={G(118)} a1={G(242)} f={f} vivo={compras} />
    <Fabrica x={FAB.x} y={FAB.y} s={1.1} robos={robos} f={f} />
    <Gente x={GENTE.x} y={GENTE.y} s={1.25} cinza={cinza} />
    {cofre > 0 && <g transform={`translate(${COFRE.x} ${COFRE.y}) scale(${0.6 + 0.4 * saida(cofre)}) translate(${-COFRE.x} ${-COFRE.y})`} opacity={Math.min(1, cofre * 2)}><Cofre x={COFRE.x} y={COFRE.y} s={1.05} /></g>}
    <X x={CICLO.cx + CICLO.r} y={CICLO.cy} s={1.0} k={xs[0]} />
    <X x={CICLO.cx - CICLO.r} y={CICLO.cy} s={1.0} k={xs[1]} />
  </>
);

export const PLANOS: Plano[] = [
  // 1. Quase 40% dos empregos do mundo estão expostos à IA (FMI): a grade com 40 de 100 marcados. Sem legenda
  { n: 1, de: 0, ate: CORTE(0), Cena: ({ f }) => <Abertura f={f} /> },
  // 2. Exposto não é substituído: em cerca de metade, a IA pode ajudar (metade dos marcados fica verde)
  {
    n: 2, de: CORTE(0), ate: CORTE(1), Cena: ({ f }) => (
      <>
        <Fundo tema="noite" />
        <Grade f={f} verde={prog(f, E.verde - 2, E.verde + 10)} />
        <Gancho op={1 - prog(f, CORTE(0), CORTE(0) + 8)} />
      </>
    ),
  },
  // 3. Só como hipótese: e se nenhum emprego sobrasse? O selo aparece e as pessoas viram robôs
  {
    n: 3, de: CORTE(1), ate: CORTE(2), Cena: ({ f }) => {
      const robo = (i: number) => { const t = E.robos[0] + (E.robos[1] - E.robos[0]) * rnd(i + 21); return prog(f, t, t + 6); };
      return (
        <>
          <Fundo tema="noite" />
          <Grade f={f} verde={1} robo={robo} />
          <Hipotese k={k8(f, E.hip)} />
        </>
      );
    },
  },
  // 4. Sem emprego, ninguém recebe salário: o arco empresa -> gente para
  {
    n: 4, de: CORTE(2), ate: CORTE(3), Cena: ({ f }) => (
      <>
        <Fundo tema="ciclo" />
        <Ciclo f={f} salario={1 - prog(f, E.corta[0], E.corta[0] + 8)} compras={1} robos={1} xs={[k8(f, E.corta[0]), 0]} />
        <Hipotese k={1} />
      </>
    ),
  },
  // 5. Sem salário, ninguém compra: o arco gente -> empresa para também; a gente fica cinza
  {
    n: 5, de: CORTE(3), ate: CORTE(4), Cena: ({ f }) => (
      <>
        <Fundo tema="ciclo" />
        <Ciclo f={f} salario={0} compras={1 - prog(f, E.corta[1], E.corta[1] + 8)} robos={1} cinza={f >= E.corta[1]} xs={[1, k8(f, E.corta[1])]} />
        <Hipotese k={1} />
      </>
    ),
  },
  // 6. E as empresas cheias de IA não teriam pra quem vender: as caixas se empilham no meio do ciclo parado
  {
    n: 6, de: CORTE(4), ate: CORTE(5), Cena: ({ f }) => {
      const n = Math.round(10 * prog(f, E.caixas[0], E.caixas[1]));
      const POS = [[-120, 120], [-40, 120], [40, 120], [120, 120], [-80, 52], [0, 52], [80, 52], [-40, -16], [40, -16], [0, -84]];
      return (
        <>
          <Fundo tema="ciclo" />
          <Ciclo f={f} salario={0} compras={0} robos={1} cinza xs={[1, 1]} />
          {POS.slice(0, n).map(([dx, dy], i) => <Caixa key={i} x={540 + dx} y={890 + dy} s={1.0} />)}
          <Hipotese k={1} />
        </>
      );
    },
  },
  // 7. Daí vêm ideias como a renda básica: um cofre manda dinheiro igual pra todo mundo e a roda volta a girar
  {
    n: 7, de: CORTE(5), ate: CORTE(6), Cena: ({ f }) => {
      const r = prog(f, E.renda - 2, E.renda + 10);
      return (
        <>
          <Fundo tema="ciclo" />
          <Ciclo f={f} salario={0} compras={r} robos={1} cinza={r < 0.5} cofre={r} renda={r} xs={[1 - r, 1 - r]} />
          <Hipotese k={1 - prog(f, CORTE(5), CORTE(5) + 8)} />
        </>
      );
    },
  },
  // 8. Na Finlândia: 2.000 desempregados, 560 euros por mês, por dois anos (2017-2018)
  {
    n: 8, de: CORTE(6), ate: CORTE(7), Cena: ({ f }) => (
      <>
        <Fundo tema="fin" />
        <MapaFinlandia x={285} y={915} k={64} op={k8(f, CORTE(6))} />
        <Cartao x={735} y={690} k={k8(f, E.fin)} t="2.000">
          <Busto x={-16} y={4} s={1.5} i={1} /><Busto x={16} y={4} s={1.5} i={4} />
        </Cartao>
        <Cartao x={735} y={905} k={k8(f, E.euros - 2)} t="€560/MÊS">
          <Moeda x={0} y={0} s={1.3} t="€" />
        </Cartao>
        <Cartao x={735} y={1120} k={k8(f, E.anos - 2)} t="2017–2018">
          <g>
            <rect x={-32} y={-30} width={64} height={60} rx={8} fill="#ffffff" stroke="#07090f" strokeWidth={4} />
            <rect x={-32} y={-30} width={64} height={18} rx={6} fill="#ff6b6b" stroke="#07090f" strokeWidth={4} />
          </g>
        </Cartao>
      </>
    ),
  },
  // 9. Relataram menos estresse; no emprego, o efeito foi pequeno (as duas barras quase iguais)
  {
    n: 9, de: CORTE(7), ate: CORTE(8), Cena: ({ f }) => {
      const calma = suave(prog(f, E.estresse - 4, E.estresse + 22));
      const b = saida(prog(f, E.emprego - 4, E.emprego + 14));
      return (
        <>
          <Fundo tema="calmo" />
          <Rosto x={300} y={820} s={1.15} calma={calma} />
          <path d={`M300 1000 L300 ${1000 + 140 * calma}`} stroke="#ffffff" strokeWidth={10} strokeLinecap="round" opacity={calma > 0.05 ? 1 : 0} />
          <path d={`M270 ${1110 + 40 * calma - 30} L300 ${1110 + 40 * calma} L330 ${1110 + 40 * calma - 30}`} stroke="#ffffff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={calma > 0.05 ? 1 : 0} />
          <path d="M600 1180 L980 1180" stroke="#ffffff" strokeWidth={6} opacity={b} />
          <rect x={640} y={1180 - 330 * b} width={120} height={330 * b} rx={10} fill={VERDE} stroke="#07090f" strokeWidth={6} />
          <rect x={820} y={1180 - 318 * b} width={120} height={318 * b} rx={10} fill="#9aa6bb" stroke="#07090f" strokeWidth={6} />
          <Texto x={790} y={760} t="≈" tam={96} op={b > 0.5 ? 1 : 0} />
          <Moeda x={700} y={1235} s={0.9} op={b} />
          <g opacity={b}><Moeda x={880} y={1235} s={0.9} /><path d="M856 1211 L904 1259" stroke="#ff3b3b" strokeWidth={8} strokeLinecap="round" /></g>
        </>
      );
    },
  },
  // 10. Outra ideia: imposto sobre robôs pra bancar essa renda (moedas com % saindo da fábrica para o cofre)
  {
    n: 10, de: CORTE(8), ate: CORTE(9), Cena: ({ f }) => (
      <>
        <Fundo tema="ciclo" />
        <Ciclo f={f} salario={0} compras={1} robos={1} cofre={1} renda={1} imposto={prog(f, E.imposto - 2, E.imposto + 8)} />
      </>
    ),
  },
  // 11. No fim, são as pessoas com salário que compram: os robôs voltam a ser gente e a frase do começo reaparece (loop)
  {
    n: 11, de: CORTE(9), ate: DURACAO + 1, Cena: ({ f }) => {
      const q = f - DURACAO;
      const robo = (i: number) => { const t = E.volta[0] + (E.volta[1] - E.volta[0]) * rnd(i + 33); return 1 - prog(f, t, t + 6); };
      return (
        <>
          <Fundo tema="noite" />
          <Grade f={q} robo={robo} />
          <Gancho op={prog(f, E.gancho, E.gancho + 8)} />
        </>
      );
    },
  },
];
