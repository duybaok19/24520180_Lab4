# TASK_DECOMPOSITION_Homework.md — Lab 4 Homework (3 bài)

**Sinh viên:** Phan Lê Duy Bảo — MSSV 24520180
**Môn:** Web Application Development — Lab 4 (Homework)
**Quy trình:** Anti-Monolithic, mỗi commit là một bước nhỏ: **Contract → Fail Test → Implement → Refactor**. Prompt nào gửi AI cũng được lưu lại trong file này để nộp.

> File này **chưa chạy thử**: mọi lệnh, prompt và contract cần được em kiểm tra khi làm. Chỗ nào slide mâu thuẫn thì đã ghi rõ quyết định ở mục 0 để hỏi lại thầy nếu cần.

---

## 0. Tổng quan và quyết định

### 0.1 Ba bài homework (slide đánh số lộn xộn nên chốt như sau)

| Bài | Tên | Route | Slide spec | Slide code contract |
|---|---|---|---|---|
| **HW1** | Production Multi-Route Photo & Evidence Gallery | `/gallery` | slide 19 | slide 30 (ghi "Homework 3") |
| **HW2** | Full-Stack Interactive Card-Swipe Deck ("Hẹn Hò Nhưng Không Yêu") | `/swipe` | slide 20 | slide 31 + 32 (ghi "Homework 4") |
| **HW3** | Full-Stack Esports Fair-Play Appeal Tribunal | `/dossier/:playerID` | slide 21 | slide 33 (ghi "Homework 4") |

Cả 3 bài được thêm vào **cùng repo `24520180_Lab4`** (SPA nhiều route + `server/` chung). Nếu thầy yêu cầu repo riêng cho homework thì copy cả thư mục sang repo mới, các commit vẫn giữ nguyên thứ tự.

### 0.2 Chỗ slide mâu thuẫn / nguy hiểm và cách xử lý

| # | Vấn đề trong slide | Quyết định |
|---|---|---|
| 1 | Contract HW1 dùng `setSearchParams({})` khi đóng modal → **xóa luôn bộ lọc `category`** | Chỉ xóa `photoId`, giữ các tham số còn lại. Thêm guard để `onClose` không lặp vô hạn với effect |
| 2 | Contract HW1 dùng `<div>` và `useEffect` đồng bộ `<dialog>` | `useEffect` **được phép ở đây** vì gọi API DOM bắt buộc (`showModal()`/`close()`); còn `<div>` thì thay bằng thẻ ngữ nghĩa theo `project-rules.md` |
| 3 | jsdom **không có** `HTMLDialogElement.showModal()` | Thêm polyfill tối thiểu vào `src/test/setup.js` (làm ở commit test của HW1) |
| 4 | Lighthouse "100/100" | Đo trên bản **production** (`npm run build && npm run preview`), em ghi điểm thật, không ghi "100" nếu không đạt |
| 5 | Contract HW2: `<div onKeyDown tabIndex={0}>` + `handlePointerUp` đọc `startPos.x` khi có thể `null` | Dùng `<section>` có `role="group"`, lưu điểm bắt đầu bằng `useRef` và **guard null**. Thêm nút bấm thay thế cho thao tác vuốt (WCAG 2.5.1 / 2.5.7) |
| 6 | Phím `ArrowUp` chỉ ghi `swipe('up')`, công thức điểm chỉ nói `LIKE +10, còn lại −5` | `right = LIKE (+10)`, `left = NOPE (−5)`, `up = PASS (−5)`. `Backspace` = hoàn tác (LIFO) |
| 7 | Slide chỉ có `GET /api/profiles` và `POST /api/swipe`, nhưng yêu cầu LIFO undo + persistence | Em **bổ sung** `GET /api/swipes` (nạp lại lịch sử khi tải trang) và `DELETE /api/swipe/:id` (undo thật sự xóa bản ghi) |
| 8 | `Swipe.create(req.body)` nhận mọi trường (mass assignment) | Chỉ lấy `profileId` và `action`, kiểm tra kiểu và giá trị |
| 9 | Contract HW3 đặt 2 route cứng `/dossier/himass`, `/dossier/tanvuu`, nhưng spec ghi `/dossier/:playerID` | Dùng **một route động** `/dossier/:playerID`; `himass` và `tanvuu` chỉ là mã định danh trong dữ liệu mẫu |
| 10 | Tên người thật (Himass, TanVuu) | Toàn bộ số liệu là **dữ liệu mẫu hư cấu**, ghi chú rõ trên giao diện; **không viết cáo buộc** hay kết luận gian lận về người thật. Nên hỏi thầy xác nhận cách dùng tên |
| 11 | "Disproportionality Derived Matrix" không định nghĩa | Em định nghĩa: mỗi chỉ số có `ratio = value / teamAverage`, `deviationPct` và `level` (`low` / `normal` / `elevated`). Dùng từ trung tính, không dùng từ "nghi ngờ" |
| 12 | `resyncTimerWithServer()` không có định nghĩa | Em định nghĩa: gọi `GET /api/time`, tính `offset = serverNow − (t0 + t1) / 2` (t0, t1 là mốc gửi và nhận), đếm ngược luôn tính từ mốc tuyệt đối |
| 13 | "Real-time field validation" | Lỗi được **tính lại mỗi lần render** và hiện khi field đã `touched` hoặc đã submit (giống Exercise 2) |
| 14 | Server hiện dùng chung cho forum, swipe, tribunal; slide bắt `MONGODB_URI` phải có | `server.js` yêu cầu `MONGODB_URI`. **Trước khi làm homework, đánh tag `exercise-final`** ở commit cuối của Exercise để thầy vẫn xem được bản Exercise chạy không cần MongoDB |

### 0.3 Danh sách commit (27 commit)

| # | Commit message | Task |
|---|---|---|
| 0 | `docs: add homework task decomposition and rules` | H-0 |
| 1 | `chore: add gallery dataset and svg assets` | H1-1 |
| 2 | `test: add fail tests for photo gallery deep links` | H1-2 |
| 3 | `feat: gallery category filter via search params` | H1-3 |
| 4 | `feat: native dialog lightbox with url sync` | H1-4 |
| 5 | `refactor: gallery accessibility and performance polish` | H1-5 |
| 6 | `docs: add gallery lighthouse evidence` | H1-6 |
| 7 | `test: add fail tests for swipe state logic` | H2-1 |
| 8 | `feat: swipe state logic with lifo undo` | H2-2 |
| 9 | `test: add fail tests for swipe api` | H2-3 |
| 10 | `feat: mongoose models and swipe api` | H2-4 |
| 11 | `test: add fail tests for swipe deck` | H2-5 |
| 12 | `feat: swipe deck keyboard and pointer handlers` | H2-6 |
| 13 | `docs: add swipe persistence evidence` | H2-7 |
| 14 | `test: add fail tests for dossier matrix` | H3-1 |
| 15 | `feat: disproportionality matrix` | H3-2 |
| 16 | `test: add fail tests for dossier routes` | H3-3 |
| 17 | `feat: dossier routes and matrix view` | H3-4 |
| 18 | `refactor: generic form provider and multiline input` | H3-5 |
| 19 | `test: add fail tests for appeal form` | H3-6 |
| 20 | `feat: appeal form with context engine` | H3-7 |
| 21 | `test: add fail tests for sla timer and appeals api` | H3-8 |
| 22 | `feat: use appeal sla timer hook` | H3-9 |
| 23 | `feat: appeals api` | H3-10 |
| 24 | `feat: appeal portal integration` | H3-11 |
| 25 | `docs: add sla timer verification` | H3-12 |
| 26 | `docs: update ai failure audit for homework` | F-1 |

**Cấu trúc thêm vào repo:**
```
public/gallery/ph-01.svg … ph-12.svg
scripts/make-gallery.mjs
src/gallery/photos.js  PhotoGalleryLayout.jsx  gallery.css  gallery.test.jsx
src/swipe/swipeLogic.js  swipeLogic.test.js  useSwipeDeck.js  SwipeDeck.jsx  swipe.css  SwipeDeck.test.jsx
src/tribunal/dossiers.js  computeMatrix.js  computeMatrix.test.js  DossierLayout.jsx  DossierView.jsx
              AppealForm.jsx  validateAppeal.js  useAppealSlaTimer.js  formatDuration.js  FairPlayAppealPortal.jsx  tribunal.css  *.test.*
src/form/FormProvider.jsx          (tách từ SimpleForm ở H3-5)
server/models/Profile.js  Swipe.js  swipeRoutes.js  swipeRoutes.test.js  seed.js
server/appeals.js  appealsRoutes.test.js
docs/verification/homework/*
```

---

## H-0 — Chuẩn bị (commit 0)

**H-0.1 Đánh tag bản Exercise** (để bản đã nộp luôn chạy được không cần MongoDB):
```bash
git status            # phải sạch
git tag exercise-final
git push origin exercise-final
```

