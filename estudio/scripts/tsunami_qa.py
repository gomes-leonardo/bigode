#!/usr/bin/env python3
"""QA do Short tsunami-alternativas (renderizado sem a voz): ffprobe, loop, freezedetect, cortes, flash, densidade,
áudio do mp4 e versão TikTok. Tudo medido no arquivo entregue, nada no código da cena.

uso: python3 scripts/tsunami_qa.py <stem.mp4> <tiktok.mp4 ou -> <pasta>
Escreve qa.txt, cortes.txt e eventos-por-janela.txt na pasta.

Medidas (em 0-255, quadros reduzidos para 216x384 por média de área):
- MAE = média do |R,G,B(a) - R,G,B(b)|. Vizinho = MAE(q-1, q).
- Corte = MAE(q-1, q) >= max(10, 5 x mediana dos vizinhos) E mudança de histograma de luma (32 faixas,
  metade da distância L1) >= 0,10, procurado a +-6 quadros do corte pedido.
- Flash = luma média sobe (ou desce) >= 25 e volta >= 25 dentro de 8 quadros; ou a imagem muda >= 25 de MAE
  e volta a menos de 12,5 do quadro de partida dentro de 8 quadros.
- Evento grande = pico local (scipy find_peaks: altura >= 0,15, distância >= 6 quadros, proeminência >= 0,03) da
  fração das 60 células (grade 6 colunas x 10 linhas) cuja luma média mudou >= 10 em 6 quadros, amostrada a
  cada 2 quadros, com a volta do loop (o quadro antes do 0 é o 3989).
"""
import json
import re
import subprocess
import sys

import numpy as np
from scipy.signal import find_peaks

FPS, N, W, H = 60, 3990, 216, 384
CORTES = [193, 362, 542, 652, 778, 886, 1017, 1124, 1313, 1470, 1585, 1694, 1792, 1901, 2097, 2197, 2353, 2474, 2573, 2698, 2800, 2916, 3045, 3152, 3328, 3525, 3667, 3772, 3880]
NOMES = ["S01", "S02", "S03", "S05", "S06", "S07", "S08", "S09", "S10", "S11", "S12", "S13", "S14", "S15", "S16", "S17", "S18", "S19", "S20", "S20B", "S21", "S22", "S23", "S24", "S25", "S26", "S27", "S28", "S29", "S30"]
TRANS = [(m[0], int(m[1]), int(m[2])) for m in re.findall(r'id: "(T\d+B?)", ini: (\d+), fim: (\d+)', open(__import__("os").path.join(__import__("os").path.dirname(__file__), "../src/video/tsunami-alternativas/linha.ts")).read())]
RASCUNHO = __import__("os").environ.get("RASCUNHO") == "1"


def roda(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def sonda(p):
    r = roda(["ffprobe", "-v", "error", "-count_frames", "-show_entries",
              "stream=codec_type,codec_name,width,height,r_frame_rate,nb_read_frames,pix_fmt,sample_rate,channels,duration,"
              "color_space,color_primaries,color_transfer,color_range",
              "-show_entries", "format=duration,size", "-of", "json", p])
    return json.loads(r.stdout)


def quadros(p):
    # decodifica com a faixa e a matriz marcadas no arquivo, explícitas (não depende do "auto" do ffmpeg)
    r = roda(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
              "stream=pix_fmt,color_range,color_space", "-of", "json", p])
    v = json.loads(r.stdout)["streams"][0]
    faixa = "full" if v.get("color_range") == "pc" or v["pix_fmt"].startswith("yuvj") else "limited"
    matriz = "bt709" if v.get("color_space") == "bt709" else "bt601"
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-map", "0:v:0", "-vf",
                        f"scale=in_range={faixa}:in_color_matrix={matriz},format=rgb24,scale={W}:{H}:flags=area",
                        "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.uint8).reshape(-1, H, W, 3)


def mae(a, b):
    return float(np.abs(a.astype(np.int16) - b.astype(np.int16)).mean())


