// "Já imaginou se seu QI dobrasse todo dia?" — tabelas de tempo por capítulo (s no capítulo), número-motivo e SFX.
// Sem voice.json no repositório: o t0 das palavras é estimado por caracteres (tPalavra).
import { type CapDados, type LinhaDados, entrada, tPalavra, validar } from "../dados";

type Bruto = [string, number, number, string];
type Sfx = CapDados["sfx"];
type Op = { silencios?: (L: Record<string, LinhaDados>) => [number, number][]; semTiques?: boolean };
/** linha com texto vazio = trecho mudo planejado (sem legenda nem ducking) */
const linhas = (b: Bruto[]): LinhaDados[] => b.map(([id, t0, t1, texto]) => ({ id, t0, t1, texto, ...(texto ? {} : { mudo: true }) }));
const cap = (n: number, frames: number, b: Bruto[], numeros: (L: Record<string, LinhaDados>) => { t: number; v: number }[], sopros: string[], extra: (L: Record<string, LinhaDados>) => Sfx = () => [], op: Op = {}): CapDados => {
  const ls = linhas(b), L = Object.fromEntries(ls.map((l) => [l.id, l]));
  const nums = numeros(L), fim = frames / 30, ult = ls[ls.length - 1].t1;
  const base: CapDados = { id: `cap${n}`, frames, linhas: ls, numeros: nums, sfx: [], musica: `qi/som/cap${n}-musica.mp3`, efeitos: `qi/som/cap${n}-sfx.mp3`, voz: `qi-longo/cap${n}-voz.mp3`, silencios: op.silencios?.(L) };
  base.sfx = [
    ...(op.semTiques ? [] : nums.filter((x) => x.t > 0.05).map((x) => ({ t: x.t, tipo: "tique" as const }))),
    ...sopros.map((id) => ({ t: entrada(base, ls.findIndex((l) => l.id === id)) / 30, tipo: "sopro" as const })),
    ...extra(L),
  ].sort((a, b2) => a.t - b2.t);
  // batida visual no meio de toda linha longa (o auge de cada cena) + câmera/evento a cada 2,5 s nos trechos sem fala
  base.marcas = [
    ...ls.flatMap((l) => (l.mudo ? Array.from({ length: Math.floor((l.t1 - l.t0) / 2.5) }, (_, k) => l.t0 + (k + 1) * 2.5) : l.t1 - l.t0 > 4.2 ? [l.t0 + (l.t1 - l.t0) / 3, l.t0 + ((l.t1 - l.t0) * 2) / 3] : l.t1 - l.t0 > 2.4 ? [l.t0 + (l.t1 - l.t0) * 0.5] : [])),
    ...Array.from({ length: Math.ceil((fim - ult - 1) / 2) }, (_, k) => ult + 1 + k * 2),
  ];
  validar(base);
  return base;
};

export const CAP1 = cap(1, 1949, [
  ["L01", 0.0, 1.8, "Hoje o seu QI é cem."],
  ["L02", 1.94, 3.12, "Amanhã, duzentos."],
  ["L03", 3.26, 6.32, "Depois quatrocentos. Depois oitocentos."],
  ["L04", 6.46, 8.8, "Dobrando todo dia, sem parar."],
  ["L05", 9.013, 12.0, "Em dez dias, você não é mais uma pessoa."],
  ["L06", 12.28, 15.28, "E o final disso não é o que você está pensando."],
  ["L07", 15.5, 18.64, "Dia um. Você acorda com duzentos."],
  ["L08", 18.89, 21.65, "A primeira coisa que muda é a velocidade."],
  ["L09", 21.9, 26.38, "A conta do mercado você faz no ar, antes da moça passar o último item."],
  ["L10", 26.63, 30.11, "Aquele problema que travou a empresa inteira por duas semanas?"],
  ["L11", 30.286, 32.83, "Você resolve antes do café esfriar."],
  ["L12", 33.006, 36.83, "Você lê uma página uma vez e ela fica pra sempre."],
  ["L13", 37.022, 40.99, "Você escuta uma música nova e já sabe a próxima nota."],
  ["L14", 41.166, 45.15, "Você testa com o celular: faz um teste de QI online."],
  ["L15", 45.4, 48.64, "Dá o máximo. O teste acaba antes de você."],
  ["L16", 48.89, 51.45, "É bom. É bom demais."],
  ["L17", 51.546, 54.01, "Você passa o dia inteiro com vontade de rir."],
  ["L18", 54.26, 58.18, "E ninguém percebe nada, porque por fora você continua igual."],
  ["L19", 58.43, 60.937, "Isso dura exatamente dois dias."],
], (L) => [
  { t: 0, v: 100 },
  { t: tPalavra(L.L02, "duzentos"), v: 200 },
  { t: tPalavra(L.L03, "quatrocentos"), v: 400 },
  { t: tPalavra(L.L03, "oitocentos"), v: 800 },
  { t: L.L07.t0 - 0.07, v: 100 },
  { t: tPalavra(L.L07, "duzentos"), v: 200 },
  { t: tPalavra(L.L19, "dois"), v: 400 },
], ["L02", "L06", "L07", "L16", "L19"], (L) => [
  { t: 0, tipo: "grave" },
  ...Array.from({ length: 9 }, (_, k) => ({ t: L.L04.t0 + 0.1 + k * 0.24 * 0.9 ** k, tipo: "tique" as const })),
  { t: tPalavra(L.L15, "acaba"), tipo: "tique" },
]);

