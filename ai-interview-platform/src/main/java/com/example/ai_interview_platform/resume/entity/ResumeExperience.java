package com.example.ai_interview_platform.resume.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "resume_experience")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeExperience {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    private String jobTitle;
    private String company;
    private String location;
    private String startDate;
    private String endDate;

    @ElementCollection
    @CollectionTable(name = "resume_experience_desc", joinColumns = @JoinColumn(name = "exp_id"))
    @Column(name = "description", columnDefinition = "TEXT")
    private List<String> description;

    @ElementCollection
    @CollectionTable(name = "resume_experience_tech", joinColumns = @JoinColumn(name = "exp_id"))
    @Column(name = "technology")
    private List<String> technologies;
}
