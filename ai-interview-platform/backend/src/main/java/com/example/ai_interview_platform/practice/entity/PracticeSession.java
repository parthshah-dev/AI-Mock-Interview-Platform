package com.example.ai_interview_platform.practice.entity;

import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.practice.enums.PracticeMode;
import com.example.ai_interview_platform.practice.enums.PracticeSessionStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "practice_sessions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PracticeSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String topic;

    @Enumerated(EnumType.STRING)
    @Column(name = "mode")
    @Builder.Default
    private PracticeMode mode = PracticeMode.MCQ_TEST;

    @Column(name = "difficulty")
    @Builder.Default
    private String difficulty = "MIXED";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_interview_session_id")
    private InterviewSession sourceInterviewSession;

    @Column(nullable = false)
    @Builder.Default
    private Integer questionCount = 10;

    @Column(nullable = false)
    @Builder.Default
    private Integer currentQuestionIndex = 1;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private PracticeSessionStatus status = PracticeSessionStatus.IN_PROGRESS;

    private Double overallScore;

    private Integer correctCount;

    private Integer incorrectCount;

    private Integer unansweredCount;

    private Integer durationMinutes;

    private Integer timeTakenSeconds;

    @Column(columnDefinition = "TEXT")
    private String revisionNotes;

    @OneToMany(mappedBy = "practiceSession", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("questionNumber ASC")
    @Builder.Default
    private List<PracticeQuestion> questions = new ArrayList<>();

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime completedAt;
}
