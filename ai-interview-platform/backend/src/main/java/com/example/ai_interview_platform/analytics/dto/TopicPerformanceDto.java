package com.example.ai_interview_platform.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TopicPerformanceDto {
    private String topic;
    private Double score;
    private Integer questionCount;
    private String performanceLevel;
}
