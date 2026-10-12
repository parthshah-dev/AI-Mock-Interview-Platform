package com.example.ai_interview_platform.resume.dto;
import lombok.Data;
import java.util.List;
@Data
public class ResumeProjectDto {
    private Long id;
    private String name;
    private String description;
    private List<String> technologies;
}