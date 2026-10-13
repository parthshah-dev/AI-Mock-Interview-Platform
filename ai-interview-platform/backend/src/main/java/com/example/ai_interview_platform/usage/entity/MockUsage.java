package com.example.ai_interview_platform.usage.entity;

import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.usage.enums.MockUsageStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "mock_usages", indexes = {
        @Index(name = "idx_mock_usages_user_created", columnList = "user_id, created_at"),
        @Index(name = "idx_mock_usages_status", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MockUsage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "interview_session_id", unique = true)
    private InterviewSession interviewSession;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private MockUsageStatus status;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime expiresAt;
}
