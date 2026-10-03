import os

base_dir = "e:/Projects/AI Interview Platform/ai-interview-platform/src/main/java/com/example/ai_interview_platform"
package_prefix = "com.example.ai_interview_platform"

directories = [
    "config",
    "exception",
    "security",
    "auth/dto",
    "auth/controller",
    "auth/service",
    "user/dto",
    "user/controller",
    "user/service",
    "entity",
    "repository",
    "mail/service"
]

for d in directories:
    os.makedirs(os.path.join(base_dir, d), exist_ok=True)

files = {}

# 1. Config
files["config/AppConfig.java"] = f"""package {package_prefix}.config;

import org.modelmapper.ModelMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

@Configuration
public class AppConfig {{
    @Bean
    public ModelMapper modelMapper() {{
        return new ModelMapper();
    }}
    
    @Bean
    public RestTemplate restTemplate() {{
        return new RestTemplate();
    }}
}}
"""

files["config/SecurityConfig.java"] = f"""package {package_prefix}.config;

import {package_prefix}.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {{

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {{
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }}

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception {{
        return authenticationConfiguration.getAuthenticationManager();
    }}

    @Bean
    public PasswordEncoder passwordEncoder() {{
        return new BCryptPasswordEncoder();
    }}
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {{
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("*")); // Should be configured via env properties in real prod
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }}
}}
"""

# 2. Entity
files["entity/Role.java"] = f"""package {package_prefix}.entity;

public enum Role {{
    USER,
    ADMIN
}}
"""

files["entity/User.java"] = f"""package {package_prefix}.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private boolean emailVerified = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role = Role.USER;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}}
"""

files["entity/RefreshToken.java"] = f"""package {package_prefix}.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDateTime;

@Entity
@Table(name = "refresh_tokens")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefreshToken {{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String token;

    @OneToOne
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;

    @Column(nullable = false)
    private Instant expiryDate;

    @Column(nullable = false)
    private boolean revoked;
    
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {{
        this.createdAt = LocalDateTime.now();
    }}
}}
"""

files["entity/EmailVerificationOtp.java"] = f"""package {package_prefix}.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "email_verification_otps")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmailVerificationOtp {{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;

    @Column(nullable = false)
    private String otpHash;

    @Column(nullable = false)
    private LocalDateTime expiresAt;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {{
        this.createdAt = LocalDateTime.now();
    }}
}}
"""

# 3. Repository
files["repository/UserRepository.java"] = f"""package {package_prefix}.repository;

import {package_prefix}.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {{
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}}
"""

files["repository/RefreshTokenRepository.java"] = f"""package {package_prefix}.repository;

import {package_prefix}.entity.RefreshToken;
import {package_prefix}.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

import java.util.Optional;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {{
    Optional<RefreshToken> findByToken(String token);
    Optional<RefreshToken> findByUser(User user);
    
    @Modifying
    int deleteByUser(User user);
}}
"""

files["repository/EmailVerificationOtpRepository.java"] = f"""package {package_prefix}.repository;

import {package_prefix}.entity.EmailVerificationOtp;
import {package_prefix}.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

import java.util.Optional;

public interface EmailVerificationOtpRepository extends JpaRepository<EmailVerificationOtp, Long> {{
    Optional<EmailVerificationOtp> findByUser(User user);
    
    @Modifying
    void deleteByUser(User user);
}}
"""

# 4. Exception Handling
files["exception/ApiResponse.java"] = f"""package {package_prefix}.exception;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse<T> {{
    private boolean success;
    private String message;
    private T data;
    
    public static <T> ApiResponse<T> success(String message, T data) {{
        return new ApiResponse<>(true, message, data);
    }}
    
    public static <T> ApiResponse<T> error(String message) {{
        return new ApiResponse<>(false, message, null);
    }}
}}
"""

files["exception/GlobalExceptionHandler.java"] = f"""package {package_prefix}.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {{

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadRequestException(BadRequestException ex) {{
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(ex.getMessage()));
    }}

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleResourceNotFoundException(ResourceNotFoundException ex) {{
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(ex.getMessage()));
    }}

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnauthorizedException(UnauthorizedException ex) {{
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error(ex.getMessage()));
    }}

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidationExceptions(MethodArgumentNotValidException ex) {{
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {{
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        }});
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.<Map<String, String>>builder()
                        .success(false)
                        .message("Validation failed")
                        .data(errors)
                        .build());
    }}

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleAllOtherExceptions(Exception ex) {{
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("An unexpected error occurred"));
    }}
}}
"""

