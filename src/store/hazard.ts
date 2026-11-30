import { SAFETY_ITEMS } from './safety';
import type { HazardReport, LText, SafetyCheck } from './types';

/**
 * Bản đồ mối nguy cửa hàng xăng dầu: chia 4 vùng, mỗi vùng có danh mục mối nguy cố định.
 * Mỗi mối nguy cũng là một "thẻ" để nhân viên chọn khi báo cáo nhanh bằng ảnh.
 * Muốn thêm/bớt mối nguy chỉ cần sửa mảng HAZARDS — bản đồ, form báo cáo, hàng đợi tự cập nhật.
 */

export type ZoneId = 'pumps' | 'fill' | 'tanks' | 'office';

export interface HazardZone {
  id: ZoneId;
  icon: 'speedometer' | 'git-merge' | 'cube' | 'business';
  name: LText;
  desc: LText;
}

export interface Hazard {
  id: string;
  zone: ZoneId;
  label: LText; // tên thẻ ngắn gọn — hiển thị trên nút báo cáo
  risk: LText; // hậu quả có thể xảy ra
  control: LText; // nhân viên cần làm gì / lưu ý
  /** Đánh giá mặc định theo Fine–Kinney — dùng ước tính sơ bộ để xếp thứ tự hàng đợi. */
  likelihood: number;
  exposure: number;
  consequence: number;
}

export const ZONES: HazardZone[] = [
  {
    id: 'pumps',
    icon: 'speedometer',
    name: { vi: 'Khu vực cột bơm', ru: 'Зона ТРК' },
    desc: { vi: 'Đảo bơm, vòi bơm, mái che và làn xe ra vào bơm', ru: 'Островки ТРК, раздаточные шланги, навес и полосы заправки' },
  },
  {
    id: 'fill',
    icon: 'git-merge',
    name: { vi: 'Họng nhập bể ngầm', ru: 'Приёмные патрубки подземных резервуаров' },
    desc: { vi: 'Hố họng nhập, vị trí xe bồn đỗ xả hàng', ru: 'Колодцы приёмных патрубков, место слива автоцистерны' },
  },
  {
    id: 'tanks',
    icon: 'cube',
    name: { vi: 'Bể chứa & Van thở', ru: 'Резервуары и дыхательные клапаны' },
    desc: { vi: 'Bể ngầm, hố van (manhole), ống & van thở, chống sét', ru: 'Подземные резервуары, колодцы (люки), дыхательные трубы и клапаны, молниезащита' },
  },
  {
    id: 'office',
    icon: 'business',
    name: { vi: 'Nhà điều hành & Lối ra vào', ru: 'Операторская и въезд/выезд' },
    desc: { vi: 'Nhà bán hàng, tủ điện, lối thoát hiểm, cổng ra/vào', ru: 'Операторская, электрощит, эвакуационные выходы, въезд/выезд' },
  },
];

