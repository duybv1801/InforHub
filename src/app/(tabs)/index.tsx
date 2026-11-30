import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { NewsCard } from '@/components/cards';
import { LangSwitch, ThemeToggle } from '@/components/prefs';
import { Avatar, Button, Card, Grid, Row, Screen, Section, T, useResponsive, type IconName } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useData } from '@/store';
import { radius, useTheme } from '@/theme';
import { toDateKey } from '@/utils';

export default function Home() {
  const { c, isDark } = useTheme();
  const { t } = useI18n();
  const { db, user, isAdmin } = useData();
  const { isTablet, columns } = useResponsive();
  if (!user) return null;

  const today = toDateKey();
  const staff = db.users.filter((u) => u.role === 'user');
  const reportedToday = new Set(db.dailyReports.filter((r) => r.date === today).map((r) => r.userId));
  const myReportToday = db.dailyReports.some((r) => r.userId === user.id && r.date === today);
  const published = db.tests.filter((x) => x.published);
  const queuedHazards = db.hazardReports.filter((r) => r.status === 'queued').length;
  const myDone = new Set(db.attempts.filter((a) => a.userId === user.id).map((a) => a.testId));

  const stats: { label: string; value: number | string; icon: IconName; color: string; to: string }[] = isAdmin
    ? [
        { label: t('home.unreadReports'), value: db.dailyReports.filter((r) => !r.readByAdmin).length, icon: 'document-text', color: c.reports, to: '/reports' },
        { label: t('home.unreadProposals'), value: db.proposals.filter((p) => !p.readByAdmin).length, icon: 'bulb', color: c.quiz, to: '/reports' },
        { label: t('home.docs'), value: db.docs.length, icon: 'library', color: c.library, to: '/library' },
        { label: t('home.employees'), value: staff.length, icon: 'people', color: c.news, to: '/reports' },
      ]
    : [
        { label: t('home.docs'), value: db.docs.length, icon: 'library', color: c.library, to: '/library' },
        { label: t('home.favorites'), value: (db.favorites[user.id] ?? []).length, icon: 'heart', color: c.danger, to: '/library' },
        { label: t('home.testsOpen'), value: published.length, icon: 'school', color: c.quiz, to: '/quiz' },
        { label: t('home.testsDone'), value: published.filter((x) => myDone.has(x.id)).length, icon: 'checkmark-done', color: c.reports, to: '/quiz' },
      ];

  const features: { key: string; icon: IconName; color: string; to: string }[] = [
    { key: 'library', icon: 'library', color: c.library, to: '/library' },
    { key: 'news', icon: 'newspaper', color: c.news, to: '/news' },
    { key: 'reports', icon: 'clipboard', color: c.reports, to: '/reports' },
    { key: 'quiz', icon: 'school', color: c.quiz, to: '/quiz' },
  ];

  const latest = [...db.news].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt - a.createdAt).slice(0, isTablet ? 4 : 3);

  return (
    <Screen topInset>
      {/* Hero */}
      <LinearGradient
        colors={isDark ? ['#1E3A8A', '#172554'] : ['#2563EB', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.hero}
      >
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={s.heroPill}>
            <Ionicons name={isAdmin ? 'shield-checkmark' : 'person'} size={13} color="#fff" />
            <T v="caption" color="#fff" style={{ fontWeight: '700' }}>
              {isAdmin ? t('home.roleAdmin') : t('home.roleUser')}
            </T>
          </View>
          <Row gap={0}>
            <LangSwitch onDark />
            <ThemeToggle onDark />
          </Row>
        </Row>
        <Row gap={14} style={{ marginTop: 16 }}>
          <Avatar name={user.name} size={52} color="#FFFFFF" />
          <View style={{ flex: 1 }}>
            <T v="small" color="#DBEAFE">
              {t('home.hello')}
            </T>
            <T v="h1" color="#fff" numberOfLines={1}>
              {user.name}
            </T>
            <T v="caption" color="#DBEAFE" numberOfLines={1}>
              {user.department}
            </T>
          </View>
        </Row>
      </LinearGradient>

      {/* Báo cáo hôm nay */}
      {isAdmin ? (
        <Card style={{ marginTop: 16 }} onPress={() => router.navigate('/reports')}>
          <Row gap={12}>
            <View style={[s.iconBox, { backgroundColor: c.reports + '22' }]}>
              <Ionicons name="stats-chart" size={20} color={c.reports} />
            </View>
            <View style={{ flex: 1 }}>
              <T v="h3">{t('home.reportToday')}</T>
              <T v="small" muted>
                {t('reports.stats', { done: reportedToday.size, total: staff.length })}
              </T>
              <View style={[s.progress, { backgroundColor: c.inputBg }]}>
                <View
                  style={{
                    width: `${staff.length ? (reportedToday.size / staff.length) * 100 : 0}%`,
                    height: '100%',
                    backgroundColor: c.reports,
                    borderRadius: 4,
                  }}
                />
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
          </Row>
        </Card>
      ) : (
        <Card style={{ marginTop: 16, borderColor: myReportToday ? c.success : c.warning, borderWidth: 1 }}>
          <Row gap={12}>
            <View style={[s.iconBox, { backgroundColor: myReportToday ? c.successSoft : c.warningSoft }]}>
              <Ionicons
                name={myReportToday ? 'checkmark-circle' : 'time'}
                size={22}
                color={myReportToday ? c.success : c.warning}
              />
            </View>
            <View style={{ flex: 1 }}>
              <T v="h3">{t('home.reportToday')}</T>
              <T v="small" muted>
                {myReportToday ? t('home.reportDoneToday') : t('home.reportMissingToday')}
              </T>
            </View>
            <Button
              small
              variant={myReportToday ? 'soft' : 'primary'}
              title={myReportToday ? t('common.edit') : t('home.writeNow')}
              onPress={() => router.push('/reports/daily')}
            />
          </Row>
        </Card>
      )}

      <Section title={t('home.overview')}>
        <Grid columns={isTablet ? 4 : 2}>
          {stats.map((st) => (
            <Card key={st.label} onPress={() => router.navigate(st.to as never)}>
              <View style={[s.iconBox, { backgroundColor: st.color + '1F', marginBottom: 10 }]}>
                <Ionicons name={st.icon} size={20} color={st.color} />
              </View>
              <T v="h1">{st.value}</T>
              <T v="small" muted numberOfLines={1}>
                {st.label}
              </T>
            </Card>
          ))}
        </Grid>
      </Section>

      <Section title={t('home.quick')}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {features.map((f) => (
            <Pressable
              key={f.key}
              onPress={() => router.navigate(f.to as never)}
              style={({ pressed }) => [s.feature, { opacity: pressed ? 0.7 : 1 }]}
            >
              <View style={[s.featureIcon, { backgroundColor: f.color }]}>
                <Ionicons name={f.icon} size={24} color="#fff" />
              </View>
              <T v="caption" style={{ fontWeight: '600', textAlign: 'center' }} numberOfLines={1}>
                {t(`tabs.${f.key}` as 'tabs.library')}
              </T>
            </Pressable>
          ))}
        </View>
      </Section>

      <Card
        style={{ marginTop: 20, backgroundColor: c.danger + '12', borderColor: c.danger + '55' }}
        onPress={() => router.push('/hazard')}
      >
        <Row gap={12}>
          <View style={[s.iconBox, { backgroundColor: c.danger }]}>
            <Ionicons name="map" size={20} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <T v="h3">{t('hazard.map')}</T>
            <T v="small" muted>
              {isAdmin && queuedHazards
                ? t('hazard.pending', { n: queuedHazards })
                : t('hazard.entrySub')}
            </T>
          </View>
          <Ionicons name="camera" size={20} color={c.danger} />
        </Row>
      </Card>

      <Card style={{ marginTop: 12, backgroundColor: c.library + '14', borderColor: c.library + '55' }} onPress={() => router.push('/chat')}>
        <Row gap={12}>
          <View style={[s.iconBox, { backgroundColor: c.library }]}>
            <Ionicons name="chatbubbles" size={20} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <T v="h3">{t('home.askBot')}</T>
            <T v="small" muted>
              {t('home.askBotSub')}
            </T>
          </View>
          <Ionicons name="arrow-forward" size={20} color={c.library} />
        </Row>
      </Card>

      <Section
        title={t('home.latestNews')}
        right={
          <Pressable onPress={() => router.navigate('/news')} hitSlop={8}>
            <T v="label" color={c.primary}>
              {t('common.seeAll')}
            </T>
          </Pressable>
        }
      >
        <Grid columns={Math.min(columns, 2)}>
          {latest.map((n) => (
            <NewsCard key={n.id} item={n} compact />
          ))}
        </Grid>
      </Section>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { borderRadius: radius.xl, padding: 18, marginTop: 4 },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  iconBox: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  progress: { height: 6, borderRadius: 4, marginTop: 8, overflow: 'hidden' },
  feature: { flex: 1, alignItems: 'center', gap: 8 },
  featureIcon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
