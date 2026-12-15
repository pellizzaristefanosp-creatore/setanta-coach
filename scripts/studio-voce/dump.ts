import { BITES, TERMS } from "../wt-giochi/src/data/studio";
const out: { file: string; text: string; voice: string }[] = [];
for (const b of BITES) out.push({ file: `bite-${b.id}.mp3`, text: b.say, voice: "it" });
for (const t of TERMS) {
  out.push({ file: `term-${t.id}-it.mp3`, text: `${t.it}. ${t.plain} Il trucco: ${t.trick}`, voice: "it" });
  out.push({ file: `term-${t.id}-en.mp3`, text: t.en.replace(/\s*\(.*\)/, ""), voice: "en" });
}
console.log(JSON.stringify(out));
