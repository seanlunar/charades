import { describe, expect, it } from 'vitest';
import data from '../data/words.json';
import { DECKS, MIX_ID, deckWords } from '../data/decks';
import { fitText } from './fitText';
import { clock, currentRound, currentTeam, finishTurn, isLastTurn, ranking, type Match } from './match';
import { TiltDetector } from './tilt';
import { drawWord, wordText, type Word } from './words';

const at = (deg: number) => ({ x: Math.cos((deg * Math.PI) / 180), y: 0, z: Math.sin((deg * Math.PI) / 180) });
const hold = (d: TiltDetector, deg: number, samples = 12) => {
  const actions = [];
  for (let i = 0; i < samples; i++) {
    const a = d.feed(at(deg));
    if (a) actions.push(a);
  }
  return actions;
};
const ready = (rest = 0) => {
  const d = new TiltDetector();
  hold(d, rest);
  d.calibrate();
  hold(d, rest);
  return d;
};

describe('tilt', () => {
  it('reads down as correct and up as pass', () => {
    const d = ready();
    expect(hold(d, -70)).toEqual(['correct']);
    hold(d, 0);
    expect(hold(d, 70)).toEqual(['pass']);
  });
  it('counts one nod once, however long it is held', () => expect(hold(ready(), -80, 100)).toEqual(['correct']));
  it('needs the phone back upright before the next tilt', () => {
    const d = ready();
    hold(d, -80);
    hold(d, -45);
    expect(hold(d, -80)).toEqual([]);
    hold(d, 0);
    expect(hold(d, -80)).toEqual(['correct']);
  });
  it('registers 20 tilts in a row', () => {
    const d = ready(10);
    let n = 0;
    for (let i = 0; i < 20; i++) {
      n += hold(d, i % 2 ? 75 : -60).length;
      hold(d, 10);
    }
    expect(n).toBe(20);
  });
  it('counts the tilts a neck can manage, in both directions', () => {
    for (const rest of [-15, 0, 15]) {
      expect(hold(ready(rest), rest - 40)).toEqual(['correct']);
      expect(hold(ready(rest), rest + 40)).toEqual(['pass']);
    }
  });
  it('keeps counting when the phone does not come all the way back', () => {
    for (const slump of [-27, 27]) {
      const d = ready();
      let n = 0;
      for (let i = 0; i < 10; i++) {
        n += hold(d, slump < 0 ? -75 : 75).length; // the same way each time, such as several correct words in a row
        hold(d, slump);
      }
      expect(n).toBe(10);
    }
  });
  it('does not score when a slumped phone is straightened', () => {
    for (const slump of [-31, 31]) {
      const d = ready();
      hold(d, slump, 40);
      expect(hold(d, 0, 40)).toEqual([]);
    }
  });
  it('catches a quick flick, on fast and slow sensors', () => {
    for (const ms of [20, 50, 100, 200]) {
      const d = ready();
      const actions = [];
      for (let t = 0; t < 300; t += ms) actions.push(d.feed(at(60), ms));
      expect(actions.filter(Boolean)).toEqual(['pass']);
    }
  });
  it('ignores laughing and nodding', () => {
    const d = ready(10);
    for (let i = 0; i < 30; i++) expect([...hold(d, 28, 4), ...hold(d, -8, 4)]).toEqual([]);
  });
  it('does not score a phone picked up from a table', () => {
    const d = new TiltDetector();
    hold(d, 90);
    d.calibrate();
    expect([...hold(d, 90), ...hold(d, 0)]).toEqual([]);
  });
  it('ignores a single jolt', () => {
    const d = ready();
    expect(d.feed(at(-80))).toBeNull();
    expect(hold(d, 0)).toEqual([]);
  });
});

describe('clock', () => {
  it('shows minutes and seconds', () => expect([180, 65, 9, 0].map(clock)).toEqual(['3:00', '1:05', '0:09', '0:00']));
});

describe('words', () => {
  const words: Word[] = ['a', 'b', 'c'].map((id) => ({ id, en: id, act: true }));
  it('prefers words not seen in earlier rounds', () => expect(drawWord(words, ['a', 'c'], new Set())?.id).toBe('b'));
  it('brings back the words shown longest ago first', () => {
    for (const r of [0, 0.5, 0.99]) expect(drawWord(words, ['c', 'a', 'b'], new Set(), () => r)?.id).not.toBe('b');
  });
  it('never repeats a word from the last round, in any deck', () => {
    for (const deck of DECKS) {
      const all = deckWords(deck.id, 'describe');
      let seen: string[] = [];
      let last = new Set<string>();
      for (let round = 0; round < 30; round++) {
        const used = new Set<string>();
        for (let i = 0; i < 12; i++) {
          const word = drawWord(all, seen, used)!;
          expect(last.has(word.id), `${deck.id}: ${word.en}`).toBe(false);
          used.add(word.id);
          seen = [...seen.filter((id) => id !== word.id), word.id];
        }
        last = used;
      }
    }
  });
  it('ends when the round has used every word', () => expect(drawWord(words, [], new Set(['a', 'b', 'c']))).toBeNull());
  it('shows one line when both languages match, and falls back to English', () => {
    expect(wordText({ id: 'x', en: 'Nsima', ny: 'nsima', act: false }, 'ny')).toEqual({ main: 'Nsima' });
    expect(wordText({ id: 'x', en: 'chess', act: true }, 'ny')).toEqual({ main: 'chess' });
    expect(wordText({ id: 'x', en: 'goat', ny: 'mbuzi', act: true }, 'ny')).toEqual({ main: 'mbuzi', other: 'goat' });
  });
});

describe('match', () => {
  it('takes teams in turn, then ranks them with ties', () => {
    let m: Match = { deckId: 'food', mode: 'describe', seconds: 60, rounds: 2, turn: 0, teams: ['A', 'B', 'C'].map((name) => ({ name, scores: [] })) };
    [3, 5, 1, 4, 2, 0].forEach((points, i) => {
      expect(currentTeam(m)?.name).toBe('ABC'[i % 3]);
      expect(currentRound(m)).toBe(i < 3 ? 1 : 2);
      expect(isLastTurn(m)).toBe(i === 5);
      m = finishTurn(m, Array.from({ length: 6 }, (_, n) => ({ id: `${n}`, correct: n < points })));
    });
    expect(ranking(m.teams).map((r) => [r.team.name, r.points, r.place])).toEqual([['A', 7, 1], ['B', 7, 1], ['C', 1, 3]]);
  });
  it('never ends quick play', () => {
    const m: Match = { deckId: 'food', mode: 'describe', seconds: 60, rounds: 1, turn: 0, teams: [] };
    expect(isLastTurn(m)).toBe(false);
    expect(finishTurn(m, []).turn).toBe(1);
  });
});

describe('decks', () => {
  it('has words for every deck, and the mix holds them all', () => {
    for (const d of DECKS) expect(deckWords(d.id, 'describe').length).toBeGreaterThan(0);
    const { bible, ...rest } = data;
    expect(deckWords(MIX_ID, 'describe')).toHaveLength(Object.values(rest).flat().length);
    expect(deckWords('bible', 'describe')).toHaveLength(bible.length);
  });
  it('only uses actable words when acting', () => expect(deckWords(MIX_ID, 'act').every((w) => w.act)).toBe(true));
});

describe('fitText', () => {
  it('shrinks for long words and never breaks them', () => {
    const size = fitText('hippopotamus', 600, 300);
    expect(12 * size * 0.8).toBeLessThanOrEqual(600);
    expect(fitText('goat', 600, 300)).toBeGreaterThan(size);
  });
});
