// Peças em SVG do Short "bomba nuclear no Sol" (formas chapadas, sem glow, sem gradiente, sem partículas genéricas;
// paleta do tema). O personagem é o fixo do canal: rosto grande que reage (choque, desconfiado, impressionado).
import React from "react";
import { COR, FONTE_TITULO, PERSONAGEM } from "./tema";

export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const f1 = (n: number) => n.toFixed(1);

/** espaço chapado com estrelas fixas */
export const Espaco: React.FC<{ n?: number }> = ({ n = 150 }) => (
  <g>
    <rect width={1080} height={1920} fill={COR.preto} />
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} cx={f1(rnd(i) * 1080)} cy={f1(rnd(i + 300) * 1920)} r={f1(1 + rnd(i + 600) * 2.2)} fill={COR.branco} opacity={0.2 + 0.6 * rnd(i + 900)} />
    ))}
  </g>
);

/** o Sol chapado: disco amarelo com borda e labaredas vermelhas (giram devagar) e manchas */
export const Sol: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => {
  const n = 30;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + f * 0.004;
        const h = r * (0.06 + 0.06 * (0.5 + 0.5 * Math.sin(f * 0.16 + i * 1.7)));
        const a1 = a - (Math.PI / n) * 0.85, a2 = a + (Math.PI / n) * 0.85;
        return (
          <path key={i} d={`M${f1(x + r * 0.97 * Math.cos(a1))} ${f1(y + r * 0.97 * Math.sin(a1))} L${f1(x + (r + h) * Math.cos(a))} ${f1(y + (r + h) * Math.sin(a))} L${f1(x + r * 0.97 * Math.cos(a2))} ${f1(y + r * 0.97 * Math.sin(a2))} Z`} fill={COR.vermelho} />
        );
      })}
      <circle cx={x} cy={y} r={r} fill={COR.amarelo} />
      <circle cx={x} cy={y} r={r * 0.97} fill="none" stroke={COR.vermelho} strokeWidth={r * 0.05} opacity={0.85} />
      {Array.from({ length: 20 }, (_, i) => {
        const a = rnd(i + 40) * Math.PI * 2 + f * 0.002, d = r * 0.78 * Math.sqrt(rnd(i + 80));
        return <circle key={i} cx={f1(x + d * Math.cos(a))} cy={f1(y + d * Math.sin(a))} r={f1(r * (0.025 + 0.05 * rnd(i + 120)))} fill={i % 3 ? COR.branco : COR.vermelho} opacity={i % 3 ? 0.35 : 0.45} />;
      })}
    </g>
  );
};

