package com.abcenglish.controller;

import com.abcenglish.service.SpeechService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/speech")
@CrossOrigin(origins = "*")
public class SpeechController {

    private final SpeechService speechService;

    public SpeechController(SpeechService speechService) {
        this.speechService = speechService;
    }

    @PostMapping(value = "/transcribe", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> transcribe(@RequestParam("file") MultipartFile file) {
        try {
            String text = speechService.transcribe(file);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "transcript", text
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "error", e.getMessage()
            ));
        }
    }

    @PostMapping(value = "/transcribe-and-score", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> transcribeAndScore(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "prompt", required = false) String prompt,
            @RequestParam(value = "maxScore", required = false, defaultValue = "10.0") Double maxScore,
            @RequestParam(value = "mode", required = false, defaultValue = "free") String mode,
            @RequestParam(value = "targetText", required = false) String targetText
    ) {
        try {
            Map<String, Object> result = speechService.transcribeAndScore(file, prompt, maxScore, mode, targetText);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "data", result
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "error", e.getMessage()
            ));
        }
    }
}
