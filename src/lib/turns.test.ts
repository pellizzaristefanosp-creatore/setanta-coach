import { describe, expect, it } from "vitest";
import { planTurns, TurnPackSchema, type Turn } from "./turns";

const lines = [
  { who: "L" as const, start: 0, text: "Domanda?" },
  { who: "M" as const, start: 2, text: "Risposta." },
  { who: "L" as const, start: 5, text: "Altra domanda?" },
  { who: "M" as const, start: 7, text: "Altra risposta." },
];
const t = (line: number): Turn => ({ part: 0, line, question: "q", options: ["a", "b", "c", "d"], answer: 0, why: "w" });

describe("tocca a te", () => {
  it("si ferma appena prima della battuta dopo", () => {
    expect(planTurns([t(0)], lines)).toEqual([{ turn: t(0), at: 1.85 }]);
  });
  it("fa tutte le domande, in ordine", () => {
    expect(planTurns([t(2), t(0)], lines).map((x) => x.turn.line)).toEqual([0, 2]);
  });
  it("una sola domanda per riga", () => {
    expect(planTurns([t(0), t(0)], lines)).toHaveLength(1);
  });
  it("ignora una domanda senza battuta dopo", () => {
    expect(planTurns([t(3)], lines)).toEqual([]);
  });
  it("i pacchetti inclusi sono validi e le righe esistono", async () => {
    const files = import.meta.glob("../data/turns/*.json", { eager: true, import: "default" });
    const dialogues = import.meta.glob<{ parts: { part: number; lines: unknown[] }[] }>("../data/dialogues/*.json", { eager: true, import: "default" });
    for (const [f, p] of Object.entries(files)) {
      const r = TurnPackSchema.safeParse(p);
      expect(r.success, f).toBe(true);
      if (!r.success) continue;
      const d = dialogues[`../data/dialogues/${r.data.code}.json`];
      if (!d) continue;
      for (const tt of r.data.turns) {
        const n = d.parts.find((x) => x.part === tt.part)?.lines.length ?? 0;
        expect(tt.line + 1 < n, `${f} parte ${tt.part} riga ${tt.line}`).toBe(true);
      }
    }
  });
});
