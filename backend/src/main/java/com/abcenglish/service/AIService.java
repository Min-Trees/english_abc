package com.abcenglish.service;

import com.abcenglish.entity.AIChatHistory;
import com.abcenglish.repository.AIChatHistoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.PropertySource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.time.Duration;
import java.util.*;

@Service
@PropertySource(value = "file:./.env", ignoreResourceNotFound = true)
@PropertySource(value = "../.env", ignoreResourceNotFound = true)
public class AIService {

    private static final Logger log = LoggerFactory.getLogger(AIService.class);
    private static final Duration AI_TIMEOUT = Duration.ofSeconds(30);

    private final AIChatHistoryRepository chatHistoryRepository;
    private final WebClient groqWebClient;

    @Value("${groq.api.key:your_groq_api_key_here}")
    private String groqApiKey;

    @Value("${groq.api.model:qwen/qwen3.8-27b}")
    private String groqModel;

    public AIService(AIChatHistoryRepository chatHistoryRepository, WebClient.Builder webClientBuilder) {
        this.chatHistoryRepository = chatHistoryRepository;
        this.groqWebClient = webClientBuilder.baseUrl("https://api.groq.com")
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    private String getEffectiveApiKey() {
        if (groqApiKey == null || groqApiKey.isEmpty() || groqApiKey.equals("your_groq_api_key_here")) {
            log.error("GROQ_API_KEY is not configured or has default value!");
            log.warn("Please set GROQ_API_KEY in .env file or application.properties");
        } else {
            log.info("GROQ_API_KEY is configured (length: {})", groqApiKey.length());
        }
        return groqApiKey;
    }

    private WebClient getConfiguredWebClient() {
        String key = getEffectiveApiKey();
        return groqWebClient.mutate()
                .defaultHeader("Authorization", "Bearer " + key)
                .build();
    }

    public String chat(String userMessage, Long userId) {
        try {
            String effectiveKey = getEffectiveApiKey();
            if (effectiveKey == null || effectiveKey.isEmpty() ||
                effectiveKey.equals("your_groq_api_key_here")) {
                return "AI Tutor chưa được cấu hình. Vui lòng đặt GROQ_API_KEY trong docker-compose.yml hoặc .env file. " +
                       "Bạn có thể lấy API key miễn phí tại https://console.groq.com/keys";
            }

            log.info("Using Groq API with model: {}", groqModel);

            // Build messages
            List<Map<String, Object>> messages = new ArrayList<>();
            messages.add(Map.of(
                "role", "system",
                "content", "You are an AI English tutor. Help users learn English by explaining grammar, vocabulary, and conversation. " +
                          "Be friendly, patient, and encouraging. Respond in the same language as the user, but use English examples. " +
                          "Keep responses concise and educational."
            ));

            if (userId != null) {
                List<AIChatHistory> history = chatHistoryRepository.findByUserIdOrderByCreatedAtDesc(userId);
                Collections.reverse(history);
                int count = 0;
                for (AIChatHistory chat : history) {
                    if (count >= 4) break;
                    messages.add(Map.of("role", "user", "content", chat.getUserMessage()));
                    String resp = chat.getAiResponse();
                    messages.add(Map.of("role", "assistant", "content", resp != null ? resp : ""));
                    count++;
                }
            }

            messages.add(Map.of("role", "user", "content", userMessage));

            String modelToUse = (groqModel != null && !groqModel.isBlank() && !groqModel.contains("llama-3.1-8b-instant"))
                    ? groqModel : "qwen/qwen3.8-27b";

            // Build request
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", modelToUse);
            requestBody.put("messages", messages);
            requestBody.put("temperature", 0.7);
            requestBody.put("max_tokens", 1024);

            log.info("Sending request to Groq API...");

            @SuppressWarnings("unchecked")
            Map<String, Object> response = getConfiguredWebClient().post()
                    .uri("/openai/v1/chat/completions")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .timeout(AI_TIMEOUT)
                    .onErrorResume(e -> {
                        log.error("AI API timeout or error: {}", e.getMessage());
                        return Mono.error(new RuntimeException("AI service unavailable: " + e.getMessage()));
                    })
                    .block();

            log.info("Received response from Groq API");

            if (response != null && response.containsKey("choices")) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
                if (!choices.isEmpty()) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> choice = choices.get(0);
                    @SuppressWarnings("unchecked")
                    Map<String, Object> message = (Map<String, Object>) choice.get("message");
                    String aiResponse = (String) message.get("content");

                    AIChatHistory history = new AIChatHistory();
                    history.setUserId(userId);
                    history.setUserMessage(userMessage);
                    history.setAiResponse(aiResponse);
                    chatHistoryRepository.save(history);

                    return aiResponse;
                }
            }
            return "Xin lỗi, tôi không thể trả lời lúc này.";
        } catch (WebClientResponseException e) {
            log.error("Groq API error: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
            return "Lỗi từ Groq API: " + e.getStatusCode() + " - " + e.getMessage();
        } catch (Exception e) {
            log.error("Error in AI chat: ", e);
            String errorMsg = e.getMessage();
            if (errorMsg != null && errorMsg.contains("401")) {
                return "Lỗi xác thực AI. Vui lòng kiểm tra GROQ_API_KEY trong cấu hình.";
            }
            if (errorMsg != null && errorMsg.contains("400")) {
                return "Lỗi cú pháp request. Vui lòng thử lại.";
            }
            if (errorMsg != null && errorMsg.contains("timeout")) {
                return "AI mất quá lâu để phản hồi. Vui lòng thử lại.";
            }
            return "Đã xảy ra lỗi: " + errorMsg;
        }
    }

