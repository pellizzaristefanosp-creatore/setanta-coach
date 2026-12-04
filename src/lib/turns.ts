import type { AudioLine } from "./audio";
import type { Turn, TurnPack } from "./turnSchema";

export * from "./turnSchema";

const packs: TurnPack[] = Object.values(import.meta.glob<{ default: TurnPack }>("../data/turns/*.json", { eager: true })).map((m) => m.default);

export function turnsFor(code: string, part: number): Turn[] {
  return packs.find((p) => p.code === code)?.turns.filter((t) => t.part === part) ?? [];
}

/**
 * Tutte le domande di questa parte, in ordine: l'audio si ferma a ognuna.
 * Ci si ferma appena prima della battuta che segue la riga della domanda.
 */
export function planTurns(turns: Turn[], lines: AudioLine[]): { turn: Turn; at: number }[] {
  const seen = new Set<number>();
  return turns
    .filter((t) => lines[t.line + 1] !== undefined)
    .sort((a, b) => a.line - b.line)
    .filter((t) => (seen.has(t.line) ? false : (seen.add(t.line), true)))
    .map((turn) => ({ turn, at: Math.max(0, lines[turn.line + 1]!.start - 0.15) }));
}
