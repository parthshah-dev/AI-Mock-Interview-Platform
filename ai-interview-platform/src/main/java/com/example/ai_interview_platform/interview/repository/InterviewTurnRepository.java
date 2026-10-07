package com.example.ai_interview_platform.interview.repository;

import com.example.ai_interview_platform.interview.entity.InterviewTurn;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterviewTurnRepository extends JpaRepository<InterviewTurn, Long> {
}
