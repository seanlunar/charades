export type Word = { id: string; en: string; ny?: string; note?: string; act: boolean };
export type Rng = () => number;
export type WordLang = 'ny' | 'en';

export type Draw = { word: Word; restarted: boolean };

/**
 * Picks a word that has not been seen in earlier rounds. Once every word has been seen the deck
 * starts again, but a word never repeats within a round. Returns null when the round has used them all.
 */
export function drawWord(words: Word[], seen: ReadonlySet<string>, usedThisRound: ReadonlySet<string>, rng: Rng = Math.random): Draw | null {
  const unused = words.filter((w) => !usedThisRound.has(w.id));
  if (unused.length === 0) return null;
  const fresh = unused.filter((w) => !seen.has(w.id));
  const pool = fresh.length > 0 ? fresh : unused;
  return { word: pool[Math.floor(rng() * pool.length)], restarted: fresh.length === 0 };
}

/** The word to show large, and its other language when there is one worth showing. */
export function wordText(word: Word, lang: WordLang): { main: string; other?: string } {
  if (!word.ny || word.ny.toLowerCase() === word.en.toLowerCase()) return { main: word.en };
  return lang === 'ny' ? { main: word.ny, other: word.en } : { main: word.en, other: word.ny };
}
