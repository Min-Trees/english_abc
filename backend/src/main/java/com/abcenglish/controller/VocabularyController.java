package com.abcenglish.controller;

import com.abcenglish.dto.ApiResponse;
import com.abcenglish.dto.VocabDTO;
import com.abcenglish.service.VocabularyService;
import com.abcenglish.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vocabulary")
@CrossOrigin(origins = "*")
public class VocabularyController {

    private final VocabularyService vocabularyService;
    private final JwtService jwtService;

    public VocabularyController(VocabularyService vocabularyService, JwtService jwtService) {
        this.vocabularyService = vocabularyService;
        this.jwtService = jwtService;
    }

    @GetMapping
    public ResponseEntity<List<VocabDTO>> getAllVocabulary(
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String category
    ) {
        if (level != null || category != null) {
            return ResponseEntity.ok(vocabularyService.filterVocabulary(level, category));
        }
        return ResponseEntity.ok(vocabularyService.getAllVocabulary());
    }

    /**
     * Danh sách từ vựng (alias cho frontend).
     * Hỗ trợ lọc theo level / category / từ khoá và phân trang.
     */
    @GetMapping("/words")
    public ResponseEntity<List<VocabDTO>> getWords(
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q
    ) {
        if (q != null && !q.isBlank()) {
            return ResponseEntity.ok(vocabularyService.searchVocabulary(q, level, category));
        }
        if (level != null || category != null) {
            return ResponseEntity.ok(vocabularyService.filterVocabulary(level, category));
        }
        return ResponseEntity.ok(vocabularyService.getAllVocabulary());
    }

    /**
     * Danh sach chu de (category) dang co trong DB kem so luong tu.
     * Frontend dung de dung dropdown loc dong.
     */
    @GetMapping("/categories")
    public ResponseEntity<List<java.util.Map<String, Object>>> getCategories() {
        return ResponseEntity.ok(vocabularyService.getCategoryList());
    }

    @PostMapping
    public ResponseEntity<ApiResponse<VocabDTO>> addVocabulary(
            @RequestBody VocabDTO dto,
            HttpServletRequest request
    ) {
        Long userId = jwtService.extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        // Đánh dấu là từ do user tự tạo
        dto.setCreatedBy(userId);
        VocabDTO saved = vocabularyService.addVocabulary(dto);
        return ResponseEntity.ok(ApiResponse.ok(saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<VocabDTO>> updateVocabulary(
            @PathVariable Long id,
            @RequestBody VocabDTO dto,
            HttpServletRequest request
    ) {
        Long userId = jwtService.extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        VocabDTO updated = vocabularyService.updateVocabulary(id, dto);
        if (updated == null) {
            return ResponseEntity.status(404).body(ApiResponse.error("Vocabulary not found"));
        }
        return ResponseEntity.ok(ApiResponse.ok(updated));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<VocabDTO>> patchVocabulary(
            @PathVariable Long id,
            @RequestBody VocabDTO dto,
            HttpServletRequest request
    ) {
        Long userId = jwtService.extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        VocabDTO updated = vocabularyService.patchVocabulary(id, dto, userId);
        if (updated == null) {
            return ResponseEntity.status(403).body(ApiResponse.error("You can only edit your own words"));
        }
        return ResponseEntity.ok(ApiResponse.ok(updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteVocabulary(
            @PathVariable Long id,
            HttpServletRequest request
    ) {
        Long userId = jwtService.extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        vocabularyService.deleteVocabulary(id);
        return ResponseEntity.ok(ApiResponse.ok("Vocabulary deleted", null));
    }

    @DeleteMapping("/my/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteOwnVocabulary(
            @PathVariable Long id,
            HttpServletRequest request
    ) {
        Long userId = jwtService.extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        boolean deleted = vocabularyService.deleteOwnVocabulary(id, userId);
        if (!deleted) {
            return ResponseEntity.status(403).body(ApiResponse.error("You can only delete your own words"));
        }
        return ResponseEntity.ok(ApiResponse.ok("Vocabulary deleted", null));
    }

    // ── Search / Stats / Flashcards / Review / Quiz ─────────────────────

    /**
     * Tìm kiếm từ vựng.
     */
    @GetMapping("/search")
    public ResponseEntity<List<VocabDTO>> searchVocabulary(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String category
    ) {
        return ResponseEntity.ok(vocabularyService.searchVocabulary(q, level, category));
    }

    /**
     * Thống kê từ vựng của người dùng hiện tại.
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats(HttpServletRequest request) {
        Long userId = jwtService.extractUserId(request);
        return ResponseEntity.ok(vocabularyService.getStats(userId));
    }

    /**
     * Flashcards từ các từ đã lưu.
     */
    @GetMapping("/flashcards")
    public ResponseEntity<List<Map<String, Object>>> getFlashcards(HttpServletRequest request) {
        Long userId = jwtService.extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(List.of());
        }
        return ResponseEntity.ok(vocabularyService.getFlashcards(userId));
    }

    /**
     * Thêm từ vào danh sách học của người dùng.
     */
    @PostMapping("/learn/{vocabularyId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addToLearning(
            @PathVariable Long vocabularyId,
            HttpServletRequest request
    ) {
        Long userId = jwtService.extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        boolean added = vocabularyService.saveWord(userId, vocabularyId);
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("added", added);
        data.put("vocabularyId", vocabularyId);
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    /**
     * Ôn tập từ vựng theo thuật toán lặp lại ngắt quãng (SRS).
     */
    @PostMapping("/review")
    public ResponseEntity<ApiResponse<Map<String, Object>>> reviewWord(
            @RequestBody Map<String, Object> body,
            HttpServletRequest request
    ) {
        Long userId = jwtService.extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        try {
            return ResponseEntity.ok(ApiResponse.ok(vocabularyService.reviewWord(userId, body)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(404).body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Sinh bài trắc nghiệm từ vựng.
     */
    @PostMapping("/quiz")
    public ResponseEntity<ApiResponse<Map<String, Object>>> quiz(
            @RequestBody(required = false) Map<String, Object> body,
            HttpServletRequest request
    ) {
        Long userId = jwtService.extractUserId(request);
        return ResponseEntity.ok(ApiResponse.ok(vocabularyService.generateQuiz(userId, body == null ? Map.of() : body)));
    }
}
