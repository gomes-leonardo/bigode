// Cenas do Short "lagartixa": 16 planos (um por fala), cada um com os sub-cortes do roteiro (divisões iguais do plano);
// todos os tempos vêm de ./tempo (voz). A câmera fica sempre colada na parede/teto ou rente à superfície, na altura do
// olho da lagartixa, na mesma sala bege à noite. Nenhum rosto: só a MÃO (CORAL só nela). MENTA só nos superpoderes.
// O último sub-corte da L16 usa o enquadramento do frame 0 (tl = t − TL) para o loop emendar.
import React from "react";
import { NANQUIM as N } from "../../kit";
import type { Vec3 } from "../../kit/Planeta3D";
import { FONTE_NANQUIM } from "../../fontes";
import { Inst, Pc, Seg, bola, liso, type Pov } from "../mosca/base";
import { c01, hash, mix, mola, pulso, useT } from "../papel/base";
import { l3, olha, proj } from "../cachorro/geo";
import { Desfoque } from "../banho/tecido";
import { CenaP, Etq, SAI, idx, std, u01 } from "../pulmoes/base";
import { CORAL, CORAL_S, Lagartixa, MENTA, MENTA_S, Mao, MaoChinelo, Po, RaboSolto, ad, espinha, haloMenta, mMenta, nz, olhoEm, quat, xz, type LagartixaP, type Pose } from "./bicho";
import { Aranha, Insetos, LAMP, Mariposa, Mosquito, NaParede, NoTeto, Palco, Remendo, SOL_PAREDE, SombraMao, type SalaP } from "./casa";
import { Botao, Calendario3D, CenaEscura, Espatula, Floresta, Moleculas, No, PeGrande, Pontinhas, RaioX, Rugosa, Seta, TuboCola } from "./micro";
import { ACENDE, ANEIS11, CORTES, ESTALO, GOLPE, M, PASSOS6, PL, PULOS12, REPLAY, S, T, TL, type IdPlano } from "./tempo";

