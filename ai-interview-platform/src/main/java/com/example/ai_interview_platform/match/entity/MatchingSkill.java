package com.example.ai_interview_platform.match.entity;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MatchingSkill {
    private String skill;
    private String category;
    @Column(columnDefinition = "TEXT")
    private String evidence;
}