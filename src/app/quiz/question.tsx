import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { BiField, Button, Card, confirmAsync, Field, IconButton, notify, Row, Screen, T } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import type { LText } from '@/store/types';
import { useTheme } from '@/theme';
import { emptyL } from '@/utils';

const filled = (l: LText) => !!(l.vi.trim() || l.ru.trim());

export default function EditQuestion() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { c } = useTheme();
  const { t } = useI18n();
  const { db, saveQuestion, deleteQuestion } = useData();
  const existing = id ? db.questions.find((q) => q.id === id) : undefined;

  const [text, setText] = useState<LText>(existing?.text ?? emptyL());
  const [options, setOptions] = useState<LText[]>(existing?.options ?? [emptyL(), emptyL(), emptyL(), emptyL()]);
  const [correct, setCorrect] = useState(existing?.correctIndex ?? 0);
  const [explanation, setExplanation] = useState<LText>(existing?.explanation ?? emptyL());
  const [topic, setTopic] = useState(existing?.topic ?? '');

  const save = () => {
    if (!filled(text)) return notify(t('common.requiredOne'));
    const keep = options.map((o, i) => ({ o, i })).filter(({ o }) => filled(o));
    if (keep.length < 2) return notify(t('quiz.needOptions'));
    let newCorrect = keep.findIndex(({ i }) => i === correct);
    if (newCorrect < 0) newCorrect = 0;
    saveQuestion({ id: existing?.id, text, options: keep.map(({ o }) => o), correctIndex: newCorrect, explanation, topic: topic.trim() });
    router.back();
  };

  const onDelete = async () => {
    if (!existing) return;
    const used = db.tests.filter((x) => x.questionIds.includes(existing.id)).length;
    const msg = used ? t('quiz.inUse', { n: used }) : t('common.confirmDeleteMsg');
    if (await confirmAsync(t('common.confirmDelete'), msg, t('common.delete'), t('common.cancel'), true)) {
      deleteQuestion(existing.id);
      router.back();
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: existing ? t('quiz.editQuestion') : t('quiz.newQuestion'),
          headerRight: existing ? () => <IconButton icon="trash-outline" color={c.danger} onPress={onDelete} label={t('common.delete')} /> : undefined,
        }}
      />
      <Screen>
        <T v="small" muted style={{ marginBottom: 16 }}>
          {t('common.bilingualHint')}
        </T>
        <BiField label={t('quiz.fQuestion') + ' *'} value={text} onChange={setText} multiline minHeight={80} />
        <Field label={t('quiz.fTopic')} value={topic} onChangeText={setTopic} placeholder="PCCC, Nội quy, …" />

        <T v="label" style={{ marginBottom: 10 }}>
          {t('quiz.fOptions')}
        </T>
        {options.map((o, i) => (
          <Card key={i} style={{ marginBottom: 10, borderWidth: 1.5, borderColor: correct === i ? c.success : c.border }}>
            <Row style={{ alignItems: 'flex-start' }} gap={10}>
              <Pressable onPress={() => setCorrect(i)} hitSlop={10} style={{ paddingTop: 2 }} accessibilityRole="radio" accessibilityState={{ checked: correct === i }}>
                <Ionicons name={correct === i ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={correct === i ? c.success : c.textMuted} />
              </Pressable>
              <View style={{ flex: 1 }}>
                <BiField
                  label={t('quiz.option', { n: String.fromCharCode(65 + i) })}
                  value={o}
                  onChange={(v) => setOptions((arr) => arr.map((x, j) => (j === i ? v : x)))}
                />
              </View>
              {options.length > 2 ? (
                <IconButton
                  icon="close"
                  size={18}
                  color={c.textMuted}
                  onPress={() => {
                    setOptions((arr) => arr.filter((_, j) => j !== i));
                    setCorrect((cur) => (cur === i ? 0 : cur > i ? cur - 1 : cur));
                  }}
                />
              ) : null}
            </Row>
          </Card>
        ))}
        {options.length < 6 ? (
          <Button
            variant="ghost"
            icon="add-circle-outline"
            title={t('quiz.addOption')}
            color={c.quiz}
            onPress={() => setOptions((arr) => [...arr, emptyL()])}
            style={{ alignSelf: 'flex-start', marginBottom: 12 }}
          />
        ) : null}

        <BiField label={t('quiz.fExplanation')} value={explanation} onChange={setExplanation} multiline minHeight={70} />
        <Button title={t('common.save')} icon="checkmark" color={c.quiz} onPress={save} />
      </Screen>
    </>
  );
}
