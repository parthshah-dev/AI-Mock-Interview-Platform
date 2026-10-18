package com.example.ai_interview_platform.practice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PracticeSourceInterviewDto {
    private Long id;
    private String role;
    private LocalDateTime date;
    private Double overallScore;
    private Integer questionCount;
}
