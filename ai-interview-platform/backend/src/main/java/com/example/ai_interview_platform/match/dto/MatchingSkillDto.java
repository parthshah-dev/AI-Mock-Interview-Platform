package com.example.ai_interview_platform.match.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MatchingSkillDto {
    private String skill;
    private String category;
    private boolean matched = true;
    private String evidence;
    private String matchType;
    private String context;

    public boolean isMatched() {
        return matched || matchType != null;
    }

    public String getEvidence() {
        return evidence != null ? evidence : context;
    }
}