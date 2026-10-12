package com.example.ai_interview_platform.interview.dto;

import com.example.ai_interview_platform.interview.enums.Difficulty;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StartProjectDefenseRequest {

    @NotNull(message = "Resume ID is required")
    private Long resumeId;

    @NotNull(message = "Project ID is required")
    private Long projectId;

    @NotNull(message = "Difficulty is required")
    private Difficulty difficulty;

    @Min(value = 3, message = "Question count must be at least 3")
    @Max(value = 15, message = "Question count cannot exceed 15")
    private Integer questionCount;
}
