import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Switch } from 'react-native';
import { NEWS_CATS, NewsCover } from '@/components/cards';
import { BiField, Button, Card, Chip, ChipRow, notify, Row, Screen, T } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import type { LText, NewsCategory } from '@/store/types';
import { useTheme } from '@/theme';
import { emptyL } from '@/utils';

const filled = (l: LText) => !!(l.vi.trim() || l.ru.trim());

export default function EditNews() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { c } = useTheme();
  const { t } = useI18n();
  const { db, user, saveNews } = useData();
  const existing = id ? db.news.find((n) => n.id === id) : undefined;

  const [title, setTitle] = useState<LText>(existing?.title ?? emptyL());
  const [summary, setSummary] = useState<LText>(existing?.summary ?? emptyL());
  const [content, setContent] = useState<LText>(existing?.content ?? emptyL());
  const [category, setCategory] = useState<NewsCategory>(existing?.category ?? 'announcement');
  const [pinned, setPinned] = useState(existing?.pinned ?? false);
  const [tried, setTried] = useState(false);

  const save = () => {
    setTried(true);
    if (!filled(title) || !filled(content)) {
      notify(t('common.requiredOne'));
      return;
    }
    saveNews({
      id: existing?.id,
      title,
      summary: filled(summary) ? summary : { vi: content.vi.slice(0, 140), ru: content.ru.slice(0, 140) },
      content,
      category,
      pinned,
      author: existing?.author ?? user?.name ?? '',
    });
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: existing ? t('news.editTitle') : t('news.add') }} />
      <Screen>
        <NewsCover category={category} height={90} iconSize={32} />
        <T v="label" style={{ marginTop: 16, marginBottom: 8 }}>
          {t('news.fCategory')}
        </T>
        <ChipRow>
          {NEWS_CATS.map((k) => (
            <Chip key={k} label={t(`news.cat.${k}`)} active={category === k} onPress={() => setCategory(k)} color={c.news} />
          ))}
        </ChipRow>
        <T v="small" muted style={{ marginBottom: 16 }}>
          {t('common.bilingualHint')}
        </T>
        <BiField
          label={t('news.fTitle') + ' *'}
          value={title}
          onChange={setTitle}
          error={tried && !filled(title) ? t('common.requiredOne') : undefined}
        />
        <BiField label={t('news.fSummary')} value={summary} onChange={setSummary} multiline minHeight={70} />
        <BiField
          label={t('news.fContent') + ' *'}
          value={content}
          onChange={setContent}
          multiline
          minHeight={200}
          error={tried && !filled(content) ? t('common.requiredOne') : undefined}
        />
        <Card style={{ marginBottom: 16 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T style={{ fontWeight: '600' }}>{t('news.pin')}</T>
            <Switch value={pinned} onValueChange={setPinned} trackColor={{ true: c.news, false: c.border }} />
          </Row>
        </Card>
        <Button title={existing ? t('common.save') : t('news.add')} icon="send" onPress={save} color={c.news} />
      </Screen>
    </>
  );
}