export const HAZARDS: Hazard[] = [
  /* ----- Khu vực cột bơm ----- */
  {
    id: 'pump-ground',
    zone: 'pumps',
    label: { vi: 'Dây tiếp địa cột bơm lỏng/đứt', ru: 'Заземление ТРК ослаблено/оборвано' },
    risk: { vi: 'Tích tụ tĩnh điện, phát tia lửa khi bơm → cháy nổ hơi xăng', ru: 'Накопление статики, искра при заправке → взрыв паров бензина' },
    control: { vi: 'Ngừng bơm cột bị lỗi, báo quản lý; không tự đấu nối lại', ru: 'Остановить неисправную ТРК, сообщить управляющему; не подключать самостоятельно' },
    likelihood: 1,
    exposure: 10,
    consequence: 40,
  },
  {
    id: 'pump-leak',
    zone: 'pumps',
    label: { vi: 'Rò rỉ tại vòi / cò / cột bơm', ru: 'Утечка у шланга / пистолета / ТРК' },
    risk: { vi: 'Xăng dầu loang, hơi xăng tích tụ, trơn trượt, nguy cơ bắt lửa', ru: 'Разлив топлива, скопление паров, скользко, риск воспламенения' },
    control: { vi: 'Khoá cột bơm, rải cát thấm dầu, đặt biển cảnh báo', ru: 'Заблокировать ТРК, засыпать песком, выставить предупреждающий знак' },
    likelihood: 3,
    exposure: 6,
    consequence: 15,
  },
  {
    id: 'pump-hose',
    zone: 'pumps',
    label: { vi: 'Vòi bơm nứt, gãy, xoắn', ru: 'Шланг треснут, переломлен, перекручен' },
    risk: { vi: 'Phun trào nhiên liệu vào người, cháy khi có nguồn lửa', ru: 'Выброс топлива на человека, возгорание при наличии источника огня' },
    control: { vi: 'Ngừng sử dụng vòi, treo biển “Đang sửa chữa”', ru: 'Прекратить использование шланга, повесить табличку «Ремонт»' },
    likelihood: 1,
    exposure: 10,
    consequence: 15,
  },
  {
    id: 'pump-ignition',
    zone: 'pumps',
    label: { vi: 'Khách hút thuốc / dùng điện thoại / không tắt máy', ru: 'Клиент курит / говорит по телефону / не глушит двигатель' },
    risk: { vi: 'Nguồn lửa tiếp xúc hơi xăng → cháy nổ tại đảo bơm', ru: 'Источник огня в зоне паров → пожар/взрыв у ТРК' },
    control: { vi: 'Dừng bơm ngay, nhắc nhở lịch sự, chỉ bơm khi khách tuân thủ', ru: 'Немедленно прекратить заправку, вежливо предупредить, продолжать только после выполнения' },
    likelihood: 3,
    exposure: 6,
    consequence: 40,
  },
  {
    id: 'pump-traffic',
    zone: 'pumps',
    label: { vi: 'Xe đi sai làn, nguy cơ va chạm', ru: 'Движение не по полосе, риск наезда' },
    risk: { vi: 'Xe đâm vào người, cột bơm → đổ vỡ, rò rỉ', ru: 'Наезд на людей, ТРК → разрушение, утечка' },
    control: { vi: 'Hướng dẫn xe vào đúng làn, đứng ở vị trí an toàn', ru: 'Направлять автомобили по полосам, стоять в безопасном месте' },
    likelihood: 1,
    exposure: 10,
    consequence: 15,
  },

  /* ----- Họng nhập bể ngầm ----- */
  {
    id: 'fill-cap-open',
    zone: 'fill',
    label: { vi: 'Nắp họng nhập / hố van hở', ru: 'Крышка патрубка / колодца открыта' },
    risk: { vi: 'Thoát hơi xăng, nước mưa và rác lọt vào bể, người sa chân', ru: 'Выход паров, попадание воды и мусора в резервуар, риск оступиться' },
    control: { vi: 'Đậy và khoá nắp ngay nếu an toàn, rào khu vực, báo quản lý', ru: 'Закрыть и запереть крышку, если безопасно, оградить зону, сообщить управляющему' },
    likelihood: 3,
    exposure: 6,
    consequence: 7,
  },
  {
    id: 'fill-truck-ground',
    zone: 'fill',
    label: { vi: 'Kẹp tiếp địa xe bồn hỏng / chưa kẹp', ru: 'Зажим заземления автоцистерны неисправен / не подключён' },
    risk: { vi: 'Phóng tĩnh điện khi xả hàng → cháy nổ lớn', ru: 'Разряд статики при сливе → крупный пожар/взрыв' },
    control: { vi: 'Không cho xả hàng khi chưa kẹp tiếp địa đạt yêu cầu', ru: 'Не допускать слив без исправного заземления' },
    likelihood: 1,
    exposure: 3,
    consequence: 100,
  },
  {
    id: 'fill-spill',
    zone: 'fill',
    label: { vi: 'Tràn / rò dầu khi nhập hàng', ru: 'Перелив / утечка при приёме топлива' },
    risk: { vi: 'Lượng lớn xăng dầu tràn ra mặt bằng, cháy lan, ô nhiễm', ru: 'Большой разлив топлива, распространение огня, загрязнение' },
    control: { vi: 'Đóng van xe bồn, dùng cát/phao thấm dầu, cấm mọi nguồn lửa', ru: 'Закрыть клапан цистерны, использовать песок/сорбент, исключить источники огня' },
    likelihood: 1,
    exposure: 3,
    consequence: 100,
  },
  {
    id: 'fill-no-barrier',
    zone: 'fill',
    label: { vi: 'Thiếu rào chắn / biển báo khi nhập hàng', ru: 'Нет ограждения / знаков при приёме топлива' },
    risk: { vi: 'Xe, người đi vào khu vực xả hàng', ru: 'Посторонние машины и люди в зоне слива' },
    control: { vi: 'Đặt cọc tiêu, biển “Đang nhập hàng – Cấm lửa”', ru: 'Выставить конусы и знак «Идёт слив — огонь запрещён»' },
    likelihood: 3,
    exposure: 3,
    consequence: 7,
  },

  /* ----- Bể chứa & Van thở ----- */
  {
    id: 'tank-manhole-open',
    zone: 'tanks',
    label: { vi: 'Nắp hố van bể chứa hở / vỡ', ru: 'Люк колодца резервуара открыт / повреждён' },
    risk: { vi: 'Hơi xăng thoát ra, nước lọt vào bể, người rơi xuống hố', ru: 'Выход паров, вода в резервуаре, падение в колодец' },
    control: { vi: 'Rào chắn, đặt biển cảnh báo, báo quản lý xử lý', ru: 'Оградить, выставить знак, сообщить управляющему' },
    likelihood: 3,
    exposure: 6,
    consequence: 7,
  },
  {
    id: 'tank-vent',
    zone: 'tanks',
    label: { vi: 'Van thở tắc / hỏng, mất lưới chặn lửa', ru: 'Дыхательный клапан засорён / неисправен, нет огнепреградителя' },
    risk: { vi: 'Quá áp/chân không trong bể, lửa lan vào bể', ru: 'Избыточное давление/вакуум в резервуаре, проникновение огня' },
    control: { vi: 'Không nhập hàng vào bể đó, báo kỹ thuật kiểm tra', ru: 'Не принимать топливо в этот резервуар, вызвать техника' },
    likelihood: 1,
    exposure: 6,
    consequence: 40,
  },
  {
    id: 'tank-vapor',
    zone: 'tanks',
    label: { vi: 'Mùi hơi xăng nồng bất thường', ru: 'Сильный необычный запах паров бензина' },
    risk: { vi: 'Có thể rò rỉ bể/đường ống ngầm, hỗn hợp nổ', ru: 'Возможна утечка из резервуара/трубопровода, взрывоопасная смесь' },
    control: { vi: 'Cấm lửa, tắt thiết bị điện không cần thiết, báo ngay quản lý', ru: 'Запретить огонь, отключить ненужное электрооборудование, сразу сообщить' },
    likelihood: 3,
    exposure: 6,
    consequence: 40,
  },
  {
    id: 'tank-lightning',
    zone: 'tanks',
    label: { vi: 'Kim thu sét / dây tiếp địa chống sét hỏng', ru: 'Молниеприёмник / заземление молниезащиты повреждено' },
    risk: { vi: 'Sét đánh trực tiếp gây cháy nổ bể chứa', ru: 'Прямой удар молнии → пожар/взрыв резервуара' },
    control: { vi: 'Báo quản lý trước mùa mưa giông, không tự sửa', ru: 'Сообщить управляющему до сезона гроз, не ремонтировать самостоятельно' },
    likelihood: 1,
    exposure: 1,
    consequence: 100,
  },

  /* ----- Nhà điều hành & Lối ra vào ----- */
  {
    id: 'office-exit',
    zone: 'office',
    label: { vi: 'Lối thoát hiểm / lối ra vào bị chắn', ru: 'Эвакуационный выход / въезд загорожен' },
    risk: { vi: 'Không thoát nạn kịp, xe cứu hoả không vào được', ru: 'Невозможна эвакуация, пожарная машина не проедет' },
    control: { vi: 'Dọn vật cản ngay, không để xe đỗ chắn cổng', ru: 'Немедленно убрать препятствия, не допускать парковку у ворот' },
    likelihood: 1,
    exposure: 6,
    consequence: 15,
  },
  {
    id: 'office-electrical',
    zone: 'office',
    label: { vi: 'Tủ điện / ổ cắm hở, quá tải, có mùi khét', ru: 'Электрощит / розетки открыты, перегрузка, запах гари' },
    risk: { vi: 'Chập điện, điện giật, cháy nhà điều hành', ru: 'Короткое замыкание, поражение током, пожар в операторской' },
    control: { vi: 'Không chạm vào, ngắt nguồn nếu được đào tạo, báo kỹ thuật', ru: 'Не прикасаться, обесточить при наличии допуска, вызвать техника' },
    likelihood: 1,
    exposure: 10,
    consequence: 15,
  },
  {
    id: 'office-extinguisher',
    zone: 'office',
    label: { vi: 'Bình chữa cháy thiếu / hết áp / bị che', ru: 'Огнетушитель отсутствует / без давления / загорожен' },
    risk: { vi: 'Không dập được đám cháy ban đầu', ru: 'Невозможно потушить возгорание на начальной стадии' },
    control: { vi: 'Đưa bình dự phòng về đúng vị trí, báo nạp lại', ru: 'Поставить резервный огнетушитель, сообщить о перезарядке' },
    likelihood: 1,
    exposure: 6,
    consequence: 15,
  },
  {
    id: 'office-slip',
    zone: 'office',
    label: { vi: 'Sàn trơn, vệt dầu ở lối đi', ru: 'Скользкий пол, следы масла на проходе' },
    risk: { vi: 'Trượt ngã gây chấn thương cho nhân viên và khách', ru: 'Падение и травмы персонала и клиентов' },
    control: { vi: 'Lau khô / rải cát, đặt biển “Sàn trơn”', ru: 'Вытереть / засыпать песком, поставить знак «Скользко»' },
    likelihood: 3,
    exposure: 10,
    consequence: 3,
  },
];

