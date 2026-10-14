import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { docCatMeta } from '@/components/cards';
import { Button, Card, confirmAsync, EmptyState, IconButton, Row, Screen, T, Tag } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { useTheme } from '@/theme';
import { fmtDate, tr } from '@/utils';

export default function DocDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, isAdmin, isFavorite, toggleFavorite, deleteDoc } = useData();
  const [size, setSize] = useState(16);
  const doc = db.docs.find((d) => d.id === id);

  if (!doc) return <EmptyState icon="alert-circle-outline" text={t('library.empty')} />;
  const meta = docCatMeta(c)[doc.category];
  const fav = isFavorite(doc.id);
  const content = tr(doc.content, lang);

  const onDelete = async () => {
    if (await confirmAsync(t('common.confirmDelete'), t('common.confirmDeleteMsg'), t('common.delete'), t('common.cancel'), true)) {
      deleteDoc(doc.id);
      router.back();
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: t(`library.cat.${doc.category}`),
          headerRight: () => (
            <Row gap={0}>
              <IconButton icon="remove" size={18} onPress={() => setSize((s) => Math.max(13, s - 1))} label="A-" />
              <IconButton icon="add" size={18} onPress={() => setSize((s) => Math.min(24, s + 1))} label="A+" />
              {isAdmin ? (
                <>
                  <IconButton icon="create-outline" onPress={() => router.push({ pathname: '/library/edit', params: { id: doc.id } })} label={t('common.edit')} />
                  <IconButton icon="trash-outline" color={c.danger} onPress={onDelete} label={t('common.delete')} />
                </>
              ) : null}
            </Row>
          ),
        }}
      />
      <Screen
        footer={
          <View style={{ position: 'absolute', left: 16, right: 16, bottom: 20, alignItems: 'center' }}>
            <Button
              title={t('library.askBot')}
              icon="chatbubbles"
              color={c.library}
              onPress={() => router.push({ pathname: '/chat', params: { docId: doc.id } })}
              style={{ width: '100%', maxWidth: 520, borderRadius: 999, paddingVertical: 15 }}
            />
          </View>
        }
      >
        <Row gap={8} style={{ flexWrap: 'wrap', marginBottom: 10 }}>
          <Tag label={t(`library.cat.${doc.category}`)} color={meta.color} icon={meta.icon} />
          <T v="caption" muted>
            {t('common.updated', { date: fmtDate(doc.updatedAt) })}
          </T>
        </Row>
        <T v="h1" style={{ marginBottom: 6 }}>
          {tr(doc.title, lang)}
        </T>
        <T muted style={{ marginBottom: 14 }}>
          {tr(doc.description, lang)}
        </T>

        <Row gap={10} style={{ marginBottom: 16 }}>
          <Button
            small
            variant={fav ? 'soft' : 'secondary'}
            color={c.danger}
            icon={fav ? 'heart' : 'heart-outline'}
            title={fav ? t('library.favRemove') : t('library.favAdd')}
            onPress={() => toggleFavorite(doc.id)}
          />
          <Row gap={4}>
            <Ionicons name="business-outline" size={14} color={c.textMuted} />
            <T v="caption" muted numberOfLines={1}>
              {doc.author}
            </T>
          </Row>
        </Row>

        <Card>
          {content.split(/\n\s*\n/).map((para, i) => {
            const lines = para.split('\n');
            const heading = lines.length > 1 ? lines[0] : null;
            const body = heading ? lines.slice(1).join('\n') : para;
            return (
              <View key={i} style={{ marginBottom: 14 }}>
                {heading ? (
                  <T style={{ fontWeight: '700', fontSize: size + 1, lineHeight: (size + 1) * 1.45, marginBottom: 4 }}>
                    {heading}
                  </T>
                ) : null}
                <T style={{ fontSize: size, lineHeight: size * 1.6 }}>{body}</T>
              </View>
            );
          })}
          <T v="caption" muted>
            {t('library.words', { n: content.split(/\s+/).filter(Boolean).length })}
          </T>
        </Card>
      </Screen>
    </>
  );
}
