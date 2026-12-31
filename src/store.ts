import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { ROUND_SECONDS, finishTurn, type Answer, type Match, type Mode } from './game/match';
import type { WordLang } from './game/words';

export type Settings = { wordLang: WordLang; menuLang: WordLang; sound: boolean; vibration: boolean; tilt: boolean };
/** The last choices on the setup screen, kept for the next game. */
export type Setup = { mode: Mode; seconds: number; rounds: number; teamCount: number; names: string[] };

type State = {
  settings: Settings;
  setup: Setup;
  /** Ids of words already shown, oldest first. */
  seen: string[];
  match: Match | null;
  answers: Answer[];
  set: (change: Partial<Settings>) => void;
  changeSetup: (change: Partial<Setup>) => void;
  startMatch: (match: Omit<Match, 'turn'>) => void;
  markSeen: (id: string) => void;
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
      markSeen: (id) => set((s) => ({ seen: [...s.seen.filter((x) => x !== id), id] })),
      endRound: (answers) => set({ answers }),
      toggleAnswer: (index) => set((s) => ({ answers: s.answers.map((a, i) => (i === index ? { ...a, correct: !a.correct } : a)) })),
      commitTurn: () => set((s) => ({ match: s.match && finishTurn(s.match, s.answers), answers: [] })),
    }),
    {
      name: 'charades',
      version: 2,
      // Version 1 also had rounds of 30 and 90 seconds.
      migrate: (saved) => {
        const old = saved as Pick<State, 'settings' | 'setup' | 'seen'>;
        return ROUND_SECONDS.includes(old.setup.seconds) ? old : { ...old, setup: { ...old.setup, seconds: 60 } };
      },
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ settings, setup, seen }) => ({ settings, setup, seen }),
    },
  ),
);
