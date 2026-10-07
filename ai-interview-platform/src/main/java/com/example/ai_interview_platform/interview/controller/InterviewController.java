package com.example.ai_interview_platform.interview.controller;

import com.example.ai_interview_platform.exception.ApiResponse;
import com.example.ai_interview_platform.interview.dto.InterviewSessionResponse;
import com.example.ai_interview_platform.interview.dto.StartInterviewRequest;
import com.example.ai_interview_platform.interview.dto.StartInterviewResponse;
import com.example.ai_interview_platform.interview.service.InterviewInitializationService;
import com.example.ai_interview_platform.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.example.ai_interview_platform.interview.dto.TurnSubmitRequest;
import com.example.ai_interview_platform.interview.dto.TurnSubmitResponse;
import com.example.ai_interview_platform.interview.service.AdaptiveInterviewService;

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
public class InterviewController {
    private final AdaptiveInterviewService adaptiveService;

    private final InterviewInitializationService initializationService;

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<StartInterviewResponse>> startInterview(
            @Valid @RequestBody StartInterviewRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        
        StartInterviewResponse response = initializationService.startInterview(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Interview started successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InterviewSessionResponse>> getInterview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        
        InterviewSessionResponse response = initializationService.getSession(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Interview session retrieved successfully", response));
    }

    @PostMapping("/{id}/turns")
    public ResponseEntity<ApiResponse<TurnSubmitResponse>> submitTurn(
            @PathVariable Long id,
            @Valid @RequestBody TurnSubmitRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        
        TurnSubmitResponse response = adaptiveService.submitTurn(id, request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Turn submitted successfully", response));
    }

    @PostMapping("/{id}/abandon")
    public ResponseEntity<ApiResponse<Void>> abandonInterview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        
        adaptiveService.abandonInterview(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Interview abandoned successfully", null));
    }
}