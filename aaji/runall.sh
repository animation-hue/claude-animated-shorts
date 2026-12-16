#!/bin/bash
cd /home/user/claude-animated-shorts/aaji
for sc in s1_hook s2_story s3_gameplay s4_cta; do
  for w in 0 1 2; do node render.mjs $sc 3 $w > /tmp/claude-0/s/373645560088/scratchpad/r_${sc}_$w.log 2>&1 & done
  wait
done
echo ALLDONE > /tmp/claude-0/s/373645560088/scratchpad/alldone
