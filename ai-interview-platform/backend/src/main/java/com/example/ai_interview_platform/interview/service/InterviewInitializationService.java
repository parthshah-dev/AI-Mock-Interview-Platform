package com.example.ai_interview_platform.interview.service;

import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.interview.dto.InterviewSessionResponse;
import com.example.ai_interview_platform.interview.dto.InterviewStrategyAIResponse;
import com.example.ai_interview_platform.interview.dto.StartInterviewRequest;
import com.example.ai_interview_platform.interview.dto.StartInterviewResponse;
import com.example.ai_interview_platform.interview.entity.InterviewRubric;
import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.interview.entity.InterviewTurn;
import com.example.ai_interview_platform.interview.entity.RubricTopic;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import com.example.ai_interview_platform.interview.repository.InterviewRubricRepository;
import com.example.ai_interview_platform.interview.repository.InterviewSessionRepository;
import com.example.ai_interview_platform.interview.repository.InterviewTurnRepository;
import com.example.ai_interview_platform.job.entity.JobDescription;
import com.example.ai_interview_platform.job.repository.JobDescriptionRepository;
import com.example.ai_interview_platform.match.entity.MatchReport;
import com.example.ai_interview_platform.match.repository.MatchReportRepository;
import com.example.ai_interview_platform.repository.UserRepository;
import com.example.ai_interview_platform.resume.entity.Resume;
import com.example.ai_interview_platform.resume.entity.ResumeProject;
import com.example.ai_interview_platform.resume.repository.ResumeProjectRepository;
import com.example.ai_interview_platform.resume.repository.ResumeRepository;
import com.example.ai_interview_platform.interview.dto.StartProjectDefenseRequest;
import com.example.ai_interview_platform.interview.dto.ProjectDefenseSummaryDto;
import com.example.ai_interview_platform.interview.enums.InterviewType;
import com.example.ai_interview_platform.usage.dto.MockUsageReservation;
import com.example.ai_interview_platform.usage.service.MockUsageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewInitializationService {

    private final InterviewStrategyService strategyService;
    private final InterviewSessionRepository sessionRepository;
    private final InterviewRubricRepository rubricRepository;
    private final InterviewTurnRepository turnRepository;
    private final ResumeRepository resumeRepository;
    private final ResumeProjectRepository resumeProjectRepository;
    private final JobDescriptionRepository jobRepository;
    private final MatchReportRepository matchRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final InterviewSessionTimeoutService timeoutService;
    private final MockUsageService usageService;
    private final PlatformTransactionManager transactionManager;

    public StartInterviewResponse startInterview(StartInterviewRequest request, Long userId) {
        boolean hasActiveSession = timeoutService.cleanupStaleSessionForUser(userId);
        if (hasActiveSession) {
            throw new BadRequestException("An interview session is already in progress.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = resumeRepository.findByIdAndUserId(request.getResumeId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found or unauthorized"));

        JobDescription jd = null;
        if (request.getJobDescriptionId() != null) {
            jd = jobRepository.findByIdAndUserId(request.getJobDescriptionId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Job description not found or unauthorized"));
        }

        MatchReport matchReport = null;
        if (request.getMatchReportId() != null) {
            matchReport = matchRepository.findByIdAndUserId(request.getMatchReportId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Match report not found or unauthorized"));

            if (!matchReport.getResume().getId().equals(resume.getId()) || 
                (jd != null && !matchReport.getJobDescription().getId().equals(jd.getId()))) {
                throw new BadRequestException("Invalid resource combination: Match report does not correspond to the provided resume and job description.");
            }
        }

        MockUsageReservation reservation = usageService.acquireAllowance(user);

        try {
            log.info("Interview initialization started for user {}", userId);

            InterviewStrategyAIResponse strategy = strategyService.generateStrategy(resume, jd, matchReport, request, userId);

            final JobDescription sessionJd = jd;
            final MatchReport sessionMatchReport = matchReport;

            return new TransactionTemplate(transactionManager).execute(status -> {
                InterviewSession session = InterviewSession.builder()
                        .user(user)
                        .resume(resume)
                        .jobDescription(sessionJd)
                        .matchReport(sessionMatchReport)
                        .role(request.getRole())
                        .difficulty(request.getDifficulty())
                        .interviewType(request.getInterviewType())
                        .questionCount(request.getQuestionCount())
                        .currentTurn(1)
                        .status(SessionStatus.IN_PROGRESS)
                        .startedAt(LocalDateTime.now())
                        .build();

                session = sessionRepository.save(session);

                InterviewRubric rubric = new InterviewRubric();
                rubric.setSession(session);
                if (strategy.getRubric() != null) {
                    strategy.getRubric().forEach(r -> rubric.getTopics().add(new RubricTopic(r.getTopic(), r.getWeight())));
                }
                rubricRepository.save(rubric);

                InterviewTurn firstTurn = InterviewTurn.builder()
                        .session(session)
                        .turnNumber(1)
                        .questionText(strategy.getFirstQuestion().getQuestion())
                        .build();
                if (strategy.getFirstQuestion().getExpectedAnswerTopics() != null) {
                    firstTurn.getExpectedAnswerTopics().addAll(strategy.getFirstQuestion().getExpectedAnswerTopics());
                }
                turnRepository.save(firstTurn);

                usageService.commitAllowance(reservation, session);

                log.info("Interview initialization completed for session {}", session.getId());

                StartInterviewResponse response = new StartInterviewResponse();
                response.setSessionId(session.getId());
                response.setRole(session.getRole());
                response.setDifficulty(session.getDifficulty());
                response.setInterviewType(session.getInterviewType());
                response.setQuestionCount(session.getQuestionCount());
                response.setStatus(session.getStatus());
                response.setCurrentTurn(session.getCurrentTurn());
                response.setFirstQuestion(firstTurn.getQuestionText());

                return response;
            });
        } catch (Exception ex) {
            usageService.releaseAllowance(reservation);
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public InterviewSessionResponse getSession(Long id, Long userId) {
        InterviewSession session = sessionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found or unauthorized"));
        InterviewSessionResponse response = modelMapper.map(session, InterviewSessionResponse.class);
        if (session.getCurrentTurn() != null) {
            turnRepository.findBySessionIdAndTurnNumber(id, session.getCurrentTurn())
                    .ifPresent(turn -> response.setCurrentQuestion(turn.getQuestionText()));
        }
        return response;
    }

    public StartInterviewResponse startProjectDefenseInterview(StartProjectDefenseRequest request, Long userId) {
        boolean hasActiveSession = timeoutService.cleanupStaleSessionForUser(userId);
        if (hasActiveSession) {
            throw new BadRequestException("An interview session is already in progress.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = resumeRepository.findByIdAndUserId(request.getResumeId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found or unauthorized"));

        ResumeProject project = resumeProjectRepository.findByIdAndResumeId(request.getProjectId(), request.getResumeId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found or does not belong to the supplied resume"));

        if (project.getName() == null || project.getName().trim().isEmpty()) {
            throw new BadRequestException("Selected project has invalid or missing name.");
        }

        int qCount = request.getQuestionCount() != null ? Math.min(Math.max(request.getQuestionCount(), 5), 20) : 10;

        MockUsageReservation reservation = usageService.acquireAllowance(user);

        try {
            log.info("Project Defense interview initialization started for user {} on project {}", userId, project.getName());

            InterviewStrategyAIResponse strategy = strategyService.generateProjectDefenseStrategy(project, resume, request, userId);

            return new TransactionTemplate(transactionManager).execute(status -> {
                InterviewSession session = InterviewSession.builder()
                        .user(user)
                        .resume(resume)
                        .resumeProject(project)
                        .jobDescription(null)
                        .matchReport(null)
                        .role("Project Defense: " + project.getName())
                        .difficulty(request.getDifficulty())
                        .interviewType(InterviewType.PROJECT_DEFENSE)
                        .questionCount(qCount)
                        .currentTurn(1)
                        .status(SessionStatus.IN_PROGRESS)
                        .startedAt(LocalDateTime.now())
                        .build();

                session = sessionRepository.save(session);

                InterviewRubric rubric = new InterviewRubric();
                rubric.setSession(session);
                if (strategy.getRubric() != null) {
                    strategy.getRubric().forEach(r -> rubric.getTopics().add(new RubricTopic(r.getTopic(), r.getWeight())));
                }
                rubricRepository.save(rubric);

                InterviewTurn firstTurn = InterviewTurn.builder()
                        .session(session)
                        .turnNumber(1)
                        .questionText(strategy.getFirstQuestion().getQuestion())
                        .build();
                if (strategy.getFirstQuestion().getExpectedAnswerTopics() != null) {
                    firstTurn.getExpectedAnswerTopics().addAll(strategy.getFirstQuestion().getExpectedAnswerTopics());
                }
                turnRepository.save(firstTurn);

                usageService.commitAllowance(reservation, session);

                log.info("Project Defense interview initialization completed for session {}", session.getId());

                StartInterviewResponse response = new StartInterviewResponse();
                response.setSessionId(session.getId());
                response.setRole(session.getRole());
                response.setDifficulty(session.getDifficulty());
                response.setInterviewType(session.getInterviewType());
                response.setQuestionCount(session.getQuestionCount());
                response.setStatus(session.getStatus());
                response.setCurrentTurn(session.getCurrentTurn());
                response.setFirstQuestion(firstTurn.getQuestionText());

                return response;
            });
        } catch (Exception ex) {
            usageService.releaseAllowance(reservation);
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public List<ProjectDefenseSummaryDto> getProjectsForUser(Long userId) {
        List<ResumeProject> projects = resumeProjectRepository.findAllByUserId(userId);
        return projects.stream().map(p -> ProjectDefenseSummaryDto.builder()
                .projectId(p.getId())
                .resumeId(p.getResume().getId())
                .name(p.getName())
                .description(p.getDescription())
                .technologies(p.getTechnologies() != null ? new ArrayList<>(p.getTechnologies()) : List.of())
                .resumeCreatedAt(p.getResume() != null ? p.getResume().getCreatedAt() : null)
                .build()
        ).toList();
    }
}
