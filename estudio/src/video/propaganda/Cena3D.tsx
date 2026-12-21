// Cena 3D do anúncio: um ThreeCanvas com os dois conjuntos (S = sala, F = fábrica) em lugares diferentes do mundo,
// o palco dos Shorts (renderizado em textura para TV, celular, quadros da fábrica) e o portal (a fábrica vista pela
// tela do celular/da TV em coordenada de tela). Render manual por quadro (useFrame com prioridade 1): texturas das
// telas -> portal (se preciso) -> cena principal com bloom. Tudo função do quadro.
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { PALETA, caixaRedonda, matBrilho, rng, texGlow, texTexto } from "../../../kit/propaganda-fabrica/base";
import { criaSala, TV } from "../../../kit/propaganda-fabrica/sala";
import { criaPalco, FUNDOS, N_SHORTS } from "../../../kit/propaganda-fabrica/palco";
import { CEL, criaCelular, criaIcones } from "../../../kit/propaganda-fabrica/celular";
import { BANCADA, ESTEIRA, QUADROS_X, criaCartao, criaEtiqueta, criaFabrica, iconesCartoes } from "../../../kit/propaganda-fabrica/fabrica";
import type { MatTela } from "../../../kit/propaganda-fabrica/telas";
import {
  CORTES, F_CARTAO, HIP_SOFA, OFFSET, Q_MERGULHO, X_CARTAO, X_TAG, Y_CARTAO, camFab, camera, celular, chega, clamp, D_MUNDO, EASE_OBJ, fabrica, lerp, montaCamera,
  palito, planoDe, PLANOS, posCartao, posPlaca, posTag, smooth, tagQueda, tauDe, telaCel, telaTV,
} from "./linha";

const RT = (w: number, h: number, samples = 4) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, colorSpace: THREE.NoColorSpace });
const corShort = (id: number) => { const k = ((id % N_SHORTS) + N_SHORTS) % N_SHORTS; return [new THREE.Color(FUNDOS[k][0]), new THREE.Color(FUNDOS[k][1])]; };