/** a bomba (bico para +x): corpo grafite, faixa e símbolo de radiação amarelos, aletas vermelhas */
const LAMINA = (a: number) => {
  const r0 = 7, r1 = 25, a1 = ((a - 30) * Math.PI) / 180, a2 = ((a + 30) * Math.PI) / 180;
  return `M${f1(r0 * Math.cos(a1))} ${f1(r0 * Math.sin(a1))} L${f1(r1 * Math.cos(a1))} ${f1(r1 * Math.sin(a1))} A${r1} ${r1} 0 0 1 ${f1(r1 * Math.cos(a2))} ${f1(r1 * Math.sin(a2))} L${f1(r0 * Math.cos(a2))} ${f1(r0 * Math.sin(a2))} A${r0} ${r0} 0 0 0 ${f1(r0 * Math.cos(a1))} ${f1(r0 * Math.sin(a1))} Z`;
};
export const Radiacao: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={30} fill={COR.amarelo} stroke={COR.preto} strokeWidth={4} />
    {[-90, 30, 150].map((a) => <path key={a} d={LAMINA(a)} fill={COR.preto} />)}
    <circle r={5} fill={COR.preto} />
  </g>
);
export const Bomba: React.FC<{ x: number; y: number; ang: number; s: number }> = ({ x, y, ang, s }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${s})`}>
    <path d="M-118 -34 L-178 -86 L-150 -4 Z" fill={COR.vermelho} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-118 34 L-178 86 L-150 4 Z" fill={COR.vermelho} stroke={COR.preto} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-152 -46 L84 -46 C150 -46 172 -12 172 0 C172 12 150 46 84 46 L-152 46 Z" fill={COR.grafite} stroke={COR.preto} strokeWidth={8} />
    <rect x={-70} y={-46} width={16} height={92} fill={COR.amarelo} />
    <path d="M-140 -30 L60 -30" stroke={COR.branco} strokeWidth={6} opacity={0.18} strokeLinecap="round" />
    <Radiacao x={30} y={0} s={1} />
  </g>
);
/** rastro de fogo atrás da bomba (no mesmo sistema da bomba); comp = comprimento */
export const Rastro: React.FC<{ x: number; y: number; ang: number; s: number; f: number; comp: number }> = ({ x, y, ang, s, f, comp }) => {
  const L = comp * (0.86 + 0.14 * Math.sin(f * 1.3));
  const chama = (esc: number, cor: string) => {
    const l = L * esc, w = 40 * esc;
    return <path d={`M-150 ${-w} Q${f1(-150 - l * 0.55)} ${f1(-w * 1.5)} ${f1(-150 - l)} 0 Q${f1(-150 - l * 0.55)} ${f1(w * 1.5)} -150 ${w} Z`} fill={cor} />;
  };
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${s})`}>
      {chama(1, COR.vermelho)}
      {chama(0.7, COR.amarelo)}
      {chama(0.38, COR.branco)}
    </g>
  );
};

/** o personagem fixo do canal: rosto grande. expr: choque (mãos no rosto), desconfiado, impressionado */
export type Expr = "choque" | "desconfiado" | "impressionado";
/** mão espalmada na bochecha (choque): dedos para cima, polegar para o lado do rosto. Um contorno só para a mão inteira:
 *  as peças saem primeiro em preto com traço grosso e depois por cima em cor de pele, sem traço. */
const Mao: React.FC = () => {
  const P = PERSONAGEM;
  const dedos: [number, number][] = [[-39, 78], [-13, 94], [13, 90], [39, 74]];
  const pecas = (cor: string, traco: number) => (
    <>
      {dedos.map(([dx, h], i) => <rect key={i} x={dx - 13} y={-28 - h} width={26} height={h + 30} rx={13} fill={cor} stroke={cor} strokeWidth={traco} />)}
      <rect x={-56} y={-46} width={112} height={112} rx={38} fill={cor} stroke={cor} strokeWidth={traco} />
      <rect x={-14} y={-46} width={28} height={88} rx={14} transform="translate(58 18) rotate(34)" fill={cor} stroke={cor} strokeWidth={traco} />
    </>
  );
  return (
    <g>
      {pecas(P.contorno, 16)}
      {pecas(P.pele, 0)}
      {[-26, 0, 26].map((dx) => <path key={dx} d={`M${dx} -38 L${dx} -66`} stroke={P.peleSombra} strokeWidth={5} strokeLinecap="round" />)}
    </g>
  );
};

/** Personagem humanizado (v3): pele morena média, cabelo castanho-escuro, moletom azul, contorno preto. Sempre em
 *  contraste com o fundo: bem mais escuro que o Sol e bem mais claro que o espaço (cores em PERSONAGEM, tema.ts). */
