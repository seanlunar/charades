import { StyleSheet, Switch, Text, View } from 'react-native';
import type { WordLang } from '../game/words';
import { useText } from '../i18n';
import { useStore } from '../store';
import { Choice, Header, Screen, styles as shared } from '../ui/parts';
import { color } from '../ui/theme';

const LANGS: { value: WordLang; label: string }[] = [
  { value: 'ny', label: 'Chichewa' },
  { value: 'en', label: 'English' },
];

export default function Settings() {
  const t = useText();
  const { settings, set } = useStore();
  return (
    <Screen>
      <Header title={t('settings')} />
      <Choice label={t('wordsFirst')} options={LANGS} value={settings.wordLang} onChange={(wordLang) => set({ wordLang })} />
      <Choice label={t('menusIn')} options={LANGS} value={settings.menuLang} onChange={(menuLang) => set({ menuLang })} />
      <View style={{ gap: 8 }}>
        {(['tilt', 'sound', 'vibration'] as const).map((key) => (
          <View key={key} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={shared.label}>{t(key)}</Text>
              {key === 'tilt' && <Text style={shared.body}>{t('tiltHint')}</Text>}
            </View>
            <Switch accessibilityLabel={t(key)} value={settings[key]} onValueChange={(on) => set({ [key]: on })} trackColor={{ true: color.leaf, false: '#A08A6A' }} thumbColor={color.white} />
          </View>
        ))}
      </View>
      <Text style={shared.body}>{t('draft')}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 60, borderRadius: 14, backgroundColor: color.white, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