const criaMundo = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cena = new THREE.Scene();
  cena.environment = env;
  cena.background = new THREE.Color(PALETA.noite);
  const sala = criaSala();
  const gS = new THREE.Group();
  gS.position.set(...OFFSET.S);
  gS.add(sala.grupo);
  const fab = criaFabrica();
  const gF = new THREE.Group();
  gF.position.set(...OFFSET.F);
  gF.add(fab.grupo);
  cena.add(gS, gF);
  const palco = criaPalco(env);

  // celular + ícones de S03
  const cel = criaCelular();
  gS.add(cel.grupo);
  const icones = criaIcones();
  icones.forEach((i) => gS.add(i));
  // sombra de contato do Palito (elipse escura a 30%)
  const mkSombra = () => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), new THREE.MeshBasicMaterial({ map: texGlow(), color: "#000000", transparent: true, opacity: 0.0, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    return m;
  };
  const sombraS = mkSombra();
  gS.add(sombraS);
  const sombraF = mkSombra();
  gF.add(sombraF);
  // luz da TV "no" Palito: um brilho suave atrás dele no sofá
  // ---- fábrica: placa do nome, cartões, etiqueta, folhas, Short que sai do cartão 3, partículas douradas
  const placaTx = texTexto(["FÁBRICA DE VÍDEOS", "CURTOS COM IA"], { cor: "#FFFFFF", tam: 150, larg: 1400, alt: 400 });
  const placa = new THREE.Group();
  const placaVidro = new THREE.Mesh(caixaRedonda(2.3, 0.68, 0.05, 0.07), new THREE.MeshPhysicalMaterial({ color: "#0D1638", roughness: 0.25, metalness: 0.2, transparent: true, opacity: 0.88, clearcoat: 1 }));
  const placaBorda = new THREE.Mesh(caixaRedonda(2.34, 0.72, 0.03, 0.08), matBrilho(PALETA.ciano, 1.7));
  placaBorda.position.z = -0.012;
  const placaTexto = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.6), new THREE.MeshBasicMaterial({ map: placaTx.tex, color: new THREE.Color(0.86, 0.9, 0.93), transparent: true, depthWrite: false }));
  placaTexto.position.z = 0.03;
  placaTexto.renderOrder = 3;
  const placaBrilho = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.62), new THREE.MeshBasicMaterial({ color: new THREE.Color(PALETA.ciano).multiplyScalar(0.9), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  placaBrilho.position.z = 0.035;
  placaBrilho.rotation.z = -0.2;
  placa.add(placaBorda, placaVidro, placaTexto, placaBrilho);
  gF.add(placa);
  const TXT_C: [string[], string, string][] = [
    [["PASSO A PASSO", "COMPLETO"], "#FFFFFF", PALETA.ciano],
    [["PROMPTS", "PRONTOS"], "#FFFFFF", PALETA.ciano],
    [["SEU PRIMEIRO", "VÍDEO DO ZERO"], "#FFFFFF", PALETA.ciano],
    [["ATÉ COM VOZ", "GRATUITA"], PALETA.menta, PALETA.menta],
  ];
  const icC = iconesCartoes();
  const cartoes = TXT_C.map(([l, cor, borda], i) => {
    const tx = texTexto(l, { cor, tam: 118, larg: 900, alt: 540 });
    const c = criaCartao(tx.tex, icC[i], borda);
    gF.add(c);
    return c;
  });
  const tagTx = texTexto(["R$ 27"], { cor: PALETA.noite, tam: 300, larg: 1000, alt: 500 });
  const tag = criaEtiqueta(tagTx.tex);
  gF.add(tag);
  const folhas = [0, 1, 2].map((i) => {
    const f = new THREE.Group();
    const p = new THREE.Mesh(caixaRedonda(0.2, 0.26, 0.01, 0.015), new THREE.MeshPhysicalMaterial({ color: "#F6F2EA", emissive: new THREE.Color("#F6F2EA"), emissiveIntensity: 0.25, roughness: 0.6 }));
    f.add(p);
    for (let k = 0; k < 5; k++) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(k === 0 ? 0.1 : 0.14 - (k % 2) * 0.03, 0.012, 0.002), new THREE.MeshBasicMaterial({ color: k === 0 ? PALETA.ciano : "#5A6480" }));
      l.position.set(-0.01 - (k % 2) * 0.012, 0.08 - k * 0.04, 0.007);
      f.add(l);
    }
    f.userData.i = i;
    gF.add(f);
    return f;
  });
  const shortSai = new THREE.Group();
  const ssMat = (fab.quadros[0].userData.mat as MatTela).clone();
  const ssTela = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.39), ssMat);
  const ssMold = new THREE.Mesh(caixaRedonda(0.245, 0.415, 0.02, 0.02), new THREE.MeshPhysicalMaterial({ color: "#0C1026", metalness: 0.5 }));
  ssMold.position.z = -0.012;
  const ssHalo = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshBasicMaterial({ map: texGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color("#7B5CFF").multiplyScalar(0.6), toneMapped: false }));
  ssHalo.position.z = -0.03;
  shortSai.add(ssHalo, ssMold, ssTela);
  gF.add(shortSai);
  const NO = 60;
  const ouro = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(PALETA.dourado).multiplyScalar(1.3), toneMapped: false }), NO);
  gF.add(ouro);
  const semO = Array.from({ length: NO }, (_, i) => { const r = rng(7000 + i); return { x: (r() - 0.5) * 1.6, z: (r() - 0.5) * 0.6, f: r(), s: 0.02 + r() * 0.03, w: r() * 6 }; });

  // texturas das telas
  const rt = {
    tvA: RT(360, 640), tvB: RT(360, 640), celA: RT(360, 640), celB: RT(360, 640),
    q: [RT(256, 456), RT(256, 456), RT(256, 456)], pronto: RT(256, 456), ss: RT(256, 456),
    portal: RT(1080, 1920),
  };
  return { cena, env, sala, fab, gS, gF, palco, cel, icones, sombraS, sombraF, placa, placaBrilho, placaVidro, cartoes, tag, folhas, shortSai, ssMat, ouro, semO, rt };
};
type Mundo = ReturnType<typeof criaMundo>;

