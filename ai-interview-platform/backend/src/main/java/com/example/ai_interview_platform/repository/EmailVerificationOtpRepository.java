package com.example.ai_interview_platform.repository;

import com.example.ai_interview_platform.entity.EmailVerificationOtp;
import com.example.ai_interview_platform.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

import java.util.Optional;

public interface EmailVerificationOtpRepository extends JpaRepository<EmailVerificationOtp, Long> {
    Optional<EmailVerificationOtp> findByUser(User user);
    
    @Modifying
    void deleteByUser(User user);
}
