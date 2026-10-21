package com.example.ai_interview_platform.user.service;

import com.example.ai_interview_platform.ai.repository.UserAiConfigurationRepository;
import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.interview.entity.InterviewTurn;
import com.example.ai_interview_platform.interview.repository.AnswerEvaluationRepository;
import com.example.ai_interview_platform.interview.repository.InterviewRubricRepository;
import com.example.ai_interview_platform.interview.repository.InterviewSessionRepository;
import com.example.ai_interview_platform.interview.repository.InterviewTurnRepository;
import com.example.ai_interview_platform.job.entity.JobDescription;
import com.example.ai_interview_platform.job.repository.JobDescriptionRepository;
import com.example.ai_interview_platform.match.entity.MatchReport;
import com.example.ai_interview_platform.match.repository.MatchReportRepository;
import com.example.ai_interview_platform.practice.entity.PracticeSession;
import com.example.ai_interview_platform.practice.repository.PracticeSessionRepository;
import com.example.ai_interview_platform.repository.EmailVerificationOtpRepository;
import com.example.ai_interview_platform.repository.PasswordResetChallengeRepository;
import com.example.ai_interview_platform.repository.RefreshTokenRepository;
import com.example.ai_interview_platform.repository.UserRepository;
import com.example.ai_interview_platform.resume.entity.Resume;
import com.example.ai_interview_platform.resume.repository.ResumeRepository;
import com.example.ai_interview_platform.usage.entity.MockUsage;
import com.example.ai_interview_platform.usage.repository.MockUsageRepository;
import com.example.ai_interview_platform.user.dto.UpdateUserRequest;
import com.example.ai_interview_platform.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final PracticeSessionRepository practiceSessionRepository;
    private final MockUsageRepository mockUsageRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final InterviewTurnRepository interviewTurnRepository;
    private final InterviewRubricRepository interviewRubricRepository;
    private final AnswerEvaluationRepository answerEvaluationRepository;
    private final MatchReportRepository matchReportRepository;
    private final JobDescriptionRepository jobDescriptionRepository;
    private final ResumeRepository resumeRepository;
    private final UserAiConfigurationRepository userAiConfigurationRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final EmailVerificationOtpRepository emailVerificationOtpRepository;
    private final PasswordResetChallengeRepository passwordResetChallengeRepository;

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return modelMapper.map(user, UserResponse.class);
    }

    @Transactional
    public UserResponse updateCurrentUser(Long userId, UpdateUserRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setName(request.getName());
        user = userRepository.save(user);

        return modelMapper.map(user, UserResponse.class);
    }

    @Transactional
    public void deleteCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<PracticeSession> practiceSessions = practiceSessionRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
        if (!practiceSessions.isEmpty()) {
            for (PracticeSession ps : practiceSessions) {
                ps.setSourceInterviewSession(null);
            }
            practiceSessionRepository.deleteAll(practiceSessions);
        }

        List<MockUsage> mockUsages = mockUsageRepository.findAllByUserId(userId);
        if (!mockUsages.isEmpty()) {
            mockUsageRepository.deleteAll(mockUsages);
        }

        List<InterviewSession> sessions = interviewSessionRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
        for (InterviewSession session : sessions) {
            interviewRubricRepository.findBySessionId(session.getId())
                    .ifPresent(interviewRubricRepository::delete);

            List<InterviewTurn> turns = interviewTurnRepository.findAllBySessionIdOrderByTurnNumberAsc(session.getId());
            for (InterviewTurn turn : turns) {
                answerEvaluationRepository.findByInterviewTurnId(turn.getId())
                        .ifPresent(answerEvaluationRepository::delete);
            }
            if (!turns.isEmpty()) {
                interviewTurnRepository.deleteAll(turns);
            }
        }
        if (!sessions.isEmpty()) {
            interviewSessionRepository.deleteAll(sessions);
        }

        List<MatchReport> matchReports = matchReportRepository.findAllByUserId(userId);
        if (!matchReports.isEmpty()) {
            matchReportRepository.deleteAll(matchReports);
        }

        List<JobDescription> jobDescriptions = jobDescriptionRepository.findAllByUserId(userId);
        if (!jobDescriptions.isEmpty()) {
            jobDescriptionRepository.deleteAll(jobDescriptions);
        }

        List<Resume> resumes = resumeRepository.findAllByUserId(userId);
        if (!resumes.isEmpty()) {
            resumeRepository.deleteAll(resumes);
        }

        userAiConfigurationRepository.findByUserId(userId)
                .ifPresent(userAiConfigurationRepository::delete);

        passwordResetChallengeRepository.deleteAllByUserId(userId);
        refreshTokenRepository.deleteByUser(user);
        emailVerificationOtpRepository.deleteByUser(user);

        userRepository.delete(user);
    }
}
