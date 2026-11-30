import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SystemUI from 'expo-system-ui';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

const light = {
  bg: '#F4F6FB',
  card: '#FFFFFF',
  cardAlt: '#F8FAFC',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  primary: '#2563EB',
  primarySoft: '#E0EAFF',
  onPrimary: '#FFFFFF',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  inputBg: '#F1F5F9',
  overlay: 'rgba(15,23,42,0.45)',
  library: '#6366F1',
  news: '#0EA5E9',
  reports: '#10B981',
  quiz: '#F59E0B',
  // Ngưỡng rủi ro Fine–Kinney
  riskCritical: '#991B1B',
  riskHigh: '#EA580C',
  riskSubstantial: '#CA8A04',
  riskPossible: '#2563EB',
  riskLow: '#16A34A',
};

const dark: typeof light = {
  bg: '#0B1120',
  card: '#141C2F',
  cardAlt: '#1A2338',
  text: '#E5E9F2',
  textMuted: '#94A3B8',
  border: '#24304A',
  primary: '#5B8DEF',
  primarySoft: '#1C2C4F',
  onPrimary: '#FFFFFF',
  success: '#34D399',
  successSoft: '#123326',
  warning: '#FBBF24',
  warningSoft: '#3A2C0E',
  danger: '#F87171',
  dangerSoft: '#3B1717',
  inputBg: '#1A2338',
  overlay: 'rgba(0,0,0,0.6)',
  library: '#818CF8',
  news: '#38BDF8',
  reports: '#34D399',
  quiz: '#FBBF24',
  riskCritical: '#F87171',
  riskHigh: '#FB923C',
  riskSubstantial: '#FACC15',
  riskPossible: '#60A5FA',
  riskLow: '#34D399',
};

export type Colors = typeof light;
export type ThemeMode = 'system' | 'light' | 'dark';

export const radius = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 };
export const space = (n: number) => n * 4;

interface ThemeCtx {
  c: Colors;
  isDark: boolean;
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
}

const Ctx = createContext<ThemeCtx | null>(null);
const KEY = 'infohub.themeMode';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (v === 'light' || v === 'dark' || v === 'system') setModeState(v);
      })
      .catch(() => {});
  }, []);

  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const c = isDark ? dark : light;

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(c.bg).catch(() => {});
  }, [c.bg]);

  const value = useMemo<ThemeCtx>(
    () => ({
      c,
      isDark,
      mode,
      setMode: (m) => {
        setModeState(m);
        AsyncStorage.setItem(KEY, m).catch(() => {});
      },
    }),
    [c, isDark, mode],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTheme must be used inside ThemeProvider');
  return v;
}
