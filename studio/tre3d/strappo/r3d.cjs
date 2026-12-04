const { chromium } = require("playwright");
const fs = require("fs"); const { spawn } = require("child_process");
(async () => {
  const mode = process.argv[2] || "still";
  const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "localhost" } : undefined, args: ["--ignore-certificate-errors", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  const path = require("path");
  await p.route("http://tre.local/**", (rt) => { const f = path.join(__dirname, decodeURIComponent(new URL(rt.request().url()).pathname)); rt.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith(".html") ? "text/html" : f.endsWith(".glb") ? "model/gltf-binary" : f.endsWith(".json") ? "application/json" : "application/octet-stream" }); });
  await p.goto("http://tre.local/" + (process.env.SCENA || "scena3d.html"));
  await p.waitForFunction(() => window.READY === true, null, { timeout: 60000 }).catch(() => {});
  if (errs.length) console.log("ERR", errs.slice(0, 5));
  const stage = await p.$("#stage");
  if (mode === "still") { for (const t of (process.env.TS || "1.5,3.0,3.85,4.5,7.5").split(",").map(Number)) { await p.evaluate((t) => window.renderFrame(t), t); await stage.screenshot({ path: `s_${t}.png` }); } await b.close(); return; }
  const fps = 30, n = Math.floor((await p.evaluate(() => window.DURATION)) * fps);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", (process.env.CRF || "17"), "-vf", (process.env.VF || "scale=1080:1920:flags=lanczos"), "-movflags", "+faststart", (process.env.OUT || "anteprima-3d.mp4")], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < n; i++) { await p.evaluate((t) => window.renderFrame(t), i / fps); const buf = await stage.screenshot(); if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r)); }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r)); await b.close(); console.log("frames", n);
})();