files["exception/BadRequestException.java"] = f"""package {package_prefix}.exception;
public class BadRequestException extends RuntimeException {{
    public BadRequestException(String message) {{ super(message); }}
}}"""

files["exception/ResourceNotFoundException.java"] = f"""package {package_prefix}.exception;
public class ResourceNotFoundException extends RuntimeException {{
    public ResourceNotFoundException(String message) {{ super(message); }}
}}"""

files["exception/UnauthorizedException.java"] = f"""package {package_prefix}.exception;
public class UnauthorizedException extends RuntimeException {{
    public UnauthorizedException(String message) {{ super(message); }}
}}"""

# 5. Security
files["security/UserPrincipal.java"] = f"""package {package_prefix}.security;

import {package_prefix}.entity.User;
import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;

@Getter
@AllArgsConstructor
public class UserPrincipal implements UserDetails {{

    private Long id;
    private String email;
    private String password;
    private Collection<? extends GrantedAuthority> authorities;
    private boolean emailVerified;

    public static UserPrincipal create(User user) {{
        GrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + user.getRole().name());

        return new UserPrincipal(
                user.getId(),
                user.getEmail(),
                user.getPassword(),
                Collections.singletonList(authority),
                user.isEmailVerified()
        );
    }}

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {{
        return authorities;
    }}

    @Override
    public String getPassword() {{
        return password;
    }}

    @Override
    public String getUsername() {{
        return email;
    }}

    @Override
    public boolean isAccountNonExpired() {{
        return true;
    }}

    @Override
    public boolean isAccountNonLocked() {{
        return true;
    }}

    @Override
    public boolean isCredentialsNonExpired() {{
        return true;
    }}

    @Override
    public boolean isEnabled() {{
        return true;
    }}
}}
"""

files["security/CustomUserDetailsService.java"] = f"""package {package_prefix}.security;

import {package_prefix}.entity.User;
import {package_prefix}.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {{

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {{
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        return UserPrincipal.create(user);
    }}
    
    @Transactional(readOnly = true)
    public UserDetails loadUserById(Long id) {{
        User user = userRepository.findById(id).orElseThrow(
            () -> new UsernameNotFoundException("User not found with id: " + id)
        );
        return UserPrincipal.create(user);
    }}
}}
"""

files["security/JwtTokenProvider.java"] = f"""package {package_prefix}.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

@Slf4j
@Component
public class JwtTokenProvider {{

    @Value("${{jwt.secret}}")
    private String jwtSecret;

    @Value("${{jwt.access-token.expiration}}")
    private long jwtExpirationInMs;

    private SecretKey getSigningKey() {{
        byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);
        return Keys.hmacShaKeyFor(keyBytes);
    }}

    public String generateToken(Authentication authentication) {{
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();

        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationInMs);

        return Jwts.builder()
                .subject(Long.toString(userPrincipal.getId()))
                .claim("email", userPrincipal.getEmail())
                .claim("role", userPrincipal.getAuthorities().iterator().next().getAuthority())
                .issuedAt(new Date())
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }}
    
    public String generateTokenFromUserId(Long userId, String email, String role) {{
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationInMs);

        return Jwts.builder()
                .subject(Long.toString(userId))
                .claim("email", email)
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }}

    public Long getUserIdFromJWT(String token) {{
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return Long.parseLong(claims.getSubject());
    }}

    public boolean validateToken(String authToken) {{
        try {{
            Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(authToken);
            return true;
        }} catch (SecurityException | MalformedJwtException e) {{
            log.error("Invalid JWT signature");
        }} catch (ExpiredJwtException e) {{
            log.error("Expired JWT token");
        }} catch (UnsupportedJwtException e) {{
            log.error("Unsupported JWT token");
        }} catch (IllegalArgumentException e) {{
            log.error("JWT claims string is empty.");
        }}
        return false;
    }}
}}
"""

