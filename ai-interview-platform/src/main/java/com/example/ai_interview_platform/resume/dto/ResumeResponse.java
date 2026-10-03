package com.example.ai_interview_platform.resume.dto;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
@Data
public class ResumeResponse {
    private Long id;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<String> skills;
    private List<ResumeEducationDto> education;
    private List<ResumeExperienceDto> experience;
    private List<ResumeProjectDto> projects;
    private List<ResumeCertificationDto> certifications;
    private List<String> technologies;
}