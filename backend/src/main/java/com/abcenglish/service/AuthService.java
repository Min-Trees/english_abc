package com.abcenglish.service;

import com.abcenglish.dto.AuthRequest;
import com.abcenglish.dto.AuthResponse;
import com.abcenglish.dto.RegisterRequest;
import com.abcenglish.entity.PasswordResetToken;
import com.abcenglish.entity.User;
import com.abcenglish.entity.UserLearningProfile;
import com.abcenglish.repository.PasswordResetTokenRepository;
import com.abcenglish.repository.UserLearningProfileRepository;
import com.abcenglish.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final UserLearningProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final PasswordResetTokenRepository passwordResetTokenRepository;

    public AuthService(UserRepository userRepository, UserLearningProfileRepository profileRepository,
                       PasswordEncoder passwordEncoder, JwtService jwtService,
                       PasswordResetTokenRepository passwordResetTokenRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
    }

    public Map<String, Object> register(RegisterRequest request) {
        Map<String, Object> result = new HashMap<String, Object>();

        if (request.getUsername() == null || request.getUsername().isBlank()) {
            result.put("success", false);
            result.put("message", "Username is required");
            return result;
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            result.put("success", false);
            result.put("message", "Password is required");
            return result;
        }
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            result.put("success", false);
            result.put("message", "Email is required");
            return result;
        }

        if (userRepository.existsByUsername(request.getUsername())) {
            result.put("success", false);
            result.put("message", "Username already exists");
            return result;
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            result.put("success", false);
            result.put("message", "Email already exists");
            return result;
        }

        User user = new User(request.getUsername(), request.getEmail(),
                passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setRole(User.Role.STUDENT);
        user.setLevel(User.Level.A1);
        user.setEnabled(true);

        if (request.getAgeGroup() != null) {
            try { user.setAgeGroup(User.AgeGroup.valueOf(request.getAgeGroup())); } catch (Exception ignored) {}
        }
        if (request.getLevel() != null) {
            try { user.setLevel(User.Level.valueOf(request.getLevel())); } catch (Exception ignored) {}
        }

        userRepository.save(user);

        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("userId", user.getId());
        String token = jwtService.generateToken(extraClaims, user.getUsername());
        AuthResponse authResponse = new AuthResponse(
                token, user.getId(), user.getUsername(),
                user.getEmail(), user.getRole().name(), user.getFullName()
        );

        result.put("success", true);
        result.put("message", "Registration successful");
        result.put("data", authResponse);
        return result;
    }

    public Map<String, Object> login(AuthRequest request) {
        Map<String, Object> result = new HashMap<String, Object>();

        String identifier = request.getUsername() == null ? "" : request.getUsername().trim();

        // Cho phép đăng nhập bằng username HOẶC email (người dùng hay gõ email).
        User user = userRepository.findByUsername(identifier).orElse(null);
        if (user == null && identifier.contains("@")) {
            user = userRepository.findByEmail(identifier.toLowerCase()).orElse(null);
        }
        if (user == null && identifier.contains("@") && !identifier.equals(identifier.toLowerCase())) {
            user = userRepository.findByEmail(identifier).orElse(null);
        }

        if (user == null || request.getPassword() == null
                || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            result.put("success", false);
            result.put("message", "Tên đăng nhập/email hoặc mật khẩu không đúng");
            return result;
        }

        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("userId", user.getId());
        String token = jwtService.generateToken(extraClaims, user.getUsername());
        AuthResponse authResponse = new AuthResponse(
                token, user.getId(), user.getUsername(),
                user.getEmail(), user.getRole().name(), user.getFullName()
        );

        result.put("success", true);
        result.put("message", "Login successful");
        result.put("data", authResponse);
        return result;
    }

    // ── Google Sign-In ────────────────────────────────────────────────

    /**
     * Đăng nhập / đăng ký bằng Google.
     *
     * - Nếu email đã tồn tại: đăng nhập luôn vào tài khoản đó.
     * - Nếu chưa tồn tại: tạo tài khoản mới (mật khẩu ngẫu nhiên, role STUDENT).
     *
     * @return AuthResponse + cờ newUser/onboardingCompleted để frontend quyết định
     *         điều hướng (onboarding -> placement test -> dashboard)
     */
    @Transactional
    public Map<String, Object> loginWithGoogle(String email, String fullName, String avatarUrl) {
        Map<String, Object> result = new HashMap<>();

        if (email == null || email.isBlank()) {
            result.put("success", false);
            result.put("error", "Google không trả về email hợp lệ");
            return result;
        }

        String normalizedEmail = email.trim().toLowerCase();
        boolean isNewUser = false;

        User user = userRepository.findByEmail(normalizedEmail).orElse(null);
        if (user == null) {
            String base = normalizedEmail.substring(0, normalizedEmail.indexOf('@')).replaceAll("[^a-z0-9._]", "");
            if (base.isBlank()) base = "user";
            String username = base;
            int suffix = 1;
            while (userRepository.existsByUsername(username)) {
                username = base + suffix++;
            }

            user = new User(username, normalizedEmail, passwordEncoder.encode(UUID.randomUUID().toString()));
            user.setFullName(fullName != null && !fullName.isBlank() ? fullName : username);
            user.setAvatarUrl(avatarUrl);
            user.setRole(User.Role.STUDENT);
            user.setLevel(User.Level.A1);
            user.setEnabled(true);
            user.setAgeGroup(User.AgeGroup.ADULT);
            userRepository.save(user);

            UserLearningProfile profile = new UserLearningProfile();
            profile.setUserId(user.getId());
            profile.setOnboardingCompleted(false);
            profile.setPlacementCompleted(false);
            profileRepository.save(profile);

            isNewUser = true;
        } else {
            boolean changed = false;
            if ((user.getFullName() == null || user.getFullName().isBlank())
                    && fullName != null && !fullName.isBlank()) {
                user.setFullName(fullName);
                changed = true;
            }
            if ((user.getAvatarUrl() == null || user.getAvatarUrl().isBlank())
                    && avatarUrl != null && !avatarUrl.isBlank()) {
                user.setAvatarUrl(avatarUrl);
                changed = true;
            }
            if (changed) userRepository.save(user);
        }

        if (!user.isEnabled()) {
            result.put("success", false);
            result.put("error", "Tài khoản đã bị khóa");
            return result;
        }

        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("userId", user.getId());
        String token = jwtService.generateToken(extraClaims, user.getUsername());
        AuthResponse authResponse = new AuthResponse(
                token, user.getId(), user.getUsername(),
                user.getEmail(), user.getRole().name(), user.getFullName()
        );

        UserLearningProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        boolean onboardingCompleted = profile != null && Boolean.TRUE.equals(profile.getOnboardingCompleted());

        result.put("success", true);
        result.put("message", isNewUser ? "Tạo tài khoản bằng Google thành công" : "Đăng nhập bằng Google thành công");
        result.put("newUser", isNewUser);
        result.put("onboardingCompleted", onboardingCompleted);
        result.put("data", authResponse);
        return result;
    }

    // ── Password reset ────────────────────────────────────────────────

    /**
     * Tạo OTP đặt lại mật khẩu cho email.
     * Trả về mã OTP để frontend hiển thị (trong môi trường thực tế sẽ gửi qua email).
     */
    @Transactional
    public Map<String, Object> requestPasswordReset(String email) {
        Map<String, Object> result = new HashMap<>();

        if (email == null || email.isBlank()) {
            result.put("success", false);
            result.put("error", "Email không được để trống");
            return result;
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            result.put("success", false);
            result.put("error", "Không tìm thấy tài khoản với email này");
            return result;
        }

        // Giới hạn gửi lại: tối đa 5 lần / giờ
        LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
        if (passwordResetTokenRepository.countByEmailAndCreatedAtAfter(email, oneHourAgo) >= 5) {
            result.put("success", false);
            result.put("error", "Bạn đã yêu cầu quá nhiều. Vui lòng thử lại sau 1 giờ.");
            return result;
        }

        // Vô hiệu hóa các OTP cũ
        passwordResetTokenRepository.deleteByEmail(email);

        String otp = String.format("%06d", new java.util.Random().nextInt(1_000_000));
        PasswordResetToken token = new PasswordResetToken(
                email, otp, user.getId(), LocalDateTime.now().plusMinutes(15));
        passwordResetTokenRepository.save(token);

        result.put("success", true);
        result.put("message", "Mã OTP đã được gửi tới email của bạn (hết hạn sau 15 phút)");
        // Trả về OTP để phục vụ trong môi trường demo — production sẽ gửi qua email/SMS
        result.put("otp", otp);
        return result;
    }

    /**
     * Xác thực OTP.
     */
    public Map<String, Object> verifyOtp(String email, String otp) {
        Map<String, Object> result = new HashMap<>();

        if (email == null || otp == null || email.isBlank() || otp.isBlank()) {
            result.put("success", false);
            result.put("error", "Thiếu email hoặc mã OTP");
            return result;
        }

        PasswordResetToken token = passwordResetTokenRepository
                .findFirstByEmailAndOtpAndUsedFalse(email, otp.trim())
                .orElse(null);

        if (token == null) {
            result.put("success", false);
            result.put("error", "Mã OTP không hợp lệ");
            return result;
        }
        if (token.getExpiresAt() != null && token.getExpiresAt().isBefore(LocalDateTime.now())) {
            result.put("success", false);
            result.put("error", "Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.");
            return result;
        }

        result.put("success", true);
        result.put("message", "Mã OTP hợp lệ");
        result.put("email", email);
        return result;
    }

    /**
     * Đặt lại mật khẩu bằng OTP.
     */
    @Transactional
    public Map<String, Object> resetPassword(String email, String otp, String newPassword) {
        Map<String, Object> result = new HashMap<>();

        if (email == null || otp == null || newPassword == null
                || email.isBlank() || otp.isBlank() || newPassword.isBlank()) {
            result.put("success", false);
            result.put("error", "Thiếu thông tin bắt buộc");
            return result;
        }
        if (newPassword.length() < 6) {
            result.put("success", false);
            result.put("error", "Mật khẩu phải có ít nhất 6 ký tự");
            return result;
        }

        PasswordResetToken token = passwordResetTokenRepository
                .findFirstByEmailAndOtpAndUsedFalse(email, otp.trim())
                .orElse(null);

        if (token == null) {
            result.put("success", false);
            result.put("error", "Mã OTP không hợp lệ");
            return result;
        }
        if (token.getExpiresAt() != null && token.getExpiresAt().isBefore(LocalDateTime.now())) {
            result.put("success", false);
            result.put("error", "Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.");
            return result;
        }

        User user = userRepository.findById(token.getUserId()).orElse(null);
        if (user == null) {
            result.put("success", false);
            result.put("error", "Không tìm thấy tài khoản");
            return result;
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        token.setUsed(true);
        passwordResetTokenRepository.save(token);

        result.put("success", true);
        result.put("message", "Đặt lại mật khẩu thành công");
        return result;
    }

    /**
     * Đổi mật khẩu khi đã đăng nhập.
     */
    @Transactional
    public Map<String, Object> changePassword(Long userId, String currentPassword, String newPassword) {
        Map<String, Object> result = new HashMap<>();

        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            result.put("success", false);
            result.put("error", "Không tìm thấy tài khoản");
            return result;
        }
        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            result.put("success", false);
            result.put("error", "Mật khẩu hiện tại không đúng");
            return result;
        }
        if (newPassword == null || newPassword.length() < 6) {
            result.put("success", false);
            result.put("error", "Mật khẩu mới phải có ít nhất 6 ký tự");
            return result;
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        result.put("success", true);
        result.put("message", "Đổi mật khẩu thành công");
        return result;
    }
}
