import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '@/i18n';
import type { LText } from '@/store/types';
import { radius, space, useTheme, type Colors } from '@/theme';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

/* ---------------- Responsive ---------------- */

export const MAX_CONTENT = 980;

export function useResponsive() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const isWide = width >= 1100;
  const content = Math.min(width, MAX_CONTENT);
  return { width, isTablet, isWide, columns: isWide ? 3 : isTablet ? 2 : 1, content };
}

/** Chia item thành lưới theo số cột (dùng cho tablet). */
export function Grid({ children, columns, gap = 12 }: { children: React.ReactNode; columns: number; gap?: number }) {
  const items = React.Children.toArray(children);
  if (columns <= 1) return <View style={{ gap }}>{items}</View>;
  const rows: React.ReactNode[][] = [];
  items.forEach((c, i) => {
    if (i % columns === 0) rows.push([]);
    rows[rows.length - 1].push(c);
  });
  return (
    <View style={{ gap }}>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', gap }}>
          {r.map((c, j) => (
            <View key={j} style={{ flex: 1 }}>
              {c}
            </View>
          ))}
          {Array.from({ length: columns - r.length }).map((_, j) => (
            <View key={'e' + j} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </View>
  );
}

/* ---------------- Typography ---------------- */

type Variant = 'display' | 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'caption' | 'label';
const variants: Record<Variant, TextStyle> = {
  display: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  h1: { fontSize: 24, fontWeight: '800', letterSpacing: -0.3 },
  h2: { fontSize: 19, fontWeight: '700' },
  h3: { fontSize: 16, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 18 },
  caption: { fontSize: 12, lineHeight: 16 },
  label: { fontSize: 13, fontWeight: '600' },
};

export function T({
  v = 'body',
  muted,
  color,
  style,
  ...rest
}: TextProps & { v?: Variant; muted?: boolean; color?: string }) {
  const { c } = useTheme();
  return (
    <Text
      {...rest}
      style={[variants[v], { color: color ?? (muted ? c.textMuted : c.text) }, style]}
    />
  );
}

/* ---------------- Layout ---------------- */

export function Screen({
  children,
  scroll = true,
  padded = true,
  header,
  footer,
  contentStyle,
  topInset = false,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  topInset?: boolean;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const inner: ViewStyle = {
    width: '100%',
    maxWidth: MAX_CONTENT,
    alignSelf: 'center',
    paddingHorizontal: padded ? space(4) : 0,
  };
  const body = scroll ? (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[{ paddingTop: space(3), paddingBottom: space(24) }, inner, contentStyle]}
      keyboardShouldPersistTaps="handled"
    >
      {header}
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, inner, contentStyle]}>
      {header}
      {children}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: topInset ? insets.top : 0 }}>
      {body}
      {footer}
    </View>
  );
}

export function PageHeader({
  title,
  subtitle,
  right,
  accent,
  icon,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  accent?: string;
  icon?: IconName;
}) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: space(4), marginTop: space(2) }}>
      {icon ? (
        <View style={[s.headerIcon, { backgroundColor: (accent ?? c.primary) + '22' }]}>
          <Ionicons name={icon} size={22} color={accent ?? c.primary} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <T v="h1" numberOfLines={1}>
          {title}
        </T>
        {subtitle ? (
          <T v="small" muted numberOfLines={2}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function Row({ children, style, gap = 8 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Section({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: space(6) }}>
      <Row style={{ justifyContent: 'space-between', marginBottom: space(3) }}>
        <T v="h3">{title}</T>
        {right}
      </Row>
      {children}
    </View>
  );
}

/* ---------------- Card ---------------- */

export function Card({
  children,
  onPress,
  style,
  padded = true,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}) {
  const { c, isDark } = useTheme();
  const base: ViewStyle = {
    backgroundColor: c.card,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: c.border,
    padding: padded ? space(4) : 0,
    ...(isDark
      ? {}
      : {
          shadowColor: '#0F172A',
          shadowOpacity: 0.05,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 3 },
          elevation: 1,
        }),
  };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [base, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }, style]}
    >
      {children}
    </Pressable>
  );
}

