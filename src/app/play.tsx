import { useKeepAwake } from 'expo-keep-awake';
import { Redirect, router } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { deckWords, getDeck } from '../data/decks';
import { loadSounds, signal } from '../feedback';
import { fitText } from '../game/fitText';
import { clock, currentRound, currentTeam, type Answer, type Match } from '../game/match';
import type { TiltAction } from '../game/tilt';
import { drawWord, wordText, type Word } from '../game/words';
import { useText } from '../i18n';
import { useStore } from '../store';
import { useTilt } from '../useTilt';
import { Button } from '../ui/parts';
import { color, font } from '../ui/theme';

const FLASH_MS = 500;
const STILL_MS = 700; // how long to hold the phone up before the countdown starts

type Phase = 'wait' | 'count' | 'live' | 'paused';

export default function Play() {
  const match = useStore((s) => s.match);
  return match ? <Round match={match} /> : <Redirect href="/" />;
}

function Round({ match }: { match: Match }) {
  useKeepAwake();
  const t = useText();
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { wordLang, tilt } = useStore((s) => s.settings);
  const markSeen = useStore((s) => s.markSeen);
  const endRound = useStore((s) => s.endRound);

  const deck = getDeck(match.deckId);
  const words = useMemo(() => deckWords(match.deckId, match.mode), [match.deckId, match.mode]);

  const [phase, setPhase] = useState<Phase>('wait');
  const [count, setCount] = useState(3);
  const [left, setLeft] = useState(match.seconds);
  const [word, setWord] = useState<Word | null>(null);
  const [flash, setFlash] = useState<TiltAction | null>(null);

  const answers = useRef<Answer[]>([]);
  const used = useRef(new Set<string>());
  const remaining = useRef(match.seconds * 1000);
  const still = useRef(0);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const done = useRef(false);

  const finish = useCallback(
    (unanswered: Word | null) => {
      if (done.current) return;
      done.current = true;
      clearTimeout(flashTimer.current);
      endRound(unanswered ? [...answers.current, { id: unanswered.id, correct: false }] : answers.current);
      signal('end');
      router.replace('/results');
    },
    [endRound],
  );

  const nextWord = useCallback(() => {
    const draw = () => drawWord(words, useStore.getState().seen, used.current);
    let next = draw();
    if (!next) {
      // A long round can go through a whole deck: carry on with the words shown longest ago.
      used.current.clear();
      next = draw();
    }
    setFlash(null);
    setWord(next);
    if (!next) return finish(null);
    used.current.add(next.id);
    markSeen(next.id);
  }, [words, markSeen, finish]);

  const mark = (action: TiltAction) => {
    if (phase !== 'live' || flash || !word) return;
    answers.current.push({ id: word.id, correct: action === 'correct' });
    setFlash(action);
    signal(action);
    flashTimer.current = setTimeout(nextWord, FLASH_MS);
  };

  const beginCount = () => {
    if (phase !== 'wait') return;
    setCount(3);
    setPhase('count');
    signal('tick');
  };

  const sensor = useTilt(tilt, mark, (upright, ms) => {
    still.current = phase === 'wait' && upright ? still.current + ms : 0;
    if (still.current >= STILL_MS) beginCount();
  });

  const pause = useCallback(() => setPhase((p) => (p === 'paused' ? p : 'paused')), []);

  // Hold the screen sideways while playing.
  useEffect(() => {
    loadSounds();
    if (Platform.OS === 'web') return;
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    return () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
    };
  }, []);

  useEffect(() => () => clearTimeout(flashTimer.current), []);

  // Leaving the app or pressing Android's back button pauses instead of losing the round.
  useEffect(() => {
    const app = AppState.addEventListener('change', (state) => state !== 'active' && pause());
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      pause();
      return true;
    });
    return () => {
      app.remove();
      back.remove();
    };
  }, [pause]);

  const { calibrate } = sensor;
  useEffect(() => {
    if (phase !== 'count') return;
    const timer = setTimeout(() => {
      if (count > 1) {
        setCount(count - 1);
        signal('tick');
        return;
      }
      calibrate();
      signal('go');
      if (!word) nextWord();
      setPhase('live');
    }, 1000);
    return () => clearTimeout(timer);
    // calibrate only touches the detector, which never changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, count]);

  const current = useRef<Word | null>(null);
  useEffect(() => {
    current.current = flash ? null : word;
  }, [word, flash]);

  useEffect(() => {
    if (phase !== 'live') return;
    const end = Date.now() + remaining.current;
    let shown = Math.ceil(remaining.current / 1000);
    const timer = setInterval(() => {
      remaining.current = Math.max(0, end - Date.now());
      const seconds = Math.ceil(remaining.current / 1000);
      if (seconds !== shown) {
        shown = seconds;
        setLeft(seconds);
        if (seconds > 0 && seconds <= 5) signal('tick');
      }
      if (remaining.current === 0) finish(current.current);
    }, 100);
    return () => {
      clearInterval(timer);
      remaining.current = Math.max(0, end - Date.now());
    };
  }, [phase, finish]);

  const quit = () => {
    done.current = true;
    router.dismissTo('/');
  };

  const team = currentTeam(match);
  const bg = flash === 'correct' ? color.leaf : flash === 'pass' ? color.pass : deck.color;
  const fg = flash === 'correct' ? color.white : flash === 'pass' ? color.ink : deck.text;
  const pad = { paddingTop: inset.top + 12, paddingBottom: inset.bottom + 12, paddingLeft: inset.left + 20, paddingRight: inset.right + 20 };
  const boxW = width - inset.left - inset.right - 40;
  const boxH = height - inset.top - inset.bottom - 190;
  const big = (text: string, max?: number) => {
    const size = fitText(text, boxW, boxH, max);
    return <Text style={[styles.big, { color: fg, fontSize: size, lineHeight: size * 1.12 }]}>{text}</Text>;
  };

  if (phase === 'paused') {
    return (
      <View style={[styles.fill, pad, { backgroundColor: color.mango }]}>
        <View style={styles.panel}>
          <Text style={[styles.big, { fontSize: 36, lineHeight: 42, color: color.ink, marginBottom: 12 }]}>{t('paused')}</Text>
          <Button
            label={t('resume')}
            onPress={() => {
              still.current = 0;
              if (flash) {
                clearTimeout(flashTimer.current);
                nextWord();
              }
              if (!done.current) setPhase('wait');
            }}
          />
          <Button kind="plain" label={t('quit')} onPress={quit} />
        </View>
      </View>
    );
  }

  if (phase === 'wait') {
    return (
      <Pressable accessibilityRole="button" onPress={beginCount} style={[styles.fill, pad, { backgroundColor: deck.color }]}>
        <StatusBar hidden />
        <Text style={[styles.meta, { color: fg }]}>{team ? `${team.name}, ${t('round')} ${currentRound(match)} ${t('of')} ${match.rounds}` : wordLang === 'ny' ? deck.ny : deck.en}</Text>
        <View style={styles.middle}>
          {big(t('phoneUp'), 60)}
          {sensor.available && <Text style={[styles.hint, { color: fg }]}>{t('phoneUpHint')}</Text>}
        </View>
        <Text style={[styles.meta, { color: fg, textDecorationLine: 'underline' }]}>{t('tapToStart')}</Text>
      </Pressable>
    );
  }

  if (phase === 'count') {
    return (
      <View style={[styles.fill, pad, { backgroundColor: deck.color }]}>
        <StatusBar hidden />
        <View style={styles.middle}>{big(String(count), 200)}</View>
      </View>
    );
  }

  const shown = word && wordText(word, wordLang);
  return (
    <View style={[styles.fill, pad, { backgroundColor: bg }]}>
      <StatusBar hidden />
      <View style={styles.top}>
        <Text accessibilityLabel={`${left} ${t('seconds')}`} style={[styles.timer, { color: fg }]}>
          {clock(left)}
        </Text>
        <Pressable accessibilityRole="button" onPress={pause} style={styles.pause}>
          <Text style={[styles.meta, { color: fg, textDecorationLine: 'underline' }]}>{t('pause')}</Text>
        </Pressable>
      </View>
      <View accessibilityLiveRegion="polite" style={styles.middle}>
        {flash ? big(t(flash), 90) : shown && big(shown.main)}
        {!flash && shown?.other && <Text style={[styles.other, { color: fg }]}>{shown.other}</Text>}
      </View>
      <View style={styles.actions}>
        {(['pass', 'correct'] as const).map((a) => (
          <Pressable key={a} accessibilityRole="button" onPress={() => mark(a)} style={({ pressed }) => [styles.action, { backgroundColor: a === 'correct' ? color.white : color.ink, opacity: pressed ? 0.8 : 1 }]}>
            <Text style={[styles.actionText, { color: a === 'correct' ? color.ink : color.white }]}>{t(a)}</Text>
            {sensor.available && <Text style={[styles.actionHint, { color: a === 'correct' ? color.ink : color.white }]}>{t(a === 'correct' ? 'tiltDown' : 'tiltUp')}</Text>}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: { flex: 1, width: '100%', maxWidth: 420, alignSelf: 'center', justifyContent: 'center', gap: 10 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 48 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  big: { fontFamily: font.display, textAlign: 'center' },
  other: { fontFamily: font.bold, fontSize: 24, textAlign: 'center' },
  hint: { fontFamily: font.bold, fontSize: 18, lineHeight: 26, textAlign: 'center', maxWidth: 480 },
  meta: { fontFamily: font.bold, fontSize: 18, textAlign: 'center' },
  timer: { fontFamily: font.display, fontSize: 38, lineHeight: 46, fontVariant: ['tabular-nums'] },
  pause: { minHeight: 44, minWidth: 64, alignItems: 'flex-end', justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 12 },
  action: { flex: 1, minHeight: 64, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontFamily: font.bold, fontSize: 20 },
  actionHint: { fontFamily: font.body, fontSize: 14 },
});
