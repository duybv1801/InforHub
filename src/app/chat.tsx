import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, IconButton, MAX_CONTENT, Row, T } from '@/components/ui';
import { useI18n } from '@/i18n';
import { ask, SUGGESTIONS } from '@/services/chatbot';
import { useData } from '@/store';
import type { ChatMessage } from '@/store/types';
import { radius, useTheme } from '@/theme';
import { tr, uid } from '@/utils';

export default function Chat() {
  const { docId } = useLocalSearchParams<{ docId?: string }>();
  const { c } = useTheme();
  const { t, lang } = useI18n();
  const { db } = useData();
  const insets = useSafeAreaInsets();
  const doc = docId ? db.docs.find((d) => d.id === docId) : undefined;
  const docTitle = doc ? tr(doc.title, lang) : '';

  const greeting = (): ChatMessage => ({
    id: 'hello',
    from: 'bot',
    text: doc ? t('chat.helloDoc', { title: docTitle }) : t('chat.hello'),
    at: Date.now(),
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [greeting()]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  // đổi ngôn ngữ → cập nhật lời chào nếu chưa hỏi gì
  useEffect(() => {
    setMessages((m) => (m.length === 1 ? [greeting()] : m));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const send = async (text?: string) => {
    const q = (text ?? input).trim();
    if (!q || busy) return;
    setInput('');
    setMessages((m) => [...m, { id: uid(), from: 'user', text: q, at: Date.now() }]);
    setBusy(true);
    try {
      const res = await ask(q, db.docs, lang, { intro: t('chat.intro'), noAnswer: t('chat.noAnswer') }, doc?.id);
      setMessages((m) => [
        ...m,
        ...(res.remoteFailed ? [{ id: uid(), from: 'bot' as const, text: t('chat.error'), at: Date.now() }] : []),
        { id: uid(), from: 'bot', text: res.text, sources: res.sources, at: Date.now() },
      ]);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const h = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(h);
  }, [messages.length, busy]);

  return (
    <>
      <Stack.Screen
        options={{
          title: t('chat.title'),
          headerRight: () =>
            messages.length > 1 ? (
              <IconButton icon="refresh" onPress={() => setMessages([greeting()])} label={t('chat.clear')} />
            ) : null,
        }}
      />
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: c.bg }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={[s.scope, { backgroundColor: c.library + '14', borderColor: c.library + '40' }]}>
          <Ionicons name={doc ? 'document-text' : 'library'} size={15} color={c.library} />
          <T v="caption" color={c.library} style={{ fontWeight: '600', flex: 1 }} numberOfLines={1}>
            {doc ? t('chat.scopeDoc', { title: docTitle }) : t('chat.scopeAll')}
          </T>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: 16, gap: 12, width: '100%', maxWidth: MAX_CONTENT, alignSelf: 'center' }}
          renderItem={({ item }) => <Bubble msg={item} />}
          ListFooterComponent={
            <>
              {busy ? (
                <Row style={[s.bubble, s.bot, { backgroundColor: c.card, borderColor: c.border }]}>
                  <ActivityIndicator size="small" color={c.library} />
                  <T v="small" muted>
                    {t('chat.typing')}
                  </T>
                </Row>
              ) : null}
              {messages.length === 1 && !busy ? (
                <View style={{ marginTop: 8 }}>
                  <T v="label" muted style={{ marginBottom: 8 }}>
                    {t('chat.suggestions')}
                  </T>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {SUGGESTIONS[lang].map((sug) => (
                      <Chip key={sug} label={sug} icon="sparkles-outline" onPress={() => send(sug)} />
                    ))}
                  </View>
                </View>
              ) : null}
            </>
          }
        />

        <View
          style={[
            s.inputBar,
            { backgroundColor: c.card, borderTopColor: c.border, paddingBottom: 10 + (Platform.OS === 'web' ? 0 : insets.bottom) },
          ]}
        >
          <View style={{ flexDirection: 'row', gap: 10, width: '100%', maxWidth: MAX_CONTENT, alignSelf: 'center', alignItems: 'flex-end' }}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={t('chat.ph')}
              placeholderTextColor={c.textMuted}
              multiline
              onSubmitEditing={() => send()}
              blurOnSubmit={Platform.OS === 'web'}
              style={[
                s.input,
                { backgroundColor: c.inputBg, color: c.text },
                Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null,
              ]}
            />
            <Pressable
              onPress={() => send()}
              disabled={!input.trim() || busy}
              accessibilityRole="button"
              accessibilityLabel={t('common.send')}
              style={[s.send, { backgroundColor: input.trim() && !busy ? c.library : c.border }]}
            >
              <Ionicons name="send" size={18} color="#fff" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

function Bubble({ msg }: { msg: ChatMessage }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const mine = msg.from === 'user';
  return (
    <View style={{ alignItems: mine ? 'flex-end' : 'flex-start' }}>
      <View
        style={[
          s.bubble,
          mine ? s.me : s.bot,
          mine ? { backgroundColor: c.library } : { backgroundColor: c.card, borderColor: c.border },
        ]}
      >
        <T color={mine ? '#fff' : c.text} selectable>
          {msg.text}
        </T>
        {msg.sources?.length ? (
          <View style={{ marginTop: 10, gap: 6 }}>
            <T v="caption" muted style={{ fontWeight: '700' }}>
              {t('chat.sources')}
            </T>
            {msg.sources.map((src) => (
              <Pressable
                key={src.docId}
                onPress={() => router.push({ pathname: '/library/[id]', params: { id: src.docId } })}
                style={[s.source, { backgroundColor: c.library + '14' }]}
              >
                <Ionicons name="document-text-outline" size={14} color={c.library} />
                <T v="caption" color={c.library} style={{ fontWeight: '600', flexShrink: 1 }} numberOfLines={1}>
                  {src.title}
                </T>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  scope: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  bubble: { maxWidth: '86%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.lg, gap: 8 },
  me: { borderBottomRightRadius: 4 },
  bot: { borderBottomLeftRadius: 4, borderWidth: StyleSheet.hairlineWidth, alignSelf: 'flex-start' },
  source: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, alignSelf: 'flex-start' },
  inputBar: { paddingHorizontal: 12, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth },
  input: { flex: 1, borderRadius: 22, paddingHorizontal: 16, paddingTop: 11, paddingBottom: 11, fontSize: 15, maxHeight: 120 },
  send: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
