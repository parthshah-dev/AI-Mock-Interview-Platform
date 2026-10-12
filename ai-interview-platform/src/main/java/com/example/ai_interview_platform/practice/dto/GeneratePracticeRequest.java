package com.example.ai_interview_platform.practice.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GeneratePracticeRequest {

    @NotBlank(message = "Topic is required")
    private String topic;

    private Long sourceInterviewId;

    @Min(value = 1, message = "Question count must be at least 1")
    @Max(value = 10, message = "Question count cannot exceed 10")
    private Integer questionCount;
}
