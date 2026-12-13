/**
 * Il motore della schermata "Studio": ripetizione intelligente.
 *
 * Successive relearning (Rawson & Dunlosky): il primo giorno ogni cosa si ripete finché la ricordi 3 volte,
 * con altre domande in mezzo; nei giorni dopo torna a distanza crescente e basta ricordarla 1 volta.
 * "Consolidato" = ricordato in almeno 2 giorni diversi. Tutto puro: niente localStorage qui.
 */
import { BITES, EXAM, REPORTS, TERMS, type Phase } from "../data/studio";
import { addDays, daysBetween } from "./dates";
import type { ISODate } from "./types";

export type Item = {
  /** giorni diversi in cui l'hai ricordato */
  days: number;
  /** ultimo giorno in cui l'hai ricordato */
  last: ISODate | null;
  due: ISODate;
  /** volte che non lo sapevi */
  lapses: number;
};

export type StudioState = {
  version: 1;
  /** "t:<termine>" e "q:<pezzo>" */
  items: Record<string, Item>;
  /** termine → giorno in cui l'hai imparato */
  terms: Record<string, ISODate>;
  /** pezzo → giorno in cui l'hai visto la prima volta */
  bites: Record<string, ISODate>;
  reports: { done: number; level: 1 | 2 | 3; clean: number };
  /** giorni in cui hai finito lo studio */
  days: ISODate[];
};

export const NEW_TERMS_PER_DAY = 3;
export const BITES_PER_DAY = 3;
export const REVIEW_PER_DAY = 5;
/** la prima volta: 3 risposte giuste nella stessa sessione */
export const FIRST_TARGET = 3;

export function emptyStudio(): StudioState {
  return { version: 1, items: {}, terms: {}, bites: {}, reports: { done: 0, level: 1, clean: 0 }, days: [] };
}

/** Giorni di attesa dopo il giorno n in cui l'hai ricordato: 1, 2, 3, poi 5. */
export function gap(days: number): number {
  return days <= 1 ? 1 : days === 2 ? 2 : days === 3 ? 3 : 5;
}

export function remember(s: StudioState, id: string, today: ISODate): StudioState {
  const it = s.items[id] ?? { days: 0, last: null, due: today, lapses: 0 };
  if (it.last === today) return s;
  const days = it.days + 1;
  return { ...s, items: { ...s.items, [id]: { ...it, days, last: today, due: addDays(today, gap(days)) } } };
}

export function forget(s: StudioState, id: string, today: ISODate): StudioState {
  const it = s.items[id] ?? { days: 0, last: null, due: today, lapses: 0 };
  return { ...s, items: { ...s.items, [id]: { ...it, lapses: it.lapses + 1, due: today } } };
}

/** Le 5 domande vecchie di oggi: prima quelle scadute (le più sbagliate prima), poi le più deboli. */
export function reviewPick(s: StudioState, today: ISODate, n = REVIEW_PER_DAY): string[] {
  const seen = Object.entries(s.items).filter(([, it]) => it.last !== today);
  const due = seen
    .filter(([, it]) => it.due <= today)
    .sort(([, a], [, b]) => b.lapses - a.lapses || a.due.localeCompare(b.due) || a.days - b.days);
  const rest = seen
    .filter(([, it]) => it.due > today)
    .sort(([, a], [, b]) => a.days - b.days || b.lapses - a.lapses || a.due.localeCompare(b.due));
  return [...due, ...rest].slice(0, n).map(([id]) => id);
}

/** Le 3 parole di oggi: quelle già iniziate oggi, poi le prossime nell'ordine (power clean prima). */
export function termsForToday(s: StudioState, today: ISODate, n = NEW_TERMS_PER_DAY): string[] {
  const started = TERMS.filter((t) => s.terms[t.id] === today).map((t) => t.id);
  const next = TERMS.filter((t) => !s.terms[t.id]).map((t) => t.id);
  return [...started, ...next].slice(0, Math.max(n, started.length));
}

