package com.example.ai_interview_platform.interview.dto;
import lombok.Data;
@Data
public class TurnSubmitResponse {
    private Integer turnNumber;
    private String nextQuestion;
    private boolean isLastQuestion;
}