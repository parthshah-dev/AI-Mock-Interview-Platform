package com.example.ai_interview_platform.job.dto;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
@Data
public class JobAnalysisResponse {
    private Long id;
    private String jobTitle;
    private String company;
    private String experienceLevel;
    private String yearsOfExperience;
    private List<String> requiredSkills;
    private List<String> preferredSkills;
    private List<String> responsibilities;
    private List<String> technicalTopics;
    private List<String> educationRequirements;
    private List<String> softSkills;
    private String originalJobDescription;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}