export const Personagem: React.FC<{ x: number; y: number; s: number; expr: Expr; olhar?: [number, number] }> = ({ x, y, s, expr, olhar = [10, -12] }) => {
  const P = PERSONAGEM;
  // a íris anda só o que cabe num olho humano
  const ix = Math.max(-13, Math.min(13, olhar[0] * 0.6)), iy = Math.max(-7, Math.min(7, olhar[1] * 0.4));
  const abre = expr === "choque" ? 1 : expr === "impressionado" ? 0.8 : 0.62;
  const EY = -44; // linha dos olhos
  const olho = (ex: number) => {
    const w = 46, h = 30 * abre + 10;
    const d = `M${ex - w} ${EY} C${f1(ex - w * 0.55)} ${f1(EY - h * 1.3)} ${f1(ex + w * 0.55)} ${f1(EY - h * 1.3)} ${ex + w} ${EY} C${f1(ex + w * 0.55)} ${f1(EY + h * 1.05)} ${f1(ex - w * 0.55)} ${f1(EY + h * 1.05)} ${ex - w} ${EY} Z`;
    const id = `olho-${expr}-${ex < 0 ? "e" : "d"}`;
    const palpebra = expr === "desconfiado" ? EY - h * 0.1 : null; // pálpebra de cima baixada
    return (
      <g key={ex}>
        <defs><clipPath id={id}><path d={d} /></clipPath></defs>
        <path d={d} fill={COR.branco} />
        <g clipPath={`url(#${id})`}>
          <circle cx={ex + ix} cy={EY + iy} r={23} fill={P.iris} />
          <circle cx={ex + ix} cy={EY + iy} r={11} fill={P.contorno} />
          <circle cx={ex + ix + 8} cy={EY + iy - 8} r={5.5} fill={COR.branco} />
          {palpebra !== null && <rect x={ex - w - 4} y={f1(EY - 2 * h)} width={2 * w + 8} height={f1(palpebra - (EY - 2 * h))} fill={P.pele} />}
        </g>
        <path d={d} fill="none" stroke={P.contorno} strokeWidth={5} />
        {palpebra === null ? (
          <path d={`M${ex - w - 3} ${EY + 2} C${f1(ex - w * 0.55)} ${f1(EY - h * 1.32)} ${f1(ex + w * 0.55)} ${f1(EY - h * 1.32)} ${ex + w + 3} ${EY - 2}`} fill="none" stroke={P.contorno} strokeWidth={10} strokeLinecap="round" />
        ) : (
          <path d={`M${ex - w - 2} ${f1(palpebra + 4)} Q${ex} ${f1(palpebra - 6)} ${ex + w + 2} ${f1(palpebra + 2)}`} fill="none" stroke={P.contorno} strokeWidth={10} strokeLinecap="round" />
        )}
      </g>
    );
  };
  const sobrancelhas = {
    choque: ["M-138 -110 Q-86 -152 -36 -122", "M36 -122 Q86 -152 138 -110"],
    impressionado: ["M-136 -106 Q-86 -142 -38 -116", "M38 -116 Q86 -142 136 -106"],
    desconfiado: ["M-136 -108 Q-86 -146 -38 -122", "M38 -100 Q86 -106 136 -102"],
  }[expr];
  const ROSTO = "M0 -238 C118 -238 192 -160 192 -40 C192 64 156 146 100 196 C66 226 32 238 0 238 C-32 238 -66 226 -100 196 C-156 146 -192 64 -192 -40 C-192 -160 -118 -238 0 -238 Z";
  const BOCA = "M-56 116 C-54 82 54 82 56 116 C58 172 32 208 0 208 C-32 208 -58 172 -56 116 Z";
  const orelha = <>
    <path d="M-184 -50 C-234 -72 -252 6 -226 48 C-212 70 -192 70 -182 56" fill={P.pele} stroke={P.contorno} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-204 -28 C-224 -16 -222 24 -206 36" fill="none" stroke={P.peleSombra} strokeWidth={6} strokeLinecap="round" />
  </>;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
      {/* capuz atrás do pescoço, moletom (desce até sair do quadro) e a sombra do lado direito */}
      <path d="M-176 336 C-170 262 -96 230 0 230 C96 230 170 262 176 336 Z" fill={P.roupaSombra} stroke={P.contorno} strokeWidth={8} />
      <path d="M-350 1600 L-350 720 C-350 500 -280 362 -130 326 L130 326 C280 362 350 500 350 720 L350 1600 Z" fill={P.roupa} stroke={P.contorno} strokeWidth={10} />
      <path d="M214 372 C300 430 345 560 345 720 L345 1600 L262 1600 L262 720 C262 580 250 460 214 372 Z" fill={P.roupaSombra} />
      {/* pescoço com a gola em U e a sombra do queixo; cordões do capuz */}
      <path d="M-78 150 L-90 330 C-60 376 60 376 90 330 L78 150 Z" fill={P.pele} stroke={P.contorno} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-80 168 C-40 230 40 230 80 168 L84 238 C40 266 -40 266 -84 238 Z" fill={P.peleSombra} />
      {[-1, 1].map((l) => <g key={l}>
        <path d={`M${l * 36} 370 L${l * 46} 540`} stroke={COR.branco} strokeWidth={8} strokeLinecap="round" />
        <rect x={l * 46 - 7} y={530} width={14} height={30} rx={5} fill={COR.branco} stroke={P.contorno} strokeWidth={3} />
      </g>)}
      {/* orelhas, rosto (preenchimento, sombra, contorno) e cabelo com mechas */}
      {orelha}
      <g transform="scale(-1 1)">{orelha}</g>
      <path d={ROSTO} fill={P.pele} />
      <path d="M132 -196 C176 -150 192 -90 192 -40 C192 64 156 146 100 196 C70 222 40 234 12 237 C70 200 128 140 150 40 C164 -30 158 -120 132 -196 Z" fill={P.peleSombra} />
      <path d={ROSTO} fill="none" stroke={P.contorno} strokeWidth={8} />
      <path d="M-198 -20 C-214 -130 -196 -206 -150 -240 C-138 -276 -88 -300 -44 -284 C-12 -310 52 -312 80 -282 C124 -292 172 -258 182 -214 C208 -170 214 -90 200 -20 C194 -80 184 -128 168 -158 C144 -150 118 -158 104 -176 C72 -160 30 -166 8 -186 C-18 -166 -64 -162 -92 -178 C-112 -160 -146 -156 -168 -164 C-186 -128 -196 -80 -198 -20 Z" fill={P.cabelo} stroke={P.contorno} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-128 -214 C-96 -250 -48 -262 -8 -252" fill="none" stroke={P.cabeloLuz} strokeWidth={9} strokeLinecap="round" />
      <path d="M40 -258 C84 -260 126 -238 146 -206" fill="none" stroke={P.cabeloLuz} strokeWidth={9} strokeLinecap="round" />
      {/* sobrancelhas, olhos, nariz e boca */}
      {sobrancelhas.map((d, i) => <path key={i} d={d} stroke={P.cabelo} strokeWidth={17} fill="none" strokeLinecap="round" />)}
      {olho(-84)}
      {olho(84)}
      <path d="M6 -30 C10 6 20 34 30 56 C24 72 4 77 -16 70" fill="none" stroke={P.contorno} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      {expr === "choque" && (
        <g>
          <defs><clipPath id="boca-choque"><path d={BOCA} /></clipPath></defs>
          <path d={BOCA} fill={P.boca} />
          <g clipPath="url(#boca-choque)">
            <rect x={-46} y={78} width={92} height={30} rx={8} fill={COR.branco} />
            <ellipse cx={0} cy={198} rx={36} ry={20} fill={P.lingua} />
          </g>
          <path d={BOCA} fill="none" stroke={P.labio} strokeWidth={10} strokeLinejoin="round" />
        </g>
      )}
      {expr === "impressionado" && <ellipse cx={0} cy={140} rx={24} ry={32} fill={P.boca} stroke={P.labio} strokeWidth={8} />}
      {expr === "desconfiado" && (
        <>
          <path d="M-50 136 C-18 128 18 124 52 112" fill="none" stroke={P.contorno} strokeWidth={9} strokeLinecap="round" />
          <path d="M-26 152 C-8 158 12 156 28 148" fill="none" stroke={P.peleSombra} strokeWidth={7} strokeLinecap="round" />
        </>
      )}
      {expr !== "desconfiado" && <path d="M160 -104 C172 -84 180 -70 172 -58 C166 -48 152 -50 149 -62 C146 -74 152 -88 160 -104 Z" fill={P.suor} stroke={P.contorno} strokeWidth={4} />}
      {/* choque: braços (mangas do moletom) subindo e as mãos espalmadas nas bochechas */}
      {expr === "choque" && [-1, 1].map((l) => (
        <g key={l} transform={`scale(${l} 1)`}>
          {/* antebraço do pulso até o cotovelo arredondado (sem corte reto) */}
          <path d="M140 238 L270 238 L352 600 C358 640 332 670 296 670 C264 670 240 650 232 618 Z" fill={P.roupa} stroke={P.contorno} strokeWidth={10} strokeLinejoin="round" />
          <path d="M268 240 L140 236 L146 280 L270 286 Z" fill={P.roupaSombra} stroke={P.contorno} strokeWidth={6} strokeLinejoin="round" />
          <g transform="translate(200 160) rotate(6) scale(-1.15 1.15)"><Mao /></g>
        </g>
      ))}
    </g>
  );
};

