package com.example.ai_interview_platform.practice.dto;

import com.example.ai_interview_platform.practice.enums.PracticeMode;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GeneratePracticeRequest {

    private String topic;

    @Builder.Default
    private List<String> topics = new ArrayList<>();

    @Builder.Default
    private PracticeMode mode = PracticeMode.MCQ_TEST;

    @Builder.Default
    private String difficulty = "MIXED";

    private Long sourceInterviewId;

    private Integer durationMinutes;

    @Min(value = 1, message = "Question count must be at least 1")
    @Max(value = 30, message = "Question count cannot exceed 30")
    private Integer questionCount;

    public String getEffectiveTopic() {
        if (topic != null && !topic.trim().isEmpty()) {
            return topic.trim();
        }
        if (topics != null && !topics.isEmpty()) {
            return String.join(", ", topics);
        }
        return null;
    }

    public List<String> getEffectiveTopics() {
        if (topics != null && !topics.isEmpty()) {
            return topics;
        }
        if (topic != null && !topic.trim().isEmpty()) {
            return List.of(topic.trim().split(",\\s*"));
        }
        return List.of();
    }
}
