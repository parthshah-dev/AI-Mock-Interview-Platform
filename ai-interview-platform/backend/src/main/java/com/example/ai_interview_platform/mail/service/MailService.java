package com.example.ai_interview_platform.mail.service;

public interface MailService {
    void sendVerificationEmail(String toEmail, String name, String otp);
    void sendPasswordResetEmail(String toEmail, String name, String otp);
}
