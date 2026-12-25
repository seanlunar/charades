import { StyleSheet, Text, View } from 'react-native';
import { useText } from '../i18n';
import { Header, Screen, styles as shared } from '../ui/parts';
import { color, font } from '../ui/theme';

export default function How() {
  const t = useText();
  return (
    <Screen>
      <Header title={t('howTo')} />
      <View style={{ gap: 18 }}>
        {(['how1', 'how2', 'how3', 'how4', 'how5'] as const).map((key, i) => (
          <View key={key} style={styles.step}>
            <Text style={styles.number}>{i + 1}</Text>
            <Text style={[shared.body, { flex: 1 }]}>{t(key)}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: 14 },
  number: { fontFamily: font.display, fontSize: 26, lineHeight: 30, width: 28, color: color.tomato },
});
