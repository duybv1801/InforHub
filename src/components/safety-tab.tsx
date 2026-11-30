import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';
import { HazardReportCard, useHazardTrends } from '@/components/hazard';
import { TicketTag } from '@/components/safety';
import { Avatar, Button, Card, EmptyState, Grid, Row, Section, T, Tag, useResponsive } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { sortQueue } from '@/store/hazard';
import { checkSummary, currentShift, safetyItem, shiftHours } from '@/store/safety';
import type { CorrectiveTicket, SafetyCheck } from '@/store/types';
import { useTheme } from '@/theme';
import { fmtDate, fmtDateTime, tr } from '@/utils';

/** Nội dung tab "An toàn ca" trong màn Báo cáo. */
export function SafetyTab({ staffFilter }: { staffFilter: string }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const { db, user, isAdmin } = useData();
  const trends = useHazardTrends();
  const { columns } = useResponsive();
  const { shift, date } = currentShift();
  const shiftLabel = t(`safety.shift.${shift}`);

  const me = user?.id;
  const { checks, open, hazards } = useMemo(() => {
    const byUser = (uid: string) => (isAdmin ? staffFilter === 'all' || uid === staffFilter : uid === me);
    return {
      // Quản lý: chỉ những mối nguy còn chờ đánh giá · Nhân viên: 5 báo cáo gần nhất của mình
      hazards: isAdmin
        ? sortQueue(db.hazardReports.filter((x) => x.status === 'queued' && byUser(x.userId)), trends)
        : [...db.hazardReports.filter((x) => byUser(x.userId))].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5),
      checks: db.safetyChecks.filter((x) => byUser(x.userId)).sort((a, b) => b.createdAt - a.createdAt),
      open: db.tickets
        .filter((x) => x.status === 'open' && byUser(x.userId))
        .sort((a, b) => b.createdAt - a.createdAt),
    };
  }, [db.safetyChecks, db.tickets, db.hazardReports, isAdmin, staffFilter, me, trends]);

  const mine = !isAdmin
    ? db.safetyChecks.find((x) => x.userId === user?.id && x.date === date && x.shift === shift)
    : undefined;

  return (
    <>
      {!isAdmin ? (
        <Card style={{ marginBottom: 16, borderWidth: 1, borderColor: mine ? c.success : c.danger }}>
          <Row gap={12}>
            <Ionicons name={mine ? 'shield-checkmark' : 'shield-outline'} size={28} color={mine ? c.success : c.danger} />
            <View style={{ flex: 1 }}>
              <T v="h3">{t(mine ? 'safety.doneBanner' : 'safety.missingBanner', { shift: shiftLabel })}</T>
              <T v="caption" muted>
                {fmtDate(date)} · {shiftHours(shift)}
                {mine ? '' : ' · ' + t('safety.missingSub')}
              </T>
            </View>
          </Row>
          <Button
            title={mine ? t('safety.view') : t('safety.start')}
            icon={mine ? 'eye-outline' : 'checkbox-outline'}
            variant={mine ? 'soft' : 'primary'}
            color={mine ? c.reports : c.danger}
            style={{ marginTop: 12 }}
            onPress={() =>
              mine
                ? router.push({ pathname: '/reports/safety-view', params: { id: mine.id } })
                : router.push('/reports/safety')
            }
          />
        </Card>
      ) : (
        <ShiftStats date={date} shift={shift} />
      )}

      <Card
        onPress={() => router.push('/hazard')}
        style={{ marginBottom: 8, backgroundColor: c.danger + '12', borderColor: c.danger + '55' }}
      >
        <Row gap={12}>
          <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: c.danger, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="map" size={20} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <T v="h3">{t('hazard.map')}</T>
            <T v="small" muted>
              {t('hazard.entrySub')}
            </T>
          </View>
          <Ionicons name="camera" size={20} color={c.danger} />
        </Row>
      </Card>

      <Section title={isAdmin ? t('hazard.queue') : t('hazard.myReports')}>
        {hazards.length ? (
          <View style={{ gap: 10, marginBottom: 8 }}>
            {isAdmin ? (
              <T v="small" color={c.warning}>
                {t('hazard.pending', { n: hazards.length })}
              </T>
            ) : null}
            {hazards.map((r) => (
              <HazardReportCard key={r.id} r={r} showUser={isAdmin} trends={trends} />
            ))}
          </View>
        ) : (
          <Row gap={8} style={{ marginBottom: 8 }}>
            <Ionicons name="checkmark-circle" size={18} color={c.success} />
            <T v="small" muted>
              {isAdmin ? t('hazard.queueEmpty') : t('hazard.myEmpty')}
            </T>
          </Row>
        )}
      </Section>

      <Section title={t('safety.tickets')}>
        {open.length ? (
          <View style={{ gap: 10, marginBottom: 8 }}>
            <T v="small" color={c.danger}>
              {t('safety.ticketsOpen', { n: open.length })}
            </T>
            {open.map((tk) => (
              <TicketCard key={tk.id} tk={tk} showUser={isAdmin} />
            ))}
          </View>
        ) : (
          <Row gap={8} style={{ marginBottom: 8 }}>
            <Ionicons name="checkmark-circle" size={18} color={c.success} />
            <T v="small" muted>
              {t('safety.noOpenTickets')}
            </T>
          </Row>
        )}
      </Section>

      <Section title={t('safety.title')}>
        {checks.length ? (
          <Grid columns={Math.min(columns, 2)}>
            {checks.map((x) => (
              <CheckCard key={x.id} x={x} showUser={isAdmin} />
            ))}
          </Grid>
        ) : (
          <EmptyState icon="shield-outline" text={t('safety.empty')} />
        )}
      </Section>
    </>
  );
}

