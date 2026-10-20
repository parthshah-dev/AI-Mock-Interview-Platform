package com.example.ai_interview_platform.interview.service;

import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.interview.dto.*;
import com.example.ai_interview_platform.interview.entity.AnswerEvaluation;
import com.example.ai_interview_platform.interview.entity.InterviewRubric;
import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.interview.entity.InterviewTurn;
import com.example.ai_interview_platform.ai.dto.ResolvedGeminiCredentials;
import com.example.ai_interview_platform.ai.service.GeminiKeyResolutionService;
import com.example.ai_interview_platform.interview.enums.EvaluationStatus;
import com.example.ai_interview_platform.interview.repository.AnswerEvaluationRepository;
import com.example.ai_interview_platform.interview.repository.InterviewRubricRepository;
import com.example.ai_interview_platform.interview.repository.InterviewSessionRepository;
import com.example.ai_interview_platform.interview.repository.InterviewTurnRepository;
import com.example.ai_interview_platform.job.entity.JobDescription;
import com.example.ai_interview_platform.resume.entity.Resume;
import com.example.ai_interview_platform.resume.entity.ResumeProject;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class AnswerEvaluationService {

    private final AnswerEvaluationRepository evaluationRepository;
    private final InterviewTurnRepository turnRepository;
    private final InterviewSessionRepository sessionRepository;
    private final InterviewRubricRepository rubricRepository;
    private final PlatformTransactionManager transactionManager;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final GeminiKeyResolutionService keyResolutionService;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    @Transactional
    public void initializeEvaluation(InterviewTurn turn) {
        if (turn == null || turn.getId() == null) {
            return;
        }
        if (!evaluationRepository.existsByInterviewTurnId(turn.getId())) {
            AnswerEvaluation evaluation = AnswerEvaluation.builder()
                    .interviewTurn(turn)
                    .status(EvaluationStatus.PENDING)
                    .build();
            evaluationRepository.save(evaluation);
        }
    }

    @Async("taskExecutor")
    public void evaluateTurnAsync(Long turnId) {
        EvaluationContextDto context = new TransactionTemplate(transactionManager).execute(status -> {
            AnswerEvaluation eval = evaluationRepository.findByInterviewTurnId(turnId).orElse(null);
            if (eval == null) {
                InterviewTurn turn = turnRepository.findById(turnId).orElse(null);
                if (turn == null || turn.getAnswerText() == null) {
                    return null;
                }
                eval = AnswerEvaluation.builder()
                        .interviewTurn(turn)
                        .status(EvaluationStatus.PROCESSING)
                        .build();
                evaluationRepository.save(eval);
            } else {
                if (eval.getStatus() == EvaluationStatus.COMPLETED) {
                    return null;
                }
                eval.setStatus(EvaluationStatus.PROCESSING);
                evaluationRepository.save(eval);
            }
            return loadContext(turnId);
        });

        if (context == null) {
            return;
        }

        EvaluationAIResponse aiResponse = null;
        String errorMessage = null;

        ResolvedGeminiCredentials credentials = keyResolutionService.resolveForUser(context.getUserId());

        if (credentials.getApiKey() == null || credentials.getApiKey().trim().isEmpty()) {
            errorMessage = "AI configuration is missing. API key not set.";
            log.error("AI evaluation failed for turn {}: {}", turnId, errorMessage);
        } else {
            try {
                aiResponse = executeAiCallWithRetry(context, credentials);
                if (aiResponse == null) {
                    errorMessage = "AI returned invalid evaluation format after retry.";
                } else if (isNonAnswer(context.getAnswerText())) {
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
                log.error("AI evaluation call encountered an exception for turn {}: {}", turnId, e.getMessage());
                if (credentials.isPersonalKey()) {
                    errorMessage = "Personal Gemini API key error: " + (e.getMessage() != null ? e.getMessage() : "Provider failure");
                } else {
                    errorMessage = "AI service temporarily unavailable or returned an error.";
                }
            }
        }

        final EvaluationAIResponse finalAiResponse = aiResponse;
        final String finalErrorMessage = errorMessage;

        new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
            AnswerEvaluation eval = evaluationRepository.findByInterviewTurnId(turnId).orElse(null);
            if (eval == null) {
                return;
            }
            if (eval.getStatus() == EvaluationStatus.COMPLETED) {
                return;
            }
            if (finalAiResponse != null) {
                eval.setStatus(EvaluationStatus.COMPLETED);
                eval.setTechnicalScore(finalAiResponse.getTechnicalScore());
                eval.setCompletenessScore(finalAiResponse.getCompletenessScore());
                eval.setCommunicationScore(finalAiResponse.getCommunicationScore());
                eval.setRelevanceScore(finalAiResponse.getRelevanceScore());
                eval.getStrengths().clear();
                if (finalAiResponse.getStrengths() != null) {
                    eval.getStrengths().addAll(finalAiResponse.getStrengths());
                }
                eval.getWeaknesses().clear();
                if (finalAiResponse.getWeaknesses() != null) {
                    eval.getWeaknesses().addAll(finalAiResponse.getWeaknesses());
                }
                eval.setIdealAnswer(finalAiResponse.getIdealAnswer());
                eval.setErrorMessage(null);
            } else {
                eval.setStatus(EvaluationStatus.FAILED);
                eval.setErrorMessage(finalErrorMessage != null ? finalErrorMessage : "Evaluation failed.");
            }
            evaluationRepository.save(eval);
        });
    }

    @Transactional(readOnly = true)
    public List<EvaluationResponse> getEvaluationsForSession(Long sessionId, Long userId) {
        sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found or unauthorized"));

        List<AnswerEvaluation> evaluations = evaluationRepository.findAllBySessionIdWithTurnOrderByTurnNumberAsc(sessionId);

        return evaluations.stream().map(this::mapToResponse).toList();
    }

    @Transactional(readOnly = true)
    public EvaluationResponse getEvaluationForTurn(Long sessionId, Integer turnNumber, Long userId) {
        sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found or unauthorized"));

        AnswerEvaluation evaluation = evaluationRepository.findByInterviewTurnSessionIdAndInterviewTurnTurnNumber(sessionId, turnNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Evaluation for turn " + turnNumber + " not found"));

        return mapToResponse(evaluation);
    }

    private EvaluationResponse mapToResponse(AnswerEvaluation eval) {
        EvaluationScoresDto scores = null;
        List<String> strengths = List.of();
        List<String> weaknesses = List.of();
        String idealAnswer = null;

        if (eval.getStatus() == EvaluationStatus.COMPLETED) {
            scores = EvaluationScoresDto.builder()
                    .technicalAccuracy(eval.getTechnicalScore())
                    .completeness(eval.getCompletenessScore())
                    .communication(eval.getCommunicationScore())
                    .relevance(eval.getRelevanceScore())
                    .build();
            strengths = new ArrayList<>(eval.getStrengths());
            weaknesses = new ArrayList<>(eval.getWeaknesses());
            idealAnswer = eval.getIdealAnswer();
        }

        return EvaluationResponse.builder()
                .turnNumber(eval.getInterviewTurn().getTurnNumber())
                .question(eval.getInterviewTurn().getQuestionText())
                .answer(eval.getInterviewTurn().getAnswerText())
                .status(eval.getStatus())
                .scores(scores)
                .strengths(strengths)
                .weaknesses(weaknesses)
                .idealAnswer(idealAnswer)
                .createdAt(eval.getCreatedAt())
                .build();
    }

    private EvaluationContextDto loadContext(Long turnId) {
        InterviewTurn turn = turnRepository.findById(turnId).orElse(null);
        if (turn == null || turn.getAnswerText() == null) {
            return null;
        }

        InterviewSession session = turn.getSession();
        Resume resume = session.getResume();
        JobDescription jd = session.getJobDescription();
        InterviewRubric rubric = rubricRepository.findBySessionId(session.getId()).orElse(null);

        List<InterviewTurn> previousTurns = turnRepository.findAllBySessionIdOrderByTurnNumberAsc(session.getId())
                .stream()
                .filter(t -> t.getTurnNumber() < turn.getTurnNumber())
                .toList();

        List<String> previousSummary = previousTurns.stream()
                .map(t -> "Turn " + t.getTurnNumber() + " - Q: " + t.getQuestionText() + " | A: " + (t.getAnswerText() != null ? t.getAnswerText() : ""))
                .toList();

        List<String> resumeSkills = resume != null && resume.getSkills() != null ? new ArrayList<>(resume.getSkills()) : List.of();
        List<String> resumeExp = resume != null && resume.getExperience() != null
                ? resume.getExperience().stream().map(e -> e.getJobTitle() + (e.getCompany() != null ? " at " + e.getCompany() : "")).toList()
                : List.of();
        List<String> jdSkills = jd != null && jd.getRequiredSkills() != null ? new ArrayList<>(jd.getRequiredSkills()) : List.of();
        List<String> rubricTopics = rubric != null && rubric.getTopics() != null
                ? rubric.getTopics().stream().map(r -> r.getTopic() + " (weight: " + r.getWeight() + "%)").toList()
                : List.of();

        ResumeProject project = session.getResumeProject();
        String projName = project != null ? project.getName() : null;
        String projDesc = project != null ? project.getDescription() : null;
        List<String> projTech = project != null && project.getTechnologies() != null ? new ArrayList<>(project.getTechnologies()) : List.of();

        return EvaluationContextDto.builder()
                .userId(session.getUser() != null ? session.getUser().getId() : null)
                .turnId(turn.getId())
                .turnNumber(turn.getTurnNumber())
                .questionText(turn.getQuestionText())
                .expectedAnswerTopics(turn.getExpectedAnswerTopics() != null ? new ArrayList<>(turn.getExpectedAnswerTopics()) : List.of())
                .answerText(turn.getAnswerText())
                .role(session.getRole())
                .difficulty(session.getDifficulty())
                .interviewType(session.getInterviewType())
                .projectName(projName)
                .projectDescription(projDesc)
                .projectTechnologies(projTech)
                .resumeSkills(resumeSkills)
                .resumeExperience(resumeExp)
                .jdRequiredSkills(jdSkills)
                .rubricTopics(rubricTopics)
                .previousTurnsSummary(previousSummary)
                .build();
    }

    private EvaluationAIResponse executeAiCallWithRetry(EvaluationContextDto context, ResolvedGeminiCredentials credentials) {
        String basePrompt = buildPrompt(context);
        try {
            EvaluationAIResponse response = executeGeminiRequest(basePrompt, credentials.getApiKey());
            if (isValidResponse(response)) {
                return response;
            }
            log.warn("First AI evaluation attempt produced invalid response for turn {}. Retrying once.", context.getTurnId());
        } catch (Exception e) {
            log.warn("First AI evaluation attempt failed for turn {}: {}. Retrying once.", context.getTurnId(), e.getMessage());
        }

        String retryPrompt = basePrompt + "\n\nCRITICAL RETRY INSTRUCTION:\n" +
                "Your previous response was malformed or had missing/out-of-range scores.\n" +
                "You MUST return strictly valid JSON matching the exact schema.\n" +
                "Every score (technical_score, completeness_score, communication_score, relevance_score) MUST be an integer between 0 and 100.\n" +
                "strengths and weaknesses MUST be JSON arrays of non-empty strings.\n" +
                "ideal_answer MUST be a non-empty string.\n" +
                "Do NOT wrap in markdown or markdown backticks. Return raw JSON only.";

        try {
            EvaluationAIResponse retryResponse = executeGeminiRequest(retryPrompt, credentials.getApiKey());
            if (isValidResponse(retryResponse)) {
                return retryResponse;
            }
            log.error("AI evaluation retry also produced invalid response for turn {}", context.getTurnId());
        } catch (Exception e) {
            log.error("AI evaluation retry failed for turn {}: {}", context.getTurnId(), e.getMessage());
        }

        return null;
    }

    private EvaluationAIResponse executeGeminiRequest(String prompt, String apiKey) throws Exception {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + apiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));
        requestBody.put("generationConfig", Map.of("responseMimeType", "application/json"));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
        return parseAiResponse(response);
    }

    private String buildPrompt(EvaluationContextDto context) {
        String expectedTopicsStr = context.getExpectedAnswerTopics().isEmpty()
                ? "None specified"
                : String.join(", ", context.getExpectedAnswerTopics());

        String previousTurnsStr = context.getPreviousTurnsSummary().isEmpty()
                ? "First question in interview."
                : String.join("\n", context.getPreviousTurnsSummary());

        String projectInfo = "";
        if (context.getProjectName() != null && !context.getProjectName().isBlank()) {
            projectInfo = "Project Under Defense:\n" +
                    "Name: " + context.getProjectName() + "\n" +
                    "Description: " + (context.getProjectDescription() != null ? context.getProjectDescription() : "N/A") + "\n" +
                    "Technologies: " + String.join(", ", context.getProjectTechnologies()) + "\n\n";
        }

        return "You are an expert, fair, and rigorous technical interviewer evaluating a candidate's answer to an interview question.\n\n" +
                "Interview Configuration:\n" +
                "Role: " + context.getRole() + "\n" +
                "Difficulty: " + context.getDifficulty() + "\n" +
                "Interview Type: " + context.getInterviewType() + "\n\n" +
                projectInfo +
                "Current Question (Turn " + context.getTurnNumber() + "):\n" +
                context.getQuestionText() + "\n\n" +
                "Expected Answer Topics (Coverage Guidance):\n" +
                expectedTopicsStr + "\n\n" +
                "Candidate's Submitted Answer:\n" +
                "\"\"\"" + context.getAnswerText() + "\"\"\"\n\n" +
                "Candidate Context (For reference only; do not assume candidate knows topics unless stated in their answer):\n" +
                "Resume Skills: " + String.join(", ", context.getResumeSkills()) + "\n" +
                "Resume Experience: " + String.join(", ", context.getResumeExperience()) + "\n" +
                "Job Required Skills: " + String.join(", ", context.getJdRequiredSkills()) + "\n" +
                "Interview Rubric: " + String.join(", ", context.getRubricTopics()) + "\n" +
                "Previous Conversation:\n" + previousTurnsStr + "\n\n" +
                "Evaluation Instructions:\n" +
                "1. STRICT AND HONEST SCORING - ZERO COURTESY POINTS: Evaluate with rigorous professional standards. Do NOT award courtesy points or inflated scores for superficial, conversational, or evasive replies. If the candidate states they do not know (e.g. 'don't know', 'no idea', 'not sure', 'who told him?'), gives a one/two word non-answer, refuses to answer, or provides no relevant technical content, score 0 across ALL score metrics (technical_score: 0, completeness_score: 0, communication_score: 0, relevance_score: 0). Do not feel obligated to give points just because the candidate spoke.\n" +
                "2. Technical Accuracy (0-100): Measure correctness of reasoning, terminology, implementation details, and trade-offs. If incorrect or missing, score 0.\n" +
                "3. Completeness (0-100): Measure how thoroughly the answer addresses the question and expected topics. An incomplete or missing answer must receive a proportional or 0 score.\n" +
                "4. Communication (0-100): Measure clarity, organization, and professional structure of technical explanation. Short dismissive answers, evasions, or non-answers MUST score 0.\n" +
                "5. Relevance (0-100): Measure whether the answer directly addresses the question asked. Evasive or off-topic responses must score 0.\n" +
                "6. Strengths: Return 1-4 specific positive aspects demonstrated in the answer (empty list if candidate did not answer or scored 0).\n" +
                "7. Weaknesses: Return 1-4 concrete missing concepts, incorrect claims, or gaps in reasoning.\n" +
                "8. Ideal Answer: Provide a concise educational model answer or improvement guide appropriate for the role and difficulty.\n" +
                "9. Never invent candidate statements or make hiring/rejection decisions.\n" +
                "10. Return strictly valid JSON matching the schema below. No markdown backticks, no comments, no chain-of-thought.\n\n" +
                "JSON Schema:\n" +
                "{\n" +
                "  \"technical_score\": 80,\n" +
                "  \"completeness_score\": 65,\n" +
                "  \"communication_score\": 85,\n" +
                "  \"relevance_score\": 90,\n" +
                "  \"strengths\": [\"string\"],\n" +
                "  \"weaknesses\": [\"string\"],\n" +
                "  \"ideal_answer\": \"string\"\n" +
                "}";
    }

    private EvaluationAIResponse parseAiResponse(Map<String, Object> response) throws Exception {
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

        return objectMapper.readValue(jsonStr, EvaluationAIResponse.class);
    }

    private boolean isValidResponse(EvaluationAIResponse resp) {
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
        if (resp.getStrengths() == null) {
            return false;
        }
        if (resp.getWeaknesses() == null) {
            return false;
        }
        if (resp.getIdealAnswer() == null || resp.getIdealAnswer().trim().isEmpty()) {
            return false;
        }
        return true;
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
