package com.example.ai_interview_platform.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScoreBreakdownDto {
    private Double technicalAccuracy;
    private Double completeness;
    private Double communication;
    private Double relevance;
}
