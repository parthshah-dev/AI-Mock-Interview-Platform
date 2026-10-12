package com.example.ai_interview_platform.practice.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PracticeEvaluationResultDto {
    private Long questionId;
    private Integer questionNumber;
    private Integer technicalScore;
    private Integer completenessScore;
    private Integer communicationScore;
    private Integer relevanceScore;
    private Double compositeScore;
    private List<String> strengths;
    private List<String> weaknesses;
    private String idealAnswer;
}
