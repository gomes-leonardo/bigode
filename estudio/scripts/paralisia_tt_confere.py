#!/usr/bin/env python3
"""Confere a versão TikTok contra o stem do YouTube: quadros, fps, tamanho, MAE fora das janelas 0–131 e 1470–1559 e
áudio idêntico. uso: python3 -I paralisia_tt_confere.py <youtube.mp4> <tiktok.mp4>"""
import json, subprocess, sys, hashlib
import numpy as np
YT, TT = sys.argv[1:3]; W, H = 270, 480
def le(v):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.uint8).reshape(-1, H, W).astype(np.float32)
def pr(v):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames", "-show_entries", "stream=r_frame_rate,nb_read_frames,width,height", "-of", "json", v], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)["streams"][0]
def au(v): return hashlib.md5(subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-map", "0:a", "-c", "copy", "-f", "adts", "-"], capture_output=True, check=True).stdout).hexdigest()
a, b = le(YT), le(TT); pa, pb = pr(YT), pr(TT)
fora = [i for i in range(len(a)) if 132 <= i < 1470]; dentro = [i for i in range(len(a)) if i < 132 or i >= 1470]
mf = np.array([np.abs(a[i] - b[i]).mean() for i in fora]); md = np.array([np.abs(a[i] - b[i]).mean() for i in dentro])
print(f"YouTube: {pa['nb_read_frames']} quadros, {pa['r_frame_rate']}, {pa['width']}×{pa['height']} · TikTok: {pb['nb_read_frames']} quadros, {pb['r_frame_rate']}, {pb['width']}×{pb['height']}")
print(f"MAE TikTok×YouTube fora das janelas (132–1469): média {mf.mean():.3f} · máx {mf.max():.3f} · nas janelas (0–131, 1470–1559): média {md.mean():.2f}")
print(f"áudio idêntico (cópia do stream): {'SIM' if au(YT) == au(TT) else 'NÃO'}")
