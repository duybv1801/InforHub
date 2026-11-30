import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { riskColor, TrendNotice, useHazardTrends, useQuickHazardReport, zoneColor } from '@/components/hazard';
import { Button, Card, EmptyState, Row, Screen, T, Tag } from '@/components/ui';
import { useI18n } from '@/i18n';
import { dynamicHazardScore, hazardsIn, riskLevel, zoneOf } from '@/store/hazard';
import { useTheme } from '@/theme';
import { tr } from '@/utils';

/** Mối nguy của một vùng. Mỗi mối nguy là một thẻ: chạm "Chụp & báo cáo" → camera → vào hàng đợi. */
export default function HazardZone() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { capture, busy } = useQuickHazardReport();
  const trends = useHazardTrends();
  const zone = zoneOf(id);

  if (!zone) return <EmptyState icon="map-outline" text={t('hazard.notFound')} />;

  const color = zoneColor(c, zone.id);
  const hazards = hazardsIn(zone.id);

  return (
    <>
      <Stack.Screen options={{ title: tr(zone.name, lang) }} />
      <Screen>
        <Card style={{ marginBottom: 16, backgroundColor: color + '14', borderColor: color + '66' }}>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={zone.icon} size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <T v="h3">{tr(zone.name, lang)}</T>
              <T v="small" muted>
                {tr(zone.desc, lang)}
              </T>
            </View>
          </Row>
          <Row gap={8} style={{ marginTop: 12, alignItems: 'flex-start' }}>
            <Ionicons name="flash" size={16} color={color} style={{ marginTop: 1 }} />
            <T v="small" style={{ flex: 1 }}>
              <T v="small" style={{ fontWeight: '700' }}>
                {t('hazard.quickTitle')}:{' '}
              </T>
              {t('hazard.quickHint')}
            </T>
          </Row>
        </Card>

        <T v="h3" style={{ marginBottom: 10 }}>
          {t('hazard.zoneHazards')} ({hazards.length})
        </T>
        <View style={{ gap: 12 }}>
          {hazards.map((h) => {
            const level = riskLevel(dynamicHazardScore(h, trends));
            const trend = trends[h.id];
            return (
              <Card key={h.id} style={{ borderLeftWidth: 4, borderLeftColor: riskColor(c, level) }}>
                <Row gap={8} style={{ alignItems: 'flex-start', marginBottom: 8 }}>
                  <T style={{ fontWeight: '700', flex: 1 }}>{tr(h.label, lang)}</T>
                  <Tag label={t(`hazard.level.${level}`)} color={riskColor(c, level)} />
                </Row>
                {trend?.escalated ? <TrendNotice hazard={h} trend={trend} compact /> : null}
                <Row gap={8} style={{ alignItems: 'flex-start', marginBottom: 4 }}>
                  <Ionicons name="alert-circle" size={15} color={c.danger} style={{ marginTop: 2 }} />
                  <T v="small" style={{ flex: 1 }}>
                    <T v="small" style={{ fontWeight: '700' }}>
                      {t('hazard.risk')}:{' '}
                    </T>
                    {tr(h.risk, lang)}
                  </T>
                </Row>
                <Row gap={8} style={{ alignItems: 'flex-start' }}>
                  <Ionicons name="shield-checkmark" size={15} color={c.success} style={{ marginTop: 2 }} />
                  <T v="small" style={{ flex: 1 }}>
                    <T v="small" style={{ fontWeight: '700' }}>
                      {t('hazard.control')}:{' '}
                    </T>
                    {tr(h.control, lang)}
                  </T>
                </Row>
                <Button
                  title={t('hazard.report')}
                  icon="camera"
                  variant="soft"
                  color={c.danger}
                  loading={busy === h.id}
                  disabled={!!busy && busy !== h.id}
                  onPress={() => capture(zone.id, h.id)}
                  style={{ marginTop: 12 }}
                />
              </Card>
            );
          })}
        </View>
      </Screen>
    </>
  );
}
