package com.example.ai_interview_platform.analytics.dto;

import com.example.ai_interview_platform.interview.dto.EvaluationScoresDto;
import com.example.ai_interview_platform.interview.enums.EvaluationStatus;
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
public class QuestionFeedbackDto {
    private Integer turnNumber;
    private String question;
    private String answer;
    private EvaluationStatus status;
    private Double score;
    private EvaluationScoresDto scores;
    @Builder.Default
    private List<String> strengths = new ArrayList<>();
    @Builder.Default
    private List<String> weaknesses = new ArrayList<>();
    private String idealAnswer;
    private String feedback;
    private String topic;
    private LocalDateTime createdAt;
}