**H-0.2 Cài thư viện cho server** (Mongoose được phép theo `project-rules.md` mục 8):
```bash
npm --prefix server install mongoose
npm --prefix server pkg set scripts.seed="node --env-file=../.env seed.js"
```

**H-0.3 Chuẩn bị MongoDB** (chọn một cách):
- **MongoDB Atlas (miễn phí):** tạo cluster M0, tạo database user, mở Network Access cho IP của em, lấy chuỗi `mongodb+srv://...`.
- **Cài local:** `brew tap mongodb/brew && brew install mongodb-community` rồi `brew services start mongodb-community`; URI là `mongodb://127.0.0.1:27017/lab4`.

Đặt vào `.env` (file này **không bao giờ commit**, đã có trong `.gitignore`):
```
MONGODB_URI=<chuỗi kết nối của em>
```
Thêm các biến mới vào `.env.example` (chỉ để trống hoặc giá trị mẫu, không có secret):
```bash
cat >> .env.example <<'EOF'
SLA_HOURS=72
EOF
```
(`MONGODB_URI=` và `VITE_API_URL` đã có sẵn trong `.env.example` từ Exercise.)

**H-0.4 Bổ sung quy tắc vào `project-rules.md`** (dán vào cuối file, đánh số tiếp):
```markdown
## 13. URL là nguồn sự thật (Homework 1)
Bộ lọc và modal của gallery lấy từ `useSearchParams()`. Không giữ `useState` song song cho `category` hay `photoId`. Mọi giá trị dẫn xuất (danh sách đã lọc, ảnh đang chọn) tính ngay trong render.

## 14. Native `<dialog>`
Dùng `showModal()` / `close()` qua `ref` trong `useEffect` (được phép vì đồng bộ với API DOM). `onClose` chỉ xóa tham số `photoId`, giữ các tham số khác, và có guard để không lặp. Dialog có `aria-labelledby`, nút đóng, đóng bằng Esc.

## 15. Thao tác vuốt / kéo (Homework 2)
Mọi thao tác chỉ làm được bằng vuốt phải có nút bấm thay thế (WCAG 2.5.1 / 2.5.7). Điểm bắt đầu của pointer lưu bằng `useRef`, luôn guard `null`. Điểm số, thẻ còn lại, thẻ hiện tại là **state dẫn xuất** từ `history`, không lưu riêng.

## 16. Mongoose 8 + Express
Router nhận `models` qua tham số (`createSwipeRouter({ Profile, Swipe })`) để test bằng model giả, không cần MongoDB thật. Không `Model.create(req.body)`: chỉ lấy các trường cho phép. `.lean()` cho GET. `ObjectId` sai định dạng trả 400. Không dùng `useNewUrlParser` / `useUnifiedTopology`.

## 17. Thời gian và đếm ngược (Homework 3)
Không đếm bằng cách trừ dần mỗi giây. Thời gian còn lại = `deadlineAt − (Date.now() + serverOffset)`, tính lại mỗi lần render; `setInterval` chỉ để kích hoạt render. Đồng bộ lại với server khi `visibilitychange` sang `visible`. Cleanup đủ: `clearInterval`, `removeEventListener`, `AbortController`.

## 18. Dữ liệu mẫu
Mọi dữ liệu người dùng / dossier / hồ sơ thẻ là hư cấu, ghi chú rõ trên giao diện. Không viết cáo buộc, kết luận hay thông tin cá nhân về người thật; `himass` / `tanvuu` chỉ là mã định danh route.
```

**H-0.5 Commit** (file này và `project-rules.md`, `.env.example`, `server/package.json`, `server/package-lock.json`):
```bash
git add TASK_DECOMPOSITION_Homework.md project-rules.md .env.example server/package.json server/package-lock.json
git commit -m "docs: add homework task decomposition and rules"
git push
```

---

# BLOCK HW1 — PRODUCTION MULTI-ROUTE PHOTO & EVIDENCE GALLERY (`/gallery`)

**Yêu cầu slide:** (1) deep linking bằng `useSearchParams()` cho bộ lọc category **và** ảnh đang xem trong modal; (2) modal lightbox bằng `<dialog>` native; (3) WCAG 2.2 AA và Lighthouse 100/100.

### Contract
```
Photo = { id: 'ph-01'..'ph-12', title, category: 'landscape' | 'city' | 'portrait',
          src: '/gallery/ph-01.svg', width: 800, height: 600, alt, caption }   // 12 ảnh, mỗi category 4 ảnh, hư cấu

URL:  /gallery                                  -> tất cả ảnh
      /gallery?category=city                    -> chỉ ảnh category city
      /gallery?category=city&photoId=ph-05      -> lọc city và mở modal ảnh ph-05
      /gallery?photoId=ph-05                    -> tất cả ảnh và mở modal ph-05
Quy tắc:
  - category thiếu hoặc không hợp lệ -> coi là "all" (không redirect)
  - photoId không tồn tại -> dialog ĐÓNG, không lỗi
  - visiblePhotos = PHOTOS.filter(...)   tính trong render từ searchParams (không useState)
  - selectedPhoto = PHOTOS.find(p => p.id === searchParams.get('photoId')) ?? null
  - mở modal: thêm photoId (đẩy history, nên nút Back đóng modal); đổi category: bỏ photoId
  - đóng modal (nút Đóng, Esc, hoặc Back): chỉ xóa photoId, GIỮ category
Giao diện:
  <nav aria-label="Photo categories"> với <Link to="?category=..."> (aria-current="true" cho mục đang chọn)
  Lưới <ul> các <li><Link to="?photoId=..."> chứa <figure><img loading="lazy" width height alt><figcaption>
  <dialog aria-labelledby="gallery-dialog-title" onClose={...}> chứa <figure>, <h2 id>, <form method="dialog"><button>Đóng</button></form>
```

### H1-1 — Dữ liệu và ảnh (commit 1)
```
[đính kèm project-rules.md]
Viết 2 file:
1. scripts/make-gallery.mjs (Node ESM, không thêm thư viện): sinh 12 file SVG 800x600
   vào public/gallery/ph-01.svg … ph-12.svg. Mỗi ảnh là hình học đơn giản, màu khác nhau,
   có chữ nhỏ "ph-01"… trong ảnh; tương phản đủ đọc. Ghi rõ đây là ảnh minh họa hư cấu.
2. src/gallery/photos.js: export const CATEGORIES = ['landscape', 'city', 'portrait'] và
   export const PHOTOS = [...] gồm 12 phần tử theo contract Photo (4 ảnh mỗi category),
   alt mô tả cụ thể nội dung hình (không để trống, không lặp "image of"),
   title và caption ngắn bằng tiếng Việt.
Chỉ trả về 2 file.
```
**Verify:** `node scripts/make-gallery.mjs` tạo đủ 12 file; mở một file SVG trong trình duyệt thấy hình; `node -e "import('./src/gallery/photos.js').then(m=>console.log(m.PHOTOS.length))"` in `12`.
`git add scripts public/gallery src/gallery/photos.js && git commit -m "chore: add gallery dataset and svg assets"`

### H1-2 — Test đỏ + polyfill `<dialog>` (commit 2)
```
[đính kèm project-rules.md + src/gallery/photos.js]
Bối cảnh: Vitest + React Testing Library + user-event, MemoryRouter (import từ 'react-router').
jsdom KHÔNG có HTMLDialogElement.showModal / close.

1. Sửa src/test/setup.js: thêm polyfill chỉ khi thiếu:
   HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); }
   HTMLDialogElement.prototype.close = function () { if (this.hasAttribute('open')) { this.removeAttribute('open'); this.dispatchEvent(new Event('close')); } }
   (giữ nguyên dòng import '@testing-library/jest-dom/vitest')
2. Viết src/gallery/gallery.test.jsx (import default PhotoGalleryLayout từ './PhotoGalleryLayout').
   Có helper renderAt(url) render <MemoryRouter initialEntries={[url]}><PhotoGalleryLayout /></MemoryRouter>
   cộng một component phụ in `location.search` (useLocation) để kiểm tra URL.
   Test (chưa có implementation, CHƯA viết component):
   (1) /gallery -> thấy đủ 12 ảnh (getAllByRole('img') trong lưới) và không có dialog mở.
   (2) /gallery?category=city -> chỉ 4 ảnh city; link "city" có aria-current="true".
   (3) category lạ (?category=abc) -> vẫn hiện đủ 12 ảnh.
   (4) bấm link category khác -> danh sách đổi theo và URL cập nhật; photoId (nếu có) bị bỏ.
   (5) /gallery?photoId=ph-05 -> dialog đang mở, tiêu đề dialog là title của ph-05.
   (6) /gallery?category=city&photoId=ph-05 -> đóng dialog (gọi dialog.close()) thì URL còn category=city nhưng mất photoId.
   (7) photoId không tồn tại -> dialog không mở, không lỗi.
   (8) bấm vào một ảnh trong lưới -> URL có photoId tương ứng và dialog mở.
Chỉ trả về 2 file: setup.js (đã sửa) và gallery.test.jsx.
```
**Verify:** `npm test` → `gallery.test.jsx` **đỏ** (thiếu component), các test cũ vẫn xanh (polyfill không làm hỏng test khác).
`git add src/test/setup.js src/gallery/gallery.test.jsx && git commit -m "test: add fail tests for photo gallery deep links"`

