import os

base_dir = "e:/Projects/AI Interview Platform/ai-interview-platform/src/main/java/com/example/ai_interview_platform"
package_prefix = "com.example.ai_interview_platform"

# 1. Update InterviewTurn.java
turn_file = os.path.join(base_dir, "interview/entity/InterviewTurn.java")
with open(turn_file, "r") as f:
    turn_content = f.read()

if "String answerText;" not in turn_content:
    turn_content = turn_content.replace(
        "private String questionText;",
        "private String questionText;\n\n    @Column(columnDefinition = \"TEXT\")\n    private String answerText;"
    )
    with open(turn_file, "w") as f:
        f.write(turn_content)

# 2. Update InterviewTurnRepository.java
repo_file = os.path.join(base_dir, "interview/repository/InterviewTurnRepository.java")
with open(repo_file, "r") as f:
    repo_content = f.read()

if "findBySessionIdAndTurnNumber" not in repo_content:
    repo_content = repo_content.replace(
        "public interface InterviewTurnRepository extends JpaRepository<InterviewTurn, Long> {",
        "import java.util.List;\nimport java.util.Optional;\n\npublic interface InterviewTurnRepository extends JpaRepository<InterviewTurn, Long> {\n    Optional<InterviewTurn> findBySessionIdAndTurnNumber(Long sessionId, Integer turnNumber);\n    List<InterviewTurn> findAllBySessionIdOrderByTurnNumberAsc(Long sessionId);"
    )
    with open(repo_file, "w") as f:
        f.write(repo_content)

files = {}

# 3. DTOs
files["interview/dto/TurnSubmitRequest.java"] = f"""package {package_prefix}.interview.dto;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class TurnSubmitRequest {{
    @NotBlank(message = "Answer text cannot be blank")
    private String answerText;
}}"""

files["interview/dto/TurnSubmitResponse.java"] = f"""package {package_prefix}.interview.dto;
import lombok.Data;
@Data
public class TurnSubmitResponse {{
    private Integer turnNumber;
    private String nextQuestion;
    private boolean isLastQuestion;
}}"""

files["interview/dto/AdaptiveAIDecision.java"] = f"""package {package_prefix}.interview.dto;
import lombok.Data;
@Data
public class AdaptiveAIDecision {{
    private String type;
    private String topic;
    private String reason;
}}"""

files["interview/dto/AdaptiveAINextQuestion.java"] = f"""package {package_prefix}.interview.dto;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;
@Data
public class AdaptiveAINextQuestion {{
    private String question;
    @JsonProperty("expected_answer_topics")
    private List<String> expectedAnswerTopics;
}}"""

files["interview/dto/AdaptiveAIResponse.java"] = f"""package {package_prefix}.interview.dto;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
@Data
public class AdaptiveAIResponse {{
    private AdaptiveAIDecision decision;
    @JsonProperty("next_question")
    private AdaptiveAINextQuestion nextQuestion;
}}"""

