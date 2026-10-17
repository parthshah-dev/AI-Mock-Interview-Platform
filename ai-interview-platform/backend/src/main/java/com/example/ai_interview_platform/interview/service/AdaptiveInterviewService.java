package com.example.ai_interview_platform.interview.service;

import com.example.ai_interview_platform.ai.dto.ResolvedGeminiCredentials;
import com.example.ai_interview_platform.ai.service.GeminiKeyResolutionService;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.interview.dto.*;
import com.example.ai_interview_platform.interview.entity.*;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import com.example.ai_interview_platform.interview.repository.*;
import com.example.ai_interview_platform.job.entity.JobDescription;
import com.example.ai_interview_platform.match.entity.MatchReport;
import com.example.ai_interview_platform.resume.entity.Resume;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import com.example.ai_interview_platform.interview.event.AnswerSubmittedEvent;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdaptiveInterviewService {

    private final InterviewSessionRepository sessionRepository;
    private final InterviewTurnRepository turnRepository;
    private final InterviewRubricRepository rubricRepository;
    private final AnswerEvaluationService evaluationService;
    private final ApplicationEventPublisher eventPublisher;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final GeminiKeyResolutionService keyResolutionService;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    @Transactional
    public TurnSubmitResponse submitTurn(Long sessionId, TurnSubmitRequest request, Long userId) {
        InterviewSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found or unauthorized"));

        if (session.getStatus() != SessionStatus.IN_PROGRESS) {
            throw new BadRequestException("Interview is not in progress. Current status: " + session.getStatus());
        }

        if (session.getCurrentTurn() > session.getQuestionCount()) {
            throw new BadRequestException("Interview already reached the maximum question count.");
        }

        InterviewTurn currentTurn = turnRepository.findBySessionIdAndTurnNumber(sessionId, session.getCurrentTurn())
                .orElseThrow(() -> new ResourceNotFoundException("Current turn not found. Session state is invalid."));

        if (currentTurn.getAnswerText() != null) {
            throw new BadRequestException("This turn has already been answered.");
        }

        currentTurn.setAnswerText(request.getAnswerText());
        turnRepository.save(currentTurn);

        evaluationService.initializeEvaluation(currentTurn);
        eventPublisher.publishEvent(new AnswerSubmittedEvent(currentTurn.getId()));

        TurnSubmitResponse response = new TurnSubmitResponse();
        
        if (session.getCurrentTurn().equals(session.getQuestionCount())) {
            session.setStatus(SessionStatus.COMPLETED);
            session.setCompletedAt(LocalDateTime.now());
            sessionRepository.save(session);
            
            response.setTurnNumber(session.getCurrentTurn());
            response.setNextQuestion(null);
            response.setLastQuestion(true);
            return response;
        }

        List<InterviewTurn> history = turnRepository.findAllBySessionIdOrderByTurnNumberAsc(sessionId);
        InterviewRubric rubric = rubricRepository.findBySessionId(session.getId()).orElse(null);
        
        AdaptiveAIResponse aiResponse = generateNextQuestion(session, history);
        
        InterviewTurn nextTurn = new InterviewTurn();
        nextTurn.setSession(session);
        nextTurn.setTurnNumber(session.getCurrentTurn() + 1);
        
        String responseText = aiResponse.getNextQuestion().getInterviewerResponse();
        String fullQuestion = (responseText != null && !responseText.trim().isEmpty() ? responseText.trim() + " " : "") + aiResponse.getNextQuestion().getQuestion().trim();
        
        nextTurn.setQuestionText(fullQuestion);
        if (aiResponse.getNextQuestion().getExpectedAnswerTopics() != null) {
            nextTurn.getExpectedAnswerTopics().addAll(aiResponse.getNextQuestion().getExpectedAnswerTopics());
        }
        turnRepository.save(nextTurn);
        
        session.setCurrentTurn(nextTurn.getTurnNumber());
        sessionRepository.save(session);

        response.setTurnNumber(nextTurn.getTurnNumber());
        response.setNextQuestion(nextTurn.getQuestionText());
        response.setLastQuestion(false);
        return response;
    }

    @Transactional
    public void abandonInterview(Long sessionId, Long userId) {
        InterviewSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found or unauthorized"));

        if (session.getStatus() != SessionStatus.IN_PROGRESS) {
            throw new BadRequestException("Only in-progress interviews can be abandoned.");
        }

        session.setStatus(SessionStatus.ABANDONED);
        session.setCompletedAt(LocalDateTime.now());
        sessionRepository.save(session);
    }

    @Transactional
    public void abandonActiveInterviews(Long userId) {
        List<InterviewSession> activeSessions = sessionRepository.findAllByUserIdAndStatus(userId, SessionStatus.IN_PROGRESS);
        for (InterviewSession session : activeSessions) {
            session.setStatus(SessionStatus.ABANDONED);
            session.setCompletedAt(LocalDateTime.now());
            sessionRepository.save(session);
            log.info("Abandoned active interview session {} for user {}", session.getId(), userId);
        }
    }

    private AdaptiveAIResponse generateNextQuestion(InterviewSession session, List<InterviewTurn> history) {
        Long userId = (session != null && session.getUser() != null) ? session.getUser().getId() : null;
        ResolvedGeminiCredentials credentials = keyResolutionService.resolveForUser(userId);
        if (credentials.getApiKey() == null || credentials.getApiKey().trim().isEmpty()) {
            throw new BadRequestException("AI configuration is missing. API key not set.");
        }

        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + credentials.getApiKey();
        String prompt = buildPrompt(session, history);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));
        requestBody.put("generationConfig", Map.of("responseMimeType", "application/json"));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

        try {
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
            return parseAiResponse(response);
        } catch (Exception e) {
            log.error("AI Next Question Generation failed");
            keyResolutionService.handleAiCallException(credentials, e);
            return null;
        }
    }

    private String buildPrompt(InterviewSession session, List<InterviewTurn> history) {
        if (session.getInterviewType() == com.example.ai_interview_platform.interview.enums.InterviewType.PROJECT_DEFENSE || session.getResumeProject() != null) {
            return buildProjectDefenseAdaptivePrompt(session, history);
        }

        Resume resume = session.getResume();
        JobDescription jd = session.getJobDescription();
        MatchReport match = session.getMatchReport();

        StringBuilder historyStr = new StringBuilder();
        for (InterviewTurn t : history) {
            historyStr.append("Turn ").append(t.getTurnNumber()).append(":\n");
            historyStr.append("Q: ").append(t.getQuestionText()).append("\n");
            if (t.getAnswerText() != null) {
                historyStr.append("A: ").append(t.getAnswerText()).append("\n\n");
            }
        }

        String strongAreas = match != null && match.getStrongAreas() != null ? String.join(", ", match.getStrongAreas()) : "";
        String weakAreas = match != null && match.getWeakAreas() != null ? String.join(", ", match.getWeakAreas()) : "";
        String missingSkills = match != null && match.getMissingSkills() != null
                ? match.getMissingSkills().stream().map(s -> s.getSkill()).collect(Collectors.joining(", "))
                : "";

        String candidateSkills = (resume != null && resume.getSkills() != null && !resume.getSkills().isEmpty())
                ? String.join(", ", resume.getSkills())
                : "Technical background";
        String candidateStrengths = !strongAreas.isBlank() ? strongAreas : candidateSkills;
        String candidateGaps = (!weakAreas.isBlank() || !missingSkills.isBlank())
                ? (weakAreas + (!weakAreas.isBlank() && !missingSkills.isBlank() ? ", " : "") + missingSkills)
                : "Assess conceptual depth, architectural trade-offs, and practical edge-case handling across candidate skills";

        return "You are an expert adaptive technical interviewer.\n\n" +
               "Your job is to analyze the candidate's latest answer, the conversation history, and the interview configuration to generate the NEXT question.\n\n" +
               "Configuration:\n" +
               "Role: " + session.getRole() + "\n" +
               "Difficulty: " + session.getDifficulty() + "\n" +
               "Type: " + session.getInterviewType() + "\n\n" +
               "Candidate Strengths: " + candidateStrengths + "\n" +
               "Candidate Weaknesses/Missing: " + candidateGaps + "\n\n" +
               "Conversation History:\n" + historyStr.toString() + "\n" +
               "Task:\n" +
               "Determine whether to DRILL_DOWN into the latest answer or move to the NEXT_TOPIC.\n" +
               "Generate exactly one personalized follow-up or new question based on the difficulty and context.\n" +
               "CRITICAL - BE CONVERSATIONAL: You must act like a real, natural human interviewer. Before asking the next question, you MUST acknowledge the candidate's previous answer using conversational language (e.g., 'Spot on.', 'You are on the right track...', 'That is partially correct, but...', or 'Great explanation.'). Put this transition text inside the 'interviewer_response' field.\n" +
               "CRITICAL - SUPPORTIVE: If the candidate says 'I don't know' or asks for an explanation, DO NOT just jump to a new question. Provide a brief supportive explanation in the 'interviewer_response' field before moving on.\n" +
               "Do not repeat previously asked questions.\n" +
               "Return only valid JSON.\n\n" +
               "Schema:\n" +
               "{\n" +
               "  \"decision\": {\n" +
               "    \"type\": \"DRILL_DOWN or NEXT_TOPIC\",\n" +
               "    \"topic\": \"str\",\n" +
               "    \"reason\": \"str\"\n" +
               "  },\n" +
               "  \"next_question\": {\n" +
               "    \"interviewer_response\": \"str (A natural, conversational transition/acknowledgment like a real interviewer, e.g. 'Spot on!', or a brief explanation if they didn't know the answer)\",\n" +
               "    \"question\": \"str (the actual next question without the transition part)\",\n" +
               "    \"expected_answer_topics\": [\"str\"]\n" +
               "  }\n" +
               "}";
    }

    private String buildProjectDefenseAdaptivePrompt(InterviewSession session, List<InterviewTurn> history) {
        var project = session.getResumeProject();
        String projName = project != null ? project.getName() : "Candidate Project";
        String projDesc = project != null && project.getDescription() != null ? project.getDescription() : "None provided";
        String projTech = project != null && project.getTechnologies() != null ? String.join(", ", project.getTechnologies()) : "None specified";

        InterviewRubric rubric = rubricRepository.findBySessionId(session.getId()).orElse(null);
        String rubricStr = rubric != null && rubric.getTopics() != null
                ? rubric.getTopics().stream().map(r -> r.getTopic() + " (" + r.getWeight() + "%)").collect(Collectors.joining(", "))
                : "Architecture, Implementation, Database, Security, Reliability, Contribution";

        StringBuilder historyStr = new StringBuilder();
        for (InterviewTurn t : history) {
            historyStr.append("Turn ").append(t.getTurnNumber()).append(":\n");
            historyStr.append("Q: ").append(t.getQuestionText()).append("\n");
            if (t.getAnswerText() != null) {
                historyStr.append("A: ").append(t.getAnswerText()).append("\n\n");
            }
        }

        return "You are an expert technical interviewer conducting a deep, rigorous Project Defense interview.\n\n" +
               "Your goal is to test whether the candidate genuinely built and understands the project they claim on their resume.\n\n" +
               "Project Details:\n" +
               "Name: " + projName + "\n" +
               "Description: " + projDesc + "\n" +
               "Technologies: " + projTech + "\n\n" +
               "Interview Rubric: " + rubricStr + "\n" +
               "Difficulty: " + session.getDifficulty() + "\n" +
               "Current Turn: " + (history.size() + 1) + " of " + session.getQuestionCount() + "\n\n" +
               "Conversation History:\n" + historyStr.toString() + "\n" +
               "Task:\n" +
               "Analyze the candidate's latest answer against the project context.\n" +
               "Determine whether to DRILL_DOWN into their explanation (to verify implementation details, trade-offs, edge cases, failure recovery, security, or concurrency) or move to the NEXT_TOPIC from the rubric.\n\n" +
               "CRITICAL PROJECT DEFENSE RULES:\n" +
               "1. Ground questions strictly in the project details and what the candidate has stated.\n" +
               "2. DO NOT hallucinate or assume unstated features. Ask the candidate to clarify unknown implementation details rather than treating assumptions as facts.\n" +
               "3. If candidate is vague, challenge gently by asking for technical specifics (e.g. data schemas, transaction boundaries, cache invalidation, API error contracts, indexing).\n" +
               "4. If candidate claims they didn't implement something, ask how they would design it hypothetically.\n" +
               "5. Act like a natural human interviewer. In 'interviewer_response', acknowledge their previous answer naturally (e.g. 'That makes sense.', 'Interesting choice.', 'Good explanation of the indexing strategy.').\n" +
               "6. Do not repeat previously asked questions.\n" +
               "7. Return ONLY valid JSON matching the schema.\n\n" +
               "Schema:\n" +
               "{\n" +
               "  \"decision\": {\n" +
               "    \"type\": \"DRILL_DOWN or NEXT_TOPIC\",\n" +
               "    \"topic\": \"str\",\n" +
               "    \"reason\": \"str\"\n" +
               "  },\n" +
               "  \"next_question\": {\n" +
               "    \"interviewer_response\": \"str\",\n" +
               "    \"question\": \"str\",\n" +
               "    \"expected_answer_topics\": [\"str\"]\n" +
               "  }\n" +
               "}";
    }

    private AdaptiveAIResponse parseAiResponse(Map<String, Object> response) throws Exception {
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) throw new Exception("No output from AI");

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();

        AdaptiveAIResponse aiResponse = objectMapper.readValue(jsonStr, AdaptiveAIResponse.class);
        
        if (aiResponse.getNextQuestion() == null || aiResponse.getNextQuestion().getQuestion() == null || aiResponse.getNextQuestion().getQuestion().trim().isEmpty()) {
            throw new BadRequestException("AI generated an invalid question.");
        }
        if (aiResponse.getDecision() == null || aiResponse.getDecision().getType() == null) {
            throw new BadRequestException("AI generated an invalid decision.");
        }

        return aiResponse;
    }
}
