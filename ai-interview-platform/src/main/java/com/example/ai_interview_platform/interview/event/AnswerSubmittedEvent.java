package com.example.ai_interview_platform.interview.event;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AnswerSubmittedEvent {
    private final Long turnId;
}
