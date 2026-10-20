package com.example.ai_interview_platform.practice.service;

import com.example.ai_interview_platform.ai.dto.ResolvedGeminiCredentials;
import com.example.ai_interview_platform.ai.service.GeminiKeyResolutionService;
import com.example.ai_interview_platform.analytics.dto.ImprovementRecommendationDto;
import com.example.ai_interview_platform.analytics.dto.ScoreBreakdownDto;
import com.example.ai_interview_platform.analytics.dto.TopicPerformanceDto;
import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.interview.entity.AnswerEvaluation;
import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.interview.entity.InterviewTurn;
import com.example.ai_interview_platform.interview.enums.EvaluationStatus;
import com.example.ai_interview_platform.interview.repository.AnswerEvaluationRepository;
import com.example.ai_interview_platform.interview.repository.InterviewSessionRepository;
import com.example.ai_interview_platform.practice.dto.*;
import com.example.ai_interview_platform.practice.entity.PracticeQuestion;
import com.example.ai_interview_platform.practice.entity.PracticeSession;
import com.example.ai_interview_platform.practice.enums.PracticeMode;
import com.example.ai_interview_platform.practice.enums.PracticeSessionStatus;
import com.example.ai_interview_platform.practice.repository.PracticeQuestionRepository;
import com.example.ai_interview_platform.practice.repository.PracticeSessionRepository;
import com.example.ai_interview_platform.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class PracticeEngineService {

    public static final double TECHNICAL_WEIGHT = 0.40;
    public static final double COMPLETENESS_WEIGHT = 0.25;
    public static final double COMMUNICATION_WEIGHT = 0.20;
    public static final double RELEVANCE_WEIGHT = 0.15;

    private final PracticeSessionRepository practiceSessionRepository;
    private final PracticeQuestionRepository practiceQuestionRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final AnswerEvaluationRepository evaluationRepository;
    private final UserRepository userRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final PlatformTransactionManager transactionManager;
    private final GeminiKeyResolutionService keyResolutionService;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    @Transactional(readOnly = true)
    public PracticeDashboardDto getPracticeDashboard(Long userId) {
        List<PracticeSession> allPracticeSessions = practiceSessionRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
        List<PracticeSession> completedPracticeSessions = allPracticeSessions.stream()
                .filter(s -> s.getStatus() == PracticeSessionStatus.COMPLETED)
                .toList();

        int questionsPracticed = 0;
        for (PracticeSession ps : allPracticeSessions) {
            List<PracticeQuestion> qs = practiceQuestionRepository.findAllByPracticeSessionIdOrderByQuestionNumberAsc(ps.getId());
            questionsPracticed += (int) qs.stream().filter(q -> q.getSelectedOption() != null || q.getCandidateAnswer() != null).count();
        }

        Double avgPracticeScore = null;
        if (!completedPracticeSessions.isEmpty()) {
            double sum = completedPracticeSessions.stream()
                    .filter(s -> s.getOverallScore() != null)
                    .mapToDouble(PracticeSession::getOverallScore)
                    .sum();
            long count = completedPracticeSessions.stream().filter(s -> s.getOverallScore() != null).count();
            if (count > 0) {
                avgPracticeScore = roundToOneDecimal(sum / count);
            }
        }

        List<AnswerEvaluation> allEvaluations = evaluationRepository.findAllByUserIdWithTurn(userId);
        List<AnswerEvaluation> completedEvaluations = allEvaluations.stream()
                .filter(e -> e.getStatus() == EvaluationStatus.COMPLETED && e.getInterviewTurn() != null)
                .toList();

        Map<String, List<AnswerEvaluation>> evalsByTopic = new LinkedHashMap<>();
        for (AnswerEvaluation eval : completedEvaluations) {
            String topic = resolveTopicForTurn(eval.getInterviewTurn());
            evalsByTopic.computeIfAbsent(topic, k -> new ArrayList<>()).add(eval);
        }

        List<PracticeTopicCardDto> allTopicCards = new ArrayList<>();
        List<PracticeTopicCardDto> recommendedTopicCards = new ArrayList<>();

        for (Map.Entry<String, List<AnswerEvaluation>> entry : evalsByTopic.entrySet()) {
            String topicName = entry.getKey();
            List<AnswerEvaluation> evals = entry.getValue();

            double avgScore = evals.stream().mapToDouble(this::calculateAnswerScore).average().orElse(0.0);
            double roundedScore = roundToOneDecimal(avgScore);
            double scoreOutOfTen = roundToOneDecimal(roundedScore / 10.0);

            long interviewsCount = evals.stream()
                    .map(e -> e.getInterviewTurn().getSession().getId())
                    .distinct()
                    .count();

            String priority;
            String priorityLabel;
            if (roundedScore < 50.0) {
                priority = "HIGH";
                priorityLabel = "High Priority";
            } else if (roundedScore < 70.0) {
                priority = "NEEDS_IMPROVEMENT";
                priorityLabel = "Needs Improvement";
            } else {
                priority = "STRONG";
                priorityLabel = "Strong";
            }

            String reason = null;
            for (AnswerEvaluation e : evals) {
                if (e.getWeaknesses() != null && !e.getWeaknesses().isEmpty()) {
                    reason = e.getWeaknesses().get(0);
                    break;
                }
            }
            if (reason == null) {
                reason = "Focus on reinforcing key concepts, trade-offs, and core fundamentals.";
            }

            PracticeTopicCardDto card = PracticeTopicCardDto.builder()
                    .topic(topicName)
                    .score(roundedScore)
                    .scoreOutOfTen(scoreOutOfTen)
                    .priority(priority)
                    .priorityLabel(priorityLabel)
                    .questionCount(evals.size())
                    .interviewsCount((int) interviewsCount)
                    .reason(reason)
                    .build();

            allTopicCards.add(card);
            if (!"STRONG".equals(priority)) {
                recommendedTopicCards.add(card);
            }
        }

        recommendedTopicCards.sort(Comparator.comparing(PracticeTopicCardDto::getScore));
        allTopicCards.sort(Comparator.comparing(PracticeTopicCardDto::getScore));

        List<String> defaultCatalog = List.of(
                "Java",
                "Spring Boot",
                "DSA",
                "DBMS",
                "Operating Systems",
                "Computer Networks",
                "SQL",
                "OOP",
                "REST APIs",
                "System Design"
        );

        for (String catTopic : defaultCatalog) {
            boolean exists = allTopicCards.stream().anyMatch(c -> c.getTopic().equalsIgnoreCase(catTopic));
            if (!exists) {
                allTopicCards.add(PracticeTopicCardDto.builder()
                        .topic(catTopic)
                        .score(null)
                        .scoreOutOfTen(null)
                        .priority(null)
                        .priorityLabel(null)
                        .questionCount(0)
                        .interviewsCount(0)
                        .reason("Essential technical competency.")
                        .build());
            }
        }

        List<InterviewSession> userSessions = interviewSessionRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
        List<PracticeSourceInterviewDto> completedInterviews = userSessions.stream()
                .filter(s -> s.getStatus() == com.example.ai_interview_platform.interview.enums.SessionStatus.COMPLETED)
                .map(s -> PracticeSourceInterviewDto.builder()
                        .id(s.getId())
                        .role(s.getRole())
                        .date(s.getStartedAt() != null ? s.getStartedAt() : s.getCreatedAt())
                        .overallScore(s.getOverallScore())
                        .questionCount(s.getQuestionCount())
                        .build())
                .toList();

        List<PracticeHistoryItemDto> recentSessions = allPracticeSessions.stream()
                .limit(10)
                .map(s -> PracticeHistoryItemDto.builder()
                        .id(s.getId())
                        .topic(s.getTopic())
                        .mode(s.getMode() != null ? s.getMode() : PracticeMode.MCQ_TEST)
                        .difficulty(s.getDifficulty() != null ? s.getDifficulty() : "MIXED")
                        .questionCount(s.getQuestionCount())
                        .status(s.getStatus())
                        .overallScore(s.getOverallScore())
                        .correctCount(s.getCorrectCount())
                        .createdAt(s.getCreatedAt())
                        .completedAt(s.getCompletedAt())
                        .build())
                .toList();

        PracticeDashboardSummaryDto summary = PracticeDashboardSummaryDto.builder()
                .weakTopicsIdentified(recommendedTopicCards.size())
                .practiceSessionsCompleted(completedPracticeSessions.size())
                .questionsPracticed(questionsPracticed)
                .averagePracticeScore(avgPracticeScore)
                .build();

        return PracticeDashboardDto.builder()
                .summary(summary)
                .recommendedTopics(recommendedTopicCards)
                .allTopics(allTopicCards)
                .completedInterviews(completedInterviews)
                .recentSessions(recentSessions)
                .build();
    }

    public PracticeSessionResponse generatePracticeSession(GeneratePracticeRequest request, Long userId) {
        String topic = request.getEffectiveTopic();
        if (topic == null || topic.trim().isEmpty()) {
            throw new BadRequestException("At least one practice topic is required.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        PracticeMode mode = request.getMode() != null ? request.getMode() : PracticeMode.MCQ_TEST;
        String difficulty = request.getDifficulty() != null ? request.getDifficulty().toUpperCase() : "MIXED";

        ResolvedGeminiCredentials credentials = keyResolutionService.resolveForUser(userId);
        if (credentials.getApiKey() == null || credentials.getApiKey().trim().isEmpty()) {
            throw new BadRequestException("AI service configuration is missing. API key not set.");
        }

        if (mode == PracticeMode.REVISION_NOTES) {
            String notesContent;
            try {
                notesContent = generateRevisionNotesWithAI(topic, request.getEffectiveTopics(), difficulty, credentials);
            } catch (Exception e) {
                keyResolutionService.handleAiCallException(credentials, e);
                return null;
            }

            if (notesContent == null || notesContent.trim().isEmpty()) {
                throw new BadRequestException("Failed to generate revision notes. Please try again.");
            }

            PracticeSession session = PracticeSession.builder()
                    .user(user)
                    .topic(topic)
                    .mode(PracticeMode.REVISION_NOTES)
                    .difficulty(difficulty)
                    .questionCount(0)
                    .status(PracticeSessionStatus.COMPLETED)
                    .revisionNotes(notesContent)
                    .completedAt(LocalDateTime.now())
                    .build();

            PracticeSession saved = practiceSessionRepository.save(session);
            return mapToSessionResponse(saved, true);
        }

        int requestedCount = request.getQuestionCount() != null ? request.getQuestionCount() : 10;
        if (requestedCount < 10) requestedCount = 10;
        if (requestedCount > 30) requestedCount = 30;
        final int questionCount = requestedCount;

        List<String> requestedTopics = request.getEffectiveTopics();

        PracticeQuestionsAIResponse aiResponse;
        try {
            aiResponse = generateMCQQuestionsWithAI(topic, requestedTopics, questionCount, difficulty, credentials);
        } catch (Exception e) {
            keyResolutionService.handleAiCallException(credentials, e);
            return null;
        }

        if (aiResponse == null || aiResponse.getQuestions() == null || aiResponse.getQuestions().size() != questionCount) {
            throw new BadRequestException("AI failed to generate exactly " + questionCount + " MCQ questions. Please try again.");
        }

        final PracticeQuestionsAIResponse finalAiResponse = aiResponse;
        final String finalTopic = topic;

        PracticeSession savedSession = new TransactionTemplate(transactionManager).execute(status -> {
            PracticeSession session = PracticeSession.builder()
                    .user(user)
                    .topic(finalTopic)
                    .mode(PracticeMode.MCQ_TEST)
                    .difficulty(difficulty)
                    .questionCount(questionCount)
                    .currentQuestionIndex(1)
                    .durationMinutes(request.getDurationMinutes())
                    .status(PracticeSessionStatus.IN_PROGRESS)
                    .build();

            practiceSessionRepository.save(session);

            List<PracticeQuestion> questions = new ArrayList<>();
            for (int i = 0; i < finalAiResponse.getQuestions().size(); i++) {
                PracticeQuestionsAIResponse.GeneratedQuestionItem item = finalAiResponse.getQuestions().get(i);
                String qTopic = item.getTopic() != null && !item.getTopic().trim().isEmpty()
                        ? item.getTopic().trim()
                        : (requestedTopics.size() == 1 ? requestedTopics.get(0) : finalTopic);

                String corrOpt = item.getCorrectOption() != null ? item.getCorrectOption().trim().toUpperCase() : "A";
                if (!List.of("A", "B", "C", "D").contains(corrOpt)) {
                    corrOpt = "A";
                }

                PracticeQuestion question = PracticeQuestion.builder()
                        .practiceSession(session)
                        .questionNumber(i + 1)
                        .topic(qTopic)
                        .difficulty(item.getDifficulty() != null ? item.getDifficulty() : difficulty)
                        .questionText(item.getQuestion().trim())
                        .optionA(item.getOptionA() != null ? item.getOptionA().trim() : "")
                        .optionB(item.getOptionB() != null ? item.getOptionB().trim() : "")
                        .optionC(item.getOptionC() != null ? item.getOptionC().trim() : "")
                        .optionD(item.getOptionD() != null ? item.getOptionD().trim() : "")
                        .correctOption(corrOpt)
                        .explanation(item.getExplanation() != null ? item.getExplanation().trim() : "")
                        .evaluationStatus(EvaluationStatus.PENDING)
                        .build();

                practiceQuestionRepository.save(question);
                questions.add(question);
            }

            session.setQuestions(questions);
            return session;
        });

        return mapToSessionResponse(savedSession, false);
    }

    @Transactional(readOnly = true)
    public PracticeSessionResponse getPracticeSession(Long sessionId, Long userId) {
        PracticeSession session = practiceSessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Practice session not found or unauthorized"));

        boolean isCompleted = session.getStatus() == PracticeSessionStatus.COMPLETED;
        return mapToSessionResponse(session, isCompleted);
    }

    public PracticeQuestionDto saveAnswer(Long sessionId, Long questionId, SaveAnswerRequest request, Long userId) {
        PracticeSession session = practiceSessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Practice session not found or unauthorized"));

        if (session.getStatus() != PracticeSessionStatus.IN_PROGRESS) {
            throw new BadRequestException("Cannot update answer on a session that is already " + session.getStatus());
        }

        PracticeQuestion question = practiceQuestionRepository.findByIdAndPracticeSessionId(questionId, sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Practice question not found in this session"));

        String opt = request.getSelectedOption() != null ? request.getSelectedOption().trim().toUpperCase() : null;
        if (opt != null && !opt.isEmpty() && !List.of("A", "B", "C", "D").contains(opt)) {
            throw new BadRequestException("Selected option must be A, B, C, or D.");
        }

        question.setSelectedOption(opt);
        question.setCandidateAnswer(opt);
        question.setAnsweredAt(LocalDateTime.now());
        practiceQuestionRepository.save(question);

        session.setCurrentQuestionIndex(question.getQuestionNumber());
        practiceSessionRepository.save(session);

        return mapToQuestionDto(question, false);
    }

    public PracticeSessionResponse submitTest(Long sessionId, SubmitTestRequest request, Long userId) {
        return new TransactionTemplate(transactionManager).execute(status -> {
            PracticeSession session = practiceSessionRepository.findByIdAndUserId(sessionId, userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Practice session not found or unauthorized"));

            if (session.getStatus() == PracticeSessionStatus.COMPLETED) {
                return mapToSessionResponse(session, true);
            }

            List<PracticeQuestion> questions = practiceQuestionRepository.findAllByPracticeSessionIdOrderByQuestionNumberAsc(session.getId());
            int total = questions.size();
            int correctCount = 0;
            int incorrectCount = 0;
            int unansweredCount = 0;

            for (PracticeQuestion q : questions) {
                String selected = q.getSelectedOption();
                String correct = q.getCorrectOption();

                if (selected != null && !selected.trim().isEmpty()) {
                    boolean isMatch = selected.trim().equalsIgnoreCase(correct != null ? correct.trim() : "");
                    q.setIsCorrect(isMatch);
                    if (isMatch) {
                        correctCount++;
                    } else {
                        incorrectCount++;
                    }
                } else {
                    q.setIsCorrect(false);
                    unansweredCount++;
                }
                q.setEvaluationStatus(EvaluationStatus.COMPLETED);
                q.setEvaluatedAt(LocalDateTime.now());
                practiceQuestionRepository.save(q);
            }

            double scorePct = total > 0 ? roundToOneDecimal((correctCount * 100.0) / total) : 0.0;

            session.setStatus(PracticeSessionStatus.COMPLETED);
            session.setCompletedAt(LocalDateTime.now());
            session.setOverallScore(scorePct);
            session.setCorrectCount(correctCount);
            session.setIncorrectCount(incorrectCount);
            session.setUnansweredCount(unansweredCount);
            if (request != null && request.getTimeTakenSeconds() != null) {
                session.setTimeTakenSeconds(request.getTimeTakenSeconds());
            }

            practiceSessionRepository.save(session);
            return mapToSessionResponse(session, true);
        });
    }

    @Transactional
    public PracticeSessionResponse abandonPracticeSession(Long sessionId, Long userId) {
        PracticeSession session = practiceSessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Practice session not found or unauthorized"));

        if (session.getStatus() == PracticeSessionStatus.IN_PROGRESS) {
            session.setStatus(PracticeSessionStatus.ABANDONED);
            session.setCompletedAt(LocalDateTime.now());
            practiceSessionRepository.save(session);
        }

        return mapToSessionResponse(session, true);
    }

    @Transactional(readOnly = true)
    public List<PracticeHistoryItemDto> getPracticeHistory(Long userId) {
        List<PracticeSession> sessions = practiceSessionRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
        return sessions.stream().map(s -> PracticeHistoryItemDto.builder()
                .id(s.getId())
                .topic(s.getTopic())
                .mode(s.getMode() != null ? s.getMode() : PracticeMode.MCQ_TEST)
                .difficulty(s.getDifficulty() != null ? s.getDifficulty() : "MIXED")
                .questionCount(s.getQuestionCount())
                .status(s.getStatus())
                .overallScore(s.getOverallScore())
                .correctCount(s.getCorrectCount())
                .createdAt(s.getCreatedAt())
                .completedAt(s.getCompletedAt())
                .build()
        ).toList();
    }

    public PracticeEvaluateResponse evaluateAnswer(EvaluatePracticeRequest request, Long userId) {
        if (request.getPracticeSessionId() == null) {
            throw new BadRequestException("Practice session ID is required.");
        }
        if (request.getAnswerText() == null || request.getAnswerText().trim().isEmpty()) {
            throw new BadRequestException("Answer text cannot be blank.");
        }

        PracticeQuestion questionToEvaluate = new TransactionTemplate(transactionManager).execute(status -> {
            PracticeSession session = practiceSessionRepository.findByIdAndUserId(request.getPracticeSessionId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Practice session not found or unauthorized"));

            if (session.getStatus() != PracticeSessionStatus.IN_PROGRESS) {
                throw new BadRequestException("Practice session is not in progress. Current status: " + session.getStatus());
            }

            PracticeQuestion question = practiceQuestionRepository.findByIdAndPracticeSessionId(request.getQuestionId(), session.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Practice question not found in this session"));

            if (question.getCandidateAnswer() != null || question.getEvaluationStatus() == EvaluationStatus.COMPLETED) {
                throw new BadRequestException("This question has already been answered.");
            }

            question.setCandidateAnswer(request.getAnswerText().trim());
            question.setAnsweredAt(LocalDateTime.now());
            question.setEvaluationStatus(EvaluationStatus.PROCESSING);
            return practiceQuestionRepository.save(question);
        });

        PracticeEvaluationAIResponse aiResponse = null;
        String errorMessage = null;

        ResolvedGeminiCredentials credentials = keyResolutionService.resolveForUser(userId);
        if (credentials.getApiKey() == null || credentials.getApiKey().trim().isEmpty()) {
            errorMessage = "AI service configuration is missing. API key not set.";
        } else {
            try {
                aiResponse = evaluatePracticeAnswerWithAI(questionToEvaluate, credentials);
                if (aiResponse != null && isNonAnswer(questionToEvaluate.getCandidateAnswer())) {
                    aiResponse.setTechnicalScore(0);
                    aiResponse.setCompletenessScore(0);
                    aiResponse.setCommunicationScore(0);
                    aiResponse.setRelevanceScore(0);
                    if (aiResponse.getStrengths() != null) {
                        aiResponse.getStrengths().clear();
                    }
                    if (aiResponse.getWeaknesses() == null || aiResponse.getWeaknesses().isEmpty()) {
                        aiResponse.setWeaknesses(new ArrayList<>(List.of("Candidate stated they do not know the answer or did not provide an answer.")));
                    }
                }
            } catch (Exception e) {
                log.error("Practice evaluation AI error for question {}: {}", questionToEvaluate.getId(), e.getMessage());
                if (credentials.isPersonalKey()) {
                    errorMessage = "Personal Gemini API key error: " + (e.getMessage() != null ? e.getMessage() : "Provider failure");
                } else {
                    errorMessage = "AI evaluation service failed to process the answer.";
                }
            }
        }

        final PracticeEvaluationAIResponse finalAiResponse = aiResponse;
        final String finalErrorMessage = errorMessage;

        return new TransactionTemplate(transactionManager).execute(status -> {
            PracticeSession session = practiceSessionRepository.findByIdAndUserId(request.getPracticeSessionId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Practice session not found"));

            PracticeQuestion question = practiceQuestionRepository.findByIdAndPracticeSessionId(request.getQuestionId(), session.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Practice question not found"));

            if (finalAiResponse != null) {
                question.setEvaluationStatus(EvaluationStatus.COMPLETED);
                question.setTechnicalScore(finalAiResponse.getTechnicalScore());
                question.setCompletenessScore(finalAiResponse.getCompletenessScore());
                question.setCommunicationScore(finalAiResponse.getCommunicationScore());
                question.setRelevanceScore(finalAiResponse.getRelevanceScore());

                question.getStrengths().clear();
                if (finalAiResponse.getStrengths() != null) {
                    question.getStrengths().addAll(finalAiResponse.getStrengths());
                }

                question.getWeaknesses().clear();
                if (finalAiResponse.getWeaknesses() != null) {
                    question.getWeaknesses().addAll(finalAiResponse.getWeaknesses());
                }

                question.setIdealAnswer(finalAiResponse.getIdealAnswer());
                question.setEvaluatedAt(LocalDateTime.now());
                question.setErrorMessage(null);
            } else {
                question.setEvaluationStatus(EvaluationStatus.FAILED);
                question.setErrorMessage(finalErrorMessage != null ? finalErrorMessage : "Evaluation failed.");
            }
            practiceQuestionRepository.save(question);

            List<PracticeQuestion> allQuestions = practiceQuestionRepository.findAllByPracticeSessionIdOrderByQuestionNumberAsc(session.getId());
            boolean allAnswered = allQuestions.stream().allMatch(q -> q.getCandidateAnswer() != null);

            boolean isSessionCompleted = false;
            PracticeQuestionDto nextQuestionDto = null;

            if (allAnswered) {
                session.setStatus(PracticeSessionStatus.COMPLETED);
                session.setCompletedAt(LocalDateTime.now());

                List<PracticeQuestion> completedQuestions = allQuestions.stream()
                        .filter(q -> q.getEvaluationStatus() == EvaluationStatus.COMPLETED)
                        .toList();

                if (!completedQuestions.isEmpty()) {
                    double avgScore = completedQuestions.stream()
                            .mapToDouble(this::calculateCompositeScore)
                            .average()
                            .orElse(0.0);
                    session.setOverallScore(roundToOneDecimal(avgScore));
                }
                practiceSessionRepository.save(session);
                isSessionCompleted = true;
            } else {
                PracticeQuestion nextQuestion = allQuestions.stream()
                        .filter(q -> q.getCandidateAnswer() == null)
                        .findFirst()
                        .orElse(null);

                if (nextQuestion != null) {
                    session.setCurrentQuestionIndex(nextQuestion.getQuestionNumber());
                    practiceSessionRepository.save(session);
                    nextQuestionDto = mapToQuestionDto(nextQuestion, false);
                }
            }

            PracticeEvaluationResultDto resultDto = PracticeEvaluationResultDto.builder()
                    .questionId(question.getId())
                    .questionNumber(question.getQuestionNumber())
                    .technicalScore(question.getTechnicalScore())
                    .completenessScore(question.getCompletenessScore())
                    .communicationScore(question.getCommunicationScore())
                    .relevanceScore(question.getRelevanceScore())
                    .compositeScore(question.getEvaluationStatus() == EvaluationStatus.COMPLETED ? calculateCompositeScore(question) : null)
                    .strengths(new ArrayList<>(question.getStrengths()))
                    .weaknesses(new ArrayList<>(question.getWeaknesses()))
                    .idealAnswer(question.getIdealAnswer())
                    .build();

            PracticeSummaryDto summaryDto = isSessionCompleted ? buildPracticeSummary(session, allQuestions) : null;

            return PracticeEvaluateResponse.builder()
                    .practiceSessionId(session.getId())
                    .evaluatedQuestion(resultDto)
                    .nextQuestion(nextQuestionDto)
                    .isSessionCompleted(isSessionCompleted)
                    .summary(summaryDto)
                    .build();
        });
    }

    private PracticeQuestionsAIResponse generateMCQQuestionsWithAI(
            String topic,
            List<String> requestedTopics,
            int questionCount,
            String difficulty,
            ResolvedGeminiCredentials credentials) {

        String basePrompt = buildMCQPrompt(topic, requestedTopics, questionCount, difficulty);

        try {
            PracticeQuestionsAIResponse response = executeGeminiQuestionsRequest(basePrompt, credentials.getApiKey());
            if (isValidMCQResponse(response, questionCount)) {
                return response;
            }
            log.warn("First attempt produced invalid MCQ response. Retrying once.");
        } catch (Exception e) {
            log.warn("First attempt MCQ generation failed: {}. Retrying once.", e.getMessage());
        }

        String retryPrompt = basePrompt + "\n\nCRITICAL RETRY INSTRUCTION:\n" +
                "Your previous response did not match the required schema or did not contain exactly " + questionCount + " questions.\n" +
                "You MUST return strictly valid JSON matching the exact schema.\n" +
                "The questions array MUST contain exactly " + questionCount + " items.\n" +
                "Each question must include non-empty question, topic, optionA, optionB, optionC, optionD, explanation, and correctOption (strictly 'A', 'B', 'C', or 'D').\n" +
                "Do NOT wrap in markdown backticks. Return raw JSON only.";

        try {
            PracticeQuestionsAIResponse retryResponse = executeGeminiQuestionsRequest(retryPrompt, credentials.getApiKey());
            if (isValidMCQResponse(retryResponse, questionCount)) {
                return retryResponse;
            }
        } catch (Exception e) {
            log.error("MCQ generation retry failed: {}", e.getMessage());
        }

        return null;
    }

    private String buildMCQPrompt(
            String topic,
            List<String> requestedTopics,
            int questionCount,
            String difficulty) {

        StringBuilder sb = new StringBuilder();
        sb.append("You are an expert technical assessment creator. Generate an MCQ practice test.\n\n");
        sb.append("Target Topic(s): ").append(topic).append("\n");
        sb.append("Difficulty: ").append(difficulty).append("\n");
        sb.append("Number of Questions Requested: ").append(questionCount).append("\n\n");

        sb.append("Requirements:\n");
        sb.append("1. Generate EXACTLY ").append(questionCount).append(" high-quality multiple choice questions.\n");
        if (requestedTopics != null && requestedTopics.size() > 1) {
            sb.append("2. Distribute questions evenly across the selected topics: ").append(String.join(", ", requestedTopics)).append(".\n");
        }
        sb.append("3. For each question, specify the specific 'topic' tested and 'difficulty' (EASY, MEDIUM, or HARD).\n");
        sb.append("4. Provide 4 distinct, mutually exclusive options (optionA, optionB, optionC, optionD).\n");
        sb.append("5. Set correctOption strictly to one letter: 'A', 'B', 'C', or 'D'.\n");
        sb.append("6. Provide a concise, educational 'explanation' detailing why the correct option is right and the key technical concept.\n");
        sb.append("7. Do NOT generate duplicate questions.\n");
        sb.append("8. Return strictly valid JSON. No markdown backticks, no comments.\n\n");

        sb.append("JSON Schema:\n");
        sb.append("{\n");
        sb.append("  \"topic\": \"").append(topic).append("\",\n");
        sb.append("  \"questions\": [\n");
        sb.append("    {\n");
        sb.append("      \"questionNumber\": 1,\n");
        sb.append("      \"topic\": \"Specific Topic Name\",\n");
        sb.append("      \"difficulty\": \"MEDIUM\",\n");
        sb.append("      \"question\": \"Question text here?\",\n");
        sb.append("      \"optionA\": \"Option A text\",\n");
        sb.append("      \"optionB\": \"Option B text\",\n");
        sb.append("      \"optionC\": \"Option C text\",\n");
        sb.append("      \"optionD\": \"Option D text\",\n");
        sb.append("      \"correctOption\": \"A\",\n");
        sb.append("      \"explanation\": \"Detailed explanation here.\"\n");
        sb.append("    }\n");
        sb.append("  ]\n");
        sb.append("}");

        return sb.toString();
    }

    private boolean isValidMCQResponse(PracticeQuestionsAIResponse resp, int expectedCount) {
        if (resp == null || resp.getQuestions() == null || resp.getQuestions().size() != expectedCount) {
            return false;
        }
        for (PracticeQuestionsAIResponse.GeneratedQuestionItem item : resp.getQuestions()) {
            if (item.getQuestion() == null || item.getQuestion().trim().isEmpty()) return false;
            if (item.getOptionA() == null || item.getOptionA().trim().isEmpty()) return false;
            if (item.getOptionB() == null || item.getOptionB().trim().isEmpty()) return false;
            if (item.getOptionC() == null || item.getOptionC().trim().isEmpty()) return false;
            if (item.getOptionD() == null || item.getOptionD().trim().isEmpty()) return false;
            if (item.getCorrectOption() == null) return false;
            String corr = item.getCorrectOption().trim().toUpperCase();
            if (!List.of("A", "B", "C", "D").contains(corr)) return false;
        }
        return true;
    }

    private String generateRevisionNotesWithAI(
            String topic,
            List<String> requestedTopics,
            String difficulty,
            ResolvedGeminiCredentials credentials) throws Exception {

        String prompt = "You are an expert technical instructor creating clear, highly organized technical revision notes.\n\n" +
                "Target Topic(s): " + topic + "\n" +
                "Difficulty Level: " + difficulty + "\n\n" +
                "Instructions:\n" +
                "Create comprehensive, high-yield technical revision notes structured in clean GitHub Markdown.\n" +
                "Organize into the following sections:\n" +
                "# " + topic + " — Comprehensive Technical Revision Notes\n\n" +
                "## 1. Topic Overview & Architecture\n" +
                "Concise high-level summary, importance in modern software systems, and foundational mental models.\n\n" +
                "## 2. Core Concepts & Definitions\n" +
                "Key principles, terminology, design contracts, and definitions explained clearly.\n\n" +
                "## 3. Important Rules, Formulas, Syntax & Complexities\n" +
                "Essential rules, time/space complexities (Big-O tables if applicable), SQL/API schemas, or concurrency constraints.\n\n" +
                "## 4. Key Code Patterns & Illustrations\n" +
                "Idiomatic code examples with syntax-highlighted markdown code blocks.\n\n" +
                "## 5. Common Pitfalls & Edge Cases\n" +
                "Typical technical interview traps, memory leaks, scalability bottlenecks, and failure modes.\n\n" +
                "## 6. Quick Revision Points (Cheat Sheet)\n" +
                "High-impact bullet points for rapid 5-minute pre-interview review.\n\n" +
                "Return the markdown content directly without wrapping in a JSON object.";

        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + credentials.getApiKey();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);

        if (response == null) {
            throw new Exception("Null response received from AI for revision notes");
        }

        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {
            throw new Exception("No candidates returned from AI for revision notes");
        }

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        return (String) parts.get(0).get("text");
    }

    private PracticeQuestionsAIResponse executeGeminiQuestionsRequest(String prompt, String apiKey) throws Exception {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + apiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));
        requestBody.put("generationConfig", Map.of("responseMimeType", "application/json"));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
        return parseQuestionsAiResponse(response);
    }

    private PracticeQuestionsAIResponse parseQuestionsAiResponse(Map<String, Object> response) throws Exception {
        if (response == null) {
            throw new Exception("Null response received from AI");
        }
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {
            throw new Exception("No candidates returned from AI");
        }

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();
        return objectMapper.readValue(jsonStr, PracticeQuestionsAIResponse.class);
    }

    private PracticeEvaluationAIResponse evaluatePracticeAnswerWithAI(PracticeQuestion question, ResolvedGeminiCredentials credentials) {
        String basePrompt = buildEvaluationPrompt(question);

        try {
            PracticeEvaluationAIResponse response = executeGeminiEvaluationRequest(basePrompt, credentials.getApiKey());
            if (isValidEvaluationResponse(response)) {
                return response;
            }
        } catch (Exception e) {
            log.warn("AI evaluation attempt failed: {}", e.getMessage());
        }

        return null;
    }

    private String buildEvaluationPrompt(PracticeQuestion question) {
        PracticeSession session = question.getPracticeSession();
        String displayTopic = question.getTopic() != null ? question.getTopic() : session.getTopic();

        return "You are an expert technical interviewer evaluating a candidate's answer with rigorous, honest professional standards.\n\n" +
                "Topic: " + displayTopic + "\n" +
                "Question: " + question.getQuestionText() + "\n" +
                "Candidate Answer:\n\"\"\"" + question.getCandidateAnswer() + "\"\"\"\n\n" +
                "STRICT SCORING RULES - ZERO COURTESY POINTS: Do NOT award courtesy points or sugarcoat. If the answer is 'I don't know', 'no', blank, evasive, or demonstrates no understanding, ALL scores (technical_score, completeness_score, communication_score, relevance_score) MUST BE 0.\n\n" +
                "Return JSON with: technical_score (0-100), completeness_score (0-100), communication_score (0-100), relevance_score (0-100), strengths (list), weaknesses (list), ideal_answer (string).";
    }

    private PracticeEvaluationAIResponse executeGeminiEvaluationRequest(String prompt, String apiKey) throws Exception {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + apiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));
        requestBody.put("generationConfig", Map.of("responseMimeType", "application/json"));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
        return parseEvaluationAiResponse(response);
    }

    private PracticeEvaluationAIResponse parseEvaluationAiResponse(Map<String, Object> response) throws Exception {
        if (response == null) throw new Exception("Null response received");
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) throw new Exception("No candidates returned");

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();
        return objectMapper.readValue(jsonStr, PracticeEvaluationAIResponse.class);
    }

    private boolean isValidEvaluationResponse(PracticeEvaluationAIResponse resp) {
        return resp != null && resp.getTechnicalScore() != null && resp.getCompletenessScore() != null;
    }

    public double calculateAnswerScore(AnswerEvaluation eval) {
        int tech = eval.getTechnicalScore() != null ? eval.getTechnicalScore() : 0;
        int comp = eval.getCompletenessScore() != null ? eval.getCompletenessScore() : 0;
        int comm = eval.getCommunicationScore() != null ? eval.getCommunicationScore() : 0;
        int rel = eval.getRelevanceScore() != null ? eval.getRelevanceScore() : 0;

        double score = (TECHNICAL_WEIGHT * tech)
                + (COMPLETENESS_WEIGHT * comp)
                + (COMMUNICATION_WEIGHT * comm)
                + (RELEVANCE_WEIGHT * rel);

        return roundToOneDecimal(score);
    }

    private double calculateCompositeScore(PracticeQuestion q) {
        int tech = q.getTechnicalScore() != null ? q.getTechnicalScore() : 0;
        int comp = q.getCompletenessScore() != null ? q.getCompletenessScore() : 0;
        int comm = q.getCommunicationScore() != null ? q.getCommunicationScore() : 0;
        int rel = q.getRelevanceScore() != null ? q.getRelevanceScore() : 0;

        double score = (TECHNICAL_WEIGHT * tech)
                + (COMPLETENESS_WEIGHT * comp)
                + (COMMUNICATION_WEIGHT * comm)
                + (RELEVANCE_WEIGHT * rel);

        return roundToOneDecimal(score);
    }

    public double roundToOneDecimal(double val) {
        return Math.round(val * 10.0) / 10.0;
    }

    private String resolveTopicForTurn(InterviewTurn turn) {
        if (turn.getExpectedAnswerTopics() != null && !turn.getExpectedAnswerTopics().isEmpty()) {
            String firstExpected = turn.getExpectedAnswerTopics().get(0).trim();
            if (!firstExpected.isEmpty()) {
                return sanitizeTopicName(firstExpected);
            }
        }
        if (turn.getQuestionText() != null) {
            String q = turn.getQuestionText().toLowerCase();
            if (q.contains("system design") || q.contains("scale") || q.contains("architecture")) return "System Design";
            if (q.contains("database") || q.contains("sql") || q.contains("index")) return "DBMS";
            if (q.contains("spring") || q.contains("boot")) return "Spring Boot";
            if (q.contains("java") || q.contains("jvm")) return "Java";
            if (q.contains("data structure") || q.contains("tree") || q.contains("graph")) return "DSA";
            if (q.contains("os") || q.contains("thread") || q.contains("process")) return "Operating Systems";
            if (q.contains("network") || q.contains("tcp") || q.contains("http")) return "Computer Networks";
            if (q.contains("rest") || q.contains("api")) return "REST APIs";
            if (q.contains("oop") || q.contains("polymorphism")) return "OOP";
        }
        return "Core Concepts";
    }

    private String sanitizeTopicName(String raw) {
        if (raw == null || raw.isBlank()) return "Core Concepts";
        String clean = raw.trim();
        clean = clean.replaceAll("\\s*\\([^)]*\\)", "");
        if (clean.toLowerCase().contains(" or ")) {
            clean = clean.split("(?i)\\s+or\\s+")[0].trim();
        }
        if (clean.contains(":")) {
            clean = clean.split(":")[0].trim();
        }
        if (clean.length() > 22) {
            int spaceIdx = clean.indexOf(' ', 16);
            if (spaceIdx > 0 && spaceIdx <= 24) {
                clean = clean.substring(0, spaceIdx).trim();
            } else {
                clean = clean.substring(0, 20).trim();
            }
        }
        return clean.isEmpty() ? "Core Concepts" : clean;
    }

    private PracticeSessionResponse mapToSessionResponse(PracticeSession session, boolean revealAnswers) {
        List<PracticeQuestion> questions = session.getQuestions() != null
                ? session.getQuestions()
                : practiceQuestionRepository.findAllByPracticeSessionIdOrderByQuestionNumberAsc(session.getId());

        List<PracticeQuestionDto> questionDtos = questions.stream()
                .map(q -> mapToQuestionDto(q, revealAnswers))
                .toList();

        PracticeQuestion currentQ = questions.stream()
                .filter(q -> q.getQuestionNumber().equals(session.getCurrentQuestionIndex()))
                .findFirst()
                .orElse(null);

        PracticeSummaryDto summary = session.getStatus() == PracticeSessionStatus.COMPLETED && session.getMode() != PracticeMode.REVISION_NOTES
                ? buildPracticeSummary(session, questions)
                : null;

        List<TopicPerformanceDto> topicBreakdown = session.getStatus() == PracticeSessionStatus.COMPLETED && session.getMode() != PracticeMode.REVISION_NOTES
                ? buildTopicBreakdown(session, questions)
                : new ArrayList<>();

        return PracticeSessionResponse.builder()
                .id(session.getId())
                .topic(session.getTopic())
                .mode(session.getMode() != null ? session.getMode() : PracticeMode.MCQ_TEST)
                .difficulty(session.getDifficulty() != null ? session.getDifficulty() : "MIXED")
                .sourceInterviewId(session.getSourceInterviewSession() != null ? session.getSourceInterviewSession().getId() : null)
                .questionCount(session.getQuestionCount())
                .currentQuestionIndex(session.getCurrentQuestionIndex())
                .status(session.getStatus())
                .overallScore(session.getOverallScore())
                .correctCount(session.getCorrectCount())
                .incorrectCount(session.getIncorrectCount())
                .unansweredCount(session.getUnansweredCount())
                .durationMinutes(session.getDurationMinutes())
                .timeTakenSeconds(session.getTimeTakenSeconds())
                .revisionNotes(session.getRevisionNotes())
                .currentQuestion(currentQ != null ? mapToQuestionDto(currentQ, revealAnswers) : null)
                .questions(questionDtos)
                .summary(summary)
                .topicBreakdown(topicBreakdown)
                .createdAt(session.getCreatedAt())
                .completedAt(session.getCompletedAt())
                .build();
    }

    private PracticeQuestionDto mapToQuestionDto(PracticeQuestion q, boolean revealAnswers) {
        Double composite = q.getEvaluationStatus() == EvaluationStatus.COMPLETED ? calculateCompositeScore(q) : null;
        String topic = q.getTopic();
        if (topic == null || topic.trim().isEmpty()) {
            if (q.getPracticeSession() != null) {
                topic = q.getPracticeSession().getTopic();
            }
        }

        return PracticeQuestionDto.builder()
                .id(q.getId())
                .questionNumber(q.getQuestionNumber())
                .topic(topic)
                .difficulty(q.getDifficulty() != null ? q.getDifficulty() : "MEDIUM")
                .questionText(q.getQuestionText())
                .optionA(q.getOptionA())
                .optionB(q.getOptionB())
                .optionC(q.getOptionC())
                .optionD(q.getOptionD())
                .selectedOption(q.getSelectedOption())
                .correctOption(revealAnswers ? q.getCorrectOption() : null)
                .isCorrect(revealAnswers ? q.getIsCorrect() : null)
                .explanation(revealAnswers ? q.getExplanation() : null)
                .expectedAnswerTopics(new ArrayList<>(q.getExpectedAnswerTopics()))
                .candidateAnswer(q.getCandidateAnswer())
                .evaluationStatus(q.getEvaluationStatus())
                .technicalScore(q.getTechnicalScore())
                .completenessScore(q.getCompletenessScore())
                .communicationScore(q.getCommunicationScore())
                .relevanceScore(q.getRelevanceScore())
                .compositeScore(composite)
                .strengths(new ArrayList<>(q.getStrengths()))
                .weaknesses(new ArrayList<>(q.getWeaknesses()))
                .idealAnswer(q.getIdealAnswer())
                .build();
    }

    private List<TopicPerformanceDto> buildTopicBreakdown(PracticeSession session, List<PracticeQuestion> questions) {
        Map<String, List<PracticeQuestion>> byTopic = new LinkedHashMap<>();
        for (PracticeQuestion q : questions) {
            String t = q.getTopic() != null && !q.getTopic().trim().isEmpty() ? q.getTopic().trim() : session.getTopic();
            byTopic.computeIfAbsent(t, k -> new ArrayList<>()).add(q);
        }

        List<TopicPerformanceDto> list = new ArrayList<>();
        for (Map.Entry<String, List<PracticeQuestion>> entry : byTopic.entrySet()) {
            List<PracticeQuestion> qs = entry.getValue();
            int total = qs.size();
            long correct = qs.stream().filter(q -> Boolean.TRUE.equals(q.getIsCorrect())).count();
            double accPct = total > 0 ? roundToOneDecimal((correct * 100.0) / total) : 0.0;
            double scoreOutOfTen = roundToOneDecimal(accPct / 10.0);

            String level;
            if (accPct >= 70.0) {
                level = "STRONG";
            } else if (accPct >= 50.0) {
                level = "NEEDS_IMPROVEMENT";
            } else {
                level = "HIGH_PRIORITY";
            }

            list.add(TopicPerformanceDto.builder()
                    .topic(entry.getKey())
                    .score(scoreOutOfTen)
                    .questionCount(total)
                    .performanceLevel(level)
                    .build());
        }
        return list;
    }

    private PracticeSummaryDto buildPracticeSummary(PracticeSession session, List<PracticeQuestion> questions) {
        List<PracticeQuestion> completed = questions.stream()
                .filter(q -> q.getEvaluationStatus() == EvaluationStatus.COMPLETED)
                .toList();

        Double avgScore = session.getOverallScore();
        ScoreBreakdownDto scoreBreakdown = null;

        if (!completed.isEmpty()) {
            double avgTech = completed.stream().mapToInt(q -> q.getTechnicalScore() != null ? q.getTechnicalScore() : 0).average().orElse(0.0);
            double avgComp = completed.stream().mapToInt(q -> q.getCompletenessScore() != null ? q.getCompletenessScore() : 0).average().orElse(0.0);
            double avgComm = completed.stream().mapToInt(q -> q.getCommunicationScore() != null ? q.getCommunicationScore() : 0).average().orElse(0.0);
            double avgRel = completed.stream().mapToInt(q -> q.getRelevanceScore() != null ? q.getRelevanceScore() : 0).average().orElse(0.0);

            scoreBreakdown = ScoreBreakdownDto.builder()
                    .technicalAccuracy(roundToOneDecimal(avgTech))
                    .completeness(roundToOneDecimal(avgComp))
                    .communication(roundToOneDecimal(avgComm))
                    .relevance(roundToOneDecimal(avgRel))
                    .build();
        }

        Set<String> uniqueStrengths = new LinkedHashSet<>();
        Set<String> uniqueWeaknesses = new LinkedHashSet<>();

        for (PracticeQuestion q : completed) {
            if (q.getStrengths() != null) uniqueStrengths.addAll(q.getStrengths());
            if (q.getWeaknesses() != null) uniqueWeaknesses.addAll(q.getWeaknesses());
        }

        List<ImprovementRecommendationDto> recs = new ArrayList<>();
        if (avgScore != null) {
            String reason;
            if (avgScore < 50.0) {
                reason = "High-priority improvement area. Foundational concepts in " + session.getTopic() + " need substantial reinforcement.";
            } else if (avgScore < 70.0) {
                reason = "Needs continued practice. Core principles are grasped, but edge cases and depth require work.";
            } else {
                reason = "Strong performance. Maintain proficiency with occasional review.";
            }

            recs.add(ImprovementRecommendationDto.builder()
                    .topic(session.getTopic())
                    .score(avgScore)
                    .reason(reason)
                    .build());
        }

        return PracticeSummaryDto.builder()
                .topic(session.getTopic())
                .totalQuestions(session.getQuestionCount())
                .evaluatedQuestions(completed.size())
                .averageScore(avgScore)
                .scoreBreakdown(scoreBreakdown)
                .strengths(new ArrayList<>(uniqueStrengths))
                .weaknesses(new ArrayList<>(uniqueWeaknesses))
                .improvementRecommendations(recs)
                .questionFeedback(questions.stream().map(q -> mapToQuestionDto(q, true)).toList())
                .topicBreakdown(buildTopicBreakdown(session, questions))
                .build();
    }

    private boolean isNonAnswer(String text) {
        if (text == null) {
            return true;
        }
        String trimmed = text.trim();
        if (trimmed.isEmpty()) {
            return true;
        }
        String normalized = trimmed.toLowerCase().replaceAll("[^a-z0-9 ]", "").replaceAll("\\s+", " ").trim();
        Set<String> nonAnswers = Set.of(
            "", "no", "nah", "nope", "dont know", "dont know any", "i dont know", "i dont know any",
            "idk", "not sure", "no idea", "have no idea", "i have no idea", "skip", "pass", "na",
            "none", "nothing", "cant answer", "cannot answer", "i cant answer", "no comments",
            "who told him", "who told him i dont know any", "who told him i dont know"
        );
        if (nonAnswers.contains(normalized)) {
            return true;
        }
        if (normalized.startsWith("dont know") || normalized.startsWith("i dont know") ||
            normalized.startsWith("no idea") || normalized.startsWith("i have no idea") ||
            normalized.endsWith("dont know") || normalized.endsWith("i dont know")) {
            if (normalized.split(" ").length <= 8) {
                return true;
            }
        }
        return false;
    }
}