### H1-3 — Bộ lọc bằng search params (commit 3)
```
[đính kèm project-rules.md + photos.js + gallery.test.jsx]
Viết src/gallery/PhotoGalleryLayout.jsx (default export) và route '/gallery' trong App.jsx
(đặt TRƯỚC path="*", thêm link "Gallery" vào <nav aria-label="Main">). CHƯA làm <dialog>.
- const [searchParams] = useSearchParams() (import từ 'react-router')
- category = CATEGORIES.includes(raw) ? raw : 'all' (tính trong render)
- visiblePhotos = category === 'all' ? PHOTOS : PHOTOS.filter(...) (KHÔNG useState)
- <main><h1>Thư viện ảnh</h1>
  <nav aria-label="Photo categories"> gồm <Link> cho 'all' + 3 category, aria-current="true" khi đang chọn,
  link giữ cấu trúc ?category=... (all thì bỏ tham số) và KHÔNG mang theo photoId
  <ul> lưới; mỗi <li> chứa <Link to với photoId (giữ category)> bọc
  <figure><img src alt width height loading="lazy" /><figcaption>{title}</figcaption></figure>
- KHÔNG <div>, KHÔNG useState cho bộ lọc, KHÔNG useEffect trong bước này.
Import './gallery/gallery.css' (file css tạm gồm lưới responsive bằng CSS Grid, biến màu).
Chỉ sửa/tạo: PhotoGalleryLayout.jsx, gallery.css, App.jsx.
```
**Verify:** test (1)–(4) và (8 một phần) xanh; test cần dialog còn đỏ. `/gallery?category=city` trong trình duyệt chỉ hiện 4 ảnh, F5 vẫn giữ.
`git commit -m "feat: gallery category filter via search params"`

### H1-4 — `<dialog>` lightbox đồng bộ URL (commit 4)
```
[đính kèm PhotoGalleryLayout.jsx + gallery.test.jsx + project-rules.md]
Sửa src/gallery/PhotoGalleryLayout.jsx:
- selectedPhoto = PHOTOS.find(p => p.id === searchParams.get('photoId')) ?? null (tính trong render)
- const dialogRef = useRef(null)
- useEffect([selectedPhoto]): nếu selectedPhoto và dialog chưa mở -> dialogRef.current.showModal();
  nếu không có selectedPhoto và dialog đang mở -> dialogRef.current.close(). Dùng dialog.open để tránh gọi trùng.
  (Đây là chỗ DUY NHẤT được dùng useEffect, vì đồng bộ với API DOM.)
- <dialog ref aria-labelledby="gallery-dialog-title" onClose={handleClose}> chứa <figure>
  (img ảnh lớn có alt, <figcaption>), <h2 id="gallery-dialog-title">{title}</h2>,
  <form method="dialog"><button type="submit">Đóng</button></form>
- handleClose: chỉ khi searchParams.has('photoId') thì tạo bản sao searchParams, delete('photoId'),
  setSearchParams(next) (giữ category). Guard này để Esc / nút Đóng / effect không gây vòng lặp.
- Click vào backdrop không bắt buộc. Đóng bằng Esc phải hoạt động (native).
Không <div>, không alert(). Chỉ sửa PhotoGalleryLayout.jsx (và gallery.css nếu cần style dialog::backdrop).
```
**Verify:** `npm test` **xanh hết** (kể cả 20 test cũ). Thử tay: mở `/gallery?category=city`, bấm ảnh → dialog mở, URL có `photoId`; Esc đóng → URL còn `category=city`; Back/Forward chạy đúng; F5 khi đang mở → dialog vẫn mở; `?photoId=zzz` không lỗi.
`git commit -m "feat: native dialog lightbox with url sync"`

### H1-5 — Refactor: accessibility và hiệu năng (commit 5)
```
[đính kèm PhotoGalleryLayout.jsx + gallery.css]
Refactor, KHÔNG đổi hành vi, KHÔNG sửa test:
- Focus: sau khi đóng dialog, focus quay lại link ảnh đã mở (native dialog làm việc này;
  kiểm tra, nếu cần thì thêm bước phụ trợ); :focus-visible rõ ràng (viền >= 3px, tương phản >= 3:1).
- Kích thước vùng bấm mọi link / nút >= 24x24 CSS px (WCAG 2.2 mục 2.5.8), khoảng cách đủ.
- Tương phản chữ >= 4.5:1 qua biến CSS; hỗ trợ prefers-reduced-motion (tắt transition) và prefers-color-scheme tùy chọn.
- Ảnh trong lưới: width/height rõ ràng để tránh CLS, loading="lazy" (ảnh đầu tiên có thể eager).
- <html lang="vi">, <title> của trang ("Thư viện ảnh"), một <h1>, thứ tự tiêu đề hợp lệ.
- dialog::backdrop có nền mờ; nội dung dialog cuộn được trên màn hình nhỏ (max-height).
Chỉ sửa PhotoGalleryLayout.jsx, gallery.css, index.html (lang, title).
```
**Verify:** `npm test` xanh; `npm run lint` sạch; Tab qua toàn trang theo đúng thứ tự, Esc đóng dialog, focus quay về đúng link.
`git commit -m "refactor: gallery accessibility and performance polish"`

### H1-6 — Verification Gate + Lighthouse (commit 6)
1. `npm run build && npm run preview`, mở `/gallery` (cổng của `preview`, thường 4173).
2. Chrome DevTools → **Lighthouse** → chế độ Navigation, Mobile, bật Performance + Accessibility + Best Practices + SEO → chụp kết quả (lưu ảnh hoặc xuất JSON). **Ghi điểm thật.** Nếu chưa 100: đọc mục "Opportunities / Diagnostics" và sửa (thường là thiếu `<title>`, `lang`, tương phản, kích thước ảnh).
3. Chạy tay: chỉ dùng bàn phím (Tab, Enter, Esc, Shift+Tab); thu nhỏ 375px không scroll ngang; phóng to 200% không mất nội dung.
4. Deep link: sao chép URL `/gallery?category=portrait&photoId=ph-09` sang tab mới → dialog mở đúng.
5. `grep -rn "<div" src/gallery` → 0; `grep -n "setSearchParams({})" src/gallery` → 0.
6. Lưu ảnh và ghi chú vào `docs/verification/homework/gallery.md` (điểm Lighthouse thật + ảnh).
`git add docs && git commit -m "docs: add gallery lighthouse evidence"`

---

# BLOCK HW2 — FULL-STACK CARD-SWIPE DECK, "HẸN HÒ NHƯNG KHÔNG YÊU" (`/swipe`)

**Yêu cầu slide:** (1) bắt sự kiện bàn phím **và** pointer; (2) LIFO Undo Stack; (3) điểm bất đối xứng, tính hoàn toàn bằng state dẫn xuất; (4) backend Express + Mongoose 8 async/await, `process.env.MONGODB_URI`, không còn cờ deprecated.

### Contract
```
Profile = { _id, name, age, bio, tags: string[] }               // 8 hồ sơ HƯ CẤU, seed vào MongoDB
Swipe   = { _id, profileId, action: 'LIKE' | 'NOPE' | 'PASS', createdAt }

Server (mount dưới /api, dùng chung server/ với forum):
  GET    /api/profiles          -> 200 [Profile]                 (.lean())
  GET    /api/swipes            -> 200 [Swipe] (cũ -> mới)       (.lean()) — nạp lại lịch sử khi tải trang
  POST   /api/swipe {profileId, action} -> 201 Swipe | 400 { error }    (chỉ nhận 2 trường này; action phải hợp lệ; profileId phải là ObjectId)
  DELETE /api/swipe/:id         -> 204 | 400 (id sai định dạng) | 404 (không có)   — dùng cho undo
  createSwipeRouter({ Profile, Swipe }) trả về express.Router  (DI để test bằng model giả)
  server.js: if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');  await mongoose.connect(uri)  (KHÔNG cờ cũ)

Logic thuần (src/swipe/swipeLogic.js):
  DIRECTION_TO_ACTION = { right: 'LIKE', left: 'NOPE', up: 'PASS' }
  history = [{ id, profileId, type }]          // NGĂN XẾP, phần tử cuối là lần vuốt gần nhất
  pushSwipe(history, entry) -> mảng mới        popSwipe(history) -> mảng mới (bỏ phần tử cuối)   // KHÔNG mutate
  scoreOf(history) = history.reduce((acc, a) => a.type === 'LIKE' ? acc + 10 : acc - 5, 0)
  remainingDeck(profiles, history) = profiles chưa nằm trong history (giữ thứ tự gốc)
  classifyGesture(dx, dy, threshold = 50) -> 'left' | 'right' | 'up' | null

Hook useSwipeDeck() -> { status: 'loading'|'ready'|'error', error, current, remaining, history, score, pending,
                          swipe(direction), undo() }
  current = remaining[0] ?? null; score, remaining, current đều DẪN XUẤT từ profiles + history
  swipe: chặn khi pending hoặc không có current; POST rồi push vào history (không lạc quan)
  undo : lấy phần tử cuối, DELETE rồi pop; thẻ quay về đầu hàng đợi

Giao diện: <section tabIndex={0} role="group" aria-roledescription="bộ thẻ" aria-label="Bộ thẻ hồ sơ">
  Phím: ArrowRight=LIKE, ArrowLeft=NOPE, ArrowUp=PASS, Backspace=hoàn tác (preventDefault cho ArrowUp)
  Pointer: pointerdown lưu {x,y} vào useRef; pointerup tính dx, dy -> classifyGesture (guard ref null)
  Nút thay thế: "Không thích", "Thích", "Bỏ qua", "Hoàn tác" (WCAG 2.5.1, 2.5.7)
  Điểm: <output aria-live="polite">; hết thẻ -> thông báo "Hết thẻ" (vẫn hoàn tác được)
```