/* ---------------- Buttons ---------------- */

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft';

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading,
  disabled,
  small,
  style,
  color,
}: {
  title: string;
  onPress?: () => void;
  variant?: BtnVariant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  color?: string;
}) {
  const { c } = useTheme();
  const main = color ?? c.primary;
  const bg: Record<BtnVariant, string> = {
    primary: main,
    secondary: c.card,
    ghost: 'transparent',
    danger: c.danger,
    soft: main + '1F',
  };
  const fg: Record<BtnVariant, string> = {
    primary: c.onPrimary,
    secondary: c.text,
    ghost: main,
    danger: '#fff',
    soft: main,
  };
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        {
          backgroundColor: bg[variant],
          borderRadius: radius.md,
          paddingVertical: small ? 8 : 13,
          paddingHorizontal: small ? 12 : 18,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          borderWidth: variant === 'secondary' ? 1 : 0,
          borderColor: c.border,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg[variant]} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={fg[variant]} /> : null}
          <Text style={{ color: fg[variant], fontWeight: '700', fontSize: small ? 13 : 15 }} numberOfLines={1}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  color,
  bg,
  size = 20,
  label,
  style,
}: {
  icon: IconName;
  onPress?: () => void;
  color?: string;
  bg?: string;
  size?: number;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        {
          width: size + 20,
          height: size + 20,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: bg ?? 'transparent',
          opacity: pressed ? 0.6 : 1,
        },
        style,
      ]}
    >
      <Ionicons name={icon} size={size} color={color ?? c.text} />
    </Pressable>
  );
}

export function Fab({ icon = 'add', onPress, label, color }: { icon?: IconName; onPress: () => void; label?: string; color?: string }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        s.fab,
        {
          backgroundColor: color ?? c.primary,
          bottom: 20 + (Platform.OS === 'web' ? 0 : Math.min(insets.bottom, 8)),
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={22} color="#fff" />
      {label ? <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>{label}</Text> : null}
    </Pressable>
  );
}

/* ---------------- Inputs ---------------- */

export function Field({
  label,
  hint,
  error,
  style,
  ...rest
}: TextInputProps & { label?: string; hint?: string; error?: string; style?: StyleProp<TextStyle> }) {
  const { c } = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ marginBottom: space(4) }}>
      {label ? (
        <T v="label" style={{ marginBottom: 6 }}>
          {label}
        </T>
      ) : null}
      <TextInput
        placeholderTextColor={c.textMuted}
        {...rest}
        onFocus={(e) => {
          setFocus(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocus(false);
          rest.onBlur?.(e);
        }}
        style={[
          {
            backgroundColor: c.inputBg,
            color: c.text,
            borderRadius: radius.md,
            borderWidth: 1.5,
            borderColor: error ? c.danger : focus ? c.primary : 'transparent',
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontSize: 15,
            minHeight: rest.multiline ? 110 : undefined,
            textAlignVertical: rest.multiline ? 'top' : 'center',
          },
          Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null,
          style,
        ]}
      />
      {error ? (
        <T v="caption" color={c.danger} style={{ marginTop: 4 }}>
          {error}
        </T>
      ) : hint ? (
        <T v="caption" muted style={{ marginTop: 4 }}>
          {hint}
        </T>
      ) : null}
    </View>
  );
}

export function SearchBar({ value, onChangeText, placeholder }: { value: string; onChangeText: (s: string) => void; placeholder?: string }) {
  const { c } = useTheme();
  return (
    <View style={[s.search, { backgroundColor: c.card, borderColor: c.border }]}>
      <Ionicons name="search" size={18} color={c.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.textMuted}
        style={[
          { flex: 1, color: c.text, fontSize: 15, paddingVertical: 10 },
          Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null,
        ]}
        returnKeyType="search"
      />
      {value ? <IconButton icon="close-circle" size={18} color={c.textMuted} onPress={() => onChangeText('')} /> : null}
    </View>
  );
}

/** Ô nhập song ngữ: 2 tab VI / RU, chấm xanh báo ngôn ngữ đã có nội dung. */
export function BiField({
  label,
  value,
  onChange,
  multiline,
  placeholder,
  error,
  minHeight,
}: {
  label: string;
  value: LText;
  onChange: (v: LText) => void;
  multiline?: boolean;
  placeholder?: string;
  error?: string;
  minHeight?: number;
}) {
  const { c } = useTheme();
  const { lang } = useI18n();
  const [tab, setTab] = useState<'vi' | 'ru'>(lang);
  return (
    <View style={{ marginBottom: space(4) }}>
      <Row style={{ justifyContent: 'space-between', marginBottom: 6 }}>
        <T v="label" style={{ flex: 1 }}>
          {label}
        </T>
        <Row gap={4}>
          {(['vi', 'ru'] as const).map((l) => {
            const filled = !!value[l].trim();
            const active = tab === l;
            return (
              <Pressable
                key={l}
                onPress={() => setTab(l)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: radius.pill,
                  backgroundColor: active ? c.primary : c.inputBg,
                }}
              >
                <Text style={{ fontWeight: '700', fontSize: 12, color: active ? '#fff' : c.textMuted }}>
                  {l.toUpperCase()}
                </Text>
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: filled ? (active ? '#fff' : c.success) : active ? '#ffffff66' : c.border,
                  }}
                />
              </Pressable>
            );
          })}
        </Row>
      </Row>
      <Field
        value={value[tab]}
        onChangeText={(txt) => onChange({ ...value, [tab]: txt })}
        multiline={multiline}
        placeholder={placeholder}
        error={error}
        style={minHeight ? { minHeight } : undefined}
      />
    </View>
  );
}

