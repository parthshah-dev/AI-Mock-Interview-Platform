package com.example.ai_interview_platform.interview.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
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
public class EvaluationAIResponse {
    @JsonProperty("technical_score")
    private Integer technicalScore;

    @JsonProperty("completeness_score")
    private Integer completenessScore;

    @JsonProperty("communication_score")
    private Integer communicationScore;

    @JsonProperty("relevance_score")
    private Integer relevanceScore;

    @Builder.Default
    private List<String> strengths = new ArrayList<>();

    @Builder.Default
    private List<String> weaknesses = new ArrayList<>();

    @JsonProperty("ideal_answer")
    private String idealAnswer;
}
