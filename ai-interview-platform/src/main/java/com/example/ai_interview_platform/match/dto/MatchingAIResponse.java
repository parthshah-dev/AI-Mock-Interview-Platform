package com.example.ai_interview_platform.match.dto;
import lombok.Data;
import java.util.List;
@Data
public class MatchingAIResponse {
    private List<MatchingSkillDto> matchingSkills;
    private List<MissingSkillDto> missingSkills;
    private List<String> strongAreas;
    private List<String> weakAreas;
    private List<String> recommendedPreparationTopics;
}