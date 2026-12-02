// Crea gli audio delle lezioni dai dialoghi (ElevenLabs, modello v4).
// Uso: NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt npx tsx scripts/gen-audio.ts 4.5 5.1 [--budget 20000]
// La chiave la mette il proxy della sessione: qui si manda un segnaposto.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const VOICES = { M: "JBFqnCBsd6RMkjVDRZzb", L: "bIHbv24MWmeRgasZH58o" } as const; // Marco = George, Luca = Will
const MODEL = "eleven_v4";
const GAP = 0.35; // secondi tra una battuta e l'altra
const THINK = 1.2; // dopo una domanda di Marco: tempo per rispondere nella testa
const PARALLEL = 3;

type Line = { who: "M" | "L"; text: string };
type Dialogue = { code: string; parts: { part: number; lines: Line[] }[] };
export type AudioPart = { src: string; duration: number; lines: { who: "M" | "L"; start: number; text: string }[] };

const args = process.argv.slice(2);
const budgetIdx = args.indexOf("--budget");
const budget = budgetIdx >= 0 ? Number(args[budgetIdx + 1]) : Infinity;
const codes = args.filter((a, i) => !a.startsWith("--") && (budgetIdx < 0 || i !== budgetIdx + 1));
let spent = 0;

const tmp = join(tmpdir(), "setanta-audio");
mkdirSync(tmp, { recursive: true });

function duration(file: string): number {
  return Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim());
}

function silence(seconds: number): string {
  const f = join(tmp, `gap-${seconds}.mp3`);
  if (!existsSync(f)) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(seconds), "-b:a", "128k", f]);
  return f;
}

async function tts(line: Line, out: string): Promise<void> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICES[line.who]}?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": "proxy-injected", "content-type": "application/json" },
      body: JSON.stringify({ text: speak(line.text), model_id: MODEL, language_code: "it" }),
    });
    if (res.ok) {
      spent += Number(res.headers.get("character-cost") ?? 0);
      writeFileSync(out, Buffer.from(await res.arrayBuffer()));
      return;
    }
    const body = await res.text();
    if (res.status === 429 || res.status >= 500) {
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      continue;
    }
    throw new Error(`ElevenLabs ${res.status}: ${body.slice(0, 200)}`);
  }
  throw new Error("ElevenLabs: troppi tentativi");
}

const clean = (t: string) => t.replace(/\[[^\]]*\]\s*/g, "").trim();

// Solo per la voce: accento segnato sulle parole a rischio e "Ste" al posto di "Luca". Il testo a schermo resta pulito.
const STRESS: Record<string, string> = {
  bilanciere: "bilancière", criterio: "critèrio", criteri: "critèri", tecnica: "tècnica", tecniche: "tècniche", tecnico: "tècnico", tecnici: "tècnici",
  carico: "càrico", carichi: "càrichi", recupero: "recùpero", recuperi: "recùperi", gomiti: "gómiti", angolo: "àngolo", angoli: "àngoli",
  tricipiti: "tricìpiti", bicipiti: "bicìpiti", quadricipiti: "quadricìpiti", clavicole: "clavìcole", scapole: "scàpole", deltoidi: "deltòidi", glutei: "glùtei", femori: "fèmori", tibia: "tìbia",
  rapido: "ràpido", subito: "sùbito", ultimo: "ùltimo", ultimi: "ùltimi", numero: "nùmero", numeri: "nùmeri", stabile: "stàbile", instabile: "instàbile", semplice: "sémplice",
  classico: "clàssico", classica: "clàssica", elastico: "elàstico", ottimo: "òttimo", margine: "màrgine", plagio: "plàgio", modulo: "mòdulo", matricola: "matrìcola", video: "vìdeo",
  pratica: "pràtica", pratico: "pràtico", pratiche: "pràtiche", regola: "règola", linea: "lìnea", atleta: "atlèta", atleti: "atlèti", esercizio: "esercìzio",
  spingono: "spìngono", salgono: "sàlgono", tirano: "tìrano", piegano: "piègano", aprono: "àprono", ruotano: "ruòtano", allargano: "allàrgano", atterrano: "attèrrano", restano: "rèstano",
  arrivano: "arrìvano", allenano: "allénano", valgono: "vàlgono", dicono: "dìcono", scattano: "scàttano", tornano: "tórnano", possono: "pòssono", formano: "fórmano", nascono: "nàscono",
  cadono: "càdono", partono: "pàrtono", dipendono: "dipèndono", tengono: "tèngono", perdono: "pèrdono", saltano: "sàltano", usano: "ùsano", vengono: "vèngono", immagina: "immàgina", esplodi: "esplòdi",
};
const speak = (t: string) =>
  t.replace(/\bLuca\b/g, "Ste").replace(/[A-Za-zàèéìòù]+/g, (w) => {
    const r = STRESS[w.toLowerCase()];
    if (!r) return w;
    return w[0] === w[0]!.toUpperCase() ? r[0]!.toUpperCase() + r.slice(1) : r;
  });
