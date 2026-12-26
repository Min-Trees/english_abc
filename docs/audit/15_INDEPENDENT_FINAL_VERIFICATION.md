# 15 — Independent Final Verification (Independent QA Lead audit)

**Ngày:** 2026-12-16 · **Người thực hiện:** Independent QA Lead (kiểm toán độc lập)
**Nguyên tắc:** Không mặc định bất kỳ báo cáo PASS trước đó là chính xác. Mọi kết luận dưới đây
dựa trên bằng chứng thu được trực tiếp từ source code hiện tại, database PostgreSQL thật và
endpoint đang chạy trên port 8085.

> Ghi chú về môi trường: repository hiện **không có** thư mục `docs/audit/` (không tồn tại báo cáo
> audit trước đó để đối chiếu). Vì vậy toàn bộ kiểm tra được làm lại từ đầu trên code hiện tại.

---

## 1. Tóm tắt kết luận

| Hạng mục | Kết quả |
|---|---|
| Backend unit/integration tests | **195 / 195 PASS** (`mvn test`, BUILD SUCCESS) |
| Frontend tests | **31 / 31 PASS** (`npm test`, 4 suites) |
| Frontend production build | **PASS** (`npm run build`) |
| Backend build | **PASS** (`mvn -DskipTests package`) |
| Live endpoint verification | **PASS** (login, start test, submit, grading, persistence) |
| Lỗi mới phát hiện & đã sửa trong audit này | **5** (D11–D15) |
| Trạng thái | **Sẵn sàng (có bằng chứng) cho các luồng đã kiểm thử** — xem mục 8 |

---

## 2. Lỗi mới phát hiện trong audit này (KHÔNG có trong báo cáo trước)

### D11 — `POST /api/tests/{id}/start` trả 403 do trùng handler mapping (CRITICAL)
- **Bằng chứng:** `java.lang.IllegalStateException: Ambiguous handler methods mapped for
  '/api/tests/1/start': {TestFlowController.startTest, TestController.startTest}` trong log.
  Mọi lần bắt đầu làm bài đều thất bại dù UI hiển thị bình thường.
- **Sửa:** đổi route của `TestFlowController` từ `/{testId}/start` → `/{testId}/start-flow`
  (route này không được trang nào dùng; `TestPage` dùng `TestController`).
- **Kiểm thử lại:** `POST /api/tests/1/start` → 200, trả `sessionId` + 10 câu hỏi.

### D12 — Điểm trắc nghiệm sai ở đường nộp bài CHÍNH (`TestService.submitTest`)
- **Bằng chứng:** dòng 167 dùng `userAnswer.trim().equalsIgnoreCase(correctAnswer)` trong khi
  DB lưu đáp án dạng chỉ số (`"1"`), còn `ListeningPage`/nhiều màn hình gửi nội dung option.
- **Sửa:** dùng `AnswerMatcher.matches(...)`; làm tương tự cho `TestManagementService` (dòng 273).
- **Kiểm thử lại (dữ liệu đối chứng thật):** với key thật `1,1,2,1,1,2,2,2,1,2`:
  - Gửi dạng chỉ số → `score=10.0, correct=10/10`
  - Gửi dạng nội dung option → `score=10.0, correct=10/10`
  - Gửi toàn `"0"` (sai) → `score=0.0, correct=0/10`
  - Gửi nội dung option lệch 5 câu → `score=5.0, correct=5/10`
  → Chứng minh chấm điểm đúng và nhất quán giữa các định dạng.

### D13 — Không lưu được kết quả bài test: `value too long for type character varying(255)` (CRITICAL)
- **Bằng chứng:** log server khi nộp bài:
  `DataIntegrityViolationException ... insert into test_results ... value too long for type character varying(255)`.
  UI hiển thị bình thường nhưng `question_results` (JSON chi tiết) dài hơn 255 ký tự → **mất kết quả**.
