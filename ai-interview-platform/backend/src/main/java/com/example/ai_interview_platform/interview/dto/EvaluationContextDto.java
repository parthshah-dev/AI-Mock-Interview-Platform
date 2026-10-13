package com.example.ai_interview_platform.interview.dto;

import com.example.ai_interview_platform.interview.enums.Difficulty;
import com.example.ai_interview_platform.interview.enums.InterviewType;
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
public class EvaluationContextDto {
    private Long userId;
    private Long turnId;
    private Integer turnNumber;
    private String questionText;
    @Builder.Default
    private List<String> expectedAnswerTopics = new ArrayList<>();
    private String answerText;

    private String role;
    private Difficulty difficulty;
    private InterviewType interviewType;

    private String projectName;
    private String projectDescription;
    @Builder.Default
    private List<String> projectTechnologies = new ArrayList<>();

    @Builder.Default
    private List<String> resumeSkills = new ArrayList<>();
    @Builder.Default
    private List<String> resumeExperience = new ArrayList<>();
    @Builder.Default
    private List<String> jdRequiredSkills = new ArrayList<>();
    @Builder.Default
    private List<String> rubricTopics = new ArrayList<>();
    @Builder.Default
    private List<String> previousTurnsSummary = new ArrayList<>();
}
