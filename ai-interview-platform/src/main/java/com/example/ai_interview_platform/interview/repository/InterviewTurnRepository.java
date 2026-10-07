package com.example.ai_interview_platform.interview.repository;

import com.example.ai_interview_platform.interview.entity.InterviewTurn;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InterviewTurnRepository extends JpaRepository<InterviewTurn, Long> {
    Optional<InterviewTurn> findBySessionIdAndTurnNumber(Long sessionId, Integer turnNumber);
    List<InterviewTurn> findAllBySessionIdOrderByTurnNumberAsc(Long sessionId);
}
