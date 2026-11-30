import { router, Stack } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';
import { HazardReportCard, StationMap } from '@/components/hazard';
import { EmptyState, Screen, Section, T } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { HAZARDS, sortQueue, ZONES } from '@/store/hazard';

/** Bản đồ mối nguy: chạm vùng → danh sách mối nguy + báo cáo nhanh bằng ảnh. */
export default function HazardMap() {
  const { t } = useI18n();
  const { db, user, isAdmin } = useData();

  const visible = useMemo(
    () => db.hazardReports.filter((r) => isAdmin || r.userId === user?.id),
    [db.hazardReports, isAdmin, user?.id],
  );

  const stats = useMemo(
    () =>
      Object.fromEntries(
        ZONES.map((z) => [
          z.id,
          {
            hazards: HAZARDS.filter((h) => h.zone === z.id).length,
            pending: visible.filter((r) => r.zoneId === z.id && r.status === 'queued').length,
          },
        ]),
      ),
    [visible],
  );

  const recent = useMemo(() => sortQueue(visible).slice(0, 10), [visible]);

  return (
    <>
      <Stack.Screen options={{ title: t('hazard.map') }} />
      <Screen>
        <T v="small" muted style={{ marginBottom: 12 }}>
          {t('hazard.mapSub')}
        </T>
        <StationMap stats={stats} onSelect={(id) => router.push({ pathname: '/hazard/zone', params: { id } })} />

        <Section title={isAdmin ? t('hazard.queue') : t('hazard.myReports')}>
          {recent.length ? (
            <View style={{ gap: 10 }}>
              {recent.map((r) => (
                <HazardReportCard key={r.id} r={r} showUser={isAdmin} />
              ))}
            </View>
          ) : (
            <EmptyState icon="map-outline" text={isAdmin ? t('hazard.queueEmpty') : t('hazard.myEmpty')} />
          )}
        </Section>
      </Screen>
    </>
  );
}
