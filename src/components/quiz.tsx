import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import type { Attempt } from '@/store/types';
import { useTheme } from '@/theme';
import { fmtDateTime, tr } from '@/utils';
import { Avatar, T } from './ui';

export const pct = (a: Attempt) => (a.total ? Math.round((a.correct / a.total) * 100) : 0);

/** Một dòng kết quả làm bài. */
export function AttemptRow({
  attempt,
  showTest,
  showUser,
  divider,
}: {
  attempt: Attempt;
  showTest?: boolean;
  showUser?: boolean;
  divider?: boolean;
}) {
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, userName } = useData();
  const test = db.tests.find((x) => x.id === attempt.testId);
  const p = pct(attempt);
  const passed = p >= (test?.passPercent ?? 0);
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/quiz/attempt', params: { id: attempt.id } })}
      style={({ pressed }) => [
        s.row,
        divider && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border },
        pressed && { opacity: 0.6 },
      ]}
    >
      {showUser ? (
        <Avatar name={userName(attempt.userId)} size={36} />
      ) : (
        <Ionicons name={passed ? 'ribbon' : 'close-circle'} size={26} color={passed ? c.success : c.danger} />
      )}
      <View style={{ flex: 1 }}>
        <T style={{ fontWeight: '600' }} numberOfLines={1}>
          {showUser ? userName(attempt.userId) : showTest ? tr(test?.title, lang) : fmtDateTime(attempt.submittedAt)}
        </T>
        <T v="caption" muted>
          {t('quiz.correctCount', { c: attempt.correct, n: attempt.total })}
          {showUser || showTest ? ' · ' + fmtDateTime(attempt.submittedAt) : ''}
        </T>
      </View>
      <View style={[s.score, { backgroundColor: passed ? c.successSoft : c.dangerSoft }]}>
        <T v="label" color={passed ? c.success : c.danger}>
          {p}%
        </T>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  score: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, minWidth: 54, alignItems: 'center' },
});
