import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, confirmAsync, EmptyState, IconButton, MAX_CONTENT, notify, Row, T } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { radius, useTheme } from '@/theme';
import { fmtDuration, tr } from '@/utils';

export default function TakeTest() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, submitAttempt } = useData();
  const insets = useSafeAreaInsets();
  const test = db.tests.find((x) => x.id === id);

  // chốt danh sách câu hỏi tại thời điểm bắt đầu
  const [questionIds] = useState(() =>
    (test?.questionIds ?? []).filter((qid) => db.questions.some((q) => q.id === qid)),
  );
  const questions = useMemo(
    () => questionIds.map((qid) => db.questions.find((q) => q.id === qid)!),
    [questionIds, db.questions],
  );
  const [startedAt] = useState(() => Date.now());
  const deadline = startedAt + (test?.durationMin ?? 0) * 60_000;
  const [remaining, setRemaining] = useState(() => (test?.durationMin ?? 0) * 60);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questionIds.map(() => null));
  const submitted = useRef(false);

  const finish = useCallback(
    (auto: boolean) => {
      if (submitted.current || !test) return;
      submitted.current = true;
      const a = submitAttempt({ testId: test.id, questionIds, answers, startedAt, submittedAt: Date.now() });
      if (auto) notify(t('quiz.timeUp'));
      router.replace({ pathname: '/quiz/attempt', params: { id: a.id, fresh: '1' } });
    },
    [test, questionIds, answers, startedAt, submitAttempt, t],
  );

  useEffect(() => {
    const h = setInterval(() => {
      const left = Math.round((deadline - Date.now()) / 1000);
      setRemaining(left);
      if (left <= 0) finish(true);
    }, 500);
    return () => clearInterval(h);
  }, [deadline, finish]);

  const askExit = useCallback(async () => {
    if (await confirmAsync(t('quiz.exitConfirm'), '', t('common.confirm'), t('common.cancel'), true)) {
      submitted.current = true;
      router.back();
    }
  }, [t]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      askExit();
      return true;
    });
    return () => sub.remove();
  }, [askExit]);

  if (!test || !questions.length) return <EmptyState icon="alert-circle-outline" text={t('quiz.emptyQuestions')} />;

  const q = questions[index];
  const unanswered = answers.filter((a) => a === null).length;
  const low = remaining <= 60;

  const onSubmit = async () => {
    const msg = unanswered ? t('quiz.submitUnanswered', { n: unanswered }) : '';
    if (await confirmAsync(t('quiz.submitConfirm'), msg, t('quiz.submit'), t('common.cancel'))) finish(false);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: t('quiz.qOf', { i: index + 1, n: questions.length }),
          headerBackVisible: false,
          headerLeft: () => <IconButton icon="close" onPress={askExit} label={t('common.close')} />,
          headerRight: () => (
            <View style={[s.timer, { backgroundColor: low ? c.dangerSoft : c.quiz + '22' }]}>
              <Ionicons name="timer-outline" size={16} color={low ? c.danger : c.quiz} />
              <T v="label" color={low ? c.danger : c.quiz} style={{ fontVariant: ['tabular-nums'] }}>
                {fmtDuration(remaining)}
              </T>
            </View>
          ),
        }}
      />
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        {/* thanh tiến độ */}
        <View style={{ height: 4, backgroundColor: c.border }}>
          <View style={{ height: 4, width: `${((answers.length - unanswered) / answers.length) * 100}%`, backgroundColor: c.quiz }} />
        </View>

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 140, width: '100%', maxWidth: MAX_CONTENT, alignSelf: 'center' }}>
          {/* bảng điều hướng câu hỏi */}
          <View style={s.nav}>
            {questions.map((_, i) => {
              const active = i === index;
              const answered = answers[i] !== null;
              return (
                <Pressable
                  key={i}
                  onPress={() => setIndex(i)}
                  style={[
                    s.navItem,
                    {
                      backgroundColor: active ? c.quiz : answered ? c.quiz + '33' : c.card,
                      borderColor: active ? c.quiz : c.border,
                    },
                  ]}
                >
                  <T v="label" color={active ? '#fff' : c.text}>
                    {i + 1}
                  </T>
                </Pressable>
              );
            })}
          </View>

          <T v="label" color={c.quiz} style={{ marginBottom: 6 }} numberOfLines={1}>
            {tr(test.title, lang)}
          </T>
          <T v="h2" style={{ marginBottom: 18, lineHeight: 27 }}>
            {tr(q.text, lang)}
          </T>

          <View style={{ gap: 10 }}>
            {q.options.map((o, oi) => {
              const selected = answers[index] === oi;
              return (
                <Card
                  key={oi}
                  onPress={() => setAnswers((a) => a.map((v, i) => (i === index ? oi : v)))}
                  style={{ borderWidth: 1.5, borderColor: selected ? c.quiz : c.border, backgroundColor: selected ? c.quiz + '14' : c.card }}
                >
                  <Row gap={12}>
                    <View style={[s.letter, { backgroundColor: selected ? c.quiz : c.inputBg }]}>
                      <T v="label" color={selected ? '#fff' : c.textMuted}>
                        {String.fromCharCode(65 + oi)}
                      </T>
                    </View>
                    <T style={{ flex: 1 }}>{tr(o, lang)}</T>
                    {selected ? <Ionicons name="checkmark-circle" size={22} color={c.quiz} /> : null}
                  </Row>
                </Card>
              );
            })}
          </View>
        </ScrollView>

        <View style={[s.footer, { backgroundColor: c.card, borderTopColor: c.border, paddingBottom: 12 + (Platform.OS === 'web' ? 0 : insets.bottom) }]}>
          <Row gap={10} style={{ width: '100%', maxWidth: MAX_CONTENT, alignSelf: 'center' }}>
            <Button
              variant="secondary"
              icon="chevron-back"
              title={t('quiz.prev')}
              disabled={index === 0}
              onPress={() => setIndex((i) => i - 1)}
              style={{ flex: 1 }}
            />
            {index < questions.length - 1 ? (
              <Button title={t('quiz.next')} color={c.quiz} onPress={() => setIndex((i) => i + 1)} style={{ flex: 1 }} />
            ) : (
              <Button title={t('quiz.submit')} icon="checkmark-done" color={c.success} onPress={onSubmit} style={{ flex: 1 }} />
            )}
          </Row>
          {index < questions.length - 1 ? (
            <Pressable onPress={onSubmit} style={{ alignSelf: 'center', marginTop: 10 }} hitSlop={8}>
              <T v="label" color={c.success}>
                {t('quiz.submit')}
              </T>
            </Pressable>
          ) : null}
        </View>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  timer: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, marginRight: 4 },
  nav: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  navItem: { width: 38, height: 38, borderRadius: radius.sm + 2, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  letter: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
});
