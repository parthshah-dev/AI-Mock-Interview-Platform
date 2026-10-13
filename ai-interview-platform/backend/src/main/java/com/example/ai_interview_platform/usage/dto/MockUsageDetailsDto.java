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
public class MockUsageDetailsDto {
    private String code;
    private Integer limit;
    private Integer used;
    private Integer remaining;
    private Integer windowHours;
    private Long retryAfterSeconds;
    private LocalDateTime nextAvailableAt;
}
