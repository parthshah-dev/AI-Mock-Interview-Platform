package com.example.ai_interview_platform.interview.repository;

import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface InterviewSessionRepository extends JpaRepository<InterviewSession, Long> {
    Optional<InterviewSession> findByIdAndUserId(Long id, Long userId);

    boolean existsByUserIdAndStatus(Long userId, SessionStatus status);

    @Query("SELECT s FROM InterviewSession s WHERE s.user.id = :userId AND s.status = :status")
    List<InterviewSession> findAllByUserIdAndStatus(@Param("userId") Long userId, @Param("status") SessionStatus status);

    @Modifying
    @Query("UPDATE InterviewSession s SET s.status = 'ABANDONED', s.completedAt = :now WHERE s.status = 'IN_PROGRESS' AND COALESCE(s.updatedAt, s.createdAt, s.startedAt) < :cutoffTime")
    int autoAbandonStaleSessions(@Param("cutoffTime") LocalDateTime cutoffTime, @Param("now") LocalDateTime now);

    List<InterviewSession> findAllByUserIdOrderByCreatedAtAsc(Long userId);

    List<InterviewSession> findAllByUserIdOrderByCreatedAtDesc(Long userId);
}
