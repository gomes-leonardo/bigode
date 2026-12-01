// Densidade de eventos sem render: cada vídeo lista sua timeline (tempos de lib/voz.ts) e reporta antes do render.
// Só AVISA (console.warn), nunca lança erro.
export type TipoEvento = "corte" | "zoom-punch" | "entra" | "numero" | "estado";
export type Evento = { t: number; tipo: TipoEvento; nome?: string };

export type Janela = { de: number; a: number; total: number; porTipo: Record<TipoEvento, number> };
export type Buraco = { de: number; a: number; duracao: number };
export type RelatorioDensidade = { janelas: Janela[]; buracos: Buraco[]; avisos: string[]; total: number };

export const MIN_EVENTOS_JANELA = 8;
export const MAX_SEM_EVENTO = 2;

const vazio = (): Record<TipoEvento, number> => ({ corte: 0, "zoom-punch": 0, entra: 0, numero: 0, estado: 0 });

/**
 * Conta cortes, zoom-punch, elementos que entram, números que mudam e trocas de estado por janela (s).
 * Avisa quando uma janela tem < 8 eventos ou quando passam > 2 s sem evento.
 * `duracao` padrão = último evento; passe o fim do vídeo (criarVoz(voz).fim()) para checar o final.
 * Na última janela incompleta, o mínimo é proporcional ao tamanho dela.
 */
export const contarEventos = (timeline: Evento[], janela = 10, duracao?: number, avisar = true): RelatorioDensidade => {
  const ev = [...timeline].sort((p, q) => p.t - q.t);
  const fim = duracao ?? (ev.length ? ev[ev.length - 1].t : 0);
  const janelas: Janela[] = [];
  for (let de = 0; de < fim || (de === 0 && fim === 0); de += janela) {
    const a = Math.min(de + janela, fim);
    const porTipo = vazio();
    const dentro = ev.filter((e) => e.t >= de && (e.t < a || (a === fim && e.t <= a)));
    dentro.forEach((e) => porTipo[e.tipo]++);
    janelas.push({ de, a, total: dentro.length, porTipo });
    if (fim === 0) break;
  }
  const marcos = [0, ...ev.map((e) => e.t), fim];
  const buracos: Buraco[] = [];
  for (let i = 1; i < marcos.length; i++) {
    const d = marcos[i] - marcos[i - 1];
    if (d > MAX_SEM_EVENTO + 1e-6) buracos.push({ de: marcos[i - 1], a: marcos[i], duracao: d });
  }
  const avisos: string[] = [];
  janelas.forEach((j) => {
    const minimo = Math.ceil((MIN_EVENTOS_JANELA * (j.a - j.de)) / janela);
    if (j.total < minimo) avisos.push(`janela ${j.de.toFixed(0)}–${j.a.toFixed(1)} s: ${j.total} eventos (mín. ${minimo})`);
  });
  buracos.forEach((b) => avisos.push(`${b.duracao.toFixed(2)} s sem evento entre ${b.de.toFixed(2)} e ${b.a.toFixed(2)} s`));
  if (avisar) avisos.forEach((m) => console.warn(`[kit/densidade] ${m}`));
  return { janelas, buracos, avisos, total: ev.length };
};

/** texto curto para colar na resposta do pedido */
export const resumoDensidade = (r: RelatorioDensidade): string =>
  [
    ...r.janelas.map((j) => `${j.de.toFixed(0)}–${j.a.toFixed(1)} s: ${j.total} (corte ${j.porTipo.corte}, punch ${j.porTipo["zoom-punch"]}, entra ${j.porTipo.entra}, número ${j.porTipo.numero}, estado ${j.porTipo.estado})`),
    r.avisos.length ? `AVISOS: ${r.avisos.join("; ")}` : "sem avisos",
  ].join("\n");
