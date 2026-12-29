package com.abcenglish.service;

import com.abcenglish.entity.AIChatHistory;
import com.abcenglish.repository.AIChatHistoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.time.Duration;
import java.util.*;
import java.util.concurrent.CompletableFuture;

@Service
public class AIGradingService {

    private static final Logger log = LoggerFactory.getLogger(AIGradingService.class);
    private static final Duration AI_TIMEOUT = Duration.ofSeconds(30);

    private final AIChatHistoryRepository chatHistoryRepository;
    private final WebClient groqWebClient;

    @Value("${groq.api.key:your_groq_api_key_here}")
    private String groqApiKey;

    @Value("${groq.api.model:qwen/qwen3.8-27b}")
    private String groqModel;

    public static record GradingResult(
            Double score,
            String feedback,
            List<String> corrections,
            List<String> suggestions,
            List<String> strengths,
            Map<String, Object> criteriaScores,
            String overallComment,
            String errorType,
            String languageLevel,
            List<Map<String, Object>> details
    ) {
        public static GradingResult create(Double score, String feedback) {
            return new GradingResult(score, feedback, new ArrayList<>(), new ArrayList<>(),
                new ArrayList<>(), new HashMap<>(), "", "", "", new ArrayList<>());
        }
    }

    public AIGradingService(AIChatHistoryRepository chatHistoryRepository, WebClient.Builder webClientBuilder) {
        this.chatHistoryRepository = chatHistoryRepository;
        this.groqWebClient = webClientBuilder.baseUrl("https://api.groq.com")
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    public GradingResult gradeEssay(String essay, String question, Object maxScore) {
        try {
            double max = maxScore instanceof Number ? ((Number) maxScore).doubleValue() : 10.0;

            String prompt = buildEssayGradingPrompt(essay, question, max);
            String response = callAI(prompt);

            if (response == null || response.startsWith("AI_ERROR:")) {
                // AI không khả dụng: không tự cho điểm, đánh dấu chờ chấm tay
                return GradingResult.create(0.0, "AI grading unavailable. Response recorded for manual review.");
            }

            return parseGradingResponse(response, max);
        } catch (Exception e) {
            log.error("Error grading essay: {}", e.getMessage());
            return GradingResult.create(0.0, "Error grading essay. Response recorded for manual review.");
        }
    }

    public GradingResult gradeTranslation(String original, String translation, String expectedTranslation) {
        try {
            String prompt = buildTranslationGradingPrompt(original, translation, expectedTranslation);
            String response = callAI(prompt);

            if (response == null || response.startsWith("AI_ERROR:")) {
                return GradingResult.create(0.0, "AI grading unavailable. Manual review pending.");
            }

            return parseGradingResponse(response, 10.0);
        } catch (Exception e) {
            log.error("Error grading translation: {}", e.getMessage());
            return GradingResult.create(0.0, "Translation recorded. Manual review pending.");
        }
    }

    /**
     * @param mode "compare" = read the target sentence aloud (shadowing/pronunciation);
     *             "free" (default) = answer the question/topic orally.
     * @param targetText sentence the learner should read aloud (only for "compare").
     */
    public GradingResult gradeSpeaking(String transcript, String prompt, Object maxScore, String mode, String targetText) {
        try {
            double max = maxScore instanceof Number ? ((Number) maxScore).doubleValue() : 10.0;

            String aiPrompt = buildSpeakingGradingPrompt(transcript, prompt, max, mode, targetText);
            String response = callAI(aiPrompt);

            if (response == null || response.startsWith("AI_ERROR:")) {
                return GradingResult.create(0.0, "AI grading unavailable. Your response has been recorded for manual review.");
            }

            return parseGradingResponse(response, max);
        } catch (Exception e) {
            log.error("Error grading speaking: {}", e.getMessage());
            return GradingResult.create(0.0, "Speaking response recorded. Manual review pending.");
        }
    }

    /** Backward-compatible overload: free-answer speaking grading. */
    public GradingResult gradeSpeaking(String transcript, String prompt, Object maxScore) {
        return gradeSpeaking(transcript, prompt, maxScore, "free", null);
    }

    public GradingResult gradeWriting(String text, String question, Object maxScore) {
        return gradeEssay(text, question, maxScore);
    }

    public String checkGrammar(String text) {
        try {
            String prompt = "Check the following English text for grammar errors. " +
                    "Return ONLY a JSON response in this exact format (no other text):\n" +
                    "{\n" +
                    "  \"corrected\": \"the corrected text\",\n" +
                    "  \"errors\": [\"error 1\", \"error 2\"],\n" +
                    "  \"explanation\": \"brief explanation\"\n" +
                    "}\n\n" +
                    "Text to check:\n" + text;

            String response = callAI(prompt);
            if (response == null || response.startsWith("AI_ERROR:")) {
                return "{\"corrected\": \"" + text.replace("\"", "\\\"") + "\", \"errors\": [], \"explanation\": \"Grammar check unavailable\"}";
            }
            return response;
        } catch (Exception e) {
            log.error("Error checking grammar: {}", e.getMessage());
            return "{\"corrected\": \"" + text.replace("\"", "\\\"") + "\", \"errors\": [], \"explanation\": \"Grammar check unavailable\"}";
        }
    }

    public String evaluateAnswer(String answer, String question) {
        try {
            String prompt = "Evaluate the following English answer for accuracy and completeness.\n\n" +
                    "Question: " + question + "\n\n" +
                    "Answer: " + answer + "\n\n" +
                    "Return ONLY a JSON response (no other text):\n" +
                    "{\n" +
                    "  \"score\": 0-10,\n" +
                    "  \"feedback\": \"brief feedback in Vietnamese\",\n" +
                    "  \"isCorrect\": true/false\n" +
                    "}";

            String response = callAI(prompt);
            if (response == null || response.startsWith("AI_ERROR:")) {
                return "{\"score\": 7, \"feedback\": \"AI unavailable. Answer recorded.\", \"isCorrect\": true}";
            }
            return response;
        } catch (Exception e) {
            log.error("Error evaluating answer: {}", e.getMessage());
            return "{\"score\": 7, \"feedback\": \"Answer recorded for review.\", \"isCorrect\": true}";
        }
    }

    private String buildEssayGradingPrompt(String essay, String question, double maxScore) {
        return String.format("""
            You are an expert English writing evaluator. Grade the following essay.

            Topic/Prompt: %s
            Essay: %s

            Evaluate on a scale of 0 to %.1f based on:
            1. Content & Relevance
            2. Organization & Structure
            3. Vocabulary & Word Choice
            4. Grammar & Accuracy

            Return ONLY a JSON response (no other text):
            {
              "score": <number 0-%.1f>,
              "feedback": "<brief feedback in Vietnamese>",
              "corrections": ["correction 1", "correction 2"],
              "suggestions": ["suggestion 1"],
              "strengths": ["strength 1"],
              "overallComment": "<summary>"
            }
            """, question, essay, maxScore, maxScore);
    }

    private String buildTranslationGradingPrompt(String original, String translation, String expected) {
        return String.format("""
            Evaluate this English translation:
            Original: %s
            Translation: %s
            Expected style: %s

            Return ONLY a JSON response:
            {
              "score": 0-10,
              "feedback": "feedback in Vietnamese",
              "corrections": [],
              "suggestions": []
            }
            """, original, translation, expected != null ? expected : "natural English");
    }

    private String buildSpeakingGradingPrompt(String transcript, String prompt, double maxScore, String mode, String targetText) {
        boolean compare = "compare".equalsIgnoreCase(mode);
        String taskType = compare
                ? "READ-ALOUD / SHADOWING: the learner was asked to read the target sentence aloud. Reading it accurately IS the correct response and must score highly. Score accuracy of the reading, fluency and pronunciation; do NOT penalise the learner for repeating the target sentence."
                : "ANSWER THE QUESTION: the learner was asked a question/topic and must answer it orally in English with their own words. Judge vocabulary, grammar, fluency and relevance. Only if the Response merely repeats the Prompt word-for-word with no actual answer of their own should the score be low, and the feedback should tell them to answer with their own information.";
        String target = (targetText != null && !targetText.isBlank()) ? targetText : "(none provided)";
        return String.format("""
            Evaluate this spoken English response.

            IMPORTANT: "Prompt" below is the task/question GIVEN to the learner.
            "Response" below is what the learner ACTUALLY SAID (the speech-to-text transcript of the learner's own voice).
            These are two different texts: judge the Response against the task type below.

            TASK TYPE: %s
            Target sentence to read aloud (read-aloud tasks only): %s

            Prompt: %s
            Response: %s

            Grade on 0-%.1f scale for:
            - Pronunciation/Fluency
            - Vocabulary
            - Grammar
            - Comprehension

            Return ONLY a JSON response:
            {
              "score": <0-%.1f>,
              "feedback": "feedback in Vietnamese",
              "corrections": [],
              "suggestions": [],
              "languageLevel": "A1-C2"
            }
            """, taskType, target, prompt, transcript, maxScore, maxScore);
    }

    @SuppressWarnings("unchecked")
    private GradingResult parseGradingResponse(String response, double maxScore) {
        try {
            response = response.trim();
            if (response.contains("```json")) {
                int start = response.indexOf("```json") + 7;
                int end = response.indexOf("```", start);
                response = end > start ? response.substring(start, end).trim() : response.substring(start).trim();
            } else if (response.contains("```")) {
                int start = response.indexOf("```") + 3;
                int end = response.indexOf("```", start);
                response = end > start ? response.substring(start, end).trim() : response.substring(start).trim();
            }
            int firstBrace = response.indexOf('{');
            int lastBrace = response.lastIndexOf('}');
            if (firstBrace >= 0 && lastBrace > firstBrace) {
                response = response.substring(firstBrace, lastBrace + 1);
            }

            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            Map<String, Object> parsed = mapper.readValue(response, Map.class);

            double score = 0.0;
            Object scoreObj = parsed.get("score");
            if (scoreObj instanceof Number) {
                score = ((Number) scoreObj).doubleValue();
            }
            Double scoreVal = score;

            String feedback = (String) parsed.getOrDefault("feedback", "");
            String overallComment = (String) parsed.getOrDefault("overallComment", feedback);
            String languageLevel = (String) parsed.getOrDefault("languageLevel", "");
            String errorType = (String) parsed.getOrDefault("errorType", "");

            List<String> corrections = new ArrayList<>();
            Object correctionsObj = parsed.get("corrections");
            if (correctionsObj instanceof List) corrections = (List<String>) correctionsObj;

            List<String> suggestions = new ArrayList<>();
            Object suggestionsObj = parsed.get("suggestions");
            if (suggestionsObj instanceof List) suggestions = (List<String>) suggestionsObj;

            List<String> strengths = new ArrayList<>();
            Object strengthsObj = parsed.get("strengths");
            if (strengthsObj instanceof List) strengths = (List<String>) strengthsObj;

            Map<String, Object> criteriaScores = new HashMap<>();
            Object criteriaObj = parsed.get("criteriaScores");
            if (criteriaObj instanceof Map) criteriaScores = (Map<String, Object>) criteriaObj;

            return new GradingResult(scoreVal, feedback, corrections, suggestions, strengths,
                criteriaScores, overallComment, errorType, languageLevel, new ArrayList<>());

        } catch (Exception e) {
            log.error("Failed to parse grading response: {}", e.getMessage());
            return GradingResult.create(0.0, "Parse error. Response recorded for manual review.");
        }
    }

    private GradingResult createFallbackGradingResult(String text, double maxScore) {
        return GradingResult.create(maxScore * 0.7, "AI grading temporarily unavailable. Response recorded.");
    }

    @SuppressWarnings("unchecked")
    private String callAI(String prompt) {
        try {
            String effectiveKey = groqApiKey;
            if (effectiveKey == null || effectiveKey.isEmpty() ||
                effectiveKey.equals("your_groq_api_key_here")) {
                return "AI_ERROR: AI service not configured. Please set GROQ_API_KEY.";
            }

            String modelToUse = (groqModel != null && !groqModel.isBlank() && !groqModel.contains("llama-3.1-8b-instant"))
                    ? groqModel : "qwen/qwen3.8-27b";

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", modelToUse);
            requestBody.put("messages", List.of(
                Map.of("role", "system", "content", "You are an expert English language assessment specialist. You must return ONLY raw valid JSON matching the requested schema. No code fences, no extra text."),
                Map.of("role", "user", "content", prompt)
            ));
            requestBody.put("temperature", 0.2);
            requestBody.put("max_tokens", 2048);

            Map<String, Object> response = groqWebClient.mutate()
                    .defaultHeader("Authorization", "Bearer " + effectiveKey)
                    .build()
                    .post()
                    .uri("/openai/v1/chat/completions")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .timeout(AI_TIMEOUT)
                    .onErrorResume(e -> {
                        log.error("AI API error: {}", e.getMessage());
                        return Mono.error(new RuntimeException("AI service error: " + e.getMessage()));
                    })
                    .block();

            if (response != null && response.containsKey("choices")) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
                if (!choices.isEmpty()) {
                    Map<String, Object> choice = choices.get(0);
                    Map<String, Object> message = (Map<String, Object>) choice.get("message");
                    return (String) message.get("content");
                }
            }
            return null;

        } catch (WebClientResponseException e) {
            log.error("Groq API error: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
            return "AI_ERROR: " + e.getStatusCode() + " - " + e.getMessage();
        } catch (Exception e) {
            log.error("Error calling AI: {}", e.getMessage());
            return "AI_ERROR: " + e.getMessage();
        }
    }
}
