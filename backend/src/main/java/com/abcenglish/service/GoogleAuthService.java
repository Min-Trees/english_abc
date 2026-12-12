package com.abcenglish.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Xác thực Google ID Token (dùng cho Google Sign-In trên frontend).
 *
 * Frontend lấy `credential` (JWT do Google phát hành) rồi gửi lên
 * POST /api/auth/google. Service này gọi endpoint tokeninfo của Google
 * để xác minh chữ ký, thời hạn và audience (client ID).
 *
 * Cấu hình trong application.properties:
 *   app.google.clientId=<your-google-oauth-client-id>.apps.googleusercontent.com
 * Nếu KHÔNG cấu hình clientId, hệ thống vẫn xác thực được token nhưng bỏ qua
 * bước kiểm tra audience (phù hợp môi trường dev/demo).
 */
@Service
public class GoogleAuthService {

    private static final String TOKEN_INFO_URL = "https://oauth2.googleapis.com/tokeninfo?id_token=";

    @Value("${app.google.clientId:}")
    private String googleClientId;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(8))
            .build();

    /** True nếu server đã cấu hình Google Client ID (Google Sign-In khả dụng). */
    public boolean isConfigured() {
        return googleClientId != null && !googleClientId.isBlank();
    }

    public String getClientId() {
        return googleClientId == null ? "" : googleClientId.trim();
    }

    /**
     * Xác minh idToken và trả về thông tin người dùng.
     * @throws IllegalArgumentException nếu token không hợp lệ.
     */
    public GoogleProfile verify(String idToken) {
        if (idToken == null || idToken.isBlank()) {
            throw new IllegalArgumentException("Thiếu Google ID token");
        }

        String url = TOKEN_INFO_URL + URLEncoder.encode(idToken.trim(), StandardCharsets.UTF_8);
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();

        String body;
        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new IllegalArgumentException("Google token không hợp lệ hoặc đã hết hạn");
            }
            body = response.body();
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalArgumentException("Không thể xác thực với Google: " + e.getMessage());
        }

        JsonNode node;
        try {
            node = objectMapper.readTree(body);
        } catch (Exception e) {
            throw new IllegalArgumentException("Phản hồi Google không hợp lệ");
        }

        String email = text(node, "email");
        String emailVerified = text(node, "email_verified");
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Google token không chứa email");
        }
        if (emailVerified != null && !("true".equalsIgnoreCase(emailVerified) || "1".equals(emailVerified))) {
            throw new IllegalArgumentException("Email Google chưa được xác minh");
        }

        // Kiểm tra audience nếu server đã cấu hình client ID
        String audience = text(node, "aud");
        if (isConfigured() && (audience == null || !audience.equals(getClientId()))) {
            throw new IllegalArgumentException("Google token không thuộc ứng dụng này");
        }

        GoogleProfile profile = new GoogleProfile();
        profile.email = email;
        profile.emailVerified = true;
        profile.name = text(node, "name");
        profile.picture = text(node, "picture");
        profile.subject = text(node, "sub");
        profile.locale = text(node, "locale");
        return profile;
    }

    private String text(JsonNode node, String field) {
        JsonNode v = node.get(field);
        return v == null || v.isNull() ? null : v.asText();
    }

    /** Thông tin cơ bản từ Google. */
    public static class GoogleProfile {
        public String email;
        public boolean emailVerified;
        public String name;
        public String picture;
        public String subject;
        public String locale;

        public Map<String, Object> toMap() {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("email", email);
            map.put("emailVerified", emailVerified);
            map.put("name", name);
            map.put("picture", picture);
            map.put("sub", subject);
            map.put("locale", locale);
            return map;
        }
    }
}
