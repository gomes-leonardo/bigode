#!/bin/sh
# junta os 7 capítulos sem recomprimir (12.911 quadros, 430,37 s). Rode dentro desta pasta.
ffmpeg -y -f concat -safe 0 -i concat.txt -c copy -movflags +faststart qi-longo-final-1920x1080.mp4