    /**
     * Chấm điểm và góp ý bài viết bằng AI.
     * Trả về JSON dạng: { score, feedback, corrections[], suggestions[] }
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> checkWriting(String text, String prompt) {
        Map<String, Object> result = new LinkedHashMap<>();

        if (text == null || text.isBlank()) {
            result.put("success", false);
            result.put("error", "Nội dung bài viết không được để trống");
            return result;
        }

        int wordCount = text.trim().split("\\s+").length;
        String effectivePrompt = (prompt == null || prompt.isBlank())
                ? "Chấm điểm bài viết tiếng Anh theo 4 tiêu chí IELTS: Task Response, Coherence & Cohesion, Lexical Resource, Grammatical Range."
                : prompt;

        try {
            String effectiveKey = getEffectiveApiKey();
            if (effectiveKey == null || effectiveKey.isEmpty()
                    || effectiveKey.equals("your_groq_api_key_here")) {
                // Chấm điểm cục bộ khi chưa cấu hình AI
                result.put("success", true);
                result.putAll(localWritingCheck(text, wordCount));
                result.put("aiPowered", false);
                return result;
            }

            List<Map<String, Object>> messages = new ArrayList<>();
            messages.add(Map.of(
                    "role", "system",
                    "content", "You are an expert English writing assessor. Evaluate the student's text against the prompt. "
                            + "Respond ONLY with valid JSON (no markdown) using this exact structure: "
                            + "{\"score\": <0-10 number>, \"feedback\": \"<overall comment in Vietnamese>\", "
                            + "\"criteria\": {\"taskResponse\": <0-10>, \"coherence\": <0-10>, \"lexical\": <0-10>, \"grammar\": <0-10>}, "
                            + "\"corrections\": [{\"original\": \"...\", \"corrected\": \"...\", \"explanation\": \"...\"}], "
                            + "\"suggestions\": [\"...\"]}. "
                            + "Corrections must reference exact phrases from the student's text."
            ));
            messages.add(Map.of("role", "user", "content",
                    "PROMPT:\n" + effectivePrompt + "\n\nSTUDENT TEXT (" + wordCount + " words):\n" + text));

            String modelToUse = (groqModel != null && !groqModel.isBlank() && !groqModel.contains("llama-3.1-8b-instant"))
                    ? groqModel : "qwen/qwen3.8-27b";

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", modelToUse);
            requestBody.put("messages", messages);
            requestBody.put("temperature", 0.3);
            requestBody.put("max_tokens", 1500);

            Map<String, Object> response = getConfiguredWebClient().post()
                    .uri("/openai/v1/chat/completions")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .timeout(AI_TIMEOUT)
                    .block();

            if (response != null && response.containsKey("choices")) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
                if (!choices.isEmpty()) {
                    Map<String, Object> choice = choices.get(0);
                    Map<String, Object> message = (Map<String, Object>) choice.get("message");
                    String content = (String) message.get("content");

                    Map<String, Object> parsed = parseJson(content);
                    if (parsed != null) {
                        result.put("success", true);
                        result.put("aiPowered", true);
                        result.putAll(parsed);
                        result.put("wordCount", wordCount);
                        return result;
                    }
                }
            }

            // Không parse được JSON → dùng chấm điểm cục bộ
            result.put("success", true);
            result.put("aiPowered", false);
            result.putAll(localWritingCheck(text, wordCount));
            return result;
        } catch (Exception e) {
            log.error("Error in writing check: {}", e);
            result.put("success", true);
            result.put("aiPowered", false);
            result.putAll(localWritingCheck(text, wordCount));
            return result;
        }
    }

    /**
     * Parse nội dung trả về của AI thành Map (xử lý trường hợp bọc trong ```json ... ```).
     */
    @SuppressWarnings("unchecked")
    private Map<String, Object> parseJson(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String cleaned = raw.trim();
        // Bỏ code fence
        if (cleaned.startsWith("```")) {
            int firstNewline = cleaned.indexOf('\n');
            int lastFence = cleaned.lastIndexOf("```");
            if (firstNewline > 0 && lastFence > firstNewline) {
                cleaned = cleaned.substring(firstNewline + 1, lastFence).trim();
            }
        }
        try {
            return new com.fasterxml.jackson.databind.ObjectMapper().readValue(cleaned, Map.class);
        } catch (Exception e) {
            // Thử tìm JSON object trong chuỗi
            int start = cleaned.indexOf('{');
            int end = cleaned.lastIndexOf('}');
            if (start >= 0 && end > start) {
                try {
                    return new com.fasterxml.jackson.databind.ObjectMapper()
                            .readValue(cleaned.substring(start, end + 1), Map.class);
                } catch (Exception ignored) {
                    return null;
                }
            }
            return null;
        }
    }

