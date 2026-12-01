const { chromium } = require("playwright"); const fs = require("fs");
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  p.on("pageerror", (e) => console.log("err", e.message)); p.on("console", (m) => console.log("console", m.text()));
  await p.setContent("<html><body></body></html>"); await p.evaluate(() => { window.PLATES = true; }); await p.addScriptTag({ path: __dirname + "/art.js" });
  const d = await p.evaluate(() => window.DONE); if (!d) { console.log("no output"); process.exit(1); }
  for (const k of Object.keys(d)) fs.writeFileSync(`${process.argv[2]}/style_${k}.jpg`, Buffer.from(d[k].split(",")[1], "base64"));
  await b.close(); })();
