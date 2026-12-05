# Nani Ki Chhat - join all scene review clips into one film (needs ffmpeg in PATH)
# Put scene1_review.mp4 ... scene8_review.mp4 (and scene6_shot6-7b_champa.mp4) in one folder, then run this from that folder.
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$s = 1..8 | ForEach-Object { "scene${_}_review.mp4" }
$extra = "scene6_shot6-7b_champa.mp4"   # new Champa scream close-up, inserted into Scene 6 after 33.0 s
foreach ($f in $s + $extra) { if (-not (Test-Path $f)) { throw "Missing file: $f" } }

$filter = "[5:v]trim=0:33,setpts=PTS-STARTPTS[v6a];[5:a]atrim=0:33,asetpts=PTS-STARTPTS[a6a];" +
          "[5:v]trim=33,setpts=PTS-STARTPTS[v6b];[5:a]atrim=33,asetpts=PTS-STARTPTS[a6b];" +
          "[0:v][0:a][1:v][1:a][2:v][2:a][3:v][3:a][4:v][4:a][v6a][a6a][6:v][6:a][v6b][a6b][7:v][7:a][8:v][8:a]concat=n=10:v=1:a=1[v][a]"

ffmpeg -y `
  -i scene1_review.mp4 -i scene2_review.mp4 -i scene3_review.mp4 -i scene4_review.mp4 `
  -i scene5_review.mp4 -i scene6_review.mp4 -i $extra -i scene7_review.mp4 -i scene8_review.mp4 `
  -filter_complex $filter -map "[v]" -map "[a]" `
  -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -r 30 `
  -c:a aac -b:a 192k -movflags +faststart Nani_Ki_Chhat_FULL.mp4

Write-Host "Done: Nani_Ki_Chhat_FULL.mp4"