const M4 = new THREE.Matrix4();
const QT = new THREE.Quaternion();
const PV = new THREE.Vector3();
const SV = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

const rendShort = (gl: THREE.WebGLRenderer, m: Mundo, alvo: THREE.WebGLRenderTarget, id: number, t: number, giro = 0) => {
  m.palco.aplica(id, t, giro);
  gl.setRenderTarget(alvo);
  gl.clear();
  gl.render(m.palco.cena, m.palco.cam);
};
const ligaTela = (mt: MatTela, a: THREE.Texture, b: THREE.Texture, s: number, t: number, idA: number, idB: number) => {
  mt.uniforms.uA.value = a;
  mt.uniforms.uB.value = b;
  mt.uniforms.uS.value = s;
  mt.uniforms.uT.value = t;
  const [ca, cb] = corShort(s > 0.5 ? idB : idA);
  mt.uniforms.uFundoA.value.copy(ca);
  mt.uniforms.uFundoB.value.copy(cb);
};

/** aplica o quadro f em tudo e renderiza */
const quadro = (gl: THREE.WebGLRenderer, m: Mundo, f: number, cam: THREE.PerspectiveCamera, comp: EffectComposer, camPortal: THREE.PerspectiveCamera) => {
  const c = camera(f);
  const pl = PLANOS[planoDe(f)].id;
  const tau = tauDe(f);
  montaCamera(c, cam);
  const salaVisivel = c.conj === "S";
  const portalCel = f >= 613 && f < Q_MERGULHO + 1;
  const tv = telaTV(f);
  const portalTV = tv.portal > 0 && c.conj === "S";
  const precisaFab = c.conj === "F" || portalCel || portalTV;

  // ---------------------------------------------------------------- sala
  if (salaVisivel) {
    // TV
    rendShort(gl, m, m.rt.tvA, tv.a, tv.t);
    if (tv.s > 0) rendShort(gl, m, m.rt.tvB, tv.b, tv.t);
    const mt = m.sala.matTV;
    ligaTela(mt, m.rt.tvA.texture, m.rt.tvB.texture, tv.s, tv.t, tv.a, tv.b);
    mt.uniforms.uLikes.value = tv.likes;
    mt.uniforms.uSeta.value = tv.seta;
    mt.uniforms.uPulso.value = tv.pulso;
    mt.uniforms.uBri.value = 0.62;
    mt.uniforms.uPortalK.value = portalTV ? 1 : 0;
    mt.uniforms.uSwipe.value = tv.swipe;
    mt.uniforms.uPortal.value = m.rt.portal.texture;
    // luz da tela no sofá e no Palito (cor do Short; ciano quando mostra a fábrica)
    const [ca, cb] = corShort(tv.s > 0.5 ? tv.b : tv.a);
    const corL = ca.clone().lerp(cb, 0.5).lerp(new THREE.Color("#9FB0FF"), 0.45);
    if (portalTV) corL.lerp(new THREE.Color(PALETA.ciano), 0.6 * (1 - tv.swipe));
    m.sala.luzTV.color.copy(corL);
    m.sala.luzTV.intensity = 7;
    (m.sala.halo.material as THREE.MeshBasicMaterial).color.copy(corL).multiplyScalar(0.3);
    (m.sala.reflexo.material as THREE.MeshBasicMaterial).color.copy(corL).multiplyScalar(0.2);
    const leva = smooth(48, 58, f) * (1 - smooth(96, 130, f));
    m.sala.particulas(tau, leva, 1);
    // celular
    const ce = celular(f);
    m.cel.grupo.visible = ce.visivel;
    if (ce.visivel) {
      const tc = telaCel(f);
      m.cel.grupo.position.set(...ce.pos);
      const n = new THREE.Vector3(...ce.normal);
      m.cel.grupo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
      m.cel.grupo.scale.setScalar(Math.max(1e-3, ce.escala));
      if (!portalCel) {
        rendShort(gl, m, m.rt.celA, tc.a, tc.t);
        if (tc.s > 0) rendShort(gl, m, m.rt.celB, tc.b, tc.t);
      }
      ligaTela(m.cel.mat, m.rt.celA.texture, m.rt.celB.texture, tc.s, tc.t, tc.a, tc.b);
      m.cel.mat.uniforms.uLikes.value = tc.likes;
      m.cel.mat.uniforms.uPulso.value = tc.pulso;
      m.cel.mat.uniforms.uBri.value = 0.62;
      m.cel.mat.uniforms.uPortalK.value = portalCel ? 1 : 0;
      m.cel.mat.uniforms.uSwipe.value = 0;
      m.cel.mat.uniforms.uPortal.value = m.rt.portal.texture;
    }
    // ícones de S03: saem da tela e giram em volta do Palito (a frente da órbita passa acima da cabeça)
    const entradas = [370, 407, 440, 485];
    const cab = new THREE.Vector3(HIP_SOFA[0], HIP_SOFA[1] + 0.34, HIP_SOFA[2]);
    m.icones.forEach((ic, i) => {
      const vis = pl === "S03";
      ic.visible = vis && f >= entradas[i];
      if (!ic.visible) return;
      const k = EASE_OBJ(clamp((f - entradas[i]) / 22));
      const emb = smooth(515, 545, f);
      const w = (2 * Math.PI) / 177 * (1 + 1.2 * emb);
      const th = i * (Math.PI / 2) * (1 - 0.75 * emb) + (f - 370) * w - 0.6;
      const R = lerp(0.5, 0.3, emb);
      const frente = Math.cos(th - (-0.6));
      const orb = new THREE.Vector3(cab.x + R * Math.sin(th), cab.y + 0.16 + 0.2 * frente + 0.04 * Math.sin(f * 0.11 + i), cab.z + R * Math.cos(th));
      const saida = new THREE.Vector3(...ce.pos);
      ic.position.copy(saida.lerp(orb, k));
      ic.scale.setScalar(lerp(0.3, 1.25, k));
      ic.rotation.set(0.4 * Math.sin(f * 0.05 + i), f * 0.06 + i, 0.3 * Math.sin(f * 0.04 + i * 2));
    });
  }
  // sombra do Palito
  const pe = palito(f);
  m.sombraS.visible = salaVisivel && pe.conj === "S";
  if (m.sombraS.visible) {
    m.sombraS.position.set(pe.hip[0] + 0.06, 0.585, pe.hip[2] - 0.02);
    m.sombraS.scale.set(0.62, 0.42, 1);
    (m.sombraS.material as THREE.MeshBasicMaterial).opacity = 0.42;
  }
  m.sombraF.visible = pe.conj === "F" && pe.visivel;
  if (m.sombraF.visible) {
    m.sombraF.position.set(pe.hip[0], BANCADA.y + 0.002, pe.hip[2]);
    m.sombraF.scale.set(0.34, 0.16, 1);
    (m.sombraF.material as THREE.MeshBasicMaterial).opacity = 0.42;
  }

  // ---------------------------------------------------------------- fábrica
  if (precisaFab) {
    const fb = fabrica(f);
    const F = m.fab;
    const camF = c.conj === "F" ? cam : montaCamera(camFab(f), camPortal);
    F.ambiente(fb.tau, camF.quaternion);
    // filetes e luz ciano acendem em 11,10 s
    F.filetes.children.forEach((ch) => { ((ch as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(PALETA.ciano).multiplyScalar(0.25 + 1.9 * fb.bancada); });
    F.luzC.intensity = 0.6 + 4 * fb.bancada;
    (F.brilhoBanc.material as THREE.MeshBasicMaterial).color.set(PALETA.ciano).multiplyScalar(0.03 + 0.17 * fb.bancada);
    F.matPrompt.uniforms.uK.value = fb.prompt;
    F.matPrompt.uniforms.uLinhas.value = fb.linhas;
    F.matPrompt.uniforms.uT.value = fb.tau / 60;
    F.matPrompt.uniforms.uBri.value = 0.5 + 0.6 * fb.bancada;
    // quadros verticais voando até o encaixe
    const idsQ = [1, 2, 4];
    F.quadros.forEach((qd, i) => {
      const k = fb.quadros[i];
      qd.visible = k > 0.001;
      const fim = new THREE.Vector3(QUADROS_X[i], BANCADA.y + 0.29, -0.06);
      const ini = new THREE.Vector3(QUADROS_X[i] - 1.2 + i * 0.9, 2.9, 1.6);
      qd.position.copy(ini.lerp(fim, Math.min(1, k)));
      qd.position.y += (k > 1 ? (k - 1) * 0.5 : 0);
      qd.rotation.set(0, (1 - Math.min(1, k)) * Math.PI * 1.5, (1 - Math.min(1, k)) * 0.6);
      if (qd.visible) {
        rendShort(gl, m, m.rt.q[i], idsQ[i], fb.tau / 60 + i * 1.3);
        const mt = qd.userData.mat as MatTela;
        ligaTela(mt, m.rt.q[i].texture, m.rt.q[i].texture, 0, fb.tau / 60, idsQ[i], idsQ[i]);
        mt.uniforms.uLikes.value = 0.5;
        mt.uniforms.uBri.value = 0.78;
      }
    });
    F.legendas.position.set(0.1, BANCADA.y + 0.03, 0.3);
    F.legendas.children.forEach((b, i) => {
      const k = Math.min(1, fb.legendas[i]);
      b.visible = k > 0.001;
      b.userData.x0 ??= b.position.x;
      b.position.set(b.userData.x0 as number, (1 - k) * 1.4, (1 - k) * 0.9);
      b.rotation.set(-Math.PI / 2 + (1 - k) * 1.2, 0, (1 - k) * 0.8);
    });
    F.aplicaOnda(0.15, BANCADA.y + 0.005, 0.3, Math.min(1, fb.onda), fb.tau, fb.ondaPulso);
    F.onda.visible = fb.onda > 0.001;
    [F.sfx, F.sfx2].forEach((s, j) => {
      const k = Math.min(1, fb.sfx);
      s.visible = k > 0.001;
      s.position.set(j ? 1.35 : 1.62, BANCADA.y + 0.01, j ? 0.05 : 0.3);
      s.children.forEach((r, i) => {
        const u = (((fb.tau / 45 + i / 3 + j * 0.5) % 1) + 1) % 1;
        r.scale.setScalar(k * (0.6 + 0.9 * u));
        ((r as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = k * (1 - u);
      });
    });
    const km = Math.min(1, fb.musica);
    F.musica.visible = km > 0.001;
    F.musica.position.set(-0.55, BANCADA.y + 0.02 + (1 - km) * 1.2, 0.12 + (1 - km) * 0.8);
    F.musica.rotation.set(-Math.PI / 2 + (1 - km) * 1.0, 0, 0);
    // Short pronto na esteira
    F.pronto.visible = fb.pronto > 0.001 || f >= 910;
    const zp = lerp(ESTEIRA.z0 + 0.3, ESTEIRA.z1 - 0.35, fb.pronto);
    F.pronto.position.set(ESTEIRA.x, ESTEIRA.y + 0.05 + 0.31, f >= 910 ? ESTEIRA.z1 - 0.35 : zp);
    F.pronto.rotation.y = -0.35;
    if (F.pronto.visible) {
      rendShort(gl, m, m.rt.pronto, 5, fb.tau / 60);
      ligaTela(F.prMat, m.rt.pronto.texture, m.rt.pronto.texture, 0, fb.tau / 60, 5, 5);
      F.prMat.uniforms.uBri.value = 0.85;
    }
    // placa do nome (S05)
    m.placa.visible = fb.placa > 0.001 && fb.placaSai < 0.999 && pl === "S05";
    const pp = posPlaca(f);
    m.placa.position.set(...pp.p);
    m.placa.scale.setScalar(Math.max(1e-3, pp.esc));
    (m.placaVidro.material as THREE.MeshPhysicalMaterial).opacity = 0.88;
    (m.placaBrilho.material as THREE.MeshBasicMaterial).opacity = fb.placaBrilho;
    m.placaBrilho.position.x = lerp(-1.1, 1.1, smooth(954, 1000, f));
    // cartões
    m.cartoes.forEach((ct, i) => {
      const k = fb.cartoes[i];
      ct.visible = k > 0.001 && (pl === "S05" || pl === "S06" || pl === "S07");
      if (!ct.visible) return;
      const pc = posCartao(i, f);
      ct.position.set(...pc.p);
      ct.rotation.set(...pc.rot);
      ct.scale.setScalar(pc.esc);
      const dest = pc.dest;
      const ud = ct.userData as { borda: THREE.Mesh; icone: THREE.Object3D };
      (ud.borda.material as THREE.MeshBasicMaterial).opacity = (dest || fb.alinha > 0.5 ? 1 : 0.55) * lerp(1, 0.6, fb.recuam);
      ud.icone.rotation.y = 0.5 * Math.sin((2 * Math.PI * fb.tau) / 118 + i);
      if (i === 0) {
        const ch = ud.icone.userData.check as THREE.Object3D;
        ch.scale.setScalar(Math.max(1e-3, fb.check));
      }
      if (i === 3) {
        const ondas = ud.icone.userData.ondas as THREE.Mesh[];
        ondas.forEach((o, j) => { o.scale.setScalar(1 + 0.35 * fb.micPulso * (1 + (j >> 1))); (o.material as THREE.MeshBasicMaterial).opacity = 0.5 + 0.5 * (fb.micPulso > 0 ? fb.micPulso : 0.6); });
      }
    });
    // folhas de prompt ao lado do cartão 2
    m.folhas.forEach((fo, i) => {
      const k = Math.min(1, fb.folhas[i]);
      fo.visible = k > 0.001 && pl === "S05" && fb.alinha < 0.98;
      const alvo = new THREE.Vector3(X_CARTAO[1] + 0.46, BANCADA.y + 0.02 + i * 0.016, 0.42);
      const ini = new THREE.Vector3(X_CARTAO[1] + 0.2, Y_CARTAO + 0.25, 0.3);
      fo.position.copy(ini.lerp(alvo, k));
      fo.rotation.set(-Math.PI / 2 * k, 0, (i - 1) * 0.18 + (1 - k) * 1.5);
      fo.scale.setScalar(1 - fb.alinha);
    });
    // Short que sai do cartão 3
    m.shortSai.visible = fb.shortSai > 0.001 && pl === "S05" && fb.alinha < 0.98;
    if (m.shortSai.visible) {
      const base = m.cartoes[2].position;
      m.shortSai.position.set(base.x + 0.32 * fb.shortSai, base.y + 0.2 + 0.55 * fb.shortSai, base.z + 0.15);
      m.shortSai.rotation.set(0, -0.25 * fb.shortSai, 0.1 * (1 - fb.shortSai));
      m.shortSai.scale.setScalar(Math.max(1e-3, fb.shortSai * (1 - fb.alinha)));
      rendShort(gl, m, m.rt.ss, 0, fb.tau / 60 + 2);
      ligaTela(m.ssMat, m.rt.ss.texture, m.rt.ss.texture, 0, fb.tau / 60, 0, 0);
      m.ssMat.uniforms.uBri.value = 0.85;
    }
    // etiqueta de preço
    const tq = tagQueda(f);
    const pt = posTag(f);
    m.tag.visible = pt.visivel && (pl === "S06" || pl === "S07");
    m.tag.position.set(...pt.p);
    m.tag.rotation.set(...pt.rot);
    m.tag.scale.setScalar(pt.esc);
    void tq;
    const ud = m.tag.userData as { ouro: THREE.MeshPhysicalMaterial; faixa: THREE.Mesh; W: number };
    (ud.faixa.material as THREE.MeshBasicMaterial).opacity = fb.tagBrilho;
    ud.faixa.position.x = lerp(-0.45, 0.6, smooth(1494, 1530, f));
    // na queda (alto, a luz principal reflete direto na câmera) o ouro fica fosco; o brilho metálico sobe em 10 quadros ao
    // assentar (sem flash: luz entra em rampa)
    const kBrilho = smooth(1451, 1461, f);
    ud.ouro.metalness = lerp(0.0, 0.85, kBrilho);
    ud.ouro.roughness = lerp(0.55, 0.22, kBrilho);
    ud.ouro.clearcoat = kBrilho;
    ud.ouro.envMapIntensity = lerp(0.4, 1, kBrilho);
    ud.ouro.emissiveIntensity = 0.25 + 0.35 * fb.tagBrilho + 0.08 * Math.sin((2 * Math.PI * fb.tau) / 59);
    // partículas douradas
    m.ouro.visible = fb.ouro > 0 && (pl === "S06" || pl === "S07");
    if (m.ouro.visible) {
      m.semO.forEach((o, i) => {
        const u = (((fb.ouro * 1.2 + o.f) % 1) + 1) % 1;
        const s = o.s * Math.sin(Math.PI * u) * clamp(fb.ouro * 6);
        PV.set(X_TAG + o.x + 0.05 * Math.sin(u * 9 + o.w), BANCADA.y + 0.1 + u * 1.3, 0.45 + o.z);
        SV.set(s, s, s);
        M4.compose(PV, camF.quaternion, SV);
        m.ouro.setMatrixAt(i, M4);
      });
      m.ouro.instanceMatrix.needsUpdate = true;
    }
  }

  // ---------------------------------------------------------------- portal (a fábrica vista pela tela)
  const s = m.cena;
  if (portalCel || portalTV) {
    m.gS.visible = false;
    m.gF.visible = true;
    s.environmentIntensity = 0.55;
    camPortal.aspect = 1080 / 1920;
    montaCamera(camFab(f), camPortal);
    camPortal.fov = cam.fov;
    camPortal.updateProjectionMatrix();
    gl.setRenderTarget(m.rt.portal);
    gl.clear();
    gl.render(s, camPortal);
    m.sala.matTV.uniforms.uRes.value.set(1080, 1920);
    m.cel.mat.uniforms.uRes.value.set(1080, 1920);
  }
  // ---------------------------------------------------------------- cena principal
  gl.setRenderTarget(null);
  m.gS.visible = salaVisivel;
  m.gF.visible = !salaVisivel;
  s.environmentIntensity = salaVisivel ? 0.22 : 0.55;
  comp.render();
};

export const Cena3D: React.FC<{ f: number }> = ({ f }) => {
  const { gl, camera: cam0 } = useThree();
  const fRef = useRef(f);
  fRef.current = f;
  const m = useMemo(() => criaMundo(gl), [gl]);
  const camPortal = useMemo(() => new THREE.PerspectiveCamera(40, 1080 / 1920, 0.02, 400), []);
  const comp = useMemo(() => {
    const alvo = RT(1080, 1920, 4);
    const c = new EffectComposer(gl, alvo);
    c.setPixelRatio(1);
    c.setSize(1080, 1920);
    c.addPass(new RenderPass(m.cena, cam0));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(540, 960), 0.4, 0.45, 0.95));
    c.addPass(new OutputPass());
    return c;
  }, [gl, m, cam0]);
  useFrame(() => {
    quadro(gl, m, fRef.current, cam0 as THREE.PerspectiveCamera, comp, camPortal);
  }, 1);
  return null;
};

void CORTES; void F_CARTAO; void D_MUNDO; void chega; void UP; void QT; void CEL; void TV;
