# लालची समोसे वाला – छेदीलाल की हवा वाली दुकान — render (Windows PowerShell)

16:9 landscape, 24 fps, 334 s (5:34), 59 shots. Sound: `shorts/samosa/audio/mix.wav` (narrator, Chhedilal, Kamla, Munna and
Sarpanch ji on your ElevenLabs voices, plus an original score and ElevenLabs SFX; -15 LUFS, -1.2 dBTP).

Open PowerShell and paste this one line. It clones the repo if needed, goes into the project and installs:

```powershell
$p = "$env:USERPROFILE\Downloads\claude-animated-shorts"; if (!(Test-Path $p)) { git clone -b vasa-short https://github.com/animation-hue/claude-animated-shorts.git $p }; cd "$p\remotion"; git pull; npm.cmd ci
```

Draft, 1920x1080 (run each line on its own):
```powershell
npx.cmd remotion render src/index.ts SamosaFilm out/samosa/draft.mp4 --codec h264 --crf 23 --gl=angle --concurrency=2 --timeout=600000
```
```powershell
npx.cmd remotion ffmpeg -i out/samosa/draft.mp4 -i ../shorts/samosa/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest out/samosa/samosa_draft.mp4
```

Final 2K, 2560x1440:
```powershell
npx.cmd remotion render src/index.ts SamosaFilm2K out/samosa/video.mp4 --codec h264 --crf 16 --gl=angle --concurrency=2 --timeout=600000
```
```powershell
npx.cmd remotion ffmpeg -i out/samosa/video.mp4 -i ../shorts/samosa/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -shortest out/samosa/samosa_2k.mp4
```

The finished film is `remotion\out\samosa\samosa_2k.mp4` (or `samosa_draft.mp4`).

Rebuilding the sound (optional, needs Python with numpy + scipy): `cd shorts/samosa/audio; python score_mix.py`.
Rebuilding the voice track: `cd shorts/samosa/voice; python assemble.py`.
