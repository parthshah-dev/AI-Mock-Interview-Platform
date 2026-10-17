package com.example.ai_interview_platform.interview.controller;

import com.example.ai_interview_platform.exception.ApiResponse;
import com.example.ai_interview_platform.interview.dto.InterviewSessionResponse;
import com.example.ai_interview_platform.interview.dto.StartInterviewRequest;
import com.example.ai_interview_platform.interview.dto.StartInterviewResponse;
import com.example.ai_interview_platform.interview.dto.ProjectDefenseSummaryDto;
import com.example.ai_interview_platform.interview.dto.StartProjectDefenseRequest;
import com.example.ai_interview_platform.interview.service.InterviewInitializationService;
import com.example.ai_interview_platform.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.example.ai_interview_platform.interview.dto.EvaluationResponse;
import com.example.ai_interview_platform.interview.dto.AudioAnswerResponse;
import com.example.ai_interview_platform.interview.dto.TurnSubmitRequest;
import com.example.ai_interview_platform.interview.dto.TurnSubmitResponse;
import com.example.ai_interview_platform.interview.service.AdaptiveInterviewService;
import com.example.ai_interview_platform.interview.service.AnswerEvaluationService;
import com.example.ai_interview_platform.analytics.dto.InterviewReportResponse;
import com.example.ai_interview_platform.analytics.service.InterviewAnalyticsService;
import com.example.ai_interview_platform.interview.service.VoiceInterviewService;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
public class InterviewController {
    private final AdaptiveInterviewService adaptiveService;
    private final InterviewInitializationService initializationService;
    private final AnswerEvaluationService evaluationService;
    private final VoiceInterviewService voiceInterviewService;
    private final InterviewAnalyticsService analyticsService;

    @GetMapping("/project-defense/projects")
    public ResponseEntity<ApiResponse<List<ProjectDefenseSummaryDto>>> getProjectDefenseProjects(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        List<ProjectDefenseSummaryDto> projects = initializationService.getProjectsForUser(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Extracted resume projects retrieved successfully", projects));
    }

    @PostMapping("/project-defense/start")
    public ResponseEntity<ApiResponse<StartInterviewResponse>> startProjectDefense(
            @Valid @RequestBody StartProjectDefenseRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        StartInterviewResponse response = initializationService.startProjectDefenseInterview(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Project Defense interview started successfully", response));
    }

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

    @PostMapping(value = "/{id}/audio-answer", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<AudioAnswerResponse>> submitAudioAnswer(
            @PathVariable Long id,
            @RequestParam("audio") MultipartFile audio,
            @RequestParam(value = "turnNumber", required = false) Integer turnNumber,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        AudioAnswerResponse response = voiceInterviewService.submitAudioAnswer(id, audio, turnNumber, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Audio answer submitted successfully", response));
    }

    @PostMapping("/{id}/abandon")
    public ResponseEntity<ApiResponse<Void>> abandonInterview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        
        adaptiveService.abandonInterview(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Interview abandoned successfully", null));
    }

    @PostMapping("/abandon-active")
    public ResponseEntity<ApiResponse<Void>> abandonActiveInterviews(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        adaptiveService.abandonActiveInterviews(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Active interview sessions abandoned successfully", null));
    }

    @GetMapping("/{id}/evaluations")
    public ResponseEntity<ApiResponse<List<EvaluationResponse>>> getEvaluations(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        List<EvaluationResponse> responses = evaluationService.getEvaluationsForSession(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Evaluations retrieved successfully", responses));
    }

    @GetMapping("/{id}/turns/{turnNumber}/evaluation")
    public ResponseEntity<ApiResponse<EvaluationResponse>> getEvaluationForTurn(
            @PathVariable Long id,
            @PathVariable Integer turnNumber,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        EvaluationResponse response = evaluationService.getEvaluationForTurn(id, turnNumber, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Evaluation retrieved successfully", response));
    }

    @GetMapping("/{id}/report")
    public ResponseEntity<ApiResponse<InterviewReportResponse>> getInterviewReport(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        InterviewReportResponse report = analyticsService.getInterviewReport(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Interview report retrieved successfully", report));
    }
}