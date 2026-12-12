package com.abcenglish.controller;

import com.abcenglish.dto.AuthRequest;
import com.abcenglish.dto.RegisterRequest;
import com.abcenglish.service.AuthService;
import com.abcenglish.service.GoogleAuthService;
import com.abcenglish.service.JwtService;
import com.abcenglish.service.NotificationService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;
    private final NotificationService notificationService;
    private final GoogleAuthService googleAuthService;

    public AuthController(AuthService authService, JwtService jwtService,
                          NotificationService notificationService,
                          GoogleAuthService googleAuthService) {
        this.authService = authService;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
        this.googleAuthService = googleAuthService;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody RegisterRequest request) {
        Map<String, Object> result = authService.register(request);
        if ((Boolean) result.get("success")) {
            // Gửi thông báo chào mừng cho người dùng mới
            try {
                Object dataObj = result.get("data");
                if (dataObj instanceof com.abcenglish.dto.AuthResponse authResponse) {
                    notificationService.sendWelcome(authResponse.getUserId(), authResponse.getUsername());
                }
            } catch (Exception ignored) {
                // Không chặn đăng ký nếu gửi thông báo lỗi
            }
            return ResponseEntity.ok(result);
        }
        return ResponseEntity.badRequest().body(result);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody AuthRequest request) {
        Map<String, Object> result = authService.login(request);
        if ((Boolean) result.get("success")) {
            return ResponseEntity.ok(result);
        }
        return ResponseEntity.badRequest().body(result);
    }

    /**
     * Đăng xuất. Vì hệ thống dùng JWT stateless nên phía server chỉ xác nhận,
     * việc xoá token do frontend thực hiện.
     */
    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("message", "Đăng xuất thành công");
        return ResponseEntity.ok(body);
    }

    /**
     * Làm mới token. Nhận refreshToken hoặc access token hiện tại.
     */
    @PostMapping("/refresh")
    public ResponseEntity<Map<String, Object>> refresh(@RequestBody(required = false) Map<String, Object> body) {
        String token = body != null && body.get("refreshToken") != null
                ? body.get("refreshToken").toString()
                : null;
        if (token == null || token.isBlank()) {
            return ResponseEntity.badRequest().body(error("Thiếu refreshToken"));
        }
        Long userId = jwtService.extractUserIdFromToken(token);
        String username = jwtService.extractUsername(token);
        if (userId == null || username == null) {
            return ResponseEntity.badRequest().body(error("Token không hợp lệ hoặc đã hết hạn"));
        }
        Map<String, Object> extraClaims = new LinkedHashMap<>();
        extraClaims.put("userId", userId);
        String newToken = jwtService.generateToken(extraClaims, username);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("token", newToken);
        result.put("data", Map.of("token", newToken));
        return ResponseEntity.ok(result);
    }

    /**
     * Yêu cầu mã OTP đặt lại mật khẩu.
     */
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody Map<String, Object> body) {
        String email = body.get("email") == null ? null : body.get("email").toString();
        Map<String, Object> result = authService.requestPasswordReset(email);
        if ((Boolean) result.get("success")) {
            return ResponseEntity.ok(result);
        }
        return ResponseEntity.badRequest().body(result);
    }

    /**
     * Xác thực mã OTP.
     */
    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody Map<String, Object> body) {
        String email = body.get("email") == null ? null : body.get("email").toString();
        String otp = body.get("otp") == null ? null : body.get("otp").toString();
        Map<String, Object> result = authService.verifyOtp(email, otp);
        if ((Boolean) result.get("success")) {
            return ResponseEntity.ok(result);
        }
        return ResponseEntity.badRequest().body(result);
    }

    /**
     * Đặt lại mật khẩu bằng OTP.
     */
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody Map<String, Object> body) {
        String email = body.get("email") == null ? null : body.get("email").toString();
        String otp = body.get("otp") == null ? null : body.get("otp").toString();
        String newPassword = body.get("newPassword") == null ? null : body.get("newPassword").toString();
        Map<String, Object> result = authService.resetPassword(email, otp, newPassword);
        if ((Boolean) result.get("success")) {
            return ResponseEntity.ok(result);
        }
        return ResponseEntity.badRequest().body(result);
    }

    /**
     * Đổi mật khẩu khi đã đăng nhập.
     */
    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(HttpServletRequest request,
                                                               @RequestBody Map<String, Object> body) {
        Long userId = jwtService.extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
        }
        // Hỗ trợ cả "currentPassword" và "oldPassword" cho tương thích
        String currentPassword = body.get("currentPassword") != null
                ? body.get("currentPassword").toString()
                : (body.get("oldPassword") != null ? body.get("oldPassword").toString() : null);
        String newPassword = body.get("newPassword") == null ? null : body.get("newPassword").toString();
        Map<String, Object> result = authService.changePassword(userId, currentPassword, newPassword);
        if ((Boolean) result.get("success")) {
            return ResponseEntity.ok(result);
        }
        return ResponseEntity.badRequest().body(result);
    }

    /**
     * Đăng nhập bằng mạng xã hội khác (ngoài Google).
     * Google có endpoint riêng: POST /api/auth/google.
     */
    @PostMapping("/social/{provider}")
    public ResponseEntity<Map<String, Object>> socialLogin(@PathVariable String provider,
                                                            @RequestBody(required = false) Map<String, Object> body) {
        if ("google".equalsIgnoreCase(provider)) {
            return googleLogin(body == null ? new LinkedHashMap<>() : body);
        }
        return ResponseEntity.status(501).body(error(
                "Đăng nhập qua " + provider + " chưa được hỗ trợ trên máy chủ này"));
    }

    /**
     * Đăng nhập bằng Google (Google Sign-In / Google Identity Services).
     *
     * Frontend gửi `credential` (ID token do Google phát hành).
     * Server xác minh token với Google rồi tạo/đăng nhập tài khoản tương ứng.
     */
    @PostMapping("/google")
    public ResponseEntity<Map<String, Object>> googleLogin(@RequestBody Map<String, Object> body) {
        Object credential = body.get("credential");
        if (credential == null) credential = body.get("idToken");
        if (credential == null || credential.toString().isBlank()) {
            return ResponseEntity.badRequest().body(error("Thiếu Google credential"));
        }

        GoogleAuthService.GoogleProfile profile;
        try {
            profile = googleAuthService.verify(credential.toString());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(401).body(error(e.getMessage()));
        }

        Map<String, Object> result = authService.loginWithGoogle(profile.email, profile.name, profile.picture);
        if ((Boolean) result.get("success")) {
            try {
                Object dataObj = result.get("data");
                if (dataObj instanceof com.abcenglish.dto.AuthResponse authResponse
                        && Boolean.TRUE.equals(result.get("newUser"))) {
                    notificationService.sendWelcome(authResponse.getUserId(), authResponse.getUsername());
                }
            } catch (Exception ignored) { }
            return ResponseEntity.ok(result);
        }
        return ResponseEntity.status(401).body(result);
    }

    /** Cho frontend biết Google Sign-In đã được cấu hình hay chưa. */
    @GetMapping("/google/config")
    public ResponseEntity<Map<String, Object>> googleConfig() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("enabled", googleAuthService.isConfigured());
        // Client ID là thông tin công khai, an toàn để trả về cho browser.
        body.put("clientId", googleAuthService.getClientId());
        return ResponseEntity.ok(body);
    }

    private Map<String, Object> error(String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", false);
        body.put("error", message);
        return body;
    }
}
