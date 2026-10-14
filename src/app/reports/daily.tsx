import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Button, Card, Field, notify, Row, Screen, T } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { useTheme } from '@/theme';
import { fmtDate, toDateKey } from '@/utils';

export default function DailyForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { c } = useTheme();
  const { t } = useI18n();
  const { db, user, saveDailyReport } = useData();
  const today = toDateKey();
  const existing = id
    ? db.dailyReports.find((r) => r.id === id && r.userId === user?.id)
    : db.dailyReports.find((r) => r.userId === user?.id && r.date === today);

  const [done, setDone] = useState(existing?.done ?? '');
  const [plan, setPlan] = useState(existing?.plan ?? '');
  const [issues, setIssues] = useState(existing?.issues ?? '');
  const [hours, setHours] = useState(String(existing?.hours ?? 8));
  const [tried, setTried] = useState(false);
  const date = existing?.date ?? today;

  const submit = () => {
    setTried(true);
    const h = parseFloat(hours.replace(',', '.'));
    if (!done.trim() || isNaN(h)) {
      notify(t('common.required'));
      return;
    }
    saveDailyReport({ id: existing?.id, date, done: done.trim(), plan: plan.trim(), issues: issues.trim(), hours: Math.min(24, Math.max(0, h)) });
    notify(t('reports.sentOk'));
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: existing ? t('reports.editDaily') : t('reports.newDaily') }} />
      <Screen>
        <Card style={{ marginBottom: 16 }}>
          <Row gap={10}>
            <Ionicons name="calendar" size={20} color={c.reports} />
            <T style={{ fontWeight: '700', flex: 1 }}>
              {t('reports.date')}: {fmtDate(date)}
            </T>
            <T v="small" muted>
              {user?.name}
            </T>
          </Row>
        </Card>
        <Field
          label={t('reports.done') + ' *'}
          value={done}
          onChangeText={setDone}
          multiline
          placeholder={t('reports.donePh')}
          error={tried && !done.trim() ? t('common.required') : undefined}
          style={{ minHeight: 140 }}
        />
        <Field label={t('reports.plan')} value={plan} onChangeText={setPlan} multiline style={{ minHeight: 90 }} />
        <Field label={t('reports.issues')} value={issues} onChangeText={setIssues} multiline style={{ minHeight: 80 }} />
        <Field label={t('reports.hours')} value={hours} onChangeText={setHours} keyboardType="decimal-pad" style={{ width: 120 }} />
        <Button title={t('common.submit')} icon="send" onPress={submit} color={c.reports} />
      </Screen>
    </>
  );
}
