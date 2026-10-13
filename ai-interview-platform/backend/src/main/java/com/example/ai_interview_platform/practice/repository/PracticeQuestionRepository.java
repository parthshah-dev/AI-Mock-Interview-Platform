package com.example.ai_interview_platform.practice.repository;

import com.example.ai_interview_platform.practice.entity.PracticeQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PracticeQuestionRepository extends JpaRepository<PracticeQuestion, Long> {

    Optional<PracticeQuestion> findByIdAndPracticeSessionId(Long id, Long practiceSessionId);

    Optional<PracticeQuestion> findByPracticeSessionIdAndQuestionNumber(Long practiceSessionId, Integer questionNumber);

    List<PracticeQuestion> findAllByPracticeSessionIdOrderByQuestionNumberAsc(Long practiceSessionId);

    @Query("SELECT pq FROM PracticeQuestion pq LEFT JOIN FETCH pq.expectedAnswerTopics WHERE pq.id = :id AND pq.practiceSession.id = :sessionId")
    Optional<PracticeQuestion> findByIdAndPracticeSessionIdWithTopics(@Param("id") Long id, @Param("sessionId") Long sessionId);
}
