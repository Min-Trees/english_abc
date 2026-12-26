package com.abcenglish.util;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for AnswerMatcher - khóa cả 3 định dạng đáp án đang tồn tại trong DB
 * (chỉ số, chữ cái, nội dung) đều được chấm đúng với câu trả lời từ UI.
 */
class AnswerMatcherTest {

    private static final String OPTIONS = "[\"Morning\",\"Afternoon\",\"Evening\",\"Night\"]";

    @Test
    void indexKeyMatchesOptionText() {
        // DB lưu "1" (chỉ số), UI gửi "Afternoon"
        assertTrue(AnswerMatcher.matches("Afternoon", "1", OPTIONS));
    }

    @Test
    void letterKeyMatchesOptionText() {
        // DB lưu "D", UI gửi "Night"
        assertTrue(AnswerMatcher.matches("Night", "D", OPTIONS));
    }

    @Test
    void textKeyMatchesOptionText() {
        assertTrue(AnswerMatcher.matches("Evening", "Evening", OPTIONS));
    }

    @Test
    void indexKeyMatchesIndexAnswer() {
        assertTrue(AnswerMatcher.matches("2", "2", OPTIONS));
    }

    @Test
    void letterKeyMatchesIndexAnswer() {
        // UI gửi chỉ số "0", DB lưu "A"
        assertTrue(AnswerMatcher.matches("0", "A", OPTIONS));
    }

    @Test
    void wrongAnswerDoesNotMatch() {
        assertFalse(AnswerMatcher.matches("Morning", "D", OPTIONS));
        assertFalse(AnswerMatcher.matches("Night", "0", OPTIONS));
        assertFalse(AnswerMatcher.matches("Afternoon", "Evening", OPTIONS));
    }

    @Test
    void nullAndEmptyAreSafe() {
        assertFalse(AnswerMatcher.matches(null, "1", OPTIONS));
        assertFalse(AnswerMatcher.matches("Morning", null, OPTIONS));
        assertFalse(AnswerMatcher.matches("", "", OPTIONS));
        assertFalse(AnswerMatcher.matches("Morning", "1", (String) null));
        assertFalse(AnswerMatcher.matches(null, "1", List.of("Morning", "Afternoon")));
    }

    @Test
    void matchesAcceptsPreParsedOptionsList() {
        List<String> options = List.of("Morning", "Afternoon", "Evening", "Night");
        assertTrue(AnswerMatcher.matches("Afternoon", "1", options));
        assertTrue(AnswerMatcher.matches("1", "Afternoon", options));
        assertTrue(AnswerMatcher.matches("B", "Afternoon", options));
        assertFalse(AnswerMatcher.matches("Night", "1", options));
    }

    @Test
    void fallsBackToDirectComparisonWithoutOptions() {
        assertTrue(AnswerMatcher.matches("hello ", "Hello", (String) null));
        assertFalse(AnswerMatcher.matches("goodbye", "Hello", (String) null));
    }

    @Test
    void parseOptionsHandlesInvalidJson() {
        assertTrue(AnswerMatcher.parseOptions("not json").isEmpty());
        assertEquals(List.of("A", "B"), AnswerMatcher.parseOptions("[\"A\",\"B\"]"));
    }
}
