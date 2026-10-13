package com.example.ai_interview_platform.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResolvedGeminiCredentials {

    private String apiKey;
    private String mode;
    private boolean personalKey;

    public static ResolvedGeminiCredentials personal(String apiKey) {
        return ResolvedGeminiCredentials.builder()
                .apiKey(apiKey)
                .mode("PERSONAL_KEY")
                .personalKey(true)
                .build();
    }

    public static ResolvedGeminiCredentials defaultKey(String apiKey) {
        return ResolvedGeminiCredentials.builder()
                .apiKey(apiKey)
                .mode("DEFAULT_KEY")
                .personalKey(false)
                .build();
    }
}
