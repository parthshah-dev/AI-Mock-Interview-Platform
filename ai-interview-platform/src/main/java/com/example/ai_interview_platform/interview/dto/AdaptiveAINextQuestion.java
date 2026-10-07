package com.example.ai_interview_platform.interview.dto;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;
@Data
public class AdaptiveAINextQuestion {
    @JsonProperty("interviewer_response")
    private String interviewerResponse;
    private String question;
    @JsonProperty("expected_answer_topics")
    private List<String> expectedAnswerTopics;
}