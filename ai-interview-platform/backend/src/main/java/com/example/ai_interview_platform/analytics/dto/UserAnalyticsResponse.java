package com.example.ai_interview_platform.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserAnalyticsResponse {
    private AnalyticsSummaryDto summary;
    private ScoreBreakdownDto scoreBreakdown;
    @Builder.Default
    private List<PerformanceTrendDto> performanceTrend = new ArrayList<>();
    @Builder.Default
    private List<TopicPerformanceDto> topicPerformance = new ArrayList<>();
    @Builder.Default
    private List<String> recurringStrengths = new ArrayList<>();
    @Builder.Default
    private List<String> recurringWeaknesses = new ArrayList<>();
    @Builder.Default
    private List<ImprovementRecommendationDto> improvementRecommendations = new ArrayList<>();
    @Builder.Default
    private List<InterviewHistoryDto> interviewHistory = new ArrayList<>();
    @Builder.Default
    private List<String> keyInsights = new ArrayList<>();
}
