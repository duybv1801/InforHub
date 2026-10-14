import { router } from 'expo-router';
import { useState } from 'react';
import { Button, Chip, ChipRow, Field, notify, Row, Screen, T, Tag } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import type { ProposalCategory } from '@/store/types';
import { useTheme } from '@/theme';
import { fmtMonth, toMonthKey } from '@/utils';

const CATS: ProposalCategory[] = ['process', 'environment', 'training', 'welfare', 'other'];

export default function ProposalForm() {
  const { c } = useTheme();
  const { t } = useI18n();
  const { submitProposal } = useData();
  const [category, setCategory] = useState<ProposalCategory>('process');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tried, setTried] = useState(false);
  const month = toMonthKey();

  const submit = () => {
    setTried(true);
    if (!title.trim() || !content.trim()) {
      notify(t('common.required'));
      return;
    }
    submitProposal({ category, title: title.trim(), content: content.trim(), month });
    notify(t('reports.proposalOk'));
    router.back();
  };

  return (
    <Screen>
      <Row style={{ marginBottom: 16 }}>
        <Tag label={`${t('reports.month')} ${fmtMonth(month)}`} color={c.reports} icon="calendar" />
      </Row>
      <T v="label" style={{ marginBottom: 8 }}>
        {t('reports.pCategory')}
      </T>
      <ChipRow>
        {CATS.map((k) => (
          <Chip key={k} label={t(`reports.pCat.${k}`)} active={category === k} onPress={() => setCategory(k)} color={c.quiz} />
        ))}
      </ChipRow>
      <Field
        label={t('reports.pTitle') + ' *'}
        value={title}
        onChangeText={setTitle}
        error={tried && !title.trim() ? t('common.required') : undefined}
      />
      <Field
        label={t('reports.pContent') + ' *'}
        value={content}
        onChangeText={setContent}
        multiline
        style={{ minHeight: 180 }}
        error={tried && !content.trim() ? t('common.required') : undefined}
      />
      <Button title={t('common.submit')} icon="send" onPress={submit} color={c.reports} />
    </Screen>
  );
}
