import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { pct } from '@/components/quiz';
import { Avatar, Button, Card, EmptyState, Row, Screen, Section, T } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { useTheme } from '@/theme';
import { fmtDateTime, fmtDuration, tr } from '@/utils';

export default function AttemptView() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, user, isAdmin, userName } = useData();
  const a = db.attempts.find((x) => x.id === id);
  if (!a || (!isAdmin && a.userId !== user?.id)) return <EmptyState icon="alert-circle-outline" text={t('quiz.emptyAttempts')} />;

  const test = db.tests.find((x) => x.id === a.testId);
  const p = pct(a);
  const passed = p >= (test?.passPercent ?? 0);
  const color = passed ? c.success : c.danger;

  return (
    <Screen>
      <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
        {isAdmin ? (
          <Row gap={8} style={{ marginBottom: 12 }}>
            <Avatar name={userName(a.userId)} size={28} />
            <T style={{ fontWeight: '600' }}>{userName(a.userId)}</T>
          </Row>
        ) : null}
        <T v="small" muted style={{ textAlign: 'center' }}>
          {tr(test?.title, lang)}
        </T>
        <View style={{ width: 128, height: 128, borderRadius: 64, borderWidth: 10, borderColor: color + '33', alignItems: 'center', justifyContent: 'center', marginVertical: 16 }}>
          <T v="display" color={color}>
            {p}%
          </T>
        </View>
        <View style={{ backgroundColor: color, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 999 }}>
          <T v="label" color="#fff">
            {passed ? t('quiz.passed') : t('quiz.failed')}
          </T>
        </View>
        <T style={{ marginTop: 12, fontWeight: '600' }}>{t('quiz.correctCount', { c: a.correct, n: a.total })}</T>
        <T v="caption" muted style={{ marginTop: 4 }}>
          {fmtDateTime(a.submittedAt)} · {t('quiz.duration', { t: fmtDuration((a.submittedAt - a.startedAt) / 1000) })}
        </T>
        {fresh && test && !isAdmin ? (
          <Row gap={10} style={{ marginTop: 18 }}>
            <Button small variant="secondary" title={t('common.back')} onPress={() => router.back()} />
            <Button small icon="refresh" color={c.quiz} title={t('quiz.retake')} onPress={() => router.replace({ pathname: '/quiz/take', params: { id: test.id } })} />
          </Row>
        ) : null}
      </Card>

      <Section title={t('quiz.review')}>
        <View style={{ gap: 10 }}>
          {a.questionIds.map((qid, i) => {
            const q = db.questions.find((x) => x.id === qid);
            if (!q) return null;
            const ans = a.answers[i];
            const ok = ans === q.correctIndex;
            const expl = tr(q.explanation, lang);
            return (
              <Card key={qid} style={{ borderLeftWidth: 4, borderLeftColor: ok ? c.success : c.danger }}>
                <Row gap={8} style={{ alignItems: 'flex-start', marginBottom: 10 }}>
                  <Ionicons name={ok ? 'checkmark-circle' : 'close-circle'} size={20} color={ok ? c.success : c.danger} />
                  <T style={{ fontWeight: '700', flex: 1 }}>
                    {i + 1}. {tr(q.text, lang)}
                  </T>
                </Row>
                {!ok ? (
                  <T v="small" color={c.danger} style={{ marginBottom: 4 }}>
                    {t('quiz.yourAnswer')}: {ans === null || ans === undefined ? t('quiz.notAnswered') : tr(q.options[ans], lang)}
                  </T>
                ) : null}
                <T v="small" color={c.success} style={{ fontWeight: '600' }}>
                  {t('quiz.correctAnswer')}: {tr(q.options[q.correctIndex], lang)}
                </T>
                {expl ? (
                  <T v="small" muted style={{ marginTop: 6 }}>
                    💡 {expl}
                  </T>
                ) : null}
              </Card>
            );
          })}
        </View>
      </Section>
    </Screen>
  );
}
