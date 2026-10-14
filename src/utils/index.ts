import type { Lang, LText } from '@/store/types';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/** Lấy text theo ngôn ngữ, fallback sang ngôn ngữ còn lại nếu trống. */
export const tr = (t: LText | undefined, lang: Lang): string => {
  if (!t) return '';
  const other: Lang = lang === 'vi' ? 'ru' : 'vi';
  return t[lang]?.trim() ? t[lang] : t[other] ?? '';
};

export const emptyL = (): LText => ({ vi: '', ru: '' });

const pad = (n: number) => String(n).padStart(2, '0');

export const toDateKey = (d: Date = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const toMonthKey = (d: Date = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

export const fmtDate = (ts: number | string) => {
  const d = typeof ts === 'string' ? new Date(ts + 'T00:00:00') : new Date(ts);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const fmtDateTime = (ts: number) => {
  const d = new Date(ts);
  return `${fmtDate(ts)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const fmtMonth = (key: string) => {
  const [y, m] = key.split('-');
  return `${m}/${y}`;
};

export const fmtDuration = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};

/** Chuẩn hoá để tìm kiếm: chữ thường, bỏ dấu tiếng Việt, ё→е. */
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/ё/g, 'е')
    .replace(/й/g, 'и');

export const daysLeftInMonth = (d: Date = new Date()) => {
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return last - d.getDate();
};
