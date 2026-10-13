package com.example.ai_interview_platform.match.dto;
import lombok.Data;
@Data
public class MatchingSkillDto {
    private String skill;
    private String category;
    private boolean matched;
    private String evidence;
}