### H2-1 — Test đỏ cho logic thuần (commit 7)
```
[đính kèm project-rules.md + contract HW2 phần "Logic thuần"]
Viết src/swipe/swipeLogic.test.js (Vitest, KHÔNG dùng React), import các hàm có tên từ './swipeLogic'
(chưa có file này). Test:
- scoreOf: [] = 0; 1 LIKE = 10; 1 NOPE = -5; 1 PASS = -5; [LIKE, NOPE, PASS] = 0; 3 NOPE = -15 (âm được);
  điểm bất đối xứng: 2 LIKE + 3 NOPE = 5.
- pushSwipe / popSwipe: không mutate mảng gốc (Object.freeze mảng đầu vào rồi gọi không ném lỗi);
  LIFO: push A, push B, push C rồi pop -> còn [A, B]; pop mảng rỗng -> [].
- remainingDeck: bỏ các profile đã vuốt, giữ thứ tự; sau popSwipe thẻ vừa vuốt quay lại ĐẦU hàng đợi.
- classifyGesture: dx=60 -> 'right'; dx=-60 -> 'left'; dy=-60 và |dy|>|dx| -> 'up'; dx=30 -> null;
  dx=50 đúng ngưỡng -> 'right'; dy dương lớn (kéo xuống) -> null.
- DIRECTION_TO_ACTION đúng 3 cặp.
Chỉ trả về file test.
```
**Verify:** `npm test` → `swipeLogic.test.js` đỏ (module không tồn tại).
`git add src/swipe/swipeLogic.test.js && git commit -m "test: add fail tests for swipe state logic"`

### H2-2 — Logic thuần (commit 8)
```
[đính kèm swipeLogic.test.js + project-rules.md]
Viết src/swipe/swipeLogic.js với các export có tên: DIRECTION_TO_ACTION, pushSwipe, popSwipe,
scoreOf, remainingDeck, classifyGesture. Hàm thuần, không mutate, không import React.
scoreOf dùng reduce (LIKE +10, còn lại -5). classifyGesture(dx, dy, threshold = 50):
|dx| >= threshold và |dx| > |dy| -> right/left; dy <= -threshold và |dy| > |dx| -> 'up'; ngược lại null.
Chỉ tạo file này.
```
**Verify:** `npm test` xanh toàn bộ.
`git commit -m "feat: swipe state logic with lifo undo"`

### H2-3 — Test đỏ cho API (commit 9)
```
[đính kèm project-rules.md + contract HW2 phần "Server"]
Viết server/swipeRoutes.test.js (node:test + supertest, ES module). KHÔNG dùng MongoDB thật.
Import { createSwipeRouter } từ './swipeRoutes.js' (chưa tồn tại). Trong file test tạo model GIẢ
lưu trong mảng bộ nhớ, đủ các hàm router sẽ gọi:
  Profile.find() -> { lean: async () => [...] }
  Swipe.find() -> { sort: () => ({ lean: async () => [...] }) }
  Swipe.create(doc) (gán _id kiểu 24 ký tự hex và createdAt, trả bản ghi)
  Swipe.findByIdAndDelete(id) (trả bản ghi hoặc null)
Dựng app = express(); app.use(express.json()); app.use('/api', createSwipeRouter({ Profile, Swipe })).
Test: GET /api/profiles 200 mảng; GET /api/swipes 200 mảng cũ -> mới;
POST hợp lệ -> 201 có _id; POST action 'LOVE' -> 400; POST thiếu profileId -> 400;
POST profileId 'abc' (không phải ObjectId) -> 400; POST gửi thêm trường lạ (ví dụ "createdAt" hoặc "admin": true)
-> bản ghi lưu KHÔNG chứa trường lạ (chống mass assignment);
DELETE id hợp lệ có tồn tại -> 204 và GET lại không còn; DELETE id 'abc' -> 400; DELETE id hợp lệ không tồn tại -> 404.
Chỉ trả về file test.
```
**Verify:** `npm run test:server` → file mới **đỏ** (thiếu `swipeRoutes.js`), test forum cũ vẫn xanh.
`git add server/swipeRoutes.test.js && git commit -m "test: add fail tests for swipe api"`

### H2-4 — Mongoose 8 models + router + seed (commit 10)
```
[đính kèm project-rules.md + swipeRoutes.test.js + server/server.js + server/app.js]
Trong server/ (ES module, mongoose 8 đã cài), viết/sửa:
1. models/Profile.js, models/Swipe.js: mongoose.Schema (Profile: name required, age min 18, bio, tags [String];
   Swipe: profileId ObjectId ref 'Profile' required, action enum ['LIKE','NOPE','PASS'] required,
   timestamps: { createdAt: true, updatedAt: false }); export default mongoose.model(...).
2. swipeRoutes.js: export function createSwipeRouter({ Profile, Swipe }) trả express.Router với 4 endpoint đúng contract.
   async/await + try/catch; GET dùng .lean(); POST chỉ lấy { profileId, action } từ req.body, kiểm tra action hợp lệ
   và mongoose.isValidObjectId(profileId), lỗi ValidationError/CastError -> 400 { error }; DELETE kiểm tra isValidObjectId
   (400), findByIdAndDelete (null -> 404, ngược lại 204). Lỗi bất ngờ -> 500 { error }.
3. seed.js: đọc process.env.MONGODB_URI (thiếu -> throw), connect, nếu Profile rỗng thì insertMany 8 hồ sơ
   HƯ CẤU (tên bịa, bio ngắn, tag), in số bản ghi, disconnect.
4. server.js: if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');
   await mongoose.connect(process.env.MONGODB_URI) (KHÔNG useNewUrlParser/useUnifiedTopology);
   app.use('/api', createSwipeRouter({ Profile, Swipe }));  rồi app.listen như cũ (PORT từ env).
KHÔNG hardcode chuỗi kết nối, KHÔNG console.log chuỗi kết nối. Không sửa file test.
```
**Verify:** `npm run test:server` **xanh** (forum + swipe); `npm run lint` sạch. Thật: `npm --prefix server run seed` rồi `npm run dev:server`;
`curl -i localhost:3001/api/profiles` thấy 8 hồ sơ; `curl -i -X POST localhost:3001/api/swipe -H "Content-Type: application/json" -d '{"profileId":"abc","action":"LIKE"}'` → 400.
`git add server && git commit -m "feat: mongoose models and swipe api"`

### H2-5 — Test đỏ cho SwipeDeck (commit 11)
```
[đính kèm project-rules.md + swipeLogic.js + contract HW2 phần "Hook" và "Giao diện"]
Viết src/swipe/SwipeDeck.test.jsx (Vitest + RTL + user-event). Mock fetch bằng vi.stubGlobal sao cho hoạt động như
một server nhỏ trong bộ nhớ: GET /api/profiles (4 hồ sơ hư cấu), GET /api/swipes (ban đầu rỗng),
POST /api/swipe (trả bản ghi có _id), DELETE /api/swipe/:id (204). Import default SwipeDeck từ './SwipeDeck' (chưa tồn tại).
Test:
(1) tải xong hiển thị hồ sơ đầu tiên và điểm 0.
(2) focus vào nhóm thẻ, ấn ArrowRight -> điểm 10 và hiện hồ sơ thứ hai.
(3) ArrowLeft -> điểm -5; ArrowUp -> điểm -5 (PASS).
(4) LIFO: vuốt A (right), B (left), C (up); Backspace ba lần -> lần lượt trả C, B, A về đầu hàng đợi, điểm về 0;
    Backspace khi hàng đợi lịch sử rỗng không lỗi.
(5) nút "Thích", "Không thích", "Bỏ qua", "Hoàn tác" có accessible name và cho kết quả giống phím.
(6) pointer: kéo ngang từ x=100 đến x=180 -> LIKE; từ 180 đến 100 -> NOPE; kéo 20px -> không có gì xảy ra;
    pointerup không có pointerdown trước -> KHÔNG ném lỗi. (Dùng user.pointer; nếu jsdom làm mất clientX
    thì dùng fireEvent với PointerEvent tối thiểu.)
(7) hết thẻ -> hiện "Hết thẻ"; nút Hoàn tác vẫn dùng được.
(8) khi POST trả lỗi 400 -> hiện role="alert" và điểm KHÔNG đổi.
Mỗi vuốt phải gọi đúng một POST, mỗi undo đúng một DELETE (kiểm tra bằng mock). Chỉ trả về file test.
```
**Verify:** `npm test` → `SwipeDeck.test.jsx` đỏ (thiếu component).
`git commit -m "test: add fail tests for swipe deck"`

