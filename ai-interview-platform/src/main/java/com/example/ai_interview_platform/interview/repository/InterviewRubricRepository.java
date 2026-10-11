package com.example.ai_interview_platform.interview.repository;

import com.example.ai_interview_platform.interview.entity.InterviewRubric;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface InterviewRubricRepository extends JpaRepository<InterviewRubric, Long> {
    Optional<InterviewRubric> findBySessionId(Long sessionId);
}

