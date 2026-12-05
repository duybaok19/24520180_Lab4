# AI_FAILURE_AUDIT.md — Lab 4

Phan Lê Duy Bảo — 24520180
Web Application Development, Lab 4 (phần Exercise và Homework)

---

## Lỗi 1: Test của form viết sai (Task 2.1)

**Commit:** `test: add fail test for form validation`

**Prompt em dùng:**
```
Viết 2 file test Vitest + RTL (+ user-event), chưa có implement:
A) src/form/validate.test.js (unit, hàm thuần validateForm) ...
B) src/form/SimpleForm.test.jsx: (1) gõ email sai rồi blur -> có phần tử role="alert", input có
aria-invalid="true" và aria-describedby trùng id của phần tử lỗi; (2) label bấm vào thì focus
input tương ứng; (3) submit khi còn lỗi -> KHÔNG thấy <dl>; (4) điền hợp lệ rồi submit -> thấy
<dl> chứa đúng 3 cặp dt/dd. KHÔNG viết implementation. Chỉ trả về 2 file test.
```

**AI viết ra:**
```jsx
await user.click(screen.getByRole('button', { name: /submit/i }));
expect(screen.queryByRole('definition')).not.toBeInTheDocument();
expect(screen.getByRole('alert')).toBeInTheDocument();
const definitionList = screen.getByRole('definition');
expect(within(definitionList).getByText('Họ tên')).toBeInTheDocument();
```

**Sai ở đâu:**
- Nút trong form của em tên là "Gửi", không phải "submit", nên test không tìm thấy nút.
- Role `definition` là của thẻ `<dd>`, không phải `<dl>`. Có 3 thẻ `<dd>` nên `getByRole` sẽ báo lỗi tìm thấy nhiều phần tử.
- Khi submit mà để trống thì có 3 lỗi cùng lúc, dùng `getByRole('alert')` sẽ lỗi, phải dùng `getAllByRole`.
- Component `ShowData` render `Object.entries(data)` nên thẻ `<dt>` là `fullName`, `email`, `age`, không phải "Họ tên", "Email", "Tuổi".

**Em phát hiện bằng cách:** đọc lại từng dòng test và so với yêu cầu của task 2.3 trước khi commit. Lúc này test đang đỏ vì chưa có code, nên chạy `npm test` không cho biết test sai hay code thiếu. Sau khi sửa em dùng `grep -n "gửi\|querySelector('dl')\|getAllByRole('alert')\|fullName" src/form/SimpleForm.test.jsx` để kiểm tra lại, và sau commit C8 thì `npm test` xanh hết.

**Em sửa thành:**
```jsx
await user.click(screen.getByRole('button', { name: /gửi/i }));
expect(container.querySelector('dl')).toBeNull();
expect(screen.getAllByRole('alert')).toHaveLength(3);
const dl = container.querySelector('dl');
expect(within(dl).getByText('fullName')).toBeInTheDocument();
```

**Rút ra:** test đỏ chưa chắc là test đúng. Phải đọc test và so với yêu cầu, không tin kết quả đỏ.

---

## Lỗi 2: Test của hook dễ xanh nhầm (Task 3.1)

**Commit:** `test: add fail tests for forum api and hook`

**Prompt em dùng:**
```
src/forum/useForumMessages.test.jsx (Vitest, renderHook): mock global fetch bằng vi.stubGlobal sao cho
promise REJECT với DOMException('Aborted','AbortError') khi signal bị abort. Test: (1) đổi forum
'nasa' -> 'notNasa' khi request đầu chưa xong -> kết quả cuối là của 'notNasa'; (2) unmount khi đang
tải -> signal.aborted === true; (3) AbortError KHÔNG làm error khác null; (4) res.ok=false -> error
có nội dung. Chỉ trả về file test.
```

**AI viết ra:**
```jsx
// test (3)
rerender({ forum: 'notNasa' });
await waitFor(() => {
  expect(result.current.error).toBeNull();
});

// test (4)
expect(result.current.error).toEqual(
  expect.stringContaining('Unable to load messages')
);

// test (1)
expect(result.current.data).not.toEqual([
  expect.objectContaining({ text: 'Message from nasa' }),
]);
```

**Sai ở đâu:**
- Test (3): `waitFor` kiểm tra ngay lần đầu, lúc đó lỗi `AbortError` chưa kịp chạy vào `catch`, nên nếu hook ghi nhầm `AbortError` vào `error` thì test vẫn xanh.
- Test (4): bắt `error` phải đúng chữ trong body JSON của server, trong khi yêu cầu chỉ nói "nếu `!res.ok` thì ném Error". Hook viết đúng yêu cầu vẫn có thể đỏ.
- Test (1): dòng `not.toEqual` lúc nào cũng đúng, không chứng minh được gì.

