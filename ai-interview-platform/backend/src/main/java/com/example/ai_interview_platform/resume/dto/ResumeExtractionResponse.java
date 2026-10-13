package com.example.ai_interview_platform.resume.dto;
import lombok.Data;
import java.util.List;
@Data
public class ResumeExtractionResponse {
    private List<String> skills;
    private List<ResumeEducationDto> education;
    private List<ResumeExperienceDto> experience;
    private List<ResumeProjectDto> projects;
    private List<ResumeCertificationDto> certifications;
    private List<String> technologies;
}