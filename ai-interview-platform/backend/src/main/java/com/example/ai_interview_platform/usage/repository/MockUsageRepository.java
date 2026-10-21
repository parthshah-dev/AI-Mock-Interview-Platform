package com.example.ai_interview_platform.usage.repository;

import com.example.ai_interview_platform.usage.entity.MockUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface MockUsageRepository extends JpaRepository<MockUsage, Long> {

    @Query("SELECT COUNT(m) FROM MockUsage m WHERE m.user.id = :userId AND m.createdAt > :windowStart AND m.createdAt <= :now AND (m.status = com.example.ai_interview_platform.usage.enums.MockUsageStatus.COMMITTED OR (m.status = com.example.ai_interview_platform.usage.enums.MockUsageStatus.RESERVED AND m.expiresAt > :now))")
    long countActiveUsagesInWindow(@Param("userId") Long userId, @Param("windowStart") LocalDateTime windowStart, @Param("now") LocalDateTime now);

    @Query("SELECT m FROM MockUsage m WHERE m.user.id = :userId AND m.createdAt > :windowStart AND m.createdAt <= :now AND (m.status = com.example.ai_interview_platform.usage.enums.MockUsageStatus.COMMITTED OR (m.status = com.example.ai_interview_platform.usage.enums.MockUsageStatus.RESERVED AND m.expiresAt > :now)) ORDER BY m.createdAt ASC")
    List<MockUsage> findActiveUsagesInWindow(@Param("userId") Long userId, @Param("windowStart") LocalDateTime windowStart, @Param("now") LocalDateTime now);

    @Query("SELECT m FROM MockUsage m WHERE m.user.id = :userId AND m.createdAt > :windowStart AND m.createdAt <= :now AND m.status = com.example.ai_interview_platform.usage.enums.MockUsageStatus.COMMITTED ORDER BY m.createdAt ASC")
    List<MockUsage> findCommittedUsagesInWindow(@Param("userId") Long userId, @Param("windowStart") LocalDateTime windowStart, @Param("now") LocalDateTime now);

    boolean existsByInterviewSessionId(Long sessionId);

    Optional<MockUsage> findByInterviewSessionId(Long sessionId);

    List<MockUsage> findAllByUserId(Long userId);
}
