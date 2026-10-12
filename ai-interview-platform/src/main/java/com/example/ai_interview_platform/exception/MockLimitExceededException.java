package com.example.ai_interview_platform.exception;

import com.example.ai_interview_platform.usage.dto.MockUsageDetailsDto;
import lombok.Getter;

@Getter
public class MockLimitExceededException extends RuntimeException {
    private final MockUsageDetailsDto details;

    public MockLimitExceededException(String message, MockUsageDetailsDto details) {
        super(message);
        this.details = details;
    }
}
