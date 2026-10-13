package com.example.ai_interview_platform.job.dto;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class JobAnalysisRequest {
    @NotBlank(message = "Job description must not be empty")
    private String jobDescription;
}