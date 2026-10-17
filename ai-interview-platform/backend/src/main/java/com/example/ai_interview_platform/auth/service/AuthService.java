package com.example.ai_interview_platform.auth.service;

import com.example.ai_interview_platform.auth.dto.*;
import com.example.ai_interview_platform.entity.EmailVerificationOtp;
import com.example.ai_interview_platform.entity.RefreshToken;
import com.example.ai_interview_platform.entity.Role;
import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.exception.UnauthorizedException;
import com.example.ai_interview_platform.mail.service.MailService;
import com.example.ai_interview_platform.repository.EmailVerificationOtpRepository;
import com.example.ai_interview_platform.repository.RefreshTokenRepository;
import com.example.ai_interview_platform.repository.UserRepository;
import com.example.ai_interview_platform.security.JwtTokenProvider;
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

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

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

    @Value("${jwt.access-token.expiration}")
    private long jwtExpirationInMs;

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
}