export const zoneOf = (id: string) => ZONES.find((z) => z.id === id);
export const hazardOf = (id: string) => HAZARDS.find((h) => h.id === id);
export const hazardsIn = (zone: ZoneId) => HAZARDS.filter((h) => h.zone === zone);

/* ---------------- Tính rủi ro: phương pháp Fine–Kinney  R = L × E × C ---------------- */

export interface ScaleOption {
  value: number;
  label: LText;
}

/** L — Xác suất xảy ra sự cố. */
export const LIKELIHOOD: ScaleOption[] = [
  { value: 10, label: { vi: 'Hầu như chắc chắn xảy ra', ru: 'Практически неизбежно' } },
  { value: 6, label: { vi: 'Rất có thể xảy ra', ru: 'Весьма вероятно' } },
  { value: 3, label: { vi: 'Ít khả năng nhưng có thể xảy ra', ru: 'Маловероятно, но возможно' } },
  { value: 1, label: { vi: 'Rất khó xảy ra', ru: 'Очень маловероятно' } },
  { value: 0.5, label: { vi: 'Hầu như không thể', ru: 'Практически невозможно' } },
  { value: 0.2, label: { vi: 'Gần như bằng không', ru: 'Почти невероятно' } },
  { value: 0.1, label: { vi: 'Không thể xảy ra về mặt lý thuyết', ru: 'Теоретически невозможно' } },
];

