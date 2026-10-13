package com.example.ai_interview_platform.ai.controller;

import com.example.ai_interview_platform.ai.dto.AiProviderConfigResponse;
import com.example.ai_interview_platform.ai.dto.UpdateAiKeyRequest;
import com.example.ai_interview_platform.ai.service.GeminiKeyResolutionService;
import com.example.ai_interview_platform.exception.ApiResponse;
import com.example.ai_interview_platform.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings/ai-provider")
@RequiredArgsConstructor
public class AiProviderSettingsController {

    private final GeminiKeyResolutionService keyResolutionService;

    @GetMapping
    public ResponseEntity<ApiResponse<AiProviderConfigResponse>> getConfiguration(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        AiProviderConfigResponse response = keyResolutionService.getUserConfiguration(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("AI provider configuration retrieved successfully", response));
    }

    @PutMapping("/gemini")
    public ResponseEntity<ApiResponse<AiProviderConfigResponse>> saveOrUpdateGeminiKey(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody UpdateAiKeyRequest request) {
        AiProviderConfigResponse response = keyResolutionService.saveOrUpdatePersonalKey(userPrincipal.getId(), request.getApiKey());
        return ResponseEntity.ok(ApiResponse.success("Personal Google Gemini key validated and saved successfully", response));
    }

    @DeleteMapping("/gemini")
    public ResponseEntity<ApiResponse<AiProviderConfigResponse>> deleteGeminiKey(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        AiProviderConfigResponse response = keyResolutionService.deletePersonalKey(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Personal Google Gemini key removed. Reverted to default key mode.", response));
    }
}
