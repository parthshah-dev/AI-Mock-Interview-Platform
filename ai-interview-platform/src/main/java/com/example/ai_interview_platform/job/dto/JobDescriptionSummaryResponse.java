package com.example.ai_interview_platform.job.dto;
import lombok.Data;
import java.time.LocalDateTime;
@Data
public class JobDescriptionSummaryResponse {
    private Long id;
    private String jobTitle;
    private String company;
    private String experienceLevel;
    private LocalDateTime createdAt;
}