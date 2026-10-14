import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { NewsCover, newsCatMeta } from '@/components/cards';
import { Avatar, confirmAsync, EmptyState, IconButton, Row, Screen, T, Tag } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { radius, useTheme } from '@/theme';
import { fmtDateTime, tr } from '@/utils';

export default function NewsDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, isAdmin, deleteNews } = useData();
  const item = db.news.find((n) => n.id === id);
  if (!item) return <EmptyState icon="alert-circle-outline" text={t('news.empty')} />;
  const meta = newsCatMeta(c)[item.category];

  const onDelete = async () => {
    if (await confirmAsync(t('common.confirmDelete'), t('common.confirmDeleteMsg'), t('common.delete'), t('common.cancel'), true)) {
      deleteNews(item.id);
      router.back();
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: t(`news.cat.${item.category}`),
          headerRight: isAdmin
            ? () => (
                <Row gap={0}>
                  <IconButton icon="create-outline" onPress={() => router.push({ pathname: '/news/edit', params: { id: item.id } })} label={t('common.edit')} />
                  <IconButton icon="trash-outline" color={c.danger} onPress={onDelete} label={t('common.delete')} />
                </Row>
              )
            : undefined,
        }}
      />
      <Screen>
        <View style={{ borderRadius: radius.lg, overflow: 'hidden', marginBottom: 16 }}>
          <NewsCover category={item.category} height={170} iconSize={56} />
        </View>
        <Row gap={8} style={{ flexWrap: 'wrap', marginBottom: 10 }}>
          {item.pinned ? <Tag label={t('news.pinned')} color={c.danger} icon="pin" /> : null}
          <Tag label={t(`news.cat.${item.category}`)} color={meta.colors[0]} />
        </Row>
        <T v="h1" style={{ marginBottom: 12 }}>
          {tr(item.title, lang)}
        </T>
        <Row gap={10} style={{ marginBottom: 18 }}>
          <Avatar name={item.author} size={32} />
          <View>
            <T v="small" style={{ fontWeight: '600' }}>
              {item.author}
            </T>
            <T v="caption" muted>
              {fmtDateTime(item.createdAt)}
            </T>
          </View>
        </Row>
        <View style={{ borderLeftWidth: 3, borderLeftColor: meta.colors[0], paddingLeft: 12, marginBottom: 18 }}>
          <T style={{ fontWeight: '600', fontSize: 16, lineHeight: 24 }}>{tr(item.summary, lang)}</T>
        </View>
        <T style={{ fontSize: 16, lineHeight: 26 }}>{tr(item.content, lang)}</T>
      </Screen>
    </>
  );
}
