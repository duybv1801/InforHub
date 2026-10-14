import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import type { DocCategory, LibraryDoc, NewsCategory, NewsItem } from '@/store/types';
import { radius, useTheme, type Colors } from '@/theme';
import { fmtDate, tr } from '@/utils';
import { Card, IconButton, Row, T, Tag, type IconName } from './ui';

export const DOC_CATS: DocCategory[] = ['regulation', 'technical', 'safety', 'hr', 'other'];
export const NEWS_CATS: NewsCategory[] = ['company', 'event', 'announcement', 'training'];

export const docCatMeta = (c: Colors): Record<DocCategory, { icon: IconName; color: string }> => ({
  regulation: { icon: 'document-text', color: c.library },
  technical: { icon: 'construct', color: c.news },
  safety: { icon: 'shield-checkmark', color: c.danger },
  hr: { icon: 'people', color: c.reports },
  other: { icon: 'folder', color: c.quiz },
});

export const newsCatMeta = (c: Colors): Record<NewsCategory, { icon: IconName; colors: [string, string] }> => ({
  company: { icon: 'business', colors: ['#2563EB', '#7C3AED'] },
  event: { icon: 'trophy', colors: ['#F59E0B', '#EF4444'] },
  announcement: { icon: 'megaphone', colors: ['#0EA5E9', '#2563EB'] },
  training: { icon: 'school', colors: ['#10B981', '#0EA5E9'] },
});

export function DocCard({ doc }: { doc: LibraryDoc }) {
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { isFavorite, toggleFavorite } = useData();
  const meta = docCatMeta(c)[doc.category];
  const fav = isFavorite(doc.id);
  return (
    <Card onPress={() => router.push({ pathname: '/library/[id]', params: { id: doc.id } })}>
      <Row gap={12} style={{ alignItems: 'flex-start' }}>
        <View style={[s.docIcon, { backgroundColor: meta.color + '1F' }]}>
          <Ionicons name={meta.icon} size={22} color={meta.color} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <T v="h3" numberOfLines={2}>
            {tr(doc.title, lang)}
          </T>
          <T v="small" muted numberOfLines={2}>
            {tr(doc.description, lang)}
          </T>
          <Row gap={8} style={{ marginTop: 4, flexWrap: 'wrap' }}>
            <Tag label={t(`library.cat.${doc.category}`)} color={meta.color} />
            <T v="caption" muted>
              {fmtDate(doc.updatedAt)}
            </T>
          </Row>
        </View>
        <IconButton
          icon={fav ? 'heart' : 'heart-outline'}
          color={fav ? c.danger : c.textMuted}
          onPress={() => toggleFavorite(doc.id)}
          label={fav ? t('library.favRemove') : t('library.favAdd')}
          size={20}
        />
      </Row>
    </Card>
  );
}

export function NewsCover({ category, height = 120, iconSize = 40 }: { category: NewsCategory; height?: number; iconSize?: number }) {
  const { c } = useTheme();
  const meta = newsCatMeta(c)[category];
  return (
    <LinearGradient colors={meta.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.cover, { height }]}>
      <Ionicons name={meta.icon} size={iconSize} color="rgba(255,255,255,0.95)" />
      <View style={s.coverCircle} />
    </LinearGradient>
  );
}

export function NewsCard({ item, compact }: { item: NewsItem; compact?: boolean }) {
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const meta = newsCatMeta(c)[item.category];
  const open = () => router.push({ pathname: '/news/[id]', params: { id: item.id } });

  if (compact) {
    return (
      <Card onPress={open} style={{ paddingVertical: 12 }}>
        <Row gap={12}>
          <LinearGradient colors={meta.colors} style={s.thumb}>
            <Ionicons name={meta.icon} size={22} color="#fff" />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Row gap={6}>
              {item.pinned ? <Ionicons name="pin" size={13} color={c.danger} /> : null}
              <T v="caption" muted>
                {t(`news.cat.${item.category}`)} · {fmtDate(item.createdAt)}
              </T>
            </Row>
            <T style={{ fontWeight: '700' }} numberOfLines={2}>
              {tr(item.title, lang)}
            </T>
          </View>
        </Row>
      </Card>
    );
  }

  return (
    <Card onPress={open} padded={false} style={{ overflow: 'hidden' }}>
      <NewsCover category={item.category} />
      <View style={{ padding: 14, gap: 6 }}>
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          {item.pinned ? <Tag label={t('news.pinned')} color={c.danger} icon="pin" /> : null}
          <Tag label={t(`news.cat.${item.category}`)} color={meta.colors[0]} />
          <T v="caption" muted>
            {fmtDate(item.createdAt)}
          </T>
        </Row>
        <T v="h3" numberOfLines={2}>
          {tr(item.title, lang)}
        </T>
        <T v="small" muted numberOfLines={3}>
          {tr(item.summary, lang)}
        </T>
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  docIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cover: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  coverCircle: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.12)',
    right: -40,
    top: -60,
  },
  thumb: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
