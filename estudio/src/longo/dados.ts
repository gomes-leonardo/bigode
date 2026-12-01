// Dados puros de um capítulo de vídeo longo (sem React): linhas com tempo, número-motivo, SFX e silêncios.
// Tudo que o <Longo> corta, legenda, toca e abaixa (ducking) sai daqui.
export const FPS = 30;
export const W = 1920;
export const H = 1080;

export type LinhaDados = { id: string; t0: number; t1: number; texto: string };
export type CapDados = {
  id: string;
  /** duração exata do capítulo em quadros */
  frames: number;
  linhas: LinhaDados[];
  /** número-motivo: valor a partir de t (s no capítulo) */
  numeros: { t: number; v: number }[];
  /** SFX discretos (s no capítulo): tique = troca de número, sopro = corte forte, grave = hit do frame 0 */
  sfx: { t: number; tipo: "tique" | "sopro" | "grave" }[];
  /** trechos sem música nenhuma [t0, t1] */
  silencios?: [number, number][];
  /** arquivos em public/ (a voz só entra se existir e REMOTION_COM_VOZ=1) */
  musica: string;
  efeitos: string;
  voz: string;
};

export const q = (t: number) => Math.round(t * FPS);
/** quadro em que a cena da linha i entra: 2 quadros antes do t0 (0 na primeira) */
export const entrada = (cap: CapDados, i: number) => (i <= 0 ? 0 : i >= cap.linhas.length ? cap.frames : Math.max(0, q(cap.linhas[i].t0) - 2));
export const linha = (cap: CapDados, id: string) => {
  const l = cap.linhas.find((x) => x.id === id);
  if (!l) throw new Error(`linha ${id} não existe em ${cap.id}`);
  return l;
};
/** t0 estimado de uma palavra da linha (sem voice.json: proporcional aos caracteres) */
export const tPalavra = (l: LinhaDados, palavra: string) => {
  const i = l.texto.toLowerCase().indexOf(palavra.toLowerCase());
  if (i < 0) throw new Error(`"${palavra}" não está em ${l.id}: ${l.texto}`);
  return l.t0 + ((l.t1 - l.t0) * i) / l.texto.length;
};
/** legenda por linha: linhas longas viram duas metades (corta na vírgula/ponto mais perto do meio) */
export const partesLegenda = (l: LinhaDados, max = 48): { texto: string; t0: number; t1: number }[] => {
  const s = l.texto;
  if (s.length <= max) return [{ texto: s, t0: l.t0, t1: l.t1 }];
  const meio = s.length / 2;
  let corte = -1;
  for (let i = 8; i < s.length - 8; i++) if ((s[i] === "," || s[i] === "." || s[i] === ":" || s[i] === "?") && s[i + 1] === " " && (corte < 0 || Math.abs(i - meio) < Math.abs(corte - meio))) corte = i;
  if (corte < 0 || Math.abs(corte - meio) > s.length * 0.3) {
    corte = -1;
    for (let i = 8; i < s.length - 8; i++) if (s[i + 1] === " " && (corte < 0 || Math.abs(i - meio) < Math.abs(corte - meio))) corte = i;
  }
  const tm = l.t0 + ((l.t1 - l.t0) * (corte + 1)) / s.length;
  return [{ texto: s.slice(0, corte + 1).trim(), t0: l.t0, t1: tm }, { texto: s.slice(corte + 1).trim(), t0: tm, t1: l.t1 }];
};
export const milhar = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
/** volume da música (0..1) no quadro f: abaixa sob a voz (rampa de 5 quadros), some nos silêncios, respira no fim */
export const volumeMusica = (cap: CapDados, f: number, sobVoz = 0.2, livre = 0.8) => {
  const t = f / FPS, R = 5 / FPS;
  let fala = 0;
  for (const l of cap.linhas) {
    const a = Math.min(1, Math.max(0, (t - (l.t0 - R)) / R)), b = Math.min(1, Math.max(0, (l.t1 + 0.35 + R - t) / R));
    fala = Math.max(fala, Math.min(a, b));
  }
  let v = livre + (sobVoz - livre) * fala;
  for (const [a, b] of cap.silencios ?? []) v *= 1 - Math.min(1, Math.max(0, (t - a) / R)) * Math.min(1, Math.max(0, (b - t) / R));
  const fim = cap.frames / FPS;
  return v * Math.min(1, Math.max(0, (fim - t) / 1.6)) * Math.min(1, t * 12 + 0.25);
};
