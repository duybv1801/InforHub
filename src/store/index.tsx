import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { uid } from '@/utils';
import { createSeed } from './seed';
import type {
  Attempt,
  CorrectiveTicket,
  DailyReport,
  Database,
  HazardReport,
  LibraryDoc,
  NewsItem,
  Proposal,
  Question,
  SafetyCheck,
  SafetyCheckEntry,
  ShiftKey,
  Test,
  User,
} from './types';

/**
 * Lớp dữ liệu của bản demo: toàn bộ dữ liệu lưu trong AsyncStorage trên thiết bị.
 * Khi có backend thật, chỉ cần thay phần thân các action bên dưới bằng lời gọi API —
 * các màn hình chỉ dùng hook useData() nên không phải sửa.
 */

const DB_KEY = 'infohub.db.v1';
const SESSION_KEY = 'infohub.session';

type Upsert<T> = Omit<T, 'id' | 'createdAt' | 'updatedAt'> & { id?: string };

interface DataCtx {
  ready: boolean;
  db: Database;
  user: User | null;
  isAdmin: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  resetDemo: () => void;
  userName: (id: string) => string;
  // Thư viện
  saveDoc: (d: Upsert<LibraryDoc>) => string;
  deleteDoc: (id: string) => void;
  toggleFavorite: (docId: string) => void;
  isFavorite: (docId: string) => boolean;
  // Tin tức
  saveNews: (n: Upsert<NewsItem>) => string;
  deleteNews: (id: string) => void;
  // Báo cáo
  saveDailyReport: (r: Pick<DailyReport, 'date' | 'done' | 'plan' | 'issues' | 'hours'> & { id?: string }) => void;
  submitProposal: (p: Pick<Proposal, 'category' | 'title' | 'content' | 'month'>) => void;
  markReportRead: (id: string) => void;
  markProposalRead: (id: string) => void;
  // An toàn ca
  submitSafetyCheck: (c: { date: string; shift: ShiftKey; entries: SafetyCheckEntry[] }) => SafetyCheck;
  markSafetyRead: (id: string) => void;
  resolveTicket: (id: string, resolution: string) => void;
  // Bản đồ mối nguy
  reportHazard: (r: { zoneId: string; hazardId: string; photoUri: string; note?: string }) => HazardReport;
  setHazardNote: (id: string, note: string) => void;
  setHazardNearMiss: (id: string, nearMiss: boolean) => void;
  assessHazard: (
    id: string,
    a: { likelihood: number; baseLikelihood: number; exposure: number; consequence: number; action: string },
  ) => void;
  // Kiểm tra
  saveQuestion: (q: Omit<Question, 'id'> & { id?: string }) => string;
  deleteQuestion: (id: string) => void;
  saveTest: (t: Omit<Test, 'id' | 'createdAt'> & { id?: string }) => string;
  deleteTest: (id: string) => void;
  submitAttempt: (a: Omit<Attempt, 'id' | 'userId' | 'correct' | 'total'>) => Attempt;
}

