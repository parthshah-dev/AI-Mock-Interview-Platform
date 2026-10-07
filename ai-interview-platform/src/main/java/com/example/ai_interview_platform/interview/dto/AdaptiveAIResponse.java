package com.example.ai_interview_platform.interview.dto;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
@Data
public class AdaptiveAIResponse {
    private AdaptiveAIDecision decision;
    @JsonProperty("next_question")
    private AdaptiveAINextQuestion nextQuestion;
}