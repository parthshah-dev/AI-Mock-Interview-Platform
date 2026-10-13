package com.example.ai_interview_platform.practice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EvaluatePracticeRequest {

    @NotNull(message = "Practice session ID is required")
    private Long practiceSessionId;

    @NotNull(message = "Question ID is required")
    private Long questionId;

    @NotBlank(message = "Answer text cannot be blank")
    @Size(min = 2, max = 5000, message = "Answer length must be between 2 and 5000 characters")
    private String answerText;
}