export const CAP2 = cap(2, 1666, [
  ["L01", 0.0, 3.68, "Dia dois, quatrocentos. Dia três, oitocentos."],
  ["L02", 3.947, 7.04, "Agora não é mais velocidade. É outra coisa."],
  ["L03", 7.232, 10.16, "Você olha pra uma pessoa e sabe o que ela vai dizer."],
  ["L04", 10.34, 11.96, "Não é mágica."],
  ["L05", 12.048, 17.04, "Você está lendo o rosto, o tom, a respiração, o jeito que a mão mexe."],
  ["L06", 17.29, 20.81, "Tudo que sempre esteve ali, e que ninguém tem tempo de ver."],
  ["L07", 21.077, 24.73, "Em três dias você ganha mais dinheiro do que ganhou em três anos."],
  ["L08", 24.906, 26.57, "Você compra o que quiser."],
  ["L09", 26.82, 30.86, "E aí vem a primeira coisa ruim. Ela vem de um jeito bobo."],
  ["L10", 30.956, 34.54, "Sexta-feira. Você senta pra jantar com os seus amigos."],
  ["L11", 34.78, 36.94, "Um deles começa a contar uma história."],
  ["L12", 37.19, 39.91, "E você já sabe o final no meio da primeira frase."],
  ["L13", 40.102, 41.43, "Você espera."],
  ["L14", 41.606, 44.79, "Você ri na hora certa, do jeito certo."],
  ["L15", 45.04, 47.04, "Ninguém na mesa desconfia de nada."],
  ["L16", 47.26, 49.48, "Mas você está sozinho ali."],
  ["L17", 49.66, 51.52, "E ainda faltam sete dias."],
], (L) => [
  { t: 0, v: 400 },
  { t: tPalavra(L.L01, "oitocentos"), v: 800 },
], ["L03", "L09", "L16", "L17"], (L) => [
  ...["rosto", "tom", "respiração", "mão"].map((p) => ({ t: tPalavra(L.L05, p), tipo: "tique" as const })),
]);

export const CAP3 = cap(3, 1692, [
  ["L01", 0.0, 2.48, "Dia cinco. Três mil e duzentos."],
  ["L02", 2.624, 5.12, "Você aprende física inteira numa tarde."],
  ["L03", 5.36, 7.64, "Química, numa noite."],
  ["L04", 7.75, 10.16, "Mas o seu corpo começa a cobrar a conta."],
  ["L05", 10.41, 13.13, "O cérebro é só dois por cento do seu peso."],
  ["L06", 13.38, 17.06, "E ele já consome vinte por cento de toda a energia que você tem."],
  ["L07", 17.327, 21.78, "Isso é o cérebro normal, parado, sem fazer nada de especial."],
  ["L08", 22.02, 24.66, "Em potência, dá uns vinte watts."],
  ["L09", 24.78, 26.42, "Uma lâmpada de geladeira."],
  ["L10", 26.67, 29.79, "É isso que escreveu todos os livros que já existiram."],
  ["L11", 30.04, 33.587, "Agora você está pedindo pra essa lâmpada iluminar um estádio."],
  ["L12", 33.837, 36.477, "E o combustível dela é açúcar do sangue."],
  ["L13", 36.653, 39.197, "Você come e continua com fome."],
  ["L14", 39.357, 42.637, "Você dorme nove horas e acorda cansado."],
  ["L15", 42.887, 46.247, "A sua cabeça esquenta de verdade, e você sente."],
  ["L16", 46.497, 48.577, "Nenhum corpo foi feito pra isso."],
  ["L17", 48.797, 51.377, "Mas não é o corpo que vai quebrar primeiro."],
], (L) => [
  { t: 0, v: 1600 },
  { t: tPalavra(L.L01, "Três"), v: 3200 },
], ["L04", "L08", "L17"], (L) => [
  { t: tPalavra(L.L05, "dois"), tipo: "tique" },
  { t: tPalavra(L.L06, "vinte"), tipo: "tique" },
  { t: tPalavra(L.L08, "vinte"), tipo: "tique" },
  { t: tPalavra(L.L11, "estádio") - 0.5, tipo: "sopro" },
]);

