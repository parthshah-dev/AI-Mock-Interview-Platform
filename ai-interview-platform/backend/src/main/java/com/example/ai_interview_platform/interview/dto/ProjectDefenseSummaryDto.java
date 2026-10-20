package com.example.ai_interview_platform.interview.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectDefenseSummaryDto {
    private Long projectId;
    private Long resumeId;
    private String name;
    private String description;
    private List<String> technologies;
    private java.time.LocalDateTime resumeCreatedAt;
}
