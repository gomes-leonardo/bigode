// Kit "parar-de-piscar": forma do olho em função pura. 1 unidade = raio do globo (~1,2 cm). O olhar é +z.
// As mesmas curvas de borda das pálpebras existem aqui (geometria) e em GLSL (sombra de contato, menisco, frente da película).
export const RC = 0.62, ZC = 0.4995, RL = 0.5, ZI = 0.8; // córnea (raio e centro), raio da íris, plano da íris
export const XW = 0.98; // meia-largura da abertura
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** perfil do globo: altura z em função da distância ao eixo, com a cúpula da córnea */
export const perfil = (r: number) => mix(ZC + Math.sqrt(Math.max(0, RC * RC - r * r)), Math.sqrt(Math.max(0, 1 - r * r)), sm(0.45, 0.57, r));
const kk = (x: number) => Math.max(0, 1 - (x / XW) ** 2);
export const meio = (x: number) => 0.045 * x;
export const cima0 = (x: number) => meio(x) + 0.485 * kk(x) ** 0.66;
export const baixo0 = (x: number) => meio(x) - 0.47 * kk(x) ** 0.80;
export const bordaBaixo = (x: number, b: number) => baixo0(x) + 0.05 * b * kk(x);
export const bordaCima = (x: number, b: number) => mix(cima0(x), bordaBaixo(x, b) + 0.004, b);
export const GLSL_BORDA = /* glsl */ `
float kkb(float x){return max(0.,1.-(x/${XW})*(x/${XW}));}
float bBaixo(float x,float b){return .045*x-.47*pow(kkb(x),.80)+.05*b*kkb(x);}
float bCima(float x,float b){return mix(.045*x+.485*pow(kkb(x),.66),bBaixo(x,b)+.004,b);}
`;
