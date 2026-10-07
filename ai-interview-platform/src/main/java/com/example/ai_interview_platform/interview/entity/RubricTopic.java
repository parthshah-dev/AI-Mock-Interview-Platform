package com.example.ai_interview_platform.interview.entity;
import jakarta.persistence.Embeddable;
import lombok.*;
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RubricTopic {
    private String topic;
    private int weight;
}