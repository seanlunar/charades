import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { getWord } from '../data/decks';
import { currentTeam, isLastTurn, score, total } from '../game/match';
import { wordText } from '../game/words';
import { useText } from '../i18n';
import { useStore } from '../store';
import { Button, Screen, styles as shared } from '../ui/parts';
import { color, font } from '../ui/theme';

export default function Results() {
  const t = useText();
  const { match, answers, toggleAnswer, commitTurn } = useStore();
  const lang = useStore((s) => s.settings.wordLang);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => back.remove();
  }, []);

  if (!match) return <Redirect href="/" />;
  const team = currentTeam(match);
  const last = isLastTurn(match);
  const points = score(answers);
  const upNext = match.teams.length ? match.teams[(match.turn + 1) % match.teams.length].name : '';

  const go = () => {
    commitTurn();
    router.replace(last ? '/final' : '/play');
  };

  return (
    <Screen
      footer={
        <>
          <Button label={!team ? t('again') : last ? t('seeWinner') : `${t('next')}: ${upNext}`} onPress={go} />
          {!team && <Button kind="plain" label={t('changeDeck')} onPress={() => router.dismissTo('/decks')} />}
        </>
      }
    >
      <View>
        <Text style={shared.label}>{t('timeUp')}</Text>
        <View style={styles.scoreRow}>
          <Text accessibilityRole="header" style={styles.score}>
            {points}
          </Text>
          <Text style={styles.scoreText}>
            {team ? `${team.name}\n${total(team) + points} ${t('points')}` : t('correct')}
          </Text>
        </View>
      </View>
      <Text style={shared.body}>{answers.length ? t('fixHint') : t('noWords')}</Text>
      <View style={{ gap: 8 }}>
        {answers.map((a, i) => {
          const word = getWord(a.id);
          if (!word) return null;
          const { main, other } = wordText(word, lang);
          return (
            <Pressable key={a.id} accessibilityRole="switch" accessibilityState={{ checked: a.correct }} aria-checked={a.correct} accessibilityLabel={main} onPress={() => toggleAnswer(i)} style={[styles.row, { backgroundColor: a.correct ? color.leaf : color.white }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.word, { color: a.correct ? color.white : color.ink }]}>{main}</Text>
                {(other || word.note) && <Text style={[styles.note, { color: a.correct ? color.white : color.soft }]}>{[other, word.note].filter(Boolean).join('. ')}</Text>}
              </View>
              <Text style={[styles.mark, { color: a.correct ? color.white : color.soft }]}>{t(a.correct ? 'correct' : 'pass')}</Text>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  score: { fontFamily: font.display, fontSize: 96, lineHeight: 108, color: color.ink },
  scoreText: { flex: 1, fontFamily: font.bold, fontSize: 22, lineHeight: 30, color: color.ink },
  row: { minHeight: 60, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  word: { fontFamily: font.bold, fontSize: 18 },
  note: { fontFamily: font.body, fontSize: 15, lineHeight: 21 },
  mark: { fontFamily: font.bold, fontSize: 15 },
});
