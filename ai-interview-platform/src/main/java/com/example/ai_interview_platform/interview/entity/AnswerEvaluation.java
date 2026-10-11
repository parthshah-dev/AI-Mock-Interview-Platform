package com.example.ai_interview_platform.interview.entity;

import com.example.ai_interview_platform.interview.enums.EvaluationStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "answer_evaluations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnswerEvaluation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "turn_id", nullable = false, unique = true)
    private InterviewTurn interviewTurn;

    private Integer technicalScore;
    private Integer completenessScore;
    private Integer communicationScore;
    private Integer relevanceScore;

    @ElementCollection
    @CollectionTable(name = "evaluation_strengths", joinColumns = @JoinColumn(name = "evaluation_id"))
    @Column(name = "strength", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> strengths = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "evaluation_weaknesses", joinColumns = @JoinColumn(name = "evaluation_id"))
    @Column(name = "weakness", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> weaknesses = new ArrayList<>();

    @Column(columnDefinition = "TEXT")
    private String idealAnswer;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EvaluationStatus status;

    @Column(columnDefinition = "TEXT")
    private String errorMessage;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