/** a Terra (disco azul com nuvens brancas) */
export const Terra: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${r / 100})`}>
    <circle r={100} fill={COR.azul} stroke={COR.preto} strokeWidth={Math.max(3, 600 / r)} />
    <path d="M-70 -40 C-40 -70 10 -60 30 -40 C50 -20 20 -5 -10 -12 C-40 -20 -60 -10 -70 -40 Z" fill={COR.branco} opacity={0.9} />
    <path d="M-20 40 C10 20 60 25 75 45 C60 70 10 70 -20 40 Z" fill={COR.branco} opacity={0.9} />
    <path d="M40 -75 C55 -80 75 -65 70 -55 C55 -55 45 -62 40 -75 Z" fill={COR.branco} opacity={0.9} />
  </g>
);
export const Planeta: React.FC<{ x: number; y: number; r: number; cor: string }> = ({ x, y, r, cor }) => (
  <g><circle cx={f1(x)} cy={f1(y)} r={r} fill={cor} stroke={COR.preto} strokeWidth={4} /><circle cx={f1(x - r * 0.3)} cy={f1(y - r * 0.3)} r={r * 0.3} fill={COR.branco} opacity={0.3} /></g>
);

/** cogumelo atômico chapado; k 0..1 = crescimento */
export const Cogumelo: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  const h = 280 * k, capa = 0.4 + 0.6 * k;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={230 * capa} ry={46 * capa} fill={COR.vermelho} />
      <ellipse cx={0} cy={-6} rx={160 * capa} ry={30 * capa} fill={COR.amarelo} />
      <path d={`M-52 0 C-40 ${f1(-h * 0.5)} -38 ${f1(-h * 0.8)} -36 ${f1(-h)} L36 ${f1(-h)} C38 ${f1(-h * 0.8)} 40 ${f1(-h * 0.5)} 52 0 Z`} fill={COR.vermelho} />
      <path d={`M-24 0 C-18 ${f1(-h * 0.5)} -16 ${f1(-h * 0.8)} -14 ${f1(-h)} L14 ${f1(-h)} C16 ${f1(-h * 0.8)} 18 ${f1(-h * 0.5)} 24 0 Z`} fill={COR.amarelo} />
      <ellipse cx={0} cy={f1(-h * 0.55)} rx={110 * capa} ry={24 * capa} fill={COR.fumaca} />
      <g transform={`translate(0 ${f1(-h - 60 * capa)}) scale(${capa})`}>
        {[[-110, 20, 95], [110, 20, 95], [0, -40, 120], [-60, -70, 80], [60, -70, 80]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={COR.vermelho} />)}
        {[[-80, 20, 60], [80, 20, 60], [0, -30, 82]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={COR.amarelo} />)}
        {[[-30, -40, 30], [40, 0, 26]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={COR.branco} opacity={0.85} />)}
      </g>
    </g>
  );
};
/** silhueta de cidade minúscula */
export const Cidade: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g>
    {Array.from({ length: 22 }, (_, i) => {
      const bw = w / 22, bh = 18 + 46 * rnd(i + 7);
      return <rect key={i} x={f1(x - w / 2 + i * bw)} y={f1(y - bh)} width={f1(bw - 2)} height={f1(bh)} fill={COR.grafite} stroke={COR.preto} strokeWidth={2} />;
    })}
  </g>
);
/** cronômetro de 1 s */
export const Cronometro: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
    <rect x={-22} y={-150} width={44} height={36} rx={8} fill={COR.grafite} stroke={COR.preto} strokeWidth={6} />
    <circle r={120} fill={COR.branco} stroke={COR.preto} strokeWidth={10} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${f1(96 * Math.sin(a))} ${f1(-96 * Math.cos(a))} L${f1(108 * Math.sin(a))} ${f1(-108 * Math.cos(a))}`} stroke={COR.preto} strokeWidth={6} />; })}
    <path d={`M0 0 L${f1(86 * Math.sin(f * 0.21))} ${f1(-86 * Math.cos(f * 0.21))}`} stroke={COR.vermelho} strokeWidth={10} strokeLinecap="round" />
    <circle r={12} fill={COR.preto} />
    <text y={62} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={900} fontSize={44} fill={COR.preto}>1 s</text>
  </g>
);
/** clarão chapado (branco, anel amarelo, borda vermelha); k = tamanho 0..1 */
export const Clarao: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) =>
  k <= 0 ? null : (
    <g>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2, l = r * k * (1.5 + 0.4 * rnd(i));
        return <path key={i} d={`M${f1(x + r * k * 0.5 * Math.cos(a - 0.12))} ${f1(y + r * k * 0.5 * Math.sin(a - 0.12))} L${f1(x + l * Math.cos(a))} ${f1(y + l * Math.sin(a))} L${f1(x + r * k * 0.5 * Math.cos(a + 0.12))} ${f1(y + r * k * 0.5 * Math.sin(a + 0.12))} Z`} fill={COR.branco} />;
      })}
      <circle cx={x} cy={y} r={r * k} fill={COR.vermelho} />
      <circle cx={x} cy={y} r={r * k * 0.8} fill={COR.amarelo} />
      <circle cx={x} cy={y} r={r * k * 0.55} fill={COR.branco} />
    </g>
  );

