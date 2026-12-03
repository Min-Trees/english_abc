package com.abcenglish.controller;

import com.abcenglish.service.CertificateService;
import com.abcenglish.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/certificate")
@CrossOrigin(origins = "*")
public class CertificateController {

    private static final Logger log = LoggerFactory.getLogger(CertificateController.class);

    private final CertificateService certificateService;
    private final JwtService jwtService;

    public CertificateController(CertificateService certificateService, JwtService jwtService) {
        this.certificateService = certificateService;
        this.jwtService = jwtService;
    }

    private Long extractUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return jwtService.extractUserIdFromToken(authHeader.substring(7));
        }
        return null;
    }

    /**
     * Danh sách chứng chỉ của người dùng.
     */
    @GetMapping("/my")
    public ResponseEntity<List<Map<String, Object>>> getMyCertificates(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(List.of());
            }
            return ResponseEntity.ok(certificateService.getMyCertificates(userId));
        } catch (Exception e) {
            log.error("Error getting certificates: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(List.of());
        }
    }

    /**
     * Chi tiết chứng chỉ theo khóa học.
     */
    @GetMapping("/{courseId}")
    public ResponseEntity<Map<String, Object>> getCertificate(HttpServletRequest request,
                                                               @PathVariable Long courseId) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
            }
            return certificateService.getCertificate(userId, courseId)
                    .map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.status(404).body(error("Chưa có chứng chỉ cho khóa học này")));
        } catch (Exception e) {
            log.error("Error getting certificate: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Failed to get certificate"));
        }
    }

    /**
     * Kiểm tra điều kiện cấp chứng chỉ.
     */
    @GetMapping("/{courseId}/eligibility")
    public ResponseEntity<Map<String, Object>> checkEligibility(HttpServletRequest request,
                                                                 @PathVariable Long courseId) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
            }
            return ResponseEntity.ok(certificateService.checkCertificateEligibility(userId, courseId));
        } catch (Exception e) {
            log.error("Error checking certificate eligibility: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Failed to check eligibility"));
        }
    }

    /**
     * Cấp chứng chỉ (idempotent — nếu đã có sẽ trả về chứng chỉ cũ).
     */
    @PostMapping("/{courseId}/generate")
    public ResponseEntity<Map<String, Object>> generate(HttpServletRequest request,
                                                         @PathVariable Long courseId) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
            }
            Map<String, Object> cert = certificateService.generateCertificate(userId, courseId);
            return ResponseEntity.ok(cert);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(403).body(error(e.getMessage()));
        } catch (Exception e) {
            log.error("Error generating certificate: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Failed to generate certificate"));
        }
    }

    /**
     * Dữ liệu để tải/in chứng chỉ.
     */
    @GetMapping("/{courseId}/download")
    public ResponseEntity<Map<String, Object>> download(HttpServletRequest request,
                                                         @PathVariable Long courseId) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
            }
            return ResponseEntity.ok(certificateService.getCertificateForDownload(userId, courseId));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(404).body(error(e.getMessage()));
        } catch (Exception e) {
            log.error("Error downloading certificate: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Failed to download certificate"));
        }
    }

    private Map<String, Object> error(String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("error", message);
        return body;
    }
}
