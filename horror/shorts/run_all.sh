#!/bin/bash
cd /home/user/claude-animated-shorts/horror
declare -A N=([1]=640 [2]=683 [3]=677 [4]=702 [5]=637)
for i in 1 2 3 4 5; do
 node anim/render.mjs "shorts/shorts.html?s=$i" shorts/fr$i 1080 1920 4 ${N[$i]} >shorts/log$i.txt 2>&1
 ffmpeg -y -v error -framerate 30 -i shorts/fr$i/f%04d.jpg -i shorts/audio/s$i.mp3 -i shorts/audio/sfx$i.wav \
  -filter_complex "[1:a]atempo=1.15,volume=1.5[n];[2:a]volume=.55[s];[n][s]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=.95[a]" \
  -map 0:v -map "[a]" -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -shortest shorts/Short$i.mp4
 echo done $i
done
