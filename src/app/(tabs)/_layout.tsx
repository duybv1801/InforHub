import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive, type IconName } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { currentShift } from '@/store/safety';
import { useTheme } from '@/theme';
import { toDateKey } from '@/utils';

export default function TabsLayout() {
  const { c } = useTheme();
  const { t } = useI18n();
  const { isTablet } = useResponsive();
  const insets = useSafeAreaInsets();
  const { db, user, isAdmin } = useData();

  const unreadReports = isAdmin
    ? db.dailyReports.filter((r) => !r.readByAdmin).length +
      db.proposals.filter((p) => !p.readByAdmin).length +
      db.tickets.filter((x) => x.status === 'open').length +
      db.hazardReports.filter((x) => x.status === 'queued').length
    : 0;
  const shiftNow = currentShift();
  const missingToday =
    !isAdmin &&
    (!db.dailyReports.some((r) => r.userId === user?.id && r.date === toDateKey()) ||
      !db.safetyChecks.some((x) => x.userId === user?.id && x.date === shiftNow.date && x.shift === shiftNow.shift));

  const icon =
    (name: IconName, active: IconName) =>
    ({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) => (
      <Ionicons name={focused ? active : name} size={isTablet ? 22 : size - 2} color={color as string} />
    );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        tabBarPosition: isTablet ? 'left' : 'bottom',
        tabBarVariant: isTablet ? 'material' : 'uikit',
        tabBarLabelPosition: isTablet ? 'below-icon' : undefined,
        tabBarStyle: {
          backgroundColor: c.card,
          borderTopColor: c.border,
          borderRightColor: c.border,
          ...(isTablet
            ? { width: 104, paddingTop: insets.top + 12 }
            : { height: 60 + (Platform.OS === 'web' ? 0 : insets.bottom), paddingTop: 6 }),
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600', letterSpacing: -0.1 },
        tabBarBadgeStyle: { backgroundColor: c.danger, fontSize: 10 },
        sceneStyle: { backgroundColor: c.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.home'), tabBarIcon: icon('home-outline', 'home') }} />
      <Tabs.Screen
        name="library"
        options={{ title: t('tabs.library'), tabBarIcon: icon('library-outline', 'library') }}
      />
      <Tabs.Screen
        name="news"
        options={{ title: t('tabs.news'), tabBarIcon: icon('newspaper-outline', 'newspaper') }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: t('tabs.reports'),
          tabBarIcon: icon('clipboard-outline', 'clipboard'),
          tabBarBadge: isAdmin ? unreadReports || undefined : missingToday ? '!' : undefined,
        }}
      />
      <Tabs.Screen
        name="quiz"
        options={{ title: t('tabs.quiz'), tabBarIcon: icon('school-outline', 'school') }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: t('tabs.settings'), tabBarIcon: icon('settings-outline', 'settings') }}
      />
    </Tabs>
  );
}
