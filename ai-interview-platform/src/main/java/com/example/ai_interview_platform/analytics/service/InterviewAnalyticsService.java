package com.example.ai_interview_platform.analytics.service;

import com.example.ai_interview_platform.analytics.dto.*;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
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
            double sumAnswerScores = completedEvals.stream().mapToDouble(this::calculateAnswerScore).sum();
            overallScore = roundToOneDecimal(sumAnswerScores / completedEvals.size());

            double avgTech = completedEvals.stream().mapToInt(AnswerEvaluation::getTechnicalScore).average().orElse(0.0);
            double avgComp = completedEvals.stream().mapToInt(AnswerEvaluation::getCompletenessScore).average().orElse(0.0);
            double avgComm = completedEvals.stream().mapToInt(AnswerEvaluation::getCommunicationScore).average().orElse(0.0);
            double avgRel = completedEvals.stream().mapToInt(AnswerEvaluation::getRelevanceScore).average().orElse(0.0);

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
                .startedAt(session.getStartedAt() != null ? session.getStartedAt() : session.getCreatedAt())
                .completedAt(session.getCompletedAt())
                .totalQuestions(totalQuestions)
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
                .build();
    }

    @Transactional(readOnly = true)
    public UserAnalyticsResponse getUserAnalytics(Long userId) {
        List<InterviewSession> sessions = sessionRepository.findAllByUserIdOrderByCreatedAtAsc(userId);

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
                            .build())
                    .scoreBreakdown(null)
                    .performanceTrend(List.of())
                    .topicPerformance(List.of())
                    .recurringStrengths(List.of())
                    .recurringWeaknesses(List.of())
                    .improvementRecommendations(List.of())
                    .interviewHistory(List.of())
                    .build();
        }

        int totalInterviews = sessions.size();
        int completedInterviews = (int) sessions.stream().filter(s -> s.getStatus() == SessionStatus.COMPLETED).count();
        int inProgressInterviews = (int) sessions.stream().filter(s -> s.getStatus() == SessionStatus.IN_PROGRESS).count();
        int abandonedInterviews = (int) sessions.stream().filter(s -> s.getStatus() == SessionStatus.ABANDONED).count();

        List<AnswerEvaluation> allEvaluations = evaluationRepository.findAllByUserIdWithTurn(userId);
        List<AnswerEvaluation> allCompleted = allEvaluations.stream()
                .filter(e -> e.getStatus() == EvaluationStatus.COMPLETED)
                .toList();

        int totalQuestions = sessions.stream()
                .mapToInt(s -> s.getQuestionCount() != null ? s.getQuestionCount() : (s.getCurrentTurn() != null ? s.getCurrentTurn() : 0))
                .sum();
        int evaluatedQuestions = allCompleted.size();

        Map<Long, List<AnswerEvaluation>> evalsBySessionId = allCompleted.stream()
                .collect(Collectors.groupingBy(e -> e.getInterviewTurn().getSession().getId()));

        List<Double> validSessionScores = new ArrayList<>();
        List<PerformanceTrendDto> performanceTrend = new ArrayList<>();
        List<InterviewHistoryDto> interviewHistory = new ArrayList<>();

        for (InterviewSession session : sessions) {
            List<AnswerEvaluation> sessionEvals = evalsBySessionId.getOrDefault(session.getId(), List.of());
            Double sessionScore = null;

            if (!sessionEvals.isEmpty()) {
                double sum = sessionEvals.stream().mapToDouble(this::calculateAnswerScore).sum();
                sessionScore = roundToOneDecimal(sum / sessionEvals.size());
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
                    .evaluatedQuestions(sessionEvals.size())
                    .totalQuestions(sessionTotalQuestions)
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
                .build();

        ScoreBreakdownDto scoreBreakdown = null;
        if (!allCompleted.isEmpty()) {
            double avgTech = allCompleted.stream().mapToInt(AnswerEvaluation::getTechnicalScore).average().orElse(0.0);
            double avgComp = allCompleted.stream().mapToInt(AnswerEvaluation::getCompletenessScore).average().orElse(0.0);
            double avgComm = allCompleted.stream().mapToInt(AnswerEvaluation::getCommunicationScore).average().orElse(0.0);
            double avgRel = allCompleted.stream().mapToInt(AnswerEvaluation::getRelevanceScore).average().orElse(0.0);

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

        return UserAnalyticsResponse.builder()
                .summary(summary)
                .scoreBreakdown(scoreBreakdown)
                .performanceTrend(performanceTrend)
                .topicPerformance(topicPerformance)
                .recurringStrengths(recurringStrengths)
                .recurringWeaknesses(recurringWeaknesses)
                .improvementRecommendations(recommendations)
                .interviewHistory(sortedHistory)
                .build();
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
                return firstExpected;
            }
        }

        return "General";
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
