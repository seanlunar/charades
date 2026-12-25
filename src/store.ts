import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { finishTurn, type Answer, type Match, type Mode } from './game/match';
import type { WordLang } from './game/words';

export type Settings = { wordLang: WordLang; menuLang: WordLang; sound: boolean; vibration: boolean; tilt: boolean };
/** The last choices on the setup screen, kept for the next game. */
export type Setup = { mode: Mode; seconds: number; rounds: number; teamCount: number; names: string[] };

type State = {
  settings: Settings;
  setup: Setup;
  seen: string[];
  match: Match | null;
  answers: Answer[];
  set: (change: Partial<Settings>) => void;
  changeSetup: (change: Partial<Setup>) => void;
  startMatch: (match: Omit<Match, 'turn'>) => void;
  markSeen: (id: string, forget: string[]) => void;
  endRound: (answers: Answer[]) => void;
  toggleAnswer: (index: number) => void;
  commitTurn: () => void;
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      settings: { wordLang: 'ny', menuLang: 'en', sound: true, vibration: true, tilt: true },
      setup: { mode: 'describe', seconds: 60, rounds: 2, teamCount: 2, names: ['', '', '', ''] },
      seen: [],
      match: null,
      answers: [],
      set: (change) => set((s) => ({ settings: { ...s.settings, ...change } })),
      changeSetup: (change) => set((s) => ({ setup: { ...s.setup, ...change } })),
      startMatch: (match) => set({ match: { ...match, turn: 0 }, answers: [] }),
      markSeen: (id, forget) =>
        set((s) => {
          const drop = new Set(forget);
          return { seen: [...s.seen.filter((x) => x !== id && !drop.has(x)), id] };
        }),
      endRound: (answers) => set({ answers }),
      toggleAnswer: (index) => set((s) => ({ answers: s.answers.map((a, i) => (i === index ? { ...a, correct: !a.correct } : a)) })),
      commitTurn: () => set((s) => ({ match: s.match && finishTurn(s.match, s.answers), answers: [] })),
    }),
    {
      name: 'charades',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ settings, setup, seen }) => ({ settings, setup, seen }),
    },
  ),
);
