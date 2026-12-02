import { writeFileSync, existsSync } from "node:fs";
const V = { P: "JBFqnCBsd6RMkjVDRZzb", S: "bIHbv24MWmeRgasZH58o" };
const L = [
  ["p1", "P", "Guarda bene, Ste. Questo… è lo strappo."],
  ["s1", "S", "Mamma mia, che velocità!"],
  ["p2", "P", "Ora, al rallentatore. Il bilanciere sale vicino agli stinchi…"],
  ["p3", "P", "tocca le anche…"],
  ["p4", "P", "e via, sotto! Braccia tese."],
];
for (const [id, who, text] of L) {
  if (existsSync(id + ".mp3")) continue;
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${V[who]}?output_format=mp3_44100_128`, { method: "POST", headers: { "xi-api-key": "proxy-injected", "content-type": "application/json" }, body: JSON.stringify({ text, model_id: "eleven_v4", language_code: "it" }) });
  if (!r.ok) { console.log(id, r.status, (await r.text()).slice(0, 200)); process.exit(1); }
  writeFileSync(id + ".mp3", Buffer.from(await r.arrayBuffer())); console.log(id, "ok", r.headers.get("character-cost"));
}
