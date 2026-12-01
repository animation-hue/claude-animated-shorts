const { chromium } = require("playwright"); const fs = require("fs");
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  p.on("console", (m) => console.log("console", m.text())); p.on("pageerror", (e) => console.log("err", e.message));
  await p.setContent("<html><body></body></html>"); await p.addScriptTag({ path: __dirname + "/chars.js" });
  const d = await p.evaluate(() => window.DONE); fs.writeFileSync(process.argv[2], Buffer.from(d.split(",")[1], "base64")); await b.close(); })();
