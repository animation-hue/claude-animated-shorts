node render.mjs a_short3d.html /tmp/claude-0/s/373645560088/scratchpad/Aframes 1080 1920 2 900 > /tmp/claude-0/s/373645560088/scratchpad/A.log 2>&1
ffmpeg -v error -y -framerate 30 -i /tmp/claude-0/s/373645560088/scratchpad/Aframes/f%04d.jpg -c:v libx264 -crf 14 -preset slow -pix_fmt yuv420p -movflags +faststart out/SampleA_short_3D_1080x1920.mp4
node render.mjs b_long2d.html /tmp/claude-0/s/373645560088/scratchpad/Bframes 1920 1080 3 900 > /tmp/claude-0/s/373645560088/scratchpad/B.log 2>&1
ffmpeg -v error -y -framerate 30 -i /tmp/claude-0/s/373645560088/scratchpad/Bframes/f%04d.jpg -c:v libx264 -crf 14 -preset slow -pix_fmt yuv420p -movflags +faststart out/SampleB_longform_2D_1920x1080.mp4
echo ALLDONE > /tmp/claude-0/s/373645560088/scratchpad/all.done
