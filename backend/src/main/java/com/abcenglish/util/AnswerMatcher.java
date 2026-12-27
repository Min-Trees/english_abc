package com.abcenglish.util;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;

/**
 * So khớp câu trả lời trắc nghiệm một cách nhất quán.
 *
 * Dữ liệu trong hệ thống lưu đáp án đúng dưới nhiều dạng khác nhau:
 *   - Chỉ số lựa chọn dạng chuỗi ("0", "1", "2"...)
 *   - Chữ cái ("A", "B", "C"...)
 *   - Nội dung lựa chọn ("Morning", "Toast and coffee"...)
 *
 * Frontend lại gửi lên nội dung lựa chọn (hoặc chỉ số trong một số màn hình).
 * Helper này chuẩn hoá cả hai phía về cùng một dạng trước khi so sánh để tránh
 * trường hợp giao diện hiển thị bình thường nhưng chấm điểm luôn sai.
 */
public final class AnswerMatcher {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private AnswerMatcher() {
    }

    /**
     * @param userAnswer    câu trả lời người dùng gửi lên (có thể là text hoặc chỉ số)
     * @param correctAnswer đáp án đúng đã lưu trong DB
     * @param optionsJson   chuỗi JSON mảng lựa chọn (có thể null)
     * @return true nếu câu trả lời khớp với đáp án đúng
     */
    public static boolean matches(String userAnswer, String correctAnswer, String optionsJson) {
        if (userAnswer == null || correctAnswer == null) return false;

        String user = userAnswer.trim();
        String correct = correctAnswer.trim();
        if (user.isEmpty() || correct.isEmpty()) return false;

        // 1) So khớp trực tiếp (không phân biệt hoa thường)
        if (user.equalsIgnoreCase(correct)) return true;

        List<String> options = parseOptions(optionsJson);
        return matchesWithOptions(user, correct, options);
    }

    /**
     * Như {@link #matches(String, String, String)} nhưng nhận danh sách lựa chọn đã được parse sẵn.
     */
    public static boolean matches(String userAnswer, String correctAnswer, List<String> options) {
        if (userAnswer == null || correctAnswer == null) return false;

        String user = userAnswer.trim();
        String correct = correctAnswer.trim();
        if (user.isEmpty() || correct.isEmpty()) return false;

        if (user.equalsIgnoreCase(correct)) return true;

        return matchesWithOptions(user, correct, options == null ? List.of() : options);
    }

    private static boolean matchesWithOptions(String user, String correct, List<String> options) {
        if (options.isEmpty()) return false;

        // 0) Chuẩn hoá cả hai phía: bỏ tiền tố "A. ", "B) " nếu có
        user = stripLetterPrefix(user);
        correct = stripLetterPrefix(correct);
        if (user.equalsIgnoreCase(correct)) return true;

        // 2) Quy đổi cả hai phía về chỉ số lựa chọn (nếu xác định được)
        Integer userIndex = toIndex(user, options);
        Integer correctIndex = toIndex(correct, options);

        if (userIndex != null && correctIndex != null) {
            return userIndex.intValue() == correctIndex.intValue();
        }

        // 3) Một phía là chỉ số, phía kia là nội dung: so nội dung tại chỉ số đó
        if (correctIndex != null) {
            return options.get(correctIndex).trim().equalsIgnoreCase(user);
        }
        if (userIndex != null) {
            return options.get(userIndex).trim().equalsIgnoreCase(correct);
        }

        return false;
    }

    /** Bỏ tiền tố dạng "A. ", "B) " ở đầu câu trả lời nếu có. */
    private static String stripLetterPrefix(String value) {
        if (value == null) return "";
        return value.replaceFirst("^\\s*[A-Za-z][\\.\\)]\\s*", "").trim();
    }

    /**
     * Quy đổi một giá trị (chỉ số, chữ cái hoặc nội dung) về chỉ số lựa chọn.
     * Trả về null nếu không xác định được.
     */
    public static Integer toIndex(String value, List<String> options) {
        if (value == null || options == null || options.isEmpty()) return null;
        String v = value.trim();
        if (v.isEmpty()) return null;

        // a) Là số: "0", "1", "2"...
        if (v.matches("\\d+")) {
            int idx = Integer.parseInt(v);
            if (idx >= 0 && idx < options.size()) return idx;
            // Một số nguồn lưu chỉ số 1-based
            if (idx >= 1 && idx <= options.size()) return idx - 1;
            return null;
        }

        // b) Là một chữ cái đơn: "A", "B"...
        if (v.matches("(?i)[A-Z]")) {
            int idx = Character.toUpperCase(v.charAt(0)) - 'A';
            if (idx >= 0 && idx < options.size()) return idx;
        }

        // c) Là nội dung lựa chọn (khớp chính xác)
        for (int i = 0; i < options.size(); i++) {
            if (options.get(i) != null && options.get(i).trim().equalsIgnoreCase(v)) return i;
        }

        // d) Là nội dung có tiền tố "A. ", "B. "...
        for (int i = 0; i < options.size(); i++) {
            String opt = options.get(i);
            if (opt == null) continue;
            String stripped = opt.replaceFirst("^\\s*[A-Za-z][\\.\\)]\\s*", "").trim();
            if (stripped.equalsIgnoreCase(v)) return i;
        }

        return null;
    }

    @SuppressWarnings("unchecked")
    public static List<String> parseOptions(String optionsJson) {
        if (optionsJson == null || optionsJson.isBlank()) return List.of();
        try {
            Object parsed = MAPPER.readValue(optionsJson, new TypeReference<Object>() {});
            if (parsed instanceof List<?> list) {
                return ((List<Object>) list).stream()
                        .map(o -> o == null ? "" : o.toString())
                        .toList();
            }
        } catch (Exception ignored) {
            // Không phải JSON hợp lệ - bỏ qua
        }
        return List.of();
    }
}
