package com.example.ai_interview_platform.practice.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubmitTestRequest {
    private Integer timeTakenSeconds;
}