### H2-6 — Hook + SwipeDeck (commit 12)
```
[đính kèm project-rules.md + swipeLogic.js + SwipeDeck.test.jsx + App.jsx]
Viết:
1. src/swipe/useSwipeDeck.js: useSwipeDeck() theo contract. useEffect nạp profiles + swipes song song
   (Promise.all) với AbortController tạo TRONG effect, bỏ qua AbortError, chỉ setState khi !signal.aborted.
   history = state; current/remaining/score DẪN XUẤT bằng remainingDeck, scoreOf (không useState cho chúng).
   swipe(direction): chặn nếu pending hoặc không có current; POST { profileId, action: DIRECTION_TO_ACTION[direction] };
   thành công thì history = pushSwipe(history, { id: bản ghi._id, profileId, type }). undo(): lấy phần tử cuối,
   DELETE `/api/swipe/${id}`, thành công thì popSwipe. Lỗi -> error (không đổi history). URL = `${import.meta.env.VITE_API_URL}/api/...`.
2. src/swipe/SwipeDeck.jsx (default export) + src/swipe/swipe.css: <section tabIndex={0} role="group" aria-roledescription
   aria-label onKeyDown onPointerDown onPointerUp>; ref lưu điểm bắt đầu (useRef, guard null, setPointerCapture dùng ?.);
   thẻ hiện tại là <article> có <h2>tên, tuổi</h2>, bio, tags; <output aria-live="polite">điểm</output>; 4 nút thay thế;
   thông báo lỗi trong role="alert"; thông báo "Hết thẻ". Dùng touch-action: pan-y. Không <div>.
3. App.jsx: thêm route '/swipe' (TRƯỚC path="*") và link vào <nav aria-label="Main">.
Không dùng useEffect trong SwipeDeck.jsx; không thêm thư viện.
```
**Verify:** `npm test` **xanh toàn bộ**; `npm run lint` sạch. Chạy tay (hai terminal): vuốt bằng phím, bằng chuột (kéo), bằng nút; Backspace hoàn tác; F5 → trạng thái vẫn còn (nạp lại từ MongoDB).
`git commit -m "feat: swipe deck keyboard and pointer handlers"`

### H2-7 — Verification Gate và bằng chứng (commit 13)
1. `grep -rn "useNewUrlParser\|useUnifiedTopology" server --include=*.js --exclude-dir=node_modules` → 0.
2. `git grep -n "mongodb+srv\|mongodb://" -- . ':!*.md' ':!.env.example'` → 0 (không lộ chuỗi kết nối). Xóa `MONGODB_URI` khỏi `.env` rồi chạy `npm run dev:server` → phải báo `MONGODB_URI missing`; trả lại biến sau khi thử.
3. Persistence: vuốt 3 thẻ → F5 → vẫn còn 3 lần vuốt và điểm đúng; Hoàn tác 1 lần → kiểm tra trong Atlas / `mongosh` rằng số bản ghi `swipes` giảm 1 (chụp ảnh).
4. React DevTools Profiler: 1 lần vuốt = 1–2 commit (ghi rõ commit nào là POST xong). `grep -n "useState" src/swipe/SwipeDeck.jsx` không có state cho điểm, thẻ hiện tại hoặc thẻ còn lại.
5. Chỉ dùng bàn phím: Tab đến nhóm thẻ, ArrowRight/Left/Up/Backspace chạy đúng; bàn phím không bị "mắc kẹt".
6. Ghi vào `docs/verification/homework/swipe.md` kèm ảnh (Network tab thấy POST 201 / DELETE 204, Atlas hoặc `mongosh`).
`git add docs && git commit -m "docs: add swipe persistence evidence"`

---

# BLOCK HW3 — FULL-STACK ESPORTS FAIR-PLAY APPEAL TRIBUNAL (`/dossier/:playerID`)

**Yêu cầu slide:** (1) điều hướng nhiều route theo `/dossier/:playerID`; (2) form kháng nghị dùng context, kiểm tra từng trường theo thời gian thực; (3) hook `useAppealSlaTimer()` đếm ngược **không lệch giờ**, đồng bộ với đồng hồ hệ thống, `visibilitychange`; (4) nộp `AI_FAILURE_AUDIT.md` (làm ở mục F-1).

> **Lưu ý nội dung:** Himass và TanVuu là tên thật. Mọi số liệu trong bài là **dữ liệu mẫu hư cấu**, giao diện phải ghi rõ điều đó, và bài **không** đưa ra cáo buộc hay kết luận gian lận. "Ma trận bất cân xứng" chỉ so sánh chỉ số của một dossier với mức trung bình đội mẫu.

### Contract
```
DOSSIERS (src/tribunal/dossiers.js, hư cấu):
  himass: { playerID: 'himass', displayName, role, matches, stats: { damage, assists, objectiveTime, visionScore } }
  tanvuu: { ... cùng cấu trúc, số liệu khác }
TEAM_AVERAGE = { damage, assists, objectiveTime, visionScore }       // mức trung bình đội mẫu

computeMatrix(dossier, teamAverage = TEAM_AVERAGE) -> Row[]          // hàm THUẦN, thứ tự hàng = thứ tự metric cố định
  Row = { metric, value, teamAverage, ratio, deviationPct, level }
  ratio = value / teamAverage (làm tròn 2 chữ số)   deviationPct = (ratio - 1) * 100 (làm tròn 1)
  level = ratio >= 1.25 ? 'elevated' : ratio <= 0.75 ? 'low' : 'normal'
  teamAverage = 0 -> ratio = null, deviationPct = null, level = 'n/a'

Route: /dossier           -> "Chọn một hồ sơ"
       /dossier/:playerID -> DossierView: <h1> tên, ghi chú "dữ liệu mẫu hư cấu", <table> ma trận
                             (<caption>, <th scope="col|row">), AppealForm
       /dossier/abc       -> <p role="alert">404: Dossier Not Found</p>
       FairPlayAppealPortal là component chứa <Routes> lồng; App gắn path="/dossier/*"
Ma trận tính bằng useMemo(() => computeMatrix(dossier), [dossier]) trong render.

Form: FormProvider({ initialValues, validate, onSubmit, children }) dùng chung với Exercise 2
  validateAppeal(values) -> { contactName?, email?, reason?, evidenceUrl? }   // {} = hợp lệ
    contactName: trim >= 2          "Họ tên tối thiểu 2 ký tự"
    email      : regex như Exercise 2   "Email không hợp lệ"
    reason     : trim 20..500 ký tự   "Lý do từ 20 đến 500 ký tự"
    evidenceUrl: tùy chọn; nếu có phải là URL http/https   "Liên kết không hợp lệ"
  Lỗi tính ngay trong render; hiện khi field touched hoặc đã submit.
  InputField thêm prop tùy chọn multiline (render <textarea>), các prop cũ không đổi.

API (server/appeals.js, bộ nhớ, mount trong app.js dưới /api):
  GET  /api/time            -> 200 { now: ISO }
  POST /api/appeals { playerID, contactName, email, reason, evidenceUrl? }
       -> 201 { id: uuid, playerID, status: 'RECEIVED', submittedAt: ISO, deadlineAt: ISO (= submittedAt + SLA_HOURS) }
       -> 400 { error } (dữ liệu sai)   404 { error } (playerID không có trong ['himass','tanvuu'])
  GET  /api/appeals/:id     -> 200 như trên | 404
  createAppealsRouter({ now = Date.now, slaHours = Number(process.env.SLA_HOURS) || 72, store = new Map(), players, idGen })

Hook useAppealSlaTimer(deadlineAt, { getServerNow, tickMs = 1000 }) -> { remainingMs, expired, status, resync }
  status: 'syncing' | 'running' | 'stale' | 'expired'
  resync(): t0 = Date.now(); serverNow = await getServerNow(signal); t1 = Date.now();
            offset = serverNow - (t0 + t1) / 2        (đồng hồ server trừ đồng hồ máy khách)
  now là state được cập nhật trong callback của interval; remainingMs = max(0, deadlineMs - (now + offset)) DẪN XUẤT
  setInterval chỉ để làm mới now (không trừ dần); khi expired thì dừng interval
  visibilitychange -> khi visibilityState === 'visible': cập nhật now NGAY và resync()
  resync lỗi -> status 'stale', giữ offset cũ, không ném lỗi
  cleanup: clearInterval, removeEventListener, abort fetch đang bay
formatDuration(ms) -> 'HH:MM:SS' (>= 100 giờ vẫn đủ chữ số, âm -> '00:00:00')

Portal: sau khi gửi thành công, URL thành /dossier/himass?appeal=<id>; khi tải trang với ?appeal=... thì GET /api/appeals/:id
        và hiện AppealStatus: mã tham chiếu, <time dateTime>, <p role="timer">HH:MM:SS</p>; 404 -> thông báo, không crash
```

