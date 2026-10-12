package com.example.ai_interview_platform.practice.dto;

import com.example.ai_interview_platform.practice.enums.PracticeSessionStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PracticeHistoryItemDto {
    private Long id;
    private String topic;
    private Integer questionCount;
    private PracticeSessionStatus status;
    private Double overallScore;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
}
