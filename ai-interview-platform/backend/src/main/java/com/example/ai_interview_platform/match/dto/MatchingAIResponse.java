package com.example.ai_interview_platform.match.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MatchingAIResponse {
    private List<MatchingSkillDto> matchingSkills;
    private List<MissingSkillDto> missingSkills;
    private List<String> missingRequiredSkills;
    private List<String> missingPreferredSkills;
    private List<String> strongAreas;
    private List<String> weakAreas;
    private List<String> recommendedPreparationTopics;

    public List<MissingSkillDto> getMissingSkills() {
        if (missingSkills != null && !missingSkills.isEmpty()) {
            return missingSkills;
        }
        List<MissingSkillDto> combined = new ArrayList<>();
        if (missingRequiredSkills != null) {
            for (String skill : missingRequiredSkills) {
                MissingSkillDto dto = new MissingSkillDto();
                dto.setSkill(skill);
                dto.setCategory("REQUIRED");
                dto.setReason("Missing required skill");
                combined.add(dto);
            }
        }
        if (missingPreferredSkills != null) {
            for (String skill : missingPreferredSkills) {
                MissingSkillDto dto = new MissingSkillDto();
                dto.setSkill(skill);
                dto.setCategory("PREFERRED");
                dto.setReason("Missing preferred skill");
                combined.add(dto);
            }
        }
        return combined;
    }
}