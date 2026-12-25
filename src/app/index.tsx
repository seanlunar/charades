import { router } from 'expo-router';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useText } from '../i18n';
import { Hero } from '../ui/Hero';
import { Button, Screen } from '../ui/parts';
import { color, font } from '../ui/theme';

export default function Home() {
  const t = useText();
  const { width, height } = useWindowDimensions();
  return (
    <Screen
      footer={
        <>
          <Button label={t('play')} onPress={() => router.push('/decks')} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button kind="plain" label={t('howTo')} onPress={() => router.push('/how')} />
            </View>
            <View style={{ flex: 1 }}>
              <Button kind="plain" label={t('settings')} onPress={() => router.push('/settings')} />
            </View>
          </View>
        </>
      }
    >
      <View style={styles.center}>
        <Hero width={Math.max(180, Math.min(width - 40, height * 0.46, 420))} word="NSIMA" />
        <Text accessibilityRole="header" style={styles.name}>
          Malawi Charades
        </Text>
        <Text style={styles.tagline}>{t('tagline')}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  name: { fontFamily: font.display, fontSize: 40, lineHeight: 44, color: color.ink, textAlign: 'center' },
  tagline: { fontFamily: font.bold, fontSize: 18, color: color.ink, textAlign: 'center' },
});
