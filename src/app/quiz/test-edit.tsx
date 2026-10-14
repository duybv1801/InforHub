import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { BiField, Button, Card, Field, notify, Row, Screen, T, Tag } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import type { LText } from '@/store/types';
import { useTheme } from '@/theme';
import { emptyL, tr } from '@/utils';

const filled = (l: LText) => !!(l.vi.trim() || l.ru.trim());

export default function EditTest() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, saveTest } = useData();
  const existing = id ? db.tests.find((x) => x.id === id) : undefined;

  const [title, setTitle] = useState<LText>(existing?.title ?? emptyL());
  const [description, setDescription] = useState<LText>(existing?.description ?? emptyL());
  const [duration, setDuration] = useState(String(existing?.durationMin ?? 10));
  const [pass, setPass] = useState(String(existing?.passPercent ?? 70));
  const [published, setPublished] = useState(existing?.published ?? true);
  const [selected, setSelected] = useState<string[]>(existing?.questionIds ?? []);

  const toggle = (qid: string) => setSelected((s) => (s.includes(qid) ? s.filter((x) => x !== qid) : [...s, qid]));

  const save = () => {
    if (!filled(title)) return notify(t('common.requiredOne'));
    if (!selected.length) return notify(t('quiz.needQuestion'));
    const d = Math.max(1, Math.min(180, parseInt(duration, 10) || 10));
    const p = Math.max(0, Math.min(100, parseInt(pass, 10) || 0));
    saveTest({ id: existing?.id, title, description, durationMin: d, passPercent: p, published, questionIds: selected });
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: existing ? t('quiz.editTest') : t('quiz.newTest') }} />
      <Screen>
        <BiField label={t('quiz.fTitle') + ' *'} value={title} onChange={setTitle} />
        <BiField label={t('quiz.fDesc')} value={description} onChange={setDescription} multiline minHeight={70} />
        <Row gap={12}>
          <View style={{ flex: 1 }}>
            <Field label={t('quiz.fDuration')} value={duration} onChangeText={setDuration} keyboardType="number-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label={t('quiz.fPass')} value={pass} onChangeText={setPass} keyboardType="number-pad" />
          </View>
        </Row>
        <Card style={{ marginBottom: 20 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T style={{ fontWeight: '600', flex: 1 }}>{t('quiz.fPublished')}</T>
            <Switch value={published} onValueChange={setPublished} trackColor={{ true: c.success, false: c.border }} />
          </Row>
        </Card>

        <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <T v="h3">{t('quiz.pickQuestions', { n: selected.length })}</T>
          <Button small variant="ghost" icon="add" title={t('quiz.newQuestion')} color={c.quiz} onPress={() => router.push('/quiz/question')} />
        </Row>
        <View style={{ gap: 8, marginBottom: 20 }}>
          {db.questions.map((q) => {
            const on = selected.includes(q.id);
            const order = selected.indexOf(q.id) + 1;
            return (
              <Pressable key={q.id} onPress={() => toggle(q.id)}>
                <Card style={{ borderWidth: 1.5, borderColor: on ? c.quiz : c.border, paddingVertical: 12 }}>
                  <Row gap={12}>
                    <View
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 8,
                        backgroundColor: on ? c.quiz : 'transparent',
                        borderWidth: on ? 0 : 1.5,
                        borderColor: c.textMuted,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {on ? (
                        <T v="caption" color="#fff" style={{ fontWeight: '800' }}>
                          {order}
                        </T>
                      ) : null}
                    </View>
                    <T style={{ flex: 1 }} numberOfLines={2}>
                      {tr(q.text, lang)}
                    </T>
                    {q.topic ? <Tag label={q.topic} color={c.quiz} /> : null}
                  </Row>
                </Card>
              </Pressable>
            );
          })}
          {!db.questions.length ? (
            <Row gap={8}>
              <Ionicons name="information-circle-outline" size={18} color={c.textMuted} />
              <T muted>{t('quiz.emptyQuestions')}</T>
            </Row>
          ) : null}
        </View>
        <Button title={t('common.save')} icon="checkmark" color={c.quiz} onPress={save} />
      </Screen>
    </>
  );
}
