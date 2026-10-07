package com.example.ai_interview_platform.interview.dto;
import com.example.ai_interview_platform.interview.enums.Difficulty;
import com.example.ai_interview_platform.interview.enums.InterviewType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data
public class StartInterviewRequest {
    @NotNull(message = "Resume ID is required")
    private Long resumeId;
    @NotNull(message = "Job Description ID is required")
    private Long jobDescriptionId;
    @NotNull(message = "Match Report ID is required")
    private Long matchReportId;
    @NotBlank(message = "Role is required")
    private String role;
    @NotNull(message = "Difficulty is required")
    private Difficulty difficulty;
    @NotNull(message = "Interview Type is required")
    private InterviewType interviewType;
    @NotNull(message = "Question count is required")
    @Min(value = 5, message = "Minimum 5 questions required")
    @Max(value = 20, message = "Maximum 20 questions allowed")
    private Integer questionCount;
}