export type Word = { id: string; en: string; ny?: string; note?: string; act: boolean };
export type Rng = () => number;
export type WordLang = 'ny' | 'en';

/**
 * Picks the next word so that repeats come as late as possible. Words nobody has seen come first.
 * Once a deck has been played through, only the half that was shown longest ago can come up,
 * so the window shrinks as the round uses words up.
 * `seen` runs from the oldest to the latest word shown. Returns null when the round has used every word.
 */
export function drawWord(words: Word[], seen: readonly string[], usedThisRound: ReadonlySet<string>, rng: Rng = Math.random): Word | null {
  const lastShown = new Map(seen.map((id, i) => [id, i]));
  const unused = words.filter((w) => !usedThisRound.has(w.id));
  if (unused.length === 0) return null;
  let pool = unused.filter((w) => !lastShown.has(w.id));
  if (pool.length === 0) {
    pool = unused.sort((a, b) => lastShown.get(a.id)! - lastShown.get(b.id)!).slice(0, Math.max(1, Math.ceil(words.length / 2) - usedThisRound.size));
  }
  return pool[Math.floor(rng() * pool.length)];
}

/** The word to show large, and its other language when there is one worth showing. */
export function wordText(word: Word, lang: WordLang): { main: string; other?: string } {
  if (!word.ny || word.ny.toLowerCase() === word.en.toLowerCase()) return { main: word.en };
  return lang === 'ny' ? { main: word.ny, other: word.en } : { main: word.en, other: word.ny };
}
