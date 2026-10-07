package com.example.ai_interview_platform.match.entity;
import jakarta.persistence.Embeddable;
import lombok.*;
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScoreBreakdown {
    private double requiredSkills;
    private double technicalTopics;
    private double experience;
    private double preferredSkills;
    private double education;
}