const Ctx = createContext<DataCtx | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [db, setDb] = useState<Database>(createSeed);
  const [userId, setUserId] = useState<string | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const [raw, session] = await Promise.all([
          AsyncStorage.getItem(DB_KEY),
          AsyncStorage.getItem(SESSION_KEY),
        ]);
        if (raw) {
          const parsed = JSON.parse(raw) as Database;
          // Bổ sung các bảng mới cho dữ liệu đã lưu từ phiên bản trước
          if (parsed?.version === 1) setDb({
              ...parsed,
              safetyChecks: parsed.safetyChecks ?? [],
              tickets: parsed.tickets ?? [],
              // Đánh giá theo ma trận 5×5 cũ không quy đổi được sang Fine–Kinney → đưa lại vào hàng đợi
              hazardReports: (parsed.hazardReports ?? []).map((r) =>
                r.status === 'assessed' && (r.exposure == null || r.consequence == null)
                  ? { ...r, status: 'queued' as const, likelihood: undefined, action: undefined, assessedAt: undefined, assessedBy: undefined }
                  : r,
              ),
            });
        }
        if (session) setUserId(session);
      } catch {
        // dữ liệu hỏng → dùng seed
      } finally {
        loaded.current = true;
        setReady(true);
      }
    })();
  }, []);

  // Lưu xuống máy (debounce nhẹ)
  useEffect(() => {
    if (!loaded.current) return;
    const h = setTimeout(() => {
      AsyncStorage.setItem(DB_KEY, JSON.stringify(db)).catch(() => {});
    }, 250);
    return () => clearTimeout(h);
  }, [db]);

  const user = useMemo(() => db.users.find((u) => u.id === userId) ?? null, [db.users, userId]);

  const update = useCallback((fn: (d: Database) => Database) => setDb((d) => fn(d)), []);

  const login = useCallback(
    (username: string, password: string) => {
      const u = db.users.find(
        (x) => x.username.toLowerCase() === username.trim().toLowerCase() && x.password === password,
      );
      if (!u) return false;
      setUserId(u.id);
      AsyncStorage.setItem(SESSION_KEY, u.id).catch(() => {});
      return true;
    },
    [db.users],
  );

  const logout = useCallback(() => {
    setUserId(null);
    AsyncStorage.removeItem(SESSION_KEY).catch(() => {});
  }, []);

  const resetDemo = useCallback(() => setDb(createSeed()), []);

  const value = useMemo<DataCtx>(() => {
    const me = user?.id ?? '';
    const now = () => Date.now();
    return {
      ready,
      db,
      user,
      isAdmin: user?.role === 'admin',
      login,
      logout,
      resetDemo,
      userName: (id) => db.users.find((u) => u.id === id)?.name ?? '—',

      saveDoc: (d) => {
        const id = d.id ?? uid();
        update((s) => {
          const exists = s.docs.find((x) => x.id === id);
          const item: LibraryDoc = exists
            ? { ...exists, ...d, id, updatedAt: now() }
            : { ...d, id, createdAt: now(), updatedAt: now() };
          return { ...s, docs: exists ? s.docs.map((x) => (x.id === id ? item : x)) : [item, ...s.docs] };
        });
        return id;
      },
      deleteDoc: (id) =>
        update((s) => ({
          ...s,
          docs: s.docs.filter((x) => x.id !== id),
          favorites: Object.fromEntries(
            Object.entries(s.favorites).map(([k, v]) => [k, v.filter((x) => x !== id)]),
          ),
        })),
      toggleFavorite: (docId) =>
        update((s) => {
          const cur = s.favorites[me] ?? [];
          const next = cur.includes(docId) ? cur.filter((x) => x !== docId) : [...cur, docId];
          return { ...s, favorites: { ...s.favorites, [me]: next } };
        }),
      isFavorite: (docId) => (db.favorites[me] ?? []).includes(docId),

      saveNews: (n) => {
        const id = n.id ?? uid();
        update((s) => {
          const exists = s.news.find((x) => x.id === id);
          const item: NewsItem = exists
            ? { ...exists, ...n, id, updatedAt: now() }
            : { ...n, id, createdAt: now(), updatedAt: now() };
          return { ...s, news: exists ? s.news.map((x) => (x.id === id ? item : x)) : [item, ...s.news] };
        });
        return id;
      },
      deleteNews: (id) => update((s) => ({ ...s, news: s.news.filter((x) => x.id !== id) })),

      saveDailyReport: (r) =>
        update((s) => {
          const exists = r.id
            ? s.dailyReports.find((x) => x.id === r.id)
            : s.dailyReports.find((x) => x.userId === me && x.date === r.date);
          if (exists) {
            const item: DailyReport = { ...exists, ...r, id: exists.id, updatedAt: now(), readByAdmin: false };
            return { ...s, dailyReports: s.dailyReports.map((x) => (x.id === exists.id ? item : x)) };
          }
          const item: DailyReport = {
            ...r,
            id: uid(),
            userId: me,
            createdAt: now(),
            updatedAt: now(),
            readByAdmin: false,
          };
          return { ...s, dailyReports: [item, ...s.dailyReports] };
        }),
      submitProposal: (p) =>
        update((s) => ({
          ...s,
          proposals: [{ ...p, id: uid(), userId: me, createdAt: now(), readByAdmin: false }, ...s.proposals],
        })),
      markReportRead: (id) =>
        update((s) => ({
          ...s,
          dailyReports: s.dailyReports.map((x) => (x.id === id ? { ...x, readByAdmin: true } : x)),
        })),
      markProposalRead: (id) =>
        update((s) => ({
          ...s,
          proposals: s.proposals.map((x) => (x.id === id ? { ...x, readByAdmin: true } : x)),
        })),

      submitSafetyCheck: ({ date, shift, entries }) => {
        const check: SafetyCheck = { id: uid(), userId: me, date, shift, entries, createdAt: now(), readByAdmin: false };
        // Mỗi hạng mục "Không đạt" sinh một phiếu yêu cầu khắc phục gửi Quản lý cửa hàng
        const tickets: CorrectiveTicket[] = entries
          .filter((e) => e.status === 'fail')
          .map((e) => ({
            id: uid(),
            checkId: check.id,
            itemId: e.itemId,
            userId: me,
            date,
            shift,
            photoUri: e.photoUri ?? '',
            note: e.note ?? '',
            status: 'open',
            createdAt: now(),
          }));
        update((s) => ({ ...s, safetyChecks: [check, ...s.safetyChecks], tickets: [...tickets, ...s.tickets] }));
        return check;
      },
      markSafetyRead: (id) =>
        update((s) => ({
          ...s,
          safetyChecks: s.safetyChecks.map((x) => (x.id === id ? { ...x, readByAdmin: true } : x)),
        })),
      resolveTicket: (id, resolution) =>
        update((s) => ({
          ...s,
          tickets: s.tickets.map((x) =>
            x.id === id ? { ...x, status: 'resolved', resolution, resolvedAt: now(), resolvedBy: me } : x,
          ),
        })),

      reportHazard: ({ zoneId, hazardId, photoUri, note }) => {
        const r: HazardReport = { id: uid(), zoneId, hazardId, userId: me, photoUri, note, createdAt: now(), status: 'queued' };
        update((s) => ({ ...s, hazardReports: [r, ...s.hazardReports] }));
        return r;
      },
      setHazardNote: (id, note) =>
        update((s) => ({
          ...s,
          hazardReports: s.hazardReports.map((x) => (x.id === id ? { ...x, note: note || undefined } : x)),
        })),
      setHazardNearMiss: (id, nearMiss) =>
        update((s) => ({
          ...s,
          hazardReports: s.hazardReports.map((x) => (x.id === id ? { ...x, nearMiss: nearMiss || undefined } : x)),
        })),
      assessHazard: (id, a) =>
        update((s) => ({
          ...s,
          hazardReports: s.hazardReports.map((x) =>
            x.id === id ? { ...x, ...a, status: 'assessed', assessedBy: me, assessedAt: now() } : x,
          ),
        })),

      saveQuestion: (q) => {
        const id = q.id ?? uid();
        update((s) => {
          const exists = s.questions.some((x) => x.id === id);
          const item: Question = { ...q, id };
          return {
            ...s,
            questions: exists ? s.questions.map((x) => (x.id === id ? item : x)) : [item, ...s.questions],
          };
        });
        return id;
      },
      deleteQuestion: (id) =>
        update((s) => ({
          ...s,
          questions: s.questions.filter((x) => x.id !== id),
          tests: s.tests.map((t) => ({ ...t, questionIds: t.questionIds.filter((q) => q !== id) })),
        })),
      saveTest: (t) => {
        const id = t.id ?? uid();
        update((s) => {
          const exists = s.tests.find((x) => x.id === id);
          const item: Test = exists ? { ...exists, ...t, id } : { ...t, id, createdAt: now() };
          return { ...s, tests: exists ? s.tests.map((x) => (x.id === id ? item : x)) : [item, ...s.tests] };
        });
        return id;
      },
      deleteTest: (id) =>
        update((s) => ({
          ...s,
          tests: s.tests.filter((x) => x.id !== id),
          attempts: s.attempts.filter((a) => a.testId !== id),
        })),
      submitAttempt: (a) => {
        const correct = a.questionIds.reduce((acc, qid, i) => {
          const q = db.questions.find((x) => x.id === qid);
          return acc + (q && a.answers[i] === q.correctIndex ? 1 : 0);
        }, 0);
        const attempt: Attempt = { ...a, id: uid(), userId: me, correct, total: a.questionIds.length };
        update((s) => ({ ...s, attempts: [attempt, ...s.attempts] }));
        return attempt;
      },
    };
  }, [ready, db, user, login, logout, resetDemo, update]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useData must be used inside DataProvider');
  return v;
}
