// Tempos do Short "E se o SOL explodisse?": tudo sai de voz/voice.json (Regras de produção v2, regra 3) pelo kit
// (src/kit/lib/voz.ts). Cortes, auges, SFX, cronômetro, selo e a timeline de densidade usam só estes valores.
import vozJson from "./voz/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
/** segundos do t0 da linha */
export const T = (id: number) => voz.linha(id).t0;
/** segundos do t0 da palavra (n-ésima ocorrência) */
export const W = (id: number, palavra: string, n = 1) => voz.t0DaPalavra(id, palavra, n);
// fim: última fala + 0,25 s de respiro (pausa máxima 0,3 s), já no enquadramento do frame 0 (loop)
export const DURACAO = Math.ceil((voz.fim() + 0.25) * FPS);

// cortes (s): a cena da linha entra 2 quadros antes do t0 dela; a revelação entra NA primeira palavra ("O")
const antes = (s: number) => s - 2 / FPS;
export const CORTE = {
  luz: antes(T(1)),
  rua: antes(T(2)),
  xicara: antes(W(2, "não", 2)),
  celular: antes(W(2, "não", 3)),
  mao: antes(T(3)),
  ceu: antes(T(4)),
  apagao: antes(T(5)),
  preto: W(5, "apaga"),
  rebobina: antes(T(6)),
  balanca: antes(T(7)),
  revelacao: T(8),
  loop: T(9),
};

// cronômetro: 8:20 descendo em trechos presos às falas; para em 0:00 no "apaga", congela e rebobina no "problema"
export const T_APAGA = W(5, "apaga");
export const MARCAS_CRONO = [
  { t: 0, valor: "8:20" },
  { t: T(2), valor: "7:00" },
  { t: T(3), valor: "5:00" },
  { t: T(4), valor: "1:00" },
  { t: T_APAGA, valor: "0:00" },
];
export const REBOBINA = { de: W(6, "problema"), a: W(6, "história") };

// frame 0: estouros do Sol nas palavras da linha 0 (o primeiro já está no ar no frame 0)
export const ESTOUROS = [-0.25, W(0, "explode"), W(0, "agora"), W(0, "oito"), W(0, "vinte"), W(0, "normal")];
export const GANCHO_ATE = W(0, "Você");

// luz viajando
export const LUZ = { rotulo: W(1, "tempo"), sai: W(1, "luz"), chega: W(1, "aqui"), pulso: W(1, "dele") };
// cotidiano
export const COTIDIANO = { carro: T(2), passaro: W(2, "vê"), vapor: W(2, "sente"), tela: W(2, "não", 3) + 0.15, sino: W(2, "alarme") };
// mão
export const MAO = { punch: W(3, "sombra"), abre: W(3, "mão"), nitida: W(3, "continua"), chao: W(3, "chão") };
export const CEU = { passaro: W(4, "continua"), nuvem: W(4, "azul") };
export const APAGAO = { pisca: W(5, "luz"), someSombra: W(5, "cortada"), someLuz: W(5, "chega"), escurece: W(5, "planeta") };
// balança: 8 Sóis caem um a um entre "precisa" e "vezes"; o braço pende de vez em "massa"
const p0 = W(7, "precisa"), p1 = W(7, "vezes");
export const QUEDAS = Array.from({ length: 8 }, (_, i) => p0 + ((p1 - p0) * i) / 7);
export const BALANCA = { rotulo8: W(7, "oito"), pende: W(7, "massa") };
// revelação: cresce desde o "O", engole Mercúrio, tenta explodir e falha, engole Vênus, a Terra no "Terra", vira brasa
export const REV = {
  inicio: T(8),
  mercurio: W(8, "Sol", 2),
  explodir: W(8, "explodir"),
  inflar: W(8, "inflar"),
  venus: W(8, "engolir"),
  terra: W(8, "Terra"),
  virar: W(8, "virar"),
  brasa: W(8, "brasa"),
};

