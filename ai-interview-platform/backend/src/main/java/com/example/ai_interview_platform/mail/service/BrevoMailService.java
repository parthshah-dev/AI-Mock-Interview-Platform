package com.example.ai_interview_platform.mail.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class BrevoMailService implements MailService {

    private final RestTemplate restTemplate;

    @Value("${brevo.api.key}")
    private String apiKey;

    @Value("${brevo.sender.email}")
    private String senderEmail;

    @Value("${brevo.sender.name}")
    private String senderName;

    private static final String BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

    @Override
    public void sendVerificationEmail(String toEmail, String name, String otp) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("api-key", apiKey);

        Map<String, Object> body = new HashMap<>();
        body.put("sender", Map.of("name", senderName, "email", senderEmail));
        body.put("to", List.of(Map.of("email", toEmail, "name", name)));
        body.put("subject", "Email Verification - AI Interview Platform");
        
        String htmlContent = String.format("""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Email Verification</title>
        </head>
        <body style="margin:0; padding:0; background-color:#f4f5fb;
                    font-family:Arial,Helvetica,sans-serif;">

            <table role="presentation" width="100%%" cellspacing="0"
                cellpadding="0" border="0"
                style="background-color:#f4f5fb; padding:40px 12px;">
                <tr>
                    <td align="center">

                        <table role="presentation" width="100%%"
                            cellspacing="0" cellpadding="0" border="0"
                            style="max-width:560px; background-color:#ffffff;
                                    border-radius:16px; overflow:hidden;
                                    box-shadow:0 8px 30px rgba(31,41,55,0.08);">

                            <!-- Header -->
                            <tr>
                                <td align="center"
                                    style="padding:32px 24px;
                                        background-color:#635bdb;
                                        background-image:linear-gradient(
                                        135deg,#635bdb,#4776e6);">

                                    <div style="font-size:28px; font-weight:700;
                                                color:#ffffff; letter-spacing:-0.5px;">
                                        PrepBuddy
                                    </div>

                                    <p style="margin:10px 0 0; color:#e8e9ff;
                                            font-size:14px; line-height:22px;">
                                        Your AI-powered interview preparation partner
                                    </p>
                                </td>
                            </tr>

                            <!-- Main content -->
                            <tr>
                                <td style="padding:36px 32px 24px;">

                                    <h1 style="margin:0 0 16px; color:#1f2937;
                                            font-size:25px; line-height:34px;
                                            font-weight:700;">
                                        Verify your email address
                                    </h1>

                                    <p style="margin:0 0 14px; color:#4b5563;
                                            font-size:15px; line-height:25px;">
                                        Hi %s,
                                    </p>

                                    <p style="margin:0 0 26px; color:#4b5563;
                                            font-size:15px; line-height:25px;">
                                        Welcome to PrepBuddy! We're excited to have
                                        you on board. Please use the verification
                                        code below to confirm your email address
                                        and activate your account.
                                    </p>

                                    <!-- OTP section -->
                                    <table role="presentation" width="100%%"
                                        cellspacing="0" cellpadding="0" border="0"
                                        style="background-color:#f5f3ff;
                                                border:1px solid #e5e0ff;
                                                border-radius:12px;">
                                        <tr>
                                            <td align="center" style="padding:24px 16px;">

                                                <p style="margin:0 0 12px;
                                                        color:#6b7280;
                                                        font-size:12px;
                                                        font-weight:700;
                                                        letter-spacing:2px;
                                                        text-transform:uppercase;">
                                                    Your verification code
                                                </p>

                                                <div style="display:inline-block;
                                                            padding:14px 24px;
                                                            background-color:#ffffff;
                                                            border:1px solid #e5e7eb;
                                                            border-radius:10px;
                                                            color:#5145cd;
                                                            font-size:34px;
                                                            line-height:42px;
                                                            font-weight:700;
                                                            letter-spacing:10px;
                                                            font-family:monospace;">
                                                    %s
                                                </div>

                                                <p style="margin:16px 0 0;
                                                        color:#6b7280;
                                                        font-size:13px;
                                                        line-height:20px;">
                                                    Enter this code on the verification
                                                    page to continue.
                                                </p>
                                            </td>
                                        </tr>
                                    </table>

                                    <!-- Expiry notice -->
                                    <table role="presentation" width="100%%"
                                        cellspacing="0" cellpadding="0" border="0"
                                        style="margin-top:24px;">
                                        <tr>
                                            <td width="36" valign="top"
                                                style="font-size:20px; padding-top:1px;">
                                                &#9200;
                                            </td>
                                            <td style="color:#4b5563; font-size:14px;
                                                    line-height:23px;">
                                                <strong style="color:#1f2937;">
                                                    Code expires in 10 minutes
                                                </strong>
                                                <br>
                                                For your security, please verify your
                                                email before the code expires.
                                            </td>
                                        </tr>
                                    </table>

                                    <p style="margin:28px 0 0; color:#6b7280;
                                            font-size:13px; line-height:22px;">
                                        If you didn't create a PrepBuddy account or
                                        request this verification code, you can
                                        safely ignore this email. Never share your
                                        code with anyone.
                                    </p>

                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td align="center"
                                    style="padding:22px 24px;
                                        background-color:#f9fafb;
                                        border-top:1px solid #eef0f4;">

                                    <p style="margin:0 0 8px; color:#6b7280;
                                            font-size:12px; line-height:20px;">
                                        Practice smarter. Get hired faster.
                                    </p>

                                    <p style="margin:0; color:#9ca3af;
                                            font-size:11px; line-height:18px;">
                                        &copy; 2026 PrepBuddy. All rights reserved.
                                        <br>
                                        This is an automated email. Please do not reply.
                                    </p>

                                </td>
                            </tr>

                        </table>

                    </td>
                </tr>
            </table>

        </body>
        </html>
        """, name, otp);
        body.put("htmlContent", htmlContent);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        try {
            restTemplate.postForEntity(BREVO_API_URL, entity, String.class);
            log.info("Verification email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send verification email to {}", toEmail, e);
        }
    }

    @Override
    public void sendPasswordResetEmail(String toEmail, String name, String otp) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("api-key", apiKey);

        String recipientName = (name != null && !name.trim().isEmpty()) ? name.trim() : "PrepBuddy User";
        String greetingName = (name != null && !name.trim().isEmpty()) ? name.trim() : "there";

        Map<String, Object> body = new HashMap<>();
        body.put("sender", Map.of("name", senderName, "email", senderEmail));
        body.put("to", List.of(Map.of("email", toEmail, "name", recipientName)));
        body.put("subject", "Reset Your Password - PrepBuddy");

        String htmlContent = String.format("""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Reset Your Password</title>
        </head>
        <body style="margin:0; padding:0; background-color:#f4f5fb; font-family:Arial,Helvetica,sans-serif;">
            <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f5fb; padding:40px 12px;">
                <tr>
                    <td align="center">
                        <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px; background-color:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 8px 30px rgba(31,41,55,0.08);">
                            <tr>
                                <td align="center" style="padding:32px 24px; background-color:#635bdb; background-image:linear-gradient(135deg,#635bdb,#4776e6);">
                                    <div style="font-size:28px; font-weight:700; color:#ffffff; letter-spacing:-0.5px;">
                                        PrepBuddy
                                    </div>
                                    <p style="margin:10px 0 0; color:#e8e9ff; font-size:14px; line-height:22px;">
                                        Your AI-powered interview preparation partner
                                    </p>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding:36px 32px 24px;">
                                    <h1 style="margin:0 0 16px; color:#1f2937; font-size:25px; line-height:34px; font-weight:700;">
                                        Reset your password
                                    </h1>
                                    <p style="margin:0 0 14px; color:#4b5563; font-size:15px; line-height:25px;">
                                        Hi %s,
                                    </p>
                                    <p style="margin:0 0 26px; color:#4b5563; font-size:15px; line-height:25px;">
                                        We received a request to reset your PrepBuddy account password. Use the verification code below to authorize your password reset.
                                    </p>
                                    <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f5f3ff; border:1px solid #e5e0ff; border-radius:12px;">
                                        <tr>
                                            <td align="center" style="padding:24px 16px;">
                                                <p style="margin:0 0 12px; color:#6b7280; font-size:12px; font-weight:700; letter-spacing:2px; text-transform:uppercase;">
                                                    Your password reset code
                                                </p>
                                                <div style="display:inline-block; padding:14px 24px; background-color:#ffffff; border:1px solid #e5e7eb; border-radius:10px; color:#5145cd; font-size:34px; line-height:42px; font-weight:700; letter-spacing:10px; font-family:monospace;">
                                                    %s
                                                </div>
                                                <p style="margin:16px 0 0; color:#6b7280; font-size:13px; line-height:20px;">
                                                    Enter this code on the password reset verification page to proceed.
                                                </p>
                                            </td>
                                        </tr>
                                    </table>
                                    <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" border="0" style="margin-top:24px;">
                                        <tr>
                                            <td width="36" valign="top" style="font-size:20px; padding-top:1px;">
                                                &#9200;
                                            </td>
                                            <td style="color:#4b5563; font-size:14px; line-height:23px;">
                                                <strong style="color:#1f2937;">
                                                    Code expires in 10 minutes
                                                </strong>
                                                <br>
                                                For your security, this code can only be used once.
                                            </td>
                                        </tr>
                                    </table>
                                    <p style="margin:28px 0 0; color:#6b7280; font-size:13px; line-height:22px;">
                                        If you did not request a password reset, you can safely ignore this email; your account remains secure. Never share your reset code with anyone.
                                    </p>
                                </td>
                            </tr>
                            <tr>
                                <td align="center" style="padding:22px 24px; background-color:#f9fafb; border-top:1px solid #eef0f4;">
                                    <p style="margin:0 0 8px; color:#6b7280; font-size:12px; line-height:20px;">
                                        Practice smarter. Get hired faster.
                                    </p>
                                    <p style="margin:0; color:#9ca3af; font-size:11px; line-height:18px;">
                                        &copy; 2026 PrepBuddy. All rights reserved.
                                        <br>
                                        This is an automated email. Please do not reply.
                                    </p>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </body>
        </html>
        """, greetingName, otp);
        body.put("htmlContent", htmlContent);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        try {
            restTemplate.postForEntity(BREVO_API_URL, entity, String.class);
            log.info("Password reset email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send password reset email to {}", toEmail, e);
        }
    }
}