const norm = (t: string) => clean(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean);
/** quante parole del testo si ritrovano, in ordine, in quello che si sente (0–1) */
function heard(text: string, said: string): number {
  const a = norm(text), b = norm(said);
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i]![j] = a[i - 1] === b[j - 1] ? dp[i - 1]![j - 1]! + 1 : Math.max(dp[i - 1]![j]!, dp[i]![j - 1]!);
  return a.length ? dp[a.length]![b.length]! / a.length : 1;
}
async function transcribe(file: string): Promise<string> {
  const form = new FormData();
  form.set("model_id", "scribe_v1"); form.set("language_code", "it"); form.set("file", new Blob([readFileSync(file)], { type: "audio/mpeg" }), "a.mp3");
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": "proxy-injected" }, body: form });
    if (res.ok) return ((await res.json()) as { text?: string }).text ?? "";
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }
  return "";
}
const CHECK = process.env.CHECK === "1";
const weak: string[] = [];
/** crea la battuta e, con CHECK=1, la riascolta: se le parole non tornano, riprova (al massimo 3 volte) e tiene la migliore */
async function ttsChecked(line: Line, out: string, tag: string): Promise<void> {
  if (!CHECK) return tts(line, out);
  let best = -1;
  for (let k = 0; k < 3; k++) {
    const f = `${out}.try${k}.mp3`;
    await tts(line, f);
    const score = heard(line.text, await transcribe(f));
    if (score > best) { best = score; writeFileSync(out, readFileSync(f)); }
    rmSync(f, { force: true });
    if (best >= 0.86) break;
  }
  if (best < 0.86) weak.push(`${tag} ${best.toFixed(2)} ${clean(line.text).slice(0, 70)}`);
}

async function makePart(code: string, part: number, lines: Line[]): Promise<AudioPart> {
  const dir = join(tmp, code, String(part));
  mkdirSync(dir, { recursive: true });
  const pieces: string[] = [];
  const timed: AudioPart["lines"] = [];
  let t = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const f = join(dir, `${String(i).padStart(2, "0")}.mp3`);
    if (!existsSync(f)) await ttsChecked(line, f, `${code} p${part} ${i}`);
    timed.push({ who: line.who, start: Math.round(t * 100) / 100, text: clean(line.text) });
    pieces.push(f);
    t += duration(f);
    const pause = line.who === "M" && clean(line.text).endsWith("?") && lines[i + 1]?.who === "L" ? THINK : GAP;
    if (i < lines.length - 1) {
      pieces.push(silence(pause));
      t += pause;
    }
  }
  const list = join(dir, "list.txt");
  writeFileSync(list, pieces.map((p) => `file '${p}'`).join("\n"));
  const outDir = join("public", "audio", code);
  mkdirSync(outDir, { recursive: true });
  const out = join(outDir, `${part + 1}.mp3`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-ac", "1", "-ar", "24000", "-b:a", "48k", out]);
  return { src: `/audio/${code}/${part + 1}.mp3`, duration: Math.round(duration(out) * 10) / 10, lines: timed };
}

for (const code of codes) {
  const dialogue = JSON.parse(readFileSync(`src/data/dialogues/${code}.json`, "utf8")) as Dialogue;
  const manifestFile = `src/data/audio/${code}.json`;
  mkdirSync("src/data/audio", { recursive: true });
  const manifest: { code: string; parts: Record<string, AudioPart> } = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : { code, parts: {} };
  const todo = dialogue.parts.filter((p) => !manifest.parts[String(p.part)]);
  console.log(`${code}: ${todo.length} parti da fare`);
  for (let i = 0; i < todo.length; i += PARALLEL) {
    if (spent >= budget) {
      console.log(`Budget raggiunto (${spent} crediti): mi fermo.`);
      break;
    }
    const batch = todo.slice(i, i + PARALLEL);
    const results = await Promise.all(batch.map((p) => makePart(code, p.part, p.lines)));
    batch.forEach((p, k) => (manifest.parts[String(p.part)] = results[k]!));
    writeFileSync(manifestFile, JSON.stringify(manifest, null, 1));
    console.log(`  ${code}: ${Object.keys(manifest.parts).length}/${dialogue.parts.length} · crediti usati in questa corsa: ${spent}`);
  }
  if (Object.keys(manifest.parts).length === dialogue.parts.length) rmSync(join(tmp, code), { recursive: true, force: true });
}
console.log(`Fatto. Crediti usati: ${spent}`);
if (weak.length) console.log("Battute da riascoltare:\n" + weak.join("\n"));
