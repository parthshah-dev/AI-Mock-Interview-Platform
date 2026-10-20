package com.example.ai_interview_platform.analytics.service;

import com.example.ai_interview_platform.analytics.dto.*;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.interview.dto.EvaluationScoresDto;
import com.example.ai_interview_platform.interview.entity.AnswerEvaluation;
import com.example.ai_interview_platform.interview.entity.InterviewRubric;
import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.interview.entity.InterviewTurn;
import com.example.ai_interview_platform.interview.entity.RubricTopic;
import com.example.ai_interview_platform.interview.enums.EvaluationStatus;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import com.example.ai_interview_platform.interview.repository.AnswerEvaluationRepository;
import com.example.ai_interview_platform.interview.repository.InterviewRubricRepository;
import com.example.ai_interview_platform.interview.repository.InterviewSessionRepository;
import com.example.ai_interview_platform.interview.repository.InterviewTurnRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewAnalyticsService {

    public static final double TECHNICAL_WEIGHT = 0.40;
    public static final double COMPLETENESS_WEIGHT = 0.25;
    public static final double COMMUNICATION_WEIGHT = 0.20;
    public static final double RELEVANCE_WEIGHT = 0.15;

    private final InterviewSessionRepository sessionRepository;
    private final InterviewTurnRepository turnRepository;
    private final InterviewRubricRepository rubricRepository;
    private final AnswerEvaluationRepository evaluationRepository;

    @Transactional(readOnly = true)
    public InterviewReportResponse getInterviewReport(Long sessionId, Long userId) {
        InterviewSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found or unauthorized"));

        List<InterviewTurn> turns = turnRepository.findAllBySessionIdOrderByTurnNumberAsc(sessionId);
        List<AnswerEvaluation> evaluations = evaluationRepository.findAllBySessionIdWithTurnOrderByTurnNumberAsc(sessionId);
        InterviewRubric rubric = rubricRepository.findBySessionId(sessionId).orElse(null);

        int totalQuestions = session.getQuestionCount() != null ? session.getQuestionCount() : turns.size();

        List<AnswerEvaluation> completedEvals = evaluations.stream()
                .filter(e -> e.getStatus() == EvaluationStatus.COMPLETED)
                .toList();

        int evaluatedCount = completedEvals.size();
        int pendingCount = (int) evaluations.stream()
                .filter(e -> e.getStatus() == EvaluationStatus.PENDING || e.getStatus() == EvaluationStatus.PROCESSING)
                .count();
        int failedCount = (int) evaluations.stream()
                .filter(e -> e.getStatus() == EvaluationStatus.FAILED)
                .count();

        Double overallScore = null;
        ScoreBreakdownDto scoreBreakdown = null;

        if (!completedEvals.isEmpty()) {
            double avgTech = completedEvals.stream().mapToInt(e -> e.getTechnicalScore() != null ? e.getTechnicalScore() : 0).average().orElse(0.0);
            double avgComp = completedEvals.stream().mapToInt(e -> e.getCompletenessScore() != null ? e.getCompletenessScore() : 0).average().orElse(0.0);
            double avgComm = completedEvals.stream().mapToInt(e -> e.getCommunicationScore() != null ? e.getCommunicationScore() : 0).average().orElse(0.0);
            double avgRel = completedEvals.stream().mapToInt(e -> e.getRelevanceScore() != null ? e.getRelevanceScore() : 0).average().orElse(0.0);

            double weightedScore = (TECHNICAL_WEIGHT * avgTech)
                    + (COMPLETENESS_WEIGHT * avgComp)
                    + (COMMUNICATION_WEIGHT * avgComm)
                    + (RELEVANCE_WEIGHT * avgRel);
            overallScore = roundToOneDecimal(weightedScore);

            scoreBreakdown = ScoreBreakdownDto.builder()
                    .technicalAccuracy(roundToOneDecimal(avgTech))
                    .completeness(roundToOneDecimal(avgComp))
                    .communication(roundToOneDecimal(avgComm))
                    .relevance(roundToOneDecimal(avgRel))
                    .build();
        }

        List<TopicPerformanceDto> topicPerformance = calculateTopicPerformance(completedEvals, rubric);

        List<String> strengths = extractUniqueStrings(completedEvals.stream()
                .flatMap(e -> e.getStrengths().stream())
                .toList());

        List<String> weaknesses = extractUniqueStrings(completedEvals.stream()
                .flatMap(e -> e.getWeaknesses().stream())
                .toList());

        List<ImprovementRecommendationDto> recommendations = buildRecommendations(topicPerformance);

        Map<Long, AnswerEvaluation> evalByTurnId = evaluations.stream()
                .filter(e -> e.getInterviewTurn() != null)
                .collect(Collectors.toMap(e -> e.getInterviewTurn().getId(), e -> e, (e1, e2) -> e1));

        List<QuestionFeedbackDto> questionFeedbackList = new ArrayList<>();
        for (InterviewTurn turn : turns) {
            AnswerEvaluation eval = evalByTurnId.get(turn.getId());
            EvaluationStatus status = eval != null ? eval.getStatus() : EvaluationStatus.PENDING;
            Double answerScore = (eval != null && eval.getStatus() == EvaluationStatus.COMPLETED)
                    ? roundToOneDecimal(calculateAnswerScore(eval))
                    : null;

            EvaluationScoresDto scores = null;
            List<String> turnStrengths = List.of();
            List<String> turnWeaknesses = List.of();
            String idealAnswer = null;

            if (eval != null && eval.getStatus() == EvaluationStatus.COMPLETED) {
                scores = EvaluationScoresDto.builder()
                        .technicalAccuracy(eval.getTechnicalScore())
                        .completeness(eval.getCompletenessScore())
                        .communication(eval.getCommunicationScore())
                        .relevance(eval.getRelevanceScore())
                        .build();
                turnStrengths = eval.getStrengths() != null ? new ArrayList<>(eval.getStrengths()) : List.of();
                turnWeaknesses = eval.getWeaknesses() != null ? new ArrayList<>(eval.getWeaknesses()) : List.of();
                idealAnswer = eval.getIdealAnswer();
            }

            String feedback = buildTurnFeedback(turnStrengths, turnWeaknesses);

            questionFeedbackList.add(QuestionFeedbackDto.builder()
                    .turnNumber(turn.getTurnNumber())
                    .question(turn.getQuestionText())
                    .answer(turn.getAnswerText())
                    .status(status)
                    .score(answerScore)
                    .scores(scores)
                    .strengths(turnStrengths)
                    .weaknesses(turnWeaknesses)
                    .idealAnswer(idealAnswer)
                    .feedback(feedback)
                    .topic(resolveTopicForTurn(turn, rubric))
                    .createdAt(turn.getCreatedAt())
                    .build());
        }

        Long durationSeconds = null;
        LocalDateTime start = session.getStartedAt() != null ? session.getStartedAt() : session.getCreatedAt();
        LocalDateTime end = session.getCompletedAt();
        if (start != null && end != null) {
            durationSeconds = java.time.Duration.between(start, end).getSeconds();
        }

        int answeredCount = (int) turns.stream()
                .filter(t -> t.getAnswerText() != null && !t.getAnswerText().isBlank())
                .count();

        String summary = generateOverallSummary(overallScore, strengths, weaknesses, session.getRole());

        boolean evaluationCompleted = totalQuestions > 0 && evaluatedCount >= totalQuestions && pendingCount == 0;

        return InterviewReportResponse.builder()
                .interviewId(session.getId())
                .role(session.getRole())
                .difficulty(session.getDifficulty())
                .interviewType(session.getInterviewType())
                .projectId(session.getResumeProject() != null ? session.getResumeProject().getId() : null)
                .projectName(session.getResumeProject() != null ? session.getResumeProject().getName() : null)
                .projectDescription(session.getResumeProject() != null ? session.getResumeProject().getDescription() : null)
                .status(session.getStatus())
                .startedAt(start)
                .completedAt(session.getCompletedAt())
                .durationSeconds(durationSeconds)
                .totalQuestions(totalQuestions)
                .answeredQuestions(answeredCount)
                .evaluatedQuestions(evaluatedCount)
                .pendingEvaluations(pendingCount)
                .failedEvaluations(failedCount)
                .overallScore(overallScore)
                .scoreBreakdown(scoreBreakdown)
                .topicPerformance(topicPerformance)
                .strengths(strengths)
                .weaknesses(weaknesses)
                .improvementRecommendations(recommendations)
                .evaluationCompleted(evaluationCompleted)
                .summary(summary)
                .questions(questionFeedbackList)
                .build();
    }

    private String generateOverallSummary(Double overallScore, List<String> strengths, List<String> weaknesses, String role) {
        String roleText = role != null && !role.isBlank() ? role : "software engineering";
        if (overallScore == null) {
            return "Your interview is complete. Answer evaluations are currently processing, and your comprehensive performance breakdown will update automatically once completed.";
        }
        if (overallScore >= 80.0) {
            String strengthHighlight = !strengths.isEmpty() ? strengths.get(0) : "strong problem-solving skills and technical depth";
            String weakHighlight = !weaknesses.isEmpty() ? weaknesses.get(0) : "advanced system architecture and scalability";
            return "You demonstrated excellent technical competency, clear communication, and solid knowledge in " + strengthHighlight + ". With continued attention to " + weakHighlight + ", you are in a prime position to succeed.";
        } else if (overallScore >= 65.0) {
            String strengthHighlight = !strengths.isEmpty() ? strengths.get(0) : "good conceptual understanding";
            String weakHighlight = !weaknesses.isEmpty() ? weaknesses.get(0) : "edge case coverage and implementation depth";
            return "You demonstrated good problem-solving skills, structured reasoning, and practical familiarity with " + roleText + " concepts. With a bit more focus on " + weakHighlight + ", you can perform even better.";
        } else if (overallScore >= 50.0) {
            String weakHighlight = !weaknesses.isEmpty() ? weaknesses.get(0) : "core technical trade-offs";
            return "You showed a solid foundation and willingness to engage with challenging questions. Deepening your preparation in " + weakHighlight + " and structured communication will notably elevate your results.";
        } else if (overallScore >= 35.0) {
            return "You completed the session and established a clear learning baseline. Focused practice on core technical principles, structured answer formatting, and targeted exercises will significantly boost your interview confidence.";
        } else {
            return "Interview completed with unsatisfactory performance. Most questions were unanswered, incomplete, or lacked technical substance. Substantial foundational study and interview practice are required.";
        }
    }

    private String buildTurnFeedback(List<String> strengths, List<String> weaknesses) {
        StringBuilder sb = new StringBuilder();
        if (!strengths.isEmpty()) {
            sb.append("Strengths: ").append(String.join(". ", strengths)).append(".");
        }
        if (!weaknesses.isEmpty()) {
            if (sb.length() > 0) sb.append(" ");
            sb.append("Areas for improvement: ").append(String.join(". ", weaknesses)).append(".");
        }
        return sb.toString();
    }

    @Transactional(readOnly = true)
    public UserAnalyticsResponse getUserAnalytics(Long userId) {
        return getUserAnalytics(userId, "all");
    }

    @Transactional(readOnly = true)
    public UserAnalyticsResponse getUserAnalytics(Long userId, String range) {
        LocalDateTime cutoffDate = resolveCutoffDate(range);
        List<InterviewSession> allUserSessions = sessionRepository.findAllByUserIdOrderByCreatedAtAsc(userId);

        List<InterviewSession> sessions = allUserSessions;
        if (cutoffDate != null) {
            sessions = allUserSessions.stream()
                    .filter(s -> {
                        LocalDateTime date = s.getStartedAt() != null ? s.getStartedAt() : s.getCreatedAt();
                        return date != null && !date.isBefore(cutoffDate);
                    })
                    .toList();
        }

        if (sessions.isEmpty()) {
            return UserAnalyticsResponse.builder()
                    .summary(AnalyticsSummaryDto.builder()
                            .totalInterviews(0)
                            .completedInterviews(0)
                            .inProgressInterviews(0)
                            .abandonedInterviews(0)
                            .totalQuestions(0)
                            .evaluatedQuestions(0)
                            .averageScore(null)
                            .bestScore(null)
                            .latestScore(null)
                            .pendingEvaluations(0)
                            .pendingInterviews(0)
                            .build())
                    .scoreBreakdown(null)
                    .performanceTrend(List.of())
                    .topicPerformance(List.of())
                    .recurringStrengths(List.of())
                    .recurringWeaknesses(List.of())
                    .improvementRecommendations(List.of())
                    .interviewHistory(List.of())
                    .keyInsights(List.of())
                    .build();
        }

        int totalInterviews = sessions.size();
        int completedInterviews = (int) sessions.stream().filter(s -> s.getStatus() == SessionStatus.COMPLETED).count();
        int inProgressInterviews = (int) sessions.stream().filter(s -> s.getStatus() == SessionStatus.IN_PROGRESS).count();
        int abandonedInterviews = (int) sessions.stream().filter(s -> s.getStatus() == SessionStatus.ABANDONED).count();

        Set<Long> allowedSessionIds = sessions.stream().map(InterviewSession::getId).collect(Collectors.toSet());
        List<AnswerEvaluation> allEvaluations = evaluationRepository.findAllByUserIdWithTurn(userId).stream()
                .filter(e -> e.getInterviewTurn() != null && e.getInterviewTurn().getSession() != null && allowedSessionIds.contains(e.getInterviewTurn().getSession().getId()))
                .toList();

        List<AnswerEvaluation> allCompleted = allEvaluations.stream()
                .filter(e -> e.getStatus() == EvaluationStatus.COMPLETED)
                .toList();

        int totalQuestions = sessions.stream()
                .mapToInt(s -> s.getQuestionCount() != null ? s.getQuestionCount() : (s.getCurrentTurn() != null ? s.getCurrentTurn() : 0))
                .sum();
        int evaluatedQuestions = allCompleted.size();

        int pendingEvaluations = (int) allEvaluations.stream()
                .filter(e -> e.getStatus() == EvaluationStatus.PENDING || e.getStatus() == EvaluationStatus.PROCESSING)
                .count();

        Map<Long, List<AnswerEvaluation>> allEvalsBySessionId = allEvaluations.stream()
                .collect(Collectors.groupingBy(e -> e.getInterviewTurn().getSession().getId()));

        Map<Long, List<AnswerEvaluation>> completedEvalsBySessionId = allCompleted.stream()
                .collect(Collectors.groupingBy(e -> e.getInterviewTurn().getSession().getId()));

        int pendingInterviews = 0;
        for (InterviewSession session : sessions) {
            List<AnswerEvaluation> sAllEvals = allEvalsBySessionId.getOrDefault(session.getId(), List.of());
            boolean hasPending = sAllEvals.stream().anyMatch(e -> e.getStatus() == EvaluationStatus.PENDING || e.getStatus() == EvaluationStatus.PROCESSING);
            if (hasPending || (session.getStatus() == SessionStatus.COMPLETED && sAllEvals.isEmpty() && (session.getQuestionCount() == null || session.getQuestionCount() > 0))) {
                pendingInterviews++;
            }
        }

        List<Double> validSessionScores = new ArrayList<>();
        List<PerformanceTrendDto> performanceTrend = new ArrayList<>();
        List<InterviewHistoryDto> interviewHistory = new ArrayList<>();

        for (InterviewSession session : sessions) {
            List<AnswerEvaluation> sCompletedEvals = completedEvalsBySessionId.getOrDefault(session.getId(), List.of());
            List<AnswerEvaluation> sAllEvals = allEvalsBySessionId.getOrDefault(session.getId(), List.of());

            boolean hasPending = sAllEvals.stream().anyMatch(e -> e.getStatus() == EvaluationStatus.PENDING || e.getStatus() == EvaluationStatus.PROCESSING);
            boolean hasFailed = sAllEvals.stream().anyMatch(e -> e.getStatus() == EvaluationStatus.FAILED);

            Double sessionScore = null;

            if (!sCompletedEvals.isEmpty()) {
                double avgTech = sCompletedEvals.stream().mapToInt(e -> e.getTechnicalScore() != null ? e.getTechnicalScore() : 0).average().orElse(0.0);
                double avgComp = sCompletedEvals.stream().mapToInt(e -> e.getCompletenessScore() != null ? e.getCompletenessScore() : 0).average().orElse(0.0);
                double avgComm = sCompletedEvals.stream().mapToInt(e -> e.getCommunicationScore() != null ? e.getCommunicationScore() : 0).average().orElse(0.0);
                double avgRel = sCompletedEvals.stream().mapToInt(e -> e.getRelevanceScore() != null ? e.getRelevanceScore() : 0).average().orElse(0.0);

                double weightedScore = (TECHNICAL_WEIGHT * avgTech)
                        + (COMPLETENESS_WEIGHT * avgComp)
                        + (COMMUNICATION_WEIGHT * avgComm)
                        + (RELEVANCE_WEIGHT * avgRel);
                sessionScore = roundToOneDecimal(weightedScore);

                if (session.getStatus() == SessionStatus.COMPLETED) {
                    validSessionScores.add(sessionScore);

                    String dateStr = session.getStartedAt() != null
                            ? session.getStartedAt().toLocalDate().toString()
                            : (session.getCreatedAt() != null ? session.getCreatedAt().toLocalDate().toString() : "N/A");

                    performanceTrend.add(PerformanceTrendDto.builder()
                            .interviewId(session.getId())
                            .date(dateStr)
                            .role(session.getRole())
                            .score(sessionScore)
                            .build());
                }
            }

            String evalStatusStr;
            if (hasPending) {
                evalStatusStr = "PENDING";
            } else if (hasFailed) {
                evalStatusStr = "FAILED";
            } else if (!sCompletedEvals.isEmpty()) {
                evalStatusStr = "COMPLETED";
            } else if (session.getStatus() == SessionStatus.COMPLETED) {
                evalStatusStr = "PENDING";
                hasPending = true;
            } else {
                evalStatusStr = null;
            }

            Long durationSeconds = null;
            LocalDateTime start = session.getStartedAt() != null ? session.getStartedAt() : session.getCreatedAt();
            LocalDateTime end = session.getCompletedAt();
            if (start != null && end != null) {
                durationSeconds = java.time.Duration.between(start, end).getSeconds();
            }

            int sessionTotalQuestions = session.getQuestionCount() != null
                    ? session.getQuestionCount()
                    : (session.getCurrentTurn() != null ? session.getCurrentTurn() : 0);

            interviewHistory.add(InterviewHistoryDto.builder()
                    .interviewId(session.getId())
                    .role(session.getRole())
                    .date(session.getStartedAt() != null ? session.getStartedAt() : session.getCreatedAt())
                    .interviewType(session.getInterviewType())
                    .projectName(session.getResumeProject() != null ? session.getResumeProject().getName() : null)
                    .difficulty(session.getDifficulty())
                    .status(session.getStatus())
                    .overallScore(sessionScore)
                    .evaluatedQuestions(sCompletedEvals.size())
                    .totalQuestions(sessionTotalQuestions)
                    .durationSeconds(durationSeconds)
                    .evaluationStatus(evalStatusStr)
                    .hasPendingEvaluation(hasPending)
                    .build());
        }

        Double avgScore = validSessionScores.isEmpty()
                ? null
                : roundToOneDecimal(validSessionScores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0));
        Double bestScore = validSessionScores.isEmpty()
                ? null
                : roundToOneDecimal(validSessionScores.stream().mapToDouble(Double::doubleValue).max().orElse(0.0));
        Double latestScore = validSessionScores.isEmpty()
                ? null
                : validSessionScores.get(validSessionScores.size() - 1);

        AnalyticsSummaryDto summary = AnalyticsSummaryDto.builder()
                .totalInterviews(totalInterviews)
                .completedInterviews(completedInterviews)
                .inProgressInterviews(inProgressInterviews)
                .abandonedInterviews(abandonedInterviews)
                .totalQuestions(totalQuestions)
                .evaluatedQuestions(evaluatedQuestions)
                .averageScore(avgScore)
                .bestScore(bestScore)
                .latestScore(latestScore)
                .pendingEvaluations(pendingEvaluations)
                .pendingInterviews(pendingInterviews)
                .build();

        ScoreBreakdownDto scoreBreakdown = null;
        if (!allCompleted.isEmpty()) {
            double avgTech = allCompleted.stream().mapToInt(e -> e.getTechnicalScore() != null ? e.getTechnicalScore() : 0).average().orElse(0.0);
            double avgComp = allCompleted.stream().mapToInt(e -> e.getCompletenessScore() != null ? e.getCompletenessScore() : 0).average().orElse(0.0);
            double avgComm = allCompleted.stream().mapToInt(e -> e.getCommunicationScore() != null ? e.getCommunicationScore() : 0).average().orElse(0.0);
            double avgRel = allCompleted.stream().mapToInt(e -> e.getRelevanceScore() != null ? e.getRelevanceScore() : 0).average().orElse(0.0);

            scoreBreakdown = ScoreBreakdownDto.builder()
                    .technicalAccuracy(roundToOneDecimal(avgTech))
                    .completeness(roundToOneDecimal(avgComp))
                    .communication(roundToOneDecimal(avgComm))
                    .relevance(roundToOneDecimal(avgRel))
                    .build();
        }

        List<TopicPerformanceDto> topicPerformance = calculateAggregateTopicPerformance(allCompleted);

        List<String> recurringStrengths = findTopRecurring(allCompleted.stream()
                .flatMap(e -> e.getStrengths().stream())
                .toList(), 6);

        List<String> recurringWeaknesses = findTopRecurring(allCompleted.stream()
                .flatMap(e -> e.getWeaknesses().stream())
                .toList(), 6);

        List<ImprovementRecommendationDto> recommendations = buildRecommendations(topicPerformance);

        List<InterviewHistoryDto> sortedHistory = new ArrayList<>(interviewHistory);
        Collections.reverse(sortedHistory);

        List<String> keyInsights = new ArrayList<>();
        if (avgScore != null) {
            double score10 = roundToOneDecimal(avgScore / 10.0);
            keyInsights.add("Your average interview score is " + score10 + "/10");
        }
        if (!topicPerformance.isEmpty()) {
            TopicPerformanceDto topTopic = topicPerformance.get(0);
            double topScore10 = roundToOneDecimal(topTopic.getScore() / 10.0);
            keyInsights.add(topTopic.getTopic() + " is your strongest area (" + topScore10 + "/10)");
        }
        if (!recommendations.isEmpty()) {
            if (recommendations.size() >= 2) {
                keyInsights.add("Focus more on " + recommendations.get(0).getTopic() + " and " + recommendations.get(1).getTopic());
            } else {
                keyInsights.add("Focus more on " + recommendations.get(0).getTopic());
            }
        }
        if (performanceTrend.size() >= 2) {
            double firstScore = performanceTrend.get(0).getScore();
            double lastScore = performanceTrend.get(performanceTrend.size() - 1).getScore();
            if (firstScore > 0) {
                int pctChange = (int) Math.round(((lastScore - firstScore) / firstScore) * 100.0);
                if (pctChange > 0) {
                    keyInsights.add("Your performance has improved by " + pctChange + "% over this period");
                } else if (pctChange < 0) {
                    keyInsights.add("Performance changed by " + pctChange + "% — review recent feedback to maintain target scores");
                } else {
                    keyInsights.add("Performance is consistent across recent interviews");
                }
            }
        }
        if (pendingInterviews > 0) {
            keyInsights.add(pendingInterviews + " interview" + (pendingInterviews > 1 ? "s have" : " has") + " evaluations currently in progress");
        }
        if (completedInterviews < 3) {
            int remaining = 3 - completedInterviews;
            keyInsights.add("Complete " + remaining + " more interview" + (remaining > 1 ? "s" : "") + " to get deeper insights");
        }

        return UserAnalyticsResponse.builder()
                .summary(summary)
                .scoreBreakdown(scoreBreakdown)
                .performanceTrend(performanceTrend)
                .topicPerformance(topicPerformance)
                .recurringStrengths(recurringStrengths)
                .recurringWeaknesses(recurringWeaknesses)
                .improvementRecommendations(recommendations)
                .interviewHistory(sortedHistory)
                .keyInsights(keyInsights)
                .build();
    }

    private LocalDateTime resolveCutoffDate(String range) {
        if (range == null || range.isBlank() || range.equalsIgnoreCase("all") || range.equalsIgnoreCase("ALL_TIME")) {
            return null;
        }
        String normalized = range.trim().toLowerCase();
        if (normalized.equals("30d") || normalized.equals("1m") || normalized.equals("last_30_days")) {
            return LocalDateTime.now().minusDays(30);
        } else if (normalized.equals("90d") || normalized.equals("3m") || normalized.equals("last_3_months")) {
            return LocalDateTime.now().minusMonths(3);
        } else if (normalized.equals("180d") || normalized.equals("6m") || normalized.equals("last_6_months")) {
            return LocalDateTime.now().minusMonths(6);
        } else if (normalized.equals("1y") || normalized.equals("12m") || normalized.equals("last_year")) {
            return LocalDateTime.now().minusYears(1);
        }
        return null;
    }

    public double calculateAnswerScore(AnswerEvaluation eval) {
        int tech = eval.getTechnicalScore() != null ? eval.getTechnicalScore() : 0;
        int comp = eval.getCompletenessScore() != null ? eval.getCompletenessScore() : 0;
        int comm = eval.getCommunicationScore() != null ? eval.getCommunicationScore() : 0;
        int rel = eval.getRelevanceScore() != null ? eval.getRelevanceScore() : 0;

        return (TECHNICAL_WEIGHT * tech)
                + (COMPLETENESS_WEIGHT * comp)
                + (COMMUNICATION_WEIGHT * comm)
                + (RELEVANCE_WEIGHT * rel);
    }

    public double roundToOneDecimal(double val) {
        return Math.round(val * 10.0) / 10.0;
    }

    private List<TopicPerformanceDto> calculateTopicPerformance(List<AnswerEvaluation> evaluations, InterviewRubric rubric) {
        if (evaluations.isEmpty()) {
            return List.of();
        }

        Map<String, List<Double>> scoresByTopic = new LinkedHashMap<>();

        for (AnswerEvaluation eval : evaluations) {
            String topic = resolveTopicForTurn(eval.getInterviewTurn(), rubric);
            double answerScore = calculateAnswerScore(eval);
            scoresByTopic.computeIfAbsent(topic, k -> new ArrayList<>()).add(answerScore);
        }

        List<TopicPerformanceDto> result = new ArrayList<>();
        for (Map.Entry<String, List<Double>> entry : scoresByTopic.entrySet()) {
            double avg = entry.getValue().stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            double roundedAvg = roundToOneDecimal(avg);
            result.add(TopicPerformanceDto.builder()
                    .topic(entry.getKey())
                    .score(roundedAvg)
                    .questionCount(entry.getValue().size())
                    .performanceLevel(classifyPerformance(roundedAvg))
                    .build());
        }

        result.sort((a, b) -> Double.compare(b.getScore(), a.getScore()));
        return result;
    }

    private List<TopicPerformanceDto> calculateAggregateTopicPerformance(List<AnswerEvaluation> evaluations) {
        if (evaluations.isEmpty()) {
            return List.of();
        }

        Map<String, List<Double>> scoresByTopic = new LinkedHashMap<>();

        for (AnswerEvaluation eval : evaluations) {
            String topic = resolveTopicForTurn(eval.getInterviewTurn(), null);
            double answerScore = calculateAnswerScore(eval);
            scoresByTopic.computeIfAbsent(topic, k -> new ArrayList<>()).add(answerScore);
        }

        List<TopicPerformanceDto> result = new ArrayList<>();
        for (Map.Entry<String, List<Double>> entry : scoresByTopic.entrySet()) {
            double avg = entry.getValue().stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            double roundedAvg = roundToOneDecimal(avg);
            result.add(TopicPerformanceDto.builder()
                    .topic(entry.getKey())
                    .score(roundedAvg)
                    .questionCount(entry.getValue().size())
                    .performanceLevel(classifyPerformance(roundedAvg))
                    .build());
        }

        result.sort((a, b) -> Double.compare(b.getScore(), a.getScore()));
        return result;
    }

    private String resolveTopicForTurn(InterviewTurn turn, InterviewRubric rubric) {
        if (rubric != null && rubric.getTopics() != null) {
            for (RubricTopic rt : rubric.getTopics()) {
                if (rt.getTopic() != null && !rt.getTopic().trim().isEmpty()) {
                    String rubricName = rt.getTopic().trim();
                    if (turn.getQuestionText() != null && turn.getQuestionText().toLowerCase().contains(rubricName.toLowerCase())) {
                        return rubricName;
                    }
                    if (turn.getExpectedAnswerTopics() != null) {
                        for (String expected : turn.getExpectedAnswerTopics()) {
                            if (expected.toLowerCase().contains(rubricName.toLowerCase()) || rubricName.toLowerCase().contains(expected.toLowerCase())) {
                                return rubricName;
                            }
                        }
                    }
                }
            }
        }

        if (turn.getExpectedAnswerTopics() != null && !turn.getExpectedAnswerTopics().isEmpty()) {
            String firstExpected = turn.getExpectedAnswerTopics().get(0).trim();
            if (!firstExpected.isEmpty()) {
                return sanitizeTopicName(firstExpected);
            }
        }

        return "General";
    }

    private String sanitizeTopicName(String raw) {
        if (raw == null || raw.isBlank()) return "General";
        String clean = raw.trim();
        clean = clean.replaceAll("\\s*\\([^)]*\\)", "");
        if (clean.toLowerCase().contains(" or ")) {
            clean = clean.split("(?i)\\s+or\\s+")[0].trim();
        }
        if (clean.contains(":")) {
            clean = clean.split(":")[0].trim();
        }
        if (clean.toLowerCase().contains("usernamepasswordauthenticationfilter")) {
            return "Auth Filters";
        }
        if (clean.length() > 22) {
            int spaceIdx = clean.indexOf(' ', 16);
            if (spaceIdx > 0 && spaceIdx <= 24) {
                clean = clean.substring(0, spaceIdx).trim();
            } else {
                clean = clean.substring(0, 20).trim();
            }
        }
        return clean.isEmpty() ? "General" : clean;
    }

    private String classifyPerformance(double score) {
        if (score >= 70.0) {
            return "STRONG";
        } else if (score >= 50.0) {
            return "NEEDS_PRACTICE";
        } else {
            return "HIGH_PRIORITY";
        }
    }

    private List<ImprovementRecommendationDto> buildRecommendations(List<TopicPerformanceDto> topicPerformance) {
        List<ImprovementRecommendationDto> recommendations = new ArrayList<>();

        for (TopicPerformanceDto tp : topicPerformance) {
            if (tp.getScore() < 50.0) {
                recommendations.add(ImprovementRecommendationDto.builder()
                        .topic(tp.getTopic())
                        .score(tp.getScore())
                        .reason("Critical area for improvement: performance is significantly below target threshold across evaluated questions.")
                        .build());
            } else if (tp.getScore() < 70.0) {
                recommendations.add(ImprovementRecommendationDto.builder()
                        .topic(tp.getTopic())
                        .score(tp.getScore())
                        .reason("Recommended for practice: performance shows room for improvement across evaluated questions.")
                        .build());
            }
        }

        recommendations.sort(Comparator.comparingDouble(ImprovementRecommendationDto::getScore));
        return recommendations;
    }

    private List<String> extractUniqueStrings(List<String> list) {
        Set<String> seen = new HashSet<>();
        List<String> unique = new ArrayList<>();
        for (String item : list) {
            if (item != null) {
                String clean = item.trim();
                String lower = clean.toLowerCase();
                if (!clean.isEmpty() && !seen.contains(lower)) {
                    seen.add(lower);
                    unique.add(clean);
                }
            }
        }
        return unique;
    }

    private List<String> findTopRecurring(List<String> list, int limit) {
        Map<String, Integer> counts = new LinkedHashMap<>();
        Map<String, String> displayMap = new LinkedHashMap<>();

        for (String item : list) {
            if (item != null) {
                String clean = item.trim();
                String lower = clean.toLowerCase();
                if (!clean.isEmpty()) {
                    counts.put(lower, counts.getOrDefault(lower, 0) + 1);
                    displayMap.putIfAbsent(lower, clean);
                }
            }
        }

        return counts.entrySet().stream()
                .sorted((a, b) -> Integer.compare(b.getValue(), a.getValue()))
                .limit(limit)
                .map(e -> displayMap.get(e.getKey()))
                .toList();
    }
}
