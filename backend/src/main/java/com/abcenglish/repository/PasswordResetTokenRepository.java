package com.abcenglish.repository;

import com.abcenglish.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findFirstByEmailAndOtpAndUsedFalse(String email, String otp);

    List<PasswordResetToken> findByEmailAndUsedFalse(String email);

    void deleteByEmail(String email);

    long countByEmailAndCreatedAtAfter(String email, LocalDateTime after);
}