/** E — Tần suất phơi nhiễm với mối nguy. */
export const EXPOSURE: ScaleOption[] = [
  { value: 10, label: { vi: 'Liên tục, nhiều lần trong ngày', ru: 'Постоянно' } },
  { value: 6, label: { vi: 'Hàng ngày, trong giờ làm việc', ru: 'Ежедневно' } },
  { value: 3, label: { vi: 'Hàng tuần / Thỉnh thoảng', ru: 'Еженедельно' } },
  { value: 2, label: { vi: 'Hàng tháng', ru: 'Ежемесячно' } },
  { value: 1, label: { vi: 'Vài lần trong năm', ru: 'Несколько раз в год' } },
  { value: 0.5, label: { vi: 'Rất hiếm, dưới 1 lần/năm', ru: 'Очень редко' } },
];

/** C — Mức độ nghiêm trọng của hậu quả. */
export const CONSEQUENCE: ScaleOption[] = [
  { value: 100, label: { vi: 'Thảm họa: Nhiều người chết, phá hủy toàn bộ trạm xăng', ru: 'Катастрофа' } },
  { value: 40, label: { vi: 'Rất nghiêm trọng: Tử vong 1 người, thiệt hại tài sản rất lớn', ru: 'Очень серьезные' } },
  { value: 15, label: { vi: 'Nghiêm trọng: Thương tật vĩnh viễn, tai nạn lao động nặng', ru: 'Серьезные' } },
  { value: 7, label: { vi: 'Đáng kể: Chấn thương cần nghỉ việc điều trị', ru: 'Значительные' } },
  { value: 3, label: { vi: 'Nhẹ: Sơ cứu y tế tại chỗ', ru: 'Незначительные' } },
  { value: 1, label: { vi: 'Không đáng kể: Xây xát nhẹ, không mất ngày công', ru: 'Минимальные' } },
];

