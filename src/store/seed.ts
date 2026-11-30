import { toDateKey, toMonthKey } from '@/utils';
import { SAFETY_ITEMS } from './safety';
import type { Database } from './types';

const DAY = 86_400_000;

/** Dữ liệu mẫu cho bản demo. Ngày tháng tính tương đối theo thời điểm khởi tạo. */
export function createSeed(): Database {
  const now = Date.now();
  const ago = (d: number, h = 0) => now - d * DAY - h * 3_600_000;
  const dateAgo = (d: number) => toDateKey(new Date(now - d * DAY));

  return {
    version: 1,
    users: [
      { id: 'u-admin', username: 'admin', password: 'admin123', name: 'Trần Minh Quân', role: 'admin', department: 'Phòng Hành chính – Nhân sự' },
      { id: 'u-an', username: 'an.nguyen', password: '123456', name: 'Nguyễn Văn An', role: 'user', department: 'Phòng Kỹ thuật' },
      { id: 'u-ivan', username: 'ivan.petrov', password: '123456', name: 'Иван Петров', role: 'user', department: 'Отдел безопасности' },
      { id: 'u-linh', username: 'linh.pham', password: '123456', name: 'Phạm Thuỳ Linh', role: 'user', department: 'Phòng Kế toán' },
    ],

    docs: [
      {
        id: 'd1',
        category: 'regulation',
        author: 'Phòng Hành chính – Nhân sự',
        createdAt: ago(40),
        updatedAt: ago(5),
        title: { vi: 'Nội quy lao động 2026', ru: 'Правила внутреннего трудового распорядка 2026' },
        description: {
          vi: 'Quy định về thời giờ làm việc, nghỉ phép, trang phục và kỷ luật lao động.',
          ru: 'Рабочее время, отпуска, дресс-код и трудовая дисциплина.',
        },
        content: {
          vi:
            'Điều 1. Thời giờ làm việc\nThời giờ làm việc hành chính từ 8h00 đến 17h00, thứ Hai đến thứ Sáu. Nghỉ trưa từ 12h00 đến 13h00. Nhân viên đi muộn quá 15 phút phải báo cho quản lý trực tiếp.\n\n' +
            'Điều 2. Nghỉ phép năm\nMỗi nhân viên được nghỉ 12 ngày phép năm hưởng nguyên lương. Cứ đủ 5 năm làm việc được cộng thêm 1 ngày phép. Đơn xin nghỉ phép phải gửi trước ít nhất 3 ngày làm việc qua hệ thống hoặc cho trưởng phòng.\n\n' +
            'Điều 3. Nghỉ ốm\nKhi nghỉ ốm, nhân viên phải thông báo cho quản lý trước 9h00 sáng cùng ngày và nộp giấy xác nhận của cơ sở y tế trong vòng 3 ngày.\n\n' +
            'Điều 4. Trang phục\nNhân viên mặc trang phục lịch sự trong giờ làm việc. Thứ Sáu được mặc trang phục tự do. Khi xuống công trường bắt buộc mặc đồ bảo hộ theo quy định an toàn.\n\n' +
            'Điều 5. Làm thêm giờ\nLàm thêm giờ phải được trưởng phòng phê duyệt trước. Tiền làm thêm giờ ngày thường bằng 150%, ngày nghỉ hằng tuần bằng 200%, ngày lễ bằng 300% tiền lương giờ.\n\n' +
            'Điều 6. Kỷ luật\nCác hình thức kỷ luật gồm: khiển trách, kéo dài thời hạn nâng lương không quá 6 tháng, cách chức và sa thải.',
          ru:
            'Статья 1. Рабочее время\nРабочий день с 8:00 до 17:00, с понедельника по пятницу. Обеденный перерыв с 12:00 до 13:00. При опоздании более чем на 15 минут сотрудник обязан сообщить непосредственному руководителю.\n\n' +
            'Статья 2. Ежегодный отпуск\nКаждому сотруднику предоставляется 12 дней оплачиваемого ежегодного отпуска. За каждые 5 лет работы добавляется 1 день. Заявление на отпуск подаётся не менее чем за 3 рабочих дня через систему или начальнику отдела.\n\n' +
            'Статья 3. Больничный\nПри болезни сотрудник должен сообщить руководителю до 9:00 того же дня и предоставить справку из медицинского учреждения в течение 3 дней.\n\n' +
            'Статья 4. Внешний вид\nВ рабочее время сотрудники носят деловую одежду. По пятницам допускается свободный стиль. При выходе на объект обязательна спецодежда согласно правилам безопасности.\n\n' +
            'Статья 5. Сверхурочная работа\nСверхурочная работа должна быть заранее согласована с начальником отдела. Оплата: в будние дни 150%, в выходные 200%, в праздничные дни 300% часовой ставки.\n\n' +
            'Статья 6. Дисциплинарные взыскания\nВиды взысканий: замечание, перенос срока повышения зарплаты не более чем на 6 месяцев, понижение в должности и увольнение.',
        },
      },
      {
        id: 'd2',
        category: 'safety',
        author: 'Phòng An toàn',
        createdAt: ago(30),
        updatedAt: ago(12),
        title: { vi: 'Hướng dẫn an toàn phòng cháy chữa cháy', ru: 'Инструкция по пожарной безопасности' },
        description: {
          vi: 'Quy trình xử lý khi có cháy, sử dụng bình chữa cháy và lối thoát hiểm.',
          ru: 'Действия при пожаре, использование огнетушителя и эвакуационные выходы.',
        },
        content: {
          vi:
            'Khi phát hiện cháy: giữ bình tĩnh, hô to "Cháy!" và nhấn nút báo cháy gần nhất. Gọi số nội bộ 114 hoặc số khẩn cấp 114 của cơ quan PCCC.\n\n' +
            'Sử dụng bình chữa cháy bột theo 4 bước: rút chốt an toàn, hướng vòi vào gốc lửa, bóp cò, quét vòi qua lại. Đứng cách đám cháy khoảng 1,5 đến 2 mét và đứng đầu hướng gió.\n\n' +
            'Không dùng nước để dập đám cháy điện hoặc xăng dầu. Với cháy thiết bị điện, phải ngắt cầu dao trước khi chữa cháy.\n\n' +
            'Thoát hiểm: đi theo biển chỉ dẫn màu xanh "Lối thoát hiểm", không sử dụng thang máy. Nếu có khói, cúi thấp người và dùng khăn ướt che mũi miệng. Điểm tập trung là sân trước toà nhà A.\n\n' +
            'Diễn tập PCCC được tổ chức 6 tháng một lần. Bình chữa cháy được kiểm tra định kỳ hằng tháng bởi Phòng An toàn.',
          ru:
            'При обнаружении пожара: сохраняйте спокойствие, громко крикните «Пожар!» и нажмите ближайшую кнопку пожарной сигнализации. Позвоните по внутреннему номеру 114 или в пожарную службу по номеру 114.\n\n' +
            'Порошковый огнетушитель применяется в 4 шага: выдернуть предохранительную чеку, направить раструб на основание пламени, нажать рычаг, водить раструбом из стороны в сторону. Стойте на расстоянии 1,5–2 метров от огня с наветренной стороны.\n\n' +
            'Нельзя тушить водой электрооборудование и горящие нефтепродукты. При возгорании электрооборудования сначала отключите рубильник.\n\n' +
            'Эвакуация: следуйте по зелёным знакам «Эвакуационный выход», не пользуйтесь лифтом. При задымлении пригнитесь и закройте нос и рот мокрой тканью. Место сбора — площадка перед зданием А.\n\n' +
            'Учения по пожарной безопасности проводятся раз в 6 месяцев. Огнетушители ежемесячно проверяет Отдел безопасности.',
        },
      },
      {
        id: 'd3',
        category: 'technical',
        author: 'Phòng Kỹ thuật',
        createdAt: ago(20),
        updatedAt: ago(20),
        title: { vi: 'Quy trình bảo dưỡng máy bơm ly tâm', ru: 'Регламент обслуживания центробежного насоса' },
        description: {
          vi: 'Lịch và các bước bảo dưỡng định kỳ máy bơm ly tâm tại trạm.',
          ru: 'График и порядок планового обслуживания центробежных насосов на станции.',
        },
        content: {
          vi:
            'Bảo dưỡng hằng ngày: kiểm tra áp suất đầu hút và đầu đẩy, nhiệt độ ổ bi không vượt quá 80°C, độ rung và tiếng ồn bất thường. Ghi số liệu vào sổ vận hành.\n\n' +
            'Bảo dưỡng hằng tháng: kiểm tra và bổ sung dầu bôi trơn, kiểm tra độ rò rỉ của phớt cơ khí, siết lại bu lông chân đế.\n\n' +
            'Bảo dưỡng 6 tháng: thay dầu bôi trơn, kiểm tra độ đồng tâm giữa động cơ và bơm, đo điện trở cách điện động cơ (không nhỏ hơn 1 MΩ).\n\n' +
            'Đại tu sau 8000 giờ vận hành: tháo kiểm tra cánh bơm, thay ổ bi và phớt cơ khí, cân bằng động rô to.\n\n' +
            'Trước khi bảo dưỡng phải thực hiện quy trình khoá và treo thẻ (LOTO): ngắt điện, khoá cầu dao, treo thẻ cảnh báo và đóng van đầu hút, đầu đẩy.',
          ru:
            'Ежедневное обслуживание: проверить давление на всасывании и нагнетании, температуру подшипников (не выше 80°C), вибрацию и посторонние шумы. Записать данные в журнал эксплуатации.\n\n' +
            'Ежемесячное обслуживание: проверить и долить смазочное масло, проверить протечку торцевого уплотнения, подтянуть фундаментные болты.\n\n' +
            'Обслуживание раз в 6 месяцев: заменить масло, проверить соосность двигателя и насоса, измерить сопротивление изоляции двигателя (не менее 1 МОм).\n\n' +
            'Капитальный ремонт через 8000 часов работы: разобрать и осмотреть рабочее колесо, заменить подшипники и торцевое уплотнение, выполнить динамическую балансировку ротора.\n\n' +
            'Перед обслуживанием обязательно выполняется процедура блокировки и маркировки (LOTO): отключить питание, заблокировать рубильник, повесить предупреждающую бирку, закрыть задвижки на всасывании и нагнетании.',
        },
      },
      {
        id: 'd4',
        category: 'hr',
        author: 'Phòng Hành chính – Nhân sự',
        createdAt: ago(15),
        updatedAt: ago(15),
        title: { vi: 'Chính sách phúc lợi nhân viên', ru: 'Социальный пакет сотрудников' },
        description: {
          vi: 'Bảo hiểm sức khoẻ, khám định kỳ, hỗ trợ đào tạo và các chế độ khác.',
          ru: 'Медстрахование, медосмотры, поддержка обучения и другие льготы.',
        },
        content: {
          vi:
            'Bảo hiểm sức khoẻ: công ty mua bảo hiểm sức khoẻ cho toàn bộ nhân viên chính thức, hạn mức 200 triệu đồng mỗi năm.\n\n' +
            'Khám sức khoẻ định kỳ: tổ chức 1 lần mỗi năm vào tháng 4. Nhân viên làm việc tại công trường được khám 2 lần mỗi năm.\n\n' +
            'Hỗ trợ đào tạo: công ty hỗ trợ 70% học phí cho các khoá học liên quan đến công việc, tối đa 20 triệu đồng mỗi năm. Học tiếng Nga hoặc tiếng Việt được hỗ trợ 100%.\n\n' +
            'Thưởng: thưởng tháng lương thứ 13 vào dịp Tết, thưởng theo kết quả đánh giá KPI hằng quý.\n\n' +
            'Hỗ trợ khác: hỗ trợ ăn trưa 50.000 đồng mỗi ngày làm việc, quà sinh nhật, hiếu hỉ theo quy định của Công đoàn.',
          ru:
            'Медицинское страхование: компания оформляет медицинскую страховку всем штатным сотрудникам с лимитом 200 млн донгов в год.\n\n' +
            'Плановый медосмотр: проводится раз в год в апреле. Сотрудники, работающие на объектах, проходят медосмотр 2 раза в год.\n\n' +
            'Поддержка обучения: компания оплачивает 70% стоимости курсов, связанных с работой, но не более 20 млн донгов в год. Изучение русского или вьетнамского языка оплачивается на 100%.\n\n' +
            'Премии: 13-я зарплата к празднику Тет, ежеквартальные премии по результатам оценки KPI.\n\n' +
            'Прочее: компенсация обедов 50 000 донгов за рабочий день, подарки ко дню рождения, выплаты по семейным событиям по положению профсоюза.',
        },
      },
      {
        id: 'd5',
        category: 'other',
        author: 'Phòng CNTT',
        createdAt: ago(8),
        updatedAt: ago(2),
        title: { vi: 'Hướng dẫn sử dụng email và VPN', ru: 'Инструкция по работе с почтой и VPN' },
        description: {
          vi: 'Cách cấu hình email công ty, kết nối VPN và quy định mật khẩu.',
          ru: 'Настройка корпоративной почты, подключение к VPN и требования к паролям.',
        },
        content: {
          vi:
            'Email công ty có dạng ten.ho@company.vn. Cấu hình trên điện thoại bằng ứng dụng Outlook, máy chủ mail.company.vn.\n\n' +
            'Kết nối VPN: cài ứng dụng FortiClient, nhập địa chỉ vpn.company.vn, đăng nhập bằng tài khoản email và mã xác thực OTP gửi về điện thoại.\n\n' +
            'Mật khẩu phải có ít nhất 10 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt. Mật khẩu phải được đổi 90 ngày một lần.\n\n' +
            'Khi quên mật khẩu hoặc gặp sự cố, liên hệ Phòng CNTT qua số nội bộ 2222 hoặc email helpdesk@company.vn.',
          ru:
            'Корпоративная почта имеет вид imya.familiya@company.vn. На телефоне настраивается через приложение Outlook, сервер mail.company.vn.\n\n' +
            'Подключение к VPN: установите FortiClient, укажите адрес vpn.company.vn, войдите с учётной записью почты и одноразовым кодом OTP, который придёт на телефон.\n\n' +
            'Пароль должен содержать не менее 10 символов: заглавные и строчные буквы, цифры и специальные символы. Пароль меняется каждые 90 дней.\n\n' +
            'Если вы забыли пароль или возникла проблема, обращайтесь в ИТ-отдел по внутреннему номеру 2222 или на helpdesk@company.vn.',
        },
      },
    ],

    favorites: { 'u-an': ['d1', 'd3'], 'u-ivan': ['d2'] },

    news: [
      {
        id: 'n1',
        category: 'announcement',
        pinned: true,
        author: 'Trần Minh Quân',
        createdAt: ago(1, 3),
        updatedAt: ago(1, 3),
        title: { vi: 'Ra mắt ứng dụng InfoHub nội bộ', ru: 'Запуск внутреннего приложения InfoHub' },
        summary: {
          vi: 'Từ tháng này, toàn bộ báo cáo ngày, đề xuất và bài kiểm tra sẽ thực hiện trên InfoHub.',
          ru: 'С этого месяца ежедневные отчёты, предложения и тесты проводятся в InfoHub.',
        },
        content: {
          vi:
            'Công ty chính thức đưa vào sử dụng ứng dụng InfoHub trên điện thoại. Ứng dụng hỗ trợ song ngữ Việt – Nga và gồm 4 chức năng: Thư viện tài liệu có chatbot hỗ trợ, Tin tức, Báo cáo – khảo sát và Kiểm tra kiến thức.\n\nMọi thắc mắc xin liên hệ Phòng Hành chính – Nhân sự.',
          ru:
            'Компания официально вводит в эксплуатацию мобильное приложение InfoHub. Приложение работает на вьетнамском и русском языках и включает 4 раздела: библиотека документов с чат-ботом, новости, отчёты и опросы, тестирование знаний.\n\nПо всем вопросам обращайтесь в отдел кадров и администрирования.',
        },
      },
      {
        id: 'n2',
        category: 'event',
        pinned: false,
        author: 'Trần Minh Quân',
        createdAt: ago(3),
        updatedAt: ago(3),
        title: { vi: 'Hội thao chào mừng ngày thành lập công ty', ru: 'Спартакиада ко дню основания компании' },
        summary: {
          vi: 'Các môn bóng đá, cầu lông, kéo co sẽ diễn ra vào cuối tuần sau.',
          ru: 'Футбол, бадминтон и перетягивание каната — в следующие выходные.',
        },
        content: {
          vi: 'Hội thao gồm các môn bóng đá mini, cầu lông, kéo co và chạy tiếp sức. Mỗi phòng ban đăng ký tối thiểu 1 đội. Hạn đăng ký: thứ Sáu tuần này. Giải thưởng hấp dẫn cho các đội đạt giải.',
          ru: 'В программе: мини-футбол, бадминтон, перетягивание каната и эстафета. Каждый отдел выставляет не менее одной команды. Срок регистрации — пятница этой недели. Победителей ждут ценные призы.',
        },
      },
      {
        id: 'n3',
        category: 'training',
        pinned: false,
        author: 'Trần Minh Quân',
        createdAt: ago(6),
        updatedAt: ago(6),
        title: { vi: 'Khai giảng lớp tiếng Nga & tiếng Việt khoá 12', ru: 'Набор на курсы русского и вьетнамского языков, 12-й поток' },
        summary: {
          vi: 'Lớp học vào tối thứ Ba và thứ Năm, công ty hỗ trợ 100% học phí.',
          ru: 'Занятия по вторникам и четвергам вечером, обучение оплачивает компания.',
        },
        content: {
          vi: 'Lớp tiếng Nga cơ bản dành cho nhân viên Việt Nam và lớp tiếng Việt cơ bản dành cho chuyên gia Nga đồng thời khai giảng. Thời lượng 3 tháng, học tại phòng họp tầng 3. Đăng ký qua Phòng Hành chính – Nhân sự.',
          ru: 'Одновременно открываются курс русского языка для вьетнамских сотрудников и курс вьетнамского языка для российских специалистов. Продолжительность — 3 месяца, занятия в переговорной на 3-м этаже. Запись в отделе кадров.',
        },
      },
      {
        id: 'n4',
        category: 'company',
        pinned: false,
        author: 'Trần Minh Quân',
        createdAt: ago(10),
        updatedAt: ago(10),
        title: { vi: 'Kết quả sản xuất kinh doanh quý III', ru: 'Итоги производственной деятельности за III квартал' },
        summary: {
          vi: 'Công ty hoàn thành 104% kế hoạch quý, không có sự cố an toàn.',
          ru: 'План квартала выполнен на 104%, без происшествий по технике безопасности.',
        },
        content: {
          vi: 'Trong quý III, công ty hoàn thành 104% kế hoạch sản lượng, tiết kiệm 3% chi phí vận hành và duy trì kỷ lục không có tai nạn lao động. Ban Giám đốc gửi lời cảm ơn tới toàn thể cán bộ nhân viên.',
          ru: 'В III квартале компания выполнила план по объёму на 104%, сократила эксплуатационные расходы на 3% и сохранила рекорд работы без несчастных случаев. Руководство благодарит весь коллектив.',
        },
      },
    ],

    dailyReports: [
      {
        id: 'r1', userId: 'u-an', date: dateAgo(1), hours: 8, readByAdmin: false,
        createdAt: ago(1, -9), updatedAt: ago(1, -9),
        done: '- Kiểm tra định kỳ trạm bơm số 2\n- Cập nhật sổ vận hành\n- Họp giao ban phòng Kỹ thuật',
        plan: '- Thay dầu bôi trơn bơm P-201\n- Lập báo cáo tuần',
        issues: 'Thiếu phớt cơ khí dự phòng cho bơm P-203',
      },
      {
        id: 'r2', userId: 'u-ivan', date: dateAgo(1), hours: 8, readByAdmin: true,
        createdAt: ago(1, -8), updatedAt: ago(1, -8),
        done: '- Проверка огнетушителей в здании А\n- Инструктаж новых сотрудников по ТБ',
        plan: '- Подготовка к учениям по эвакуации',
        issues: '',
      },
      {
        id: 'r3', userId: 'u-linh', date: dateAgo(2), hours: 8.5, readByAdmin: true,
        createdAt: ago(2, -9), updatedAt: ago(2, -9),
        done: '- Đối chiếu công nợ nhà cung cấp tháng trước\n- Hạch toán chi phí đào tạo',
        plan: '- Lập bảng lương tháng',
        issues: '',
      },
    ],

    proposals: [
      {
        id: 'p1', userId: 'u-an', month: toMonthKey(new Date(now - 32 * DAY)), category: 'process', readByAdmin: true,
        createdAt: ago(32),
        title: 'Số hoá sổ vận hành trạm bơm',
        content: 'Đề xuất chuyển sổ vận hành giấy sang bảng tính dùng chung để dễ thống kê và tránh thất lạc dữ liệu.',
      },
      {
        id: 'p2', userId: 'u-ivan', month: toMonthKey(new Date(now - 30 * DAY)), category: 'training', readByAdmin: false,
        createdAt: ago(30),
        title: 'Курс первой помощи для всех сотрудников',
        content: 'Предлагаю организовать обязательный курс первой медицинской помощи с практическими занятиями раз в год.',
      },
    ],

    questions: [
      {
        id: 'q1', topic: 'Nội quy',
        text: { vi: 'Mỗi nhân viên được nghỉ bao nhiêu ngày phép năm?', ru: 'Сколько дней ежегодного отпуска положено сотруднику?' },
        options: [
          { vi: '10 ngày', ru: '10 дней' }, { vi: '12 ngày', ru: '12 дней' },
          { vi: '14 ngày', ru: '14 дней' }, { vi: '15 ngày', ru: '15 дней' },
        ],
        correctIndex: 1,
        explanation: { vi: 'Theo Điều 2 Nội quy lao động: 12 ngày phép năm.', ru: 'Согласно статье 2 Правил: 12 дней.' },
      },
      {
        id: 'q2', topic: 'Nội quy',
        text: { vi: 'Đơn xin nghỉ phép phải gửi trước ít nhất bao lâu?', ru: 'За какой срок подаётся заявление на отпуск?' },
        options: [
          { vi: '1 ngày làm việc', ru: '1 рабочий день' }, { vi: '3 ngày làm việc', ru: '3 рабочих дня' },
          { vi: '1 tuần', ru: '1 неделя' },
        ],
        correctIndex: 1,
        explanation: { vi: 'Đơn nghỉ phép gửi trước ít nhất 3 ngày làm việc.', ru: 'Не менее чем за 3 рабочих дня.' },
      },
      {
        id: 'q3', topic: 'Nội quy',
        text: { vi: 'Làm thêm giờ vào ngày lễ được trả bao nhiêu % lương giờ?', ru: 'Как оплачивается сверхурочная работа в праздничный день?' },
        options: [
          { vi: '150%', ru: '150%' }, { vi: '200%', ru: '200%' }, { vi: '300%', ru: '300%' }, { vi: '400%', ru: '400%' },
        ],
        correctIndex: 2,
        explanation: { vi: 'Ngày lễ: 300% tiền lương giờ.', ru: 'В праздничные дни — 300% часовой ставки.' },
      },
      {
        id: 'q4', topic: 'PCCC',
        text: { vi: 'Bước đầu tiên khi sử dụng bình chữa cháy bột là gì?', ru: 'Первый шаг при использовании порошкового огнетушителя?' },
        options: [
          { vi: 'Bóp cò', ru: 'Нажать рычаг' }, { vi: 'Rút chốt an toàn', ru: 'Выдернуть чеку' },
          { vi: 'Hướng vòi vào ngọn lửa', ru: 'Направить раструб на пламя' }, { vi: 'Lắc bình', ru: 'Встряхнуть огнетушитель' },
        ],
        correctIndex: 1,
        explanation: { vi: '4 bước: rút chốt – hướng vòi vào gốc lửa – bóp cò – quét vòi.', ru: '4 шага: чека – раструб на основание пламени – рычаг – водить раструбом.' },
      },
      {
        id: 'q5', topic: 'PCCC',
        text: { vi: 'Khi thoát hiểm trong đám cháy, điều nào sau đây là SAI?', ru: 'Что из перечисленного НЕВЕРНО при эвакуации во время пожара?' },
        options: [
          { vi: 'Đi theo biển “Lối thoát hiểm”', ru: 'Следовать знакам «Выход»' },
          { vi: 'Sử dụng thang máy cho nhanh', ru: 'Воспользоваться лифтом' },
          { vi: 'Cúi thấp người khi có khói', ru: 'Пригнуться при задымлении' },
        ],
        correctIndex: 1,
        explanation: { vi: 'Không được sử dụng thang máy khi có cháy.', ru: 'При пожаре пользоваться лифтом запрещено.' },
      },
      {
        id: 'q6', topic: 'PCCC',
        text: { vi: 'Không được dùng nước để dập loại đám cháy nào?', ru: 'Какой пожар нельзя тушить водой?' },
        options: [
          { vi: 'Cháy giấy', ru: 'Горящая бумага' }, { vi: 'Cháy gỗ', ru: 'Горящая древесина' },
          { vi: 'Cháy thiết bị điện', ru: 'Электрооборудование' }, { vi: 'Cháy vải', ru: 'Горящая ткань' },
        ],
        correctIndex: 2,
        explanation: { vi: 'Không dùng nước với đám cháy điện hoặc xăng dầu.', ru: 'Нельзя тушить водой электрооборудование и нефтепродукты.' },
      },
      {
        id: 'q7', topic: 'Kỹ thuật',
        text: { vi: 'Nhiệt độ ổ bi máy bơm ly tâm không được vượt quá?', ru: 'Максимальная температура подшипников центробежного насоса?' },
        options: [
          { vi: '60°C', ru: '60°C' }, { vi: '70°C', ru: '70°C' }, { vi: '80°C', ru: '80°C' }, { vi: '100°C', ru: '100°C' },
        ],
        correctIndex: 2,
        explanation: { vi: 'Theo quy trình bảo dưỡng: không vượt quá 80°C.', ru: 'По регламенту — не выше 80°C.' },
      },
      {
        id: 'q8', topic: 'Kỹ thuật',
        text: { vi: 'LOTO là quy trình gì?', ru: 'Что такое процедура LOTO?' },
        options: [
          { vi: 'Khoá và treo thẻ cách ly năng lượng', ru: 'Блокировка и маркировка источников энергии' },
          { vi: 'Kiểm tra rung động', ru: 'Контроль вибрации' },
          { vi: 'Thay dầu bôi trơn', ru: 'Замена смазки' },
        ],
        correctIndex: 0,
        explanation: { vi: 'LOTO = Lockout/Tagout: khoá và treo thẻ trước khi bảo dưỡng.', ru: 'LOTO = Lockout/Tagout — блокировка и маркировка перед обслуживанием.' },
      },
    ],

    tests: [
      {
        id: 't1',
        title: { vi: 'Kiểm tra Nội quy lao động', ru: 'Тест по правилам трудового распорядка' },
        description: { vi: 'Bắt buộc với tất cả nhân viên mới.', ru: 'Обязателен для всех новых сотрудников.' },
        questionIds: ['q1', 'q2', 'q3'],
        durationMin: 5,
        passPercent: 70,
        published: true,
        createdAt: ago(14),
      },
      {
        id: 't2',
        title: { vi: 'An toàn PCCC & Kỹ thuật cơ bản', ru: 'Пожарная безопасность и основы техники' },
        description: { vi: 'Kiểm tra định kỳ quý IV.', ru: 'Плановая проверка за IV квартал.' },
        questionIds: ['q4', 'q5', 'q6', 'q7', 'q8'],
        durationMin: 10,
        passPercent: 80,
        published: true,
        createdAt: ago(7),
      },
    ],

    attempts: [
      {
        id: 'a1', testId: 't1', userId: 'u-an', questionIds: ['q1', 'q2', 'q3'], answers: [1, 1, 1],
        correct: 2, total: 3, startedAt: ago(5, 2), submittedAt: ago(5, 2) + 140_000,
      },
      {
        id: 'a2', testId: 't1', userId: 'u-ivan', questionIds: ['q1', 'q2', 'q3'], answers: [1, 1, 2],
        correct: 3, total: 3, startedAt: ago(4, 5), submittedAt: ago(4, 5) + 95_000,
      },
      {
        id: 'a3', testId: 't2', userId: 'u-ivan', questionIds: ['q4', 'q5', 'q6', 'q7', 'q8'], answers: [1, 1, 2, 2, 0],
        correct: 5, total: 5, startedAt: ago(2, 1), submittedAt: ago(2, 1) + 210_000,
      },
    ],

    safetyChecks: [
      {
        id: 'sc1', userId: 'u-an', date: dateAgo(1), shift: 's1', readByAdmin: true,
        createdAt: ago(1, -7),
        entries: SAFETY_ITEMS.map((it) => ({ itemId: it.id, status: it.id === 'fire-trolley' ? 'na' : 'pass' })),
      },
    ],
    tickets: [],
    hazardReports: [],
  };
}
