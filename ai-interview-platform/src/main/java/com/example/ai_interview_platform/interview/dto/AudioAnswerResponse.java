package com.example.ai_interview_platform.interview.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AudioAnswerResponse {
    private String transcript;
    private Integer turnNumber;
    private String nextQuestion;
    private boolean isLastQuestion;
}
