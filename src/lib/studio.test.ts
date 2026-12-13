import { describe, expect, it } from "vitest";
import { BITES, CLIPS, REPORTS, TERMS } from "../data/studio";
import {
  bitesForToday,
  daysToExam,
  drillAnswer,
  emptyStudio,
  forget,
  progress,
  remember,
  reportDone,
  reviewPick,
  seededShuffle,
  startDrill,
  termsForToday,
} from "./studio";

const D1 = "2026-12-14";
const D2 = "2026-12-15";

describe("contenuti", () => {
  it("ogni pezzo nomina solo parole che esistono e ha 4 opzioni con una risposta", () => {
    const ids = new Set(TERMS.map((t) => t.id));
    for (const b of BITES) {
      for (const t of b.terms) expect(ids.has(t), `${b.id} → ${t}`).toBe(true);
      expect(b.quiz.options).toHaveLength(4);
      expect(new Set(b.quiz.options).size).toBe(4);
    }
  });
  it("id unici e al massimo 3 colori", () => {
    expect(new Set(TERMS.map((t) => t.id)).size).toBe(TERMS.length);
    expect(new Set(BITES.map((b) => b.id)).size).toBe(BITES.length);
    const colors = new Set([...TERMS, ...BITES].map((x) => x.phase).filter(Boolean));
    expect(colors.size).toBeLessThanOrEqual(3);
  });
  it("i pezzi del video stanno dentro il video", () => {
    for (const c of Object.values(CLIPS)) {
      expect(c.from).toBeGreaterThanOrEqual(0);
      expect(c.to).toBeGreaterThan(c.from);
      expect(c.to).toBeLessThanOrEqual(c.src.includes("strappo") ? 17.7 : 13.4);
    }
  });
  it("nelle mini-relazioni la risposta giusta non è tra le sbagliate", () => {
    for (const r of REPORTS) for (const row of [r.row1, r.row2, r.row3]) expect(row.wrong).not.toContain(row.right);
  });
});

describe("ripetizione", () => {
  it("ricordato: torna dopo 1, 2, 3, poi 5 giorni; due volte lo stesso giorno conta una", () => {
    let s = remember(emptyStudio(), "t:shrug", D1);
    expect(s.items["t:shrug"]).toMatchObject({ days: 1, due: D2 });
    s = remember(s, "t:shrug", D1);
    expect(s.items["t:shrug"]!.days).toBe(1);
    s = remember(s, "t:shrug", D2);
    expect(s.items["t:shrug"]).toMatchObject({ days: 2, due: "2026-12-17" });
  });
  it("sbagliato: torna oggi e conta l'errore", () => {
    const s = forget(remember(emptyStudio(), "t:catch", D1), "t:catch", D2);
    expect(s.items["t:catch"]).toMatchObject({ lapses: 1, due: D2 });
  });
  it("ripasso: prima le scadute più sbagliate, mai quelle già fatte oggi, al massimo 5", () => {
    let s = emptyStudio();
    for (const id of ["a", "b", "c", "d", "e", "f", "g"]) s = remember(s, id, D1);
    s = forget(s, "c", D1);
    s = remember(s, "g", D2);
    const pick = reviewPick(s, D2);
    expect(pick[0]).toBe("c");
    expect(pick).not.toContain("g");
    expect(pick).toHaveLength(5);
  });
  it("in sessione: si ripete finché non arriva a 3 giuste, chi sbaglia torna presto", () => {
    let d = startDrill(["x", "y", "z"], () => 3);
    d = drillAnswer(d, false); // x sbagliata
    expect(d.queue).toEqual(["y", "z", "x"]);
    let guard = 0;
    while (d.queue.length && guard++ < 50) d = drillAnswer(d, true);
    expect(d.queue).toEqual([]);
    expect(d.hits).toEqual({ x: 3, y: 3, z: 3 });
  });
});

describe("piano del giorno", () => {
  it("3 parole nuove al giorno, nell'ordine, e lo stesso giorno restano quelle", () => {
    const s = emptyStudio();
    const first = termsForToday(s, D1);
    expect(first).toEqual(TERMS.slice(0, 3).map((t) => t.id));
    const started = { ...s, terms: Object.fromEntries(first.map((id) => [id, D1])) };
    expect(termsForToday(started, D1)).toEqual(first);
    expect(termsForToday(started, D2)).toEqual(TERMS.slice(3, 6).map((t) => t.id));
  });
  it("finiti i pezzi nuovi, ripete i più deboli", () => {
    let s = emptyStudio();
    s = { ...s, bites: Object.fromEntries(BITES.map((b) => [b.id, D1])) };
    for (const b of BITES) s = remember(s, `q:${b.id}`, D1);
    s = remember(s, `q:${BITES[0]!.id}`, D2);
    const today = bitesForToday(s, "2026-12-16");
    expect(today).toHaveLength(3);
    expect(today).not.toContain(BITES[0]!.id);
  });
  it("la mini-relazione toglie aiuto dopo 2 pulite di fila", () => {
    let s = reportDone(emptyStudio(), true);
    expect(s.reports.level).toBe(1);
    s = reportDone(s, true);
    expect(s.reports).toMatchObject({ level: 2, clean: 0, done: 2 });
    s = reportDone(reportDone(s, true), false);
    expect(s.reports).toMatchObject({ level: 2, clean: 0 });
  });
});

describe("progresso ed esame", () => {
  it("conta solo ciò che hai ricordato in 2 giorni", () => {
    let s = remember(emptyStudio(), "t:shrug", D1);
    expect(progress(s).arancio).toBe(0);
    s = remember(s, "t:shrug", D2);
    expect(progress(s).arancio).toBeGreaterThan(0);
  });
  it("giorni alla consegna del 23/12", () => {
    expect(daysToExam("2026-12-13")).toEqual({ deliver: 10, deadline: 14 });
  });
  it("mescolare è stabile", () => {
    expect(seededShuffle([1, 2, 3, 4], "a")).toEqual(seededShuffle([1, 2, 3, 4], "a"));
    expect([...seededShuffle([1, 2, 3, 4], "a")].sort()).toEqual([1, 2, 3, 4]);
  });
});
