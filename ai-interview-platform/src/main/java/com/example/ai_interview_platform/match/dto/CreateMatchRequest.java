package com.example.ai_interview_platform.match.dto;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data
public class CreateMatchRequest {
    @NotNull(message = "Resume ID is required")
    private Long resumeId;
    @NotNull(message = "Job Description ID is required")
    private Long jobDescriptionId;
}