function ShiftStats({ date, shift }: { date: string; shift: SafetyCheck['shift'] }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const { db } = useData();
  const staff = db.users.filter((u) => u.role === 'user');
  const done = new Set(db.safetyChecks.filter((x) => x.date === date && x.shift === shift).map((x) => x.userId));
  const shiftLabel = t(`safety.shift.${shift}`);
  return (
    <Card style={{ marginBottom: 16 }}>
      <T v="h3" style={{ marginBottom: 4 }}>
        {shiftLabel} · {shiftHours(shift)} · {fmtDate(date)}
      </T>
      <T v="small" muted style={{ marginBottom: 12 }}>
        {t('safety.stats', { done: done.size, total: staff.length, shift: shiftLabel })}
      </T>
      <View style={{ gap: 8 }}>
        {staff.map((u) => (
          <Row key={u.id} gap={10}>
            <Avatar name={u.name} size={30} />
            <T v="small" style={{ flex: 1 }} numberOfLines={1}>
              {u.name}
            </T>
            <Ionicons
              name={done.has(u.id) ? 'shield-checkmark' : 'ellipse-outline'}
              size={20}
              color={done.has(u.id) ? c.success : c.textMuted}
            />
          </Row>
        ))}
      </View>
    </Card>
  );
}

function TicketCard({ tk, showUser }: { tk: CorrectiveTicket; showUser: boolean }) {
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { userName } = useData();
  return (
    <Card
      onPress={() => router.push({ pathname: '/reports/ticket', params: { id: tk.id } })}
      style={{ borderLeftWidth: 4, borderLeftColor: c.danger }}
    >
      <Row gap={10}>
        <Ionicons name="construct" size={20} color={c.danger} />
        <View style={{ flex: 1 }}>
          <T style={{ fontWeight: '700' }} numberOfLines={2}>
            {tr(safetyItem(tk.itemId)?.label, lang) || tk.itemId}
          </T>
          <T v="caption" muted numberOfLines={1}>
            {showUser ? userName(tk.userId) + ' · ' : ''}
            {t(`safety.shift.${tk.shift}`)} · {fmtDateTime(tk.createdAt)}
          </T>
        </View>
        <TicketTag status={tk.status} />
      </Row>
    </Card>
  );
}

function CheckCard({ x, showUser }: { x: SafetyCheck; showUser: boolean }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const { userName } = useData();
  const sum = checkSummary(x);
  return (
    <Card onPress={() => router.push({ pathname: '/reports/safety-view', params: { id: x.id } })}>
      <Row gap={10} style={{ marginBottom: 8 }}>
        {showUser ? (
          <Avatar name={userName(x.userId)} size={34} />
        ) : (
          <Ionicons name="shield-checkmark" size={20} color={sum.fail ? c.danger : c.reports} />
        )}
        <View style={{ flex: 1 }}>
          <T style={{ fontWeight: '700' }} numberOfLines={1}>
            {showUser ? userName(x.userId) : `${t(`safety.shift.${x.shift}`)} · ${fmtDate(x.date)}`}
          </T>
          <T v="caption" muted>
            {showUser ? `${t(`safety.shift.${x.shift}`)} · ${fmtDate(x.date)}` : shiftHours(x.shift)}
          </T>
        </View>
        {showUser && !x.readByAdmin ? <Tag label={t('reports.unread')} color={c.danger} /> : null}
      </Row>
      <Tag
        label={t('safety.summary', sum)}
        color={sum.fail ? c.danger : c.success}
        icon={sum.fail ? 'warning' : 'checkmark-circle'}
      />
    </Card>
  );
}
