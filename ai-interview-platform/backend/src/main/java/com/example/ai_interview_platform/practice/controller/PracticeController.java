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

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<PracticeDashboardDto>> getPracticeDashboard(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeDashboardDto dashboard = practiceEngineService.getPracticeDashboard(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice dashboard retrieved successfully", dashboard));
    }

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> generatePracticeSession(
            @Valid @RequestBody GeneratePracticeRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeSessionResponse response = practiceEngineService.generatePracticeSession(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice session generated successfully", response));
    }

    @GetMapping("/{practiceId}")
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> getPracticeSession(
            @PathVariable Long practiceId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeSessionResponse response = practiceEngineService.getPracticeSession(practiceId, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice session retrieved successfully", response));
    }

    @PutMapping("/{practiceId}/answers/{questionId}")
    public ResponseEntity<ApiResponse<PracticeQuestionDto>> saveAnswer(
            @PathVariable Long practiceId,
            @PathVariable Long questionId,
            @RequestBody SaveAnswerRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeQuestionDto response = practiceEngineService.saveAnswer(practiceId, questionId, request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Answer saved successfully", response));
    }

    @PostMapping("/{practiceId}/submit")
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> submitTest(
            @PathVariable Long practiceId,
            @RequestBody(required = false) SubmitTestRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeSessionResponse response = practiceEngineService.submitTest(practiceId, request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice test submitted successfully", response));
    }

    @GetMapping("/{practiceId}/result")
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> getTestResult(
            @PathVariable Long practiceId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeSessionResponse response = practiceEngineService.getPracticeSession(practiceId, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice test result retrieved successfully", response));
    }

    @PostMapping("/evaluate")
    public ResponseEntity<ApiResponse<PracticeEvaluateResponse>> evaluateAnswer(
            @Valid @RequestBody EvaluatePracticeRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeEvaluateResponse response = practiceEngineService.evaluateAnswer(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice answer evaluated successfully", response));
    }

    @PostMapping("/{practiceId}/evaluate")
    public ResponseEntity<ApiResponse<PracticeEvaluateResponse>> evaluateAnswerWithPath(
            @PathVariable Long practiceId,
            @Valid @RequestBody EvaluatePracticeRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        request.setPracticeSessionId(practiceId);
        PracticeEvaluateResponse response = practiceEngineService.evaluateAnswer(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice answer evaluated successfully", response));
    }

    @PostMapping("/{practiceId}/end")
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> endPracticeSession(
            @PathVariable Long practiceId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeSessionResponse response = practiceEngineService.abandonPracticeSession(practiceId, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice session ended successfully", response));
    }

    @PostMapping("/{practiceId}/abandon")
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> abandonPracticeSession(
            @PathVariable Long practiceId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        PracticeSessionResponse response = practiceEngineService.abandonPracticeSession(practiceId, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice session ended successfully", response));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<PracticeHistoryItemDto>>> getPracticeHistory(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        List<PracticeHistoryItemDto> history = practiceEngineService.getPracticeHistory(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Practice history retrieved successfully", history));
    }
}
