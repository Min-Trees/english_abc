package com.abcenglish.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class SpeechService {

    private static final Logger log = LoggerFactory.getLogger(SpeechService.class);
    private static final Duration AUDIO_TIMEOUT = Duration.ofSeconds(45);

    private final WebClient groqWebClient;
    private final AIGradingService aiGradingService;

    @Value("${groq.api.key:your_groq_api_key_here}")
    private String groqApiKey;

    @Value("${groq.api.whisper-model:whisper-large-v3-turbo}")
    private String whisperModel;

    public SpeechService(WebClient.Builder webClientBuilder, AIGradingService aiGradingService) {
        this.groqWebClient = webClientBuilder.baseUrl("https://api.groq.com").build();
        this.aiGradingService = aiGradingService;
    }

    public String transcribe(MultipartFile audioFile) {
        try {
            if (audioFile == null || audioFile.isEmpty()) {
                throw new IllegalArgumentException("Audio file cannot be empty");
            }

            String effectiveKey = groqApiKey;
            if (effectiveKey == null || effectiveKey.isEmpty() || effectiveKey.equals("your_groq_api_key_here")) {
                throw new IllegalStateException("GROQ_API_KEY is not configured");
            }

            String modelToUse = (whisperModel != null && !whisperModel.isBlank()) ? whisperModel : "whisper-large-v3-turbo";

            final String originalFilename = (audioFile.getOriginalFilename() != null && !audioFile.getOriginalFilename().isBlank())
                    ? audioFile.getOriginalFilename() : "audio.webm";

            ByteArrayResource fileResource = new ByteArrayResource(audioFile.getBytes()) {
                @Override
                public String getFilename() {
                    return originalFilename;
                }
            };

            MultipartBodyBuilder builder = new MultipartBodyBuilder();
            builder.part("file", fileResource);
            builder.part("model", modelToUse);
            builder.part("language", "en");
            builder.part("response_format", "json");

            @SuppressWarnings("unchecked")
            Map<String, Object> response = groqWebClient.mutate()
                    .defaultHeader("Authorization", "Bearer " + effectiveKey)
                    .build()
                    .post()
                    .uri("/openai/v1/audio/transcriptions")
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(BodyInserters.fromMultipartData(builder.build()))
                    .retrieve()
                    .bodyToMono(Map.class)
                    .timeout(AUDIO_TIMEOUT)
                    .block();

            if (response != null && response.containsKey("text")) {
                return (String) response.get("text");
            }
            return "";
        } catch (Exception e) {
            log.error("Failed to transcribe audio via Groq Whisper: {}", e.getMessage(), e);
            throw new RuntimeException("Transcription failed: " + e.getMessage(), e);
        }
    }

    public Map<String, Object> transcribeAndScore(MultipartFile audioFile, String prompt, Double maxScore) {
        return transcribeAndScore(audioFile, prompt, maxScore, "free", null);
    }

    public Map<String, Object> transcribeAndScore(MultipartFile audioFile, String prompt, Double maxScore, String mode, String targetText) {
        String transcript = transcribe(audioFile);
        double max = (maxScore != null && maxScore > 0) ? maxScore : 10.0;
        String speakingPrompt = (prompt != null && !prompt.isBlank()) ? prompt : "General English speaking response";
        boolean compare = "compare".equalsIgnoreCase(mode);
        String effectiveMode = compare ? "compare" : "free";
        String effectiveTarget = compare ? targetText : null;
        AIGradingService.GradingResult grading = aiGradingService.gradeSpeaking(transcript, speakingPrompt, max, effectiveMode, effectiveTarget);

        Map<String, Object> result = new HashMap<>();
        result.put("transcript", transcript);
        result.put("score", grading.score() != null ? grading.score() : 0.0);
        result.put("maxScore", max);
        result.put("feedback", grading.feedback() != null ? grading.feedback() : "");
        result.put("corrections", grading.corrections() != null ? grading.corrections() : List.of());
        result.put("suggestions", grading.suggestions() != null ? grading.suggestions() : List.of());
        result.put("strengths", grading.strengths() != null ? grading.strengths() : List.of());
        result.put("languageLevel", grading.languageLevel() != null ? grading.languageLevel() : "");
        result.put("criteriaScores", grading.criteriaScores() != null ? grading.criteriaScores() : Map.of());
        return result;
    }
}
