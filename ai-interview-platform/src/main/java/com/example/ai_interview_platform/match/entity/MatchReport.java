package com.example.ai_interview_platform.match.entity;

import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.resume.entity.Resume;
import com.example.ai_interview_platform.job.entity.JobDescription;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "match_reports")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MatchReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_description_id", nullable = false)
    private JobDescription jobDescription;

    private double overallScore;

    @Embedded
    private ScoreBreakdown scoreBreakdown;

    @ElementCollection
    @CollectionTable(name = "match_matching_skills", joinColumns = @JoinColumn(name = "match_report_id"))
    @Builder.Default
    private List<MatchingSkill> matchingSkills = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "match_missing_skills", joinColumns = @JoinColumn(name = "match_report_id"))
    @Builder.Default
    private List<MissingSkill> missingSkills = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "match_strong_areas", joinColumns = @JoinColumn(name = "match_report_id"))
    @Column(name = "area")
    @Builder.Default
    private List<String> strongAreas = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "match_weak_areas", joinColumns = @JoinColumn(name = "match_report_id"))
    @Column(name = "area")
    @Builder.Default
    private List<String> weakAreas = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "match_prep_topics", joinColumns = @JoinColumn(name = "match_report_id"))
    @Column(name = "topic")
    @Builder.Default
    private List<String> recommendedPreparationTopics = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