/** I pezzi di oggi: i prossimi non visti; finiti tutti, quelli con la domanda più debole (si ripete). */
export function bitesForToday(s: StudioState, today: ISODate, n = BITES_PER_DAY): string[] {
  const started = BITES.filter((b) => s.bites[b.id] === today).map((b) => b.id);
  const next = BITES.filter((b) => !s.bites[b.id]).map((b) => b.id);
  const fresh = [...started, ...next].slice(0, Math.max(n, started.length));
  if (fresh.length >= n) return fresh;
  const weak = BITES.filter((b) => !fresh.includes(b.id))
    .map((b) => ({ id: b.id, it: s.items[`q:${b.id}`] }))
    .filter((x) => x.it?.last !== today)
    .sort((a, b) => (a.it?.days ?? 0) - (b.it?.days ?? 0) || (b.it?.lapses ?? 0) - (a.it?.lapses ?? 0))
    .map((x) => x.id);
  return [...fresh, ...weak].slice(0, n);
}

export function reportForToday(s: StudioState) {
  return REPORTS[s.reports.done % REPORTS.length]!;
}

/** Mini-relazione finita: 2 pulite di fila (tutte e 3 le righe giuste al primo colpo) e l'aiuto cala. */
export function reportDone(s: StudioState, clean: boolean): StudioState {
  const r = s.reports;
  const streak = clean ? r.clean + 1 : 0;
  const up = streak >= 2 && r.level < 3;
  return { ...s, reports: { done: r.done + 1, level: up ? ((r.level + 1) as 2 | 3) : r.level, clean: up ? 0 : streak } };
}

/* ——— La coda della ripetizione dentro la sessione ——— */

export type Drill = { queue: string[]; hits: Record<string, number>; target: Record<string, number> };

export function startDrill(ids: string[], target: (id: string) => number): Drill {
  return { queue: [...ids], hits: Object.fromEntries(ids.map((id) => [id, 0])), target: Object.fromEntries(ids.map((id) => [id, target(id)])) };
}

/** Risposta alla prima della coda. Giusta: torna più in là finché non arriva al traguardo. Sbagliata: torna presto. */
export function drillAnswer(d: Drill, correct: boolean): Drill {
  const [id, ...rest] = d.queue;
  if (id === undefined) return d;
  const hits = { ...d.hits, [id]: (d.hits[id] ?? 0) + (correct ? 1 : 0) };
  if (correct && hits[id]! >= (d.target[id] ?? 1)) return { ...d, queue: rest, hits };
  const at = Math.min(rest.length, correct ? 3 : 2);
  return { ...d, queue: [...rest.slice(0, at), id, ...rest.slice(at)], hits };
}

/* ——— Progresso e conto alla rovescia ——— */

const PC_LESSONS = new Set(["8.1", "13.1"]);

export function powerCleanItems(): { id: string; phase?: Phase }[] {
  return [
    ...TERMS.filter((t) => PC_LESSONS.has(t.lesson)).map((t) => ({ id: `t:${t.id}`, phase: t.phase })),
    ...BITES.map((b) => ({ id: `q:${b.id}`, phase: b.phase })),
  ];
}

/** Quanto hai capito: per colore e in tutto. Conta solo ciò che hai ricordato in 2 giorni diversi. */
export function progress(s: StudioState) {
  const all = powerCleanItems();
  const ok = (id: string) => (s.items[id]?.days ?? 0) >= 2;
  const pct = (xs: { id: string }[]) => (xs.length ? Math.round((xs.filter((x) => ok(x.id)).length / xs.length) * 100) : 0);
  return {
    total: pct(all),
    blu: pct(all.filter((x) => x.phase === "blu")),
    arancio: pct(all.filter((x) => x.phase === "arancio")),
    verde: pct(all.filter((x) => x.phase === "verde")),
    started: all.filter((x) => s.items[x.id]).length,
    count: all.length,
  };
}

export function daysToExam(today: ISODate) {
  return { deliver: daysBetween(today, EXAM.deliver), deadline: daysBetween(today, EXAM.deadline) };
}

export function doneToday(s: StudioState, today: ISODate) {
  return s.days.includes(today);
}

export function finishDay(s: StudioState, today: ISODate): StudioState {
  return doneToday(s, today) ? s : { ...s, days: [...s.days, today] };
}

/** Mescola in modo fisso (stesso seme = stesso ordine), così le opzioni non saltano a ogni disegno. */
export function seededShuffle<T>(xs: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