/* ---------------- Chips / Segments / Badges ---------------- */

export function Chip({
  label,
  active,
  onPress,
  icon,
  color,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: IconName;
  color?: string;
}) {
  const { c } = useTheme();
  const main = color ?? c.primary;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: radius.pill,
        backgroundColor: active ? main : c.card,
        borderWidth: 1,
        borderColor: active ? main : c.border,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      {icon ? <Ionicons name={icon} size={15} color={active ? '#fff' : c.textMuted} /> : null}
      <Text style={{ color: active ? '#fff' : c.text, fontWeight: '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function ChipRow({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
      style={{ marginBottom: space(4), flexGrow: 0 }}
    >
      {children}
    </ScrollView>
  );
}

export function Segmented<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: K; label: string; badge?: number }[];
  value: K;
  onChange: (k: K) => void;
}) {
  const { c } = useTheme();
  return (
    <View style={[s.segment, { backgroundColor: c.inputBg }]}>
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            style={[s.segmentItem, active && { backgroundColor: c.card, ...s.segmentShadow }]}
          >
            <Text
              numberOfLines={1}
              style={{ fontWeight: '700', fontSize: 13, color: active ? c.text : c.textMuted }}
            >
              {o.label}
            </Text>
            {o.badge ? <Badge count={o.badge} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export function Badge({ count, color }: { count: number; color?: string }) {
  const { c } = useTheme();
  if (!count) return null;
  return (
    <View style={[s.badge, { backgroundColor: color ?? c.danger }]}>
      <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>{count > 99 ? '99+' : count}</Text>
    </View>
  );
}

export function Tag({ label, color, icon }: { label: string; color: string; icon?: IconName }) {
  return (
    <View style={[s.tag, { backgroundColor: color + '1F' }]}>
      {icon ? <Ionicons name={icon} size={12} color={color} /> : null}
      <Text style={{ color, fontSize: 12, fontWeight: '700' }} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function Avatar({ name, size = 40, color }: { name: string; size?: number; color?: string }) {
  const { c } = useTheme();
  const parts = name.trim().split(/\s+/);
  const initials = ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  const palette = [c.library, c.news, c.reports, c.quiz, c.primary];
  const bg = color ?? palette[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % palette.length];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg + '26',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: bg, fontWeight: '800', fontSize: size * 0.38 }}>{initials}</Text>
    </View>
  );
}

export function EmptyState({ icon, text, action }: { icon: IconName; text: string; action?: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: space(14), gap: 12 }}>
      <View style={[s.emptyIcon, { backgroundColor: c.primarySoft }]}>
        <Ionicons name={icon} size={30} color={c.primary} />
      </View>
      <T muted style={{ textAlign: 'center' }}>
        {text}
      </T>
      {action}
    </View>
  );
}

export function Divider() {
  const { c } = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.border, marginVertical: space(3) }} />;
}

export function ListItem({
  icon,
  iconColor,
  title,
  subtitle,
  right,
  onPress,
}: {
  icon?: IconName;
  iconColor?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: PressableProps['onPress'];
}) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }, pressed && { opacity: 0.6 }]}
    >
      {icon ? (
        <View style={[s.listIcon, { backgroundColor: (iconColor ?? c.primary) + '1F' }]}>
          <Ionicons name={icon} size={18} color={iconColor ?? c.primary} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <T v="body" style={{ fontWeight: '600' }}>
          {title}
        </T>
        {subtitle ? (
          <T v="small" muted>
            {subtitle}
          </T>
        ) : null}
      </View>
      {right}
    </Pressable>
  );
}

/* ---------------- Dialogs (chạy cả native và web) ---------------- */

export function confirmAsync(title: string, message: string, okText: string, cancelText: string, destructive = false) {
  return new Promise<boolean>((resolve) => {
    if (Platform.OS === 'web') {
      resolve(window.confirm(`${title}\n\n${message}`));
      return;
    }
    Alert.alert(title, message, [
      { text: cancelText, style: 'cancel', onPress: () => resolve(false) },
      { text: okText, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
    ]);
  });
}

export function notify(message: string, title = '') {
  if (Platform.OS === 'web') window.alert(title ? `${title}\n\n${message}` : message);
  else Alert.alert(title || message, title ? message : undefined);
}

/* ---------------- Misc ---------------- */

export function categoryColor(c: Colors, i: number) {
  return [c.library, c.news, c.reports, c.quiz, c.primary, c.danger][i % 6];
}

const s = StyleSheet.create({
  headerIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  fab: {
    position: 'absolute',
    right: 20,
    minWidth: 56,
    height: 56,
    borderRadius: 28,
    paddingHorizontal: 18,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    marginBottom: space(3),
  },
  segment: { flexDirection: 'row', borderRadius: radius.md, padding: 4, marginBottom: space(4) },
  segmentItem: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  segmentShadow: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  badge: { minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  listIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
