const { chromium } = require("playwright"); const fs = require("fs"), path = require("path");
(async () => {
  const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "localhost" } : undefined, args: ["--ignore-certificate-errors"] });
  const p = await b.newPage(); const errs = []; p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await p.route("http://mv.local/**", (r) => { const f = path.join(__dirname, new URL(r.request().url()).pathname); r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith(".html") ? "text/html" : "image/jpeg" }); });
  await p.goto("http://mv.local/pose.html");
  await p.waitForFunction(() => window.READY || window.ERR, null, { timeout: 120000 });
  const err = await p.evaluate(() => window.ERR); if (err) { console.log("ERR", err, errs.slice(0, 3)); process.exit(1); }
  const files = fs.readdirSync("fr60").sort(), out = [];
  for (let i = 0; i < files.length; i++) out.push(await p.evaluate(([u, ts]) => window.detect(u, ts), ["/fr60/" + files[i], Math.round(i * 1000 / 60)]));
  fs.writeFileSync("pose60.json", JSON.stringify(out)); console.log("frames", out.length, "trovate", out.filter(Boolean).length);
  await b.close();
})();
