package com.example.ai_interview_platform.practice.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PracticeEvaluationAIResponse {
    @JsonProperty("technical_score")
    private Integer technicalScore;

    @JsonProperty("completeness_score")
    private Integer completenessScore;

    @JsonProperty("communication_score")
    private Integer communicationScore;

    @JsonProperty("relevance_score")
    private Integer relevanceScore;

    @JsonProperty("strengths")
    private List<String> strengths;

    @JsonProperty("weaknesses")
    private List<String> weaknesses;

    @JsonProperty("ideal_answer")
    private String idealAnswer;
}