    /**
     * Chấm điểm cục bộ (fallback khi chưa cấu hình AI): đếm từ, câu, độ đa dạng từ vựng.
     */
    private Map<String, Object> localWritingCheck(String text, int wordCount) {
        Map<String, Object> out = new LinkedHashMap<>();
        double score;

        if (wordCount < 30) score = 3.0;
        else if (wordCount < 60) score = 5.0;
        else if (wordCount < 100) score = 6.5;
        else if (wordCount < 150) score = 7.5;
        else score = 8.5;

        String[] sentences = text.split("[.!?]+");
        int sentenceCount = 0;
        for (String s : sentences) {
            if (!s.trim().isEmpty()) sentenceCount++;
        }
        double avgSentenceLength = sentenceCount > 0 ? (double) wordCount / sentenceCount : 0;

        Map<String, String> lowerWords = new LinkedHashMap<>();
        for (String w : text.toLowerCase().split("[^a-z']+")) {
            if (w.length() > 2) lowerWords.merge(w, "", (a, b) -> a);
        }
        int uniqueWords = lowerWords.size();
        double lexicalDiversity = wordCount > 0 ? (double) uniqueWords / wordCount : 0;

        Map<String, Object> criteria = new LinkedHashMap<>();
        criteria.put("taskResponse", round1(Math.min(10, score + 0.3)));
        criteria.put("coherence", round1(Math.min(10, avgSentenceLength > 8 && avgSentenceLength < 25 ? score + 0.5 : score)));
        criteria.put("lexical", round1(Math.min(10, lexicalDiversity > 0.45 ? score + 0.4 : score - 0.3)));
        criteria.put("grammar", round1(score));

        List<String> suggestions = new ArrayList<>();
        if (wordCount < 60) {
            suggestions.add("Bài viết còn ngắn. Hãy mở rộng lập luận và thêm ví dụ minh hoạ (mục tiêu tối thiểu 100 từ).");
        }
        if (avgSentenceLength > 25) {
            suggestions.add("Câu quá dài. Hãy tách thành nhiều câu ngắn hơn để tăng tính rõ ràng.");
        }
        if (avgSentenceLength > 0 && avgSentenceLength < 6) {
            suggestions.add("Câu quá ngắn, dễ gãy mạch. Hãi kết hợp câu bằng liên từ (however, moreover, therefore).");
        }
        if (lexicalDiversity < 0.4) {
            suggestions.add("Từ vựng lặp lại nhiều. Hãi dùng từ đồng nghĩa và cụm từ phong phú hơn.");
        }
        suggestions.add("Dùng thêm các từ nối (Furthermore, In addition, Consequently) để tăng điểm Coherence & Cohesion.");

        out.put("score", round1(score));
        out.put("criteria", criteria);
        out.put("corrections", new ArrayList<>());
        out.put("suggestions", suggestions);
        out.put("feedback", String.format(
                "Bài viết của bạn có %d từ, khoảng %d câu (trung bình %.1f từ/câu), tỉ lệ từ đa dạng %.0f%%. "
                        + "Hãy dùng các gợi ý bên dưới để nâng cao điểm.",
                wordCount, sentenceCount, avgSentenceLength, lexicalDiversity * 100));
        out.put("wordCount", wordCount);
        return out;
    }

    private double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }
}