// ---------- utilitários ----------
const sub = (n: number, t: number) => { const cs = CORTES(n), i = idx(t, cs), a = cs[i], b = S(n, i + 1); return { i, u: c01((t - a) / (b - a)), tl: t - a, a, b }; };
const cam = (p0: Vec3, p1: Vec3, a0: Vec3, a1: Vec3, u: number, fov = 60, rol = 0): Pov => olha(l3(p0, p1, u), l3(a0, a1, u), fov, rol);
const rotY = (v: Vec3, a: number): Vec3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
/** olho (centro, eixo para fora, raio) de uma lagartixa em `p`, girada de `ry`, no palco */
const olhoDe = (pose: Pose, p: Vec3 = [0, 0, 0], ry = 0, lado = 1) => { const o = olhoEm(espinha(pose), lado); return { c: ad(p, rotY(o.c, ry)), o: rotY(o.o, ry), r: o.r }; };
const Bicho: React.FC<{ p?: Vec3; ry?: number } & LagartixaP> = ({ p = [0, 0, 0], ry = 0, ...r }) => <group position={p} rotation={[0, ry, 0]}><Lagartixa {...r} /></group>;
/** grupo orientado: eixo x local → `x`, y local ≈ `y` */
const Orient: React.FC<{ p: Vec3; x: Vec3; y: Vec3; s?: number; children?: React.ReactNode }> = ({ p, x, y, s = 1, children }) => { const X = nz(x), Z = nz(xz(X, y)), Y = xz(Z, X); return <group position={p} quaternion={quat(X, Y, Z)} scale={s}>{children}</group>; };
/** o chinelo com o bico apontando para `bico` e a sola virada para `sola` */
const Golpe: React.FC<{ p: Vec3; bico: Vec3; sola: Vec3; fan?: number }> = ({ p, bico, sola, fan = 0 }) => { const z = nz([-bico[0], -bico[1], -bico[2]]), x = nz(xz([-sola[0], -sola[1], -sola[2]], z)), y = xz(z, x); return <group position={p} quaternion={quat(x, y, z)}><MaoChinelo fan={fan} /></group>; };
/** a mão com o chinelo e o rastro de movimento (cópias translúcidas para trás, ao longo de `vel`) */
const GolpeBorrado: React.FC<{ p: Vec3; bico: Vec3; sola: Vec3; vel: Vec3; borra?: number }> = ({ p, bico, sola, vel, borra = 1 }) => (<>
  <Golpe p={p} bico={bico} sola={sola} />
  {borra > 0.05 ? [[0.1, 0.2], [0.21, 0.12], [0.33, 0.07]].map(([k, a], i) => <Golpe key={i} p={ad(p, vel, -k * borra)} bico={bico} sola={sola} fan={a * (borra > 2 ? 1.7 : 1)} />) : null}
</>);
/** ponto/direção do palco (parede = chão do palco, "parede acima" = −Z) nas coordenadas da sala, com a origem do palco em `w` */
const WV: Vec3 = [-100, 140, 0];
const pw = (q: Vec3, w: Vec3 = WV): Vec3 => [w[0] + q[0], w[1] - q[2], w[2] + q[1]];
const dw = (v: Vec3): Vec3 => [v[0], -v[2], v[1]];
type VertP = { c: Vec3; a: Vec3; fov?: number; rol?: number; w?: Vec3; sol?: Vec3; area?: number; alvo?: Vec3; reboco?: number; amb?: number; dir?: number; sala?: SalaP; sobre?: React.ReactNode; children?: React.ReactNode };
/** plano de PAREDE com a gravidade de verdade: a cena é escrita nas coordenadas do palco e a parede fica em pé na tela */
const Vert: React.FC<VertP> = ({ c, a, fov = 60, rol = 0, w = WV, sol = SOL_PAREDE, area = 30, alvo = [0, 0, 0], reboco = 30, amb, dir, sala, sobre, children }) => (
  <Palco em="sala" pov={olha(pw(c, w), pw(a, w), fov, rol)} sol={dw(sol)} area={area} alvo={pw(alvo, w)} amb={amb} dir={dir} sala={sala ?? { luz: 1 }} sobre={sobre}>
    <NaParede x={w[0]} y={w[1]}>{reboco > 0 ? <Remendo r={reboco} p={[alvo[0], 0, alvo[2]]} /> : null}{children}</NaParede>
  </Palco>
);
/** a mão em pinça sobre a ponta do rabo `tt` (o rabo ao longo de X passa entre os dedos); o braço sobe para +X e para fora do quadro */
const PINCA: Vec3 = [2.95, -5.4, -4.3];
const MaoPinca: React.FC<{ tt: Vec3; fecha?: number; sobe?: number; fan?: number; gira?: number }> = ({ tt, fecha = 1, sobe = 0, fan = 0, gira = 0.5 }) => (
  <group position={[tt[0], tt[1] + 0.1 + sobe, tt[2]]} rotation={[0, 0, gira]}>
    <Orient p={[PINCA[0], -PINCA[1] + 3.5 * (1 - fecha), -PINCA[2]]} x={[-1, -0.08, 0]} y={[0, 1, 0]}><Mao fecha={[0.95 * fecha, 0.75 * fecha, 0.72 * fecha, 0.78 * fecha, 0.85 * fecha]} fan={fan} braco={30} /></Orient>
  </group>
);
/** close da lâmpada do teto: halo âmbar e os insetos orbitando (com sombra no teto) */
const LampShot: React.FC<{ u: number; t: number; k?: number; luz?: number }> = ({ u, t, k = 1, luz = 1 }) => (
  <Palco em="sala" pov={cam([-78, 182, 36], [-66, 186, 44], [6, 218, 150], [8, 218, 150], u, 44)} sol={[0.2, -0.7, 0.4]} area={70} alvo={LAMP} amb={0.5} dir={0.5} sala={{ luz, t }}>
    <Insetos t={t} k={k} s={1.4} n={22} />
  </Palco>
);
const Faiscas: React.FC<{ p: Vec3; k: number; n?: number; r?: number }> = ({ p, k, n = 18, r = 3 }) => k <= 0 || k >= 1 ? null : (
  <group position={p}>
    <Inst g={bola(8)} m={mMenta(1)} n={n} sombra={false} f={(i, o) => { const a = hash(i, 91) * 6.283, b = hash(i, 92) * 1.2, d = r * (0.3 + 0.7 * hash(i, 93)) * (1 - (1 - k) ** 2); o.position.set(Math.cos(a) * Math.cos(b) * d, Math.sin(b) * d, Math.sin(a) * Math.cos(b) * d); o.scale.setScalar(0.1 * (1 - k)); }} />
    <Pc g={bola(14)} m={haloMenta(0.3)} s={r * 0.8 * (1 - k) + 0.01} sombra={false} ordem={4} />
  </group>
);
const TXT: React.CSSProperties = { position: "absolute", fontFamily: FONTE_NANQUIM, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap" };
/** carimbo 2D (texto com moldura), para DERROTA (coral: etiqueta de perigo da mão) e FUGA (menta: o superpoder) */
const Carimbo: React.FC<{ x: number; y: number; texto: string; cor: string; tam: number; rot: number; k: number; bate?: number }> = ({ x, y, texto, cor, tam, rot, k, bate = 0 }) => k <= 0.01 ? null : (
  <div style={{ ...TXT, left: x, top: y, fontSize: tam, color: cor, padding: `${Math.round(tam * 0.14)}px ${Math.round(tam * 0.3)}px`, border: `${Math.round(tam * 0.085)}px solid ${cor}`, borderRadius: Math.round(tam * 0.12), backgroundColor: "rgba(249,242,224,0.96)", transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${mix(2.3, 1, c01(k)) * (1 + 0.1 * bate)})`, opacity: c01(k * 4), boxShadow: "0 8px 0 rgba(43,29,20,0.25)", letterSpacing: "0.02em" }}>{texto}</div>
);

// ================= L01 · frame 0: macro do olho, a mão gigante com o chinelo já descendo =================
const POSE0: Pose = { olha: -0.08, ergue: 0.04, curva: 0.1 };
const HIT0: Vec3 = [3, 0, -3], CH0: Vec3 = [-21.2, 8.5, -38.7], D_GOLPE = nz([CH0[0] - HIT0[0], CH0[1] - HIT0[1], CH0[2] - HIT0[2]]), D0 = Math.hypot(CH0[0] - HIT0[0], CH0[1] - HIT0[1], CH0[2] - HIT0[2]);
type ZeroP = { tl: number; novo?: boolean; mao?: boolean; /** tamanho da sombra-alerta (1 = normal) */ sombra?: number; pupila?: number; reflexo?: number; penumbra?: number };
const Zero: React.FC<ZeroP> = ({ tl, novo = false, mao = true, sombra, pupila, reflexo = 1, penumbra = 0 }) => {
  const k = c01(tl / 0.74), p = ad(HIT0, D_GOLPE, D0 - 13 * tl), sb = sombra ?? 0.8 + 0.2 * k;
  const pov = cam([4.65, 0.45, 2.09], [4.45, 0.45, 1.95], [2.97, 1.0, 0.11], [2.97, 1.02, 0.11], k, 70, 0.02 * Math.sin(tl * 9));
  return (
    <Palco pov={pov} sol={[0.5, 1, -0.2]} area={15} alvo={[2.5, 0, 0]} reboco={34} dir={0.68 - 0.3 * penumbra} amb={0.53 - 0.1 * penumbra}>
      <Lagartixa rabo={novo ? 1 : "inteiro"} pose={{ ...POSE0, agacha: 0.25 * k }} olho={{ pupila: pupila ?? 0.34 - 0.12 * k, reflexo: [-0.44 + 0.2 * k, 0.4 - 0.2 * k, 0.3 + 0.14 * k, reflexo] }} luz={[0.4, 0.8, 0.5]} tinta={0.016} />
      <SombraMao chinelo p={[1.2, 0, 2.6]} s={7 * sb} sx={0.75} a={0.55} ry={0.3} />
      {mao ? <GolpeBorrado p={p} bico={[-0.8, -0.42, -0.42]} sola={[-0.06, -0.65, 0.76]} vel={[D_GOLPE[0] * -13, D_GOLPE[1] * -13, D_GOLPE[2] * -13]} borra={3.4} /> : null}
    </Palco>
  );
};
const Rasante: React.FC<{ u: number; tl: number }> = ({ u, tl }) => {
  const dir: Vec3 = [0.8, 0, -0.6], g = ad([2, 0, 0], dir, 34 * u ** 1.15), v = Math.min(1, u * 1.5), m = ad(g, [-1 - 7 * v, 7.5 - 6.5 * v, 2.5]);
  return (
    <Palco pov={olha(ad(g, [-7, 2.2, 9]), ad(g, [0, 1.2, 0.5]), 66, 0.03 * Math.sin(tl * 30))} area={36} alvo={[g[0] * 0.5, 0, g[2] * 0.5]} reboco={0}>
      <Remendo r={64} p={[10, 0, -8]} />
      <Bicho p={g} ry={0.6435} pose={{ onda: tl * 40, amp: 1, passo: tl * 9, anda: 1 }} />
      <Po p={[2, 0, 0]} k={u * 1.1} r={5} n={24} /><Po p={ad([2, 0, 0], dir, 10)} k={u01(u, 0.22, 1.2)} r={4} n={18} />
      {v < 1 ? <GolpeBorrado p={m} bico={[-0.7, -0.6, 0.2]} sola={[-0.3, -0.5, 0.8]} vel={[-14, -13, 0]} borra={1.5} /> : null}
    </Palco>
  );
};
const Batida: React.FC<{ t: number }> = ({ t }) => {
  const a = S(1, 2), k = c01((t - a) / (GOLPE - a)), h = 14 * (1 - k) ** 1.3, pos = t - GOLPE, tr = pulso(t, GOLPE, 0.35), H: Vec3 = [2, 0, 0], b = nz([-0.67, 0, 0.74]);
  return (
    <Palco pov={cam([-16, 16, 20], [-15, 15, 19], [3, 1.5, -3], [3, 1.2, -3], c01((t - a) / 0.74), 55, pos > 0 ? 0.05 * tr * Math.sin(t * 70) : 0)} area={34} alvo={H} reboco={50}>
      <GolpeBorrado p={[H[0] - 8 * b[0], 0.3 + h, H[2] - 8 * b[2]]} bico={[b[0], -0.3 * (1 - k), b[2]]} sola={[0, -1, 0]} vel={[0, -14 / (GOLPE - a), 0]} borra={pos < 0 ? 0.6 : 0} />
      <Po p={H} k={pos / 0.7} r={15} n={80} s={1.3} alt={0.3} />
    </Palco>
  );
};
const DIR_F: Vec3 = nz([0.5, 0, -0.86]), RY_F = Math.atan2(0.86, 0.5);
const Salva: React.FC<{ u: number }> = ({ u }) => (
  <Vert c={l3([-30, 7, -10], [-28, 6.6, -9.4], u)} a={[6, 0, 8]} fov={60} area={44} alvo={[10, 0, 10]} reboco={70}>
    <Bicho p={[2, 0, -2]} ry={RY_F} pose={{ curva: -0.4 * SAI(u * 2), olha: -0.85 * SAI(u * 2.5), ergue: 0.12 }} olho={{ pupila: 0.5 }} />
    <Golpe p={[30, 0.4 + 2.5 * u, 22]} bico={[1, 0.2 * u, 0.15]} sola={[0, -1, 0]} />
    <Po p={[26, 0, 22]} k={0.45 + 0.5 * u} r={12} n={50} />
  </Vert>
);
export const P01: React.FC = () => { const t = useT(), s = sub(1, t); return s.i === 0 ? <Zero tl={t} /> : s.i === 1 ? <Rasante u={s.u} tl={s.tl} /> : s.i === 2 ? <Batida t={t} /> : <Salva u={s.u} />; };

// ================= L02 · um minuto antes: a sala à noite é o restaurante =================
const CARDAPIO: { nome: string; p: Vec3 }[] = [{ nome: "MOSQUITO", p: [4.6, 2.6, 0.4] }, { nome: "MARIPOSA", p: [5.5, 4.3, -0.6] }, { nome: "ARANHA", p: [3.6, 5.8, 0] }];
export const P02: React.FC = () => {
  const t = useT(), s = sub(2, t);
  if (s.i === 0) return <Palco em="sala" pov={cam([-204, 6, 8], [-198, 8, 14], [60, 78, 250], [60, 82, 250], s.u, 80)} area={260} alvo={[0, 0, 190]} amb={0.4} dir={0.42} sala={{ luz: 1, insetos: 1, t }}
    sobre={<Etq x={500} y={340} texto="UM MINUTO ANTES" escura tam={64} k={u01(t, T(2), T(2) + 0.1)} bate={pulso(t, T(2), 0.3)} rot={-3} />} />;
  if (s.i === 1) return <LampShot u={s.u} t={t} />;
  if (s.i === 2) { const an = mix(-1.05, 1.05, s.u); return (
    <Palco pov={olha([0.8 + 9 * Math.sin(an), 4.6, 9 * Math.cos(an)], [0.9, 0.5, 0], 50)} area={16}>
      <Lagartixa pose={{ olha: 0.45, ergue: 0.1, curva: 0.15 }} olho={{ pupila: 0.45 }} lingua={{ k: Math.sin(Math.PI * u01(s.tl, 0.26, 0.64)), alvo: "focinho", varre: Math.sin(s.tl * 9) }} />
    </Palco>); }
  if (s.i === 3) { const pov = cam([3, 2.2, 13], [3, 2.0, 12], [3, 1.65, 0], [3, 1.65, 0], s.u, 58); return (
    <Palco pov={pov} area={24} alvo={[2, 0, 0]} sobre={<>{CARDAPIO.map((c, i) => { const q = proj(pov, c.p), k = u01(s.tl, 0.06 + 0.3 * i, 0.16 + 0.3 * i); return <Etq key={i} x={Math.min(760, Math.max(240, q[0]))} y={q[1] - 100} texto={c.nome} tam={50} k={k} bate={pulso(s.tl, 0.06 + 0.3 * i, 0.25)} />; })}</>}>
      <Lagartixa pose={{ ergue: 0.3, olha: 0.08 * Math.sin(t * 3) }} olho={{ pupila: 0.6 }} />
      <Mosquito p={CARDAPIO[0].p} s={0.5} t={t} ry={0.6} /><Mariposa p={CARDAPIO[1].p} s={0.5} t={t} ry={-0.5} /><Aranha p={CARDAPIO[2].p} s={0.45} t={t} />
    </Palco>); }
  const pose: Pose = { olha: 0.2, ergue: 0.06 }, e = olhoDe(pose), d = mix(2.7, 1.9, SAI(s.u));
  return (<Palco pov={olha(ad(ad(e.c, e.o, d), [0.5, 0.1, 0.3]), e.c, 34)} area={10} alvo={[2, 0, 0]}><Lagartixa pose={pose} olho={{ pupila: mix(0.3, 1, SAI(s.u * 1.3)), brilho: 1.1 }} tinta={0.012} /></Palco>);
};

// ================= L03 · parede lisa, de ponta-cabeça, sem cola =================
const TETO_L: [number, number] = [-40, 165];
const SOL_TETO: Vec3 = [0.3, -0.6, 0.5];
export const P03: React.FC = () => {
  const t = useT(), s = sub(3, t), corre: Pose = { passo: t * 4.6, anda: 0.9, onda: t * 29, amp: 0.8 }, teto = { sol: SOL_TETO, amb: 0.6, dir: 0.6 };
  if (s.i === 0) { const g: Vec3 = [0, 0, -13 * s.tl]; return (
    <Vert c={ad(g, [-11, 2.2, 0.5])} a={ad(g, [0, 1.2, 1.0])} fov={56} area={22} alvo={[0, 0, -4]} reboco={50}><Bicho p={g} ry={Math.PI / 2} pose={corre} /></Vert>); }
  if (s.i === 1) { const gx = -40 - 16 * s.u, k = c01(s.u * 1.25), e = k * k * (3 - 2 * k); return (
    <Palco em="sala" pov={olha([gx - 13.5, 257.5, 153], [gx, 258.4, 150.7], 60, Math.PI * e)} {...teto} area={40} alvo={[gx, 260, 150]} sala={{ luz: 1, insetos: 1, t }}>
      <NoTeto x={gx} z={150} ry={Math.PI}><Remendo r={40} /><Lagartixa pose={corre} /></NoTeto>
    </Palco>); }
  if (s.i === 2) return (
    <Palco em="sala" pov={cam([-38.3, 258.3, 167.0], [-38.6, 258.4, 166.7], [-39.5, 259.85, 165], [-39.5, 259.85, 165], s.u, 52, Math.PI)} {...teto} area={8} alvo={[-40, 260, 165]} sala={{ luz: 1 }}>
      <NoTeto x={TETO_L[0]} z={TETO_L[1]}><Remendo r={14} /><group scale={0.12}><PeGrande abre={0.62 + 0.38 * Math.cos(s.tl * 9)} perna={16} menta={0} /></group></NoTeto>
    </Palco>);
  if (s.i === 3) return (
    <Palco em="sala" pov={cam([-30, 256.8, 176], [-30.6, 256.9, 175.2], [-40, 258.9, 165], [-40, 258.9, 165], s.u, 60, Math.PI)} {...teto} area={30} alvo={[-40, 260, 165]} sala={{ luz: 1, insetos: 1, t }}>
      <NoTeto x={-44} z={163} ry={-0.6}><Remendo r={30} /><Lagartixa pose={{ olha: 0.3 * Math.sin(t * 2), abre: 1 }} /></NoTeto>
      <group position={[-36.5, 258.3, 166.5]} rotation={[0, 0, Math.PI]} scale={0.3}><TuboCola x={u01(t, M.sem3 - 0.12, M.sem3)} t={t} /></group>
    </Palco>);
  const gx = -62 + 18 * s.u;
  return (
    <Palco em="sala" pov={olha([gx - 16, 257, 158], [gx + 8, 259.1, 150.5], 80, Math.PI)} {...teto} area={60} alvo={[gx, 260, 150]} sala={{ luz: 1, insetos: 1, t }}>
      <NoTeto x={gx} z={150}><Remendo r={50} /><Lagartixa pose={{ ...corre, passo: t * 6 }} /></NoTeto>
    </Palco>);
};

// ================= L04 · milhares de pelinhos =================
export const P04: React.FC = () => {
  const t = useT(), s = sub(4, t);
  if (s.i === 0) return (
    <CenaP pov={cam([0.6, 2.7, 17], [0.3, 2.5, 13.5], [0, 2.4, 0], [0, 2.5, 0], s.u, 40)} area={22} alvo={[0, 2, 0]}>
      <group rotation={[0, 0, Math.PI / 2 + 0.04 * Math.sin(t * 2)]}><group rotation={[-Math.PI / 2, 0, 0]}><PeGrande perna={12} abre={0.9 + 0.1 * Math.sin(t * 3)} /></group></group>
    </CenaP>);
  if (s.i === 1) return <CenaP pov={cam([-15, 6, 22], [-10, 4.5, 16], [0, 4, 0], [1, 4, 0], s.u, 50)} area={44} alvo={[0, 0, 0]}><Floresta t={t} cresce={0.8 + 0.2 * SAI(s.u * 3)} /></CenaP>;
  if (s.i === 2) return <CenaEscura pov={cam([0, 15, 46], [0, 18, 32], [0, 17, 0], [0, 18, 0], s.u, 46)}><Pontinhas t={t} abre={0.45 + 0.55 * SAI(s.u * 1.7)} brilho={0.3 + pulso(t, M.pelinhos, 0.5)} /></CenaEscura>;
  return <CenaP pov={cam([0, 10, 36], [0, 9, 32], [0, 3.4, 0], [0, 3.4, 0], s.u, 52)} area={44} alvo={[0, 0, 0]}><Floresta t={t} onda={mix(-27, 27, s.u)} /></CenaP>;
};

// ================= L05 · as moléculas se puxam =================
const ESPS: Vec3[] = [[-9, 0, 2], [-2, 0.6, -3], [5, 0.2, 3], [12, 0.9, -2]];
export const P05: React.FC = () => {
  const t = useT(), s = sub(5, t);
  if (s.i === 0) { const h = mix(11, 4.6, SAI(s.u)); return (
    <CenaP pov={cam([2, 5, 36], [1, 4.4, 31], [0, 3.6, 0], [0, 3, 0], s.u, 40)} area={40} alvo={[0, 0, 0]}><Rugosa />{ESPS.map((p, i) => <Espatula key={i} p={[p[0], p[1] + h + 0.3 * Math.sin(t * 3 + i), p[2]]} inc={0.3 + 0.05 * i} />)}</CenaP>); }
  if (s.i === 1) { const pov = cam([4, 3.2, 22], [3, 3, 19], [1, 2.3, 0], [1, 2.3, 0], s.u, 40), h = 3.6 + 0.12 * Math.sin(t * 6), a = proj(pov, [3.6, h, 0]), b = proj(pov, [3.6, 0.5, 0]); return (
    <CenaP pov={pov} area={30} alvo={[0, 0, 0]} sobre={<div style={{ position: "absolute", left: a[0] - 5, top: a[1], width: 10, height: Math.max(8, b[1] - a[1]), backgroundColor: N.tinta, borderRadius: 4 }}>{[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: -26, top: i ? undefined : -5, bottom: i ? -5 : undefined, width: 62, height: 10, backgroundColor: N.tinta, borderRadius: 4 }} />)}</div>}>
      <Rugosa /><Espatula p={[0, h, 0]} />
    </CenaP>); }
  if (s.i === 2) return <CenaP pov={cam([7, 3.5, 32], [5, 3, 28], [0, 0, 0], [0, 0, 0], s.u, 42)} area={30} alvo={[0, 0, 0]}><Moleculas t={t} gap={5.2 + 1.3 * Math.sin(s.tl * 8)} /></CenaP>;
  if (s.i === 3) { const k = mola(t, M.se5, 0.22), tr = pulso(t, M.se5, 0.3); return <CenaP pov={cam([5, 3, 28], [4, 2.6, 25], [0, 0, 0], [0, 0, 0], s.u, 42 - 3 * tr)} area={30} alvo={[0, 0, 0]}><Moleculas t={t} gap={mix(5 + 0.5 * Math.sin(s.tl * 8), 0.9, k)} brilho={t >= M.se5 ? 0.5 + 0.5 * tr : 0} /></CenaP>; }
  const k = SAI(s.u * 1.5);
  return (<Palco pov={cam([0.55, 0.5, 1.5], [0.9, 1.3, 2.9], [0.4, 0.12, 0], [0.25, 0.2, 0], k, 50)} area={9} alvo={[0, 0, 0]}><group scale={0.12}><PeGrande menta={1} perna={46} /></group></Palco>);
};

// ================= L06 · o grude invisível; pra soltar, vira o pé =================
export const P06: React.FC = () => {
  const t = useT(), s = sub(6, t), [tx, tz] = TETO_L;
  if (s.i === 0) return (<Palco pov={cam([1.55, 0.5, 2.3], [1.3, 0.42, 2.0], [0.36, 0.14, 0], [0.36, 0.14, 0], s.u, 48)} area={8} alvo={[0, 0, 0]}><group scale={0.12}><PeGrande menta={0.7 + 0.3 * Math.sin(t * 7) ** 2} perna={40} fios={1} t={t} /></group></Palco>);
  if (s.i === 1) { const j = 0.45 * Math.sin(s.tl * 15); return (
    <Palco em="sala" pov={cam([tx + 2, 247, tz + 26], [tx + 1.5, 247.5, tz + 24], [tx, 252.4, tz], [tx, 252.4, tz], s.u, 50)} sol={[0.3, -0.6, 0.5]} area={26} alvo={[tx, 260, tz]} amb={0.6} dir={0.6} sala={{ luz: 1 }}>
      <NoTeto x={tx} z={tz}><Remendo r={26} /><Lagartixa menta={1} pose={{ curva: 0.05 * Math.sin(t * 9) }} /></NoTeto>
      <Seta a={[tx, 253.2 + j, tz]} b={[tx, 258.7 + j, tz]} cor={MENTA} r={0.5} /><Seta a={[tx, 251.9 + j, tz]} b={[tx, 246.4 + j, tz]} cor={CORAL} r={0.5} />
    </Palco>); }
  if (s.i === 2) return (
    <Palco em="sala" pov={cam([tx - 4, 258.5, tz + 15], [tx + 1, 258.6, tz + 14], [tx, 258.8, tz], [tx, 258.8, tz], s.u, 44)} sol={[0.3, -0.6, 0.5]} area={18} alvo={[tx, 260, tz]} amb={0.6} dir={0.6} sala={{ luz: 1, insetos: 1, t }}>
      <NoTeto x={tx} z={tz}><Remendo r={24} /><Lagartixa menta={0.6} pose={{ curva: 0.04 * Math.sin(t * 2.5), olha: 0.15 * Math.sin(t * 1.6) }} /></NoTeto>
    </Palco>);
  if (s.i === 3) { const dk = SAI(u01(t, M.pra6, S(6, 4) - 0.05)); return (<Palco pov={cam([0.95, 0.52, 1.5], [0.8, 0.46, 1.32], [0.44, 0.14, 0], [0.44, 0.16, 0], s.u, 46)} area={8} alvo={[0, 0, 0]}><group scale={0.12}><PeGrande menta={1} perna={40} descola={[0, 0.5 * c01(dk * 2 - 1), dk, 0.5 * c01(dk * 2 - 1), 0]} /></group></Palco>); }
  if (s.i === 4) { const dk = SAI(u01(t, M.vira, M.vira + 0.22)); return (
    <Palco pov={cam([0, 3.0, 4.3], [0, 2.8, 4.0], [0, 0.1, -0.3], [0, 0.1, -0.3], s.u, 46)} area={8} alvo={[0, 0, 0]} sobre={<><Etq x={310} y={600} texto="PÉ RETO: GRUDA" tam={48} k={1} bate={pulso(t, S(6, 4), 0.25)} /><Etq x={700} y={710} texto="PÉ VIRADO: SOLTA" tam={48} k={u01(t, M.vira, M.vira + 0.1)} bate={pulso(t, M.vira, 0.25)} /></>}>
      <group position={[-0.58, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.1}><PeGrande menta={1} perna={40} /></group>
      <group position={[0.58, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.1}><PeGrande menta={1} perna={40} descola={0.92 * dk} abre={1 - 0.25 * dk} /></group>
    </Palco>); }
  const av = PASSOS6.reduce((m, p) => m + SAI(u01(t, p, p + 0.15)), 0), gx = tx - 6 + 2.1 * av;
  return (
    <Palco em="sala" pov={cam([tx + 4, 255.6, tz + 10], [tx + 6, 255.8, tz + 9.5], [tx - 2, 259.2, tz], [tx, 259.2, tz], s.u, 50)} sol={[0.3, -0.6, 0.5]} area={18} alvo={[tx, 260, tz]} amb={0.6} dir={0.6} sala={{ luz: 1, insetos: 1, t }}>
      <NoTeto x={gx} z={tz}><Remendo r={26} p={[tx - gx, 0, 0]} /><Lagartixa menta={Math.min(1, 0.25 + PASSOS6.reduce((m, p) => Math.max(m, pulso(t, p, 0.24)), 0))} pose={{ passo: av * 0.5, anda: 0.8, onda: av * 3.14, amp: 0.6 }} /></NoTeto>
    </Palco>);
};

// ================= L07 · sem pálpebra: limpa o olho com a língua =================
const POSE7: Pose = { olha: 0.1, ergue: 0.05 };
export const P07: React.FC = () => {
  const t = useT(), s = sub(7, t), e = olhoDe(POSE7), varre = u01(t, M.limpa, M.limpa + 0.45);
  const sujo = s.i === 0 ? 0 : s.i === 1 ? 0.9 * s.u : s.i === 2 ? 0.9 * (1 - varre) : 0, brilho = s.i === 0 ? 1 : s.i === 1 ? 1 - 0.75 * s.u : s.i === 2 ? 0.25 + 0.75 * varre : 1 + 0.5 * pulso(t, M.lingua, 0.5);
  const d = s.i === 0 ? mix(3.0, 2.7, s.u) : s.i === 1 ? mix(2.9, 2.8, s.u) : s.i === 2 ? mix(4.3, 4.1, s.u) : mix(2.9, 2.5, s.u), fov = s.i === 2 ? 36 : 30;
  const alvo = s.i === 2 ? ad(e.c, [0.35, -0.18, 0]) : e.c;
  return (
    <Palco pov={olha(ad(ad(e.c, e.o, d), [0.4 + (s.i === 2 ? 0.5 : 0), 0.05, 0.25]), alvo, fov)} area={9} alvo={[2, 0, 0]}>
      <Lagartixa pose={POSE7} olho={{ pupila: 0.26, brilho, sujo }} tinta={0.01} lingua={s.i === 2 ? { k: SAI(u01(t, S(7, 2), M.limpa)) * (1 - u01(t, M.limpa + 0.5, M.limpa + 0.68)), alvo: "olho", varre: mix(-1, 1, varre) } : undefined} />
      {s.i === 1 || (s.i === 2 && varre < 1) ? <Inst g={bola(8)} m={liso("#D8C8A8", 0.95)} n={16} sombra={false} f={(i, o) => { const a = hash(i, 51) * 6.283, b = 0.25 + 0.6 * hash(i, 52), n = nz(ad(ad(e.o, [0, 1, 0], b * Math.cos(a)), [1, 0, 0], b * Math.sin(a))), cai = s.i === 1 ? 1 - c01((s.tl - 0.03 - 0.35 * hash(i, 53)) / 0.3) : 0, some = s.i === 2 && (n[1] + 1) / 2 < varre ? 0 : 1; o.position.set(e.c[0] + n[0] * (e.r + 0.01), e.c[1] + n[1] * (e.r + 0.01) + 2.6 * cai, e.c[2] + n[2] * (e.r + 0.01)); o.scale.setScalar((0.012 + 0.014 * hash(i, 54)) * some); }} /> : null}
    </Palco>
  );
};

// ================= L08 · de repente, a mão desce na parede =================
export const P08: React.FC = () => {
  const t = useT(), s = sub(8, t);
  if (s.i === 0) return <Zero tl={0.2 * s.u} mao={false} sombra={0.3 + 1.0 * SAI(s.u)} reflexo={0} pupila={0.4} penumbra={SAI(s.u)} />;
  if (s.i === 1) { const pose: Pose = { olha: -0.08, ergue: 0.04, curva: 0.1, agacha: 0.5 }, e = olhoDe(pose), k = SAI(u01(t, M.mao8 - 0.12, M.mao8 + 0.1)); return (
    <Palco pov={olha(ad(ad(e.c, e.o, mix(2.3, 2.1, s.u)), [0.55, 0.0, 0.3]), ad(e.c, [0.12, 0.05, 0]), 40)} sol={[0.5, 1, -0.2]} area={12} alvo={[2.5, 0, 0]} dir={0.5} amb={0.46}>
      <Lagartixa pose={pose} olho={{ pupila: mix(0.5, 0.1, k), reflexo: [-0.4 + 0.25 * s.u, 0.38 - 0.25 * s.u, 0.3 + 0.2 * s.u, 0.5 + 0.5 * k] }} tinta={0.012} />
      <SombraMao chinelo p={[6.5, 0, -4.5]} s={16} sx={0.75} a={0.55} ry={0.5} />
    </Palco>); }
  const k = SAI(s.u);
  return (
    <Palco pov={cam([7, 1.3, 7.5], [6.2, 1.2, 7], [-2.5, 4, 0], [-2.8, 3.4, 0], s.u, 62)} area={30} alvo={[-3, 0, 0]} reboco={40}>
      <Lagartixa pose={{ agacha: 0.7, olha: -0.25 }} olho={{ pupila: 0.12 }} />
      <Orient p={l3([-8.5, 21, 3.5], [-7.4, 7.4, 2.6], k)} x={[0.1, -0.62, -0.78]} y={[0, 0.78, -0.62]}><Mao fecha={0.12 + 0.1 * k} /></Orient>
      <Orient p={l3([-8.5, 21, 3.5], [-7.4, 7.4, 2.6], k - 0.12)} x={[0.1, -0.62, -0.78]} y={[0, 0.78, -0.62]}><Mao fecha={0.12} fan={0.14} /></Orient>
    </Palco>);
};

// ================= L09 · você corre, mas ela agarra o seu rabo =================
const PONTA: Vec3 = [-8.16, 0.35, 0];
export const P09: React.FC = () => {
  const t = useT(), s = sub(9, t), corre: Pose = { passo: t * 10, anda: 1, onda: t * 44, amp: 1 };
  if (s.i === 0) { const gx = 26 * s.u; return (
    <Palco pov={olha([gx + 9.5, 1.3, 4.2], [gx + 0.5, 1.6, 0], 62, 0.02 * Math.sin(t * 40))} area={30} alvo={[gx - 3, 0, 0]} reboco={0}>
      <Remendo r={70} p={[13, 0, 0]} /><Bicho p={[gx, 0, 0]} pose={corre} olho={{ pupila: 0.14 }} />
      <Po p={[gx - 6, 0, 0.6]} k={(s.u * 3) % 1} r={2.6} n={14} />
      {[0, 2.4, 5].map((dx, i) => <Orient key={i} p={[gx - 11 + 4 * s.u - dx, 6.5, 0.8]} x={[0.85, -0.52, 0]} y={[0.52, 0.85, 0]}><Mao fecha={0.22} fan={i ? 0.16 / i : 0} /></Orient>)}
    </Palco>); }
  if (s.i === 1) { const X: Vec3 = nz([1, -0.12, 0]), Y: Vec3 = nz([0.12, 1, 0]), H: Vec3 = [-12 + 4 * s.u, 8.5, 0.5], gx = 9 + 2.5 * s.u; return (
    <Palco pov={olha(ad(ad(H, X, -3), Y, 17), ad(ad(H, X, 11), Y, -4), 72)} area={34} alvo={[2, 0, 0]} reboco={50}>
      <Bicho p={[gx, 0, 0]} pose={{ ...corre, passo: t * 3.2, onda: t * 14 }} />
      <Orient p={H} x={X} y={Y}><Mao fecha={[0.05 + 0.45 * s.u, 0.04 + 0.5 * s.u, 0.04 + 0.5 * s.u, 0.05 + 0.5 * s.u, 0.06 + 0.52 * s.u]} braco={14} /></Orient>
    </Palco>); }
  if (s.i === 2) { const k = mola(t, M.agarra, 0.2), fe = t < M.agarra ? 0.35 + 0.3 * u01(t, S(9, 2), M.agarra) : 1; return (
    <Palco pov={cam([-7, 3, 42], [-6.5, 2.8, 38], [-3, 4.5, 0], [-3, 4.5, 0], s.u, 50, 0.03 * pulso(t, M.agarra, 0.3) * Math.sin(t * 60))} area={22} alvo={[-5, 0, 0]} reboco={40}>
      <Bicho p={[0.9 * (1 - c01(k)), 0, 0]} pose={{ ...corre, estica: c01(k), amp: 1 - 0.7 * c01(k) }} vazio={0.5 * c01(k)} />
      <MaoPinca tt={PONTA} fecha={fe} /><Po p={[-8, 0, 0]} k={(t - M.agarra) / 0.5} r={4} n={20} />
    </Palco>); }
  const pd: Pose = { ...corre, estica: 1, amp: 0.25, olha: -0.95 * SAI(s.u * 3), curva: -0.25 }, e = olhoDe(pd);
  return (
    <Palco pov={cam(ad(e.c, [3.8, 0.6, 3.2]), ad(e.c, [3.3, 0.5, 2.8]), ad(e.c, [-0.7, 0, 0]), ad(e.c, [-0.7, 0, 0]), s.u, 50)} area={22} alvo={[0, 0, 0]} reboco={40}>
      <Bicho p={[0.06 * Math.sin(t * 50), 0, 0]} pose={pd} vazio={1} olho={{ pupila: 0.12 }} tinta={0.018} />
      <MaoPinca tt={PONTA} fecha={1} />
    </Palco>);
};

// ================= L10 · aí o rabo se solta de propósito =================
/** o estalo: `te` = tempo desde o rabo se soltar (negativo = antes) */
const Estalo: React.FC<{ te: number; t: number; sobre?: React.ReactNode }> = ({ te, t, sobre }) => {
  const antes = te < 0, gx = antes ? 0.05 * Math.sin(t * 50) : 60 * te + 30 * te * te;
  return (
    <Palco pov={cam([-4.6, 1.7, 9.5], [-5, 1.5, 8.8], [-6.0, 1.0, 0], [-6.3, 1.0, 0], c01((te + 0.3) / 1.2), 52, 0.04 * pulso(te, 0, 0.3) * Math.sin(t * 60))} area={24} alvo={[-4, 0, 0]} reboco={44} sobre={sobre}>
      <Bicho p={[gx, 0, 0]} pose={{ passo: t * 10, anda: 1, onda: t * 44, amp: antes ? 0.25 : 1, estica: antes ? 1 : 0 }} vazio={antes ? 0.8 : 0} rabo={antes ? "inteiro" : "sem"} linha={antes ? 1 : 0} />
      {!antes ? <group position={[PONTA[0], PONTA[1] + 1.2 * c01(te * 2), 0]}><RaboSolto preso="ponta" fase={te * 46} forca={1.15} enrola={0.5} /></group> : null}
      <MaoPinca tt={PONTA} fecha={1} sobe={antes ? 0 : 1.2 * c01(te * 2)} />
      <Faiscas p={[-2.8, 0.45, 0]} k={te / 0.45} r={3.4} n={22} /><Po p={[-2.6, 0, 0]} k={te / 0.6} r={5} n={24} />
    </Palco>
  );
};
export const P10: React.FC = () => {
  const t = useT(), s = sub(10, t);
  if (s.i === 0) return (
    <Palco pov={cam([-1.0, 2.0, 6.5], [-1.6, 1.8, 5.8], [-3.2, 0.5, 0], [-3.2, 0.5, 0], s.u, 46)} area={12} alvo={[-3, 0, 0]}>
      <Bicho p={[0.05 * Math.sin(t * 50), 0, 0]} pose={{ passo: t * 10, anda: 1, onda: t * 44, amp: 0.25, estica: 1 }} vazio={0.8} linha={SAI(u01(t, M.rabo10 - 0.1, M.rabo10 + 0.15)) * (0.75 + 0.25 * Math.sin(t * 16) ** 2)} tinta={0.014} />
      <MaoPinca tt={PONTA} fecha={1} />
    </Palco>);
  if (s.i === 1) return <Estalo te={t - ESTALO} t={t} />;
  return (
    <Palco pov={cam([-6, 2.4, 10.5], [-6.6, 2.6, 9.6], [-7, 2.8, 0], [-7, 3.2, 0], s.u, 55)} area={24} alvo={[-6, 0, 0]} reboco={40}>
      <MaoPinca tt={PONTA} fecha={1} sobe={1.2 + 2.4 * s.u} />
      <group position={[PONTA[0], PONTA[1] + 1.2 + 2.4 * s.u, PONTA[2]]} rotation={[0, 0, -Math.PI / 2 + 0.25 * Math.sin(t * 9)]}><group rotation={[Math.PI / 2, 0, 0]}><RaboSolto preso="ponta" fase={t * 30} forca={0.9} enrola={0.3} /></group></group>
    </Palco>);
};

// ================= L11 · pontos de quebra feitos pra isso =================
const RX = 0.95, rx = (x: number): Vec3 => [x * Math.cos(RX), x * Math.sin(RX), 0];
export const P11: React.FC = () => {
  const t = useT(), s = sub(11, t), c = rx(-11), v3 = rx(-8.25);
  const pisca = Array.from({ length: 9 }, (_, i) => (s.i === 0 ? 0.2 : s.i === 1 ? 0.15 + 0.85 * pulso(t, ANEIS11[i] ?? 1e9, 0.32) : i === 3 ? 1 : 0.2));
  const sep: [number, number] = s.i < 2 ? [-1, 0] : [3, s.i === 2 ? 1.5 * c01(mola(t, M.quebra, 0.3)) : 1.5 + 1.3 * s.u];
  const pov = s.i === 0 ? cam([c[0] + 5, c[1] + 4, 44], [c[0], c[1], 40], c, c, s.u, 40) : s.i === 1 ? cam([c[0], c[1], 40], [c[0] - 1, c[1] - 1, 37], c, c, s.u, 40) : s.i === 2 ? cam([v3[0] + 1, v3[1], 15], [v3[0], v3[1], 12.5], v3, v3, s.u, 40) : cam([v3[0], v3[1], 15], [c[0] + 2, c[1] + 2, 30], v3, l3(v3, c, 0.5), SAI(s.u), 40);
  return (<CenaP pov={pov} area={34} alvo={c}><group rotation={[0, 0, RX]}><RaioX pisca={pisca} separa={sep} t={t} /></group>
    {s.i >= 2 ? <Faiscas p={ad(v3, [0, 0, 1])} k={(t - M.quebra) / 0.5} r={2.6} n={16} /> : null}</CenaP>);
};

// ================= L12 · solto, ele pula no chão, e quem te caça olha pra ele =================
const F: Vec3 = [-30, 0, 16];
const RaboChao: React.FC<{ t: number; faiscas?: number; forca?: number }> = ({ t, faiscas = 0, forca = 1 }) => {
  const y = PULOS12.reduce((m, p) => Math.max(m, 1.5 * Math.sin(Math.PI * u01(t, p, p + 0.24))), 0);
  return (<>
    <group position={[F[0] + 0.4 * Math.sin(t * 2.3), y, F[2] + 0.4 * Math.cos(t * 1.9)]} rotation={[0.25 * y * Math.sin(t * 7), t * 3.4, 0.3 * y]}><group position={[-2.6, 0, 0]}><RaboSolto fase={t * 30} forca={forca} enrola={0.7 + 0.5 * Math.sin(t * 5)} faiscas={faiscas} t={t} /></group></group>
    {PULOS12.map((p, i) => <Po key={i} p={[F[0] + 1.5 * Math.sin(i * 2.4), 0, F[2] + 1.2 * Math.cos(i * 1.7)]} k={(t - p - 0.22) / 0.5} r={3} n={12} s={0.8} />)}
  </>);
};
export const P12: React.FC = () => {
  const t = useT(), s = sub(12, t), base = { em: "sala" as const, area: 30, alvo: F, sala: { luz: 1 }, sol: [0.25, 0.9, 0.3] as Vec3 };
  if (s.i === 0) return <Palco {...base} pov={cam([F[0] - 4.5, 1.0, F[2] + 7.5], [F[0] - 3.5, 0.9, F[2] + 6.5], [F[0], 0.9, F[2]], [F[0], 0.9, F[2]], s.u, 62)}><Remendo tipo="taco" r={30} p={F} /><RaboChao t={t} /></Palco>;
  if (s.i === 1) { const bal = 1.6 * Math.sin(t * 4.2); return (
    <Palco {...base} pov={cam([F[0] + 2, 0.7, F[2] + 34], [F[0] + 1.6, 0.7, F[2] + 32], [F[0], 4, F[2]], [F[0], 4, F[2]], s.u, 60)}>
      <Remendo tipo="taco" r={30} p={F} /><RaboChao t={t} />
      <Orient p={[F[0] + 0.5 * bal, 12, F[2] + 0.5]} x={[0.1 * bal, -1, -0.12]} y={[0, -0.12, -1]}><Mao fecha={[0.3, 0.32, 0.3, 0.34, 0.4]} braco={30} /></Orient>
    </Palco>); }
  if (s.i === 2) return (
    <Palco {...base} area={40} pov={cam([F[0], 31, F[2] + 52], [F[0], 28, F[2] + 47], [F[0], 4, F[2]], [F[0], 4, F[2]], s.u, 46)}>
      <Remendo tipo="taco" r={36} p={F} /><RaboChao t={t} /><SombraMao p={[F[0] + 1, 0.4, F[2] + 2]} s={13 + 1.5 * Math.sin(t * 3)} a={0.5} ry={Math.PI} />
      <Orient p={[F[0] + 1, 21, F[2] + 3]} x={[0, -1, -0.2]} y={[0, -0.2, -1]}><Mao fecha={[0.3, 0.3, 0.3, 0.32, 0.38]} /></Orient>
    </Palco>);
  if (s.i === 3) return (
    <Palco {...base} area={40} pov={cam([F[0] - 1, 1.0, F[2] + 9.5], [F[0] - 0.5, 1.0, F[2] + 9], [F[0] + 3, 8.4, 0], [F[0] + 3, 8.6, 0], s.u, 62)}>
      <Remendo tipo="taco" r={30} p={F} /><RaboChao t={t} />
      <NaParede x={F[0] + 2 + 3 * s.u} y={9 + 8 * s.u} rz={1.25}><Lagartixa rabo="sem" pose={{ passo: t * 7, anda: 1, onda: t * 36, amp: 0.9 }} tinta={0.05} /></NaParede>
    </Palco>);
  return <Palco {...base} area={14} pov={cam([F[0] + 3.5, 2.0, F[2] + 6.5], [F[0] + 3, 1.7, F[2] + 5.6], [F[0] + 0.5, 0.5, F[2]], [F[0] + 0.5, 0.5, F[2]], s.u, 50)}><Remendo tipo="taco" r={24} p={F} /><RaboChao t={t} faiscas={1} forca={0.7} /></Palco>;
};

// ================= L13 · e você some atrás do armário =================
const W13: Vec3 = [88, 150, 0];
export const P13: React.FC = () => {
  const t = useT(), s = sub(13, t), corre: Pose = { passo: t * 8, anda: 1, onda: t * 38, amp: 1 };
  if (s.i === 0) { const gx = -20 + 20 * s.u; return (
    <Palco w={W13} pov={olha([gx - 7, 0.85, 3.6], [gx + 5, 1.4, 0], 62)} area={40} alvo={[0, 0, 0]} reboco={46}><Bicho p={[gx, 0, 0]} pose={corre} rabo="sem" /><Po p={[gx - 5, 0, 0.5]} k={(s.u * 3) % 1} r={2.4} n={12} /></Palco>); }
  if (s.i === 1) { const gx = 4 + 13 * SAI(s.u); return (
    <Palco w={W13} pov={cam([27, 1.7, 2.6], [26, 1.6, 2.4], [8, 1.3, 0], [8, 1.3, 0], s.u, 60)} area={44} alvo={[10, 0, 0]} reboco={46} amb={0.1} dir={0.8}>
      <Bicho p={[gx, 0, 0]} pose={{ ...corre, anda: 1 - 0.8 * s.u }} rabo="sem" escuro={c01(s.u * 2)} olho={{ pupila: 0.9, brilho: 1.4 }} />
    </Palco>); }
  return (
    <Palco w={W13} pov={cam([24, 1.6, 3.2], [24, 1.6, 3.2], [-30, 5, 3], [-30, 5.4, 3], s.u, 56)} area={44} alvo={[10, 0, 0]} reboco={46} amb={0.1} dir={0.85} sobre={<Desfoque y0={420} y1={1010} forca={6} fade={0.2} cima />}>
      <Bicho p={[20, 0, 2.2]} ry={Math.PI} pose={{ olha: -0.6, curva: -0.2 }} rabo="sem" escuro={1} olho={{ pupila: 0.9, brilho: 1.4 }} />
      <group position={[-14 - 9 * s.u, 4 + 3 * s.u, 3]}><MaoPinca tt={[0, 0, 0]} fecha={1} /><group rotation={[0, 0, -Math.PI / 2 + 0.3 * Math.sin(t * 9)]}><group rotation={[Math.PI / 2, 0, 0]}><RaboSolto preso="ponta" fase={t * 30} forca={0.8} enrola={0.3} tinta={0.05} /></group></group></group>
    </Palco>);
};

// ================= L14 · em poucos meses, cresce um rabo novo =================
export const P14: React.FC = () => {
  const t = useT(), s = sub(14, t), g: Vec3 = [16, 0, 0], est = [0, 1, 2].filter((i) => t >= S(14, 2) + 0.04 + 0.27 * i).length;
  if (s.i === 0) return (
    <Palco w={W13} pov={cam([10.2, 1.5, 4.4], [10.8, 1.5, 4.0], [14.6, 1.5, -1], [14.6, 1.5, -1], s.u, 56)} area={44} alvo={[10, 0, 0]} reboco={46} amb={0.46} dir={0.9}>
      <Bicho p={g} ry={Math.PI} pose={{ olha: -0.3, curva: -0.15 }} rabo="sem" olho={{ pupila: 0.8 }} /><Calendario3D p={[15.4, 0, -2.6]} s={0.4} ry={0.25} vira={s.tl * 7} />
    </Palco>);
  if (s.i === 1) return (
    <Palco w={W13} pov={cam([21.2, 1.8, 5.2], [20.6, 1.6, 4.6], [19.2, 0.45, 0], [19.2, 0.45, 0], s.u, 46)} area={44} alvo={[10, 0, 0]} reboco={46} amb={0.46} dir={0.9}><Bicho p={g} ry={Math.PI} rabo="sem" broto={SAI(s.u) * (0.85 + 0.15 * Math.sin(t * 12))} tinta={0.014} /></Palco>);
  if (s.i === 2) { const pop = [0, 1, 2].reduce((m, i) => Math.max(m, pulso(t, S(14, 2) + 0.04 + 0.27 * i, 0.2)), 0); return (
    <Palco w={W13} pov={cam([20.5, 2.4, 9.5], [20, 2.2, 8.8], [19.6, 0.5, 0], [19.6, 0.5, 0], s.u, 54)} area={44} alvo={[10, 0, 0]} reboco={46} amb={0.46} dir={0.9}>
      <Bicho p={g} ry={Math.PI} rabo={[0.1, 0.36, 0.68, 1][est] * (1 + 0.06 * pop)} broto={est === 0 ? 0.8 : 0} linha={0.6 * pop} pose={{ rabo: 0.3 * Math.sin(t * 5) }} tinta={0.016} />
      <Faiscas p={[19.2, 0.5, 0]} k={pop > 0 ? 1 - pop : 0} r={2.2} n={12} />
    </Palco>); }
  const gx = 14 - 12 * s.u;
  return (<Palco w={W13} pov={cam([4.5, 1.5, 8], [2, 1.4, 7.4], [gx + 3.2, 0.5, 0], [gx + 3.2, 0.5, 0], s.u, 56)} area={40} alvo={[4, 0, 0]} reboco={46}><Bicho p={[gx, 0, 0]} ry={Math.PI} pose={{ passo: t * 4, anda: 0.8, onda: t * 24, amp: 0.7 }} rabo={1} /></Palco>);
};

// ================= L15 · revelação: perder o rabo não é derrota, é a fuga =================
export const P15: React.FC = () => {
  const t = useT(), s = sub(15, t);
  if (s.i <= 1) { const cai = c01((T(15) - t) / 0.07), ac = t >= T(15) ? 1 : 0, tr = pulso(t, T(15), 0.35), dk = u01(t, S(15, 1), S(15, 1) + 0.08), xk = u01(t, M.perder, M.perder + 0.1), fk = u01(t, M.rabo15 - 0.1, M.rabo15);
    return (
      <Palco pov={s.i === 0 ? cam([8.5, 5.4, 12.5], [6.8, 4.4, 10.8], [-1, 1.2, 0], [-0.6, 1.2, 0], s.u, 50 - 4 * tr, 0.03 * tr * Math.sin(t * 60)) : cam([6.8, 4.4, 10.8], [6, 4.2, 10.2], [-0.6, 1.2, 0], [-0.6, 1.2, 0], s.u, 50)} area={24} alvo={[-2, 0, 0]} reboco={40}
        sobre={s.i === 1 ? <>
          <Carimbo x={500} y={840} texto="DERROTA" cor={CORAL_S} tam={150} rot={-7} k={dk} bate={pulso(t, S(15, 1), 0.25)} />
          {xk > 0 ? [-1, 1].map((l) => <div key={l} style={{ position: "absolute", left: 500 - 330, top: 840 - 15, width: 660, height: 30, borderRadius: 8, backgroundColor: N.tinta, transform: `rotate(${l * 18 - 7}deg) scaleX(${c01(xk)})`, boxShadow: `0 0 0 5px ${N.papelL}` }} />) : null}
          <Carimbo x={500} y={850} texto="FUGA" cor={MENTA_S} tam={230} rot={5} k={fk} bate={pulso(t, M.rabo15, 0.3)} />
        </> : null}>
        <Seg a={[-15, 0.25, 0]} b={[9, 0.25, 0]} r={0.2} m={std("lg-trilho", "#CDBB96", 0.6)} junta={false} />{[-12, -6, 6].map((x) => <No key={x} p={[x, 0, 0]} />)}
        <Botao p={[0, 0, 0]} aceso={ac} aperta={tr} r={2.7} />
        <group position={[2.3, 1.5 + 9 * cai + 0.4 * tr, 0.4]} rotation={[0, 0.5 + 0.2 * Math.sin(t * 3), 0]}><RaboSolto fase={t * 16} forca={0.5 + 0.5 * tr} enrola={0.9} /></group>
        <Faiscas p={[0, 1.6, 0]} k={(t - T(15)) / 0.6} r={6} n={26} />
      </Palco>); }
  if (s.i === 2) { const te = t < REPLAY.b ? t - REPLAY.a - 0.1 : (t - REPLAY.b) * 0.5 - 0.1; return (
    <Estalo te={te} t={t < REPLAY.b ? t : REPLAY.b + (t - REPLAY.b) * 0.5} sobre={<>{[[80, 690], [920, 690], [80, 1180], [920, 1180]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x - (i % 2 ? 70 : 0), top: y - (i > 1 ? 70 : 0), width: 70, height: 70, borderTop: i > 1 ? undefined : `9px solid ${N.tinta}`, borderBottom: i > 1 ? `9px solid ${N.tinta}` : undefined, borderLeft: i % 2 ? undefined : `9px solid ${N.tinta}`, borderRight: i % 2 ? `9px solid ${N.tinta}` : undefined, opacity: 0.8 }} />)}</>} />); }
  if (s.i === 3) return (
    <Palco pov={cam([-10, 1.4, 3.2], [-9.4, 1.3, 2.9], [-3.2, 0.5, 0], [-3.2, 0.5, 0], s.u, 55)} area={20} alvo={[-3, 0, 0]} reboco={40}><Lagartixa rabo={1} pose={{ rabo: 0.95 * Math.sin(s.tl * 9), olha: 0.2 }} tinta={0.016} /></Palco>);
  const [tx, tz] = TETO_L;
  return (
    <Palco em="sala" pov={cam([tx + 10, 254.4, tz + 9.5], [tx + 9, 254.8, tz + 8.6], [tx + 1.8, 259, tz], [tx + 1.8, 259, tz], s.u, 46)} sol={[0.3, -0.6, 0.5]} area={18} alvo={[tx, 260, tz]} amb={0.6} dir={0.6} sala={{ luz: 1, insetos: 1, t }}>
      <NoTeto x={tx} z={tz}><Remendo r={26} /><Lagartixa rabo={1} menta={0.5} pose={{ olha: -0.75, ergue: 0.2, curva: -0.2, rabo: 0.3 * Math.sin(t * 2) }} olho={{ pupila: 0.55, brilho: 1 + 0.4 * pulso(t, M.fuga, 0.5) }} /></NoTeto>
    </Palco>);
};

// ================= L16 · amanhã a luz acende de novo; a mão também (loop) =================
export const P16: React.FC = () => {
  const t = useT(), s = sub(16, t);
  if (s.i === 0) { const on = t < ACENDE ? 0 : t < ACENDE + 0.07 ? 1 : t < ACENDE + 0.13 ? 0.35 : 1, pose: Pose = { ergue: 0.04 + 0.08 * on, curva: 0.06 }, e = olhoDe(pose, [0, 0, 0], Math.PI / 2, -1), c = ad(e.c, [-(6.2 - 0.6 * s.u), 1.4, 1.6]);
    return (
      <Vert c={c} a={ad(c, [10, -1.2, -0.9])} fov={66} area={16} alvo={[1, 0, 1]} reboco={34} amb={0.2 + 0.33 * on} dir={0.1 + 0.58 * on} sala={{ luz: on }}
        sobre={<div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 104% 30%, rgba(255,206,120,0.6), rgba(255,206,120,0) 58%)", opacity: on, mixBlendMode: "screen" }} />}>
        <Bicho ry={Math.PI / 2} rabo={1} pose={pose} olho={{ pupila: mix(0.95, 0.36, on), brilho: 0.3 + 0.9 * on }} tinta={0.016} />
      </Vert>); }
  if (s.i === 1) return <LampShot u={s.u} t={t} k={SAI(s.u * 1.6)} />;
  if (s.i === 2) return (
    <Vert c={l3([-12.5, 3.6, 1.2], [-11.5, 3.3, 1], s.u)} a={[0, 0.9, -1.6]} fov={62} area={30} alvo={[3, 0, -4]} reboco={50}>
      <Bicho ry={Math.PI / 2} rabo={1} pose={{ olha: -0.3 * SAI(u01(t, M.a16, M.a16 + 0.2)), ergue: 0.08, curva: 0.06 }} olho={{ pupila: mix(0.4, 0.14, u01(t, M.a16, M.mao16)) }} />
      <SombraMao p={[7, 0, -5]} s={12 * SAI(s.u * 1.1)} a={0.6} ry={-0.6} />
    </Vert>);
  return <Zero tl={t - TL} novo />;
};

export const PLANO: Record<IdPlano, React.FC> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p08: P08, p09: P09, p10: P10, p11: P11, p12: P12, p13: P13, p14: P14, p15: P15, p16: P16 };

// ================= capas =================
/** capa 1 (principal): o frame 0 */
export const CenaCapa1: React.FC = () => <Zero tl={0} />;
/** capa 2: a lagartixa de ponta-cabeça no teto bege sob a lâmpada, as almofadas dos dedos acesas em menta, a sala ao fundo */
export const CenaCapa2: React.FC = () => (
  <Palco em="sala" pov={olha([-6, 251, 176], [7, 257, 156], 64, Math.PI)} sol={SOL_TETO} area={40} alvo={[6, 260, 156]} amb={0.6} dir={0.6} sala={{ luz: 1, insetos: 1, t: 2 }}>
    <NoTeto x={6} z={156} ry={2.82}><Remendo r={40} /><group scale={1.6}><Lagartixa menta={1} pose={{ curva: 0.2, olha: 0.35, ergue: 0.15, rabo: 0.4, abre: 1 }} olho={{ pupila: 0.5 }} /></group></NoTeto>
  </Palco>
);
/** capa 3: o rabo recém-solto no chão, ainda curvado; a lagartixa fugindo pequena ao fundo; o chinelo parado em cima do rabo */
export const CenaCapa3: React.FC = () => (
  <Palco em="sala" pov={olha([F[0] - 1, 7, F[2] + 26], [F[0] + 1, 7, F[2]], 56)} sol={[0.25, 0.9, 0.3]} area={40} alvo={F} sala={{ luz: 1 }}>
    <Remendo tipo="taco" r={36} p={F} />
    <group position={[F[0] + 4.6, 0, F[2] + 0.5]} rotation={[0, 0.3, 0]} scale={1.8}><RaboSolto fase={1.2} forca={1} enrola={1.5} /></group>
    <Golpe p={[F[0] + 8.2, 10.4, F[2] - 6.9]} bico={[-0.55, -0.45, 0.45]} sola={[-0.2, -0.8, 0.5]} />
    <NaParede x={F[0] - 3} y={11.9} rz={2.7}><group scale={0.85}><Lagartixa rabo="sem" pose={{ passo: 0.3, anda: 1, onda: 1, amp: 0.9 }} tinta={0.05} /></group></NaParede>
  </Palco>
);
void [MENTA, PL, LAMP, DIR_F];
