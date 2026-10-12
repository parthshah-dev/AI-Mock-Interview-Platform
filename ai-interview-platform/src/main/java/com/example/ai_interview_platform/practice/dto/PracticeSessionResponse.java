package com.example.ai_interview_platform.practice.dto;

import com.example.ai_interview_platform.practice.enums.PracticeSessionStatus;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PracticeSessionResponse {
    private Long id;
    private String topic;
    private Long sourceInterviewId;
    private Integer questionCount;
    private Integer currentQuestionIndex;
    private PracticeSessionStatus status;
    private Double overallScore;
    private PracticeQuestionDto currentQuestion;
    private List<PracticeQuestionDto> questions;
    private PracticeSummaryDto summary;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
}
