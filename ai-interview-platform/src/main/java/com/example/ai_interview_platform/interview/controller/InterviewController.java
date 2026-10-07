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

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
public class InterviewController {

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
}
