import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useText } from '../i18n';
import { color, font } from './theme';

export function Screen({ children, footer, bg = color.mango, light = false }: { children: ReactNode; footer?: ReactNode; bg?: string; light?: boolean }) {
  const inset = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <StatusBar style={light ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: inset.top + 16, paddingBottom: footer ? 24 : inset.bottom + 24 }]}>{children}</ScrollView>
      {footer && <View style={[styles.footer, { paddingBottom: inset.bottom + 16 }]}>{footer}</View>}
    </View>
  );
}

export function Header({ title }: { title: string }) {
  const t = useText();
  return (
    <View style={styles.header}>
      <Pressable accessibilityRole="button" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.back}>
        <Text style={styles.backText}>{t('back')}</Text>
      </Pressable>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

type ButtonProps = { label: string; onPress: () => void; kind?: 'main' | 'plain' };

export function Button({ label, onPress, kind = 'main' }: ButtonProps) {
  const main = kind === 'main';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, main ? styles.main : styles.plain, pressed && { transform: [{ scale: 0.97 }] }]}>
      <Text style={[styles.buttonText, { color: main ? color.white : color.ink, fontSize: main ? 20 : 17 }]}>{label}</Text>
    </Pressable>
  );
}

export function Choice<T extends string | number>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (value: T) => void }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.label}>{label}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.choices}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable key={o.value} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} onPress={() => onChange(o.value)} style={[styles.choice, on && { backgroundColor: color.ink }]}>
              <Text style={[styles.choiceText, on && { color: color.white }]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export const styles = StyleSheet.create({
  content: { flexGrow: 1, width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 20, gap: 24 },
  footer: { width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 12, gap: 10 },
  header: { gap: 12, alignItems: 'flex-start' },
  back: { minHeight: 44, justifyContent: 'center', paddingRight: 16 },
  backText: { fontFamily: font.bold, fontSize: 17, color: color.ink, textDecorationLine: 'underline' },
  title: { fontFamily: font.display, fontSize: 32, lineHeight: 38, color: color.ink },
  button: { minHeight: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  main: { backgroundColor: color.ink },
  plain: { backgroundColor: color.white, minHeight: 52 },
  buttonText: { fontFamily: font.bold, textAlign: 'center' },
  label: { fontFamily: font.bold, fontSize: 17, color: color.ink },
  choices: { flexDirection: 'row', gap: 8 },
  choice: { flex: 1, minHeight: 52, borderRadius: 14, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center', padding: 8 },
  choiceText: { fontFamily: font.bold, fontSize: 17, color: color.ink, textAlign: 'center' },
  body: { fontFamily: font.body, fontSize: 17, lineHeight: 25, color: color.ink },
});
