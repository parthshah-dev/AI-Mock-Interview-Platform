package com.example.ai_interview_platform.resume.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "resume_education")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeEducation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    private String degree;
    private String field;
    private String institution;
    private String location;
    private String startDate;
    private String endDate;
    private String grade;
}
