// Leitura do voice.json do vídeo: [{id, texto, t0, t1, palavras:[{w,t0,t1}]}], tempos em segundos no vídeo final.
// Toda cena, corte, selo e SFX sai daqui (regra 3), nunca de segundos chutados.
export type Palavra = { w: string; t0: number; t1: number };
export type Linha = { id: number | string; texto: string; t0: number; t1: number; palavras: Palavra[] };
export type Voz = Linha[];

export const segundosParaFrame = (s: number, fps: number): number => Math.round(s * fps);

/** normaliza para comparar palavras: sem acento, sem pontuação, minúscula */
export const normalizar = (s: string): string =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

export const criarVoz = (voz: Voz) => {
  if (!voz.length) throw new Error("[kit/voz] voice.json vazio");
  const linha = (id: number | string): Linha => {
    const l = voz.find((x) => String(x.id) === String(id));
    if (!l) throw new Error(`[kit/voz] linha ${id} não existe no voice.json`);
    return l;
  };
  /** t0 (s) da palavra na linha; `ocorrencia` escolhe a 2ª, 3ª... vez que ela aparece */
  const t0DaPalavra = (id: number | string, palavra: string, ocorrencia = 1): number => {
    const alvo = normalizar(palavra);
    const achadas = linha(id).palavras.filter((p) => normalizar(p.w) === alvo);
    const p = achadas[ocorrencia - 1];
    if (!p) throw new Error(`[kit/voz] palavra "${palavra}" (${ocorrencia}ª) não está na linha ${id}`);
    return p.t0;
  };
  const ultimaLinha = (): Linha => voz[voz.length - 1];
  const fim = (): number => ultimaLinha().t1;
  const palavras = (): Palavra[] => voz.flatMap((l) => l.palavras);
  /** atalho: frame de um tempo em segundos */
  const f = (s: number, fps: number) => segundosParaFrame(s, fps);
  return { voz, linha, t0DaPalavra, ultimaLinha, fim, palavras, f, segundosParaFrame };
};

/** valida a regra 2 (nenhum gap entre linhas > 0,3 s) e o ritmo (≤ 3,5 palavras/s por linha) */
export const validarVoz = (voz: Voz, maxGap = 0.3, maxPps = 3.5): void => {
  voz.forEach((l, i) => {
    const pps = l.palavras.length / Math.max(l.t1 - l.t0, 0.001);
    if (pps > maxPps) throw new Error(`[kit/voz] linha ${l.id}: ${pps.toFixed(2)} palavras/s (máx. ${maxPps})`);
    if (i > 0) {
      const gap = l.t0 - voz[i - 1].t1;
      if (gap > maxGap + 1e-6) throw new Error(`[kit/voz] gap de ${gap.toFixed(2)} s antes da linha ${l.id} (máx. ${maxGap})`);
    }
  });
};
