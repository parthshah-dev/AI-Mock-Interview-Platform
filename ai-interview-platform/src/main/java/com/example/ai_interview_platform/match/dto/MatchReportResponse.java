package com.example.ai_interview_platform.match.dto;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
@Data
public class MatchReportResponse {
    private Long id;
    private Long resumeId;
    private Long jobDescriptionId;
    private String jobTitle;
    private double overallScore;
    private ScoreBreakdownDto scoreBreakdown;
    private List<MatchingSkillDto> matchingSkills;
    private List<MissingSkillDto> missingSkills;
    private List<String> strongAreas;
    private List<String> weakAreas;
    private List<String> recommendedPreparationTopics;
    private LocalDateTime createdAt;
}