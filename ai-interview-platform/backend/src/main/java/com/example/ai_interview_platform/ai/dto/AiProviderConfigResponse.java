package com.example.ai_interview_platform.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiProviderConfigResponse {

    private String provider;
    private String mode;
    private boolean keyConfigured;
    private boolean keyValidated;
    private String maskedApiKey;
    private boolean defaultKeyAvailable;
}
