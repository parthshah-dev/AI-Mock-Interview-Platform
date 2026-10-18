package com.example.ai_interview_platform.practice.dto;

import com.example.ai_interview_platform.analytics.dto.TopicPerformanceDto;
import com.example.ai_interview_platform.practice.enums.PracticeMode;
import com.example.ai_interview_platform.practice.enums.PracticeSessionStatus;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PracticeSessionResponse {
    private Long id;
    private String topic;
    private PracticeMode mode;
    private String difficulty;
    private Long sourceInterviewId;
    private Integer questionCount;
    private Integer currentQuestionIndex;
    private PracticeSessionStatus status;
    private Double overallScore;
    private Integer correctCount;
    private Integer incorrectCount;
    private Integer unansweredCount;
    private Integer durationMinutes;
    private Integer timeTakenSeconds;
    private String revisionNotes;
    private PracticeQuestionDto currentQuestion;
    private List<PracticeQuestionDto> questions;
    private PracticeSummaryDto summary;

    @Builder.Default
    private List<TopicPerformanceDto> topicBreakdown = new ArrayList<>();

    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
}
