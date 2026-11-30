import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import {
  Avatar,
  Button,
  Card,
  Chip,
  ChipRow,
  EmptyState,
  Grid,
  PageHeader,
  Row,
  Screen,
  Segmented,
  T,
  Tag,
  useResponsive,
} from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { SafetyTab } from '@/components/safety-tab';
import type { DailyReport, Proposal } from '@/store/types';
import { useTheme } from '@/theme';
import { daysLeftInMonth, fmtDate, fmtDateTime, fmtMonth, toDateKey, toMonthKey } from '@/utils';

type TabKey = 'daily' | 'safety' | 'proposals';

export default function Reports() {
  const { c } = useTheme();
  const { t } = useI18n();
  const { db, user, isAdmin } = useData();
  const { columns } = useResponsive();
  const [tab, setTab] = useState<TabKey>('daily');
  const [staffFilter, setStaffFilter] = useState<string>('all');

  const staff = db.users.filter((u) => u.role === 'user');
  const today = toDateKey();
  const month = toMonthKey();

  const daily = useMemo(
    () =>
      db.dailyReports
        .filter((r) => (isAdmin ? staffFilter === 'all' || r.userId === staffFilter : r.userId === user?.id))
        .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt),
    [db.dailyReports, isAdmin, staffFilter, user?.id],
  );
  const proposals = useMemo(
    () =>
      db.proposals
        .filter((p) => (isAdmin ? staffFilter === 'all' || p.userId === staffFilter : p.userId === user?.id))
        .sort((a, b) => b.createdAt - a.createdAt),
    [db.proposals, isAdmin, staffFilter, user?.id],
  );

  const unreadDaily = isAdmin ? db.dailyReports.filter((r) => !r.readByAdmin).length : 0;
  const unreadProp = isAdmin ? db.proposals.filter((p) => !p.readByAdmin).length : 0;
  const openTickets = isAdmin
    ? db.tickets.filter((x) => x.status === 'open').length + db.hazardReports.filter((x) => x.status === 'queued').length
    : 0;

  const myToday = db.dailyReports.find((r) => r.userId === user?.id && r.date === today);
  const myPropThisMonth = db.proposals.filter((p) => p.userId === user?.id && p.month === month).length;
  const left = daysLeftInMonth();

  return (
    <Screen
      topInset
      header={
        <>
          <PageHeader title={t('reports.title')} icon="clipboard" accent={c.reports} />
          <Segmented<TabKey>
            value={tab}
            onChange={setTab}
            options={[
              { key: 'daily', label: t('reports.daily'), badge: unreadDaily },
              { key: 'safety', label: t('safety.tab'), badge: openTickets },
              { key: 'proposals', label: t('reports.proposals'), badge: unreadProp },
            ]}
          />
          {isAdmin ? (
            <ChipRow>
              <Chip label={t('reports.allStaff')} active={staffFilter === 'all'} onPress={() => setStaffFilter('all')} color={c.reports} />
              {staff.map((u) => (
                <Chip key={u.id} label={u.name} active={staffFilter === u.id} onPress={() => setStaffFilter(u.id)} color={c.reports} />
              ))}
            </ChipRow>
          ) : null}
        </>
      }
    >
      {/* ---------- Khối hành động phía nhân viên ---------- */}
      {!isAdmin && tab === 'daily' ? (
        <Card style={{ marginBottom: 16, borderWidth: 1, borderColor: myToday ? c.success : c.warning }}>
          <Row gap={12}>
            <Ionicons name={myToday ? 'checkmark-circle' : 'alert-circle'} size={28} color={myToday ? c.success : c.warning} />
            <View style={{ flex: 1 }}>
              <T v="h3">{myToday ? t('reports.todayDone') : t('reports.todayMissing')}</T>
              <T v="caption" muted>
                {fmtDate(today)}
              </T>
            </View>
            <Button
              small
              title={myToday ? t('common.edit') : t('reports.newDaily')}
              icon={myToday ? 'create-outline' : 'add'}
              variant={myToday ? 'soft' : 'primary'}
              color={c.reports}
              onPress={() => router.push('/reports/daily')}
            />
          </Row>
        </Card>
      ) : null}

      {!isAdmin && tab === 'proposals' ? (
        <Card style={{ marginBottom: 16, backgroundColor: left <= 5 ? c.warningSoft : c.card, borderColor: left <= 5 ? c.warning : c.border }}>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <Ionicons name="bulb" size={26} color={c.quiz} />
            <View style={{ flex: 1, gap: 4 }}>
              <T v="h3">
                {t('reports.newProposal')} · {fmtMonth(month)}
              </T>
              <T v="small" muted>
                {myPropThisMonth
                  ? t('reports.bannerSent', { n: myPropThisMonth })
                  : left === 0
                    ? t('reports.bannerLast')
                    : t('reports.banner', { n: left })}
              </T>
            </View>
          </Row>
          <Button
            title={t('reports.newProposal')}
            icon="send"
            color={c.reports}
            style={{ marginTop: 12 }}
            onPress={() => router.push('/reports/proposal')}
          />
        </Card>
      ) : null}

      {isAdmin && tab === 'daily' ? <AdminTodayStats /> : null}

      {/* ---------- Danh sách ---------- */}
      {tab === 'safety' ? (
        <SafetyTab staffFilter={staffFilter} />
      ) : tab === 'daily' ? (
        daily.length ? (
          <Grid columns={Math.min(columns, 2)}>
            {daily.map((r) => (
              <DailyCard key={r.id} r={r} showUser={isAdmin} />
            ))}
          </Grid>
        ) : (
          <EmptyState icon="document-text-outline" text={t('reports.emptyDaily')} />
        )
      ) : proposals.length ? (
        <Grid columns={Math.min(columns, 2)}>
          {proposals.map((p) => (
            <ProposalCard key={p.id} p={p} showUser={isAdmin} />
          ))}
        </Grid>
      ) : (
        <EmptyState icon="bulb-outline" text={t('reports.emptyProposal')} />
      )}
    </Screen>
  );
}

