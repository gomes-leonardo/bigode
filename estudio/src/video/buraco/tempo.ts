// Tempos do Short "E se você cavasse um buraco até o OUTRO LADO da Terra?": tudo sai de voz/voice.json (Regras de
// produção v2, regra 3) pelo kit (src/kit/lib/voz.ts). Cortes, auges, SFX, cronômetro, selo, a posição da pessoa no
// túnel e a timeline de densidade usam só estes valores.
import vozJson from "./voz/voice.json";
import { criarVoz, type Voz } from "../../kit/lib/voz";
import type { Evento } from "../../kit/lib/densidade";

export const FPS = 30;
export const VOZ = vozJson as Voz;
export const voz = criarVoz(VOZ);
export const fr = (s: number) => Math.round(s * FPS);
export const T = (id: number) => voz.linha(id).t0;
export const W = (id: number, palavra: string, n = 1) => voz.t0DaPalavra(id, palavra, n);
// fim: última fala + 0,25 s (pausa máxima 0,3 s), sem passar de 34 s; termina no enquadramento do frame 0 (loop)
export const DURACAO = Math.min(Math.ceil((voz.fim() + 0.25) * FPS), 34 * FPS - 1);

const antes = (s: number) => s - 2 / FPS;
export const CORTE = {
  corte0: antes(W(0, "outro")), // quintal → corte transversal (o plano da viagem inteira)
  globo1: antes(T(1)), // globo: São Paulo → China
  corte2: antes(T(2)), // túnel acende até a saída
  zoom2: antes(W(2, "perto")), // escala: o ponto de saída no mar, a ilha ao lado
  tunel3: antes(T(3)), // dentro do túnel, acelerando (segue na linha 4 com o cronômetro)
  corte5: antes(T(5)), // virada: planeta de cor única → camadas; 42:00 → 38:11
  corte6: antes(T(6)), // escala: o centro do planeta, gravidade vira
  tunel7: antes(T(7)), // dentro do túnel, freando
  mar7: antes(W(7, "boca")), // sai no mar e para no ar
  revelacao: T(8), // entra NA palavra "Se"
  pendulo: W(8, "você"), // escala: depois de >= 0,5 s de close no rosto, o vai e volta inteiro
  loop: T(9), // volta ao quintal do frame 0
};

// posição da pessoa no túnel: s = -1 (boca de São Paulo) → 0 (centro, no "meio") → +1 (boca do outro lado, "parado")
export const T_PULA = W(0, "pula");
export const T_MEIO = W(6, "meio");
export const T_PARADO = W(7, "parado");
export const sDaPessoa = (t: number) => {
  if (t <= T_PULA) return -1;
  if (t >= T_PARADO) return 1;
  const tau = t < T_MEIO ? (0.5 * (t - T_PULA)) / (T_MEIO - T_PULA) : 0.5 + (0.5 * (t - T_MEIO)) / (T_PARADO - T_MEIO);
  return -Math.cos(Math.PI * tau);
};
// revelação: cai de volta e vai e volta de ponta a ponta (período visual de 1,6 s)
export const PERIODO = 1.6;
export const sPendulo = (t: number) => Math.cos((2 * Math.PI * (t - T(8))) / PERIODO);

// velocidade das paredes (unidades/s) e distância percorrida (integral fechada) nos dois trechos de túnel
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const V_MAX = 60;
export const ACEL = { de: T(3), ate: W(3, "segundo") };
export const avancoAcelerando = (t: number) => {
  const D = ACEL.ate - ACEL.de, u = clamp01((t - ACEL.de) / D), dt = Math.max(0, t - ACEL.de);
  return 4 * dt + (V_MAX - 4) * (D * Math.pow(u, 2.6)) / 2.6 + (V_MAX - 4) * Math.max(0, t - ACEL.ate);
};
export const FREIO = { de: CORTE.tunel7, ate: W(7, "boca") };
export const avancoFreando = (t: number) => {
  const D = FREIO.ate - FREIO.de, u = clamp01((t - FREIO.de) / D);
  return V_MAX * D * (1 - Math.pow(1 - u, 2.5)) / 2.5;
};
// velocímetro (km por segundo): sobe até 8 no "oito"; desce até 0 no "parado"
export const VEL = { oito: W(3, "oito") };
export const kmPorSegundo = (t: number) => {
  if (t < CORTE.tunel7) return 8 * Math.pow(clamp01((t - T(3)) / (VEL.oito - T(3))), 1.6);
  return 8 * Math.pow(1 - clamp01((t - CORTE.tunel7) / (T_PARADO - CORTE.tunel7)), 1.4);
};

