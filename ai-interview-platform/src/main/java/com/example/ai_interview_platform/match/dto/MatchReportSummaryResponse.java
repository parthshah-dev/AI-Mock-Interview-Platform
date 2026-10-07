package com.example.ai_interview_platform.match.dto;
import lombok.Data;
import java.time.LocalDateTime;
@Data
public class MatchReportSummaryResponse {
    private Long id;
    private Long resumeId;
    private Long jobDescriptionId;
    private String jobTitle;
    private double overallScore;
    private LocalDateTime createdAt;
}