package com.example.ai_interview_platform.usage.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MockUsageStatusResponse {
    private Boolean unlimited;
    private String mode;
    private Integer limit;
    private Integer used;
    private Integer remaining;
    private Integer windowHours;
    private LocalDateTime nextAvailableAt;
}
