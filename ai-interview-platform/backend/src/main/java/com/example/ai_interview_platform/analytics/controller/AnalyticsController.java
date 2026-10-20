package com.example.ai_interview_platform.analytics.controller;

import com.example.ai_interview_platform.analytics.dto.UserAnalyticsResponse;
import com.example.ai_interview_platform.analytics.service.InterviewAnalyticsService;
import com.example.ai_interview_platform.exception.ApiResponse;
import com.example.ai_interview_platform.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final InterviewAnalyticsService analyticsService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserAnalyticsResponse>> getUserAnalytics(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(value = "range", required = false, defaultValue = "all") String range) {

        UserAnalyticsResponse response = analyticsService.getUserAnalytics(userPrincipal.getId(), range);
        return ResponseEntity.ok(ApiResponse.success("User analytics retrieved successfully", response));
    }
}