export const CAP4 = cap(4, 1686, [
  ["L01", 0.0, 2.56, "Dia sete. Doze mil e oitocentos."],
  ["L02", 2.752, 4.48, "Você liga pra sua mãe."],
  ["L03", 4.64, 7.28, "Você quer contar uma coisa que entendeu hoje."],
  ["L04", 7.456, 9.56, "Você começa a explicar."],
  ["L05", 9.648, 12.72, "Você vê que não está chegando, então simplifica."],
  ["L06", 12.84, 14.32, "Simplifica de novo."],
  ["L07", 14.453, 17.92, "Simplifica até virar uma frase que uma criança entenderia."],
  ["L08", 18.17, 19.65, "E mesmo assim não cabe."],
  ["L09", 19.85, 22.29, "Não porque ela é burra. Ela não é."],
  ["L10", 22.54, 24.5, "É que a ideia não tem tradução."],
  ["L11", 24.75, 27.91, "É como tentar explicar a cor azul pra quem nunca enxergou."],
  ["L12", 28.118, 30.23, "Você tem as palavras todas."],
  ["L13", 30.47, 32.87, "A outra pessoa não tem onde encaixar elas."],
  ["L14", 33.05, 38.03, "Então você diz \"deixa pra lá, mãe\" e pergunta do almoço de domingo."],
  ["L15", 38.17, 39.03, "E desliga."],
  ["L16", 39.23, 42.55, "Essa é a parte que ninguém conta quando fala em ser genial."],
  ["L17", 42.79, 45.19, "Não é que você fica melhor que todo mundo."],
  ["L18", 45.44, 47.64, "É que você fica longe de todo mundo."],
  ["L19", 47.89, 51.17, "E a distância dobra todo dia, junto com o número."],
], (L) => [
  { t: 0, v: 6400 },
  { t: tPalavra(L.L01, "Doze"), v: 12800 },
  { t: tPalavra(L.L19, "número"), v: 25600 },
], ["L09", "L16"], (L) => [
  { t: tPalavra(L.L19, "dobra"), tipo: "tique" },
  { t: tPalavra(L.L17, "melhor"), tipo: "tique" },
]);

export const CAP5 = cap(5, 1796, [
  ["L01", 0.0, 2.96, "Dia nove. Cinquenta e um mil e duzentos."],
  ["L02", 3.21, 6.197, "Agora você pensa mais rápido do que o mundo anda."],
  ["L03", 6.464, 8.757, "Alguém te faz uma pergunta no trabalho."],
  ["L04", 8.877, 12.437, "Entre a pergunta e a resposta passa um segundo pra essa pessoa."],
  ["L05", 12.597, 14.677, "Pra você passou uma tarde inteira."],
  ["L06", 14.885, 18.837, "Você já viu essa conversa terminar de todos os jeitos possíveis."],
  ["L07", 18.997, 23.237, "Esperar o ônibus vira uma viagem de anos por dentro da sua cabeça."],
  ["L08", 23.487, 27.047, "Só que aqui aparece um muro. E esse muro é físico."],
  ["L09", 27.297, 30.457, "O sinal dentro do seu cérebro tem velocidade máxima."],
  ["L10", 30.637, 35.097, "Uns cento e vinte metros por segundo, nos nervos mais rápidos."],
  ["L11", 35.177, 39.097, "Parece muito. E é: dá quatrocentos e trinta por hora."],
  ["L12", 39.277, 43.497, "Mas a eletricidade num fio anda quase na velocidade da luz."],
  ["L13", 43.747, 46.787, "Perto disso, o seu pensamento é uma carroça."],
  ["L14", 47.007, 50.147, "Dobrar o número não dobra a velocidade do sinal."],
  ["L15", 50.367, 54.147, "Chega uma hora em que o seu cérebro simplesmente não vai mais rápido."],
  ["L16", 54.397, 58.837, "E é exatamente aí que o número faz a coisa mais estranha de todas."],
], (L) => [
  { t: 0, v: 25600 },
  { t: tPalavra(L.L01, "Cinquenta"), v: 51200 },
  { t: tPalavra(L.L14, "número"), v: 102400 },
], ["L02", "L11"], (L) => [
  { t: L.L08.t0, tipo: "baque" },
  { t: tPalavra(L.L04, "um segundo"), tipo: "tique" },
  { t: tPalavra(L.L10, "cento"), tipo: "tique" },
  { t: tPalavra(L.L11, "quatrocentos"), tipo: "tique" },
  { t: tPalavra(L.L12, "quase"), tipo: "sopro" },
], { silencios: (L) => [[L.L08.t0, 60]] });

