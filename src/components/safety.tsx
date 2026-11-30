import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, Text, View } from 'react-native';
import { Tag, type IconName } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { CheckStatus, TicketStatus } from '@/store/types';
import { radius, useTheme, type Colors } from '@/theme';

export const statusMeta = (c: Colors): Record<CheckStatus, { color: string; soft: string; icon: IconName }> => ({
  pass: { color: c.success, soft: c.successSoft, icon: 'checkmark-circle' },
  fail: { color: c.danger, soft: c.dangerSoft, icon: 'close-circle' },
  na: { color: c.textMuted, soft: c.inputBg, icon: 'remove-circle' },
});

const ORDER: CheckStatus[] = ['pass', 'fail', 'na'];

/** Ba nút lớn Đạt / Không đạt / Không áp dụng — dễ bấm bằng một tay. */
export function StatusPicker({ value, onChange }: { value?: CheckStatus; onChange: (s: CheckStatus) => void }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const meta = statusMeta(c);
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {ORDER.map((k) => {
        const active = value === k;
        const m = meta[k];
        return (
          <Pressable
            key={k}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(k)}
            style={({ pressed }) => ({
              flex: 1,
              minHeight: 44,
              borderRadius: radius.md,
              borderWidth: 1.5,
              borderColor: active ? m.color : c.border,
              backgroundColor: active ? m.soft : c.card,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 4,
              paddingHorizontal: 4,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Ionicons name={active ? m.icon : (`${m.icon}-outline` as IconName)} size={18} color={active ? m.color : c.textMuted} />
            <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '700', color: active ? m.color : c.textMuted, flexShrink: 1 }}>
              {t(`safety.${k}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function StatusTag({ status }: { status: CheckStatus }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const m = statusMeta(c)[status];
  return <Tag label={t(`safety.${status}`)} color={m.color} icon={m.icon} />;
}

export function TicketTag({ status }: { status: TicketStatus }) {
  const { c } = useTheme();
  const { t } = useI18n();
  return status === 'open' ? (
    <Tag label={t('safety.open')} color={c.danger} icon="alert-circle" />
  ) : (
    <Tag label={t('safety.resolved')} color={c.success} icon="checkmark-done" />
  );
}

export function EvidencePhoto({ uri, height = 200 }: { uri: string; height?: number }) {
  const { c } = useTheme();
  if (!uri) return null;
  return (
    <Image
      source={{ uri }}
      resizeMode="cover"
      style={{ width: '100%', height, borderRadius: radius.md, backgroundColor: c.inputBg }}
      accessibilityIgnoresInvertColors
    />
  );
}