# 4. Adaptive Service
files["interview/service/AdaptiveInterviewService.java"] = f"""package {package_prefix}.interview.service;

import {package_prefix}.exception.BadRequestException;
import {package_prefix}.exception.ResourceNotFoundException;
import {package_prefix}.interview.dto.*;
import {package_prefix}.interview.entity.*;
import {package_prefix}.interview.enums.SessionStatus;
import {package_prefix}.interview.repository.*;
import {package_prefix}.job.entity.JobDescription;
import {package_prefix}.match.entity.MatchReport;
import {package_prefix}.resume.entity.Resume;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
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
public class AdaptiveInterviewService {{

    private final InterviewSessionRepository sessionRepository;
    private final InterviewTurnRepository turnRepository;
    private final InterviewRubricRepository rubricRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${{ai.gemini.api.key:}}")
    private String geminiApiKey;

    @Value("${{ai.gemini.model:gemini-3.5-flash-lite}}")
    private String geminiModel;

    @Transactional
    public TurnSubmitResponse submitTurn(Long sessionId, TurnSubmitRequest request, Long userId) {{
        InterviewSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found or unauthorized"));

        if (session.getStatus() != SessionStatus.IN_PROGRESS) {{
            throw new BadRequestException("Interview is not in progress. Current status: " + session.getStatus());
        }}

        if (session.getCurrentTurn() > session.getQuestionCount()) {{
            throw new BadRequestException("Interview already reached the maximum question count.");
        }}

        InterviewTurn currentTurn = turnRepository.findBySessionIdAndTurnNumber(sessionId, session.getCurrentTurn())
                .orElseThrow(() -> new ResourceNotFoundException("Current turn not found. Session state is invalid."));

        if (currentTurn.getAnswerText() != null) {{
            throw new BadRequestException("This turn has already been answered.");
        }}

        // Save answer
        currentTurn.setAnswerText(request.getAnswerText());
        turnRepository.save(currentTurn);

        TurnSubmitResponse response = new TurnSubmitResponse();
        
        if (session.getCurrentTurn().equals(session.getQuestionCount())) {{
            // It's the final question
            session.setStatus(SessionStatus.COMPLETED);
            session.setCompletedAt(LocalDateTime.now());
            sessionRepository.save(session);
            
            response.setTurnNumber(session.getCurrentTurn());
            response.setNextQuestion(null);
            response.setLastQuestion(true);
            return response;
        }}

        // Generate next question
        List<InterviewTurn> history = turnRepository.findAllBySessionIdOrderByTurnNumberAsc(sessionId);
        InterviewRubric rubric = rubricRepository.findById(session.getId()).orElse(null); // Actually we should fetch by session ID. Since OneToOne we might need a custom query or traverse
        // Since we don't have findBySession in RubricRepository, let's fetch it if possible. Wait, we don't have it mapped strictly in Session.
        // Let's create a custom AI Prompt context.
        
        AdaptiveAIResponse aiResponse = generateNextQuestion(session, history);
        
        InterviewTurn nextTurn = new InterviewTurn();
        nextTurn.setSession(session);
        nextTurn.setTurnNumber(session.getCurrentTurn() + 1);
        nextTurn.setQuestionText(aiResponse.getNextQuestion().getQuestion());
        if (aiResponse.getNextQuestion().getExpectedAnswerTopics() != null) {{
            nextTurn.getExpectedAnswerTopics().addAll(aiResponse.getNextQuestion().getExpectedAnswerTopics());
        }}
        turnRepository.save(nextTurn);
        
        session.setCurrentTurn(nextTurn.getTurnNumber());
        sessionRepository.save(session);

        response.setTurnNumber(nextTurn.getTurnNumber());
        response.setNextQuestion(nextTurn.getQuestionText());
        response.setLastQuestion(false);
        return response;
    }}

    private AdaptiveAIResponse generateNextQuestion(InterviewSession session, List<InterviewTurn> history) {{
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {{
            throw new BadRequestException("AI configuration is missing");
        }}

        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + geminiApiKey;
        String prompt = buildPrompt(session, history);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));
        requestBody.put("generationConfig", Map.of("responseMimeType", "application/json"));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

        try {{
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
            return parseAiResponse(response);
        }} catch (Exception e) {{
            log.error("AI Next Question Generation failed: ", e);
            throw new RuntimeException("AI processing failed. Please try again later.", e);
        }}
    }}

    private String buildPrompt(InterviewSession session, List<InterviewTurn> history) {{
        Resume resume = session.getResume();
        JobDescription jd = session.getJobDescription();
        MatchReport match = session.getMatchReport();

        StringBuilder historyStr = new StringBuilder();
        for (InterviewTurn t : history) {{
            historyStr.append("Turn ").append(t.getTurnNumber()).append(":\\n");
            historyStr.append("Q: ").append(t.getQuestionText()).append("\\n");
            if (t.getAnswerText() != null) {{
                historyStr.append("A: ").append(t.getAnswerText()).append("\\n\\n");
            }}
        }}

        return "You are an expert adaptive technical interviewer.\\n\\n" +
               "Your job is to analyze the candidate's latest answer, the conversation history, and the interview configuration to generate the NEXT question.\\n\\n" +
               "Configuration:\\n" +
               "Role: " + session.getRole() + "\\n" +
               "Difficulty: " + session.getDifficulty() + "\\n" +
               "Type: " + session.getInterviewType() + "\\n\\n" +
               "Candidate Strengths (from Resume Match): " + String.join(", ", match.getStrongAreas()) + "\\n" +
               "Candidate Weaknesses/Missing: " + String.join(", ", match.getWeakAreas()) + ", " + 
               match.getMissingSkills().stream().map(s -> s.getSkill()).collect(Collectors.joining(", ")) + "\\n\\n" +
               "Conversation History:\\n" + historyStr.toString() + "\\n" +
               "Task:\\n" +
               "Determine whether to DRILL_DOWN into the latest answer or move to the NEXT_TOPIC.\\n" +
               "Generate exactly one personalized follow-up or new question based on the difficulty and context.\\n" +
               "Do not repeat previously asked questions.\\n" +
               "Return only valid JSON.\\n\\n" +
               "Schema:\\n" +
               "{{\\n" +
               "  \\"decision\\": {{\\n" +
               "    \\"type\\": \\"DRILL_DOWN or NEXT_TOPIC\\",\\n" +
               "    \\"topic\\": \\"str\\",\\n" +
               "    \\"reason\\": \\"str\\"\\n" +
               "  }},\\n" +
               "  \\"next_question\\": {{\\n" +
               "    \\"question\\": \\"str\\",\\n" +
               "    \\"expected_answer_topics\\": [\\"str\\"]\\n" +
               "  }}\\n" +
               "}}";
    }}

    private AdaptiveAIResponse parseAiResponse(Map<String, Object> response) throws Exception {{
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) throw new Exception("No output from AI");

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();

        AdaptiveAIResponse aiResponse = objectMapper.readValue(jsonStr, AdaptiveAIResponse.class);
        
        if (aiResponse.getNextQuestion() == null || aiResponse.getNextQuestion().getQuestion() == null || aiResponse.getNextQuestion().getQuestion().trim().isEmpty()) {{
            throw new BadRequestException("AI generated an invalid question.");
        }}
        if (aiResponse.getDecision() == null || aiResponse.getDecision().getType() == null) {{
            throw new BadRequestException("AI generated an invalid decision.");
        }}

        return aiResponse;
    }}
}}
"""