export const scaleLabel = (scale: ScaleOption[], value: number | undefined) =>
  scale.find((o) => o.value === value)?.label;

/** Rất cao > 400 · Cao 200–400 · Đáng kể 70–200 · Chấp nhận được 20–70 · Thấp ≤ 20 */
export type RiskLevel = 'critical' | 'high' | 'substantial' | 'possible' | 'low';

export const riskLevel = (r: number): RiskLevel =>
  r > 400 ? 'critical' : r > 200 ? 'high' : r > 70 ? 'substantial' : r > 20 ? 'possible' : 'low';

/** Làm tròn 2 chữ số để tránh lỗi số thực (vd 0.1 × 3 × 7). */
export const riskScore = (l: number, e: number, c: number) => Math.round(l * e * c * 100) / 100;

export const hazardScore = (h: Hazard) => riskScore(h.likelihood, h.exposure, h.consequence);

/* ---------------- Liên kết dữ liệu động: xu hướng lặp lại → nâng L ---------------- */

/** Cửa sổ thống kê (ngày, tính lùi từ hiện tại). */
export const TREND_DAYS = 7;
/** Số tín hiệu tối thiểu trong cửa sổ để đề xuất nâng L một bậc (vd 3 → 6). */
export const TREND_THRESHOLD = 5;

const DAY = 24 * 60 * 60 * 1000;
const L_STEPS = LIKELIHOOD.map((o) => o.value).sort((a, b) => a - b);

/** Bậc kế tiếp trên thang L: 1 → 3, 3 → 6, 6 → 10; 10 giữ nguyên. */
export const stepUpLikelihood = (l: number) => L_STEPS.find((v) => v > l) ?? l;

export interface HazardTrend {
  /** Hạng mục checklist "Không đạt" liên quan trong cửa sổ. */
  checkFails: number;
  /** Báo cáo nhanh bằng ảnh (gồm cả Near-Miss). */
  reports: number;
  /** Trong số báo cáo nhanh, số được đánh dấu Near-Miss. */
  nearMisses: number;
  total: number;
  baseL: number;
  suggestedL: number;
  escalated: boolean;
}

export type HazardTrends = Record<string, HazardTrend>;

/** hazardId ← các hạng mục checklist liên quan. */
const ITEM_HAZARDS = new Map(SAFETY_ITEMS.map((i) => [i.id, i.hazards ?? []]));

