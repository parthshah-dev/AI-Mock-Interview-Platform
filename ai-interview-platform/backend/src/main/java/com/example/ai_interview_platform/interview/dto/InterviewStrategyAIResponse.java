package com.example.ai_interview_platform.interview.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class InterviewStrategyAIResponse {
    private List<RubricTopicAIResponse> rubric;
    @JsonProperty("first_question")
    private FirstQuestionAIResponse firstQuestion;
}
