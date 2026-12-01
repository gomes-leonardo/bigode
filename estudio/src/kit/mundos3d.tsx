/// <reference lib="dom" />
// Mundos em 3D toon no traço nanquim (usar dentro de <CenaEspaco nanquim>): astros pintados (Lua, Marte, Vênus,
// Júpiter e luas), solo curvo com crateras/dunas/placas, campo de nuvens sem chão (Júpiter) e a barra de chumbo
// que vira poça. Textura pintada em canvas com o traço de pena; contorno por casca invertida.
import React from "react";
import * as THREE from "three";
import { NANQUIM as N } from "./lib/estilo";
import { tintaCanvas, type Pt } from "./lib/tinta";
import { Solido, gradiente, matContorno } from "./nanquim3d";
import type { Vec3 } from "./Planeta3D";

const _tex = new Map<string, THREE.Texture>();
const mul = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pinta = (chave: string, w: number, h: number, f: (ctx: CanvasRenderingContext2D, r: () => number) => void) => {
  if (!_tex.has(chave)) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d")!; f(ctx, mul(chave.length * 977 + chave.charCodeAt(0) * 31 + chave.charCodeAt(chave.length - 1)));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping;
    _tex.set(chave, t);
  }
  return _tex.get(chave)!;
};
const mistura = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();
const anel = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string, dentro: string, seed: string, esticaX = 1) => {
  ctx.fillStyle = dentro; ctx.beginPath(); ctx.ellipse(x, y, r * esticaX, r, 0, 0, Math.PI * 2); ctx.fill();
  tintaCanvas(ctx, Array.from({ length: 15 }, (_, k) => [x + Math.cos((k / 14) * Math.PI * 2) * r * esticaX, y + Math.sin((k / 14) * Math.PI * 2) * r] as Pt), cor, { w: Math.max(2, r * 0.16), seed });
};
const onda = (ctx: CanvasRenderingContext2D, y: number, w: number, amp: number, cor: string, esp: number, seed: string, r: () => number) =>
  tintaCanvas(ctx, Array.from({ length: 13 }, (_, k) => [(k / 12) * w, y + (r() - 0.5) * amp * 2] as Pt), cor, { w: esp, seed, ponta: [0, 0] });

