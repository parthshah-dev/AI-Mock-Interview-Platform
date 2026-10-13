package com.example.ai_interview_platform.interview.service;

import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import com.example.ai_interview_platform.interview.repository.InterviewSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewSessionTimeoutService {

    private final InterviewSessionRepository sessionRepository;

    @Value("${app.interview.auto-abandon-timeout-minutes:60}")
    private long timeoutMinutes;

    @Scheduled(fixedDelayString = "${app.interview.auto-abandon-check-rate-ms:300000}")
    @Transactional
    public void autoAbandonStaleSessions() {
        LocalDateTime cutoffTime = LocalDateTime.now().minusMinutes(timeoutMinutes);
        int abandonedCount = sessionRepository.autoAbandonStaleSessions(cutoffTime, LocalDateTime.now());
        if (abandonedCount > 0) {
            log.info("Auto-abandoned {} stale interview session(s) inactive for more than {} minutes", abandonedCount, timeoutMinutes);
        }
    }

    @Transactional
    public boolean cleanupStaleSessionForUser(Long userId) {
        List<InterviewSession> inProgressSessions = sessionRepository.findAllByUserIdAndStatus(userId, SessionStatus.IN_PROGRESS);
        LocalDateTime cutoffTime = LocalDateTime.now().minusMinutes(timeoutMinutes);
        boolean hasActiveSession = false;

        for (InterviewSession session : inProgressSessions) {
            LocalDateTime lastActivity = session.getUpdatedAt() != null ? session.getUpdatedAt()
                    : (session.getCreatedAt() != null ? session.getCreatedAt() : session.getStartedAt());

            if (lastActivity != null && lastActivity.isBefore(cutoffTime)) {
                session.setStatus(SessionStatus.ABANDONED);
                session.setCompletedAt(LocalDateTime.now());
                sessionRepository.save(session);
                log.info("Auto-abandoned stale interview session {} for user {}", session.getId(), userId);
            } else {
                hasActiveSession = true;
            }
        }

        return hasActiveSession;
    }
}