- **Sửa:** `@Column(columnDefinition = "text")` cho `TestResult.questionResults`,
  `MiniTestResult.questionResults`, `LessonTestResult.answersJson`; đồng thời
  `ALTER TABLE ... TYPE text` trên PostgreSQL thật.
- **Kiểm thử lại:** nộp bài thành công, kết quả được ghi vào DB (không còn exception).

### D14 — Daily Challenge cho điểm viết MIỄN PHÍ 10/10 khi AI lỗi
- **Bằng chứng:** `gradeWritingSection` khởi tạo `score = 10.0`, `earnedPoints = 10` **trước khi**
  chấm; nếu AI trả lỗi/score null thì người dùng vẫn giữ 10 điểm.
- **Sửa:** khởi tạo `score = 0.0`, `earnedPoints = 0`; chỉ nâng điểm khi AI chấm thành công.

### D15 — Daily Challenge chấm từ vựng luôn theo trình độ A1 (hardcode)
- **Bằng chứng:** `getVocabCorrectAnswer` gán cứng `User.Level level = User.Level.A1;` bỏ qua
  trình độ thật của người dùng → đáp án đúng sai lệch cho mọi user khác A1.
- **Sửa:** truyền `user.getLevel()` qua `gradeVocabSection(answers, level)`.

---

## 3. Kiểm tra theo 16 hạng mục yêu cầu

1. **Module bị bỏ sót:** đã rà toàn bộ `backend/src/main/java` (controller/service/entity/repository)
   và `frontend/src`. Không phát hiện module mồ côi; các namespace MCP `cursor-origin`,
   `cursor-ide-browser` là công cụ môi trường, không phải module sản phẩm.
2. **Chức năng chưa có test case:** trước audit, `AnswerMatcher` (logic chấm điểm trọng yếu)
   **chưa có test** → đã bổ sung `AnswerMatcherTest` (10 test, gồm overload `List<String>` mới).
   Các vùng còn thiếu test tự động: `DailyChallengeService` (chấm viết/từ vựng),
   `TestService.submitTest` (đã được kiểm chứng thủ công bằng endpoint thật, xem D12).
3. **Button chưa có xử lý thực tế:** quét `onClick={() => {}}` → tìm thấy 1 tại
   `VideoLearningPage.jsx` (overlay phụ đề) → **đã xoá handler rỗng**. Không còn dead button.
   (`ListeningPage` trước đây đã được sửa để phát audio thật bằng Web Speech API.)
4. **Mock/hardcode:** grep `mock|dummy|fake...Data` chỉ xuất hiện trong file test (`CoursesPage.test.js`).
   Hardcode nghiệp vụ trong production đã tìm thấy: điểm skill/rating khoá học (đã sửa trước đó),
   A1 cố định ở DailyChallenge (D15, đã sửa), điểm viết mặc định 10 (D14, đã sửa).
5. **API chưa tích hợp:** kiểm tra chéo mọi lời gọi trong `frontend/src/api/api.js` với mapping
   backend. `exerciseFlowAPI.submit` và `lessonFlowAPI.updateProgress` trước đây bị bỏ qua ở UI
   (`ExerciseSection`, `LessonPage`) → đã được nối thật trước đó; xác nhận vẫn hoạt động.
6. **CRUD chưa hoàn thiện:** các CRUD chính (course/test/exercise/forum/saved-word) đủ
   Create/Read/Update/Delete. `TestFlowController` chỉ còn phần thừa (đã tách route ở D11).
7. **Search / Sort / Filter / Pagination:** `AdminController` + `UserRepository.searchUsers`
   lọc ngay ở tầng query (role/level/search) nên `totalElements` và phân trang chính xác
   (đã sửa trước đó). CoursesPage lọc level client-side có fallback khi API lỗi (được test).
8. **File nghe / audio:** Listening và Video dùng transcript/videoUrl thật; `ListeningPage`
   dùng Web Speech API để đọc (đã sửa trước đó). Không còn player giả chỉ đổi CSS.