**Em phát hiện bằng cách:** đọc từng test và tự hỏi "nếu hook sai thì test này có đỏ không?", rồi so với contract của task 3.3. Log lúc đó là `4 failed` với lỗi `useForumMessages is not a function`, vẫn là đỏ vì chưa có hook nên không thấy được lỗi trong test.

**Em sửa thành:**
```jsx
await act(async () => {
  rerender({ forum: 'notNasa' });
});
expect(result.current.error).toBeNull();

await waitFor(() => {
  expect(result.current.loading).toBe(false);
});
expect(typeof result.current.error).toBe('string');
expect(result.current.error.length).toBeGreaterThan(0);
```
Em cũng xóa dòng `not.toEqual` ở test (1). Sau khi có hook ở commit C11 thì cả 4 test xanh, tổng `20 passed (20)`.

---

## Lỗi 3: Code server bị ESLint báo 10 lỗi (Task 3.2)

**Commit lỗi:** `feat: express forum rest api`
**Commit sửa:** `chore: configure eslint for server and remove unused catch bindings`

**Prompt em dùng:** prompt task 3.2 trong `TASK_DECOMPOSITION_Exercises.md` (viết `db.js`, `app.js`, `server.js` trong thư mục `server/`, không hardcode origin và port).

**AI viết ra:**
```js
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
// ...
} catch (error) {          // 3 chỗ, biến error không dùng tới
  return res.status(500).json({ error: 'Failed to retrieve messages' });
}
app.use((err, req, res, next) => { ... });   // next không dùng tới
```

**Sai ở đâu:** test và server đều chạy được (`20 passed`), nhưng khi em chạy `npm run lint` thì báo **10 lỗi**:
- 6 lỗi `'process' is not defined`, vì ESLint đang coi thư mục `server/` là code chạy trên trình duyệt.
- 3 lỗi `'error' is defined but never used`.
- 1 lỗi `'next' is defined but never used`.

**Em phát hiện bằng cách:** chạy `npm run lint` sau khi dán code. Chạy test thôi thì không thấy lỗi này. Ảnh terminal kết thúc bằng `10 problems (10 errors, 0 warnings)`.

**Em sửa thành:**
```js
// eslint.config.js: thêm cấu hình riêng cho server
{
  files: ['server/**/*.js'],
  languageOptions: { globals: globals.node },
},

// app.js
} catch {
  ...
}
// Express nhận biết error handler qua đúng 4 tham số nên phải giữ `next`.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => { ... });
```
Sau khi sửa `npm run lint` không còn lỗi.

**Ghi chú thêm:** AI còn hướng dẫn chạy server bằng `node server.js`. Cách này không đọc file `.env`, nên `CLIENT_ORIGIN` bị `undefined` và `cors` cho phép mọi nguồn (`*`), làm test CORS mất ý nghĩa. Em đổi sang `npm run dev:server` (dùng `node --env-file=../.env`).

---

## Tóm tắt theo 3 nhóm của slide

**AI Code Failures:** lỗi 1 (test sai tên nút và sai assertion), lỗi 2 (test xanh nhầm), lỗi 3 (server vi phạm lint).

**Hallucinated APIs & Loops:** ở lỗi 1, AI đoán `getByRole('definition')` là role của `<dl>`, nhưng thực tế là role của `<dd>`. Em không gặp lỗi vòng lặp render do `useEffect`, vì phần form em không dùng `useEffect`.

**Engineering Verification:** những thứ em đã chạy để kiểm tra:
- `npm test` và `npm run test:server`
- `npm run lint`
- `grep -rn "useEffect\|<div" src/form src/people` (kết quả 0)
- `curl -i` để thử 200, 404, 400 và header CORS
- React DevTools Profiler: gõ 1 phím chỉ có 1 commit (commit thứ hai là do ô input mất focus khi bấm Stop)
- Network của Chrome: request bị `(canceled)` khi đổi kênh nhanh, `(failed)` khi tắt server, 400 khi gửi thiếu tên

---

# Phần Homework

Em làm HW1 (Photo Gallery) và HW2 (Card-Swipe Deck). HW3 em chưa thực hiện.

## Lỗi 4: Trang gallery chỉ đạt SEO 83 trên Lighthouse (HW1)

**Commit sửa:** `fix: add meta description and robots.txt for lighthouse`

**AI viết ra:** trang `index.html` và cấu hình gallery của AI không có `<meta name="description">` và không có `robots.txt` hợp lệ.

