package com.example.ai_interview_platform.interview.dto;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;
@Data
public class FirstQuestionAIResponse {
    private String question;
    @JsonProperty("expected_answer_topics")
    private List<String> expectedAnswerTopics;
}