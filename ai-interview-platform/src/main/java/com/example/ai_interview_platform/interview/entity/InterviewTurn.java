package com.example.ai_interview_platform.interview.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "interview_turns")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewTurn {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private InterviewSession session;

    private Integer turnNumber;

    @Column(columnDefinition = "TEXT")
    private String questionText;

    @Column(columnDefinition = "TEXT")
    private String answerText;

    @ElementCollection
    @CollectionTable(name = "turn_expected_topics", joinColumns = @JoinColumn(name = "turn_id"))
    @Column(name = "topic", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> expectedAnswerTopics = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;
}