**Sai ở đâu:** test và lint đều xanh, nhưng Lighthouse (chạy trên `npm run build && npm run preview`) báo SEO **83** và Best Practices **96** cho `/gallery`, trong khi `/people` đạt 100 ở SEO.

**Em phát hiện bằng cách:** chạy Lighthouse ở chế độ ẩn danh và đọc mục chi tiết SEO/Best Practices.

**Em sửa thành:** thêm meta description, thêm `public/robots.txt`, đo lại.

## Lỗi 5: Test gallery của AI có assertion sai và thiếu (HW1)

**Commit:** `test: add fail tests for photo gallery deep links` (bản em đã sửa trước khi commit)

**AI viết ra:** các assertion kiểu `expect(null).not.toHaveAttribute(...)`, kiểm tra URL bằng chuỗi con thay vì so khớp chính xác `?category=city`, và dựa vào việc jsdom tự xử lý `<form method="dialog">`.

**Sai ở đâu:**
- Truy vấn `dialog` trả về `null` nên `.not.toHaveAttribute` ném lỗi thay vì kiểm tra gì cả.
- So chuỗi con làm test xanh dù URL sai tham số.
- jsdom bỏ qua `method="dialog"` nên nút đóng không thực sự đóng dialog trong test.
- Khi mở ảnh, test không kiểm tra category còn nguyên trong URL.

**Em phát hiện bằng cách:** đọc test đối chiếu với contract deep link, và `npm test` báo 3 test đỏ ở bước implement (`3 failed | 25 passed`).

**Em sửa thành:** viết helper `renderAt`, `getSearch`, `getOpenDialog` (`document.querySelector('dialog[open]')`), đóng dialog bằng `act(() => dialog.close())`, so khớp chính xác `?category=city`.

## Lỗi 6: Test swipeLogic dùng `id` trong khi MongoDB dùng `_id` (HW2)

**Commit:** `test: add fail tests for swipe state logic` (bản em đã sửa trước khi commit)

**AI viết ra:** hồ sơ mẫu trong test có `id: 'p1'` và `remainingDeck` lọc theo `profile.id`.

**Sai ở đâu:** dữ liệu thật từ Atlas có `_id`. Nếu giữ test này thì code lọc thẻ theo `id` sẽ hiển thị lại thẻ đã swipe khi nối với server thật, nhưng test vẫn xanh.

**Em phát hiện bằng cách:** so contract dữ liệu với kết quả `curl localhost:3001/api/profiles` (có `_id`).

**Em sửa thành:** đổi toàn bộ fixture sang `_id`, `remainingDeck` lọc theo `profile._id`.

## Lỗi 7: Model giả trong test API cho phép client ghi đè `createdAt` (HW2)

**Commit:** `test: add fail tests for swipe api` (bản em đã sửa trước khi commit)

**AI viết ra:** hàm `create` của model giả là `{ ...doc, _id, createdAt }`, nên giá trị `createdAt` do client gửi lên ghi đè giá trị hệ thống.

**Sai ở đâu:** test không phát hiện được lỗi mass assignment, vì model giả cư xử khác Mongoose thật. Ngoài ra thiếu test cho `profileId` dài 12 ký tự (hợp lệ với `mongoose.isValidObjectId` nhưng không phải ObjectId 24 hex) và `profileId` là object.

**Em phát hiện bằng cách:** đọc model giả và tự hỏi "client gửi `createdAt` thì server có bỏ qua không?".

**Em sửa thành:** đổi thứ tự thành `{ _id: nextId(), createdAt: new Date(), ...doc }`, dùng regex `/^[0-9a-fA-F]{24}$/` thay cho `isValidObjectId`, và thêm 2 test cho 12 ký tự và object.

## Lỗi 8: AI viết lại `server/app.js` làm mất các sửa lint trước đó (HW2)

**Commit:** `feat: mongoose models and swipe api`

**AI viết ra:** bản `app.js` viết lại hoàn toàn: thêm một 404 handler (bản gốc không có), đổi vị trí error handler, và dùng lại `catch (error)` không dùng tới, bỏ dòng `eslint-disable-next-line` cho tham số `next`.

**Sai ở đâu:** làm lại đúng 4 lỗi lint đã sửa ở Lỗi 3 (`npm run lint` báo lỗi), và xáo trộn thứ tự middleware.

**Em phát hiện bằng cách:** `git diff server/app.js` và `npm run lint`.

**Em sửa thành:** `git checkout server/app.js` để lấy lại bản gốc, thêm đúng phần cần (`swipeSlot` và `mountSwipeRoutes`) trước error handler, đổi `catch (error)` thành `catch {` ở `swipeRoutes.js`.