export const CAP6 = cap(6, 2164, [
  ["S00", 0.0, 9.85, ""],
  ["L01", 10.0, 12.16, "Porque QI nunca foi uma régua."],
  ["L02", 12.307, 15.6, "Metro mede distância. Quilo mede peso."],
  ["L03", 15.76, 19.68, "Esses existem sozinhos, mesmo que não tenha mais ninguém no mundo."],
  ["L04", 19.93, 21.05, "QI não."],
  ["L05", 21.27, 23.01, "QI é uma comparação."],
  ["L06", 23.25, 26.61, "Cem não quer dizer \"cem de inteligência\"."],
  ["L07", 26.77, 29.57, "Quer dizer: você está no meio dessa fila."],
  ["L08", 29.762, 33.89, "Cento e quinze quer dizer que você passou dois terços dela."],
  ["L09", 34.05, 37.41, "Cento e trinta, que você passou quase todo mundo."],
  ["L10", 37.66, 39.02, "E duzentos?"],
  ["L11", 39.22, 42.54, "Duzentos quer dizer que não sobrou quase ninguém pra te comparar."],
  ["L12", 42.79, 45.43, "O teste não acabou porque você é bom demais."],
  ["L13", 45.643, 47.87, "Acabou porque faltou gente."],
  ["L14", 48.017, 49.75, "Agora pensa no seu dia dez."],
  ["L15", 50.0, 52.68, "O seu número não tem mais com quem ser comparado."],
  ["L16", 52.88, 55.96, "Então ele parou de medir o quanto você é inteligente."],
  ["L17", 56.16, 58.76, "Ele está medindo o quanto você se afastou."],
  ["L18", 59.01, 61.49, "O número e a solidão são a mesma coisa."],
  ["L19", 61.67, 66.13, "Sempre foram. Você só não tinha notado porque estava no meio da fila."],
], () => [{ t: 0, v: 102400 }], [], (L) => [{ t: tPalavra(L.L01, "régua"), tipo: "estalo" }], { silencios: () => [[0, 9.95]], semTiques: true });

export const CAP7 = cap(7, 1958, [
  ["L01", 0.0, 1.04, "Dia dez."],
  ["L02", 1.2, 3.52, "E você finalmente entende uma coisa."],
  ["L03", 3.72, 6.2, "Uma coisa grande de verdade."],
  ["L04", 6.29, 8.88, "Talvez a maior que já passou pela cabeça de alguém."],
  ["L05", 9.056, 11.04, "Você senta pra escrever."],
  ["L06", 11.2, 12.16, "E não consegue."],
  ["L07", 12.38, 14.0, "Não porque é difícil."],
  ["L08", 14.18, 16.32, "Porque escrever é falar com alguém."],
  ["L09", 16.57, 18.77, "E você ficou sem ninguém do outro lado."],
  ["L10", 19.01, 21.01, "Então você faz uma escolha."],
  ["L11", 21.186, 22.85, "Você não volta pro cem."],
  ["L12", 23.026, 25.81, "Você desce só até onde dá pra alguém te ouvir."],
  ["L13", 26.06, 27.54, "E traz uma frase só."],
  ["L14", 27.74, 31.7, "Curta. Simples. Daquelas que uma criança entende."],
  ["L15", 31.95, 34.11, "É tudo que coube na viagem de volta."],
  ["L16", 34.27, 38.75, "Todo o resto você deixou lá atrás, e ninguém nunca vai saber o que era."],
  ["L17", 39.01, 42.51, "Ele atravessa a sala e entrega o papel pra alguém."],
  ["L18", 42.76, 44.24, "E essa pessoa entende."],
  ["S18", 44.5, 52.0, ""],
  ["L19", 52.24, 56.027, "Se fosse com você, e só coubesse uma frase na bagagem:"],
  ["L20", 56.277, 58.077, "o que você escreveria no papel?"],
  ["L21", 58.327, 60.354, "Escreve aí nos comentários."],
  ["L22", 60.554, 63.234, "E se inscreve, que semana que vem tem outra."],
], (L) => [
  { t: 0, v: 102400 },
  ...[51200, 25600, 12800, 6400, 3200, 1600, 800, 400, 200].map((v, k) => ({ t: tPalavra(L.L12, "desce") + 0.1 + k * 0.25, v })),
], ["L01"], () => [], { silencios: (L) => [[L.L18.t1 + 0.1, L.L19.t0 - 0.05]] });

export const CAPS = [CAP1, CAP2, CAP3, CAP4, CAP5, CAP6, CAP7];
/** duração do vídeo inteiro (7 capítulos) */
export const FRAMES_COMPLETO = 12911;
if (CAPS.reduce((a, c) => a + c.frames, 0) !== FRAMES_COMPLETO) throw new Error("soma dos capítulos ≠ 12.911 quadros");