files["security/JwtAuthenticationFilter.java"] = f"""package {package_prefix}.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {{

    private final JwtTokenProvider tokenProvider;
    private final CustomUserDetailsService customUserDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {{
        try {{
            String jwt = getJwtFromRequest(request);

            if (StringUtils.hasText(jwt) && tokenProvider.validateToken(jwt)) {{
                Long userId = tokenProvider.getUserIdFromJWT(jwt);

                UserDetails userDetails = customUserDetailsService.loadUserById(userId);
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                SecurityContextHolder.getContext().setAuthentication(authentication);
            }}
        }} catch (Exception ex) {{
            log.error("Could not set user authentication in security context", ex);
        }}

        filterChain.doFilter(request, response);
    }}

    private String getJwtFromRequest(HttpServletRequest request) {{
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {{
            return bearerToken.substring(7);
        }}
        return null;
    }}
}}
"""

# 6. Mail
files["mail/service/MailService.java"] = f"""package {package_prefix}.mail.service;

public interface MailService {{
    void sendVerificationEmail(String toEmail, String name, String otp);
}}
"""

files["mail/service/BrevoMailService.java"] = f"""package {package_prefix}.mail.service;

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
public class BrevoMailService implements MailService {{

    private final RestTemplate restTemplate;

    @Value("${{brevo.api.key}}")
    private String apiKey;

    @Value("${{brevo.sender.email}}")
    private String senderEmail;

    @Value("${{brevo.sender.name}}")
    private String senderName;

    private static final String BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

    @Override
    public void sendVerificationEmail(String toEmail, String name, String otp) {{
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("api-key", apiKey);

        Map<String, Object> body = new HashMap<>();
        body.put("sender", Map.of("name", senderName, "email", senderEmail));
        body.put("to", List.of(Map.of("email", toEmail, "name", name)));
        body.put("subject", "Email Verification - AI Interview Platform");
        
        String htmlContent = String.format(
            "<p>Hello %s,</p>" +
            "<p>Your verification code is:</p>" +
            "<h2>%s</h2>" +
            "<p>This code expires in 10 minutes.</p>" +
            "<p>If you did not request this code, you can ignore this email.</p>",
            name, otp
        );
        body.put("htmlContent", htmlContent);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        try {{
            restTemplate.postForEntity(BREVO_API_URL, entity, String.class);
            log.info("Verification email sent to {{}}", toEmail);
        }} catch (Exception e) {{
            log.error("Failed to send verification email to {{}}", toEmail, e);
        }}
    }}
}}
"""

# 7. DTOs
files["auth/dto/RegisterRequest.java"] = f"""package {package_prefix}.auth.dto;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
@Data
public class RegisterRequest {{
    @NotBlank(message = "Name is required")
    private String name;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;
    
    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;
}}"""

files["auth/dto/LoginRequest.java"] = f"""package {package_prefix}.auth.dto;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class LoginRequest {{
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;
    
    @NotBlank(message = "Password is required")
    private String password;
}}"""

files["auth/dto/VerifyEmailRequest.java"] = f"""package {package_prefix}.auth.dto;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;
@Data
public class VerifyEmailRequest {{
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;
    
    @NotBlank(message = "OTP is required")
    @Pattern(regexp = "^\\\\d{{6}}$", message = "OTP must be exactly 6 digits")
    private String otp;
}}"""

files["auth/dto/ResendOtpRequest.java"] = f"""package {package_prefix}.auth.dto;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class ResendOtpRequest {{
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;
}}"""

files["auth/dto/RefreshTokenRequest.java"] = f"""package {package_prefix}.auth.dto;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class RefreshTokenRequest {{
    @NotBlank(message = "Refresh token is required")
    private String refreshToken;
}}"""

files["auth/dto/AuthResponse.java"] = f"""package {package_prefix}.auth.dto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {{
    private String accessToken;
    private String refreshToken;
    @Builder.Default
    private String tokenType = "Bearer";
    private long expiresIn;
}}"""

files["user/dto/UserResponse.java"] = f"""package {package_prefix}.user.dto;
import lombok.Data;
import java.time.LocalDateTime;
@Data
public class UserResponse {{
    private Long id;
    private String name;
    private String email;
    private boolean emailVerified;
    private String role;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}}"""

files["user/dto/UpdateUserRequest.java"] = f"""package {package_prefix}.user.dto;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class UpdateUserRequest {{
    @NotBlank(message = "Name cannot be empty")
    private String name;
}}"""

