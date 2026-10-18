package com.example.ai_interview_platform.practice.dto;

import com.example.ai_interview_platform.analytics.dto.ImprovementRecommendationDto;
import com.example.ai_interview_platform.analytics.dto.ScoreBreakdownDto;
import com.example.ai_interview_platform.analytics.dto.TopicPerformanceDto;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PracticeSummaryDto {
    private String topic;
    private int totalQuestions;
    private int evaluatedQuestions;
    private Double averageScore;
    private ScoreBreakdownDto scoreBreakdown;
    private List<String> strengths;
    private List<String> weaknesses;
    private List<ImprovementRecommendationDto> improvementRecommendations;
    private List<PracticeQuestionDto> questionFeedback;

    @Builder.Default
    private List<TopicPerformanceDto> topicBreakdown = new ArrayList<>();
}
