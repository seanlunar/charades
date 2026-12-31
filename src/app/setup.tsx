import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { deckWords, getDeck } from '../data/decks';
import { ROUND_SECONDS, type Mode } from '../game/match';
import { useText } from '../i18n';
import { useStore } from '../store';
import { Button, Choice, Header, Screen, styles as shared } from '../ui/parts';
import { color, font } from '../ui/theme';

const MIN_TO_ACT = 15;
const numbers = (...values: number[]) => values.map((value) => ({ value, label: String(value) }));

export default function Setup() {
  const t = useText();
  const deck = getDeck(String(useLocalSearchParams().deck));
  const { settings, setup, changeSetup, startMatch } = useStore();
  const canAct = deckWords(deck.id, 'act').length >= MIN_TO_ACT;
  const mode: Mode = canAct ? setup.mode : 'describe';
  const setupTitle = settings.wordLang === 'ny' ? deck.ny : deck.en;
  const name = (i: number) => setup.names[i].trim() || `${t('team')} ${i + 1}`;

  const start = () => {
    startMatch({
      deckId: deck.id,
      mode,
      seconds: setup.seconds,
      rounds: setup.rounds,
      teams: Array.from({ length: setup.teamCount }, (_, i) => ({ name: name(i), scores: [] })),
    });
    router.push('/play');
  };

  return (
    <Screen footer={<Button label={t('start')} onPress={start} />}>
      <Header title={setupTitle} />
      <View style={{ gap: 8 }}>
        {canAct ? (
          <Choice<Mode>
            label={t('mode')}
            value={mode}
            onChange={(m) => changeSetup({ mode: m })}
            options={[
              { value: 'describe', label: t('describe') },
              { value: 'act', label: t('act') },
            ]}
          />
        ) : null}
        <Text style={shared.body}>{canAct ? t(mode === 'act' ? 'actHint' : 'describeHint') : t('noAct')}</Text>
      </View>
      <Choice label={`${t('roundLength')} (${t('minutes')})`} value={setup.seconds} onChange={(seconds) => changeSetup({ seconds })} options={ROUND_SECONDS.map((value) => ({ value, label: String(value / 60) }))} />
      <Choice label={t('teams')} value={setup.teamCount} onChange={(teamCount) => changeSetup({ teamCount })} options={[{ value: 0, label: t('noTeams') }, ...numbers(2, 3, 4)]} />
      {setup.teamCount > 0 && (
        <>
          <View style={styles.names}>
            {Array.from({ length: setup.teamCount }, (_, i) => (
              <TextInput
                key={i}
                accessibilityLabel={`${t('team')} ${i + 1}`}
                placeholder={`${t('team')} ${i + 1}`}
                placeholderTextColor={color.soft}
                value={setup.names[i]}
                maxLength={16}
                onChangeText={(text) => changeSetup({ names: setup.names.map((n, j) => (j === i ? text : n)) })}
                style={styles.input}
              />
            ))}
          </View>
          <Choice label={t('roundsEach')} value={setup.rounds} onChange={(rounds) => changeSetup({ rounds })} options={numbers(1, 2, 3, 5)} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  names: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: { flexGrow: 1, flexBasis: '45%', minWidth: 0, minHeight: 52, borderRadius: 14, backgroundColor: color.white, paddingHorizontal: 14, fontFamily: font.bold, fontSize: 17, color: color.ink },
});
