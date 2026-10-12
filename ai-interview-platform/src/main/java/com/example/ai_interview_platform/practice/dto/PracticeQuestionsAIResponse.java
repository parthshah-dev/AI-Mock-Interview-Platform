package com.example.ai_interview_platform.practice.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PracticeQuestionsAIResponse {
    private String topic;
    private List<GeneratedQuestionItem> questions;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class GeneratedQuestionItem {
        @JsonProperty("questionNumber")
        private Integer questionNumber;

        @JsonProperty("question")
        private String question;

        @JsonProperty("expectedAnswerTopics")
        private List<String> expectedAnswerTopics;
    }
}