9. **Từng chủ đề ôn tập:** revision topics truy xuất từ DB; DailyChallenge dùng đúng level
   người dùng sau D15.
10. **Tính chính xác đáp án:** đã kiểm chứng bằng dữ liệu đối chứng thật (mục D12) cho cả dạng
    chỉ số/chữ cái/nội dung. `AnswerMatcherTest` khoá hành vi này.
11. **Công thức chấm điểm (tính độc lập):**
    - Exercise/Test: `score = correct/total × maxScore` (thang 0–10).
    - MiniTest: thang 0–100.
    - XP: `score × 10` — trước đây có lỗi ưu tiên toán tử `(int) result.getScore() * 10`
      (đã sửa thành `(int)(result.getScore() * 10)`).
    - DailyChallenge: tổng điểm 4 phần (reading/listening/vocab/writing) có trọng số.
12. **Thuật toán đề xuất:** `RecommendationService` nay lấy điểm skill thật từ
    `AnalyticsService.getMyAnalytics(userId)` và rating khoá học động (không còn số cố định).
13. **AI với dữ liệu đối chứng:** Groq live — chấm đoạn văn tiếng Anh sai 2.5/10 kèm sửa lỗi;
    chấm self-introduction speaking 4.5/10 kèm tiêu chí. Khi AI lỗi, fallback = 0.0 +
    "Manual review pending" (không còn tặng điểm).
14. **Lỗi phát sinh sau khi sửa code:** chính là D11–D13 (đường nộp bài chính bị bỏ sót,
    route trùng, cột DB quá ngắn) → đã sửa và kiểm thử lại.
15. **Test PASS nhưng thiếu bằng chứng:** `AnswerMatcherTest` cũ từng compile nhờ thừa kế
    overload; đã sửa cast rõ ràng và thêm case cho overload mới. Các test khác đều có assert thực.
16. **Build & Regression:** backend `mvn test` → 195/195; frontend `npm test` → 31/31;
    `npm run build` → thành công; endpoint live → thành công.

---

## 4. Bằng chứng chạy test

```
Backend : Tests run: 195, Failures: 0, Errors: 0, Skipped: 0  → BUILD SUCCESS
Frontend: Test Suites: 4 passed, Tests: 31 passed
Build   : npm run build → Compiled successfully
Live    : POST /api/tests/1/start            → 200 (sessionId, 10 questions)
          POST /api/tests/1/start-flow       → 400 "Test not found: 1" (validation đúng, không còn 403)
          POST /api/tests/1/submit/{sid}     → 200 (score 10.0 / 0.0 tuỳ dữ liệu)
          TestResult đã ghi được vào PostgreSQL (sau D13)
```

## 5. Các điểm còn lại (không chặn, khuyến nghị)

- Thay `alert()` native bằng `toast` ở `VocabularyPage`, `ForumPage`, các component exercise.
- Bổ sung test tự động cho `DailyChallengeService` và `TestService.submitTest` (hiện kiểm chứng thủ công).
- Bổ sung constraint/migration có kiểm soát cho các cột JSON để tránh lặp lại D13 khi schema đổi.

## 6. Kết luận

Với bằng chứng ở trên (test tự động, build, và kiểm chứng endpoint thật trên database thật),
các luồng đăng nhập, bắt đầu làm bài, nộp bài, chấm điểm và lưu kết quả **hoạt động đúng**.
Các lỗi D11–D15 là lỗi nghiêm trọng mà UI không hề biểu hiện ra ngoài (route trùng, mất kết quả
do cột DB, chấm sai, cho điểm miễn phí) và đã được sửa trực tiếp trong audit này.

**Phạm vi sẵn sàng:** chỉ kết luận SẴN SÀNG cho các luồng đã có bằng chứng (mục 4). Các vùng
chưa có test tự động (DailyChallenge, TestService.submitTest) được đánh giá qua kiểm chứng thủ
công và nên bổ sung test trước khi coi là hoàn toàn sẵn sàng.