### H3-1 — Test đỏ cho ma trận (commit 14)
```
[đính kèm project-rules.md + contract HW3 phần "computeMatrix"]
Viết src/tribunal/computeMatrix.test.js (Vitest, hàm thuần). Import { computeMatrix } từ './computeMatrix'
và { DOSSIERS, TEAM_AVERAGE } từ './dossiers' (chưa có). Test:
- trả về 4 hàng theo thứ tự damage, assists, objectiveTime, visionScore.
- ratio và deviationPct đúng và làm tròn (ví dụ value 31200 / avg 26000 -> ratio 1.2, deviationPct 20).
- level: ratio 1.25 -> 'elevated'; 1.24 -> 'normal'; 0.75 -> 'low'; 0.76 -> 'normal'.
- teamAverage = 0 -> ratio null, deviationPct null, level 'n/a', không ném lỗi, không NaN/Infinity.
- không mutate input (Object.freeze dossier và teamAverage).
- gọi hai lần với cùng input cho kết quả toEqual nhau.
Chỉ trả về file test.
```
**Verify:** đỏ. `git add src/tribunal/computeMatrix.test.js && git commit -m "test: add fail tests for dossier matrix"`

### H3-2 — Ma trận và dữ liệu mẫu (commit 15)
```
[đính kèm computeMatrix.test.js + contract HW3]
Viết 2 file:
1. src/tribunal/dossiers.js: export DOSSIERS (himass, tanvuu) và TEAM_AVERAGE. Số liệu HƯ CẤU, hợp lý (damage vài chục nghìn,
   assists vài, objectiveTime theo giây, visionScore vài chục). Comment đầu file: "Dữ liệu mẫu hư cấu, không phản ánh người thật".
   displayName dạng "Himass (hồ sơ mẫu)". KHÔNG viết bất kỳ nhận định nào về hành vi.
2. src/tribunal/computeMatrix.js: export function computeMatrix theo contract; thứ tự hàng cố định bằng mảng METRICS;
   làm tròn bằng Math.round(x * 100) / 100; chia cho 0 trả null.
Chỉ tạo 2 file.
```
**Verify:** `npm test` xanh. `git add src/tribunal && git commit -m "feat: disproportionality matrix"`

### H3-3 — Test đỏ cho route dossier (commit 16)
```
[đính kèm project-rules.md + dossiers.js + contract HW3 phần "Route"]
Viết src/tribunal/dossier.test.jsx (Vitest + RTL, MemoryRouter từ 'react-router'). Helper renderAt(url) render
<MemoryRouter initialEntries={[url]}><Routes><Route path="/dossier/*" element={<FairPlayAppealPortal />} /></Routes></MemoryRouter>,
import default FairPlayAppealPortal từ './FairPlayAppealPortal' (chưa có). Test:
(1) /dossier -> thấy 2 link (himass, tanvuu) trong <nav aria-label="Dossiers"> và chữ "Chọn một hồ sơ".
(2) /dossier/himass -> <h1> chứa displayName, có ghi chú chứa "hư cấu", có <table> với <caption>, đúng 4 hàng dữ liệu
    và <th scope="row"> cho từng metric; link himass có class 'active-link', link tanvuu thì không.
(3) bấm link tanvuu -> đổi sang dossier tanvuu (h1 đổi, số liệu đổi).
(4) /dossier/khong-co -> role="alert" chứa "404", không có <table>.
(5) mỗi hàng ma trận hiển thị ratio và level bằng chữ (không chỉ dùng màu).
Chỉ trả về file test.
```
**Verify:** đỏ. `git add src/tribunal/dossier.test.jsx && git commit -m "test: add fail tests for dossier routes"`

### H3-4 — Routes và ma trận trên giao diện (commit 17)
```
[đính kèm project-rules.md + computeMatrix.js + dossiers.js + dossier.test.jsx + App.jsx]
Viết (không form, không timer ở bước này):
1. src/tribunal/FairPlayAppealPortal.jsx (default): <Routes> lồng: <Route element={<DossierLayout />}> với index
   (<p>Chọn một hồ sơ để xem.</p>) và path=":playerID" element={<DossierView />}.
2. src/tribunal/DossierLayout.jsx: <section class "dossier-frame"> gồm <nav aria-label="Dossiers"> với <NavLink> tới
   /dossier/${id} (className active-link / link) cho mỗi dossier, và <main><Outlet /></main>.
3. src/tribunal/DossierView.jsx: useParams -> dossier = DOSSIERS[playerID]; không có -> <p role="alert">404: Dossier Not Found</p>;
   có -> <article> với <h1>{displayName}</h1>, <p> ghi "Dữ liệu mẫu hư cấu, không phản ánh người thật",
   matrix = useMemo(() => computeMatrix(dossier), [dossier]) và <table><caption>…</caption> với <thead><th scope="col">,
   <tbody><tr><th scope="row">metric</th><td>value</td><td>teamAverage</td><td>ratio</td><td>deviationPct%</td><td>level</td></tr>.
4. src/tribunal/tribunal.css (CSS Grid giống people-frame, biến màu, bảng cuộn ngang trong vùng chứa trên màn hình nhỏ).
5. App.jsx: thêm <Route path="/dossier/*" element={<FairPlayAppealPortal />} /> TRƯỚC path="*", link "Dossier" trong nav Main.
Không <div>, không useEffect, không react-router-dom.
```
**Verify:** `npm test` xanh; thử tay `/dossier/himass`, `/dossier/tanvuu`, `/dossier/abc`; 375px bảng không làm trang cuộn ngang.
`git commit -m "feat: dossier routes and matrix view"`

### H3-5 — Refactor: FormProvider dùng chung và InputField nhiều dòng (commit 18)
```
[đính kèm project-rules.md + SimpleForm.jsx + FormContext.js + InputField.jsx + SimpleForm.test.jsx]
Refactor, KHÔNG đổi hành vi của Exercise 2, KHÔNG sửa test hiện có (20 test phải vẫn xanh):
1. src/form/FormProvider.jsx: export function FormProvider({ initialValues, validate, onSubmit, children }). Chuyển vào đây toàn bộ
   state và logic hiện có của SimpleForm (values, touched, submitted, errors = validate(values) tính trong render, isValid,
   handleChange, handleBlur, handleSubmit). Mở rộng: nếu có onSubmit (bất đồng bộ) thì khi hợp lệ gọi await onSubmit({ ...values })
   trong try/catch, có state submitting và submitError, chặn submit lặp khi submitting; nếu không có onSubmit thì giữ hành vi cũ
   (setSubmitted({ ...values })). Context value thêm submitting, submitError.
2. src/form/SimpleForm.jsx: chỉ còn <FormProvider initialValues={...} validate={validateForm}><FormFields /></FormProvider>; FormFields giữ nguyên.
3. src/form/InputField.jsx: thêm prop tùy chọn multiline (mặc định false); true thì render <textarea> với đúng các thuộc tính a11y cũ
   (id, aria-invalid, aria-describedby); các prop và hành vi hiện tại không đổi.
Không useEffect trong src/form. Chỉ sửa/tạo 3 file trên.
```
**Verify:** `npm test` xanh **đúng như trước** (tất cả test Exercise 2 giữ nguyên); `grep -rn useEffect src/form` → 0.
`git commit -m "refactor: generic form provider and multiline input"`

