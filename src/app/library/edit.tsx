import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { DOC_CATS, docCatMeta } from '@/components/cards';
import { BiField, Button, Chip, ChipRow, Field, notify, Screen, T } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import type { DocCategory, LText } from '@/store/types';
import { useTheme } from '@/theme';
import { emptyL } from '@/utils';

const filled = (l: LText) => !!(l.vi.trim() || l.ru.trim());

export default function EditDoc() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { c } = useTheme();
  const { t } = useI18n();
  const { db, user, saveDoc } = useData();
  const existing = id ? db.docs.find((d) => d.id === id) : undefined;

  const [title, setTitle] = useState<LText>(existing?.title ?? emptyL());
  const [description, setDescription] = useState<LText>(existing?.description ?? emptyL());
  const [content, setContent] = useState<LText>(existing?.content ?? emptyL());
  const [category, setCategory] = useState<DocCategory>(existing?.category ?? 'regulation');
  const [author, setAuthor] = useState(existing?.author ?? user?.department ?? '');
  const [tried, setTried] = useState(false);
  const meta = docCatMeta(c);

  const save = () => {
    setTried(true);
    if (!filled(title) || !filled(content)) {
      notify(t('common.requiredOne'));
      return;
    }
    saveDoc({ id: existing?.id, title, description, content, category, author: author.trim() || '—' });
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: existing ? t('library.editTitle') : t('library.add') }} />
      <Screen>
        <T v="small" muted style={{ marginBottom: 16 }}>
          {t('common.bilingualHint')}
        </T>
        <BiField
          label={t('library.fTitle') + ' *'}
          value={title}
          onChange={setTitle}
          error={tried && !filled(title) ? t('common.requiredOne') : undefined}
        />
        <BiField label={t('library.fDesc')} value={description} onChange={setDescription} multiline minHeight={70} />
        <T v="label" style={{ marginBottom: 8 }}>
          {t('library.fCategory')}
        </T>
        <ChipRow>
          {DOC_CATS.map((k) => (
            <Chip
              key={k}
              label={t(`library.cat.${k}`)}
              icon={meta[k].icon}
              color={meta[k].color}
              active={category === k}
              onPress={() => setCategory(k)}
            />
          ))}
        </ChipRow>
        <Field label={t('library.fAuthor')} value={author} onChangeText={setAuthor} />
        <BiField
          label={t('library.fContent') + ' *'}
          value={content}
          onChange={setContent}
          multiline
          minHeight={260}
          error={tried && !filled(content) ? t('common.requiredOne') : undefined}
        />
        <Button title={t('common.save')} icon="checkmark" onPress={save} color={c.library} />
      </Screen>
    </>
  );
}
