#!/bin/bash
# trim silences, mono 44.1k wav
cd "$(dirname "$0")/audio"
for f in $1_*.mp3; do
  ffmpeg -y -v error -i $f -af "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05:stop_periods=-1:stop_duration=0.3:stop_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" -ar 44100 -ac 1 ${f%.mp3}.wav
done
