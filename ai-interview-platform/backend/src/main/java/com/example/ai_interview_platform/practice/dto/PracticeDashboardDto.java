package com.example.ai_interview_platform.practice.dto;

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
public class PracticeDashboardDto {
    private PracticeDashboardSummaryDto summary;

    @Builder.Default
    private List<PracticeTopicCardDto> recommendedTopics = new ArrayList<>();

    @Builder.Default
    private List<PracticeTopicCardDto> allTopics = new ArrayList<>();

    @Builder.Default
    private List<PracticeSourceInterviewDto> completedInterviews = new ArrayList<>();

    @Builder.Default
    private List<PracticeHistoryItemDto> recentSessions = new ArrayList<>();
}
