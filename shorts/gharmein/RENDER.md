# मेरे घर में कोई और रहता है — render (Windows PowerShell)

16:9 landscape, 24 fps, 3:51. Vasa-style 3D film: ink-outline character cards in lit 3D sets (bedroom, living room, kitchen, exterior),
CCTV look, insert cards (2:17 clock, phone alert icon, static). No on-screen text except the clock digits and the CCTV REC / timestamp.
Sound is `shorts/gharmein/audio/mix.wav`: narrator and Amit on your ElevenLabs voices, second Amit, whisper, two policemen,
an original score and 22 ElevenLabs sound effects (-15 LUFS, -1.2 dBTP).

This computer needs Git and Node.js. If `git --version` or `node --version` gives an error, install them first,
then close PowerShell and open a new window:

```powershell
winget install --id Git.Git -e --source winget --accept-package-agreements --accept-source-agreements
```
```powershell
winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-package-agreements --accept-source-agreements
```

Get the project (clones it the first time, updates it after that) and install:

```powershell
$p = "$env:USERPROFILE\Downloads\claude-animated-shorts"; if (!(Test-Path $p)) { git clone -b vasa-short https://github.com/animation-hue/claude-animated-shorts.git $p }; cd "$p\remotion"; git pull; npm.cmd ci
```

Quick look at one frame first (frame 1236 is the bat jump scare):
```powershell
npx.cmd remotion still src/index.ts GharFilm out/gharmein/check.png --frame=1236
```

Final 1080p (run each line on its own; needs a GPU PC, expect a long render):
```powershell
npx.cmd remotion render src/index.ts GharFilm out/gharmein/video.mp4 --codec h264 --crf 18 --concurrency=4 --gl=angle --timeout=600000
```
```powershell
npx.cmd remotion ffmpeg -i out/gharmein/video.mp4 -i ../shorts/gharmein/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -shortest out/gharmein/gharmein.mp4
```

For 2K (2560x1440) use `GharFilm2K` instead of `GharFilm`.
If a render stalls, lower `--concurrency` to 2.

The finished film is `remotion\out\gharmein\gharmein.mp4`.

Rebuilding the sound (optional, Python with numpy + scipy): `cd shorts/gharmein/audio; python mix.py`.
Timing lives in `shorts/gharmein/timeline.py` (single source for voice, mix and picture).
