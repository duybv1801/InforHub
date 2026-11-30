import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { EvidencePhoto, StatusPicker } from '@/components/safety';
import { Button, Card, confirmAsync, EmptyState, Field, notify, Row, Screen, T } from '@/components/ui';
import { useI18n } from '@/i18n';
import { takeEvidencePhoto } from '@/services/photo';
import { useData } from '@/store';
import { currentShift, SAFETY_GROUPS, SAFETY_ITEMS, shiftHours } from '@/store/safety';
import type { SafetyCheckEntry } from '@/store/types';
import { useTheme } from '@/theme';
import { fmtDate, tr } from '@/utils';

type Draft = Record<string, Partial<SafetyCheckEntry>>;

export default function SafetyForm() {
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db, user, submitSafetyCheck } = useData();
  const [{ shift, date }] = useState(() => currentShift());
  const [draft, setDraft] = useState<Draft>({});
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const already = db.safetyChecks.find((x) => x.userId === user?.id && x.date === date && x.shift === shift);

  const set = (id: string, patch: Partial<SafetyCheckEntry>) =>
    setDraft((d) => ({ ...d, [id]: { ...d[id], ...patch } }));

  const answered = SAFETY_ITEMS.filter((it) => draft[it.id]?.status).length;
  const missing = SAFETY_ITEMS.filter((it) => !draft[it.id]?.status);
  const failNoPhoto = SAFETY_ITEMS.filter((it) => draft[it.id]?.status === 'fail' && !draft[it.id]?.photoUri);
  const failCount = SAFETY_ITEMS.filter((it) => draft[it.id]?.status === 'fail').length;

  const groups = useMemo(
    () => SAFETY_GROUPS.map((g) => ({ ...g, items: SAFETY_ITEMS.filter((it) => it.group === g.id) })),
    [],
  );

  const markAllPass = () =>
    setDraft((d) => {
      const next = { ...d };
      for (const it of SAFETY_ITEMS) if (!next[it.id]?.status) next[it.id] = { status: 'pass' };
      return next;
    });

  const capture = async (itemId: string) => {
    setBusy(itemId);
    const r = await takeEvidencePhoto();
    setBusy(null);
    if (r.ok) set(itemId, { photoUri: r.uri });
    else if (r.reason === 'denied') notify(t('safety.cameraDenied'));
    else if (r.reason === 'error') notify(t('safety.cameraError'));
  };

  const submit = async () => {
    setTried(true);
    if (missing.length) return notify(t('safety.missingItems', { n: missing.length }));
    if (failNoPhoto.length) return notify(t('safety.missingPhotos', { n: failNoPhoto.length }));
    const msg = failCount ? t('safety.confirmFail', { n: failCount }) : t('safety.confirmMsg');
    const ok = await confirmAsync(t('safety.confirmTitle'), msg, t('common.submit'), t('common.cancel'));
    if (!ok) return;
    const entries: SafetyCheckEntry[] = SAFETY_ITEMS.map((it) => {
      const e = draft[it.id]!;
      return e.status === 'fail'
        ? { itemId: it.id, status: 'fail', photoUri: e.photoUri, note: e.note?.trim() || undefined }
        : { itemId: it.id, status: e.status! };
    });
    submitSafetyCheck({ date, shift, entries });
    notify(failCount ? t('safety.sentTickets', { n: failCount }) : t('safety.sentOk'));
    router.back();
  };

  if (already) {
    return (
      <EmptyState
        icon="shield-checkmark-outline"
        text={t('safety.alreadyDone')}
        action={
          <Button
            title={t('safety.view')}
            variant="soft"
            color={c.reports}
            onPress={() => router.replace({ pathname: '/reports/safety-view', params: { id: already.id } })}
          />
        }
      />
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: t('safety.title') }} />
      <Screen>
        <Card style={{ marginBottom: 16 }}>
          <Row gap={10}>
            <Ionicons name="shield-checkmark" size={22} color={c.reports} />
            <View style={{ flex: 1 }}>
              <T style={{ fontWeight: '700' }}>
                {t(`safety.shift.${shift}`)} · {shiftHours(shift)}
              </T>
              <T v="caption" muted>
                {fmtDate(date)} · {user?.name}
              </T>
            </View>
          </Row>
          <Row gap={10} style={{ marginTop: 12 }}>
            <T v="small" muted style={{ flex: 1 }}>
              {t('safety.progress', { n: answered, total: SAFETY_ITEMS.length })}
            </T>
            <Button small variant="soft" color={c.success} icon="checkmark-done" title={t('safety.allPass')} onPress={markAllPass} />
          </Row>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: c.inputBg, marginTop: 10, overflow: 'hidden' }}>
            <View style={{ width: `${(answered / SAFETY_ITEMS.length) * 100}%`, height: '100%', backgroundColor: c.reports }} />
          </View>
        </Card>

        {groups.map((g) => (
          <View key={g.id} style={{ marginBottom: 8 }}>
            <Row gap={8} style={{ marginBottom: 10, marginTop: 4 }}>
              <Ionicons name={g.icon} size={18} color={c.reports} />
              <T v="h3" style={{ flex: 1 }}>
                {tr(g.title, lang)}
              </T>
            </Row>
            {g.items.map((it) => {
              const e = draft[it.id] ?? {};
              const unanswered = tried && !e.status;
              const needPhoto = e.status === 'fail' && !e.photoUri;
              return (
                <Card
                  key={it.id}
                  style={{
                    marginBottom: 12,
                    borderWidth: unanswered || (tried && needPhoto) ? 1.5 : undefined,
                    borderColor: unanswered || (tried && needPhoto) ? c.danger : c.border,
                  }}
                >
                  <T style={{ fontWeight: '700' }}>{tr(it.label, lang)}</T>
                  {it.hint ? (
                    <T v="caption" muted style={{ marginTop: 2, marginBottom: 10 }}>
                      {tr(it.hint, lang)}
                    </T>
                  ) : (
                    <View style={{ height: 10 }} />
                  )}
                  <StatusPicker value={e.status} onChange={(s) => set(it.id, { status: s })} />
                  {e.status === 'fail' ? (
                    <View style={{ marginTop: 12, gap: 10 }}>
                      {e.photoUri ? (
                        <EvidencePhoto uri={e.photoUri} height={180} />
                      ) : (
                        <Row gap={6}>
                          <Ionicons name="camera" size={16} color={c.danger} />
                          <T v="small" color={c.danger} style={{ flex: 1 }}>
                            {t('safety.photoRequired')}
                          </T>
                        </Row>
                      )}
                      <Button
                        title={e.photoUri ? t('safety.retake') : t('safety.takePhoto')}
                        icon="camera"
                        variant={e.photoUri ? 'soft' : 'danger'}
                        color={c.danger}
                        loading={busy === it.id}
                        onPress={() => capture(it.id)}
                      />
                      <Field
                        value={e.note ?? ''}
                        onChangeText={(v) => set(it.id, { note: v })}
                        placeholder={t('safety.notePh')}
                        multiline
                        style={{ minHeight: 70 }}
                      />
                    </View>
                  ) : null}
                </Card>
              );
            })}
          </View>
        ))}

        <Button
          title={t('common.submit')}
          icon="send"
          color={c.reports}
          onPress={submit}
          style={{ marginTop: 4 }}
        />
      </Screen>
    </>
  );
}
