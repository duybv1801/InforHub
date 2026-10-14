import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { DOC_CATS, DocCard, docCatMeta } from '@/components/cards';
import { Chip, ChipRow, EmptyState, Fab, Grid, IconButton, PageHeader, Screen, SearchBar, useResponsive } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import type { DocCategory } from '@/store/types';
import { useTheme } from '@/theme';
import { normalize, tr } from '@/utils';

export default function Library() {
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, user, isAdmin } = useData();
  const { columns } = useResponsive();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<DocCategory | 'all' | 'fav'>('all');

  const favs = db.favorites[user?.id ?? ''] ?? [];
  const meta = docCatMeta(c);

  const list = useMemo(() => {
    const nq = normalize(q.trim());
    return db.docs
      .filter((d) => (cat === 'all' ? true : cat === 'fav' ? favs.includes(d.id) : d.category === cat))
      .filter((d) => {
        if (!nq) return true;
        const hay = normalize(
          [d.title.vi, d.title.ru, d.description.vi, d.description.ru, d.content.vi, d.content.ru, d.author].join(' '),
        );
        return nq.split(/\s+/).every((w) => hay.includes(w));
      })
      .sort((a, b) => {
        if (!nq) return b.updatedAt - a.updatedAt;
        // ưu tiên khớp tiêu đề
        const ta = normalize(tr(a.title, lang)).includes(nq) ? 1 : 0;
        const tb = normalize(tr(b.title, lang)).includes(nq) ? 1 : 0;
        return tb - ta || b.updatedAt - a.updatedAt;
      });
  }, [db.docs, q, cat, favs, lang]);

  return (
    <Screen
      topInset
      header={
        <>
          <PageHeader
            title={t('library.title')}
            subtitle={`${db.docs.length} ${t('home.docs').toLowerCase()}`}
            icon="library"
            accent={c.library}
            right={<IconButton icon="chatbubbles" bg={c.library + '1F'} color={c.library} onPress={() => router.push('/chat')} label={t('chat.title')} />}
          />
          <SearchBar value={q} onChangeText={setQ} placeholder={t('library.searchPh')} />
          <ChipRow>
            <Chip label={t('common.all')} active={cat === 'all'} onPress={() => setCat('all')} />
            <Chip
              label={`${t('library.favorites')} (${favs.length})`}
              icon="heart"
              active={cat === 'fav'}
              color={c.danger}
              onPress={() => setCat('fav')}
            />
            {DOC_CATS.map((k) => (
              <Chip
                key={k}
                label={t(`library.cat.${k}`)}
                icon={meta[k].icon}
                active={cat === k}
                color={meta[k].color}
                onPress={() => setCat(k)}
              />
            ))}
          </ChipRow>
        </>
      }
      footer={isAdmin ? <Fab label={t('common.add')} onPress={() => router.push('/library/edit')} color={c.library} /> : null}
    >
      {list.length ? (
        <Grid columns={Math.min(columns, 2)}>
          {list.map((d) => (
            <DocCard key={d.id} doc={d} />
          ))}
        </Grid>
      ) : (
        <EmptyState icon={cat === 'fav' ? 'heart-outline' : 'search'} text={cat === 'fav' ? t('library.emptyFav') : t('library.empty')} />
      )}
    </Screen>
  );
}
