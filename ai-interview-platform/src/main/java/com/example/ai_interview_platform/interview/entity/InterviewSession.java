package com.example.ai_interview_platform.interview.entity;

import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.resume.entity.Resume;
import com.example.ai_interview_platform.job.entity.JobDescription;
import com.example.ai_interview_platform.match.entity.MatchReport;
import com.example.ai_interview_platform.interview.enums.Difficulty;
import com.example.ai_interview_platform.interview.enums.InterviewType;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import com.example.ai_interview_platform.resume.entity.ResumeProject;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "interview_sessions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewSession {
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
    @JoinColumn(name = "resume_project_id")
    private ResumeProject resumeProject;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_description_id")
    private JobDescription jobDescription;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_report_id")
    private MatchReport matchReport;

    private String role;

    @Enumerated(EnumType.STRING)
    private Difficulty difficulty;

    @Enumerated(EnumType.STRING)
    private InterviewType interviewType;

    private Integer questionCount;
    
    private Integer currentTurn;

    @Enumerated(EnumType.STRING)
    private SessionStatus status;

    private Double overallScore;

    private LocalDateTime startedAt;
    private LocalDateTime completedAt;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
