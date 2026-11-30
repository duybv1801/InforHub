import type { LText, SafetyCheck, ShiftKey } from './types';

/**
 * Danh mục kiểm tra an toàn đầu ca tại cửa hàng xăng dầu.
 * Muốn thêm/bớt hạng mục chỉ cần sửa mảng này — form và báo cáo tự cập nhật.
 */

export type SafetyGroupId = 'grounding' | 'leak' | 'fire' | 'signs';

export interface SafetyGroup {
  id: SafetyGroupId;
  icon: 'flash' | 'water' | 'flame' | 'warning';
  title: LText;
}

export interface SafetyItem {
  id: string;
  group: SafetyGroupId;
  label: LText;
  hint?: LText;
  /** Mối nguy trên bản đồ liên quan — mỗi lần "Không đạt" được tính là một tín hiệu lặp lại của các mối nguy này. */
  hazards?: string[];
}

export const SAFETY_GROUPS: SafetyGroup[] = [
  { id: 'grounding', icon: 'flash', title: { vi: 'Tiếp địa chống sét, chống tĩnh điện', ru: 'Молниезащита и защита от статического электричества' } },
  { id: 'leak', icon: 'water', title: { vi: 'Rò rỉ xăng dầu', ru: 'Утечки нефтепродуктов' } },
  { id: 'fire', icon: 'flame', title: { vi: 'Phương tiện chữa cháy', ru: 'Средства пожаротушения' } },
  { id: 'signs', icon: 'warning', title: { vi: 'Biển báo an toàn', ru: 'Знаки безопасности' } },
];

export const SAFETY_ITEMS: SafetyItem[] = [
  {
    id: 'ground-lightning',
    group: 'grounding',
    hazards: ['tank-lightning'],
    label: { vi: 'Hệ thống tiếp địa chống sét', ru: 'Система заземления молниезащиты' },
    hint: { vi: 'Dây tiếp địa, cọc tiếp địa không đứt, gỉ, lỏng mối nối — đặc biệt lưu ý mùa mưa giông', ru: 'Проводники и заземлители без обрывов, коррозии и ослабленных соединений — особенно в сезон гроз' },
  },
  {
    id: 'ground-static',
    group: 'grounding',
    hazards: ['pump-ground', 'fill-truck-ground'],
    label: { vi: 'Tiếp địa chống tĩnh điện (kẹp tiếp địa xe bồn, cột bơm)', ru: 'Заземление от статики (зажим автоцистерны, ТРК)' },
    hint: { vi: 'Kẹp tiếp địa còn nguyên vẹn, dây không đứt', ru: 'Зажим исправен, провод без обрывов' },
  },
  {
    id: 'leak-hose',
    group: 'leak',
    hazards: ['pump-leak', 'pump-hose'],
    label: { vi: 'Khớp nối vòi bơm, cò bơm, cột bơm', ru: 'Соединения шлангов, пистолеты, ТРК' },
    hint: { vi: 'Không rỉ, nhỏ giọt, không có vết dầu loang', ru: 'Нет подтёков, капель и масляных пятен' },
  },
  {
    id: 'leak-trap',
    group: 'leak',
    hazards: ['fill-spill'],
    label: { vi: 'Hố ga ngăn dầu / bể tách dầu', ru: 'Колодец-маслоуловитель / нефтеотделитель' },
    hint: { vi: 'Không tràn, không có váng dầu bất thường', ru: 'Нет переполнения и необычной плёнки нефтепродуктов' },
  },
  {
    id: 'fire-portable',
    group: 'fire',
    hazards: ['office-extinguisher'],
    label: { vi: 'Áp suất bình chữa cháy xách tay', ru: 'Давление в переносных огнетушителях' },
    hint: { vi: 'Kim đồng hồ nằm trong vùng xanh, chốt và niêm chì còn nguyên', ru: 'Стрелка манометра в зелёной зоне, чека и пломба на месте' },
  },
  {
    id: 'fire-trolley',
    group: 'fire',
    hazards: ['office-extinguisher'],
    label: { vi: 'Bình chữa cháy xe đẩy MFZ35', ru: 'Передвижной огнетушитель MFZ35' },
    hint: { vi: 'Áp suất đạt, bánh xe và vòi phun tốt', ru: 'Давление в норме, колёса и шланг исправны' },
  },
  {
    id: 'fire-sand',
    group: 'fire',
    label: { vi: 'Xô cát, xẻng', ru: 'Ящик/ведро с песком, лопата' },
    hint: { vi: 'Đủ cát, cát khô, không lẫn rác', ru: 'Песок сухой, в достаточном количестве, без мусора' },
  },
  {
    id: 'fire-blanket',
    group: 'fire',
    label: { vi: 'Chăn chiên (chăn chữa cháy)', ru: 'Противопожарное полотно (кошма)' },
    hint: { vi: 'Đúng vị trí, không rách, dễ lấy', ru: 'На месте, без повреждений, легко доступно' },
  },
  {
    id: 'sign-fire',
    group: 'signs',
    hazards: ['pump-ignition'],
    label: { vi: 'Biển cấm lửa', ru: 'Знак «Запрещается открытый огонь»' },
    hint: { vi: 'Đủ số lượng, rõ chữ, không bị che khuất', ru: 'В наличии, читаемы, не загорожены' },
  },
  {
    id: 'sign-phone',
    group: 'signs',
    hazards: ['pump-ignition'],
    label: { vi: 'Biển cấm sử dụng điện thoại di động', ru: 'Знак «Запрещается пользоваться мобильным телефоном»' },
    hint: { vi: 'Đủ số lượng, rõ chữ, không bị che khuất', ru: 'В наличии, читаемы, не загорожены' },
  },
];

export const safetyItem = (id: string) => SAFETY_ITEMS.find((x) => x.id === id);

/** Ca 1: 06–14h · Ca 2: 14–22h · Ca 3: 22–06h (thuộc ngày bắt đầu ca). */
export const SHIFTS: { key: ShiftKey; from: number; to: number }[] = [
  { key: 's1', from: 6, to: 14 },
  { key: 's2', from: 14, to: 22 },
  { key: 's3', from: 22, to: 6 },
];

const pad = (n: number) => String(n).padStart(2, '0');

export function currentShift(now: Date = new Date()): { shift: ShiftKey; date: string } {
  const h = now.getHours();
  const shift: ShiftKey = h >= 6 && h < 14 ? 's1' : h >= 14 && h < 22 ? 's2' : 's3';
  // Ca 3 sau nửa đêm vẫn tính cho ngày hôm trước
  const d = h < 6 ? new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1) : now;
  return { shift, date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` };
}

export function shiftHours(key: ShiftKey) {
  const s = SHIFTS.find((x) => x.key === key)!;
  return `${pad(s.from)}:00–${pad(s.to)}:00`;
}

export function checkSummary(c: SafetyCheck) {
  let pass = 0;
  let fail = 0;
  let na = 0;
  for (const e of c.entries) {
    if (e.status === 'pass') pass++;
    else if (e.status === 'fail') fail++;
    else na++;
  }
  return { pass, fail, na, total: c.entries.length };
}
