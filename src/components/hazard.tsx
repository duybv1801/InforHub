import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { EvidencePhoto } from '@/components/safety';
import { Avatar, Badge, Card, notify, Row, T, Tag } from '@/components/ui';
import { useI18n } from '@/i18n';
import { takeEvidencePhoto } from '@/services/photo';
import { useData } from '@/store';
import {
  dynamicHazardScore,
  escalatedHazards,
  hazardOf,
  hazardTrends,
  reportRisk,
  riskLevel,
  riskScore,
  TREND_DAYS,
  TREND_THRESHOLD,
  type Hazard,
  type HazardTrend,
  type HazardTrends,
  zoneOf,
  ZONES,
  type RiskLevel,
  type ScaleOption,
  type ZoneId,
} from '@/store/hazard';
import type { HazardReport } from '@/store/types';
import { radius, useTheme, type Colors } from '@/theme';
import { fmtDateTime, tr } from '@/utils';

export const zoneColor = (c: Colors, id: string) =>
  ({ pumps: c.quiz, fill: c.danger, tanks: c.library, office: c.news })[id as ZoneId] ?? c.primary;

/** Đỏ đậm · Đỏ cam · Vàng · Xanh dương · Xanh lá */
export const riskColor = (c: Colors, level: RiskLevel) =>
  ({
    critical: c.riskCritical,
    high: c.riskHigh,
    substantial: c.riskSubstantial,
    possible: c.riskPossible,
    low: c.riskLow,
  })[level];

/* ---------------- Xu hướng lặp lại (Dynamic Risk Scoring) ---------------- */

/** Tín hiệu lặp lại của toàn cửa hàng trong tuần — dùng chung cho mọi màn hình. */
export function useHazardTrends(): HazardTrends {
  const { db } = useData();
  return useMemo(() => hazardTrends(db.safetyChecks, db.hazardReports), [db.safetyChecks, db.hazardReports]);
}

/** "3 checklist không đạt · 2 báo cáo (1 Near-Miss)" */
export function trendBreakdown(t: ReturnType<typeof useI18n>['t'], tr: HazardTrend) {
  const parts: string[] = [];
  if (tr.checkFails) parts.push(t('hazard.trend.checkFails', { n: tr.checkFails }));
  if (tr.reports)
    parts.push(
      t('hazard.trend.reports', { n: tr.reports }) + (tr.nearMisses ? ` (${t('hazard.trend.nearMisses', { n: tr.nearMisses })})` : ''),
    );
  return parts.join(' · ');
}

/** Hộp cảnh báo: mối nguy lặp lại ≥ ngưỡng trong tuần → đề xuất nâng L, R tăng tương ứng. */
export function TrendNotice({ hazard, trend, compact }: { hazard: Hazard; trend: HazardTrend; compact?: boolean }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const before = riskScore(trend.baseL, hazard.exposure, hazard.consequence);
  const after = riskScore(trend.suggestedL, hazard.exposure, hazard.consequence);
  const color = riskColor(c, riskLevel(after));
  return (
    <View style={[s.trend, { backgroundColor: c.warning + '1A', borderColor: c.warning }]}>
      <Row gap={8} style={{ alignItems: 'flex-start' }}>
        <Ionicons name="trending-up" size={18} color={c.warning} style={{ marginTop: 1 }} />
        <View style={{ flex: 1, gap: 2 }}>
          <T v="small" style={{ fontWeight: '800' }} color={c.warning}>
            {t('hazard.trend.title', { n: trend.total, d: TREND_DAYS })}
          </T>
          {compact ? null : (
            <T v="caption" muted>
              {trendBreakdown(t, trend)}
            </T>
          )}
          <T v="small">
            {t('hazard.trend.suggest', { from: trend.baseL, to: trend.suggestedL })}{' '}
            <T v="small" style={{ fontWeight: '800' }} color={color}>
              R {before} → {after}
            </T>
          </T>
        </View>
      </Row>
    </View>
  );
}

