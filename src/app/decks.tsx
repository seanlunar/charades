import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DECKS, MIX, deckWords, type Deck } from '../data/decks';
import { useText } from '../i18n';
import { useStore } from '../store';
import { Chitenje } from '../ui/Chitenje';
import { Header, Screen } from '../ui/parts';
import { font } from '../ui/theme';

function DeckCard({ deck }: { deck: Deck }) {
  const t = useText();
  const ny = useStore((s) => s.settings.wordLang === 'ny');
  const [first, second] = ny ? [deck.ny, deck.en] : [deck.en, deck.ny];
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/setup', params: { deck: deck.id } })} style={({ pressed }) => [styles.card, { backgroundColor: deck.color, opacity: pressed ? 0.85 : 1 }]}>
      <View style={styles.print}>
        <Chitenje motif={deck.motif} fill={deck.print} hole={deck.color} cols={3} rows={3} size={44} />
      </View>
      <View style={styles.words}>
        <Text style={[styles.name, { color: deck.text }]}>{first}</Text>
        <Text style={[styles.small, { color: deck.text }]}>
          {second}, {deckWords(deck.id, 'describe').length} {t('words')}
        </Text>
      </View>
    </Pressable>
  );
}

export default function Decks() {
  const t = useText();
  return (
    <Screen>
      <Header title={t('pickDeck')} />
      <View style={{ gap: 12 }}>
        {[MIX, ...DECKS].map((d) => (
          <DeckCard key={d.id} deck={d} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 104, borderRadius: 20, overflow: 'hidden', justifyContent: 'center' },
  print: { position: 'absolute', right: 0, top: -4 },
  words: { padding: 18, paddingRight: 146, gap: 4 },
  name: { fontFamily: font.display, fontSize: 21, lineHeight: 26 },
  small: { fontFamily: font.bold, fontSize: 15 },
});
