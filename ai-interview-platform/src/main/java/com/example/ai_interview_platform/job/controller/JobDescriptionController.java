package com.example.ai_interview_platform.job.controller;

import com.example.ai_interview_platform.exception.ApiResponse;
import com.example.ai_interview_platform.job.dto.JobAnalysisRequest;
import com.example.ai_interview_platform.job.dto.JobAnalysisResponse;
import com.example.ai_interview_platform.job.dto.JobDescriptionSummaryResponse;
import com.example.ai_interview_platform.job.service.JobDescriptionService;
import com.example.ai_interview_platform.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobDescriptionController {

    private final JobDescriptionService jobService;

    @PostMapping("/analyze")
    public ResponseEntity<ApiResponse<JobAnalysisResponse>> analyzeJobDescription(
            @Valid @RequestBody JobAnalysisRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        
        JobAnalysisResponse response = jobService.analyzeAndSave(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Job description analyzed successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<JobDescriptionSummaryResponse>>> getAllJobs(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<JobDescriptionSummaryResponse> responses = jobService.getAllJobsForUser(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Job descriptions retrieved successfully", responses));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<JobAnalysisResponse>> getJob(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        JobAnalysisResponse response = jobService.getJobById(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Job description retrieved successfully", response));
    }
}
