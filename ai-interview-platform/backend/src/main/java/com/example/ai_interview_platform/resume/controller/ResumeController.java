package com.example.ai_interview_platform.resume.controller;

import com.example.ai_interview_platform.exception.ApiResponse;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.resume.dto.ResumeResponse;
import com.example.ai_interview_platform.resume.service.ResumeService;
import com.example.ai_interview_platform.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;

    @Value("${app.resume.max-file-size:5242880}") // 5MB default
    private long maxFileSize;

    @PostMapping
    public ResponseEntity<ApiResponse<ResumeResponse>> uploadResume(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        
        if (file.getSize() > maxFileSize) {
            throw new BadRequestException("File size exceeds the configured limit of " + (maxFileSize / (1024 * 1024)) + "MB");
        }

        ResumeResponse response = resumeService.processAndSaveResume(file, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Resume processed successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ResumeResponse>>> getAllResumes(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<ResumeResponse> responses = resumeService.getAllResumesForUser(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Resumes retrieved successfully", responses));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ResumeResponse>> getResume(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        ResumeResponse response = resumeService.getResumeById(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Resume retrieved successfully", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteResume(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        resumeService.deleteResume(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Resume deleted successfully", null));
    }
}
