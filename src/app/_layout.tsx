import { BowlbyOne_400Regular } from '@expo-google-fonts/bowlby-one/400Regular';
import { HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk/500Medium';
import { HankenGrotesk_700Bold } from '@expo-google-fonts/hanken-grotesk/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { color } from '../ui/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Layout() {
  const [loaded, failed] = useFonts({ BowlbyOne: BowlbyOne_400Regular, Hanken: HankenGrotesk_500Medium, HankenBold: HankenGrotesk_700Bold });
  const ready = loaded || failed !== null;

  useEffect(() => {
    if (Platform.OS !== 'web') ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
  }, []);
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;
  return (
    <Stack screenOptions={{ headerShown: false, title: 'Malawi Charades', contentStyle: { backgroundColor: color.mango } }}>
      <Stack.Screen name="play" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="results" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="final" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
