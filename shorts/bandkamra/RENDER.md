# स्कूल का बंद कमरा — render (Windows PowerShell)

16:9 landscape, 24 fps, about 5:34. The picture is the approved Style A storyboard, animated frame by frame on a 2D canvas.
Sound is `shorts/bandkamra/audio/mix.wav`: the narrator and Amit on your ElevenLabs voices, the Principal (Danish Khan),
Riya (Kavya), an original horror score, and 17 ElevenLabs sound effects (-15 LUFS, -1.2 dBTP).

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

Final 2K, 2560x1440 (run each line on its own):
```powershell
npx.cmd remotion render src/index.ts BandKamraFilm2K out/bandkamra/video.mp4 --codec h264 --crf 16 --concurrency=4 --timeout=600000
```
```powershell
npx.cmd remotion ffmpeg -i out/bandkamra/video.mp4 -i ../shorts/bandkamra/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -shortest out/bandkamra/bandkamra_2k.mp4
```

For a quicker 1080p version, use `BandKamraFilm` instead of `BandKamraFilm2K` (and `--crf 20`).

The finished film is `remotion\out\bandkamra\bandkamra_2k.mp4`.

Rebuilding the sound (optional, needs Python with numpy + scipy + soundfile): `cd shorts/bandkamra/audio; python score_mix.py`.
Rebuilding the voice track: `cd shorts/bandkamra/voice; python assemble.py`.

## The 6 promo Shorts (vertical 1080 x 1920)

Rendered here already: `shorts/bandkamra/shorts/short1.mp4`, `short2.mp4`, `short3.mp4` (with sound, ready to upload).
To render them again on your PC (from the `remotion` folder), for each n = 1 … 6:

```powershell
npx.cmd remotion render src/index.ts BandKamraShort1 out/bandkamra/short1_silent.mp4 --codec h264 --crf 16 --concurrency=4
```
```powershell
npx.cmd remotion ffmpeg -i out/bandkamra/short1_silent.mp4 -i ../shorts/bandkamra/shorts/audio/short1.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest out/bandkamra/short1.mp4
```
(change the `1` to `2` … `6` for the others). Shorts 4–6 scripts: `shorts/bandkamra/shorts/SCRIPTS_2.md`; audio: `cd shorts/bandkamra/shorts/audio; python mix_shorts.py`.
