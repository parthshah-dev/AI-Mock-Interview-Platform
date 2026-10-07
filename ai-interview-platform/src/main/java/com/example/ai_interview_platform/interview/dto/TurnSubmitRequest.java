package com.example.ai_interview_platform.interview.dto;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class TurnSubmitRequest {
    @NotBlank(message = "Answer text cannot be blank")
    private String answerText;
}