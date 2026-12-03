package com.abcenglish.service;

import com.abcenglish.dto.VocabDTO;
import com.abcenglish.entity.User;
import com.abcenglish.entity.VocabularyWord;
import com.abcenglish.entity.SavedWord;
import com.abcenglish.repository.VocabularyRepository;
import com.abcenglish.repository.SavedWordRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class VocabularyService {

    private final VocabularyRepository vocabRepository;
    private final SavedWordRepository savedWordRepository;

    public VocabularyService(VocabularyRepository vocabRepository,
                             SavedWordRepository savedWordRepository) {
        this.vocabRepository = vocabRepository;
        this.savedWordRepository = savedWordRepository;
    }

    public List<VocabDTO> getAllVocabulary() {
        List<VocabularyWord> words = vocabRepository.findAll();
        List<VocabDTO> result = new ArrayList<VocabDTO>();
        for (VocabularyWord w : words) {
            result.add(VocabDTO.fromEntity(w));
        }
        return result;
    }

    public List<VocabDTO> getVocabularyByLevel(String level) {
        try {
            User.Level lvl = User.Level.valueOf(level.toUpperCase());
            List<VocabularyWord> words = vocabRepository.findByLevel(lvl);
            List<VocabDTO> result = new ArrayList<VocabDTO>();
            for (VocabularyWord w : words) {
                result.add(VocabDTO.fromEntity(w));
            }
            return result;
        } catch (Exception e) {
            return new ArrayList<VocabDTO>();
        }
    }

    public List<VocabDTO> getVocabularyByCategory(String category) {
        List<VocabDTO> result = new ArrayList<VocabDTO>();
        for (VocabularyWord w : vocabRepository.findAll()) {
            if (category == null || category.isBlank()
                    || (w.getCategory() != null
                        && w.getCategory().toLowerCase().contains(category.trim().toLowerCase()))) {
                result.add(VocabDTO.fromEntity(w));
            }
        }
        return result;
    }

    /**
     * Lọc từ vựng theo level VÀ category đồng thời.
     * Khớp category một phần (contains, không phân biệt hoa thường) vì dữ liệu
     * nguồn mở dùng nhiều tên chủ đề ("Daily routines", "Collocations - Travel",
     * "Lexicon A1 - Daily", ...).
     */
    public List<VocabDTO> filterVocabulary(String level, String category) {
        String lvl = level == null || level.isBlank() ? null : level.trim().toUpperCase();
        String cat = category == null || category.isBlank()
                ? null : category.trim().toLowerCase();

        List<VocabDTO> result = new ArrayList<VocabDTO>();
        for (VocabularyWord w : vocabRepository.findAll()) {
            if (lvl != null && (w.getLevel() == null || !w.getLevel().name().equals(lvl))) {
                continue;
            }
            if (cat != null && (w.getCategory() == null
                    || !w.getCategory().toLowerCase().contains(cat))) {
                continue;
            }
            result.add(VocabDTO.fromEntity(w));
        }
        return result;
    }

    /**
     * Danh sách chủ đề (category) đang có trong DB, kèm số lượng từ.
     * Frontend dùng để dựng dropdown lọc động.
     */
    public List<java.util.Map<String, Object>> getCategoryList() {
        java.util.Map<String, Integer> counts = new java.util.TreeMap<>();
        for (VocabularyWord w : vocabRepository.findAll()) {
            if (w.getCategory() != null && !w.getCategory().isBlank()) {
                counts.merge(w.getCategory(), 1, Integer::sum);
            }
        }
        List<java.util.Map<String, Object>> list = new ArrayList<>();
        counts.forEach((name, count) -> {
            java.util.Map<String, Object> m = new java.util.LinkedHashMap<>();
            m.put("name", name);
            m.put("count", count);
            list.add(m);
        });
        list.sort((a, b) -> Integer.compare((Integer) b.get("count"), (Integer) a.get("count")));
        return list;
    }

    public VocabDTO addVocabulary(VocabDTO dto) {
        VocabularyWord word = new VocabularyWord();
        word.setWord(dto.getWord());
        if (dto.getPronunciation() != null) word.setPronunciation(dto.getPronunciation());
        if (dto.getTranslation() != null) word.setTranslation(dto.getTranslation());
        if (dto.getDefinition() != null) word.setDefinition(dto.getDefinition());
        if (dto.getExample() != null) word.setExample(dto.getExample());
        if (dto.getExampleTranslation() != null) word.setExampleTranslation(dto.getExampleTranslation());
        if (dto.getLevel() != null) {
            try { word.setLevel(User.Level.valueOf(dto.getLevel())); } catch (Exception ignored) {}
        }
        if (dto.getCategory() != null) word.setCategory(dto.getCategory());
        if (dto.getAudioUrl() != null) word.setAudioUrl(dto.getAudioUrl());
        if (dto.getImageUrl() != null) word.setImageUrl(dto.getImageUrl());
        if (dto.getCreatedBy() != null) word.setCreatedBy(dto.getCreatedBy());

        VocabularyWord saved = vocabRepository.save(word);
        return VocabDTO.fromEntity(saved);
    }

    public VocabDTO updateVocabulary(Long id, VocabDTO dto) {
        Optional<VocabularyWord> opt = vocabRepository.findById(id);
        if (opt.isEmpty()) return null;

        VocabularyWord word = opt.get();
        if (dto.getWord() != null) word.setWord(dto.getWord());
        if (dto.getPronunciation() != null) word.setPronunciation(dto.getPronunciation());
        if (dto.getTranslation() != null) word.setTranslation(dto.getTranslation());
        if (dto.getDefinition() != null) word.setDefinition(dto.getDefinition());
        if (dto.getExample() != null) word.setExample(dto.getExample());
        if (dto.getExampleTranslation() != null) word.setExampleTranslation(dto.getExampleTranslation());
        if (dto.getLevel() != null) {
            try { word.setLevel(User.Level.valueOf(dto.getLevel())); } catch (Exception ignored) {}
        }
        if (dto.getCategory() != null) word.setCategory(dto.getCategory());

        VocabularyWord saved = vocabRepository.save(word);
        return VocabDTO.fromEntity(saved);
    }

    public VocabDTO patchVocabulary(Long id, VocabDTO dto, Long userId) {
        Optional<VocabularyWord> opt = vocabRepository.findById(id);
        if (opt.isEmpty()) return null;

        VocabularyWord word = opt.get();
        if (word.getCreatedBy() == null || !word.getCreatedBy().equals(userId)) {
            return null;
        }

        if (dto.getWord() != null) word.setWord(dto.getWord());
        if (dto.getPronunciation() != null) word.setPronunciation(dto.getPronunciation());
        if (dto.getTranslation() != null) word.setTranslation(dto.getTranslation());
        if (dto.getDefinition() != null) word.setDefinition(dto.getDefinition());
        if (dto.getExample() != null) word.setExample(dto.getExample());
        if (dto.getExampleTranslation() != null) word.setExampleTranslation(dto.getExampleTranslation());
        if (dto.getLevel() != null) {
            try { word.setLevel(User.Level.valueOf(dto.getLevel())); } catch (Exception ignored) {}
        }
        if (dto.getCategory() != null) word.setCategory(dto.getCategory());

        VocabularyWord saved = vocabRepository.save(word);
        return VocabDTO.fromEntity(saved);
    }

    public void deleteVocabulary(Long id) {
        vocabRepository.deleteById(id);
    }

    public boolean deleteOwnVocabulary(Long id, Long userId) {
        Optional<VocabularyWord> opt = vocabRepository.findById(id);
        if (opt.isEmpty()) return false;
        VocabularyWord word = opt.get();
        if (word.getCreatedBy() == null || !word.getCreatedBy().equals(userId)) {
            return false;
        }
        vocabRepository.delete(word);
        return true;
    }

    public boolean saveWord(Long userId, Long vocabularyId) {
        if (savedWordRepository.existsByUserIdAndVocabularyId(userId, vocabularyId)) {
            return false;
        }

        VocabularyWord vocab = vocabRepository.findById(vocabularyId).orElse(null);
        if (vocab == null) return false;

        SavedWord savedWord = new SavedWord();
        savedWord.setUserId(userId);
        savedWord.setVocabularyId(vocabularyId);
        savedWord.setWord(vocab.getWord());
        savedWord.setTranslation(vocab.getTranslation());
        savedWord.setPronunciation(vocab.getPronunciation());
        savedWord.setLevel(vocab.getLevel() != null ? vocab.getLevel().name() : null);
        savedWord.setSavedAt(LocalDateTime.now());
        savedWord.setLastReviewedAt(LocalDateTime.now());
        savedWordRepository.save(savedWord);

        return true;
    }

    // ── Search / Stats / Flashcards / Review / Quiz ─────────────────────

    /**
     * Tìm kiếm từ vựng theo từ khoá (từ, nghĩa, định nghĩa, ví dụ).
     */
    public List<VocabDTO> searchVocabulary(String query, String level, String category) {
        String q = query == null ? "" : query.trim().toLowerCase();

        return vocabRepository.findAll().stream()
                .filter(w -> level == null || level.isBlank()
                        || (w.getLevel() != null && w.getLevel().name().equalsIgnoreCase(level)))
                .filter(w -> category == null || category.isBlank()
                        || (w.getCategory() != null && w.getCategory().equalsIgnoreCase(category)))
                .filter(w -> q.isEmpty()
                        || contains(w.getWord(), q)
                        || contains(w.getTranslation(), q)
                        || contains(w.getDefinition(), q)
                        || contains(w.getExample(), q))
                .map(VocabDTO::fromEntity)
                .collect(java.util.stream.Collectors.toList());
    }

    private boolean contains(String source, String q) {
        return source != null && source.toLowerCase().contains(q);
    }

    /**
     * Thống kê từ vựng của người dùng.
     */
    public java.util.Map<String, Object> getStats(Long userId) {
        List<SavedWord> saved = userId == null
                ? List.of()
                : savedWordRepository.findByUserIdOrderBySavedAtDesc(userId);

        int totalSaved = saved.size();
        int totalLearned = (int) saved.stream().filter(SavedWord::isLearned).count();
        int totalReviews = saved.stream().mapToInt(SavedWord::getReviewCount).sum();
        int totalCorrect = saved.stream().mapToInt(SavedWord::getCorrectCount).sum();
        double accuracy = totalReviews > 0
                ? Math.round((totalCorrect * 100.0 / totalReviews) * 10.0) / 10.0
                : 0.0;

        java.util.Map<String, Object> stats = new java.util.LinkedHashMap<>();
        stats.put("totalSaved", totalSaved);
        stats.put("totalLearned", totalLearned);
        stats.put("totalReviews", totalReviews);
        stats.put("totalCorrect", totalCorrect);
        stats.put("accuracy", accuracy);
        stats.put("totalWords", vocabRepository.count());
        stats.put("totalCategories", (int) vocabRepository.findAll().stream()
                .map(VocabularyWord::getCategory)
                .filter(c -> c != null && !c.isBlank())
                .distinct().count());
        return stats;
    }

    /**
     * Flashcards từ các từ người dùng đã lưu.
     */
    public List<java.util.Map<String, Object>> getFlashcards(Long userId) {
        if (userId == null) return List.of();

        List<java.util.Map<String, Object>> cards = new ArrayList<>();
        for (SavedWord sw : savedWordRepository.findByUserIdOrderBySavedAtDesc(userId)) {
            java.util.Map<String, Object> card = new java.util.LinkedHashMap<>();
            card.put("id", sw.getId());
            card.put("vocabularyId", sw.getVocabularyId());
            card.put("word", sw.getWord());
            card.put("translation", sw.getTranslation());
            card.put("pronunciation", sw.getPronunciation());
            card.put("level", sw.getLevel());
            card.put("learned", sw.isLearned());
            card.put("reviewCount", sw.getReviewCount());
            card.put("correctCount", sw.getCorrectCount());
            card.put("nextReviewDate", sw.getNextReviewDate());
            cards.add(card);
        }
        return cards;
    }

    /**
     * Ôn tập một từ (SRS). rating: AGAIN(0) / HARD(1) / GOOD(2) / EASY(3)
     */
    @org.springframework.transaction.annotation.Transactional
    public java.util.Map<String, Object> reviewWord(Long userId, java.util.Map<String, Object> body) {
        Long vocabularyId = body.get("vocabularyId") == null ? null
                : Long.valueOf(body.get("vocabularyId").toString());
        Integer rating = body.get("rating") == null ? 2
                : Integer.valueOf(body.get("rating").toString());

        if (vocabularyId == null) {
            throw new IllegalArgumentException("Thiếu vocabularyId");
        }

        java.util.Optional<SavedWord> opt = savedWordRepository.findByUserIdAndVocabularyId(userId, vocabularyId);
        if (opt.isEmpty()) {
            throw new IllegalStateException("Từ này chưa được lưu vào danh sách học của bạn");
        }

        SavedWord sw = opt.get();
        sw.setReviewCount(sw.getReviewCount() + 1);
        boolean correct = rating >= 2;
        if (correct) {
            sw.setCorrectCount(sw.getCorrectCount() + 1);
        }

        // Thuật toán SM-2 đơn giản hóa
        int interval = sw.getIntervalDays();
        switch (rating) {
            case 0 -> interval = 1;      // AGAIN: xem lại ngày mai
            case 1 -> interval = Math.max(1, interval);          // HARD: giữ nguyên
            case 2 -> interval = interval <= 1 ? 3 : (int) Math.ceil(interval * 2.0); // GOOD
            default -> interval = interval <= 1 ? 4 : (int) Math.ceil(interval * 2.5); // EASY
        }
        sw.setIntervalDays(interval);
        sw.setNextReviewDate(java.time.LocalDate.now().plusDays(interval));
        sw.setLastReviewedAt(LocalDateTime.now());
        if (rating >= 2 && sw.getReviewCount() >= 3) {
            sw.setLearned(true);
        }
        savedWordRepository.save(sw);

        java.util.Map<String, Object> result = new java.util.LinkedHashMap<>();
        result.put("vocabularyId", vocabularyId);
        result.put("correct", correct);
        result.put("intervalDays", interval);
        result.put("nextReviewDate", sw.getNextReviewDate());
        result.put("learned", sw.isLearned());
        result.put("reviewCount", sw.getReviewCount());
        return result;
    }

    /**
     * Sinh câu hỏi trắc nghiệm từ vựng cho người dùng.
     */
    public java.util.Map<String, Object> generateQuiz(Long userId, java.util.Map<String, Object> body) {
        int count = body.get("count") == null ? 10
                : Integer.valueOf(body.get("count").toString());
        count = Math.min(Math.max(count, 5), 20);

        String level = body.get("level") == null ? null : body.get("level").toString();
        String category = body.get("category") == null ? null : body.get("category").toString();

        List<VocabularyWord> pool = vocabRepository.findAll().stream()
                .filter(w -> level == null || level.isBlank()
                        || (w.getLevel() != null && w.getLevel().name().equalsIgnoreCase(level)))
                .filter(w -> category == null || category.isBlank()
                        || (w.getCategory() != null && w.getCategory().equalsIgnoreCase(category)))
                .collect(java.util.stream.Collectors.toList());

        if (pool.size() < 4) {
            pool = vocabRepository.findAll();
        }
        if (pool.isEmpty()) {
            return java.util.Map.of("questions", List.of(), "total", 0);
        }

        java.util.Collections.shuffle(pool);
        List<VocabularyWord> selected = pool.stream().limit(count).collect(java.util.stream.Collectors.toList());

        List<java.util.Map<String, Object>> questions = new ArrayList<>();
        for (VocabularyWord w : selected) {
            java.util.Map<String, Object> q = new java.util.LinkedHashMap<>();
            q.put("id", w.getId());
            q.put("word", w.getWord());
            q.put("pronunciation", w.getPronunciation());
            q.put("question", "Chọn nghĩa đúng của từ: \"" + w.getWord() + "\"");
            q.put("options", buildOptions(w, pool));
            q.put("correctAnswer", w.getTranslation());
            q.put("example", w.getExample());
            questions.add(q);
        }

        java.util.Map<String, Object> result = new java.util.LinkedHashMap<>();
        result.put("questions", questions);
        result.put("total", questions.size());
        return result;
    }

    /**
     * Tạo 4 lựa chọn: đáp án đúng + 3 từ ngẫu nhiên khác.
     */
    private List<String> buildOptions(VocabularyWord correct, List<VocabularyWord> pool) {
        List<String> options = new ArrayList<>();
        options.add(correct.getTranslation());

        List<VocabularyWord> others = pool.stream()
                .filter(w -> !w.getId().equals(correct.getId()))
                .filter(w -> w.getTranslation() != null && !w.getTranslation().isBlank())
                .collect(java.util.stream.Collectors.toList());
        java.util.Collections.shuffle(others);

        for (VocabularyWord w : others) {
            if (options.size() >= 4) break;
            if (!options.contains(w.getTranslation())) {
                options.add(w.getTranslation());
            }
        }
        java.util.Collections.shuffle(options);
        return options;
    }
}
