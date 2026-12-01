const { chromium } = require("playwright"); const fs = require("fs");
(async () => { const b = await chromium.launch(); const p = await b.newPage(); p.on("pageerror", (e) => console.log("err", e.message));
  await p.setContent("<html><body></body></html>"); await p.addScriptTag({ path: __dirname + "/art.js" }); await p.addScriptTag({ path: __dirname + "/board.js" });
  const d = await p.evaluate(() => window.BOARD); if (!d) { console.log("no board"); process.exit(1); }
  d.forEach((u, i) => fs.writeFileSync(`${process.argv[2]}/storyboard_${i + 1}.jpg`, Buffer.from(u.split(",")[1], "base64"))); await b.close(); })();
