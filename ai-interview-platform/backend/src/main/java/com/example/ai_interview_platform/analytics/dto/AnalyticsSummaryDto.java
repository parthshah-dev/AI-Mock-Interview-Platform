package com.example.ai_interview_platform.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsSummaryDto {
    private Integer totalInterviews;
    private Integer completedInterviews;
    private Integer inProgressInterviews;
    private Integer abandonedInterviews;
    private Integer totalQuestions;
    private Integer evaluatedQuestions;
    private Double averageScore;
    private Double bestScore;
    private Double latestScore;
    private Integer pendingEvaluations;
    private Integer pendingInterviews;
}
