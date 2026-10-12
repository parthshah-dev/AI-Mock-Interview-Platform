package com.example.ai_interview_platform.interview.repository;

import com.example.ai_interview_platform.interview.entity.AnswerEvaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AnswerEvaluationRepository extends JpaRepository<AnswerEvaluation, Long> {
    Optional<AnswerEvaluation> findByInterviewTurnId(Long turnId);

    boolean existsByInterviewTurnId(Long turnId);

    Optional<AnswerEvaluation> findByInterviewTurnSessionIdAndInterviewTurnTurnNumber(Long sessionId, Integer turnNumber);

    @Query("SELECT e FROM AnswerEvaluation e JOIN FETCH e.interviewTurn t WHERE t.session.id = :sessionId ORDER BY t.turnNumber ASC")
    List<AnswerEvaluation> findAllBySessionIdWithTurnOrderByTurnNumberAsc(@Param("sessionId") Long sessionId);

    @Query("SELECT e FROM AnswerEvaluation e JOIN FETCH e.interviewTurn t JOIN FETCH t.session s WHERE s.user.id = :userId ORDER BY s.createdAt ASC, t.turnNumber ASC")
    List<AnswerEvaluation> findAllByUserIdWithTurn(@Param("userId") Long userId);
}