## Lỗi 9: Test SwipeDeck assertion đồng bộ cho state bất đồng bộ và ràng buộc quá mức (HW2)

**Commit:** `test: add fail tests for swipe deck` (bản em đã sửa trước khi commit)

**AI viết ra:** sau `pointerSwipe(...)` và `user.click(...)` kiểm tra ngay `Ben` và điểm 10 (không `waitFor`), trong khi swipe chỉ đổi state sau khi POST xong; `getByText('Ben')` thay vì kiểm tra thẻ hiện tại; ép `signal: expect.any(AbortSignal)` và chuỗi lỗi `'Failed to create swipe'`; `getByText('21')`; biến `url` không dùng; LIFO chỉ đếm số DELETE, không kiểm tra thứ tự id.

**Sai ở đâu:** test đỏ oan với code đúng, và nhiều test xanh nhầm với code sai (thẻ xếp chồng vẫn qua `getByText`).

**Em phát hiện bằng cách:** đọc test đối chiếu contract trước khi commit.

**Em sửa thành:** dùng `waitFor`, đúng một `role="article"` là thẻ hiện tại, kiểm tra id DELETE theo thứ tự, thêm test kéo trái/lên, DELETE lỗi, lỗi tải, lịch sử từ server.

## Lỗi 10: `touch-action: pan-y` làm hỏng vuốt lên trên màn cảm ứng (HW2)

**Commit:** `feat: implement swipe deck` (sửa trước khi commit)

**AI viết ra:** `.swipe-card { touch-action: pan-y; }` cùng handler `onPointerCancel` hủy gesture.

**Sai ở đâu:** với `pan-y` trình duyệt giành quyền cuộn khi kéo dọc và bắn `pointercancel`, nên gesture vuốt lên (PASS) không chạy trên điện thoại. jsdom không mô phỏng được nên test vẫn xanh.

**Em phát hiện bằng cách:** đọc CSS khi review, không do test.

**Em sửa thành:** `touch-action: none`.

## Lỗi 11: Tải hồ sơ lỗi vẫn hiện "Hết thẻ" (HW2)

**Commit test đỏ:** `test: load failure must not show empty deck`
**Commit sửa:** `fix: do not show empty deck when loading fails`

**AI viết ra:** nhánh cuối của `SwipeDeck` luôn render "Hết thẻ" khi `currentProfile` là `null`, kể cả khi GET `/api/profiles` thất bại.

**Sai ở đâu:** người dùng hiểu nhầm là đã xem hết hồ sơ trong khi thực ra chưa tải được. Test ban đầu không bắt vì chỉ kiểm tra có `role="alert"` và không có `article`.

**Em phát hiện bằng cách:** đọc code đối chiếu hành vi khi lỗi.

**Em sửa thành:** thêm assertion vào test (đỏ), rồi thêm state `loaded` chỉ `true` khi tải thành công (xanh).

## Tóm tắt Homework theo 3 nhóm của slide

**AI Code Failures:** lỗi 4 (SEO), 12 (đường dẫn make-gallery), 8 (viết lại `app.js` làm hỏng lint), 10 (`touch-action`), 11 (hiện "Hết thẻ" khi lỗi).

**Test không đáng tin:** lỗi 5, 6, 7, 9.

**Engineering Verification:** `npm test`, `npm run test:server`, `npm run lint`, `curl -i` kiểm tra `/api/profiles`, POST `profileId` sai (400), GET `/api/swipes`; `git ls-files .env` và `git grep "mongodb+srv"` (rỗng); Lighthouse trên bản build.

## Lỗi 12: Script tạo ảnh gallery ghép đường dẫn sai từ `URL.pathname` (HW1)

**Commit sửa:** `fix: resolve gallery output path with file url`

**AI viết ra:**
```js
import { join } from 'node:path';
const outputDir = new URL('../public/gallery/', import.meta.url);
writeFileSync(join(outputDir.pathname, `${id}.svg`), svg);
```

**Sai ở đâu:** `URL.pathname` giữ nguyên ký tự mã hóa phần trăm (ví dụ khoảng trắng thành `%20`) và trên Windows có dạng `/C:/...`, nên đường dẫn ghi file sai. Script chạy trên máy em chưa lỗi nhưng không an toàn khi thư mục có khoảng trắng hoặc ký tự đặc biệt.

**Em phát hiện bằng cách:** đọc script khi review, không do test (script không có test).

**Em sửa thành:**
```js
writeFileSync(new URL(`${id}.svg`, outputDir), svg);
```
và bỏ import `join`.