# 8. Services
files["auth/service/RefreshTokenService.java"] = f"""package {package_prefix}.auth.service;

import {package_prefix}.entity.RefreshToken;
import {package_prefix}.entity.User;
import {package_prefix}.exception.UnauthorizedException;
import {package_prefix}.repository.RefreshTokenRepository;
import {package_prefix}.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {{

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;

    @Value("${{jwt.refresh-token.expiration}}")
    private Long refreshTokenDurationMs;

    @Transactional
    public RefreshToken createRefreshToken(Long userId) {{
        User user = userRepository.findById(userId).orElseThrow();
        
        Optional<RefreshToken> existing = refreshTokenRepository.findByUser(user);
        if (existing.isPresent()) {{
            refreshTokenRepository.delete(existing.get());
        }}

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(UUID.randomUUID().toString())
                .expiryDate(Instant.now().plusMillis(refreshTokenDurationMs))
                .revoked(false)
                .build();

        return refreshTokenRepository.save(refreshToken);
    }}

    public RefreshToken verifyExpiration(RefreshToken token) {{
        if (token.getExpiryDate().compareTo(Instant.now()) < 0) {{
            refreshTokenRepository.delete(token);
            throw new UnauthorizedException("Refresh token was expired. Please make a new signin request");
        }}
        if (token.isRevoked()) {{
            throw new UnauthorizedException("Refresh token has been revoked.");
        }}
        return token;
    }}
    
    @Transactional
    public void deleteByUserId(Long userId) {{
        userRepository.findById(userId).ifPresent(refreshTokenRepository::deleteByUser);
    }}
}}
"""

files["auth/service/AuthService.java"] = f"""package {package_prefix}.auth.service;

import {package_prefix}.auth.dto.*;
import {package_prefix}.entity.EmailVerificationOtp;
import {package_prefix}.entity.RefreshToken;
import {package_prefix}.entity.Role;
import {package_prefix}.entity.User;
import {package_prefix}.exception.BadRequestException;
import {package_prefix}.exception.ResourceNotFoundException;
import {package_prefix}.exception.UnauthorizedException;
import {package_prefix}.mail.service.MailService;
import {package_prefix}.repository.EmailVerificationOtpRepository;
import {package_prefix}.repository.RefreshTokenRepository;
import {package_prefix}.repository.UserRepository;
import {package_prefix}.security.JwtTokenProvider;
import {package_prefix}.security.UserPrincipal;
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

@Service
@RequiredArgsConstructor
public class AuthService {{

    private final UserRepository userRepository;
    private final EmailVerificationOtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final MailService mailService;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final RefreshTokenService refreshTokenService;
    private final RefreshTokenRepository refreshTokenRepository;

    @Value("${{jwt.access-token.expiration}}")
    private long jwtExpirationInMs;

    @Transactional
    public void registerUser(RegisterRequest request) {{
        if (userRepository.existsByEmail(request.getEmail())) {{
            User existingUser = userRepository.findByEmail(request.getEmail()).get();
            if (existingUser.isEmailVerified()) {{
                throw new BadRequestException("Email already in use");
            }} else {{
                // Resend OTP for unverified user instead of failing
                generateAndSendOtp(existingUser);
                return;
            }}
        }}

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .emailVerified(false)
                .role(Role.USER)
                .build();

        user = userRepository.save(user);

        generateAndSendOtp(user);
    }}

    @Transactional
    public void verifyEmail(VerifyEmailRequest request) {{
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.isEmailVerified()) {{
            throw new BadRequestException("Email is already verified");
        }}

        EmailVerificationOtp otpEntity = otpRepository.findByUser(user)
                .orElseThrow(() -> new BadRequestException("No pending verification for this email"));

        if (otpEntity.getExpiresAt().isBefore(LocalDateTime.now())) {{
            throw new BadRequestException("OTP has expired");
        }}

        if (!passwordEncoder.matches(request.getOtp(), otpEntity.getOtpHash())) {{
            throw new BadRequestException("Invalid OTP");
        }}

        user.setEmailVerified(true);
        userRepository.save(user);
        otpRepository.deleteByUser(user);
    }}

    @Transactional
    public void resendOtp(ResendOtpRequest request) {{
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.isEmailVerified()) {{
            throw new BadRequestException("Email is already verified");
        }}

        generateAndSendOtp(user);
    }}

    public AuthResponse login(LoginRequest request) {{
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {{
            throw new UnauthorizedException("Invalid credentials");
        }}

        if (!user.isEmailVerified()) {{
            throw new UnauthorizedException("Please verify your email before logging in");
        }}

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
    }}

    public AuthResponse refreshToken(RefreshTokenRequest request) {{
        return refreshTokenRepository.findByToken(request.getRefreshToken())
                .map(refreshTokenService::verifyExpiration)
                .map(RefreshToken::getUser)
                .map(user -> {{
                    String token = tokenProvider.generateTokenFromUserId(user.getId(), user.getEmail(), "ROLE_" + user.getRole().name());
                    return AuthResponse.builder()
                            .accessToken(token)
                            .refreshToken(request.getRefreshToken())
                            .expiresIn(jwtExpirationInMs / 1000)
                            .build();
                }})
                .orElseThrow(() -> new UnauthorizedException("Refresh token is not in database!"));
    }}

    @Transactional
    public void logout(UserPrincipal userPrincipal) {{
        refreshTokenService.deleteByUserId(userPrincipal.getId());
    }}

    private void generateAndSendOtp(User user) {{
        otpRepository.findByUser(user).ifPresent(otpRepository::delete);

        SecureRandom random = new SecureRandom();
        int otp = 100000 + random.nextInt(900000); // 6-digit OTP
        String otpStr = String.valueOf(otp);

        EmailVerificationOtp otpEntity = EmailVerificationOtp.builder()
                .user(user)
                .otpHash(passwordEncoder.encode(otpStr))
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .build();

        otpRepository.save(otpEntity);

        mailService.sendVerificationEmail(user.getEmail(), user.getName(), otpStr);
    }}
}}
"""

