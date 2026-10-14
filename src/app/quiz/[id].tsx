import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Switch, View } from 'react-native';
import { AttemptRow, pct } from '@/components/quiz';
import { Button, Card, confirmAsync, EmptyState, Grid, IconButton, Row, Screen, Section, T, Tag } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { useTheme } from '@/theme';
import { tr } from '@/utils';

export default function TestDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, user, isAdmin, deleteTest, saveTest } = useData();
  const test = db.tests.find((x) => x.id === id);
  if (!test || (!isAdmin && !test.published)) return <EmptyState icon="alert-circle-outline" text={t('quiz.emptyTests')} />;

  const attempts = db.attempts.filter((a) => a.testId === test.id).sort((a, b) => b.submittedAt - a.submittedAt);
  const mine = attempts.filter((a) => a.userId === user?.id);
  const shown = isAdmin ? attempts : mine;
  const avg = attempts.length ? Math.round(attempts.reduce((s, a) => s + pct(a), 0) / attempts.length) : 0;
  const passRate = attempts.length
    ? Math.round((attempts.filter((a) => pct(a) >= test.passPercent).length / attempts.length) * 100)
    : 0;
  const questions = test.questionIds.map((qid) => db.questions.find((q) => q.id === qid)).filter(Boolean);

  const onDelete = async () => {
    if (await confirmAsync(t('common.confirmDelete'), t('common.confirmDeleteMsg'), t('common.delete'), t('common.cancel'), true)) {
      deleteTest(test.id);
      router.back();
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: t('quiz.tests'),
          headerRight: isAdmin
            ? () => (
                <Row gap={0}>
                  <IconButton icon="create-outline" onPress={() => router.push({ pathname: '/quiz/test-edit', params: { id: test.id } })} label={t('common.edit')} />
                  <IconButton icon="trash-outline" color={c.danger} onPress={onDelete} label={t('common.delete')} />
                </Row>
              )
            : undefined,
        }}
      />
      <Screen>
        <Card style={{ backgroundColor: c.quiz + '14', borderColor: c.quiz + '55' }}>
          <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: c.quiz, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
            <Ionicons name="school" size={26} color="#fff" />
          </View>
          <T v="h1">{tr(test.title, lang)}</T>
          {tr(test.description, lang) ? (
            <T muted style={{ marginTop: 6 }}>
              {tr(test.description, lang)}
            </T>
          ) : null}
          <T v="label" style={{ marginTop: 12 }}>
            {t('quiz.startInfo', { q: test.questionIds.length, m: test.durationMin, p: test.passPercent })}
          </T>
          {isAdmin ? (
            <Row style={{ marginTop: 14, justifyContent: 'space-between' }}>
              <Tag
                label={test.published ? t('quiz.published') : t('quiz.draft')}
                color={test.published ? c.success : c.textMuted}
                icon={test.published ? 'eye' : 'eye-off'}
              />
              <Row gap={8}>
                <T v="small" muted>
                  {t('quiz.fPublished')}
                </T>
                <Switch
                  value={test.published}
                  onValueChange={(v) => {
                    saveTest({ ...test, published: v });
                  }}
                  trackColor={{ true: c.success, false: c.border }}
                />
              </Row>
            </Row>
          ) : (
            <Button
              title={mine.length ? t('quiz.retake') : t('quiz.start')}
              icon="play"
              color={c.quiz}
              style={{ marginTop: 16 }}
              disabled={!questions.length}
              onPress={() => router.push({ pathname: '/quiz/take', params: { id: test.id } })}
            />
          )}
        </Card>

        {isAdmin ? (
          <Section title={t('quiz.stats')}>
            <Grid columns={3} gap={10}>
              <Stat label={t('quiz.statAttempts')} value={String(attempts.length)} color={c.quiz} />
              <Stat label={t('quiz.statAvg')} value={`${avg}%`} color={c.primary} />
              <Stat label={t('quiz.statPass')} value={`${passRate}%`} color={c.success} />
            </Grid>
          </Section>
        ) : null}

        <Section title={isAdmin ? t('quiz.results') : t('quiz.myResults')}>
          {shown.length ? (
            <Card padded={false}>
              {shown.map((a, i) => (
                <AttemptRow key={a.id} attempt={a} showUser={isAdmin} divider={i > 0} />
              ))}
            </Card>
          ) : (
            <EmptyState icon="ribbon-outline" text={t('quiz.emptyAttempts')} />
          )}
        </Section>

        {isAdmin ? (
          <Section title={t('quiz.qCount', { n: questions.length })}>
            <Card>
              {questions.map((q, i) => (
                <View key={q!.id} style={{ paddingVertical: 8 }}>
                  <T style={{ fontWeight: '600' }}>
                    {i + 1}. {tr(q!.text, lang)}
                  </T>
                  <Row gap={4} style={{ marginTop: 2 }}>
                    <Ionicons name="checkmark-circle" size={14} color={c.success} />
                    <T v="caption" muted>
                      {tr(q!.options[q!.correctIndex], lang)}
                    </T>
                  </Row>
                </View>
              ))}
            </Card>
          </Section>
        ) : null}
      </Screen>
    </>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 14 }}>
      <T v="h1" color={color}>
        {value}
      </T>
      <T v="caption" muted numberOfLines={1}>
        {label}
      </T>
    </Card>
  );
}
