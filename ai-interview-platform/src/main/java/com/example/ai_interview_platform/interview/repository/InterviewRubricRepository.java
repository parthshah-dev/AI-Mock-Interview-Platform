package com.example.ai_interview_platform.interview.repository;

import com.example.ai_interview_platform.interview.entity.InterviewRubric;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterviewRubricRepository extends JpaRepository<InterviewRubric, Long> {
}