files["user/service/UserService.java"] = f"""package {package_prefix}.user.service;

import {package_prefix}.entity.User;
import {package_prefix}.exception.ResourceNotFoundException;
import {package_prefix}.repository.UserRepository;
import {package_prefix}.user.dto.UpdateUserRequest;
import {package_prefix}.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {{

    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {{
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return modelMapper.map(user, UserResponse.class);
    }}

    @Transactional
    public UserResponse updateCurrentUser(Long userId, UpdateUserRequest request) {{
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        user.setName(request.getName());
        user = userRepository.save(user);
        
        return modelMapper.map(user, UserResponse.class);
    }}
}}
"""

# 9. Controllers
files["auth/controller/AuthController.java"] = f"""package {package_prefix}.auth.controller;

import {package_prefix}.auth.dto.*;
import {package_prefix}.auth.service.AuthService;
import {package_prefix}.exception.ApiResponse;
import {package_prefix}.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {{

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Void>> register(@Valid @RequestBody RegisterRequest request) {{
        authService.registerUser(request);
        return ResponseEntity.ok(ApiResponse.success("Registration successful. Verification OTP sent to email.", null));
    }}

    @PostMapping("/verify-email")
    public ResponseEntity<ApiResponse<Void>> verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {{
        authService.verifyEmail(request);
        return ResponseEntity.ok(ApiResponse.success("Email verified successfully.", null));
    }}

    @PostMapping("/resend-otp")
    public ResponseEntity<ApiResponse<Void>> resendOtp(@Valid @RequestBody ResendOtpRequest request) {{
        authService.resendOtp(request);
        return ResponseEntity.ok(ApiResponse.success("OTP resent successfully.", null));
    }}

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {{
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }}

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {{
        AuthResponse response = authService.refreshToken(request);
        return ResponseEntity.ok(ApiResponse.success("Token refreshed", response));
    }}

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(@AuthenticationPrincipal UserPrincipal userPrincipal) {{
        authService.logout(userPrincipal);
        return ResponseEntity.ok(ApiResponse.success("Logout successful", null));
    }}
}}
"""

files["user/controller/UserController.java"] = f"""package {package_prefix}.user.controller;

import {package_prefix}.exception.ApiResponse;
import {package_prefix}.security.UserPrincipal;
import {package_prefix}.user.dto.UpdateUserRequest;
import {package_prefix}.user.dto.UserResponse;
import {package_prefix}.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {{

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {{
        UserResponse response = userService.getCurrentUser(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("User profile fetched", response));
    }}

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> updateCurrentUser(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody UpdateUserRequest request) {{
        UserResponse response = userService.updateCurrentUser(userPrincipal.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("User profile updated", response));
    }}
}}
"""

for path, content in files.items():
    with open(os.path.join(base_dir, path), "w", encoding="utf-8") as f:
        f.write(content)

print("Files created successfully.")
