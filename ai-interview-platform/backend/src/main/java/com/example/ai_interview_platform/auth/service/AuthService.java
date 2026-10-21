package com.example.ai_interview_platform.auth.service;

import com.example.ai_interview_platform.auth.dto.*;
import com.example.ai_interview_platform.entity.EmailVerificationOtp;
import com.example.ai_interview_platform.entity.PasswordResetChallenge;
import com.example.ai_interview_platform.entity.RefreshToken;
import com.example.ai_interview_platform.entity.Role;
import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.exception.UnauthorizedException;
import com.example.ai_interview_platform.mail.service.MailService;
import com.example.ai_interview_platform.repository.EmailVerificationOtpRepository;
import com.example.ai_interview_platform.repository.PasswordResetChallengeRepository;
import com.example.ai_interview_platform.repository.RefreshTokenRepository;
import com.example.ai_interview_platform.repository.UserRepository;
import com.example.ai_interview_platform.security.JwtTokenProvider;
import com.example.ai_interview_platform.security.PasswordResetRateLimiter;
import com.example.ai_interview_platform.security.UserPrincipal;
import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import com.example.ai_interview_platform.interview.repository.InterviewSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final EmailVerificationOtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final MailService mailService;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final RefreshTokenService refreshTokenService;
    private final RefreshTokenRepository refreshTokenRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final PasswordResetChallengeRepository passwordResetChallengeRepository;
    private final PasswordResetRateLimiter passwordResetRateLimiter;

    @Value("${jwt.access-token.expiration}")
    private long jwtExpirationInMs;

    @Value("${app.security.password-reset.token-expiration-seconds:600}")
    private long resetTokenExpirationSeconds;

    @Value("${app.security.password-reset.max-failed-attempts:5}")
    private int maxFailedAttempts;

    @Transactional
    public void registerUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            User existingUser = userRepository.findByEmail(request.getEmail()).get();
            if (existingUser.isEmailVerified()) {
                throw new BadRequestException("Email already in use");
            } else {
                // Resend OTP for unverified user instead of failing
                generateAndSendOtp(existingUser);
                return;
            }
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .emailVerified(false)
                .role(Role.USER)
                .build();

        user = userRepository.save(user);

        generateAndSendOtp(user);
    }

    @Transactional
    public void verifyEmail(VerifyEmailRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.isEmailVerified()) {
            throw new BadRequestException("Email is already verified");
        }

        EmailVerificationOtp otpEntity = otpRepository.findByUser(user)
                .orElseThrow(() -> new BadRequestException("No pending verification for this email"));

        if (otpEntity.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("OTP has expired");
        }

        if (!passwordEncoder.matches(request.getOtp(), otpEntity.getOtpHash())) {
            throw new BadRequestException("Invalid OTP");
        }

        user.setEmailVerified(true);
        userRepository.save(user);
        otpRepository.deleteByUser(user);
    }

    @Transactional
    public void resendOtp(ResendOtpRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.isEmailVerified()) {
            throw new BadRequestException("Email is already verified");
        }

        generateAndSendOtp(user);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid credentials");
        }

        if (!user.isEmailVerified()) {
            throw new UnauthorizedException("Please verify your email before logging in");
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = tokenProvider.generateToken(authentication);
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getId());

        return AuthResponse.builder()
                .accessToken(jwt)
                .refreshToken(refreshToken.getToken())
                .expiresIn(jwtExpirationInMs / 1000)
                .build();
    }

    public AuthResponse refreshToken(RefreshTokenRequest request) {
        return refreshTokenRepository.findByToken(request.getRefreshToken())
                .map(refreshTokenService::verifyExpiration)
                .map(RefreshToken::getUser)
                .map(user -> {
                    String token = tokenProvider.generateTokenFromUserId(user.getId(), user.getEmail(), "ROLE_" + user.getRole().name());
                    return AuthResponse.builder()
                            .accessToken(token)
                            .refreshToken(request.getRefreshToken())
                            .expiresIn(jwtExpirationInMs / 1000)
                            .build();
                })
                .orElseThrow(() -> new UnauthorizedException("Refresh token is not in database!"));
    }

    @Transactional
    public void logout(UserPrincipal userPrincipal) {
        if (userPrincipal != null && userPrincipal.getId() != null) {
            List<InterviewSession> activeSessions =
                    interviewSessionRepository.findAllByUserIdAndStatus(userPrincipal.getId(), SessionStatus.IN_PROGRESS);
            for (InterviewSession s : activeSessions) {
                s.setStatus(SessionStatus.ABANDONED);
                s.setCompletedAt(LocalDateTime.now());
                interviewSessionRepository.save(s);
            }
            refreshTokenService.deleteByUserId(userPrincipal.getId());
        }
    }

    private void generateAndSendOtp(User user) {
        SecureRandom random = new SecureRandom();
        int otp = 100000 + random.nextInt(900000);
        String otpStr = String.valueOf(otp);

        EmailVerificationOtp otpEntity = otpRepository.findByUser(user)
                .orElseGet(() -> EmailVerificationOtp.builder().user(user).build());

        otpEntity.setOtpHash(passwordEncoder.encode(otpStr));
        otpEntity.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        otpRepository.save(otpEntity);

        mailService.sendVerificationEmail(user.getEmail(), user.getName(), otpStr);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request, String clientIp) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        passwordResetRateLimiter.checkAndRecordOtpRequest(normalizedEmail, clientIp);

        Optional<User> userOptional = userRepository.findByEmail(normalizedEmail);
        if (userOptional.isEmpty()) {
            return;
        }

        User user = userOptional.get();
        passwordResetChallengeRepository.invalidateAllActiveForUser(user.getId());

        SecureRandom random = new SecureRandom();
        int otpInt = 100000 + random.nextInt(900000);
        String otp = String.valueOf(otpInt);

        PasswordResetChallenge challenge = PasswordResetChallenge.builder()
                .user(user)
                .otpHash(passwordEncoder.encode(otp))
                .purpose("PASSWORD_RESET")
                .createdAt(LocalDateTime.now())
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .failedAttempts(0)
                .otpConsumed(false)
                .invalidated(false)
                .resetTokenConsumed(false)
                .build();

        passwordResetChallengeRepository.save(challenge);

        mailService.sendPasswordResetEmail(user.getEmail(), user.getName(), otp);
    }

    @Transactional(noRollbackFor = BadRequestException.class)
    public VerifyResetOtpResponse verifyResetOtp(VerifyResetOtpRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new BadRequestException("Invalid email or OTP."));

        List<PasswordResetChallenge> activeChallenges =
                passwordResetChallengeRepository.findActiveChallengesForUserWithLock(user.getId(), "PASSWORD_RESET");

        if (activeChallenges.isEmpty()) {
            throw new BadRequestException("Invalid or expired OTP.");
        }

        PasswordResetChallenge challenge = activeChallenges.get(0);

        if (challenge.isInvalidated() || challenge.isOtpConsumed() || challenge.getFailedAttempts() >= maxFailedAttempts) {
            throw new BadRequestException("Invalid or expired OTP.");
        }

        if (challenge.getExpiresAt().isBefore(LocalDateTime.now())) {
            challenge.setInvalidated(true);
            passwordResetChallengeRepository.saveAndFlush(challenge);
            throw new BadRequestException("OTP has expired. Please request a new one.");
        }

        if (!passwordEncoder.matches(request.getOtp(), challenge.getOtpHash())) {
            int attempts = challenge.getFailedAttempts() + 1;
            challenge.setFailedAttempts(attempts);
            if (attempts >= maxFailedAttempts) {
                challenge.setInvalidated(true);
                passwordResetChallengeRepository.saveAndFlush(challenge);
                throw new BadRequestException("Maximum verification attempts exceeded. Please request a new OTP.");
            }
            passwordResetChallengeRepository.saveAndFlush(challenge);
            int remaining = maxFailedAttempts - attempts;
            throw new BadRequestException("Invalid OTP. " + remaining + " attempt(s) remaining.");
        }

        challenge.setOtpConsumed(true);
        challenge.setVerifiedAt(LocalDateTime.now());

        byte[] randomBytes = new byte[32];
        new SecureRandom().nextBytes(randomBytes);
        String rawResetToken = HexFormat.of().formatHex(randomBytes);

        challenge.setResetTokenHash(hashSha256(rawResetToken));
        challenge.setResetTokenExpiresAt(LocalDateTime.now().plusSeconds(resetTokenExpirationSeconds));
        challenge.setResetTokenConsumed(false);

        passwordResetChallengeRepository.saveAndFlush(challenge);

        return VerifyResetOtpResponse.builder()
                .resetToken(rawResetToken)
                .expiresIn(resetTokenExpirationSeconds)
                .build();
    }

    @Transactional(noRollbackFor = BadRequestException.class)
    public void resetPassword(ResetPasswordRequest request) {
        if (request.getNewPassword() == null || request.getNewPassword().length() < 8) {
            throw new BadRequestException("Password must be at least 8 characters");
        }

        String tokenHash = hashSha256(request.getResetToken());
        PasswordResetChallenge challenge = passwordResetChallengeRepository.findByResetTokenHashWithLock(tokenHash)
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset token."));

        if (challenge.isInvalidated() || challenge.isResetTokenConsumed() || !challenge.isOtpConsumed()) {
            throw new BadRequestException("Invalid or expired reset token.");
        }

        if (challenge.getResetTokenExpiresAt() == null || challenge.getResetTokenExpiresAt().isBefore(LocalDateTime.now())) {
            challenge.setInvalidated(true);
            passwordResetChallengeRepository.saveAndFlush(challenge);
            throw new BadRequestException("Reset token has expired. Please request a new password reset.");
        }

        User user = challenge.getUser();

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        challenge.setResetTokenConsumed(true);
        challenge.setInvalidated(true);
        passwordResetChallengeRepository.saveAndFlush(challenge);

        passwordResetChallengeRepository.invalidateAllActiveForUser(user.getId());

        List<InterviewSession> activeSessions =
                interviewSessionRepository.findAllByUserIdAndStatus(user.getId(), SessionStatus.IN_PROGRESS);
        for (InterviewSession s : activeSessions) {
            s.setStatus(SessionStatus.ABANDONED);
            s.setCompletedAt(LocalDateTime.now());
            interviewSessionRepository.save(s);
        }
        refreshTokenService.deleteByUserId(user.getId());
    }

    private String hashSha256(String input) {
        if (input == null) {
            return null;
        }
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encoded = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(encoded);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", e);
        }
    }
}
