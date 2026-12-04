// Costruisce le tracce di un'alzata da pose chiave (stesso formato di tracks.json)
const fs = require("fs");
const KEYS = ["A", "B", "s", "L", "hY", "hZ", "up", "w", "rack"];
function build(frames, fps = 60) {
  const end = frames[frames.length - 1].t, n = Math.ceil(end * fps) + 3, T = {};
  // completa ogni posa con i valori della precedente
  const full = []; let prev = {};
  for (const f of frames) { prev = { ...prev, ...f }; full.push(prev); }
  for (const k of KEYS) {
    T[k] = [];
    for (let i = 0; i < n; i++) {
      const t = Math.min(end, i / fps); let j = 0; while (j < full.length - 2 && full[j + 1].t <= t) j++;
      const a = full[j], b = full[j + 1] ?? a, p0 = full[j - 1] ?? a, p3 = full[j + 2] ?? b;
      const u = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 0;
      // Hermite con tangenti limitate (niente rimbalzi oltre le pose)
      const lim = (m, d1, d2) => (d1 * d2 <= 0 ? 0 : Math.sign(m) * Math.min(Math.abs(m), 3 * Math.abs(d1), 3 * Math.abs(d2)));
      const dt = b.t - a.t || 1, d = b[k] - a[k];
      const m0 = lim(((b[k] - p0[k]) / ((b.t - p0.t) || 1)) * dt, d, a[k] - p0[k] || d), m1 = lim(((p3[k] - a[k]) / ((p3.t - a.t) || 1)) * dt, d, p3[k] - b[k] || d);
      const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
      T[k].push(h00 * a[k] + h10 * m0 + h01 * b[k] + h11 * m1);
    }
  }
  T.elA = Array(n).fill(2.8); T.hy = Array(n).fill(0); T.hz = Array(n).fill(1);
  return { fps, n, T };
}
const STAND = { A: 0.04, B: 0.07, s: 0.16, L: 0.03, up: 0, w: 1 };
const RACK = { hY: -0.05, hZ: 0.17, rack: 1 };
const OVER = { hY: 0.6, hZ: -0.04, rack: 0 };
const lifts = {
  // GIRATA (power clean): da terra alle spalle, ricezione a un quarto di squat, poi giù alle cosce
  girata: [
    { t: 0, A: 1.0, B: 0.86, s: 0.26, L: 0.78, hY: -0.62, hZ: -0.06, up: 0, w: 0, rack: 0 },
    { t: 0.45, A: 1.0, B: 0.86, L: 0.78, w: 0 },
    { t: 0.62, A: 0.92, B: 0.74, L: 0.79, w: 1 },
    { t: 0.85, A: 0.78, B: 0.5, L: 0.74, hY: -0.62, hZ: -0.07 },              // ginocchio: busto fermo
    { t: 0.98, A: 0.5, B: 0.52, L: 0.42, hZ: 0.0 },                          // transizione: ginocchia di nuovo sotto
    { t: 1.06, A: 0.32, B: 0.44, L: 0.22, hZ: 0.06 },
    { t: 1.16, A: 0.04, B: 0.12, L: -0.22, up: 0.065, hY: -0.6, hZ: 0.14 },  // tripla estensione + shrug
    { t: 1.25, A: 0.1, B: 0.14, L: -0.24, up: 0.05, hY: -0.3, hZ: 0.16 },    // gomiti alti e in fuori
    { t: 1.36, A: 0.62, B: 0.42, s: 0.36, L: 0.1, up: 0, hY: -0.02, hZ: 0.19, rack: 1 }, // ricezione
    { t: 1.55, A: 0.8, B: 0.5, L: 0.14, hY: 0.0 },
    { t: 2.6, ...STAND, ...RACK },
    { t: 3.4, ...STAND, ...RACK },
    { t: 3.9, A: 0.3, B: 0.26, L: 0.22, hY: -0.5, hZ: 0.12, rack: 0 },      // discesa controllata alle cosce
    { t: 4.6, A: 0.28, B: 0.25, L: 0.22, hY: -0.56, hZ: 0.1 },
  ],
  // SPINTA: push press, poi push jerk
  spinta: [
    { t: 0, ...STAND, ...RACK },
    { t: 0.7, ...STAND, ...RACK },
    { t: 1.05, A: 0.42, B: 0.46, L: -0.02 },                                  // dip corto e dritto
    { t: 1.2, A: 0.0, B: 0.05, L: -0.04, up: 0.07, hY: 0.2, hZ: 0.21, rack: 0.4 }, // drive
    { t: 1.45, ...STAND, hY: 0.6, hZ: -0.04, rack: 0 },                      // push press: finiscono le braccia
    { t: 2.4, ...STAND, ...OVER },
    { t: 3.0, A: 0.3, B: 0.3, L: 0.02, ...RACK },                             // giù sulle spalle, ginocchia morbide
    { t: 3.6, ...STAND, ...RACK },
    { t: 4.0, ...STAND, ...RACK },
    { t: 4.35, A: 0.42, B: 0.46, L: -0.02 },
    { t: 4.5, A: 0.0, B: 0.05, L: -0.04, up: 0.07, hY: 0.22, hZ: 0.21, rack: 0.4 },
    { t: 4.66, A: 0.5, B: 0.5, L: 0.0, up: 0, hY: 0.6, hZ: -0.04, rack: 0 }, // push jerk: vai sotto a braccia bloccate
    { t: 4.85, A: 0.55, B: 0.52 },
    { t: 5.8, ...STAND, ...OVER },
    { t: 6.6, ...STAND, ...OVER },
  ],
  // POWER JERK: i piedi saltano di lato
  powerjerk: [
    { t: 0, ...STAND, ...RACK },
    { t: 0.7, ...STAND, ...RACK },
    { t: 1.05, A: 0.42, B: 0.46, L: -0.02 },
    { t: 1.2, A: 0.0, B: 0.05, L: -0.04, up: 0.09, hY: 0.22, hZ: 0.21, rack: 0.4 },
    { t: 1.3, A: 0.1, B: 0.1, s: 0.3, up: 0.06, hY: 0.45, hZ: 0.06, rack: 0 },
    { t: 1.4, A: 0.55, B: 0.5, s: 0.36, up: 0, hY: 0.6, hZ: -0.04 },
    { t: 1.6, A: 0.6, B: 0.52 },
    { t: 2.6, ...STAND, s: 0.22, ...OVER },
    { t: 3.4, ...STAND, s: 0.22, ...OVER },
  ],
  // POWER SNATCH: presa larga, ricezione sopra la testa a un quarto di squat
  powersnatch: [
    { t: 0, A: 1.05, B: 0.9, s: 0.3, L: 0.82, hY: -0.55, hZ: -0.08, up: 0, w: 0, rack: 0 },
    { t: 0.45, A: 1.05, B: 0.9, L: 0.82, w: 0 },
    { t: 0.62, A: 0.95, B: 0.78, L: 0.83, w: 1 },
    { t: 0.86, A: 0.8, B: 0.52, L: 0.76, hY: -0.55, hZ: -0.08 },
    { t: 1.0, A: 0.48, B: 0.5, L: 0.4, hZ: 0.02 },
    { t: 1.08, A: 0.25, B: 0.4, L: 0.15, hZ: 0.08 },
    { t: 1.18, A: 0.04, B: 0.12, L: -0.24, up: 0.065, hY: -0.52, hZ: 0.16 },
    { t: 1.28, A: 0.12, B: 0.15, L: -0.2, up: 0.04, hY: 0.0, hZ: 0.2 },
    { t: 1.4, A: 0.6, B: 0.48, s: 0.36, L: 0.08, up: 0, hY: 0.5, hZ: -0.04 },
    { t: 1.6, A: 0.66, B: 0.5 },
    { t: 2.6, ...STAND, hY: 0.52, hZ: -0.04 },
    { t: 3.4, ...STAND, hY: 0.52, hZ: -0.04 },
  ],
};
for (const [k, f] of Object.entries(lifts)) fs.writeFileSync(`tracks-${k}.json`, JSON.stringify(build(f)));
console.log(Object.keys(lifts).join(" "));
