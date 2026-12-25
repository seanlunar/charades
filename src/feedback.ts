import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useStore } from './store';

const SOURCES = {
  correct: require('../assets/sounds/correct.wav'),
  pass: require('../assets/sounds/pass.wav'),
  tick: require('../assets/sounds/tick.wav'),
  go: require('../assets/sounds/go.wav'),
  end: require('../assets/sounds/end.wav'),
};
export type Cue = keyof typeof SOURCES;

const players: Partial<Record<Cue, AudioPlayer>> = {};

/** Loads the sounds early so the first one is not late. */
export function loadSounds() {
  for (const cue of Object.keys(SOURCES) as Cue[]) players[cue] ??= createAudioPlayer(SOURCES[cue]);
}

function vibrate(cue: Cue) {
  if (cue === 'correct') return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  if (cue === 'pass') return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  if (cue === 'end') return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/** Sound and vibration are extras: a phone that refuses either must not stop the game. */
export function signal(cue: Cue) {
  const { sound, vibration } = useStore.getState().settings;
  if (vibration) vibrate(cue).catch(() => {});
  if (!sound) return;
  try {
    loadSounds();
    const player = players[cue];
    player?.seekTo(0).catch(() => {});
    player?.play();
  } catch {}
}
