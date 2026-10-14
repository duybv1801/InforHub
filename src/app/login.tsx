import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Button, Card, Field, Row, T } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { radius, useTheme } from '@/theme';
import { LangSwitch, ThemeToggle } from '@/components/prefs';

export default function Login() {
  const { c, isDark } = useTheme();
  const { t } = useI18n();
  const { login, db } = useData();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);

  const submit = () => {
    if (!login(username, password)) setError(t('auth.invalid'));
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient
        colors={isDark ? ['#1E3A8A', '#0B1120'] : ['#2563EB', '#60A5FA']}
        style={[StyleSheet.absoluteFill, { height: 340 }]}
      />
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingTop: insets.top + 12, paddingBottom: 40, alignItems: 'center' }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ width: '100%', maxWidth: 440 }}>
          <Row style={{ justifyContent: 'flex-end', marginBottom: 20 }}>
            <LangSwitch onDark />
            <ThemeToggle onDark />
          </Row>

          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <View style={s.logo}>
              <Ionicons name="layers" size={34} color="#2563EB" />
            </View>
            <T v="display" color="#fff" style={{ marginTop: 14 }}>
              {t('common.appName')}
            </T>
            <T color="#E0EAFF">{t('auth.subtitle')}</T>
          </View>

          <Card style={{ padding: 22, borderRadius: radius.xl }}>
            <T v="h2" style={{ marginBottom: 16 }}>
              {t('auth.title')}
            </T>
            <Field
              label={t('auth.username')}
              value={username}
              onChangeText={(v) => {
                setUsername(v);
                setError('');
              }}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="admin"
            />
            <View>
              <Field
                label={t('auth.password')}
                value={password}
                onChangeText={(v) => {
                  setPassword(v);
                  setError('');
                }}
                secureTextEntry={!showPw}
                placeholder="••••••"
                onSubmitEditing={submit}
                error={error}
              />
              <Pressable onPress={() => setShowPw((v) => !v)} style={s.eye} hitSlop={10}>
                <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={20} color={c.textMuted} />
              </Pressable>
            </View>
            <Button title={t('auth.login')} icon="log-in-outline" onPress={submit} />
          </Card>

          <T v="label" muted style={{ marginTop: 24, marginBottom: 10 }}>
            {t('auth.demoAccounts')}
          </T>
          <View style={{ gap: 8 }}>
            {db.users.map((u) => (
              <Card
                key={u.id}
                onPress={() => {
                  setUsername(u.username);
                  setPassword(u.password);
                  setError('');
                }}
                style={{ paddingVertical: 12 }}
              >
                <Row gap={12}>
                  <Avatar name={u.name} size={38} />
                  <View style={{ flex: 1 }}>
                    <T style={{ fontWeight: '600' }}>{u.name}</T>
                    <T v="caption" muted>
                      {u.username} / {u.password}
                    </T>
                  </View>
                  <View
                    style={[
                      s.role,
                      { backgroundColor: u.role === 'admin' ? c.warningSoft : c.primarySoft },
                    ]}
                  >
                    <T v="caption" color={u.role === 'admin' ? c.warning : c.primary} style={{ fontWeight: '700' }}>
                      {u.role === 'admin' ? t('auth.admin') : t('auth.user')}
                    </T>
                  </View>
                </Row>
              </Card>
            ))}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  logo: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  eye: { position: 'absolute', right: 14, top: 38 },
  role: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
});