/** timeline de densidade (lib/densidade.ts): os mesmos instantes que as cenas usam */
export const EVENTOS: Evento[] = [
  // 0: frame 0 (corte de abertura + estouros + gancho saindo + dolly-in)
  ...ESTOUROS.filter((t) => t >= 0).map((t) => ({ t, tipo: "estado" as const, nome: "estouro do Sol" })),
  { t: 0, tipo: "corte", nome: "frame 0" },
  { t: GANCHO_ATE, tipo: "estado", nome: "gancho sai" },
  { t: W(0, "segundos"), tipo: "entra", nome: "ejeção de fogo" },
  // luz
  { t: CORTE.luz, tipo: "corte", nome: "Sol→Terra" },
  { t: LUZ.rotulo, tipo: "entra", nome: "150 milhões de km" },
  { t: LUZ.pulso, tipo: "estado", nome: "Sol pulsa" },
  { t: LUZ.sai, tipo: "entra", nome: "raio de luz sai" },
  { t: LUZ.chega, tipo: "estado", nome: "luz chega na Terra" },
  // cotidiano
  { t: CORTE.rua, tipo: "corte", nome: "rua" },
  { t: T(2), tipo: "numero", nome: "cronômetro 7:00" },
  { t: COTIDIANO.passaro, tipo: "entra", nome: "pássaro" },
  { t: CORTE.xicara, tipo: "corte", nome: "xícara" },
  { t: COTIDIANO.vapor, tipo: "estado", nome: "vapor sobe" },
  { t: CORTE.celular, tipo: "corte", nome: "celular" },
  { t: COTIDIANO.tela, tipo: "estado", nome: "tela acende" },
  { t: COTIDIANO.sino, tipo: "entra", nome: "sino mudo" },
  // mão
  { t: CORTE.mao, tipo: "corte", nome: "mão" },
  { t: T(3), tipo: "numero", nome: "cronômetro 5:00" },
  { t: MAO.punch, tipo: "zoom-punch", nome: "sombra" },
  { t: MAO.abre, tipo: "estado", nome: "dedos abrem" },
  { t: MAO.nitida, tipo: "estado", nome: "sombra mexe" },
  { t: MAO.chao, tipo: "estado", nome: "mão desce" },
  // céu
  { t: CORTE.ceu, tipo: "corte", nome: "céu" },
  { t: T(4), tipo: "numero", nome: "cronômetro 1:00" },
  { t: CEU.passaro, tipo: "entra", nome: "pássaros" },
  { t: CEU.nuvem, tipo: "entra", nome: "nuvem" },
  // apagão
  { t: CORTE.apagao, tipo: "corte", nome: "volta à mão" },
  { t: APAGAO.pisca, tipo: "estado", nome: "luz pisca" },
  { t: APAGAO.someSombra, tipo: "estado", nome: "sombra some" },
  { t: APAGAO.someLuz, tipo: "estado", nome: "luz do chão some" },
  { t: APAGAO.escurece, tipo: "estado", nome: "quarto escurece" },
  { t: T_APAGA, tipo: "corte", nome: "preto + tremor" },
  { t: T_APAGA, tipo: "numero", nome: "cronômetro 0:00" },
  // rebobinar
  { t: CORTE.rebobina, tipo: "entra", nome: "sinal de pausa (congelado)" },
  { t: REBOBINA.de, tipo: "entra", nome: "ícone rebobinar" },
  { t: REBOBINA.de, tipo: "numero", nome: "cronômetro voltando" },
  { t: REBOBINA.a, tipo: "zoom-punch", nome: "8:20 de volta" },
  // balança
  { t: CORTE.balanca, tipo: "corte", nome: "balança" },
  { t: W(7, "estrela"), tipo: "estado", nome: "estrela brilha" },
  ...QUEDAS.map((t, i) => ({ t, tipo: "entra" as const, nome: `Sol ${i + 1} cai` })),
  { t: BALANCA.rotulo8, tipo: "entra", nome: "8×" },
  { t: BALANCA.pende, tipo: "zoom-punch", nome: "balança pende" },
  // revelação
  { t: REV.inicio, tipo: "corte", nome: "revelação + hit" },
  { t: REV.inicio, tipo: "zoom-punch", nome: "punch do hit" },
  { t: REV.mercurio, tipo: "estado", nome: "engole Mercúrio" },
  { t: REV.explodir, tipo: "estado", nome: "tenta explodir e falha" },
  { t: REV.inflar, tipo: "estado", nome: "incha" },
  { t: REV.venus, tipo: "estado", nome: "engole Vênus" },
  { t: REV.terra, tipo: "estado", nome: "engole a Terra + tremor" },
  { t: REV.virar, tipo: "estado", nome: "começa a encolher" },
  { t: REV.brasa, tipo: "estado", nome: "ponto branco" },
  { t: voz.ultimaLinha().t0 - 1.5, tipo: "entra", nome: "selo Segue" },
  // loop
  { t: CORTE.loop, tipo: "corte", nome: "volta ao frame 0" },
  { t: W(9, "dois"), tipo: "estado", nome: "Sol pulsa" },
];
