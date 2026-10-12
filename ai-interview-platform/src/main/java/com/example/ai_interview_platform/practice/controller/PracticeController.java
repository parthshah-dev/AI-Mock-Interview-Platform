package com.example.ai_interview_platform.practice.controller;

import com.example.ai_interview_platform.exception.ApiResponse;
import com.example.ai_interview_platform.practice.dto.*;
import com.example.ai_interview_platform.practice.service.PracticeEngineService;
import com.example.ai_interview_platform.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/practice")
@RequiredArgsConstructor
public class PracticeController {

    private final PracticeEngineService practiceEngineService;

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> generatePracticeSession(
            @Valid @RequestBody GeneratePracticeRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeSessionResponse response = practiceEngineService.generatePracticeSession(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice session generated successfully", response));
    }

    @PostMapping("/evaluate")
    public ResponseEntity<ApiResponse<PracticeEvaluateResponse>> evaluateAnswer(
            @Valid @RequestBody EvaluatePracticeRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeEvaluateResponse response = practiceEngineService.evaluateAnswer(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice answer evaluated successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> getPracticeSession(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeSessionResponse response = practiceEngineService.getPracticeSession(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice session retrieved successfully", response));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<PracticeHistoryItemDto>>> getPracticeHistory(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        List<PracticeHistoryItemDto> history = practiceEngineService.getPracticeHistory(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice history retrieved successfully", history));
    }
}
