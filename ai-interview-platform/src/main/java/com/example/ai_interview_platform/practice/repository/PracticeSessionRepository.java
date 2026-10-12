package com.example.ai_interview_platform.practice.repository;

import com.example.ai_interview_platform.practice.entity.PracticeSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PracticeSessionRepository extends JpaRepository<PracticeSession, Long> {

    Optional<PracticeSession> findByIdAndUserId(Long id, Long userId);

    List<PracticeSession> findAllByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT DISTINCT ps FROM PracticeSession ps LEFT JOIN FETCH ps.questions WHERE ps.id = :id AND ps.user.id = :userId")
    Optional<PracticeSession> findByIdAndUserIdWithQuestions(@Param("id") Long id, @Param("userId") Long userId);
}