### H3-6 — Test đỏ cho form kháng nghị (commit 19)
```
[đính kèm project-rules.md + contract HW3 phần "Form" + FormProvider.jsx + InputField.jsx]
Viết 2 file test (Vitest + RTL + user-event), chưa có implementation:
A) src/tribunal/validateAppeal.test.js: contactName ngắn/rỗng; email sai; reason 19 và 501 ký tự lỗi, 20 và 500 hợp lệ;
   evidenceUrl rỗng hợp lệ, 'abc' lỗi, 'ftp://x.com' lỗi, 'https://example.com/a' hợp lệ; dữ liệu hợp lệ -> {}.
B) src/tribunal/AppealForm.test.jsx (import default AppealForm từ './AppealForm'; props: playerID, onSubmitted(appeal)).
   Mock fetch bằng vi.stubGlobal. Test:
   (1) gõ reason ngắn rồi blur -> role="alert" "Lý do từ 20 đến 500 ký tự", textarea có aria-invalid="true" và aria-describedby trùng id lỗi.
   (2) gõ tiếp đủ dài -> lỗi biến mất ngay (kiểm tra thời gian thực, không cần blur lại).
   (3) bấm Gửi khi còn lỗi -> hiện đủ lỗi các field bắt buộc, fetch KHÔNG được gọi.
   (4) điền hợp lệ và Gửi -> đúng 1 lần POST `${VITE_API_URL}/api/appeals` với body JSON { playerID, contactName, email, reason, evidenceUrl }
       (Content-Type application/json) và gọi onSubmitted với bản ghi server trả về.
   (5) server trả 400 { error: 'x' } -> role="alert" chứa 'x', onSubmitted không được gọi.
   (6) trong lúc request chưa xong nút Gửi bị disabled; bấm đúp chỉ tạo 1 POST.
   (7) label click focus đúng field (getByLabelText: "Họ tên liên hệ", "Email", "Lý do kháng nghị", "Liên kết bằng chứng (tùy chọn)").
Chỉ trả về 2 file test.
```
**Verify:** đỏ. `git add src/tribunal && git commit -m "test: add fail tests for appeal form"`

### H3-7 — Form kháng nghị (commit 20)
```
[đính kèm project-rules.md + validateAppeal.test.js + AppealForm.test.jsx + FormProvider.jsx + InputField.jsx + DossierView.jsx]
Viết:
1. src/tribunal/validateAppeal.js: export function validateAppeal(values) đúng contract (URL kiểm tra bằng new URL trong try/catch + protocol http/https).
2. src/tribunal/AppealForm.jsx (default export): props { playerID, onSubmitted }. Dùng FormProvider với initialValues
   { contactName: '', email: '', reason: '', evidenceUrl: '' }, validate = validateAppeal, onSubmit async: POST JSON tới
   `${import.meta.env.VITE_API_URL}/api/appeals` với { playerID, ...values }; !res.ok -> ném Error(message từ body.error hoặc `HTTP ${status}`);
   thành công thì gọi onSubmitted(await res.json()). Form con dùng useFormContext: <form noValidate>, <fieldset><legend>Kháng nghị</legend>, 4 InputField
   (reason dùng multiline), lỗi chỉ hiện khi touched[name] || submitted, nút <button type="submit" disabled={submitting}>, lỗi gửi trong <p role="alert">.
3. DossierView.jsx: render <AppealForm playerID={dossier.playerID} onSubmitted={...} /> dưới ma trận (onSubmitted tạm thời để trống, làm ở H3-11).
Không useEffect, không <div>, không alert().
```
**Verify:** `npm test` xanh; `grep -rn useEffect src/tribunal src/form` → 0 (hook timer chưa viết).
`git commit -m "feat: appeal form with context engine"`

### H3-8 — Test đỏ cho đồng hồ SLA và API kháng nghị (commit 21)
```
[đính kèm project-rules.md + contract HW3 phần "API" và "Hook"]
Viết 3 file test, chưa có implementation:
A) src/tribunal/formatDuration.test.js: 72h -> '72:00:00'; 3661000 -> '01:01:01'; 0 -> '00:00:00'; âm -> '00:00:00'; 359999000 -> '99:59:59'.
B) src/tribunal/useAppealSlaTimer.test.jsx (Vitest, renderHook, vi.useFakeTimers + vi.setSystemTime(T0)); import { useAppealSlaTimer } từ './useAppealSlaTimer'.
   getServerNow là mock async trả về T0 + 5000 (đồng hồ server nhanh hơn 5 giây); deadlineAt = T0 + 60_000 + 5000.
   (1) sau lần resync đầu remainingMs = 60_000 (deadline - serverNow).
   (2) advanceTimersByTimeAsync(3000) -> remainingMs = 57_000.
   (3) KHÔNG LỆCH GIỜ: tạm dừng interval bằng cách vi.setSystemTime(T0 + 10 phút) MÀ KHÔNG chạy timer, giả lập document.visibilityState = 'visible'
       rồi dispatch 'visibilitychange' -> getServerNow được gọi lại và remainingMs khớp deadline - (now + offset), không phải số cũ.
   (4) visibilityState 'hidden' -> không gọi resync.
   (5) hết hạn: remainingMs = 0, expired = true, status 'expired', interval bị dọn (vi.getTimerCount() === 0).
   (6) unmount: removeEventListener('visibilitychange') được gọi, không còn timer, signal của request đang bay bị abort.
   (7) getServerNow reject -> status 'stale', remainingMs vẫn tính theo offset cũ, không ném lỗi.
   (8) remainingMs không bao giờ âm.
C) server/appealsRoutes.test.js (node:test + supertest, ES module): import { createAppealsRouter } từ './appeals.js'; dựng app express riêng,
   truyền now giả (cố định) và idGen giả. Test: GET /api/time trả { now } đúng ISO; POST hợp lệ -> 201 có id, status 'RECEIVED',
   submittedAt, deadlineAt = submittedAt + slaHours (truyền slaHours: 72 -> chênh đúng 72h); POST thiếu contactName -> 400;
   reason 19 ký tự -> 400; email sai -> 400; evidenceUrl 'ftp://x' -> 400; playerID 'abc' -> 404; GET /api/appeals/:id sau khi tạo -> 200 cùng dữ liệu;
   GET id lạ -> 404; trường lạ trong body không được lưu.
Chỉ trả về 3 file test.
```
**Verify:** `npm test` và `npm run test:server` → file mới đỏ, test cũ xanh.
`git add src/tribunal server/appealsRoutes.test.js && git commit -m "test: add fail tests for sla timer and appeals api"`

### H3-9 — Hook `useAppealSlaTimer` (commit 22)
```
[đính kèm project-rules.md (mục 17) + useAppealSlaTimer.test.jsx + formatDuration.test.js]
Viết 2 file:
1. src/tribunal/formatDuration.js: export function formatDuration(ms) -> 'HH:MM:SS' (pad 2 chữ số, ms âm -> '00:00:00').
2. src/tribunal/useAppealSlaTimer.js: export function useAppealSlaTimer(deadlineAt, { getServerNow = defaultGetServerNow, tickMs = 1000 } = {}).
   - deadlineMs = typeof deadlineAt === 'number' ? deadlineAt : Date.parse(deadlineAt)
   - state: now (cập nhật chỉ trong callback của interval/visibilitychange, KHÔNG gọi Date.now() trong lúc render), offset (mặc định 0), status.
   - remainingMs = Math.max(0, deadlineMs - (now + offset)); expired = remainingMs === 0 và đã có mốc; các giá trị này DẪN XUẤT trong render.
   - resync(signal): t0 = Date.now(); serverNow = await getServerNow(signal); t1 = Date.now(); offset = serverNow - (t0 + t1) / 2; setNow(Date.now());
     lỗi (không phải AbortError) -> status 'stale', giữ offset cũ.
   - useEffect: AbortController tạo TRONG effect; resync lần đầu; setInterval(() => setNow(Date.now()), tickMs); khi expired thì clearInterval;
     document.addEventListener('visibilitychange', onVisible) với onVisible: nếu document.visibilityState === 'visible' thì setNow(Date.now()) và resync;
     cleanup: clearInterval, removeEventListener, controller.abort().
   - defaultGetServerNow(signal) = fetch(`${import.meta.env.VITE_API_URL}/api/time`, { signal }) -> Date.parse(json.now).
   - trả về { remainingMs, expired, status, resync }.
Không dùng biến đếm trừ dần mỗi giây. Không sửa test.
```
**Verify:** `npm test` xanh; `npm run lint` sạch (nếu `react-hooks/purity` hoặc `set-state-in-effect` báo, **chụp lại** và ghi vào audit thay vì tắt rule).
`git commit -m "feat: use appeal sla timer hook"`

### H3-10 — API kháng nghị (commit 23)
```
[đính kèm project-rules.md + appealsRoutes.test.js + server/app.js]
Trong server/ (ES module):
1. appeals.js: export function createAppealsRouter({ now = Date.now, slaHours = Number(process.env.SLA_HOURS) || 72, store = new Map(),
   players = ['himass', 'tanvuu'], idGen = randomUUID } = {}) trả express.Router với GET /time, POST /appeals, GET /appeals/:id.
   Validate giống client (contactName, email, reason 20..500, evidenceUrl http/https tùy chọn), chỉ lưu trường cho phép,
   playerID không hợp lệ -> 404 { error }, dữ liệu sai -> 400 { error }; submittedAt = new Date(now()).toISOString(),
   deadlineAt = submittedAt + slaHours giờ; async/await + try/catch -> 500 { error }.
2. app.js: app.use('/api', createAppealsRouter()) đặt TRƯỚC middleware xử lý lỗi hiện có.
KHÔNG hardcode số giờ SLA (đọc từ env, mặc định 72). Không sửa test.
```
**Verify:** `npm run test:server` xanh (forum + swipe + appeals); `curl -s localhost:3001/api/time` trả `{"now":"..."}`.
`git add server && git commit -m "feat: appeals api"`

