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

        @JsonProperty("topic")
        private String topic;

        @JsonProperty("difficulty")
        private String difficulty;

        @JsonProperty("question")
        private String question;

        @JsonProperty("optionA")
        private String optionA;

        @JsonProperty("optionB")
        private String optionB;

        @JsonProperty("optionC")
        private String optionC;

        @JsonProperty("optionD")
        private String optionD;

        @JsonProperty("correctOption")
        private String correctOption;

        @JsonProperty("explanation")
        private String explanation;

        @JsonProperty("expectedAnswerTopics")
        private List<String> expectedAnswerTopics;
    }
}
