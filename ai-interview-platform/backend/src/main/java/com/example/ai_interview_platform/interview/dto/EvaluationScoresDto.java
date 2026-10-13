package com.example.ai_interview_platform.interview.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EvaluationScoresDto {
    private Integer technicalAccuracy;
    private Integer completeness;
    private Integer communication;
    private Integer relevance;
}
