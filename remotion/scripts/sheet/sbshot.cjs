const { chromium } = require("playwright"); const fs = require("fs");
(async () => { const b = await chromium.launch(); const p = await b.newPage(); p.on("pageerror", (e) => console.log("err", e.message));
  await p.setContent("<html><body></body></html>"); await p.addScriptTag({ path: process.argv[3] });
  const d = await p.evaluate(() => window.SHORTS_BOARD); if (!d) { console.log("none"); process.exit(1); }
  d.forEach((u, i) => fs.writeFileSync(`${process.argv[2]}/short${i + 1}_storyboard.jpg`, Buffer.from(u.split(",")[1], "base64"))); await b.close(); })();
