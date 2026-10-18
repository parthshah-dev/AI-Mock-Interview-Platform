package com.example.ai_interview_platform.practice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PracticeDashboardSummaryDto {
    private int weakTopicsIdentified;
    private int practiceSessionsCompleted;
    private int questionsPracticed;
    private Double averagePracticeScore;
}
