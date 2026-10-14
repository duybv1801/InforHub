import type { Lang, LibraryDoc } from '@/store/types';
import { normalize, tr } from '@/utils';

/**
 * Chatbot hỏi đáp tài liệu.
 *
 * - Mặc định (bản demo, chạy offline): tìm đoạn văn liên quan nhất trong thư viện bằng
 *   chấm điểm từ khoá (TF-IDF đơn giản + bigram cho tiếng Việt + cắt đuôi từ cho tiếng Nga)
 *   rồi trích dẫn kèm nguồn.
 * - Bản thật: đặt biến môi trường EXPO_PUBLIC_CHAT_API_URL trỏ tới backend RAG/LLM.
 *   App sẽ POST { question, lang, docId, context } và nhận về { answer, sources? }.
 *   Nếu backend lỗi, app tự quay về chế độ tìm kiếm cục bộ.
 */

export interface Passage {
  docId: string;
  title: string;
  text: string;
  score: number;
}

export interface BotAnswer {
  text: string;
  sources: { docId: string; title: string }[];
  remoteFailed?: boolean;
}

const STOP = new Set(
  normalize(
    'la cua va co cho cac nhung mot duoc khong thi ma voi trong tren duoi nay do bao nhieu nao gi the nhu sao khi neu de toi ban minh can phai hay hoac ve tu den ra vao lam o tai ' +
      'и в во не на с со что как это то по к ко из у за от для о об а но или ли же бы мне я вы мы он она они его ее их какой какая какие сколько где когда нужно можно ли при',
  ).split(/\s+/),
);

const stem = (w: string) => (w.length > 5 ? w.slice(0, Math.max(5, w.length - 3)) : w);

function tokenize(text: string): string[] {
  return normalize(text)
    .split(/[^a-z0-9а-я]+/i)
    .filter((w) => w.length >= 2 && !STOP.has(w))
    .map(stem);
}

function bigrams(tokens: string[]) {
  const out: string[] = [];
  for (let i = 0; i < tokens.length - 1; i++) out.push(tokens[i] + '_' + tokens[i + 1]);
  return out;
}

export function retrieve(question: string, docs: LibraryDoc[], lang: Lang, limit = 2): Passage[] {
  const chunks: { docId: string; title: string; text: string; toks: Set<string>; bis: Set<string> }[] = [];
  for (const d of docs) {
    const title = tr(d.title, lang);
    const body = tr(d.content, lang);
    for (const para of body.split(/\n\s*\n/)) {
      const text = para.trim();
      if (!text) continue;
      const toks = tokenize(title + ' ' + text);
      chunks.push({ docId: d.id, title, text, toks: new Set(toks), bis: new Set(bigrams(tokenize(text))) });
    }
  }
  if (!chunks.length) return [];

  const q = tokenize(question);
  const qb = bigrams(q);
  if (!q.length) return [];

  const df = new Map<string, number>();
  for (const ch of chunks) for (const tk of ch.toks) df.set(tk, (df.get(tk) ?? 0) + 1);
  const idf = (tk: string) => Math.log(1 + chunks.length / (df.get(tk) ?? chunks.length + 1));

  const scored = chunks.map((ch) => {
    let score = 0;
    let hits = 0;
    for (const tk of new Set(q)) {
      if (ch.toks.has(tk)) {
        score += idf(tk);
        hits++;
      }
    }
    for (const b of qb) if (ch.bis.has(b)) score += 1.5;
    // ưu tiên đoạn khớp nhiều từ khoá khác nhau
    score *= 0.5 + hits / Math.max(1, new Set(q).size);
    return { docId: ch.docId, title: ch.title, text: ch.text, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const best = scored[0]?.score ?? 0;
  if (best < 0.8) return [];
  return scored.filter((p) => p.score >= best * 0.6).slice(0, limit);
}

const REMOTE_URL = process.env.EXPO_PUBLIC_CHAT_API_URL;

export async function ask(
  question: string,
  docs: LibraryDoc[],
  lang: Lang,
  texts: { intro: string; noAnswer: string },
  docId?: string,
): Promise<BotAnswer> {
  const scope = docId ? docs.filter((d) => d.id === docId) : docs;
  const passages = retrieve(question, scope, lang, docId ? 3 : 2);

  if (REMOTE_URL) {
    try {
      const res = await fetch(REMOTE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          lang,
          docId,
          context: passages.map((p) => ({ docId: p.docId, title: p.title, text: p.text })),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { answer: string; sources?: { docId: string; title: string }[] };
      return { text: data.answer, sources: data.sources ?? uniqSources(passages) };
    } catch {
      const local = localAnswer(passages, texts);
      return { ...local, remoteFailed: true };
    }
  }

  // giả lập độ trễ để trải nghiệm tự nhiên
  await new Promise((r) => setTimeout(r, 600));
  return localAnswer(passages, texts);
}

function uniqSources(passages: Passage[]) {
  const seen = new Set<string>();
  return passages
    .filter((p) => (seen.has(p.docId) ? false : (seen.add(p.docId), true)))
    .map((p) => ({ docId: p.docId, title: p.title }));
}

function localAnswer(passages: Passage[], texts: { intro: string; noAnswer: string }): BotAnswer {
  if (!passages.length) return { text: texts.noAnswer, sources: [] };
  const body = passages
    .map((p) => {
      const [first, ...rest] = p.text.split('\n');
      return '• ' + (rest.length ? `${first.trim()}: ${rest.join(' ').trim()}` : first);
    })
    .join('\n\n');
  return { text: `${texts.intro}\n\n${body}`, sources: uniqSources(passages) };
}

export const SUGGESTIONS: Record<Lang, string[]> = {
  vi: [
    'Một năm được nghỉ bao nhiêu ngày phép?',
    'Làm thêm giờ ngày lễ được trả bao nhiêu?',
    'Cách sử dụng bình chữa cháy?',
    'Công ty hỗ trợ học phí thế nào?',
    'Quên mật khẩu thì liên hệ ai?',
  ],
  ru: [
    'Сколько дней отпуска в году?',
    'Как оплачивается работа в праздники?',
    'Как пользоваться огнетушителем?',
    'Компенсирует ли компания обучение?',
    'Куда обращаться, если забыл пароль?',
  ],
};
