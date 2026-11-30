import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Switch, View } from 'react-native';
import {
  HazardStatusTag,
  NearMissTag,
  riskColor,
  RiskResult,
  RiskTag,
  ScaleSelect,
  TrendNotice,
  useHazardTrends,
  zoneColor,
} from '@/components/hazard';
import { EvidencePhoto } from '@/components/safety';
import { Avatar, Button, Card, EmptyState, Field, notify, Row, Screen, T } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { CONSEQUENCE, EXPOSURE, hazardOf, LIKELIHOOD, reportRisk, riskScore, scaleLabel, zoneOf } from '@/store/hazard';
import { useTheme } from '@/theme';
import { fmtDateTime, tr } from '@/utils';

export default function HazardReportView() {
  const { id, sent } = useLocalSearchParams<{ id: string; sent?: string }>();
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, isAdmin, user, userName, setHazardNote, setHazardNearMiss, assessHazard } = useData();
  const trends = useHazardTrends();
  const rep = db.hazardReports.find((x) => x.id === id);
  const hazard = rep ? hazardOf(rep.hazardId) : undefined;
  const trend = hazard ? trends[hazard.id] : undefined;

  const [note, setNote] = useState(rep?.note ?? '');
  // Điền sẵn theo danh mục (L đã nâng nếu mối nguy lặp lại nhiều trong tuần); người đánh giá chỉnh lại theo thực tế
  const [likelihood, setLikelihood] = useState(trend?.suggestedL ?? hazard?.likelihood ?? 3);
  const [exposure, setExposure] = useState(hazard?.exposure ?? 6);
  const [consequence, setConsequence] = useState(hazard?.consequence ?? 15);
  const [action, setAction] = useState('');
  const [tried, setTried] = useState(false);

  if (!rep || (!isAdmin && rep.userId !== user?.id)) {
    return <EmptyState icon="alert-circle-outline" text={t('hazard.notFound')} />;
  }

  const zone = zoneOf(rep.zoneId);
  const mine = rep.userId === user?.id;
  const score = riskScore(likelihood, exposure, consequence);

  const saveNote = () => {
    setHazardNote(rep.id, note.trim());
    notify(t('hazard.noteSaved'));
  };

  const save = () => {
    setTried(true);
    if (!action.trim()) return notify(t('common.required'));
    assessHazard(rep.id, {
      likelihood,
      baseLikelihood: hazard?.likelihood ?? likelihood,
      exposure,
      consequence,
      action: action.trim(),
    });
    notify(t('hazard.assessedOk'));
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: t('hazard.detail') }} />
      <Screen>
        {sent && mine ? (
          <Card style={{ marginBottom: 16, backgroundColor: c.successSoft, borderColor: c.success, borderWidth: 1 }}>
            <Row gap={10}>
              <Ionicons name="checkmark-circle" size={24} color={c.success} />
              <T style={{ flex: 1, fontWeight: '700' }} color={c.success}>
                {t('hazard.sentFast', { s: sent })}
              </T>
            </Row>
          </Card>
        ) : null}

        <Row gap={8} style={{ marginBottom: 10, flexWrap: 'wrap' }}>
          <HazardStatusTag status={rep.status} />
          {rep.nearMiss ? <NearMissTag /> : null}
          <RiskTag report={rep} trends={trends} />
        </Row>
        <Row gap={6}>
          <Ionicons name={zone?.icon ?? 'map'} size={14} color={zoneColor(c, rep.zoneId)} />
          <T v="caption" color={zoneColor(c, rep.zoneId)}>
            {tr(zone?.name, lang)}
          </T>
        </Row>
        <T v="h2" style={{ marginBottom: 16 }}>
          {tr(hazard?.label, lang) || rep.hazardId}
        </T>

        <Card style={{ marginBottom: 12 }}>
          <T v="label" style={{ marginBottom: 8 }}>
            {t('hazard.evidence')}
          </T>
          <EvidencePhoto uri={rep.photoUri} height={260} />
          {mine && rep.status === 'queued' ? (
            <View style={{ marginTop: 12 }}>
              <Row gap={12} style={{ marginBottom: 12 }}>
                <View style={{ flex: 1 }}>
                  <T style={{ fontWeight: '700' }}>{t('hazard.nearMissAsk')}</T>
                  <T v="caption" muted>
                    {t('hazard.nearMissHint')}
                  </T>
                </View>
                <Switch
                  value={!!rep.nearMiss}
                  onValueChange={(v) => setHazardNearMiss(rep.id, v)}
                  trackColor={{ true: c.riskHigh, false: c.border }}
                  accessibilityLabel={t('hazard.nearMissAsk')}
                />
              </Row>
              <Field
                label={t('hazard.addNote')}
                value={note}
                onChangeText={setNote}
                placeholder={t('hazard.notePh')}
                multiline
              />
              <Button
                small
                variant="soft"
                icon="save-outline"
                title={t('hazard.saveNote')}
                disabled={note.trim() === (rep.note ?? '')}
                onPress={saveNote}
              />
            </View>
          ) : rep.note ? (
            <>
              <T v="label" style={{ marginTop: 12, marginBottom: 4 }}>
                {t('hazard.note')}
              </T>
              <T>{rep.note}</T>
            </>
          ) : null}
        </Card>

        <Card style={{ marginBottom: 16 }}>
          <Row gap={12}>
            <Avatar name={userName(rep.userId)} size={36} />
            <View style={{ flex: 1 }}>
              <T v="caption" muted>
                {t('hazard.reportedBy')}
              </T>
              <T style={{ fontWeight: '700' }}>{userName(rep.userId)}</T>
            </View>
            <T v="caption" muted>
              {fmtDateTime(rep.createdAt)}
            </T>
          </Row>
        </Card>

        {rep.status === 'assessed' ? (
          <Card style={{ borderColor: riskColor(c, reportRisk(rep).level), borderWidth: 1 }}>
            <Row gap={8} style={{ marginBottom: 10 }}>
              <Ionicons name="speedometer" size={18} color={c.text} />
              <T v="label">{t('hazard.assess')}</T>
            </Row>
            {(
              [
                ['hazard.likelihood', LIKELIHOOD, rep.likelihood],
                ['hazard.exposure', EXPOSURE, rep.exposure],
                ['hazard.consequence', CONSEQUENCE, rep.consequence],
              ] as const
            ).map(([key, scale, v]) => (
              <T v="small" key={key} style={{ marginBottom: 4 }}>
                <T v="small" style={{ fontWeight: '700' }}>
                  {t(key)}: {v}
                </T>
                {' — '}
                {tr(scaleLabel(scale, v), lang)}
              </T>
            ))}
            {rep.baseLikelihood != null && rep.likelihood != null && rep.likelihood > rep.baseLikelihood ? (
              <Row gap={6} style={{ marginTop: 4 }}>
                <Ionicons name="trending-up" size={14} color={c.warning} />
                <T v="caption" color={c.warning} style={{ flex: 1 }}>
                  {t('hazard.trend.applied', { from: rep.baseLikelihood, to: rep.likelihood })}
                </T>
              </Row>
            ) : null}
            <View style={{ marginTop: 8 }}>
              <RiskResult l={rep.likelihood ?? 0} e={rep.exposure ?? 0} c={rep.consequence ?? 0} score={reportRisk(rep).score} />
            </View>
            <T v="label" style={{ marginBottom: 4 }}>
              {t('hazard.action')}
            </T>
            <T>{rep.action}</T>
            <T v="caption" muted style={{ marginTop: 8 }}>
              {t('hazard.assessedAt', {
                time: fmtDateTime(rep.assessedAt ?? 0),
                name: rep.assessedBy ? userName(rep.assessedBy) : '—',
              })}
            </T>
          </Card>
        ) : isAdmin ? (
          <Card>
            <T v="h3">{t('hazard.assess')}</T>
            <T v="caption" muted style={{ marginBottom: 14 }}>
              {t('hazard.assessHint')}
            </T>
            {trend?.escalated && hazard ? <TrendNotice hazard={hazard} trend={trend} /> : null}
            <ScaleSelect label={t('hazard.likelihood')} scale={LIKELIHOOD} value={likelihood} onChange={setLikelihood} />
            <ScaleSelect label={t('hazard.exposure')} scale={EXPOSURE} value={exposure} onChange={setExposure} />
            <ScaleSelect label={t('hazard.consequence')} scale={CONSEQUENCE} value={consequence} onChange={setConsequence} />

            <RiskResult l={likelihood} e={exposure} c={consequence} score={score} />

            <Field
              label={t('hazard.action') + ' *'}
              value={action}
              onChangeText={setAction}
              placeholder={t('hazard.actionPh')}
              multiline
              error={tried && !action.trim() ? t('common.required') : undefined}
            />
            <Button title={t('hazard.saveAssess')} icon="checkmark-done" color={c.success} onPress={save} />
          </Card>
        ) : null}
      </Screen>
    </>
  );
}
