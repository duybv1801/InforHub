# InfoHub — Cổng thông tin nội bộ (bản demo)

Ứng dụng di động song ngữ **Việt – Nga** gồm 4 chức năng: **Thư viện** (có chatbot hỏi đáp tài liệu), **Tin tức**, **Báo cáo – khảo sát**, **Kiểm tra**. Giao diện sáng/tối, responsive (điện thoại → thanh tab dưới; tablet → thanh điều hướng bên trái).

- Công nghệ: **Expo SDK 57 · React Native 0.86 · TypeScript · Expo Router**
- Một mã nguồn build ra **Android (APK/AAB)** và **iOS**.
- Bản demo **không cần server**: dữ liệu lưu ngay trên máy (AsyncStorage) và có sẵn dữ liệu mẫu.

## Tài khoản dùng thử

| Vai trò | Tên đăng nhập | Mật khẩu |
|---|---|---|
| Quản trị viên | `admin` | `admin123` |
| Nhân viên | `an.nguyen` | `123456` |
| Nhân viên (tiếng Nga) | `ivan.petrov` | `123456` |
| Nhân viên | `linh.pham` | `123456` |

Ở màn đăng nhập có thể chạm vào tài khoản để tự điền. Trong **Cài đặt → Khôi phục dữ liệu mẫu** để đưa dữ liệu về ban đầu trước khi demo cho khách.

---

## Yêu cầu môi trường

- **Node.js 22 LTS** (tối thiểu 20.19)
- Android: JDK 17 + Android Studio (chỉ cần nếu build APK trên máy) — hoặc dùng EAS build trên cloud, không cần cài gì.
- iOS: máy Mac có **Xcode bản mới** + CocoaPods (`brew install cocoapods`).

```bash
npm install
npm run typecheck      # kiểm tra kiểu
npx expo start         # chạy dev (quét QR bằng Expo Go hoặc nhấn a / i)
```

---

## 1. Build file APK cho khách (Android)

### Cách A — EAS Build trên cloud (khuyên dùng, không cần Android SDK)

```bash
npm install
npx eas-cli@latest login                     # tài khoản expo.dev (miễn phí)
npx eas-cli@latest build -p android --profile preview
```

- Lần đầu EAS hỏi tạo project và **tạo keystore Android** → chọn *Yes*.
- Build xong (~10–15 phút) EAS trả về link + mã QR để tải **file `.apk`** — gửi link/file này cho khách cài.
- Khách cần bật *Cho phép cài ứng dụng từ nguồn không xác định* trên Android.

### Cách B — Build ngay trên máy (đã có Android Studio)

```bash
npm install
npx expo prebuild -p android
cd android && ./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk
```

> Cách B ký APK bằng keystore debug — đủ để demo. Bản phát hành thật cần keystore riêng (xem docs React Native "signed APK") hoặc dùng EAS.

---

## 2. Build iOS (trên Mac)

### Cài lên iPhone của dev để demo

```bash
npm install
npx expo prebuild -p ios
open ios/InfoHub.xcworkspace
```

Trong Xcode: chọn target **InfoHub → Signing & Capabilities → Team** (Apple ID của bạn). Nếu dùng Apple ID miễn phí và báo trùng bundle id, đổi `ios.bundleIdentifier` trong `app.json` (vd. `com.tencongty.infohub`) rồi chạy lại `npx expo prebuild -p ios --clean`.

Sau đó cắm iPhone và chạy:

```bash
npx expo run:ios --device --configuration Release
```

(Hoặc bấm ▶︎ trong Xcode với scheme Release.) Lần đầu trên iPhone: *Cài đặt → Cài đặt chung → VPN & Quản lý thiết bị → Tin cậy* nhà phát triển.

### Gửi bản iOS cho khách

Cần tài khoản **Apple Developer (trả phí)**, rồi một trong hai:
- `npx eas-cli@latest build -p ios --profile preview` (ad-hoc, đăng ký UDID máy khách), hoặc
- `npx eas-cli@latest build -p ios --profile production` + `eas submit` lên **TestFlight**.

---

## Đổi thông tin ứng dụng

