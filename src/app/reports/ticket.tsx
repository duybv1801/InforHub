import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { EvidencePhoto, TicketTag } from '@/components/safety';
import { Avatar, Button, Card, EmptyState, Field, notify, Row, Screen, T, Tag } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { SAFETY_GROUPS, safetyItem, shiftHours } from '@/store/safety';
import { useTheme } from '@/theme';
import { fmtDate, fmtDateTime, tr } from '@/utils';

export default function TicketView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, isAdmin, user, userName, resolveTicket } = useData();
  const ticket = db.tickets.find((x) => x.id === id);
  const [resolution, setResolution] = useState('');
  const [tried, setTried] = useState(false);

  if (!ticket || (!isAdmin && ticket.userId !== user?.id)) {
    return <EmptyState icon="alert-circle-outline" text={t('safety.noOpenTickets')} />;
  }

  const item = safetyItem(ticket.itemId);
  const group = SAFETY_GROUPS.find((g) => g.id === item?.group);

  const resolve = () => {
    setTried(true);
    if (!resolution.trim()) return notify(t('common.required'));
    resolveTicket(ticket.id, resolution.trim());
    notify(t('safety.resolvedOk'));
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: t('safety.ticket') }} />
      <Screen>
        <Row gap={8} style={{ marginBottom: 10, flexWrap: 'wrap' }}>
          <TicketTag status={ticket.status} />
          <Tag label={fmtDate(ticket.date)} color={c.reports} icon="calendar" />
          <Tag label={`${t(`safety.shift.${ticket.shift}`)} · ${shiftHours(ticket.shift)}`} color={c.news} icon="time" />
        </Row>
        {group ? (
          <T v="caption" muted>
            {tr(group.title, lang)}
          </T>
        ) : null}
        <T v="h2" style={{ marginBottom: 16 }}>
          {tr(item?.label, lang) || ticket.itemId}
        </T>

        <Card style={{ marginBottom: 12 }}>
          <T v="label" style={{ marginBottom: 8 }}>
            {t('safety.evidence')}
          </T>
          <EvidencePhoto uri={ticket.photoUri} height={260} />
          {ticket.note ? (
            <>
              <T v="label" style={{ marginTop: 12, marginBottom: 4 }}>
                {t('safety.note')}
              </T>
              <T>{ticket.note}</T>
            </>
          ) : null}
        </Card>

        <Card style={{ marginBottom: 16 }}>
          <Row gap={12}>
            <Avatar name={userName(ticket.userId)} size={36} />
            <View style={{ flex: 1 }}>
              <T v="caption" muted>
                {t('safety.reportedBy')}
              </T>
              <T style={{ fontWeight: '700' }}>{userName(ticket.userId)}</T>
            </View>
            <T v="caption" muted>
              {fmtDateTime(ticket.createdAt)}
            </T>
          </Row>
        </Card>

        {ticket.status === 'resolved' ? (
          <Card style={{ borderColor: c.success, borderWidth: 1 }}>
            <Row gap={8} style={{ marginBottom: 8 }}>
              <Ionicons name="checkmark-done-circle" size={18} color={c.success} />
              <T v="label">{t('safety.resolution')}</T>
            </Row>
            <T>{ticket.resolution}</T>
            <T v="caption" muted style={{ marginTop: 8 }}>
              {t('safety.resolvedAt', {
                time: fmtDateTime(ticket.resolvedAt ?? 0),
                name: ticket.resolvedBy ? userName(ticket.resolvedBy) : '—',
              })}
            </T>
          </Card>
        ) : isAdmin ? (
          <>
            <Field
              label={t('safety.resolution') + ' *'}
              value={resolution}
              onChangeText={setResolution}
              placeholder={t('safety.resolutionPh')}
              multiline
              error={tried && !resolution.trim() ? t('common.required') : undefined}
            />
            <Button title={t('safety.resolve')} icon="checkmark-done" color={c.success} onPress={resolve} />
          </>
        ) : null}
      </Screen>
    </>
  );
}
