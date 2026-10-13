package com.example.ai_interview_platform.practice.service;

import com.example.ai_interview_platform.analytics.dto.ImprovementRecommendationDto;
import com.example.ai_interview_platform.analytics.dto.ScoreBreakdownDto;
import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.interview.entity.AnswerEvaluation;
import com.example.ai_interview_platform.interview.entity.InterviewRubric;
import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.interview.entity.InterviewTurn;
import com.example.ai_interview_platform.interview.enums.EvaluationStatus;
import com.example.ai_interview_platform.interview.repository.AnswerEvaluationRepository;
import com.example.ai_interview_platform.interview.repository.InterviewRubricRepository;
import com.example.ai_interview_platform.interview.repository.InterviewSessionRepository;
import com.example.ai_interview_platform.interview.repository.InterviewTurnRepository;
import com.example.ai_interview_platform.practice.dto.*;
import com.example.ai_interview_platform.practice.entity.PracticeQuestion;
import com.example.ai_interview_platform.practice.entity.PracticeSession;
import com.example.ai_interview_platform.practice.enums.PracticeSessionStatus;
import com.example.ai_interview_platform.practice.repository.PracticeQuestionRepository;
import com.example.ai_interview_platform.practice.repository.PracticeSessionRepository;
import com.example.ai_interview_platform.repository.UserRepository;
import com.example.ai_interview_platform.ai.dto.ResolvedGeminiCredentials;
import com.example.ai_interview_platform.ai.service.GeminiKeyResolutionService;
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
import java.util.stream.Collectors;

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
    private final InterviewTurnRepository interviewTurnRepository;
    private final InterviewRubricRepository rubricRepository;
    private final AnswerEvaluationRepository evaluationRepository;
    private final UserRepository userRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final PlatformTransactionManager transactionManager;
    private final GeminiKeyResolutionService keyResolutionService;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    public PracticeSessionResponse generatePracticeSession(GeneratePracticeRequest request, Long userId) {
        if (request.getTopic() == null || request.getTopic().trim().isEmpty()) {
            throw new BadRequestException("Topic is required.");
        }

        final String topic = request.getTopic().trim();
        final int questionCount = request.getQuestionCount() != null
                ? Math.min(Math.max(request.getQuestionCount(), 1), 10)
                : 5;

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        InterviewSession sourceSession = null;
        List<String> topicWeaknesses = new ArrayList<>();
        List<String> priorQuestions = new ArrayList<>();
        String role = null;
        String difficulty = null;

        if (request.getSourceInterviewId() != null) {
            sourceSession = interviewSessionRepository.findByIdAndUserId(request.getSourceInterviewId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Source interview session not found or unauthorized"));

            role = sourceSession.getRole();
            difficulty = sourceSession.getDifficulty() != null ? sourceSession.getDifficulty().name() : null;

            List<AnswerEvaluation> evaluations = evaluationRepository.findAllBySessionIdWithTurnOrderByTurnNumberAsc(sourceSession.getId());
            for (AnswerEvaluation eval : evaluations) {
                if (eval.getStatus() == EvaluationStatus.COMPLETED && eval.getInterviewTurn() != null) {
                    InterviewTurn turn = eval.getInterviewTurn();
                    boolean matchesTopic = (turn.getQuestionText() != null && turn.getQuestionText().toLowerCase().contains(topic.toLowerCase()))
                            || (turn.getExpectedAnswerTopics() != null && turn.getExpectedAnswerTopics().stream().anyMatch(t -> t.toLowerCase().contains(topic.toLowerCase())));

                    if (matchesTopic) {
                        priorQuestions.add(turn.getQuestionText());
                        if (eval.getWeaknesses() != null) {
                            topicWeaknesses.addAll(eval.getWeaknesses());
                        }
                    }
                }
            }
        } else {
            List<InterviewSession> pastSessions = interviewSessionRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
            if (!pastSessions.isEmpty()) {
                InterviewSession latest = pastSessions.get(0);
                role = latest.getRole();
                difficulty = latest.getDifficulty() != null ? latest.getDifficulty().name() : null;
            }
        }

        ResolvedGeminiCredentials credentials = keyResolutionService.resolveForUser(userId);
        if (credentials.getApiKey() == null || credentials.getApiKey().trim().isEmpty()) {
            throw new BadRequestException("AI service configuration is missing. API key not set.");
        }

        PracticeQuestionsAIResponse aiResponse;
        try {
            aiResponse = generateQuestionsWithAI(topic, questionCount, role, difficulty, topicWeaknesses, priorQuestions, credentials);
        } catch (Exception e) {
            keyResolutionService.handleAiCallException(credentials, e);
            return null;
        }

        if (aiResponse == null || aiResponse.getQuestions() == null || aiResponse.getQuestions().size() != questionCount) {
            throw new BadRequestException("AI failed to generate the required number of practice questions. Please try again.");
        }

        final InterviewSession finalSourceSession = sourceSession;
        final PracticeQuestionsAIResponse finalAiResponse = aiResponse;

        PracticeSession savedSession = new TransactionTemplate(transactionManager).execute(status -> {
            PracticeSession session = PracticeSession.builder()
                    .user(user)
                    .topic(topic)
                    .sourceInterviewSession(finalSourceSession)
                    .questionCount(questionCount)
                    .currentQuestionIndex(1)
                    .status(PracticeSessionStatus.IN_PROGRESS)
                    .build();

            practiceSessionRepository.save(session);

            List<PracticeQuestion> questions = new ArrayList<>();
            for (int i = 0; i < finalAiResponse.getQuestions().size(); i++) {
                PracticeQuestionsAIResponse.GeneratedQuestionItem item = finalAiResponse.getQuestions().get(i);
                PracticeQuestion question = PracticeQuestion.builder()
                        .practiceSession(session)
                        .questionNumber(i + 1)
                        .questionText(item.getQuestion().trim())
                        .expectedAnswerTopics(item.getExpectedAnswerTopics() != null ? new ArrayList<>(item.getExpectedAnswerTopics()) : new ArrayList<>())
                        .evaluationStatus(EvaluationStatus.PENDING)
                        .build();
                practiceQuestionRepository.save(question);
                questions.add(question);
            }

            session.setQuestions(questions);
            return session;
        });

        return mapToSessionResponse(savedSession);
    }

    public PracticeEvaluateResponse evaluateAnswer(EvaluatePracticeRequest request, Long userId) {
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

        if (questionToEvaluate == null) {
            throw new BadRequestException("Failed to initialize question evaluation.");
        }

        PracticeEvaluationAIResponse aiResponse = null;
        String errorMessage = null;

        ResolvedGeminiCredentials credentials = keyResolutionService.resolveForUser(userId);
        if (credentials.getApiKey() == null || credentials.getApiKey().trim().isEmpty()) {
            errorMessage = "AI service configuration is missing. API key not set.";
        } else {
            try {
                aiResponse = evaluatePracticeAnswerWithAI(questionToEvaluate, credentials);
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
                    nextQuestionDto = mapToQuestionDto(nextQuestion);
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

    @Transactional(readOnly = true)
    public PracticeSessionResponse getPracticeSession(Long sessionId, Long userId) {
        PracticeSession session = practiceSessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Practice session not found or unauthorized"));

        return mapToSessionResponse(session);
    }

    @Transactional(readOnly = true)
    public List<PracticeHistoryItemDto> getPracticeHistory(Long userId) {
        List<PracticeSession> sessions = practiceSessionRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
        return sessions.stream().map(s -> PracticeHistoryItemDto.builder()
                .id(s.getId())
                .topic(s.getTopic())
                .questionCount(s.getQuestionCount())
                .status(s.getStatus())
                .overallScore(s.getOverallScore())
                .createdAt(s.getCreatedAt())
                .completedAt(s.getCompletedAt())
                .build()
        ).toList();
    }

    private PracticeQuestionsAIResponse generateQuestionsWithAI(
            String topic,
            int questionCount,
            String role,
            String difficulty,
            List<String> weaknesses,
            List<String> priorQuestions,
            ResolvedGeminiCredentials credentials) {

        String basePrompt = buildQuestionGenerationPrompt(topic, questionCount, role, difficulty, weaknesses, priorQuestions);

        try {
            PracticeQuestionsAIResponse response = executeGeminiQuestionsRequest(basePrompt, credentials.getApiKey());
            if (isValidQuestionsResponse(response, questionCount)) {
                return response;
            }
            log.warn("First attempt produced invalid practice questions output. Retrying once.");
        } catch (Exception e) {
            log.warn("First attempt practice question generation failed: {}. Retrying once.", e.getMessage());
        }

        String retryPrompt = basePrompt + "\n\nCRITICAL RETRY INSTRUCTION:\n" +
                "Your previous response did not match the required schema or did not contain exactly " + questionCount + " questions.\n" +
                "You MUST return strictly valid JSON matching the exact schema.\n" +
                "The questions array MUST contain exactly " + questionCount + " items.\n" +
                "Question numbers must be sequential from 1 to " + questionCount + ".\n" +
                "Every item must have non-empty question and non-empty expectedAnswerTopics.\n" +
                "Do NOT wrap in markdown backticks. Return raw JSON only.";

        try {
            PracticeQuestionsAIResponse retryResponse = executeGeminiQuestionsRequest(retryPrompt, credentials.getApiKey());
            if (isValidQuestionsResponse(retryResponse, questionCount)) {
                return retryResponse;
            }
        } catch (Exception e) {
            log.error("Practice question generation retry failed: {}", e.getMessage());
        }

        return null;
    }

    private String buildQuestionGenerationPrompt(
            String topic,
            int questionCount,
            String role,
            String difficulty,
            List<String> weaknesses,
            List<String> priorQuestions) {

        StringBuilder sb = new StringBuilder();
        sb.append("You are an expert technical interviewer creating a focused mini-practice session for a candidate.\n\n");
        sb.append("Target Topic: ").append(topic).append("\n");
        sb.append("Target Role: ").append(role != null ? role : "Software Engineer").append("\n");
        sb.append("Difficulty: ").append(difficulty != null ? difficulty : "MEDIUM").append("\n");
        sb.append("Number of Questions Requested: ").append(questionCount).append("\n\n");

        if (!weaknesses.isEmpty()) {
            sb.append("Identified Weaknesses to address:\n");
            for (String w : weaknesses.stream().limit(5).toList()) {
                sb.append("- ").append(w).append("\n");
            }
            sb.append("\n");
        }

        if (!priorQuestions.isEmpty()) {
            sb.append("Previously Asked Questions (DO NOT REPEAT THESE):\n");
            for (String q : priorQuestions.stream().limit(5).toList()) {
                sb.append("- ").append(q).append("\n");
            }
            sb.append("\n");
        }

        sb.append("Instructions:\n");
        sb.append("1. Generate exactly ").append(questionCount).append(" targeted, highly relevant interview questions specifically on '").append(topic).append("'.\n");
        sb.append("2. Progressively structure the questions: start with key foundational aspects and probe into trade-offs, scalability, edge cases, failure handling, or design choices.\n");
        sb.append("3. For each question, provide 2 to 5 expected answer topics that a strong candidate must address.\n");
        sb.append("4. Return strictly valid JSON matching the schema below. No markdown backticks, no comments.\n\n");
        sb.append("JSON Schema:\n");
        sb.append("{\n");
        sb.append("  \"topic\": \"").append(topic).append("\",\n");
        sb.append("  \"questions\": [\n");
        sb.append("    {\n");
        sb.append("      \"questionNumber\": 1,\n");
        sb.append("      \"question\": \"Question text here?\",\n");
        sb.append("      \"expectedAnswerTopics\": [\"topic1\", \"topic2\"]\n");
        sb.append("    }\n");
        sb.append("  ]\n");
        sb.append("}");

        return sb.toString();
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

    private boolean isValidQuestionsResponse(PracticeQuestionsAIResponse resp, int expectedCount) {
        if (resp == null || resp.getQuestions() == null || resp.getQuestions().size() != expectedCount) {
            return false;
        }
        for (int i = 0; i < resp.getQuestions().size(); i++) {
            PracticeQuestionsAIResponse.GeneratedQuestionItem item = resp.getQuestions().get(i);
            if (item.getQuestion() == null || item.getQuestion().trim().isEmpty()) {
                return false;
            }
            if (item.getExpectedAnswerTopics() == null || item.getExpectedAnswerTopics().isEmpty()) {
                return false;
            }
        }
        return true;
    }

    private PracticeEvaluationAIResponse evaluatePracticeAnswerWithAI(PracticeQuestion question, ResolvedGeminiCredentials credentials) {
        String basePrompt = buildEvaluationPrompt(question);

        try {
            PracticeEvaluationAIResponse response = executeGeminiEvaluationRequest(basePrompt, credentials.getApiKey());
            if (isValidEvaluationResponse(response)) {
                return response;
            }
            log.warn("First AI practice evaluation attempt produced invalid format for question {}. Retrying once.", question.getId());
        } catch (Exception e) {
            log.warn("First AI practice evaluation attempt failed for question {}: {}. Retrying once.", question.getId(), e.getMessage());
        }

        String retryPrompt = basePrompt + "\n\nCRITICAL RETRY INSTRUCTION:\n" +
                "Your previous response was malformed or missing required score fields.\n" +
                "You MUST return strictly valid JSON matching the exact schema.\n" +
                "Scores (technical_score, completeness_score, communication_score, relevance_score) MUST be integers from 0 to 100.\n" +
                "strengths and weaknesses MUST be non-empty arrays.\n" +
                "ideal_answer MUST be non-empty.\n" +
                "Do NOT wrap in markdown. Return raw JSON only.";

        try {
            PracticeEvaluationAIResponse retryResponse = executeGeminiEvaluationRequest(retryPrompt, credentials.getApiKey());
            if (isValidEvaluationResponse(retryResponse)) {
                return retryResponse;
            }
        } catch (Exception e) {
            log.error("AI practice evaluation retry failed for question {}: {}", question.getId(), e.getMessage());
        }

        return null;
    }

    private String buildEvaluationPrompt(PracticeQuestion question) {
        PracticeSession session = question.getPracticeSession();
        String expectedTopics = question.getExpectedAnswerTopics().isEmpty()
                ? "General coverage"
                : String.join(", ", question.getExpectedAnswerTopics());

        StringBuilder sb = new StringBuilder();
        sb.append("You are an expert technical interviewer evaluating a candidate's answer during a targeted practice session.\n\n");
        sb.append("Topic: ").append(session.getTopic()).append("\n");
        sb.append("Question (Number ").append(question.getQuestionNumber()).append(" of ").append(session.getQuestionCount()).append("):\n");
        sb.append(question.getQuestionText()).append("\n\n");
        sb.append("Expected Answer Topics:\n").append(expectedTopics).append("\n\n");
        sb.append("Candidate Submitted Answer:\n\"\"\"").append(question.getCandidateAnswer()).append("\"\"\"\n\n");
        sb.append("Evaluation Instructions:\n");
        sb.append("1. Technical Accuracy (0-100): Correctness of technical concepts, algorithms, design reasoning, and trade-offs.\n");
        sb.append("2. Completeness (0-100): Extent to which the answer addresses the question and expected topics thoroughly.\n");
        sb.append("3. Communication (0-100): Clarity, structure, and professional presentation.\n");
        sb.append("4. Relevance (0-100): Whether the answer directly addresses the specific question asked.\n");
        sb.append("5. Strengths: 1-4 specific positive points in the answer.\n");
        sb.append("6. Weaknesses: 1-4 concrete gaps, missing concepts, or flaws in the answer.\n");
        sb.append("7. Ideal Answer: A concise, high-quality reference answer with key points explained.\n");
        sb.append("8. Return strictly valid JSON. No markdown backticks, no comments.\n\n");
        sb.append("JSON Schema:\n");
        sb.append("{\n");
        sb.append("  \"technical_score\": 80,\n");
        sb.append("  \"completeness_score\": 75,\n");
        sb.append("  \"communication_score\": 85,\n");
        sb.append("  \"relevance_score\": 90,\n");
        sb.append("  \"strengths\": [\"string\"],\n");
        sb.append("  \"weaknesses\": [\"string\"],\n");
        sb.append("  \"ideal_answer\": \"string\"\n");
        sb.append("}");

        return sb.toString();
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
        return objectMapper.readValue(jsonStr, PracticeEvaluationAIResponse.class);
    }

    private boolean isValidEvaluationResponse(PracticeEvaluationAIResponse resp) {
        if (resp == null) {
            return false;
        }
        if (resp.getTechnicalScore() == null || resp.getTechnicalScore() < 0 || resp.getTechnicalScore() > 100) {
            return false;
        }
        if (resp.getCompletenessScore() == null || resp.getCompletenessScore() < 0 || resp.getCompletenessScore() > 100) {
            return false;
        }
        if (resp.getCommunicationScore() == null || resp.getCommunicationScore() < 0 || resp.getCommunicationScore() > 100) {
            return false;
        }
        if (resp.getRelevanceScore() == null || resp.getRelevanceScore() < 0 || resp.getRelevanceScore() > 100) {
            return false;
        }
        if (resp.getStrengths() == null || resp.getWeaknesses() == null) {
            return false;
        }
        if (resp.getIdealAnswer() == null || resp.getIdealAnswer().trim().isEmpty()) {
            return false;
        }
        return true;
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

    private double roundToOneDecimal(double val) {
        return Math.round(val * 10.0) / 10.0;
    }

    private PracticeSessionResponse mapToSessionResponse(PracticeSession session) {
        List<PracticeQuestion> questions = session.getQuestions() != null
                ? session.getQuestions()
                : practiceQuestionRepository.findAllByPracticeSessionIdOrderByQuestionNumberAsc(session.getId());

        List<PracticeQuestionDto> questionDtos = questions.stream()
                .map(this::mapToQuestionDto)
                .toList();

        PracticeQuestion currentQ = questions.stream()
                .filter(q -> q.getQuestionNumber().equals(session.getCurrentQuestionIndex()))
                .findFirst()
                .orElse(null);

        PracticeSummaryDto summary = session.getStatus() == PracticeSessionStatus.COMPLETED
                ? buildPracticeSummary(session, questions)
                : null;

        return PracticeSessionResponse.builder()
                .id(session.getId())
                .topic(session.getTopic())
                .sourceInterviewId(session.getSourceInterviewSession() != null ? session.getSourceInterviewSession().getId() : null)
                .questionCount(session.getQuestionCount())
                .currentQuestionIndex(session.getCurrentQuestionIndex())
                .status(session.getStatus())
                .overallScore(session.getOverallScore())
                .currentQuestion(currentQ != null ? mapToQuestionDto(currentQ) : null)
                .questions(questionDtos)
                .summary(summary)
                .createdAt(session.getCreatedAt())
                .completedAt(session.getCompletedAt())
                .build();
    }

    private PracticeQuestionDto mapToQuestionDto(PracticeQuestion q) {
        Double composite = q.getEvaluationStatus() == EvaluationStatus.COMPLETED ? calculateCompositeScore(q) : null;
        return PracticeQuestionDto.builder()
                .id(q.getId())
                .questionNumber(q.getQuestionNumber())
                .questionText(q.getQuestionText())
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

    private PracticeSummaryDto buildPracticeSummary(PracticeSession session, List<PracticeQuestion> questions) {
        List<PracticeQuestion> completed = questions.stream()
                .filter(q -> q.getEvaluationStatus() == EvaluationStatus.COMPLETED)
                .toList();

        Double avgScore = null;
        ScoreBreakdownDto scoreBreakdown = null;

        if (!completed.isEmpty()) {
            double sum = completed.stream().mapToDouble(this::calculateCompositeScore).sum();
            avgScore = roundToOneDecimal(sum / completed.size());

            double avgTech = completed.stream().mapToInt(PracticeQuestion::getTechnicalScore).average().orElse(0.0);
            double avgComp = completed.stream().mapToInt(PracticeQuestion::getCompletenessScore).average().orElse(0.0);
            double avgComm = completed.stream().mapToInt(PracticeQuestion::getCommunicationScore).average().orElse(0.0);
            double avgRel = completed.stream().mapToInt(PracticeQuestion::getRelevanceScore).average().orElse(0.0);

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
            if (q.getStrengths() != null) {
                uniqueStrengths.addAll(q.getStrengths());
            }
            if (q.getWeaknesses() != null) {
                uniqueWeaknesses.addAll(q.getWeaknesses());
            }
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
                .questionFeedback(questions.stream().map(this::mapToQuestionDto).toList())
                .build();
    }
}