function AdminTodayStats() {
  const { c } = useTheme();
  const { t } = useI18n();
  const { db } = useData();
  const today = toDateKey();
  const staff = db.users.filter((u) => u.role === 'user');
  const done = new Set(db.dailyReports.filter((r) => r.date === today).map((r) => r.userId));
  return (
    <Card style={{ marginBottom: 16 }}>
      <T v="h3" style={{ marginBottom: 4 }}>
        {t('common.today')} · {fmtDate(today)}
      </T>
      <T v="small" muted style={{ marginBottom: 12 }}>
        {t('reports.stats', { done: done.size, total: staff.length })}
      </T>
      <View style={{ gap: 8 }}>
        {staff.map((u) => (
          <Row key={u.id} gap={10}>
            <Avatar name={u.name} size={30} />
            <T v="small" style={{ flex: 1 }} numberOfLines={1}>
              {u.name}
            </T>
            <Ionicons name={done.has(u.id) ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={done.has(u.id) ? c.success : c.textMuted} />
          </Row>
        ))}
      </View>
    </Card>
  );
}

function DailyCard({ r, showUser }: { r: DailyReport; showUser: boolean }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const { userName } = useData();
  return (
    <Card onPress={() => router.push({ pathname: '/reports/view', params: { type: 'daily', id: r.id } })}>
      <Row gap={10} style={{ marginBottom: 8 }}>
        {showUser ? <Avatar name={userName(r.userId)} size={34} /> : <Ionicons name="calendar" size={20} color={c.reports} />}
        <View style={{ flex: 1 }}>
          <T style={{ fontWeight: '700' }} numberOfLines={1}>
            {showUser ? userName(r.userId) : fmtDate(r.date)}
          </T>
          <T v="caption" muted>
            {showUser ? fmtDate(r.date) + ' · ' : ''}
            {r.hours}h
          </T>
        </View>
        {showUser && !r.readByAdmin ? <Tag label={t('reports.unread')} color={c.danger} /> : null}
      </Row>
      <T v="small" muted numberOfLines={3}>
        {r.done}
      </T>
      {r.issues.trim() ? (
        <Row gap={6} style={{ marginTop: 8 }}>
          <Ionicons name="warning" size={14} color={c.warning} />
          <T v="caption" color={c.warning} numberOfLines={1} style={{ flex: 1 }}>
            {r.issues}
          </T>
        </Row>
      ) : null}
    </Card>
  );
}

function ProposalCard({ p, showUser }: { p: Proposal; showUser: boolean }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const { userName } = useData();
  return (
    <Card onPress={() => router.push({ pathname: '/reports/view', params: { type: 'proposal', id: p.id } })}>
      <Row gap={8} style={{ marginBottom: 8, flexWrap: 'wrap' }}>
        <Tag label={t(`reports.pCat.${p.category}`)} color={c.quiz} icon="bulb" />
        <T v="caption" muted>
          {t('reports.month')} {fmtMonth(p.month)}
        </T>
        {showUser && !p.readByAdmin ? <Tag label={t('reports.unread')} color={c.danger} /> : null}
      </Row>
      <T v="h3" numberOfLines={2}>
        {p.title}
      </T>
      <T v="small" muted numberOfLines={2} style={{ marginTop: 4 }}>
        {p.content}
      </T>
      <Row gap={8} style={{ marginTop: 10 }}>
        {showUser ? <Avatar name={userName(p.userId)} size={24} /> : null}
        <T v="caption" muted numberOfLines={1} style={{ flex: 1 }}>
          {showUser ? userName(p.userId) + ' · ' : ''}
          {fmtDateTime(p.createdAt)}
        </T>
      </Row>
    </Card>
  );
}