// marcas de cada cena
export const QUINTAL = { cava: W(0, "cava"), buraco: W(0, "buraco") };
export const L0 = { pula: T_PULA, lado: W(0, "lado") };
export const L1 = { paulo: W(1, "Paulo"), gira: W(1, "você"), china: W(1, "China"), cinza: W(1, "China") + 0.35 };
export const L2 = { mar: W(2, "mar"), filipinas: W(2, "Filipinas"), ilha: W(2, "ilha"), japonesa: W(2, "japonesa") };
export const L3 = { acelera: W(3, "acelera"), passar: W(3, "passar") };
export const L4 = { relogio: T(4), quarenta: W(4, "quarenta"), minutos: W(4, "minutos") };
export const L5 = { planeta: W(5, "planeta"), igual: W(5, "igual"), medindo: W(5, "Medindo"), trinta: W(5, "trinta"), oito: W(5, "oito") };
export const L6 = { gravidade: W(6, "gravidade"), vira: W(6, "vira") };
export const L7 = { freia: W(7, "freia"), boca: W(7, "boca"), parado: T_PARADO };
export const REV = { se: T(8), agarrar: W(8, "agarrar"), voce: W(8, "você"), cai: W(8, "cai"), volta: W(8, "volta") };
// loop: a boca vazia solta poeira no "tempo", pedrinhas pulam no "alguém", e no fim a pessoa sobe de relance pela
// boca e o último quadro a pega no mesmo lugar do close do frame 0 (fecha o loop)
export const LOOP = { poeira: W(9, "tempo"), alguem: W(9, "alguém"), folha: voz.fim(), passa: DURACAO / FPS - 0.4, fim: (DURACAO - 1) / FPS };

// cronômetro grande (linhas 4–5): 0:00 → 42:00 até "minutos", segura, corrige para 38:11 em "trinta"→"oito"
export const MARCAS_CRONO = [
  { t: L4.relogio, valor: "0:00" },
  { t: L4.minutos, valor: "42:00" },
  { t: L5.trinta, valor: "42:00" },
  { t: L5.oito, valor: "38:11" },
];

/** timeline de densidade (lib/densidade.ts): os mesmos instantes que as cenas usam */
const passagens = (de: number, ate: number, passo: number, nome: string, tipo: Evento["tipo"] = "entra"): Evento[] =>
  Array.from({ length: Math.max(0, Math.floor((ate - de) / passo)) }, (_, i) => ({ t: de + (i + 0.5) * passo, tipo, nome }));
