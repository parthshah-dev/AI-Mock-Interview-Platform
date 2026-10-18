package com.example.ai_interview_platform.practice.dto;

import com.example.ai_interview_platform.interview.enums.EvaluationStatus;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PracticeQuestionDto {
    private Long id;
    private Integer questionNumber;
    private String topic;
    private String difficulty;
    private String questionText;
    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;
    private String selectedOption;
    private String correctOption;
    private Boolean isCorrect;
    private String explanation;
    private List<String> expectedAnswerTopics;
    private String candidateAnswer;
    private EvaluationStatus evaluationStatus;
    private Integer technicalScore;
    private Integer completenessScore;
    private Integer communicationScore;
    private Integer relevanceScore;
    private Double compositeScore;
    private List<String> strengths;
    private List<String> weaknesses;
    private String idealAnswer;
}
