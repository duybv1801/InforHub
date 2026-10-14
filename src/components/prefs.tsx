import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { useI18n } from '@/i18n';
import { radius, useTheme } from '@/theme';

/** Nút chuyển nhanh VI / RU. */
export function LangSwitch({ onDark }: { onDark?: boolean }) {
  const { lang, setLang } = useI18n();
  const { c } = useTheme();
  const bg = onDark ? 'rgba(255,255,255,0.18)' : c.inputBg;
  return (
    <View style={{ flexDirection: 'row', backgroundColor: bg, borderRadius: radius.pill, padding: 3 }}>
      {(['vi', 'ru'] as const).map((l) => {
        const active = lang === l;
        return (
          <Pressable
            key={l}
            onPress={() => setLang(l)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 5,
              borderRadius: radius.pill,
              backgroundColor: active ? (onDark ? '#fff' : c.card) : 'transparent',
            }}
          >
            <Text
              style={{
                fontWeight: '800',
                fontSize: 12,
                color: active ? (onDark ? '#1E40AF' : c.text) : onDark ? '#fff' : c.textMuted,
              }}
            >
              {l === 'vi' ? '🇻🇳 VI' : '🇷🇺 RU'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Nút sáng/tối. */
export function ThemeToggle({ onDark }: { onDark?: boolean }) {
  const { isDark, setMode, c } = useTheme();
  return (
    <Pressable
      onPress={() => setMode(isDark ? 'light' : 'dark')}
      accessibilityRole="button"
      hitSlop={8}
      style={{
        marginLeft: 8,
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: onDark ? 'rgba(255,255,255,0.18)' : c.inputBg,
      }}
    >
      <Ionicons name={isDark ? 'sunny' : 'moon'} size={18} color={onDark ? '#fff' : c.text} />
    </Pressable>
  );
}