export type TipoAstro = "lua" | "marte" | "venus" | "jupiter" | "luaIo" | "luaEuropa" | "luaTita" | "luaCalisto";
const texAstro = (tipo: TipoAstro) => pinta(`astro-${tipo}`, 1024, 512, (ctx, r) => {
  const W = 1024, H = 512, fundo = (c: string) => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };
  if (tipo === "jupiter") {
    const faixas = [N.papelS, N.ocreL, "#C9A877", N.papelL, N.ocre, N.ferrugemL, N.papelL, N.ocreL, "#C9A877", N.ocre, N.papelS];
    faixas.forEach((c, k) => { ctx.fillStyle = c; ctx.fillRect(0, (k / faixas.length) * H - 2, W, H / faixas.length + 4); });
    faixas.forEach((_, k) => { if (k) onda(ctx, (k / faixas.length) * H, W, 7, N.tinta, 5, `jf${k}`, r); });
    for (let k = 0; k < 26; k++) onda(ctx, r() * H, W, 5, N.tintaL, 2, `jl${k}`, r);
    anel(ctx, 640, 330, 44, N.tinta, N.ferrugem, "mancha", 1.9);
  } else if (tipo === "venus") {
    fundo(N.ocre);
    for (let k = 0; k < 16; k++) { ctx.fillStyle = k % 2 ? N.ocreL : N.papelL; ctx.globalAlpha = 0.6; ctx.fillRect(0, r() * H, W, 14 + r() * 26); }
    ctx.globalAlpha = 1;
    for (let k = 0; k < 20; k++) onda(ctx, r() * H, W, 22, k % 3 ? N.ocreS : N.tintaL, 3 + r() * 3, `vn${k}`, r);
  } else if (tipo === "marte") {
    fundo(N.ferrugem);
    for (let k = 0; k < 22; k++) { ctx.fillStyle = k % 2 ? N.ferrugemS : N.ferrugemL; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.ellipse(r() * W, 80 + r() * 350, 40 + r() * 90, 14 + r() * 40, r() * 3, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.fillStyle = N.papelL; ctx.fillRect(0, 0, W, 34); onda(ctx, 36, W, 7, N.tinta, 4, "calota", r);
    for (let k = 0; k < 10; k++) anel(ctx, r() * W, 90 + r() * 360, 8 + r() * 16, N.tinta, N.ferrugemS, `mc${k}`);
  } else {
    const [base, fundoC, borda] = tipo === "lua" ? [N.papelS, "#B5A27C", N.tinta] : tipo === "luaIo" ? [N.ocreL, N.ocre, N.tinta] : tipo === "luaEuropa" ? [N.papelL, N.papelS, N.tintaL] : tipo === "luaTita" ? ["#C9A877", "#A8865A", N.tinta] : [N.tintaL, N.tinta, N.tintaS];
    fundo(base);
    for (let k = 0; k < 12; k++) { ctx.fillStyle = fundoC; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 50 + r() * 110, 30 + r() * 70, r() * 3, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (tipo === "luaEuropa") for (let k = 0; k < 16; k++) tintaCanvas(ctx, [[r() * W, r() * H], [r() * W, r() * H], [r() * W, r() * H]], N.ferrugemS, { w: 3, seed: `eu${k}` });
    else if (tipo === "luaTita") for (let k = 0; k < 9; k++) onda(ctx, 40 + r() * 430, W, 12, N.tintaL, 4, `ti${k}`, r);
    else for (let k = 0; k < (tipo === "luaIo" ? 16 : 26); k++) anel(ctx, r() * W, 40 + r() * 430, 7 + r() * 26, borda, fundoC, `cr${tipo}${k}`, 1.6);
  }
});
/** astro pintado a nanquim; `aceso` 0..1 (apagado = escurecido, para "acender" no auge) */
export const AstroNanquim: React.FC<{ tipo: TipoAstro; raio?: number; pos?: Vec3; giro?: number; inclinacao?: number; aceso?: number; contorno?: number }> = ({ tipo, raio = 1, pos = [0, 0, 0], giro = 0, inclinacao = 0.2, aceso = 1, contorno }) => {
  const geo = React.useMemo(() => new THREE.SphereGeometry(raio, 56, 40), [raio]);
  return <Solido geo={geo} cor={mistura("#6E5E4C", "#FFFFFF", aceso)} mapa={texAstro(tipo)} contorno={contorno ?? raio * 0.03} radial pos={pos} rot={[inclinacao, giro, 0]} />;
};

export type TemaSolo = "lua" | "marte" | "venus";
const CORES_SOLO: Record<TemaSolo, { base: string; mancha: string; traco: string; pedra: string }> = {
  lua: { base: N.papelS, mancha: "#B5A27C", traco: N.tinta, pedra: "#B5A27C" },
  marte: { base: N.ferrugemL, mancha: N.ferrugem, traco: N.ferrugemS, pedra: N.ferrugem },
  venus: { base: "#8A6A3A", mancha: "#6B4E2A", traco: N.tinta, pedra: "#5B4534" },
};
const texSolo = (tema: TemaSolo) => pinta(`solo-${tema}`, 2048, 1024, (ctx, r) => {
  const W = 2048, H = 1024, c = CORES_SOLO[tema];
  ctx.fillStyle = c.base; ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 160; k++) { ctx.fillStyle = c.mancha; ctx.globalAlpha = 0.35 + r() * 0.3; ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 14 + r() * 50, 5 + r() * 14, 0, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (tema === "lua") for (let k = 0; k < 150; k++) anel(ctx, r() * W, r() * H, 3 + r() * 16, c.traco, c.mancha, `sl${k}`, 2.6);
  if (tema === "marte") for (let k = 0; k < 90; k++) onda(ctx, r() * H, W, 5, c.traco, 2 + r() * 2, `sm${k}`, r);
  if (tema === "venus") for (let k = 0; k < 140; k++) { const x = r() * W, y = r() * H; tintaCanvas(ctx, [[x, y], [x + 30 + r() * 60, y + (r() - 0.5) * 16], [x + 70 + r() * 90, y + (r() - 0.5) * 30]], k % 4 ? c.traco : N.ocre, { w: 2 + r() * 3, seed: `sv${k}` }); }
});
/** y da superfície do solo curvo (topo em y = 0) no ponto (x, z) */
export const ySolo = (x: number, z: number, raio = 60) => Math.sqrt(Math.max(0, raio * raio - x * x - z * z)) - raio;
/** solo curvo (horizonte perto) com relevo do mundo: crateras e pedras (Lua), dunas, mesas e pegadas (Marte), placas (Vênus) */
export const SoloNanquim: React.FC<{ tema: TemaSolo; raio?: number; pegadas?: number; seed?: number }> = ({ tema, raio = 60, pegadas = 0, seed = 5 }) => {
  const c = CORES_SOLO[tema];
  const g = React.useMemo(() => ({ bola: new THREE.SphereGeometry(raio, 96, 64), pedra: new THREE.DodecahedronGeometry(1, 0), borda: new THREE.TorusGeometry(1, 0.16, 8, 28), duna: new THREE.SphereGeometry(1, 20, 12), mesa: new THREE.CylinderGeometry(0.72, 1, 1, 9), pe: new THREE.CircleGeometry(1, 14), placa: new THREE.BoxGeometry(1, 0.12, 1) }), [raio]);
  const itens = React.useMemo(() => { const r = mul(seed * 131 + tema.length); return Array.from({ length: 40 }, () => ({ x: (r() - 0.5) * 60, z: -4 - r() * 44, s: 0.25 + r() * 0.9, a: r() * 6, k: r() })); }, [seed, tema]);
  const no = (x: number, z: number, dy = 0): Vec3 => [x, ySolo(x, z, raio) + dy, z];
  return (
    <group>
      <Solido geo={g.bola} cor="#FFFFFF" mapa={texSolo(tema)} contorno={0.12} radial pos={[0, -raio, 0]} rot={[Math.PI / 2, 0, 0.4]} />
      {itens.map((it, i) => {
        if (Math.abs(it.x) < 2.2 && it.z > -9) return null;
        if (tema === "lua") return i % 3 === 0 ? <Solido key={i} geo={g.borda} cor={c.mancha} contorno={0.05} pos={no(it.x, it.z, 0.02)} rot={[Math.PI / 2, 0, 0]} esc={[1.2 + it.s * 2.4, 1.2 + it.s * 2.4, 0.9]} /> : <Solido key={i} geo={g.pedra} cor={c.pedra} contorno={0.04} pos={no(it.x, it.z, it.s * 0.25)} rot={[it.a, it.a * 2, 0]} esc={it.s * 0.7} />;
        if (tema === "marte") return i % 9 === 0 ? <Solido key={i} geo={g.mesa} cor={c.pedra} contorno={0.08} pos={no(it.x * 1.3, -34 - it.k * 14, 1.6 + it.s)} esc={[4 + it.s * 4, 3.4 + it.s * 2.4, 4 + it.s * 3]} /> : i % 3 === 0 ? <Solido key={i} geo={g.duna} cor={N.ferrugemL} contorno={0.05} pos={no(it.x, it.z, -0.15)} esc={[3 + it.s * 4, 0.5 + it.s * 0.5, 1.6 + it.s * 2]} /> : <Solido key={i} geo={g.pedra} cor={c.pedra} contorno={0.035} pos={no(it.x, it.z, it.s * 0.2)} rot={[it.a, it.a * 2, 0]} esc={it.s * 0.55} />;
        return i % 2 === 0 ? <Solido key={i} geo={g.placa} cor={c.mancha} contorno={0.04} pos={no(it.x, it.z, 0.03)} rot={[0, it.a, 0]} esc={[2 + it.s * 3, 1 + it.s, 1.6 + it.s * 2.4]} /> : <Solido key={i} geo={g.pedra} cor={c.pedra} contorno={0.04} pos={no(it.x, it.z, it.s * 0.2)} rot={[it.a, it.a * 2, 0]} esc={it.s * 0.6} />;
      })}
      {Array.from({ length: pegadas }, (_, k) => { const z = 4.2 - k * 0.62, x = (k % 2 ? 0.2 : -0.2) + 0.9; return <Solido key={`p${k}`} geo={g.pe} cor={N.ferrugemS} basico pos={[x, ySolo(x, z, raio) + 0.03, z]} rot={[-Math.PI / 2, 0, 0]} esc={[0.13, 0.24, 1]} sombra={false} />; })}
    </group>
  );
};

/** campo de nuvens sem chão (Júpiter): bolhas achatadas num cilindro em volta da origem; `queda` desloca tudo para
 *  cima (em laço), então quem cai fica parado no centro. Três tons + casca escura (contorno). */
export const NuvensNanquim: React.FC<{ queda?: number; n?: number; raio?: number; altura?: number; cores: [string, string, string]; furo?: number; tamanho?: number; seed?: number; corContorno?: string }> = ({ queda = 0, n = 150, raio = 46, altura = 110, cores, furo = 5, tamanho = 1, seed = 9, corContorno = N.tinta }) => {
  const nuvens = React.useMemo(() => { const r = mul(seed * 7919); return Array.from({ length: n }, (_, i) => { const a = r() * Math.PI * 2, d = furo + (raio - furo) * Math.sqrt(r()); return { x: Math.cos(a) * d, z: Math.sin(a) * d, y: r() * altura, s: 2.2 + r() * 5.5, e: 0.28 + r() * 0.22, a: r() * 6, tom: i % 3 }; }); }, [n, raio, altura, furo, seed]);
  const geo = React.useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  const refs = [React.useRef<THREE.InstancedMesh>(null), React.useRef<THREE.InstancedMesh>(null), React.useRef<THREE.InstancedMesh>(null)], casca = React.useRef<THREE.InstancedMesh>(null);
  const porTom = React.useMemo(() => [0, 1, 2].map((t) => nuvens.filter((x) => x.tom === t)), [nuvens]);
  React.useLayoutEffect(() => {
    const o = new THREE.Object3D(); let j = 0;
    porTom.forEach((lista, t) => {
      lista.forEach((c, i) => {
        const y = ((((c.y + queda) % altura) + altura) % altura) - altura / 2;
        o.position.set(c.x, y, c.z); o.rotation.set(0, c.a, 0); o.scale.set(c.s * tamanho * 1.7, c.s * tamanho * c.e, c.s * tamanho); o.updateMatrix(); refs[t].current?.setMatrixAt(i, o.matrix);
        o.scale.set(c.s * tamanho * 1.7 + 0.22, c.s * tamanho * c.e + 0.22, c.s * tamanho + 0.22); o.updateMatrix(); casca.current?.setMatrixAt(j++, o.matrix);
      });
      const m = refs[t].current; if (m) m.instanceMatrix.needsUpdate = true;
    });
    if (casca.current) casca.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={casca} args={[geo, undefined, nuvens.length]} frustumCulled={false}><meshBasicMaterial color={corContorno} side={THREE.BackSide} /></instancedMesh>
      {porTom.map((lista, t) => <instancedMesh key={`${t}-${lista.length}`} ref={refs[t]} args={[geo, undefined, lista.length]} frustumCulled={false}><meshToonMaterial color={cores[t]} gradientMap={gradiente()} /></instancedMesh>)}
    </group>
  );
};

/** barra de chumbo que vira poça: `derrete` 0 (barra) → 1 (poça) */
export const ChumboNanquim: React.FC<{ derrete?: number; pos?: Vec3; esc?: number }> = ({ derrete = 0, pos = [0, 0, 0], esc = 1 }) => {
  const g = React.useMemo(() => ({ barra: new THREE.BoxGeometry(1.7, 0.5, 0.62), poca: new THREE.CylinderGeometry(1, 1.06, 0.07, 36), brilho: new THREE.TorusGeometry(0.62, 0.035, 6, 30) }), []);
  const d = Math.min(1, Math.max(0, derrete)), casca = React.useMemo(() => matContorno(0.03), []);
  return (
    <group position={pos} scale={esc}>
      {d < 0.98 ? <Solido geo={g.barra} cor="#A39A86" contorno={0.035} pos={[0, 0.25 * (1 - d) + 0.03, 0]} esc={[1 + 0.5 * d, Math.max(0.04, 1 - d), 1 + 0.9 * d]} /> : null}
      <group position={[0, 0.035, 0]} scale={[0.4 + 2.3 * d, 1, 0.3 + 1.7 * d]}><mesh geometry={g.poca}><meshToonMaterial color="#C9C2B0" gradientMap={gradiente()} /></mesh><mesh geometry={g.poca} material={casca} /></group>
      {d > 0.3 ? <Solido geo={g.brilho} cor={N.papelL} basico pos={[-0.3 * d, 0.09, 0.2 * d]} rot={[Math.PI / 2, 0, 0]} esc={[1.2 * d, 0.8 * d, 1]} sombra={false} /> : null}
    </group>
  );
};
