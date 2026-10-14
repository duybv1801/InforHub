import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { Avatar, Button, Card, EmptyState, Row, Screen, T, Tag, type IconName } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { useTheme } from '@/theme';
import { fmtDate, fmtDateTime, fmtMonth, toDateKey } from '@/utils';

export default function ReportView() {
  const { type, id } = useLocalSearchParams<{ type: 'daily' | 'proposal'; id: string }>();
  const { c } = useTheme();
  const { t } = useI18n();
  const { db, isAdmin, user, userName, markReportRead, markProposalRead } = useData();

  const report = type === 'daily' ? db.dailyReports.find((r) => r.id === id) : undefined;
  const proposal = type === 'proposal' ? db.proposals.find((p) => p.id === id) : undefined;
  const item = report ?? proposal;

  useEffect(() => {
    if (!isAdmin || !item || item.readByAdmin) return;
    if (report) markReportRead(report.id);
    if (proposal) markProposalRead(proposal.id);
  }, [isAdmin, item, report, proposal, markReportRead, markProposalRead]);

  if (!item || (!isAdmin && item.userId !== user?.id)) {
    return <EmptyState icon="alert-circle-outline" text={t('reports.emptyDaily')} />;
  }

  const header = (
    <Card style={{ marginBottom: 16 }}>
      <Row gap={12}>
        <Avatar name={userName(item.userId)} size={44} />
        <View style={{ flex: 1 }}>
          <T v="h3">{userName(item.userId)}</T>
          <T v="caption" muted>
            {db.users.find((u) => u.id === item.userId)?.department}
          </T>
        </View>
        {isAdmin ? (
          <Ionicons name="checkmark-done" size={20} color={c.success} />
        ) : null}
      </Row>
    </Card>
  );

  if (report) {
    const sections: { label: string; text: string; icon: IconName; color: string }[] = [
      { label: t('reports.done'), text: report.done, icon: 'checkmark-done-circle', color: c.success },
      { label: t('reports.plan'), text: report.plan, icon: 'calendar', color: c.primary },
      { label: t('reports.issues'), text: report.issues, icon: 'warning', color: c.warning },
    ];
    const canEdit = !isAdmin && report.userId === user?.id && report.date === toDateKey();
    return (
      <>
        <Stack.Screen options={{ title: t('reports.viewDaily') }} />
        <Screen>
          {header}
          <Row gap={8} style={{ marginBottom: 16, flexWrap: 'wrap' }}>
            <Tag label={fmtDate(report.date)} color={c.reports} icon="calendar" />
            <Tag label={`${report.hours}h`} color={c.news} icon="time" />
            <T v="caption" muted>
              {t('reports.sentAt', { time: fmtDateTime(report.updatedAt) })}
            </T>
          </Row>
          {sections.map((s) => (
            <Card key={s.label} style={{ marginBottom: 12 }}>
              <Row gap={8} style={{ marginBottom: 8 }}>
                <Ionicons name={s.icon} size={18} color={s.color} />
                <T v="label">{s.label}</T>
              </Row>
              <T>{s.text.trim() || '—'}</T>
            </Card>
          ))}
          {canEdit ? (
            <Button
              title={t('common.edit')}
              icon="create-outline"
              variant="soft"
              color={c.reports}
              onPress={() => router.push({ pathname: '/reports/daily', params: { id: report.id } })}
            />
          ) : null}
        </Screen>
      </>
    );
  }

  const p = proposal!;
  return (
    <>
      <Stack.Screen options={{ title: t('reports.viewProposal') }} />
      <Screen>
        {header}
        <Row gap={8} style={{ marginBottom: 12, flexWrap: 'wrap' }}>
          <Tag label={t(`reports.pCat.${p.category}`)} color={c.quiz} icon="bulb" />
          <Tag label={`${t('reports.month')} ${fmtMonth(p.month)}`} color={c.reports} />
        </Row>
        <T v="h1" style={{ marginBottom: 8 }}>
          {p.title}
        </T>
        <T v="caption" muted style={{ marginBottom: 16 }}>
          {t('reports.sentAt', { time: fmtDateTime(p.createdAt) })}
        </T>
        <Card>
          <T style={{ lineHeight: 24 }}>{p.content}</T>
        </Card>
      </Screen>
    </>
  );
}
