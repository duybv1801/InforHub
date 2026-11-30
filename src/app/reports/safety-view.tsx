import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { EvidencePhoto, StatusTag, TicketTag } from '@/components/safety';
import { Avatar, Card, EmptyState, Row, Screen, T, Tag } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { checkSummary, SAFETY_GROUPS, safetyItem, shiftHours } from '@/store/safety';
import { useTheme } from '@/theme';
import { fmtDate, fmtDateTime, tr } from '@/utils';

export default function SafetyView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, isAdmin, user, userName, markSafetyRead } = useData();
  const check = db.safetyChecks.find((x) => x.id === id);

  useEffect(() => {
    if (isAdmin && check && !check.readByAdmin) markSafetyRead(check.id);
  }, [isAdmin, check, markSafetyRead]);

  if (!check || (!isAdmin && check.userId !== user?.id)) {
    return <EmptyState icon="alert-circle-outline" text={t('safety.empty')} />;
  }

  const sum = checkSummary(check);
  const tickets = db.tickets.filter((x) => x.checkId === check.id);

  return (
    <>
      <Stack.Screen options={{ title: t('safety.view') }} />
      <Screen>
        <Card style={{ marginBottom: 16 }}>
          <Row gap={12}>
            <Avatar name={userName(check.userId)} size={44} />
            <View style={{ flex: 1 }}>
              <T v="h3">{userName(check.userId)}</T>
              <T v="caption" muted>
                {t('reports.sentAt', { time: fmtDateTime(check.createdAt) })}
              </T>
            </View>
          </Row>
        </Card>
        <Row gap={8} style={{ marginBottom: 16, flexWrap: 'wrap' }}>
          <Tag label={fmtDate(check.date)} color={c.reports} icon="calendar" />
          <Tag label={`${t(`safety.shift.${check.shift}`)} · ${shiftHours(check.shift)}`} color={c.news} icon="time" />
          <Tag
            label={t('safety.summary', sum)}
            color={sum.fail ? c.danger : c.success}
            icon={sum.fail ? 'warning' : 'shield-checkmark'}
          />
        </Row>

        {SAFETY_GROUPS.map((g) => {
          const entries = check.entries.filter((e) => safetyItem(e.itemId)?.group === g.id);
          if (!entries.length) return null;
          return (
            <Card key={g.id} style={{ marginBottom: 12 }}>
              <Row gap={8} style={{ marginBottom: 10 }}>
                <Ionicons name={g.icon} size={18} color={c.reports} />
                <T v="label" style={{ flex: 1 }}>
                  {tr(g.title, lang)}
                </T>
              </Row>
              <View style={{ gap: 12 }}>
                {entries.map((e) => {
                  const ticket = tickets.find((tk) => tk.itemId === e.itemId);
                  return (
                    <View key={e.itemId} style={{ gap: 8 }}>
                      <Row gap={10} style={{ alignItems: 'flex-start' }}>
                        <T v="small" style={{ flex: 1 }}>
                          {tr(safetyItem(e.itemId)?.label, lang) || e.itemId}
                        </T>
                        <StatusTag status={e.status} />
                      </Row>
                      {e.status === 'fail' ? (
                        <>
                          {e.photoUri ? <EvidencePhoto uri={e.photoUri} height={160} /> : null}
                          {e.note ? (
                            <T v="small" muted>
                              {e.note}
                            </T>
                          ) : null}
                          {ticket ? (
                            <Card
                              onPress={() => router.push({ pathname: '/reports/ticket', params: { id: ticket.id } })}
                              style={{ backgroundColor: c.cardAlt }}
                            >
                              <Row gap={8}>
                                <Ionicons name="construct" size={16} color={c.textMuted} />
                                <T v="small" style={{ flex: 1, fontWeight: '700' }}>
                                  {t('safety.ticket')}
                                </T>
                                <TicketTag status={ticket.status} />
                                <Ionicons name="chevron-forward" size={16} color={c.textMuted} />
                              </Row>
                            </Card>
                          ) : null}
                        </>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            </Card>
          );
        })}
      </Screen>
    </>
  );
}
