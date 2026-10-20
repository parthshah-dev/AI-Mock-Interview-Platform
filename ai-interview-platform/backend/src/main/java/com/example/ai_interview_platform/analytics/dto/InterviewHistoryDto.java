package com.example.ai_interview_platform.analytics.dto;

import com.example.ai_interview_platform.interview.enums.Difficulty;
import com.example.ai_interview_platform.interview.enums.InterviewType;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewHistoryDto {
    private Long interviewId;
    private String role;
    private LocalDateTime date;
    private InterviewType interviewType;
    private String projectName;
    private Difficulty difficulty;
    private SessionStatus status;
    private Double overallScore;
    private Integer evaluatedQuestions;
    private Integer totalQuestions;
    private Long durationSeconds;
    private String evaluationStatus;
    private Boolean hasPendingEvaluation;
}
