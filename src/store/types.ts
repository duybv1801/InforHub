export type Lang = 'vi' | 'ru';

/** Nội dung song ngữ. Nếu một ngôn ngữ để trống, app sẽ hiển thị ngôn ngữ còn lại. */
export type LText = { vi: string; ru: string };

export type Role = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  password: string; // DEMO ONLY – bản thật phải xác thực ở server
  name: string;
  role: Role;
  department: string;
}

export type DocCategory = 'regulation' | 'technical' | 'safety' | 'hr' | 'other';

export interface LibraryDoc {
  id: string;
  title: LText;
  description: LText;
  content: LText;
  category: DocCategory;
  author: string;
  createdAt: number;
  updatedAt: number;
}

export type NewsCategory = 'company' | 'event' | 'announcement' | 'training';

export interface NewsItem {
  id: string;
  title: LText;
  summary: LText;
  content: LText;
  category: NewsCategory;
  pinned: boolean;
  author: string;
  createdAt: number;
  updatedAt: number;
}

export interface DailyReport {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  done: string;
  plan: string;
  issues: string;
  hours: number;
  createdAt: number;
  updatedAt: number;
  readByAdmin: boolean;
}

export type ProposalCategory = 'process' | 'environment' | 'training' | 'welfare' | 'other';

export interface Proposal {
  id: string;
  userId: string;
  month: string; // YYYY-MM
  category: ProposalCategory;
  title: string;
  content: string;
  createdAt: number;
  readByAdmin: boolean;
}

export interface Question {
  id: string;
  text: LText;
  options: LText[]; // 2–6 phương án
  correctIndex: number;
  explanation: LText;
  topic: string;
}

export interface Test {
  id: string;
  title: LText;
  description: LText;
  questionIds: string[];
  durationMin: number;
  passPercent: number;
  published: boolean;
  createdAt: number;
}

export interface Attempt {
  id: string;
  testId: string;
  userId: string;
  answers: (number | null)[]; // theo thứ tự questionIds của bài tại thời điểm làm
  questionIds: string[];
  correct: number;
  total: number;
  startedAt: number;
  submittedAt: number;
}

export interface ChatMessage {
  id: string;
  from: 'user' | 'bot';
  text: string;
  sources?: { docId: string; title: string }[];
  at: number;
}

export interface Database {
  version: number;
  users: User[];
  docs: LibraryDoc[];
  favorites: Record<string, string[]>; // userId -> docIds
  news: NewsItem[];
  dailyReports: DailyReport[];
  proposals: Proposal[];
  questions: Question[];
  tests: Test[];
  attempts: Attempt[];
  safetyChecks: SafetyCheck[];
  tickets: CorrectiveTicket[];
  hazardReports: HazardReport[];
}

/* ---------------- Checklist an toàn ca ---------------- */

export type ShiftKey = 's1' | 's2' | 's3';
export type CheckStatus = 'pass' | 'fail' | 'na';

export interface SafetyCheckEntry {
  itemId: string;
  status: CheckStatus;
  photoUri?: string; // bắt buộc khi status = 'fail'
  note?: string;
}

export interface SafetyCheck {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD — ngày bắt đầu ca
  shift: ShiftKey;
  entries: SafetyCheckEntry[];
  createdAt: number;
  readByAdmin: boolean;
}

export type TicketStatus = 'open' | 'resolved';

/** Phiếu yêu cầu khắc phục — tự động tạo cho mỗi hạng mục "Không đạt". */
export interface CorrectiveTicket {
  id: string;
  checkId: string;
  itemId: string;
  userId: string;
  date: string;
  shift: ShiftKey;
  photoUri: string;
  note: string;
  status: TicketStatus;
  createdAt: number;
  resolvedAt?: number;
  resolvedBy?: string;
  resolution?: string;
}

/* ---------------- Bản đồ mối nguy — báo cáo nhanh bằng ảnh ---------------- */

export type HazardStatus = 'queued' | 'assessed';

/** Báo cáo mối nguy: nhân viên chọn thẻ + chụp ảnh → vào hàng đợi chờ tính toán rủi ro. */
export interface HazardReport {
  id: string;
  zoneId: string;
  hazardId: string;
  userId: string;
  photoUri: string;
  note?: string;
  /** Sự cố suýt xảy ra (Near-Miss) — người báo cáo tự đánh dấu sau khi gửi. */
  nearMiss?: boolean;
  createdAt: number;
  status: HazardStatus;
  // Kết quả đánh giá rủi ro (Quản lý cửa hàng)
  // Fine–Kinney: R = L × E × C
  likelihood?: number; // L — xác suất xảy ra
  baseLikelihood?: number; // L theo danh mục tại lúc đánh giá — để biết L đã được nâng do xu hướng lặp lại
  exposure?: number; // E — tần suất phơi nhiễm
  consequence?: number; // C — mức độ hậu quả
  action?: string;
  assessedBy?: string;
  assessedAt?: number;
}