`app.json`:
- `expo.name` — tên hiển thị (hiện là **InfoHub**)
- `expo.android.package`, `expo.ios.bundleIdentifier` — đang để `com.demo.infohub`, nên đổi theo tên miền công ty trước khi build bản gửi khách
- `expo.version` — số phiên bản
- Icon / splash: thay các file trong `assets/` (icon 1024×1024).

---

## Cấu trúc mã nguồn

```
src/
  app/                    # Màn hình (Expo Router – mỗi file là 1 route)
    _layout.tsx           # Provider + phân quyền điều hướng (đăng nhập / admin)
    login.tsx
    (tabs)/               # 6 tab: index (trang chủ), library, news, reports, quiz, settings
    library/[id].tsx      # Đọc tài liệu · library/edit.tsx (admin thêm/sửa)
    chat.tsx              # Chatbot (toàn thư viện hoặc theo 1 tài liệu: /chat?docId=…)
    news/[id].tsx         # Đọc tin · news/edit.tsx (admin đăng/sửa)
    reports/daily.tsx     # Báo cáo ngày · proposal.tsx (đề xuất tháng) · view.tsx (chi tiết)
    quiz/[id].tsx         # Chi tiết bài kiểm tra + kết quả · take.tsx (làm bài, đếm giờ)
    quiz/attempt.tsx      # Kết quả & xem lại đáp án · question.tsx · test-edit.tsx (admin)
  components/             # UI kit dùng chung (ui.tsx), thẻ (cards.tsx), …
  i18n/                   # vi.ts, ru.ts — toàn bộ chữ trên giao diện
  store/                  # types.ts (mô hình dữ liệu), seed.ts (dữ liệu mẫu), index.tsx (useData)
  services/chatbot.ts     # Chatbot: tìm kiếm cục bộ hoặc gọi backend AI
  theme/                  # Màu sáng/tối
```

### Phân quyền

| Chức năng | Admin | Nhân viên |
|---|---|---|
| Thư viện | Thêm / sửa / xoá tài liệu | Tìm, đọc, yêu thích, hỏi chatbot |
| Tin tức | Đăng / sửa / xoá, ghim tin | Đọc |
| Báo cáo | Xem báo cáo ngày & đề xuất (lọc theo nhân viên, đánh dấu đã đọc, thống kê ai đã báo cáo hôm nay) | Gửi/sửa báo cáo ngày, gửi đề xuất tháng (có nhắc khi gần cuối tháng) |
| Kiểm tra | Ngân hàng câu hỏi, tạo bài kiểm tra (thời gian, điểm đạt, công bố/nháp), xem kết quả từng người | Làm bài có đếm giờ, xem điểm & đáp án |

Nội dung (tài liệu, tin tức, câu hỏi, bài kiểm tra) được nhập **song ngữ**: mỗi ô có tab VI / RU; nếu một ngôn ngữ để trống, app hiển thị ngôn ngữ còn lại.

---

## Nối backend thật (giai đoạn sau)

1. **Dữ liệu**: mọi màn hình chỉ dùng hook `useData()` trong `src/store/index.tsx`. Thay phần thân các hàm (`saveDoc`, `saveDailyReport`, `submitAttempt`, `login`, …) bằng lời gọi API là xong — không phải sửa giao diện. Mô hình dữ liệu ở `src/store/types.ts` dùng làm hợp đồng API.
2. **Đăng nhập**: hiện kiểm tra mật khẩu ngay trên máy (chỉ cho demo). Bản thật phải xác thực ở server (JWT/SSO).
3. **Chatbot AI**: tạo file `.env` với

   ```
   EXPO_PUBLIC_CHAT_API_URL=https://api.congty.vn/chat
   ```

   App sẽ `POST { question, lang, docId, context: [{docId,title,text}] }` và chờ `{ answer, sources? }`. Backend có thể là RAG + LLM; nếu lỗi, app tự quay về chế độ tìm kiếm cục bộ. **Không** đặt API key của LLM trong app.
4. **File tài liệu (PDF/Word)**: bản demo lưu nội dung dạng văn bản. Khi có server lưu file, thêm `expo-document-picker` để admin tải file lên và hiển thị PDF bằng WebView.