export const EVENTOS: Evento[] = [
  { t: 0, tipo: "corte", nome: "frame 0: quintal" },
  { t: QUINTAL.cava, tipo: "entra", nome: "torrões de terra voam" },
  { t: QUINTAL.buraco, tipo: "estado", nome: "pernas balançam / poeira" },
  { t: CORTE.corte0, tipo: "corte", nome: "corte transversal da Terra" },
  { t: L0.lado, tipo: "entra", nome: "túnel marcado de ponta a ponta" },
  { t: L0.pula, tipo: "estado", nome: "pula (sentada → caindo)" },
  { t: CORTE.globo1, tipo: "corte", nome: "globo" },
  { t: L1.paulo, tipo: "entra", nome: "ponto de São Paulo" },
  { t: L1.gira, tipo: "estado", nome: "globo gira" },
  { t: L1.china, tipo: "entra", nome: "China acende + NÃO É A CHINA" },
  { t: L1.cinza, tipo: "estado", nome: "China apaga em cinza" },
  { t: CORTE.corte2, tipo: "corte", nome: "corte: túnel" },
  { t: T(2), tipo: "estado", nome: "túnel começa a acender" },
  { t: L2.mar, tipo: "entra", nome: "ponta de saída marcada" },
  { t: L2.filipinas, tipo: "entra", nome: "MAR DAS FILIPINAS" },
  { t: CORTE.zoom2, tipo: "corte", nome: "escala: saída no mar" },
  { t: L2.ilha, tipo: "entra", nome: "ilha minúscula" },
  { t: L2.japonesa, tipo: "estado", nome: "anel da saída pulsa" },
  { t: CORTE.tunel3, tipo: "corte", nome: "dentro do túnel" },
  { t: L3.acelera, tipo: "entra", nome: "velocímetro" },
  ...[1, 2, 3, 4, 5, 6, 7].map((k) => ({ t: T(3) + (VEL.oito - T(3)) * Math.pow(k / 8, 1 / 1.6), tipo: "numero" as const, nome: `velocímetro ${k}` })),
  { t: VEL.oito, tipo: "zoom-punch", nome: "8 KM POR SEGUNDO" },
  { t: L4.relogio, tipo: "entra", nome: "cronômetro grande" },
  { t: L4.quarenta, tipo: "entra", nome: "42 MINUTOS" },
  { t: L4.minutos, tipo: "numero", nome: "42:00" },
  ...passagens(L4.minutos, CORTE.corte5, 0.6, "anel de rocha passa"),
  { t: CORTE.corte5, tipo: "corte", nome: "corte: planeta de cor única" },
  { t: L5.planeta, tipo: "estado", nome: "câmera orbita" },
  { t: L5.igual, tipo: "estado", nome: "planeta pisca em cor única" },
  { t: L5.medindo, tipo: "estado", nome: "camadas aparecem" },
  { t: L5.trinta, tipo: "numero", nome: "42:00 → 38:11" },
  { t: L5.trinta, tipo: "entra", nome: "38 MINUTOS E 11 SEGUNDOS" },
  { t: CORTE.corte6, tipo: "corte", nome: "escala: centro do planeta" },
  { t: L6.gravidade, tipo: "entra", nome: "setas de gravidade" },
  { t: T_MEIO, tipo: "estado", nome: "passa pelo centro (núcleo brilha)" },
  { t: L6.vira, tipo: "estado", nome: "setas invertem" },
  { t: CORTE.tunel7, tipo: "corte", nome: "túnel freando" },
  { t: L7.freia, tipo: "numero", nome: "velocímetro desce" },
  { t: CORTE.mar7, tipo: "corte", nome: "sai no mar" },
  { t: CORTE.mar7 + 0.1, tipo: "entra", nome: "respingos" },
  { t: L7.parado, tipo: "estado", nome: "para no ar + VELOCIDADE ZERO" },
  { t: REV.se, tipo: "corte", nome: "revelação: close do rosto + hit" },
  { t: REV.se, tipo: "zoom-punch", nome: "punch do hit" },
  { t: REV.voce, tipo: "corte", nome: "escala: vai e volta" },
  { t: REV.cai, tipo: "entra", nome: "VOCÊ É UM PÊNDULO" },
  ...[1, 2].map((k) => ({ t: REV.se + k * PERIODO / 2, tipo: "estado" as const, nome: "vira o sentido do vai e volta" })),
  { t: voz.ultimaLinha().t0 - 1.5, tipo: "entra", nome: "selo Segue" },
  { t: CORTE.loop, tipo: "corte", nome: "volta ao quintal" },
  { t: LOOP.poeira, tipo: "estado", nome: "poeira sobe da boca vazia" },
  { t: LOOP.alguem, tipo: "estado", nome: "pedrinhas pulam na borda" },
  { t: LOOP.passa, tipo: "entra", nome: "passa de relance pela boca" },
  { t: LOOP.folha, tipo: "entra", nome: "folha cai no quintal" },
];
