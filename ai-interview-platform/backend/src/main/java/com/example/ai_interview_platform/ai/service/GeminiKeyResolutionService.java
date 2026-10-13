package com.example.ai_interview_platform.ai.service;

import com.example.ai_interview_platform.ai.dto.AiProviderConfigResponse;
import com.example.ai_interview_platform.ai.dto.ResolvedGeminiCredentials;
import com.example.ai_interview_platform.ai.entity.UserAiConfiguration;
import com.example.ai_interview_platform.ai.repository.UserAiConfigurationRepository;
import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpStatusCodeException;

import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiKeyResolutionService {

    private final UserAiConfigurationRepository aiConfigurationRepository;
    private final UserRepository userRepository;
    private final AiKeyEncryptionService encryptionService;
    private final GeminiKeyValidationService validationService;

    @Value("${ai.gemini.api.key:}")
    private String defaultApiKey;

    public ResolvedGeminiCredentials resolveForUser(Long userId) {
        if (userId != null) {
            Optional<UserAiConfiguration> configOpt = aiConfigurationRepository.findByUserId(userId);
            if (configOpt.isPresent()) {
                UserAiConfiguration config = configOpt.get();
                if (config.isKeyConfigured() && config.isKeyValidated() && config.getEncryptedApiKey() != null) {
                    try {
                        String decryptedKey = encryptionService.decrypt(config.getEncryptedApiKey());
                        if (decryptedKey != null && !decryptedKey.trim().isEmpty()) {
                            return ResolvedGeminiCredentials.personal(decryptedKey.trim());
                        }
                    } catch (Exception e) {
                        log.error("Failed to decrypt personal Gemini key for user {}", userId);
                    }
                }
            }
        }
        return ResolvedGeminiCredentials.defaultKey(defaultApiKey != null ? defaultApiKey.trim() : "");
    }

    public boolean hasActivePersonalKey(Long userId) {
        if (userId == null) {
            return false;
        }
        return aiConfigurationRepository.existsByUserIdAndKeyConfiguredTrueAndKeyValidatedTrue(userId);
    }

    @Transactional(readOnly = true)
    public AiProviderConfigResponse getUserConfiguration(Long userId) {
        boolean defaultAvailable = defaultApiKey != null && !defaultApiKey.trim().isEmpty();
        Optional<UserAiConfiguration> configOpt = aiConfigurationRepository.findByUserId(userId);

        if (configOpt.isPresent()) {
            UserAiConfiguration config = configOpt.get();
            if (config.isKeyConfigured() && config.isKeyValidated()) {
                return AiProviderConfigResponse.builder()
                        .provider("GOOGLE_GEMINI")
                        .mode("PERSONAL_KEY")
                        .keyConfigured(true)
                        .keyValidated(true)
                        .maskedApiKey("Configured")
                        .defaultKeyAvailable(defaultAvailable)
                        .build();
            }
        }

        return AiProviderConfigResponse.builder()
                .provider("GOOGLE_GEMINI")
                .mode("DEFAULT_KEY")
                .keyConfigured(false)
                .keyValidated(false)
                .maskedApiKey(null)
                .defaultKeyAvailable(defaultAvailable)
                .build();
    }

    @Transactional
    public AiProviderConfigResponse saveOrUpdatePersonalKey(Long userId, String rawApiKey) {
        if (rawApiKey == null || rawApiKey.trim().isEmpty()) {
            throw new BadRequestException("API key is required");
        }

        String cleanedKey = rawApiKey.trim();
        validationService.validateKey(cleanedKey);

        String encryptedKey = encryptionService.encrypt(cleanedKey);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        UserAiConfiguration config = aiConfigurationRepository.findByUserId(userId)
                .orElseGet(() -> UserAiConfiguration.builder().user(user).build());

        config.setEncryptedApiKey(encryptedKey);
        config.setKeyConfigured(true);
        config.setKeyValidated(true);

        aiConfigurationRepository.save(config);

        boolean defaultAvailable = defaultApiKey != null && !defaultApiKey.trim().isEmpty();
        return AiProviderConfigResponse.builder()
                .provider("GOOGLE_GEMINI")
                .mode("PERSONAL_KEY")
                .keyConfigured(true)
                .keyValidated(true)
                .maskedApiKey("Configured")
                .defaultKeyAvailable(defaultAvailable)
                .build();
    }

    @Transactional
    public AiProviderConfigResponse deletePersonalKey(Long userId) {
        aiConfigurationRepository.findByUserId(userId).ifPresent(aiConfigurationRepository::delete);

        boolean defaultAvailable = defaultApiKey != null && !defaultApiKey.trim().isEmpty();
        return AiProviderConfigResponse.builder()
                .provider("GOOGLE_GEMINI")
                .mode("DEFAULT_KEY")
                .keyConfigured(false)
                .keyValidated(false)
                .maskedApiKey(null)
                .defaultKeyAvailable(defaultAvailable)
                .build();
    }

    public void handleAiCallException(ResolvedGeminiCredentials credentials, Exception e) {
        if (credentials != null && credentials.isPersonalKey()) {
            if (e instanceof HttpStatusCodeException httpEx) {
                int status = httpEx.getStatusCode().value();
                if (status == 400 || status == 401 || status == 403) {
                    throw new BadRequestException("Personal Gemini API key is invalid or unauthorized. Please verify your key in AI Provider Settings.");
                } else if (status == 429) {
                    throw new BadRequestException("Personal Gemini API key quota exceeded or rate-limited by Google. Please check your Google AI Studio plan and billing.");
                } else if (httpEx.getStatusCode().is5xxServerError()) {
                    throw new BadRequestException("Google Gemini service is temporarily experiencing an issue. Please try again later.");
                }
            }
            throw new BadRequestException("AI request with personal Gemini key failed: " + (e.getMessage() != null ? e.getMessage() : "Provider error"));
        }

        if (e instanceof RuntimeException re) {
            throw re;
        }
        throw new RuntimeException("AI processing failed. Please try again later.", e);
    }
}
