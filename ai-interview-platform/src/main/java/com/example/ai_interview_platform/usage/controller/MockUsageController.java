package com.example.ai_interview_platform.usage.controller;

import com.example.ai_interview_platform.exception.ApiResponse;
import com.example.ai_interview_platform.security.UserPrincipal;
import com.example.ai_interview_platform.usage.dto.MockUsageStatusResponse;
import com.example.ai_interview_platform.usage.service.MockUsageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/usage")
@RequiredArgsConstructor
public class MockUsageController {

    private final MockUsageService usageService;

    @GetMapping("/mocks")
    public ResponseEntity<ApiResponse<MockUsageStatusResponse>> getMockUsage(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        MockUsageStatusResponse response = usageService.getUsageStatus(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Mock usage status retrieved successfully", response));
    }
}