/** texto de apoio na tela: caixa escura, fonte do canal levemente condensada, até 2 linhas, dentro da área segura */
export const Manchete: React.FC<{ linhas: { t: string; cor?: string; tam: number }[]; y: number; k?: number; fonte?: string }> = ({ linhas, y, k = 1, fonte }) => {
  if (k <= 0) return null;
  // a linha da fonte fica dentro da caixa escura: em cima do Sol, texto cinza solto não se lê
  const altF = fonte ? 50 : 0;
  const larg = Math.max(Math.max(...linhas.map((l) => l.t.length * l.tam * 0.66)) * 0.9 + 60, fonte ? fonte.length * 30 * 0.66 + 60 : 0);
  const alt = linhas.reduce((s, l) => s + l.tam * 1.08, 0) + 40;
  const cx = 505; // centro deslocado para a esquerda: os ~140 px da direita ficam para os botões
  const esc = Math.min(1, 860 / larg);
  let yy = -alt / 2 + 20;
  return (
    <g transform={`translate(${cx} ${y}) scale(${f1((0.86 + 0.14 * k) * esc)})`} opacity={Math.min(1, k * 1.6)}>
      <rect x={-larg / 2} y={-alt / 2} width={larg} height={alt + altF} rx={26} fill={COR.preto} opacity={0.82} />
      {linhas.map((l, i) => {
        yy += l.tam * 1.08;
        return (
          <text key={i} x={0} y={f1(yy - l.tam * 0.22)} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={900} fontSize={l.tam} fill={l.cor ?? COR.branco}
            transform="scale(0.9 1)" stroke={COR.preto} strokeWidth={l.tam * 0.12} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-1}>{l.t}</text>
        );
      })}
      {fonte && <text x={0} y={f1(alt / 2 + 26)} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={800} fontSize={30} fill={COR.fumaca}>{fonte}</text>}
    </g>
  );
};
