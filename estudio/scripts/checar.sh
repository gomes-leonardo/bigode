#!/usr/bin/env bash
# Checagem final de um Short (estudio/CLAUDE.md, Regras de produção v2, regra 12). Rodar UMA vez depois do render.
# uso: scripts/checar.sh <video.mp4> <voice.wav> <pasta_saida> [dur_min_s] [dur_max_s] [pausas_aprovadas]
#   SEM_VOZ=1 scripts/checar.sh ...  → pula os testes da voz e do loudness (vídeo sem narração; passe "-" no lugar do voice.wav)
#   (sem dur_min/dur_max vale a faixa padrão da regra: 35-45 s)
#   pausas_aprovadas: janelas "t0-t1,t0-t1" (s) das pausas longas aprovadas no roteiro (ex.: as pausas de pensar); só
#   silêncios inteiros dentro delas são aceitos, qualquer outro silêncio >= 0,3 s reprova
set -u
V="$1"; VOZ="$2"; OUT="$3"; DMIN="${4:-35}"; DMAX="${5:-45}"; PAUSAS_OK="${6:-}"
mkdir -p "$OUT"
ok=0; falhas=0
res() { if [ "$1" = ok ]; then echo "[OK]    $2"; else echo "[FALHA] $2"; falhas=$((falhas+1)); fi; }

# 1. duração e diferença áudio x vídeo
dv=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of default=nw=1:nk=1 "$V" | head -1)
da=$(ffprobe -v error -select_streams a:0 -show_entries stream=duration -of default=nw=1:nk=1 "$V" | head -1)
dif=$(python3 -c "print(round(abs($dv-$da),3))")
okd=$(python3 -c "print('ok' if $DMIN <= $dv <= $DMAX else 'x')")
res "$okd" "duração do vídeo: ${dv} s (faixa ${DMIN}-${DMAX} s)"
oka=$(python3 -c "print('ok' if $dif <= 0.1 else 'x')")
res "$oka" "áudio x vídeo: ${da} s x ${dv} s (diferença ${dif} s, limite 0,1 s)"

# 2. voz (pulado com SEM_VOZ=1: vídeo entregue sem narração, a voz entra no mux depois)
if [ "${SEM_VOZ:-0}" = 1 ]; then echo "[PULADO] voz (silencedetect): vídeo sem narração (SEM_VOZ=1)"; else
# 2. voz: nenhum silêncio >= 0,3 s abaixo de -40 dB no meio da narração (ignora o começo e o fim)
dvoz=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$VOZ" | head -1)
sil=$(ffmpeg -nostats -i "$VOZ" -af silencedetect=noise=-40dB:d=0.3 -f null - 2>&1 | python3 -c "
import re, sys
t = sys.stdin.read(); dur = float('$dvoz')
ini = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', t)]
fim = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', t)] + [dur] * 10
meio = [(a, b) for a, b in zip(ini, fim) if a > 0.05 and b < dur - 0.05]
ok = [tuple(float(v) for v in j.split('-')) for j in '$PAUSAS_OK'.split(',') if j]
aceitas = [(a, b) for a, b in meio if any(a >= x0 and b <= x1 for x0, x1 in ok)]
fora = [(a, b) for a, b in meio if (a, b) not in aceitas]
print(len(fora), len(aceitas), ' '.join(f'{a:.2f}-{b:.2f}' for a, b in fora), '|', ' '.join(f'{a:.2f}-{b:.2f}' for a, b in aceitas))")
set -- $sil; nsil=$1; nok=$2; shift 2; det="$*"
res "$([ "$nsil" = 0 ] && echo ok || echo x)" "voz (silencedetect -40 dB, 0,3 s): ${nsil} silêncio(s) fora das pausas aprovadas; ${nok} pausa(s) aprovada(s) [${det}]"
fi

# 3. imagem parada
nfz=$(ffmpeg -nostats -i "$V" -vf freezedetect=n=0.003:d=2 -map 0:v -f null - 2>&1 | grep -c "freeze_start")
res "$([ "$nfz" = 0 ] && echo ok || echo x)" "imagem parada (freezedetect n=0.003 d=2): ${nfz} ocorrência(s)"

# 4. loudness (pulado com SEM_VOZ=1: o loudnorm final em -14 LUFS é feito depois do mux da voz)
if [ "${SEM_VOZ:-0}" = 1 ]; then echo "[PULADO] loudness integrado: mix final com a voz é feito fora (SEM_VOZ=1)"; else
# 4. loudness
lo=$(ffmpeg -nostats -i "$V" -af ebur128=peak=true -f null - 2>&1 | python3 -c "
import re, sys
t = sys.stdin.read().split('Summary:')[-1]
print(re.findall(r'I:\s+(-?[\d.]+) LUFS', t)[0], re.findall(r'Peak:\s+(-?[\d.]+) dBFS', t)[0])")
I=${lo% *}; TP=${lo#* }
okl=$(python3 -c "print('ok' if -15 <= $I <= -13 and $TP <= -1 else 'x')")
res "$okl" "loudness: I ${I} LUFS (faixa -15 a -13), true peak ${TP} dBTP (limite -1)"
fi

# 5. frame 0 com o texto do gancho e último quadro no mesmo enquadramento do frame 0
nq=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of default=nw=1:nk=1 "$V" | head -1)
ffmpeg -v error -y -i "$V" -vf "select=eq(n\,0)" -frames:v 1 "$OUT/f000.png"
ffmpeg -v error -y -i "$V" -vf "select=eq(n\,$((nq-1)))" -frames:v 1 "$OUT/fim.png"
cmp=$(python3 -c "
from PIL import Image
import numpy as np
a = np.asarray(Image.open('$OUT/f000.png').convert('L'), float); b = np.asarray(Image.open('$OUT/fim.png').convert('L'), float)
# texto do gancho: na faixa do título (y 260-660) o frame 0 tem traço de texto (pixels muito claros e muito escuros
# juntos, a caixa escura com letra branca); enquadramento: diferença média fora das faixas de texto (y 680-1160)
faixa = a[260:660, 60:940]
txt = ((faixa > 235).mean() > 0.02) and ((faixa < 40).mean() > 0.10)
d = np.abs(a[680:1160] - b[680:1160]).mean()
print('ok' if txt else 'x', round(float((faixa > 235).mean() * 100), 1), 'ok' if d < 25 else 'x', round(float(d), 1))")
set -- ${cmp:-x 0 x 999}
res "$1" "frame 0 com o texto do gancho (f000.png): ${2}% de pixels de letra na faixa do título"
res "$3" "último quadro no enquadramento do frame 0 (fim.png): diferença média ${4}/255 fora das faixas de texto (limite 25)"

# 6. folha de celular
ffmpeg -v error -y -i "$V" -vf "fps=1,scale=360:-2,tile=6x8" -frames:v 1 "$OUT/phone.jpg"
res ok "folha de celular: $OUT/phone.jpg"

echo "---"; if [ "$falhas" = 0 ]; then echo "RESULTADO: APROVADO"; else echo "RESULTADO: ${falhas} item(ns) reprovado(s)"; fi
