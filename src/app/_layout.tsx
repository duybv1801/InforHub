import { DarkTheme, DefaultTheme, SplashScreen, Stack, ThemeProvider as NavThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nProvider, useI18n } from '@/i18n';
import { DataProvider, useData } from '@/store';
import { ThemeProvider, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <I18nProvider>
          <DataProvider>
            <RootNavigator />
          </DataProvider>
        </I18nProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const { c, isDark } = useTheme();
  const { t } = useI18n();
  const { ready, user, isAdmin } = useData();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: { ...base.colors, background: c.bg, card: c.card, text: c.text, border: c.border, primary: c.primary },
    };
  }, [isDark, c]);

  if (!ready) return null;

  return (
    <NavThemeProvider value={navTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.card },
          headerTintColor: c.text,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: c.bg },
        }}
      >
        <Stack.Protected guard={!user}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Protected guard={!!user}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="library/[id]" options={{ title: '' }} />
          <Stack.Screen name="chat" options={{ title: t('chat.title') }} />
          <Stack.Screen name="news/[id]" options={{ title: '' }} />
          <Stack.Screen name="reports/daily" options={{ title: t('reports.newDaily') }} />
          <Stack.Screen name="reports/proposal" options={{ title: t('reports.newProposal') }} />
          <Stack.Screen name="reports/view" options={{ title: '' }} />
          <Stack.Screen name="reports/safety" options={{ title: t('safety.title') }} />
          <Stack.Screen name="reports/safety-view" options={{ title: t('safety.view') }} />
          <Stack.Screen name="reports/ticket" options={{ title: t('safety.ticket') }} />
          <Stack.Screen name="hazard/index" options={{ title: t('hazard.map') }} />
          <Stack.Screen name="hazard/zone" options={{ title: '' }} />
          <Stack.Screen name="hazard/[id]" options={{ title: t('hazard.detail') }} />
          <Stack.Screen name="quiz/[id]" options={{ title: '' }} />
          <Stack.Screen name="quiz/take" options={{ title: '', gestureEnabled: false }} />
          <Stack.Screen name="quiz/attempt" options={{ title: t('quiz.review') }} />

          <Stack.Protected guard={isAdmin}>
            <Stack.Screen name="library/edit" options={{ title: t('library.add'), presentation: 'modal' }} />
            <Stack.Screen name="news/edit" options={{ title: t('news.add'), presentation: 'modal' }} />
            <Stack.Screen name="quiz/question" options={{ title: t('quiz.newQuestion'), presentation: 'modal' }} />
            <Stack.Screen name="quiz/test-edit" options={{ title: t('quiz.newTest'), presentation: 'modal' }} />
          </Stack.Protected>
        </Stack.Protected>
      </Stack>
    </NavThemeProvider>
  );
}
