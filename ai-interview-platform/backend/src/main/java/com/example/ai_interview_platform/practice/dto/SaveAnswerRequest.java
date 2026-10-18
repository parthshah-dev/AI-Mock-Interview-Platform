package com.example.ai_interview_platform.practice.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SaveAnswerRequest {
    private String selectedOption;
}
