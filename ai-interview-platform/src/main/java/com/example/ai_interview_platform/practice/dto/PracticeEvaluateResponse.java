package com.example.ai_interview_platform.practice.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PracticeEvaluateResponse {
    private Long practiceSessionId;
    private PracticeEvaluationResultDto evaluatedQuestion;
    private PracticeQuestionDto nextQuestion;
    private boolean isSessionCompleted;
    private PracticeSummaryDto summary;
}