def luma(q):
    return (q[..., 0] * 0.2126 + q[..., 1] * 0.7152 + q[..., 2] * 0.0722).astype(np.float32)


def tc(q):
    s = q / FPS
    return f"{int(s // 60)}:{s % 60:06.3f}"


def plano(q):
    i = sum(1 for c in CORTES if q >= c)
    return NOMES[i]


def freeze(p):
    r = roda(["ffmpeg", "-v", "info", "-i", p, "-map", "0:v:0", "-vf", "freezedetect=n=-60dB:d=0.5", "-f", "null", "-"])
    ini = re.findall(r"freeze_start: ([\d.]+)", r.stderr)
    dur = re.findall(r"freeze_duration: ([\d.]+)", r.stderr)
    return ini, dur


def loudness(p):
    r = roda(["ffmpeg", "-v", "info", "-i", p, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"])
    resumo = r.stderr[r.stderr.rfind("Summary:"):]
    i = re.search(r"I:\s+(-?[\d.]+) LUFS", resumo)
    tp = re.search(r"Peak:\s+(-?[\d.]+) dBFS", resumo)
    return float(i.group(1)), float(tp.group(1))


def main():
    stem, tiktok, pasta = sys.argv[1], sys.argv[2], sys.argv[3]
    qa = []
    ok_geral = True

    def linha(txt, ok=None):
        nonlocal ok_geral
        ok = None if ok is None else bool(ok)  # numpy.bool_ não passa em "is False"
        if ok is False:
            ok_geral = False
        qa.append(txt + ("" if ok is None else ("  OK" if ok else "  FALHOU")))

    # ffprobe
    s = sonda(stem)
    v = next(x for x in s["streams"] if x["codec_type"] == "video")
    a = next((x for x in s["streams"] if x["codec_type"] == "audio"), None)
    okp = RASCUNHO or v["r_frame_rate"] == "60/1" and int(v["nb_read_frames"]) == N and (v["width"], v["height"]) == (1080, 1920)
    linha(f"ffprobe stem: {v['codec_name']} {v['width']}x{v['height']} {v['pix_fmt']} {v['r_frame_rate']} fps, "
          f"{v['nb_read_frames']} quadros, vídeo {float(v['duration']):.3f} s; áudio "
          + (f"{a['codec_name']} {a['sample_rate']} Hz {a['channels']} canais {float(a['duration']):.3f} s; " if a else "nenhum; ")
          + f"{int(s['format']['size']) / 1e6:.1f} MB", okp and (RASCUNHO or a is not None) and int(s["format"]["size"]) <= 60e6)

    F = quadros(stem)
    assert len(F) == N, len(F)
    viz = np.array([0.0] + [mae(F[q - 1], F[q]) for q in range(1, N)])
    med = float(np.median(viz[1:]))
    Y = np.stack([luma(q) for q in F])
    ym = Y.reshape(N, -1).mean(1)
    hist = np.stack([np.histogram(y, bins=32, range=(0, 256))[0] / y.size for y in Y])
    hc = np.concatenate([[0.0], 0.5 * np.abs(np.diff(hist, axis=0)).sum(1)])

    # loop
    m_loop = mae(F[N - 1], F[0])
    linha(f"loop: MAE(3989, 0) = {m_loop:.2f}; mediana dos vizinhos = {med:.2f}", m_loop <= med)

    # freezedetect
    ini, dur = freeze(stem)
    linha(f"freezedetect n=-60dB d=0.5: {len(ini)} ocorrência(s)" + (f" {list(zip(ini, dur))}" if ini else ""), len(ini) == 0)

    # cortes
    lim = max(10.0, 5 * med)
    cand = [q for q in range(1, N) if viz[q] >= lim and hc[q] >= 0.10]
    lin_c = [f"Cortes secos do Short tsunami-alternativas (primeiro quadro do plano novo, quadro = round(s x 60), 60 fps).",
             f"Detecção no stem entregue: MAE(q-1,q) >= max(10, 5 x mediana {med:.2f}) = {lim:.2f} e mudança de "
             f"histograma de luma >= 0,10 (ou salto isolado, MAE >= 4 x os dois vizinhos), a +-6 quadros do corte.", ""]
    perdidos = 0
    for i, c in enumerate(CORTES):
        perto = [q for q in cand if abs(q - c) <= 6]
        isolado = lambda q: viz[q] >= lim and viz[q] >= 4 * max(viz[q - 1], viz[min(N - 1, q + 1)])
        if not perto:  # corte entre dois quadros de luma parecida: vale o salto isolado (>= 4x os dois vizinhos)
            perto = [q for q in range(max(1, c - 6), min(N, c + 7)) if isolado(q)]
        jan = range(max(1, c - 6), min(N, c + 7))
        qmax = max(jan, key=lambda q: viz[q])
        if perto:
            q = max(perto, key=lambda q: viz[q])
            est = f"detectado no quadro {q} (MAE {viz[q]:.1f}, histograma {hc[q]:.2f})  OK"
        else:
            perdidos += 1
            est = f"NÃO detectado (maior MAE da janela {viz[qmax]:.1f} no quadro {qmax}, histograma {hc[qmax]:.2f})"
        lin_c.append(f"{c:4d}  {tc(c)}  {NOMES[i]} -> {NOMES[i + 1]}  {est}")
    extras = [q for q in cand if all(abs(q - c) > 6 for c in CORTES)]
    def onde(q):
        t = next((t for t in TRANS if t[1] <= q <= t[2]), None)
        return f" dentro de {t[0]} ({t[1]}-{t[2]}), movimento de câmera, não é corte" if t else ""
    lin_c += ["", f"Detecções fora dos cortes pedidos: {len(extras)}"] + [
        f"  {q} {plano(q)} MAE {viz[q]:.1f}, histograma {hc[q]:.2f}{onde(q)}" for q in extras]
    open(f"{pasta}/cortes.txt", "w").write("\n".join(lin_c) + "\n")
    linha(f"cortes: {len(CORTES) - perdidos}/{len(CORTES)} detectados a +-6 quadros; {len(extras)} detecção(ões) fora dos cortes, {sum(1 for q in extras if not onde(q))} fora também das janelas de câmera",
          perdidos == 0 and not any(not onde(q) for q in extras))

    # flash
    flashes = []
    D = {(q, k): mae(F[q], F[k]) for q in range(N - 1) for k in range(q + 1, min(N - 1, q + 8) + 1)}
    for q in range(N - 1):
        fim = min(N - 1, q + 8)
        for k in range(q + 1, fim + 1):
            for sinal in (1, -1):
                if sinal * (ym[k] - ym[q]) >= 25 and any(sinal * (ym[k] - ym[m]) >= 25 for m in range(k + 1, fim + 1)):
                    flashes.append((q, k, "luma"))
            if D[(q, k)] >= 25 and any(D[(q, m)] < 12.5 for m in range(k + 1, fim + 1)):
                flashes.append((q, k, "imagem"))
    linha(f"flash (salto >= 25 que volta em <= 8 quadros): {len(flashes)}" + (f" {flashes[:6]}" if flashes else ""),
          len(flashes) == 0)
    claro = ym / 255 > 0.85
    seq, pior = 0, 0
    for c in claro:
        seq = seq + 1 if c else 0
        pior = max(pior, seq)
    linha(f"tela quase branca (luma média > 0,85): maior sequência {pior} quadros (limite 18); luma média máx. "
          f"{ym.max() / 255:.2f} no quadro {int(ym.argmax())}", pior <= 18)

    # densidade
    gr_y = np.array_split(np.arange(H), 10)
    gr_x = np.array_split(np.arange(W), 6)
    amostras = np.arange(0, N, 2)
    frac, maxc = [], []
    for t in amostras:
        d = np.abs(Y[t] - Y[(t - 6) % N])
        cel = [d[np.ix_(ry, rx)].mean() for ry in gr_y for rx in gr_x]
        frac.append(np.mean(np.array(cel) >= 10))
        e = np.abs(Y[t] - Y[(t - 2) % N])
        maxc.append(max(e[np.ix_(ry, rx)].mean() for ry in gr_y for rx in gr_x))
    frac = np.array(frac)
    M = len(frac)
    triplo = np.concatenate([frac, frac, frac])
    pk, _ = find_peaks(triplo, height=0.15, distance=3, prominence=0.03)
    pk = sorted(set(int(p - M) for p in pk if M <= p < 2 * M))
    tempos = np.array([amostras[p] / FPS for p in pk])
    dur_total = N / FPS
    gaps = np.diff(np.concatenate([tempos, [tempos[0] + dur_total]]))
    pior_gap = float(gaps.max())
    q_gap = int(round(tempos[int(gaps.argmax())] * FPS))
    lin_e = ["Eventos grandes por janela de 10 s (uma linha por segundo de início; com a volta do loop depois de 66,5 s).",
             "Evento = pico local da fração das 60 células (grade 6x10) com luma média mudando >= 10 em 6 quadros, "
             "amostrada a cada 2 quadros; altura >= 15% da tela, picos a >= 6 quadros, proeminência >= 0,03.",
             f"Total no vídeo: {len(pk)} eventos em 66,5 s. Maior intervalo entre eventos: {pior_gap:.2f} s "
             f"(depois do quadro {q_gap}). Meta: >= 15 por janela e intervalo <= 1,2 s; QA: >= 13 e <= 1,6 s.",
             "Intervalos acima de 1,2 s: " + ("; ".join(
                 f"{int(round(tempos[i] * FPS))} a {int(round((tempos[i] + gaps[i]) * FPS)) % N} ({gaps[i]:.2f} s, {plano(int(round(tempos[i] * FPS)))})"
                 for i in range(len(gaps)) if gaps[i] > 1.2) or "nenhum") + ".", ""]
    # métrica do pedido (seção 6.4): maior mudança numa célula, medida a cada 2 quadros
    mx = np.concatenate([maxc] * 3)
    pm, _ = find_peaks(mx, height=15, distance=3)
    pm = np.array(sorted(set(int(p - M) for p in pm if M <= p < 2 * M))) * 2 / FPS
    gm = np.diff(np.concatenate([pm, [pm[0] + dur_total]]))
    mm = min(int((((pm - s) % dur_total) < 10).sum()) for s in range(67))
    linha(f"densidade pela métrica do pedido (maior mudança numa célula 6x10 a cada 2 quadros, pico >= 15 de luma): "
          f"mínimo {mm} eventos por janela de 10 s; maior intervalo {gm.max():.2f} s (depois do quadro {int(round(pm[int(gm.argmax())] * FPS))})", mm >= 13 and gm.max() <= 1.6)
    lin_e.insert(4, f"Métrica do pedido (maior mudança numa célula a cada 2 quadros, pico >= 15): {len(pm)} eventos; mínimo {mm} por janela; maior intervalo {gm.max():.2f} s.")
    minimo = 999
    for s0 in range(67):
        rel = (tempos - s0) % dur_total
        dentro = np.sort(rel[rel < 10])
        n = len(dentro)
        minimo = min(minimo, n)
        bordas = np.concatenate([[0.0], dentro, [10.0]])
        g = float(np.diff(bordas).max())
        lin_e.append(f"{s0:2d} s a {s0 + 10:2d} s: {n:2d} eventos; maior intervalo dentro da janela {g:.2f} s  "
                     f"{'OK' if n >= 13 else 'ABAIXO'}")
    open(f"{pasta}/eventos-por-janela.txt", "w").write("\n".join(lin_e) + "\n")
    linha(f"densidade auxiliar (fração da tela que muda, mais rígida que a do pedido): mínimo {minimo} eventos por janela de 10 s (QA >= 13, meta >= 15); maior intervalo {pior_gap:.2f} s "
          f"(QA <= 1,6, meta <= 1,2)", minimo >= 13 and pior_gap <= 1.6)

    if RASCUNHO:
        print("\n".join(qa)); return
    # áudio do mp4
    i_lufs, tp = loudness(stem)
    linha(f"áudio do stem.mp4 (AAC): {i_lufs:.1f} LUFS integrado, pico verdadeiro {tp:.1f} dBTP (alvo ~-32 LUFS, <= -3 dBTP)",
          -34 <= i_lufs <= -30 and tp <= -3)

    # stems wav (música e SFX separados; a soma é o áudio do mp4)
    import os
    import pyloudnorm as pyln
    import soundfile as sf
    soma = None
    for nome in ("musica", "sfx"):
        x, sr = sf.read(os.path.join(os.path.dirname(stem), f"tsunami-alternativas-{nome}.wav"))
        soma = x if soma is None else soma + x
        lufs = pyln.Meter(sr).integrated_loudness(x)
        pico = 20 * np.log10(np.abs(x).max())
        ok_w = sr == 48000 and x.ndim == 2 and x.shape[1] == 2 and len(x) == 3192000
        if nome == "musica":
            ok_w = ok_w and -40 <= lufs <= -36 and pico <= -30
        linha(f"{nome}.wav: {sr} Hz, {x.shape[1]} canais, {len(x)} amostras = {len(x) / sr:.3f} s; {lufs:.1f} LUFS; "
              f"pico {pico:.1f} dBFS", ok_w)
    lufs_s = pyln.Meter(48000).integrated_loudness(soma)
    linha(f"música + SFX (wav): {lufs_s:.1f} LUFS; o AAC do mp4 mede {i_lufs:.1f} LUFS", abs(lufs_s - i_lufs) < 0.3)

    # TikTok
    if tiktok != "-":
        st = sonda(tiktok)
        vt = next(x for x in st["streams"] if x["codec_type"] == "video")
        at = next((x for x in st["streams"] if x["codec_type"] == "audio"), None)
        okt = vt["r_frame_rate"] == "60/1" and int(vt["nb_read_frames"]) == N and (vt["width"], vt["height"]) == (1080, 1920)
        linha(f"ffprobe TikTok: {vt['codec_name']} {vt['width']}x{vt['height']} {vt['pix_fmt']} {vt['r_frame_rate']} fps, "
              f"{vt['nb_read_frames']} quadros; áudio {at['codec_name']} {float(at['duration']):.3f} s; "
              f"{int(st['format']['size']) / 1e6:.1f} MB", okt and at is not None)
        T = quadros(tiktok)
        dif = np.array([mae(T[q], F[q]) for q in range(N)])
        meio = dif[193:3900]
        linha(f"TikTok x stem fora das janelas (193-3899): MAE médio {meio.mean():.2f}, máx. {meio.max():.2f} "
              f"(quadro {193 + int(meio.argmax())})", meio.max() <= 2.0)
        linha(f"TikTok x stem nas janelas: 0-192 MAE médio {dif[:193].mean():.2f}, 3900-3989 MAE médio {dif[3900:].mean():.2f} "
              f"(diferença esperada: texto nativo e cartão final)")
        i2, tp2 = loudness(tiktok)
        linha(f"áudio do TikTok: {i2:.1f} LUFS, {tp2:.1f} dBTP (o mesmo AAC do stem)", abs(i2 - i_lufs) < 0.15)

    qa.append("")
    qa.append("RESULTADO: " + ("todas as checagens passaram" if ok_geral else "há checagem reprovada (ver FALHOU)"))
    open(f"{pasta}/qa.txt", "w").write("\n".join(qa) + "\n")
    print("\n".join(qa))


if __name__ == "__main__":
    main()
