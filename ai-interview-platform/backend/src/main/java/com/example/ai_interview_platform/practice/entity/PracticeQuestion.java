package com.example.ai_interview_platform.practice.entity;

import com.example.ai_interview_platform.interview.enums.EvaluationStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "practice_questions", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"practice_session_id", "question_number"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PracticeQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "practice_session_id", nullable = false)
    private PracticeSession practiceSession;

    @Column(name = "question_number", nullable = false)
    private Integer questionNumber;

    @Column(name = "topic")
    private String topic;

    @Column(name = "difficulty")
    private String difficulty;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String questionText;

    @Column(name = "option_a", columnDefinition = "TEXT")
    private String optionA;

    @Column(name = "option_b", columnDefinition = "TEXT")
    private String optionB;

    @Column(name = "option_c", columnDefinition = "TEXT")
    private String optionC;

    @Column(name = "option_d", columnDefinition = "TEXT")
    private String optionD;

    @Column(name = "correct_option")
    private String correctOption;

    @Column(name = "selected_option")
    private String selectedOption;

    @Column(name = "is_correct")
    private Boolean isCorrect;

    @Column(columnDefinition = "TEXT")
    private String explanation;

    @ElementCollection
    @CollectionTable(name = "practice_question_expected_topics", joinColumns = @JoinColumn(name = "practice_question_id"))
    @Column(name = "topic")
    @Builder.Default
    private List<String> expectedAnswerTopics = new ArrayList<>();

    @Column(columnDefinition = "TEXT")
    private String candidateAnswer;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private EvaluationStatus evaluationStatus = EvaluationStatus.PENDING;

    private Integer technicalScore;

    private Integer completenessScore;

    private Integer communicationScore;

    private Integer relevanceScore;

    @ElementCollection
    @CollectionTable(name = "practice_question_strengths", joinColumns = @JoinColumn(name = "practice_question_id"))
    @Column(name = "strength")
    @Builder.Default
    private List<String> strengths = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "practice_question_weaknesses", joinColumns = @JoinColumn(name = "practice_question_id"))
    @Column(name = "weakness")
    @Builder.Default
    private List<String> weaknesses = new ArrayList<>();

    @Column(columnDefinition = "TEXT")
    private String idealAnswer;

    private String errorMessage;

    private LocalDateTime answeredAt;

    private LocalDateTime evaluatedAt;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
