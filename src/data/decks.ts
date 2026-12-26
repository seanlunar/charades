import words from './words.json';
import type { Mode } from '../game/match';
import type { Word } from '../game/words';

export type Motif = 'rings' | 'diamonds' | 'waves' | 'leaves' | 'zigzag';
export type Deck = { id: string; ny: string; en: string; color: string; print: string; text: string; motif: Motif; /** Left out of "Everything mixed", so players choose it on purpose. */ separate?: boolean };

const WHITE = '#FFFFFF';
const INK = '#1C1210';

export const DECKS: Deck[] = [
  { id: 'food', ny: 'Zakudya', en: 'Food', color: '#D9381A', print: '#F2663F', text: WHITE, motif: 'rings' },
  { id: 'animals', ny: 'Nyama', en: 'Animals', color: '#12703F', print: '#2C9159', text: WHITE, motif: 'leaves' },
  { id: 'places', ny: 'Malo ndi mayendedwe', en: 'Places and transport', color: '#0A5CA0', print: '#2B7FC6', text: WHITE, motif: 'waves' },
  { id: 'daily', ny: 'Moyo wa tsiku ndi tsiku', en: 'Daily life', color: '#F58AB0', print: '#FBAFC9', text: INK, motif: 'zigzag' },
  { id: 'culture', ny: 'Zikhalidwe', en: 'Culture and music', color: '#5A2A84', print: '#7B48A8', text: WHITE, motif: 'diamonds' },
  { id: 'famous', ny: 'Anthu otchuka', en: 'Famous people', color: '#2A1A17', print: '#4E342E', text: WHITE, motif: 'rings' },
  { id: 'jobs', ny: 'Ntchito ndi masewera', en: 'Jobs and sports', color: '#0B7A7A', print: '#2A9B9B', text: WHITE, motif: 'diamonds' },
  { id: 'things', ny: 'Zinthu', en: 'Things around us', color: '#F47B20', print: '#FF9C50', text: INK, motif: 'zigzag' },
  { id: 'funny', ny: 'Zoseketsa', en: 'Funny moments and feelings', color: '#C5D62B', print: '#DCEA5E', text: INK, motif: 'waves' },
  { id: 'bible', ny: 'Baibulo', en: 'Bible', color: '#8A1538', print: '#AE3459', text: WHITE, motif: 'leaves', separate: true },
];

export const MIX_ID = 'mix';
export const MIX: Deck = { id: MIX_ID, ny: 'Zonse', en: 'Everything mixed', color: '#FFFFFF', print: '#FFE3A3', text: INK, motif: 'diamonds' };

const byDeck: Record<string, Word[]> = words;

export const getDeck = (id: string) => DECKS.find((d) => d.id === id) ?? MIX;

export function deckWords(id: string, mode: Mode): Word[] {
  const all = id === MIX_ID ? DECKS.filter((d) => !d.separate).flatMap((d) => byDeck[d.id] ?? []) : (byDeck[id] ?? []);
  return mode === 'act' ? all.filter((w) => w.act) : all;
}

const index = new Map(Object.values(byDeck).flat().map((w) => [w.id, w]));
export const getWord = (id: string) => index.get(id);
