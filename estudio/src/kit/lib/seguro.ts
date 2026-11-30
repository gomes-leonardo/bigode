// Área segura do Short 1080x1920 (Regras de produção v2, regra 7).
export const LARGURA = 1080;
export const ALTURA = 1920;
export const FAIXA_DIREITA = 140; // botões do app à direita
export const SEGURO = { x0: 60, x1: LARGURA - FAIXA_DIREITA, y0: 250, y1: 1500 } as const; // x1 = 940
export const LARGURA_SEGURA = SEGURO.x1 - SEGURO.x0; // 880
export const CENTRO_X = (SEGURO.x0 + SEGURO.x1) / 2; // 500
export const FAIXA_LEGENDA = { y0: 1150, y1: 1350 } as const;

export type Caixa = { x: number; y: number; w: number; h: number };

/** lança erro se a caixa sair da área (padrão: área segura) */
export const checarCaixa = (nome: string, c: Caixa, area: { x0: number; x1: number; y0: number; y1: number } = SEGURO): Caixa => {
  const eps = 0.5;
  if (c.x < area.x0 - eps || c.x + c.w > area.x1 + eps || c.y < area.y0 - eps || c.y + c.h > area.y1 + eps) {
    throw new Error(
      `[kit/seguro] "${nome}" sai da área segura: x ${c.x.toFixed(0)}–${(c.x + c.w).toFixed(0)}, y ${c.y.toFixed(0)}–${(c.y + c.h).toFixed(0)} ` +
        `(permitido x ${area.x0}–${area.x1}, y ${area.y0}–${area.y1})`,
    );
  }
  return c;
};

export const sobrepoe = (a: Caixa, b: Caixa): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