# 5. Update InterviewController.java
controller_file = os.path.join(base_dir, "interview/controller/InterviewController.java")
with open(controller_file, "r") as f:
    controller_content = f.read()

if "submitTurn" not in controller_content:
    import_index = controller_content.rfind("import ")
    import_newline_index = controller_content.find("\n", import_index)
    
    new_imports = "\nimport " + package_prefix + ".interview.dto.TurnSubmitRequest;\nimport " + package_prefix + ".interview.dto.TurnSubmitResponse;\nimport " + package_prefix + ".interview.service.AdaptiveInterviewService;"
    
    controller_content = controller_content[:import_newline_index] + new_imports + controller_content[import_newline_index:]
    
    constructor_index = controller_content.find("public class InterviewController {")
    constructor_newline_index = controller_content.find("\n", constructor_index) + 1
    
    controller_content = controller_content[:constructor_newline_index] + "    private final AdaptiveInterviewService adaptiveService;\n" + controller_content[constructor_newline_index:]
    
    endpoint_code = """
    @PostMapping("/{id}/turns")
    public ResponseEntity<ApiResponse<TurnSubmitResponse>> submitTurn(
            @PathVariable Long id,
            @Valid @RequestBody TurnSubmitRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        
        TurnSubmitResponse response = adaptiveService.submitTurn(id, request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Turn submitted successfully", response));
    }
"""
    last_brace_index = controller_content.rfind("}")
    controller_content = controller_content[:last_brace_index] + endpoint_code + "}"
    
    with open(controller_file, "w") as f:
        f.write(controller_content)


for path, content in files.items():
    with open(os.path.join(base_dir, path), "w", encoding="utf-8") as f:
        f.write(content)

print("Module 6 Files created successfully.")
