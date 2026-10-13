package com.example.ai_interview_platform.usage.service;

import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.exception.MockLimitExceededException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.repository.UserRepository;
import com.example.ai_interview_platform.usage.dto.MockUsageDetailsDto;
import com.example.ai_interview_platform.usage.dto.MockUsageReservation;
import com.example.ai_interview_platform.usage.dto.MockUsageStatusResponse;
import com.example.ai_interview_platform.usage.entity.MockUsage;
import com.example.ai_interview_platform.usage.enums.MockUsageStatus;
import com.example.ai_interview_platform.usage.repository.MockUsageRepository;
import com.example.ai_interview_platform.ai.service.GeminiKeyResolutionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class MockUsageService {

    private final MockUsageRepository mockUsageRepository;
    private final UserRepository userRepository;
    private final PlatformTransactionManager transactionManager;
    private final GeminiKeyResolutionService keyResolutionService;

    @Value("${app.usage.mock-limit:2}")
    private int mockLimit;

    @Value("${app.usage.window-hours:24}")
    private int windowHours;

    @Value("${app.usage.unlimited-email:theparthshah2005@gmail.com}")
    private String unlimitedEmail;

    public boolean isExempt(User user) {
        if (user == null) {
            return false;
        }
        if (user.getEmail() != null && unlimitedEmail != null && user.getEmail().trim().equalsIgnoreCase(unlimitedEmail.trim())) {
            return true;
        }
        return keyResolutionService.hasActivePersonalKey(user.getId());
    }

    public MockUsageStatusResponse getUsageStatus(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean hasPersonalKey = keyResolutionService.hasActivePersonalKey(userId);
        boolean isPrivileged = user.getEmail() != null && unlimitedEmail != null && user.getEmail().trim().equalsIgnoreCase(unlimitedEmail.trim());

        if (hasPersonalKey) {
            return MockUsageStatusResponse.builder()
                    .unlimited(true)
                    .mode("PERSONAL_KEY")
                    .limit(null)
                    .used(null)
                    .remaining(null)
                    .windowHours(windowHours)
                    .nextAvailableAt(null)
                    .build();
        }

        if (isPrivileged) {
            return MockUsageStatusResponse.builder()
                    .unlimited(true)
                    .mode("DEFAULT_KEY")
                    .limit(null)
                    .used(null)
                    .remaining(null)
                    .windowHours(windowHours)
                    .nextAvailableAt(null)
                    .build();
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime windowStart = now.minusHours(windowHours);
        List<MockUsage> committedUsages = mockUsageRepository.findCommittedUsagesInWindow(userId, windowStart, now);

        int used = committedUsages.size();
        int remaining = Math.max(0, mockLimit - used);
        LocalDateTime nextAvailableAt = null;
        if (used > 0) {
            nextAvailableAt = committedUsages.get(0).getCreatedAt().plusHours(windowHours);
        }

        return MockUsageStatusResponse.builder()
                .unlimited(false)
                .mode("DEFAULT_KEY")
                .limit(mockLimit)
                .used(used)
                .remaining(remaining)
                .windowHours(windowHours)
                .nextAvailableAt(nextAvailableAt)
                .build();
    }

    public MockUsageReservation acquireAllowance(User user) {
        if (isExempt(user)) {
            return MockUsageReservation.exempt();
        }

        return new TransactionTemplate(transactionManager).execute(status -> {
            userRepository.findByIdWithLock(user.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));

            LocalDateTime now = LocalDateTime.now();
            LocalDateTime windowStart = now.minusHours(windowHours);

            List<MockUsage> activeUsages = mockUsageRepository.findActiveUsagesInWindow(user.getId(), windowStart, now);
            int activeCount = activeUsages.size();

            if (activeCount >= mockLimit) {
                LocalDateTime earliestCreatedAt = activeUsages.get(0).getCreatedAt();
                LocalDateTime nextAvailableAt = earliestCreatedAt.plusHours(windowHours);
                long retryAfterSeconds = Math.max(0, Duration.between(now, nextAvailableAt).getSeconds());

                MockUsageDetailsDto details = MockUsageDetailsDto.builder()
                        .code("MOCK_LIMIT_REACHED")
                        .limit(mockLimit)
                        .used(activeCount)
                        .remaining(0)
                        .windowHours(windowHours)
                        .retryAfterSeconds(retryAfterSeconds)
                        .nextAvailableAt(nextAvailableAt)
                        .build();

                throw new MockLimitExceededException(
                        "You have used your " + mockLimit + " mock interviews in the last " + windowHours + " hours. You can start another mock when your next allowance becomes available.",
                        details
                );
            }

            MockUsage reservation = MockUsage.builder()
                    .user(user)
                    .status(MockUsageStatus.RESERVED)
                    .createdAt(now)
                    .expiresAt(now.plusMinutes(3))
                    .build();

            reservation = mockUsageRepository.save(reservation);
            return MockUsageReservation.reserved(reservation.getId());
        });
    }

    public void commitAllowance(MockUsageReservation reservation, InterviewSession session) {
        if (reservation == null || reservation.isExempt() || reservation.getReservationId() == null) {
            return;
        }

        new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
            MockUsage usage = mockUsageRepository.findById(reservation.getReservationId()).orElse(null);
            if (usage != null) {
                usage.setStatus(MockUsageStatus.COMMITTED);
                usage.setInterviewSession(session);
                usage.setExpiresAt(null);
                mockUsageRepository.save(usage);
            }
        });
    }

    public void releaseAllowance(MockUsageReservation reservation) {
        if (reservation == null || reservation.isExempt() || reservation.getReservationId() == null) {
            return;
        }

        new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
            MockUsage usage = mockUsageRepository.findById(reservation.getReservationId()).orElse(null);
            if (usage != null && usage.getStatus() == MockUsageStatus.RESERVED) {
                usage.setStatus(MockUsageStatus.CANCELLED);
                mockUsageRepository.save(usage);
            }
        });
    }
}
