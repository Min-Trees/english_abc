package com.abcenglish.controller;

import com.abcenglish.dto.UserDTO;
import com.abcenglish.service.JwtService;
import com.abcenglish.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * API hồ sơ người dùng hiện tại (dùng bởi frontend qua userAPI).
 */
@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class UserProfileController {

    private static final Logger log = LoggerFactory.getLogger(UserProfileController.class);

    private final UserService userService;
    private final JwtService jwtService;

    public UserProfileController(UserService userService, JwtService jwtService) {
        this.userService = userService;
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
     * Hồ sơ của người dùng hiện tại.
     */
    @GetMapping("/profile")
    public ResponseEntity<UserDTO> getProfile(HttpServletRequest request) {
        Long userId = extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).build();
        }
        UserDTO user = userService.getUserById(userId);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(user);
    }

    /**
     * Cập nhật hồ sơ.
     */
    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(HttpServletRequest request,
                                            @RequestBody Map<String, Object> updates) {
        Long userId = extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).build();
        }
        try {
            UserDTO updated = userService.updateProfile(userId, updates);
            if (updated == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    /**
     * Đổi mật khẩu.
     */
    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(HttpServletRequest request,
                                                               @RequestBody Map<String, String> passwords) {
        Long userId = extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
        }
        String oldPwd = passwords.get("oldPassword");
        String newPwd = passwords.get("newPassword");
        boolean success = userService.changePassword(userId, oldPwd, newPwd);
        return ResponseEntity.ok(Map.of(
                "success", success,
                "message", success ? "Đổi mật khẩu thành công" : "Không thể đổi mật khẩu"));
    }

    /**
     * Tải lên ảnh đại diện.
     */
    @PostMapping("/avatar")
    public ResponseEntity<Map<String, Object>> uploadAvatar(HttpServletRequest request,
                                                            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        Long userId = extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
        }
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(error("Tệp ảnh không hợp lệ"));
        }
        if (file.getSize() > 5 * 1024 * 1024) {
            return ResponseEntity.badRequest().body(error("Kích thước ảnh tối đa 5MB"));
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            return ResponseEntity.badRequest().body(error("Chỉ chấp nhận tệp ảnh"));
        }

        try {
            String fileName = userId + "_" + System.currentTimeMillis()
                    + (file.getOriginalFilename() != null && file.getOriginalFilename().contains(".")
                    ? file.getOriginalFilename().substring(file.getOriginalFilename().lastIndexOf('.')) : ".png");
            String uploadDir = System.getProperty("java.io.tmpdir") + "/abc-english-avatars";
            java.nio.file.Files.createDirectories(java.nio.file.Paths.get(uploadDir));
            java.nio.file.Path target = java.nio.file.Paths.get(uploadDir, fileName);
            file.transferTo(target.toFile());

            String avatarUrl = "/uploads/avatars/" + fileName;
            userService.updateProfile(userId, Map.of("avatarUrl", avatarUrl));

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("success", true);
            body.put("avatarUrl", avatarUrl);
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            log.error("Error uploading avatar: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Không thể tải lên ảnh đại diện"));
        }
    }

    private Map<String, Object> error(String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", false);
        body.put("error", message);
        return body;
    }
}
