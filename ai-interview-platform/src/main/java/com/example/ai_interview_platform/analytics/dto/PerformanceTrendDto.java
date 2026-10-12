package com.example.ai_interview_platform.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PerformanceTrendDto {
    private Long interviewId;
    private String date;
    private String role;
    private Double score;
}