/** Danh sách mối nguy đang có xu hướng tăng — cảnh báo cho Quản lý trên bản đồ. */
export function EscalationAlerts({ trends }: { trends: HazardTrends }) {
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const list = escalatedHazards(trends);
  if (!list.length) return null;
  return (
    <Card style={{ marginTop: 16, borderWidth: 1, borderColor: c.warning }}>
      <Row gap={8} style={{ marginBottom: 4 }}>
        <Ionicons name="trending-up" size={20} color={c.warning} />
        <T v="h3" style={{ flex: 1 }}>
          {t('hazard.trend.alerts')}
        </T>
        <Badge count={list.length} color={c.warning} />
      </Row>
      <T v="caption" muted style={{ marginBottom: 10 }}>
        {t('hazard.trend.alertsHint', { n: TREND_THRESHOLD, d: TREND_DAYS })}
      </T>
      <View style={{ gap: 10 }}>
        {list.map((h) => {
          const tr_ = trends[h.id];
          const score = dynamicHazardScore(h, trends);
          const level = riskLevel(score);
          return (
            <Pressable
              key={h.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/hazard/zone', params: { id: h.zone } })}
              style={({ pressed }) => [s.alertRow, { borderLeftColor: riskColor(c, level), backgroundColor: pressed ? c.inputBg : 'transparent' }]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <T style={{ fontWeight: '700' }} numberOfLines={2}>
                  {tr(h.label, lang)}
                </T>
                <T v="caption" muted numberOfLines={2}>
                  {trendBreakdown(t, tr_)}
                </T>
                <Row gap={6} style={{ flexWrap: 'wrap', marginTop: 2 }}>
                  <Tag label={`L ${tr_.baseL} → ${tr_.suggestedL}`} color={c.warning} icon="trending-up" />
                  <Tag label={`${t(`hazard.level.${level}`)} · R = ${score}`} color={riskColor(c, level)} />
                </Row>
              </View>
              <Ionicons name="chevron-forward" size={16} color={c.textMuted} />
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

/* ---------------- Tags ---------------- */

export function RiskTag({ report, trends }: { report: HazardReport; trends?: HazardTrends }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const r = reportRisk(report, trends);
  const label = `${r.estimated ? t('hazard.estimated') + ' · ' : ''}${t(`hazard.level.${r.level}`)} · R = ${r.score}`;
  return (
    <Tag
      label={label}
      color={riskColor(c, r.level)}
      icon={r.escalated ? 'trending-up' : r.estimated ? 'hourglass-outline' : 'speedometer'}
    />
  );
}

export function NearMissTag() {
  const { c } = useTheme();
  const { t } = useI18n();
  return <Tag label={t('hazard.nearMiss')} color={c.riskHigh} icon="flash" />;
}

export function HazardStatusTag({ status }: { status: HazardReport['status'] }) {
  const { c } = useTheme();
  const { t } = useI18n();
  return status === 'queued' ? (
    <Tag label={t('hazard.queued')} color={c.warning} icon="time" />
  ) : (
    <Tag label={t('hazard.assessed')} color={c.success} icon="checkmark-done" />
  );
}

/** Thẻ một báo cáo trong hàng đợi / danh sách. */
export function HazardReportCard({ r, showUser, trends }: { r: HazardReport; showUser: boolean; trends?: HazardTrends }) {
  const { c } = useTheme();
  const { lang } = useI18n();
  const { userName } = useData();
  const color = zoneColor(c, r.zoneId);
  return (
    <Card
      onPress={() => router.push({ pathname: '/hazard/[id]', params: { id: r.id } })}
      style={{ borderLeftWidth: 4, borderLeftColor: riskColor(c, reportRisk(r, trends).level) }}
    >
      <Row gap={12} style={{ alignItems: 'flex-start' }}>
        <View style={{ width: 64 }}>
          {r.photoUri ? (
            <EvidencePhoto uri={r.photoUri} height={64} />
          ) : (
            <View style={[s.thumb, { backgroundColor: color + '1F' }]}>
              <Ionicons name={zoneOf(r.zoneId)?.icon ?? 'warning'} size={22} color={color} />
            </View>
          )}
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <T style={{ fontWeight: '700' }} numberOfLines={2}>
            {tr(hazardOf(r.hazardId)?.label, lang) || r.hazardId}
          </T>
          <T v="caption" color={color} numberOfLines={1}>
            {tr(zoneOf(r.zoneId)?.name, lang)}
          </T>
          <Row gap={6} style={{ flexWrap: 'wrap' }}>
            <HazardStatusTag status={r.status} />
            {r.nearMiss ? <NearMissTag /> : null}
            <RiskTag report={r} trends={trends} />
          </Row>
          <Row gap={6}>
            {showUser ? <Avatar name={userName(r.userId)} size={18} /> : null}
            <T v="caption" muted numberOfLines={1} style={{ flex: 1 }}>
              {showUser ? userName(r.userId) + ' · ' : ''}
              {fmtDateTime(r.createdAt)}
            </T>
          </Row>
        </View>
      </Row>
    </Card>
  );
}

/* ---------------- Báo cáo nhanh: chọn thẻ → chụp → vào hàng đợi ---------------- */

/**
 * Đồng hồ tính từ lúc mở màn hình đến khi báo cáo được gửi — mục tiêu dưới 15 giây.
 * Sau khi chụp, báo cáo vào hàng đợi ngay; ghi chú (nếu có) bổ sung sau ở màn chi tiết.
 */
export function useQuickHazardReport() {
  const { t } = useI18n();
  const { reportHazard } = useData();
  const openedAt = useRef(0);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  const capture = async (zoneId: string, hazardId: string) => {
    if (busy) return;
    setBusy(hazardId);
    const r = await takeEvidencePhoto();
    setBusy(null);
    if (!r.ok) {
      if (r.reason === 'denied') notify(t('safety.cameraDenied'));
      else if (r.reason === 'error') notify(t('safety.cameraError'));
      return;
    }
    const rep = reportHazard({ zoneId, hazardId, photoUri: r.uri });
    const secs = Math.max(1, Math.round((Date.now() - openedAt.current) / 1000));
    openedAt.current = Date.now(); // báo cáo tiếp theo tính giờ lại
    router.push({ pathname: '/hazard/[id]', params: { id: rep.id, sent: String(secs) } });
  };

  return { capture, busy };
}

/* ---------------- Đánh giá Fine–Kinney ---------------- */

/** Danh sách thả xuống chọn một giá trị của thang L / E / C. */
export function ScaleSelect({
  label,
  scale,
  value,
  onChange,
}: {
  label: string;
  scale: ScaleOption[];
  value: number | undefined;
  onChange: (v: number) => void;
}) {
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const cur = scale.find((o) => o.value === value);
  return (
    <View style={{ marginBottom: 14 }}>
      <T v="label" style={{ marginBottom: 6 }}>
        {label}
      </T>
      <Pressable
        accessibilityRole="combobox"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [s.select, { backgroundColor: c.inputBg, borderColor: c.border, opacity: pressed ? 0.8 : 1 }]}
      >
        {cur ? (
          <>
            <View style={[s.valuePill, { backgroundColor: c.primary }]}>
              <T v="label" color={c.onPrimary}>
                {cur.value}
              </T>
            </View>
            <T style={{ flex: 1 }} numberOfLines={2}>
              {tr(cur.label, lang)}
            </T>
          </>
        ) : (
          <T muted style={{ flex: 1 }}>
            {t('hazard.select')}
          </T>
        )}
        <Ionicons name="chevron-down" size={18} color={c.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={[s.backdrop, { backgroundColor: c.overlay }]} onPress={() => setOpen(false)}>
          <Pressable style={[s.sheet, { backgroundColor: c.card }]} onPress={() => {}}>
            <T v="h3" style={{ padding: 16, paddingBottom: 8 }}>
              {label}
            </T>
            <ScrollView>
              {scale.map((o) => {
                const active = o.value === value;
                return (
                  <Pressable
                    key={o.value}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      onChange(o.value);
                      setOpen(false);
                    }}
                    style={({ pressed }) => [
                      s.option,
                      { backgroundColor: active ? c.primarySoft : pressed ? c.inputBg : 'transparent' },
                    ]}
                  >
                    <View style={[s.valuePill, { backgroundColor: active ? c.primary : c.inputBg }]}>
                      <T v="label" color={active ? c.onPrimary : c.text}>
                        {o.value}
                      </T>
                    </View>
                    <T style={{ flex: 1 }}>{tr(o.label, lang)}</T>
                    {active ? <Ionicons name="checkmark" size={18} color={c.primary} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

/** Ô kết quả: R, mức rủi ro (theo màu) và hành động bắt buộc tương ứng. */
export function RiskResult({ l, e, c: cons, score }: { l: number; e: number; c: number; score: number }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const level = riskLevel(score);
  const color = riskColor(c, level);
  return (
    <View style={[s.result, { backgroundColor: color + '1F', borderColor: color }]}>
      <T v="caption" muted>
        {t('hazard.score')}
      </T>
      <Row gap={8} style={{ marginTop: 2 }}>
        <T v="small" style={{ flex: 1 }}>
          {l} × {e} × {cons} =
        </T>
        <T v="h1" color={color}>
          {score}
        </T>
      </Row>
      <Row gap={6} style={{ marginTop: 6, alignItems: 'flex-start' }}>
        <Ionicons name={level === 'critical' ? 'hand-left' : level === 'low' ? 'checkmark-circle' : 'alert-circle'} size={18} color={color} style={{ marginTop: 1 }} />
        <View style={{ flex: 1 }}>
          <T style={{ fontWeight: '800' }} color={color}>
            {t(`hazard.level.${level}`)}
          </T>
          <T v="small">{t(`hazard.levelAction.${level}`)}</T>
        </View>
      </Row>
    </View>
  );
}

/* ---------------- Sơ đồ mặt bằng cửa hàng ---------------- */

type ZoneStats = Record<string, { hazards: number; pending: number }>;

/**
 * Sơ đồ mặt bằng dạng khối (không cần thư viện bản đồ): bể chứa & họng nhập ở phía sau,
 * khu cột bơm ở giữa dưới mái che, nhà điều hành & cổng ra/vào sát mặt đường.
 */
export function StationMap({ stats, onSelect }: { stats: ZoneStats; onSelect: (z: ZoneId) => void }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const tile = (id: ZoneId, flex: number, deco: React.ReactNode) => (
    <ZoneTile id={id} flex={flex} stats={stats[id]} onPress={() => onSelect(id)}>
      {deco}
    </ZoneTile>
  );
  return (
    <View style={[s.map, { backgroundColor: c.cardAlt, borderColor: c.border }]}>
      <View style={[s.row, { minHeight: 150 }]}>
        {tile('tanks', 1.35, <TanksDeco color={zoneColor(c, 'tanks')} />)}
        {tile('fill', 1, <FillDeco color={zoneColor(c, 'fill')} />)}
      </View>
      <View style={[s.row, { minHeight: 170 }]}>{tile('pumps', 1, <PumpsDeco color={zoneColor(c, 'pumps')} />)}</View>
      <View style={[s.row, { minHeight: 120 }]}>{tile('office', 1, <OfficeDeco color={zoneColor(c, 'office')} />)}</View>
      {/* Mặt đường — không bấm được */}
      <View style={[s.road, { backgroundColor: c.textMuted + '33' }]}>
        <Row gap={4}>
          <Ionicons name="arrow-down" size={14} color={c.textMuted} />
          <T v="caption" muted style={{ fontWeight: '700' }}>
            {t('hazard.exit')}
          </T>
        </Row>
        <View style={[s.lane, { borderColor: c.textMuted + '88' }]} />
        <T v="caption" muted>
          {t('hazard.road')}
        </T>
        <View style={[s.lane, { borderColor: c.textMuted + '88' }]} />
        <Row gap={4}>
          <T v="caption" muted style={{ fontWeight: '700' }}>
            {t('hazard.entry')}
          </T>
          <Ionicons name="arrow-up" size={14} color={c.textMuted} />
        </Row>
      </View>
    </View>
  );
}

function ZoneTile({
  id,
  flex,
  stats,
  onPress,
  children,
}: {
  id: ZoneId;
  flex: number;
  stats?: { hazards: number; pending: number };
  onPress: () => void;
  children: React.ReactNode;
}) {
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const zone = ZONES.find((z) => z.id === id)!;
  const color = zoneColor(c, id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tr(zone.name, lang)}
      onPress={onPress}
      style={({ pressed }) => [
        s.tile,
        { flex, backgroundColor: color + (pressed ? '33' : '1A'), borderColor: color + '88' },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <Row gap={6} style={{ alignItems: 'flex-start' }}>
        <Ionicons name={zone.icon} size={16} color={color} style={{ marginTop: 1 }} />
        <T v="label" color={color} style={{ flex: 1 }} numberOfLines={2}>
          {tr(zone.name, lang)}
        </T>
        <Badge count={stats?.pending ?? 0} />
      </Row>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 }}>{children}</View>
      <Row gap={4}>
        <Ionicons name="warning" size={12} color={c.textMuted} />
        <T v="caption" muted numberOfLines={1} style={{ flex: 1 }}>
          {t('hazard.hazards', { n: stats?.hazards ?? 0 })}
        </T>
        <Ionicons name="chevron-forward" size={14} color={color} />
      </Row>
    </Pressable>
  );
}

function PumpsDeco({ color }: { color: string }) {
  // Hai đảo bơm dưới mái che, mỗi đảo 2 cột bơm
  return (
    <View style={[s.canopy, { borderColor: color + '88' }]}>
      {[0, 1].map((i) => (
        <View key={i} style={[s.island, { backgroundColor: color + '33', borderColor: color }]}>
          {[0, 1].map((j) => (
            <View key={j} style={[s.pump, { backgroundColor: color }]}>
              <Ionicons name="water" size={11} color="#fff" />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function TanksDeco({ color }: { color: string }) {
  // Ba bể ngầm, mỗi bể có ống van thở
  return (
    <Row gap={8}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ alignItems: 'center' }}>
          <View style={[s.ventCap, { backgroundColor: color }]} />
          <View style={[s.ventPipe, { backgroundColor: color }]} />
          <View style={[s.tank, { borderColor: color, backgroundColor: color + '33' }]} />
        </View>
      ))}
    </Row>
  );
}

function FillDeco({ color }: { color: string }) {
  // Các họng nhập theo từng loại nhiên liệu
  return (
    <Row gap={8}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={[s.fillCap, { borderColor: color, backgroundColor: color + '33' }]}>
          <View style={[s.fillDot, { backgroundColor: color }]} />
        </View>
      ))}
    </Row>
  );
}

function OfficeDeco({ color }: { color: string }) {
  return (
    <Row gap={18}>
      <Ionicons name="exit-outline" size={22} color={color} />
      <View style={[s.building, { borderColor: color, backgroundColor: color + '33' }]}>
        <Ionicons name="storefront" size={24} color={color} />
      </View>
      <Ionicons name="enter-outline" size={22} color={color} />
    </Row>
  );
}

const s = StyleSheet.create({
  thumb: { width: 64, height: 64, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  map: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: 8, gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  tile: { borderRadius: radius.md, borderWidth: 1.5, padding: 10 },
  road: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  lane: { flex: 1, borderTopWidth: 2, borderStyle: 'dashed' },
  canopy: {
    flexDirection: 'row',
    gap: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: radius.sm,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  island: { flexDirection: 'row', gap: 8, borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  pump: { width: 20, height: 20, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  ventCap: { width: 8, height: 4, borderRadius: 2 },
  ventPipe: { width: 2, height: 12 },
  tank: { width: 30, height: 18, borderRadius: 9, borderWidth: 1.5 },
  fillCap: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  fillDot: { width: 8, height: 8, borderRadius: 4 },
  building: { width: 56, height: 40, borderRadius: 8, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  valuePill: { minWidth: 38, paddingHorizontal: 6, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1, justifyContent: 'center', padding: 16 },
  sheet: { borderRadius: radius.lg, maxHeight: '80%', width: '100%', maxWidth: 520, alignSelf: 'center', paddingBottom: 8, overflow: 'hidden' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, minHeight: 48 },
  result: { borderWidth: 1.5, borderRadius: radius.md, padding: 12, marginBottom: 14 },
  trend: { borderWidth: 1, borderRadius: radius.md, padding: 10, marginBottom: 14 },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderLeftWidth: 4, borderRadius: radius.sm, paddingLeft: 10, paddingVertical: 6 },
});
