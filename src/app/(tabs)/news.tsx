import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { NEWS_CATS, NewsCard } from '@/components/cards';
import { Chip, ChipRow, EmptyState, Fab, Grid, PageHeader, Screen, SearchBar, useResponsive } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import type { NewsCategory } from '@/store/types';
import { useTheme } from '@/theme';
import { normalize } from '@/utils';

export default function News() {
  const { c } = useTheme();
  const { t } = useI18n();
  const { db, isAdmin } = useData();
  const { columns } = useResponsive();
  const [cat, setCat] = useState<NewsCategory | 'all'>('all');
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const nq = normalize(q.trim());
    return db.news
      .filter((n) => cat === 'all' || n.category === cat)
      .filter((n) => !nq || normalize([n.title.vi, n.title.ru, n.summary.vi, n.summary.ru, n.content.vi, n.content.ru].join(' ')).includes(nq))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt - a.createdAt);
  }, [db.news, cat, q]);

  return (
    <Screen
      topInset
      header={
        <>
          <PageHeader title={t('news.title')} icon="newspaper" accent={c.news} />
          <SearchBar value={q} onChangeText={setQ} placeholder={t('common.search')} />
          <ChipRow>
            <Chip label={t('common.all')} active={cat === 'all'} onPress={() => setCat('all')} color={c.news} />
            {NEWS_CATS.map((k) => (
              <Chip key={k} label={t(`news.cat.${k}`)} active={cat === k} onPress={() => setCat(k)} color={c.news} />
            ))}
          </ChipRow>
        </>
      }
      footer={isAdmin ? <Fab label={t('news.add')} icon="create" onPress={() => router.push('/news/edit')} color={c.news} /> : null}
    >
      {list.length ? (
        <Grid columns={columns}>
          {list.map((n) => (
            <NewsCard key={n.id} item={n} />
          ))}
        </Grid>
      ) : (
        <EmptyState icon="newspaper-outline" text={t('news.empty')} />
      )}
    </Screen>
  );
}
