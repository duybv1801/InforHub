import Constants from 'expo-constants';
import { View } from 'react-native';
import { Avatar, Button, Card, confirmAsync, Divider, ListItem, notify, PageHeader, Row, Screen, Section, Segmented, T, Tag } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import type { Lang } from '@/store/types';
import { useTheme, type ThemeMode } from '@/theme';

export default function Settings() {
  const { c, mode, setMode } = useTheme();
  const { t, lang, setLang } = useI18n();
  const { user, isAdmin, logout, resetDemo } = useData();
  if (!user) return null;

  const onLogout = async () => {
    if (await confirmAsync(t('auth.logout'), t('auth.logoutConfirm'), t('auth.logout'), t('common.cancel'))) logout();
  };
  const onReset = async () => {
    if (await confirmAsync(t('settings.reset'), t('settings.resetConfirm'), t('common.confirm'), t('common.cancel'), true)) {
      resetDemo();
      notify(t('settings.resetDone'));
    }
  };

  return (
    <Screen topInset>
      <PageHeader title={t('settings.title')} icon="settings" />

      <Card>
        <Row gap={14}>
          <Avatar name={user.name} size={56} />
          <View style={{ flex: 1, gap: 4 }}>
            <T v="h2">{user.name}</T>
            <T v="small" muted>
              @{user.username}
            </T>
            <Tag
              label={isAdmin ? t('auth.admin') : t('auth.user')}
              color={isAdmin ? c.warning : c.primary}
              icon={isAdmin ? 'shield-checkmark' : 'person'}
            />
          </View>
        </Row>
        <Divider />
        <ListItem icon="business-outline" title={t('settings.department')} subtitle={user.department} />
      </Card>

      <Section title={t('settings.language')}>
        <Segmented<Lang>
          value={lang}
          onChange={setLang}
          options={[
            { key: 'vi', label: '🇻🇳  ' + t('common.langVi') },
            { key: 'ru', label: '🇷🇺  ' + t('common.langRu') },
          ]}
        />
      </Section>

      <Section title={t('settings.theme')}>
        <Segmented<ThemeMode>
          value={mode}
          onChange={setMode}
          options={[
            { key: 'system', label: t('settings.system') },
            { key: 'light', label: '☀️ ' + t('settings.light') },
            { key: 'dark', label: '🌙 ' + t('settings.dark') },
          ]}
        />
      </Section>

      <Section title={t('settings.data')}>
        <Card>
          <T v="small" muted style={{ marginBottom: 12 }}>
            {t('settings.demoNote')}
          </T>
          <Button variant="soft" color={c.warning} icon="refresh" title={t('settings.reset')} onPress={onReset} />
        </Card>
      </Section>

      <Section title={t('settings.about')}>
        <Card>
          <ListItem
            icon="information-circle-outline"
            title={t('common.appName')}
            subtitle={t('settings.version', { v: Constants.expoConfig?.version ?? '1.0.0' })}
          />
        </Card>
      </Section>

      <Button variant="soft" color={c.danger} icon="log-out-outline" title={t('auth.logout')} onPress={onLogout} style={{ marginTop: 24 }} />
    </Screen>
  );
}
