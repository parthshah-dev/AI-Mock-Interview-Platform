package com.example.ai_interview_platform.resume.dto;
import lombok.Data;
import java.util.List;
@Data
public class ResumeExperienceDto {
    private String jobTitle;
    private String company;
    private String location;
    private String startDate;
    private String endDate;
    private List<String> description;
    private List<String> technologies;
}