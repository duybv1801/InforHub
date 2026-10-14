import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AttemptRow } from '@/components/quiz';
import { Card, Chip, ChipRow, EmptyState, Fab, Grid, PageHeader, Row, Screen, SearchBar, Segmented, T, Tag, useResponsive } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import type { Test } from '@/store/types';
import { useTheme } from '@/theme';
import { normalize, tr } from '@/utils';

type TabKey = 'tests' | 'bank' | 'mine';

export default function Quiz() {
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, user, isAdmin } = useData();
  const { columns } = useResponsive();
  const [tab, setTab] = useState<TabKey>('tests');
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('all');

  const tests = db.tests.filter((x) => isAdmin || x.published).sort((a, b) => b.createdAt - a.createdAt);
  const myAttempts = db.attempts.filter((a) => a.userId === user?.id).sort((a, b) => b.submittedAt - a.submittedAt);
  const topics = useMemo(() => Array.from(new Set(db.questions.map((x) => x.topic).filter(Boolean))), [db.questions]);

  const questions = useMemo(() => {
    const nq = normalize(q.trim());
    return db.questions
      .filter((x) => topic === 'all' || x.topic === topic)
      .filter((x) => !nq || normalize(x.text.vi + ' ' + x.text.ru + ' ' + x.topic).includes(nq));
  }, [db.questions, q, topic]);

  const tabs = isAdmin
    ? [
        { key: 'tests' as const, label: t('quiz.tests') },
        { key: 'bank' as const, label: t('quiz.bank') },
      ]
    : [
        { key: 'tests' as const, label: t('quiz.tests') },
        { key: 'mine' as const, label: t('quiz.myResults') },
      ];

  return (
    <Screen
      topInset
      header={
        <>
          <PageHeader title={t('quiz.title')} icon="school" accent={c.quiz} />
          <Segmented<TabKey> value={tab} onChange={setTab} options={tabs} />
        </>
      }
      footer={
        isAdmin ? (
          <Fab
            color={c.quiz}
            label={tab === 'bank' ? t('quiz.newQuestion') : t('quiz.newTest')}
            onPress={() => router.push(tab === 'bank' ? '/quiz/question' : '/quiz/test-edit')}
          />
        ) : null
      }
    >
      {tab === 'tests' ? (
        tests.length ? (
          <Grid columns={Math.min(columns, 2)}>
            {tests.map((x) => (
              <TestCard key={x.id} test={x} />
            ))}
          </Grid>
        ) : (
          <EmptyState icon="school-outline" text={t('quiz.emptyTests')} />
        )
      ) : null}

      {tab === 'bank' ? (
        <>
          <SearchBar value={q} onChangeText={setQ} placeholder={t('common.search')} />
          <ChipRow>
            <Chip label={`${t('common.all')} (${db.questions.length})`} active={topic === 'all'} onPress={() => setTopic('all')} color={c.quiz} />
            {topics.map((tp) => (
              <Chip key={tp} label={tp} active={topic === tp} onPress={() => setTopic(tp)} color={c.quiz} />
            ))}
          </ChipRow>
          {questions.length ? (
            <View style={{ gap: 10 }}>
              {questions.map((x, i) => (
                <Card key={x.id} onPress={() => router.push({ pathname: '/quiz/question', params: { id: x.id } })}>
                  <Row gap={12} style={{ alignItems: 'flex-start' }}>
                    <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: c.quiz + '22', alignItems: 'center', justifyContent: 'center' }}>
                      <T v="label" color={c.quiz}>
                        {i + 1}
                      </T>
                    </View>
                    <View style={{ flex: 1, gap: 6 }}>
                      <T style={{ fontWeight: '600' }}>{tr(x.text, lang)}</T>
                      <Row gap={6} style={{ flexWrap: 'wrap' }}>
                        {x.topic ? <Tag label={x.topic} color={c.quiz} /> : null}
                        <Row gap={4}>
                          <Ionicons name="checkmark-circle" size={14} color={c.success} />
                          <T v="caption" muted numberOfLines={1}>
                            {tr(x.options[x.correctIndex], lang)}
                          </T>
                        </Row>
                      </Row>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
                  </Row>
                </Card>
              ))}
            </View>
          ) : (
            <EmptyState icon="help-circle-outline" text={t('quiz.emptyQuestions')} />
          )}
        </>
      ) : null}

      {tab === 'mine' ? (
        myAttempts.length ? (
          <Card padded={false}>
            {myAttempts.map((a, i) => (
              <AttemptRow key={a.id} attempt={a} showTest divider={i > 0} />
            ))}
          </Card>
        ) : (
          <EmptyState icon="ribbon-outline" text={t('quiz.emptyAttempts')} />
        )
      ) : null}
    </Screen>
  );
}

function TestCard({ test }: { test: Test }) {
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, user, isAdmin } = useData();
  const attempts = db.attempts.filter((a) => a.testId === test.id);
  const mine = attempts.filter((a) => a.userId === user?.id);
  const best = mine.length ? Math.max(...mine.map((a) => Math.round((a.correct / a.total) * 100))) : null;
  const avg = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + a.correct / a.total, 0) / attempts.length * 100)
    : null;

  return (
    <Card onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: test.id } })}>
      <Row gap={8} style={{ marginBottom: 10, flexWrap: 'wrap' }}>
        {isAdmin ? (
          <Tag label={test.published ? t('quiz.published') : t('quiz.draft')} color={test.published ? c.success : c.textMuted} icon={test.published ? 'eye' : 'eye-off'} />
        ) : best !== null ? (
          <Tag label={`${t('quiz.done')} · ${best}%`} color={best >= test.passPercent ? c.success : c.danger} icon="checkmark" />
        ) : null}
      </Row>
      <T v="h3" numberOfLines={2}>
        {tr(test.title, lang)}
      </T>
      <T v="small" muted numberOfLines={2} style={{ marginTop: 4 }}>
        {tr(test.description, lang)}
      </T>
      <Row gap={14} style={{ marginTop: 12, flexWrap: 'wrap' }}>
        <Row gap={4}>
          <Ionicons name="help-circle-outline" size={15} color={c.textMuted} />
          <T v="caption" muted>
            {t('quiz.qCount', { n: test.questionIds.length })}
          </T>
        </Row>
        <Row gap={4}>
          <Ionicons name="timer-outline" size={15} color={c.textMuted} />
          <T v="caption" muted>
            {test.durationMin} {t('common.minutes')}
          </T>
        </Row>
        <Row gap={4}>
          <Ionicons name="flag-outline" size={15} color={c.textMuted} />
          <T v="caption" muted>
            ≥ {test.passPercent}%
          </T>
        </Row>
        {isAdmin ? (
          <Row gap={4}>
            <Ionicons name="people-outline" size={15} color={c.quiz} />
            <T v="caption" color={c.quiz} style={{ fontWeight: '700' }}>
              {t('quiz.attempts', { n: attempts.length })}
              {avg !== null ? ' · ' + t('quiz.avg', { p: avg }) : ''}
            </T>
          </Row>
        ) : null}
      </Row>
    </Card>
  );
}
