// "Já imaginou se seu QI dobrasse todo dia?" — tabelas de tempo por capítulo (s no capítulo), número-motivo e SFX.
// Sem voice.json no repositório: o t0 das palavras é estimado por caracteres (tPalavra). Capítulos 4–7: pedido 2.
import { type CapDados, type LinhaDados, entrada, tPalavra } from "../dados";

type Bruto = [string, number, number, string];
const linhas = (b: Bruto[]): LinhaDados[] => b.map(([id, t0, t1, texto]) => ({ id, t0, t1, texto }));
const cap = (n: number, frames: number, b: Bruto[], numeros: (L: Record<string, LinhaDados>) => { t: number; v: number }[], sopros: string[], extra: (L: Record<string, LinhaDados>) => CapDados["sfx"] = () => []): CapDados => {
  const ls = linhas(b), L = Object.fromEntries(ls.map((l) => [l.id, l]));
  const nums = numeros(L);
  const base: CapDados = { id: `cap${n}`, frames, linhas: ls, numeros: nums, sfx: [], musica: `qi/som/cap${n}-musica.mp3`, efeitos: `qi/som/cap${n}-sfx.mp3`, voz: `qi-longo/cap${n}.mp3` };
  base.sfx = [
    ...nums.filter((x) => x.t > 0.05).map((x) => ({ t: x.t, tipo: "tique" as const })),
    ...sopros.map((id) => ({ t: entrada(base, ls.findIndex((l) => l.id === id)) / 30, tipo: "sopro" as const })),
    ...extra(L),
  ].sort((a, b2) => a.t - b2.t);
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

export const CAPS = [CAP1, CAP2, CAP3];
/** duração do vídeo inteiro (7 capítulos); os capítulos 4–7 chegam no pedido 2 */
export const FRAMES_COMPLETO = 12911;
