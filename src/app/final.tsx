import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { ranking } from '../game/match';
import { useText } from '../i18n';
import { useStore } from '../store';
import { Chitenje } from '../ui/Chitenje';
import { Button, Screen } from '../ui/parts';
import { color, font } from '../ui/theme';

export default function Final() {
  const t = useText();
  const match = useStore((s) => s.match);
  const startMatch = useStore((s) => s.startMatch);
  if (!match) return <Redirect href="/" />;
  const places = ranking(match.teams);
  const winners = places.filter((p) => p.place === 1);

  const again = () => {
    startMatch({ ...match, teams: match.teams.map((x) => ({ name: x.name, scores: [] })) });
    router.replace('/play');
  };

  return (
    <Screen
      footer={
        <>
          <Button label={t('playAgain')} onPress={again} />
          <Button kind="plain" label={t('home')} onPress={() => router.dismissTo('/')} />
        </>
      }
    >
      <View style={styles.banner}>
        <View style={StyleSheet.absoluteFill}>
          <Chitenje motif="diamonds" fill="#F2663F" hole={color.tomato} cols={14} rows={5} />
        </View>
        <View style={styles.plate}>
          <Text accessibilityRole="header" style={styles.winner}>
            {winners.length === 1 ? `${winners[0].team.name} ${t('wins')}` : t('draw')}
          </Text>
        </View>
      </View>
      <View style={{ gap: 8 }}>
        {places.map(({ team, points, place }, i) => (
          <View key={i} style={[styles.row, place === 1 && { backgroundColor: color.ink }]}>
            <Text style={[styles.team, place === 1 && { color: color.white }]}>
              {place}. {team.name}
            </Text>
            <Text style={[styles.points, place === 1 && { color: color.white }]}>{points}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { height: 230, borderRadius: 24, overflow: 'hidden', backgroundColor: color.tomato, justifyContent: 'center', padding: 24 },
  plate: { backgroundColor: color.white, borderRadius: 16, padding: 18 },
  winner: { fontFamily: font.display, fontSize: 30, lineHeight: 36, color: color.ink, textAlign: 'center' },
  row: { minHeight: 64, borderRadius: 16, backgroundColor: color.white, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  team: { flex: 1, fontFamily: font.bold, fontSize: 19, color: color.ink },
  points: { fontFamily: font.display, fontSize: 28, lineHeight: 34, color: color.ink },
});
