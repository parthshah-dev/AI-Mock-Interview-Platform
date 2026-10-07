package com.example.ai_interview_platform.match.repository;

import com.example.ai_interview_platform.match.entity.MatchReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MatchReportRepository extends JpaRepository<MatchReport, Long> {
    List<MatchReport> findAllByUserId(Long userId);
    Optional<MatchReport> findByIdAndUserId(Long id, Long userId);
}
