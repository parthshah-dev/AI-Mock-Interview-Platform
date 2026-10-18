package com.example.ai_interview_platform.practice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PracticeTopicCardDto {
    private String topic;
    private Double score;
    private Double scoreOutOfTen;
    private String priority;
    private String priorityLabel;
    private Integer questionCount;
    private Integer interviewsCount;
    private String reason;
}
