# monta o vídeo final: junta os 146 trechos (17478 quadros) com o som mixado
cd ./; O=entrega/
[ $(ls seg/[0-9]*[0-9].mkv | grep -vc tmp) = 146 ] || { echo faltam trechos; exit 1; }
for i in $(seq -f %04g 0 145); do echo "file '$PWD/seg/$i.mkv'"; done > snd/lista_v.txt
nice ffmpeg -v error -stats_period 60 -y -f concat -safe 0 -i snd/lista_v.txt -i snd/stem.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -r 30 -g 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart -t 582.6 snd/tmp.mp4 && mv snd/tmp.mp4 $O/brasil-1500-stem.mp4 && ls -l $O/*.mp4; date -u
