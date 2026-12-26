# रिया की आत्मा · Episode 2 "रोल नंबर 13" — render (Windows PowerShell)

16:9, 24 fps, 12:00. Picture: `BandKamraEp2` (1080p) or `BandKamraEp22K` (2560x1440). Sound: `shorts/bandkamra/ep2/audio/ep2.wav` (-14 LUFS, -1 dBTP; `ep2.mp3` is the same mix).
`ep2.wav` is not in git (too big); rebuild it with `cd shorts/bandkamra/ep2/audio; python mix_ep2.py` (needs numpy, scipy, soundfile), or use `ep2.mp3` in the mux line.

```powershell
$p = "$env:USERPROFILE\Downloads\claude-animated-shorts"; if (!(Test-Path $p)) { git clone -b vasa-short https://github.com/animation-hue/claude-animated-shorts.git $p }; cd "$p\remotion"; git pull; npm.cmd ci
```
```powershell
npx.cmd remotion render src/index.ts BandKamraEp22K out/ep2/video.mp4 --codec h264 --crf 16 --concurrency=4 --timeout=600000
```
```powershell
npx.cmd remotion ffmpeg -i out/ep2/video.mp4 -i ../shorts/bandkamra/ep2/audio/ep2.mp3 -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -shortest out/ep2/riya_ep2_2k.mp4
```
