package com.example.ai_interview_platform.match.controller;

import com.example.ai_interview_platform.exception.ApiResponse;
import com.example.ai_interview_platform.match.dto.CreateMatchRequest;
import com.example.ai_interview_platform.match.dto.MatchReportResponse;
import com.example.ai_interview_platform.match.dto.MatchReportSummaryResponse;
import com.example.ai_interview_platform.match.service.ResumeJobMatchingService;
import com.example.ai_interview_platform.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class MatchController {

    private final ResumeJobMatchingService matchService;

    @PostMapping
    public ResponseEntity<ApiResponse<MatchReportResponse>> createMatch(
            @Valid @RequestBody CreateMatchRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        
        MatchReportResponse response = matchService.createMatch(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Resume and job description matched successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<MatchReportSummaryResponse>>> getAllMatches(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<MatchReportSummaryResponse> responses = matchService.getAllMatchesForUser(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Match reports retrieved successfully", responses));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MatchReportResponse>> getMatch(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        MatchReportResponse response = matchService.getMatchById(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Match report retrieved successfully", response));
    }
}