/**
 * Đếm tín hiệu lặp lại của từng mối nguy trong {@link TREND_DAYS} ngày gần nhất:
 * mỗi hạng mục checklist "Không đạt" liên quan + mỗi báo cáo nhanh (Near-Miss hoặc thường).
 * Đạt {@link TREND_THRESHOLD} tín hiệu → đề xuất nâng L lên một bậc so với danh mục.
 */
export function hazardTrends(checks: SafetyCheck[], reports: HazardReport[], now = Date.now()): HazardTrends {
  const since = now - TREND_DAYS * DAY;
  const acc: Record<string, { checkFails: number; reports: number; nearMisses: number }> = {};
  const bump = (id: string) => (acc[id] ??= { checkFails: 0, reports: 0, nearMisses: 0 });

  for (const c of checks) {
    if (c.createdAt < since || c.createdAt > now) continue;
    for (const e of c.entries) {
      if (e.status !== 'fail') continue;
      for (const hid of ITEM_HAZARDS.get(e.itemId) ?? []) bump(hid).checkFails++;
    }
  }
  for (const r of reports) {
    if (r.createdAt < since || r.createdAt > now) continue;
    const a = bump(r.hazardId);
    a.reports++;
    if (r.nearMiss) a.nearMisses++;
  }

  const out: HazardTrends = {};
  for (const [id, a] of Object.entries(acc)) {
    const h = hazardOf(id);
    if (!h) continue;
    const total = a.checkFails + a.reports;
    const escalated = total >= TREND_THRESHOLD && stepUpLikelihood(h.likelihood) > h.likelihood;
    out[id] = { ...a, total, baseL: h.likelihood, suggestedL: escalated ? stepUpLikelihood(h.likelihood) : h.likelihood, escalated };
  }
  return out;
}

/** L đang áp dụng cho mối nguy: L danh mục, hoặc L đã nâng nếu xu hướng vượt ngưỡng. */
export const dynamicLikelihood = (h: Hazard, trends?: HazardTrends) => trends?.[h.id]?.suggestedL ?? h.likelihood;

export const dynamicHazardScore = (h: Hazard, trends?: HazardTrends) =>
  riskScore(dynamicLikelihood(h, trends), h.exposure, h.consequence);

/** Các mối nguy đang bị nâng L, rủi ro cao nhất trước. */
export const escalatedHazards = (trends: HazardTrends) =>
  HAZARDS.filter((h) => trends[h.id]?.escalated).sort((a, b) => dynamicHazardScore(b, trends) - dynamicHazardScore(a, trends));

/**
 * Chỉ số rủi ro của một báo cáo: dùng kết quả đánh giá nếu có, nếu chưa thì ước tính từ danh mục
 * (L được nâng tự động khi mối nguy lặp lại nhiều lần trong tuần).
 */
export function reportRisk(
  r: HazardReport,
  trends?: HazardTrends,
): { score: number; level: RiskLevel; estimated: boolean; escalated: boolean } {
  if (r.status === 'assessed' && r.likelihood != null && r.exposure != null && r.consequence != null) {
    const score = riskScore(r.likelihood, r.exposure, r.consequence);
    const escalated = r.baseLikelihood != null && r.likelihood > r.baseLikelihood;
    return { score, level: riskLevel(score), estimated: false, escalated };
  }
  const h = hazardOf(r.hazardId);
  const score = h ? dynamicHazardScore(h, trends) : 0;
  return { score, level: riskLevel(score), estimated: true, escalated: !!trends?.[r.hazardId]?.escalated };
}

/** Hàng đợi: báo cáo chờ đánh giá xếp trước, rủi ro ước tính (đã tính xu hướng) cao trước, cũ trước. */
export function sortQueue(list: HazardReport[], trends?: HazardTrends) {
  return [...list].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'queued' ? -1 : 1;
    if (a.status === 'queued') return reportRisk(b, trends).score - reportRisk(a, trends).score || a.createdAt - b.createdAt;
    return (b.assessedAt ?? 0) - (a.assessedAt ?? 0);
  });
}
