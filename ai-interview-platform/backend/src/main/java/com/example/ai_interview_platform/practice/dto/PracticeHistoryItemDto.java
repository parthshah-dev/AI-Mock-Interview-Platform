package com.example.ai_interview_platform.practice.dto;

import com.example.ai_interview_platform.practice.enums.PracticeMode;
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
    private PracticeMode mode;
    private String difficulty;
    private Integer questionCount;
    private PracticeSessionStatus status;
    private Double overallScore;
    private Integer correctCount;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
}
