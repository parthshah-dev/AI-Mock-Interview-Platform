package com.example.ai_interview_platform.analytics.dto;

import com.example.ai_interview_platform.interview.enums.Difficulty;
import com.example.ai_interview_platform.interview.enums.InterviewType;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewReportResponse {
    private Long interviewId;
    private String role;
    private Difficulty difficulty;
    private InterviewType interviewType;
    private Long projectId;
    private String projectName;
    private String projectDescription;
    private SessionStatus status;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private Integer totalQuestions;
    private Integer answeredQuestions;
    private Integer evaluatedQuestions;
    private Integer pendingEvaluations;
    private Integer failedEvaluations;
    private Long durationSeconds;
    private Double overallScore;
    private ScoreBreakdownDto scoreBreakdown;
    @Builder.Default
    private List<TopicPerformanceDto> topicPerformance = new ArrayList<>();
    @Builder.Default
    private List<String> strengths = new ArrayList<>();
    @Builder.Default
    private List<String> weaknesses = new ArrayList<>();
    @Builder.Default
    private List<ImprovementRecommendationDto> improvementRecommendations = new ArrayList<>();
    private Boolean evaluationCompleted;
    private String summary;
    @Builder.Default
    private List<QuestionFeedbackDto> questions = new ArrayList<>();
}