### H3-11 — Ghép vào giao diện: trạng thái kháng nghị và đồng hồ (commit 24)
```
[đính kèm DossierView.jsx + AppealForm.jsx + useAppealSlaTimer.js + formatDuration.js + project-rules.md]
Viết/sửa:
1. src/tribunal/AppealStatus.jsx (default): props { appeal } (id, deadlineAt). Dùng useAppealSlaTimer(appeal.deadlineAt).
   <section aria-label="Appeal status">: mã tham chiếu, <time dateTime={deadlineAt}>hạn chót</time>, <p role="timer">{formatDuration(remainingMs)}</p>,
   khi expired hiện "Đã hết hạn phản hồi (SLA)". Không dùng aria-live ồn ào (role="timer" mặc định không đọc liên tục).
2. DossierView.jsx: useSearchParams lấy 'appeal'. onSubmitted(appeal) -> setSearchParams({ appeal: appeal.id }) và hiển thị AppealStatus
   (appeal vừa trả về). Khi tải trang có ?appeal=<id> mà chưa có dữ liệu: GET `${VITE_API_URL}/api/appeals/${id}` (AbortController trong effect,
   bỏ qua AbortError); 404 -> <p role="alert">Không tìm thấy hồ sơ kháng nghị (máy chủ có thể đã khởi động lại)</p>, không crash.
   Khi có appeal thì ẩn form hoặc vô hiệu để không gửi lại.
3. src/tribunal/DossierView.test.jsx (test tích hợp ngắn, mock fetch): gửi form hợp lệ -> hiện mã tham chiếu và đồng hồ role="timer";
   tải /dossier/himass?appeal=abc với fetch trả 404 -> hiện role="alert", không có lỗi.
Không <div>, không alert(). Chỉ sửa/tạo 3 file trên.
```
**Verify:** `npm test` xanh toàn bộ; `npm run lint` sạch. Thử tay đầy đủ: gửi kháng nghị → thấy mã và đồng hồ đếm; F5 → đồng hồ tiếp tục đúng (nạp lại từ server).
`git commit -m "feat: appeal portal integration"` (commit này gồm một test tích hợp nhỏ cho phần ghép; các thành phần bên trong đã được test đỏ trước ở các commit trước).

### H3-12 — Verification Gate: đồng hồ không lệch (commit 25)
1. Đặt `SLA_HOURS=0.02` (khoảng 72 giây) trong `.env`, restart server, gửi kháng nghị trên `/dossier/himass`. Đồng hồ đếm ngược từ khoảng `00:01:12`.
2. **Zero-drift:** khi còn khoảng 60 giây, chuyển sang tab khác **40–50 giây** (không chạm tab app), quay lại: đồng hồ phải **nhảy đúng** về số giây thật còn lại (so với đồng hồ bấm giờ của điện thoại), không đứng yên ở số cũ. Quay video hoặc chụp hai ảnh trước/sau kèm giờ.
3. Hết hạn: đồng hồ dừng ở `00:00:00`, hiện "Đã hết hạn…"; Console không báo lỗi; React DevTools Profiler cho thấy sau khi hết hạn không còn render định kỳ (interval đã dọn).
4. Network: thấy `GET /api/time` lúc tải trang và mỗi lần quay lại tab (`visibilitychange`), không gọi mỗi giây.
5. Khởi động lại server rồi F5 trang có `?appeal=...`: hiện thông báo không tìm thấy, trang không crash.
6. `grep -rn "<div\|alert(" src/tribunal` → 0; `git grep -n "mongodb+srv"` → 0; đặt lại `SLA_HOURS=72` trong `.env`.
7. Ghi `docs/verification/homework/tribunal.md` kèm ảnh/video.
`git add docs && git commit -m "docs: add sla timer verification"`

---

# F — HOÀN TẤT HOMEWORK

### F-1 — Cập nhật `AI_FAILURE_AUDIT.md` (commit 26)
Slide HW3 yêu cầu **nộp bản post-mortem hoàn chỉnh**. Thêm một mục **"Homework"** vào cuối file hiện có (không xóa phần Exercise). Chỉ ghi lỗi **em thật sự gặp** ở homework, tối thiểu 3 lỗi, mỗi lỗi có: prompt, đoạn AI sinh ra, vì sao sai, cách phát hiện (lệnh/ảnh), cách sửa và commit. Các chỗ thường gặp để **canh chừng** (KHÔNG ghi nếu em không gặp):

| Bài | AI hay sai ở đâu |
|---|---|
| HW1 | `setSearchParams({})` xóa mất category; `showModal()` gọi khi dialog đã mở (ném lỗi); vòng lặp effect ↔ `onClose`; polyfill `<dialog>` thiếu; `<img>` thiếu `width`/`height` hoặc `alt` rỗng; tab Back không đóng modal |
| HW2 | `Swipe.create(req.body)` nhận trường lạ; `useNewUrlParser`/`useUnifiedTopology` còn sót; `startPos` có thể `null` ở `pointerup`; `score`/`remaining` bị lưu thành state riêng; callback kiểu Mongoose cũ; quên `.lean()`; không kiểm tra ObjectId nên server ném 500 |
| HW3 | Đếm ngược bằng `setInterval` trừ dần mỗi giây (lệch giờ khi tab ẩn); không dọn interval/listener; `Date.now()` gọi trong render (lint `purity`); quên `AbortError`; route cứng `/dossier/himass` thay vì `:playerID`; chia cho 0 ra `NaN`/`Infinity` trong ma trận; kết luận quá đà về người thật |

`git add AI_FAILURE_AUDIT.md && git commit -m "docs: update ai failure audit for homework"`

### F-2 — Checklist cuối trước khi nộp
- [ ] `npm test`, `npm run test:server`, `npm run lint` đều sạch.
- [ ] `grep -rn "<div\|alert(" src/gallery src/swipe src/tribunal` → 0; `grep -rn "react-router-dom" src` → 0.
- [ ] `git grep -n "mongodb+srv"` → 0; `.env` không nằm trong `git ls-files`; `.env.example` đủ biến (`MONGODB_URI=`, `SLA_HOURS`, `VITE_API_URL`…) và không có secret.
- [ ] `git log --oneline` có **27 commit** của homework sau 15 commit của Exercise (tổng 42), mỗi commit nhỏ, đúng message.
- [ ] 4 file ở gốc repo đúng như slide 34: `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `.env.example` (kèm `TASK_DECOMPOSITION_Homework.md`).
- [ ] Tất cả prompt đã dùng được lưu (trong file này hoặc `AI_FAILURE_AUDIT.md`).
- [ ] `git tag homework-final && git push origin homework-final` (và `exercise-final` đã tạo ở H-0).

### F-3 — Luyện bảo vệ 3 phút (AI đóng)

| Câu thầy hay hỏi | Trả lời ngắn |
|---|---|
| Vì sao filter và modal để trong URL chứ không `useState`? | Link chia sẻ được, F5 và nút Back giữ nguyên, một nguồn sự thật duy nhất |
| Vì sao ở đây được dùng `useEffect`? | `showModal()` / `close()` là API DOM ra ngoài React nên cần đồng bộ bằng effect; còn danh sách lọc và ảnh chọn đều dẫn xuất trong render |
| Điểm số lưu ở đâu? | Không lưu; `scoreOf(history)` tính từ ngăn xếp lịch sử, nên undo chỉ cần `pop` |
| Vì sao undo là LIFO? | Lần vuốt gần nhất phải được hoàn tác trước; ngăn xếp `push`/`pop` ở đầu mảng cuối |
| Mongoose 8 khác gì? | Không còn cờ `useNewUrlParser`/`useUnifiedTopology`; dùng `await mongoose.connect(uri)`; chuỗi kết nối lấy từ `process.env`, thiếu thì dừng ngay |
| Vì sao router nhận `models` làm tham số? | Test bằng model giả, không cần MongoDB thật |
| Zero-drift là gì? | Không cộng/trừ dần mỗi giây; luôn tính `deadline − (Date.now() + offset)` từ mốc tuyệt đối; tab ẩn bị trình duyệt làm chậm timer nên khi `visible` phải tính lại và đồng bộ với server |
| Vì sao có `offset` với server? | Đồng hồ máy khách có thể lệch; `offset = serverNow − (t0 + t1)/2` bù độ trễ mạng |

**Đề đột biến hay gặp (chỉ nhìn tài liệu, sửa trong 3 phút):** đổi ngưỡng vuốt từ 50px sang 80px (`classifyGesture`); thêm hành động `SUPERLIKE` +25 (chỉ thêm vào `scoreOf` và `DIRECTION_TO_ACTION`); đổi SLA 72h thành 24h (chỉ đổi `.env`); thêm bộ lọc `?q=` cho gallery bằng `useSearchParams`; thêm phím `Home` mở ảnh đầu tiên trong dialog.
