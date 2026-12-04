#!/bin/sh
# Ghép giọng + nền + tiếng động vào bản không tiếng.  Dùng: sh proto2/mix_clip.sh <silent.mp4> <out.mp4>
cd "$(dirname "$0")/out" || exit 1
ffmpeg -y -loglevel error -i "$1" -i voice.wav \
 -f lavfi -i "anoisesrc=d=10:c=brown:a=0.5,lowpass=f=260,volume=0.5" \
 -f lavfi -i "aevalsrc=0.16*sin(2*PI*55*t)+0.09*sin(2*PI*82.4*t)*(0.6+0.4*sin(2*PI*0.3*t)):d=10:s=48000" \
 -f lavfi -i "anoisesrc=d=0.035:c=white:a=0.9,highpass=f=1800,afade=t=out:st=0.005:d=0.03" \
 -f lavfi -i "aevalsrc=0.95*sin(2*PI*(75*t-20*t*t))*exp(-2.6*t):d=1.28:s=48000" \
 -f lavfi -i "aevalsrc=0.10*(sin(2*PI*622*t)+sin(2*PI*659*t)+sin(2*PI*933*t))*min(1\,t*2.5):d=1.05:s=48000,afade=t=out:st=0.8:d=0.25" \
 -filter_complex "[1:a]volume=1.5[v];[2:a][3:a]amix=2:normalize=0,afade=t=in:d=0.4,afade=t=out:st=9.6:d=0.4[amb];[4:a]adelay=8280:all=1[ck];[5:a]adelay=8720:all=1[bm];[6:a]adelay=8950:all=1[st];[v][amb][ck][bm][st]amix=5:normalize=0:duration=longest,alimiter=limit=0.95,apad=whole_dur=10[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t 10 "$2"
