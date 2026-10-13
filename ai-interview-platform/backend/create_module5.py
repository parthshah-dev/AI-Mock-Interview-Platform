import os

base_dir = "e:/Projects/AI Interview Platform/ai-interview-platform/src/main/java/com/example/ai_interview_platform"
package_prefix = "com.example.ai_interview_platform"

directories = [
    "interview/controller",
    "interview/service",
    "interview/dto",
    "interview/entity",
    "interview/repository",
    "interview/enums"
]

for d in directories:
    os.makedirs(os.path.join(base_dir, d), exist_ok=True)

files = {}

# 1. Enums
files["interview/enums/Difficulty.java"] = f"""package {package_prefix}.interview.enums;
public enum Difficulty {{ EASY, MEDIUM, HARD }}"""

files["interview/enums/InterviewType.java"] = f"""package {package_prefix}.interview.enums;
public enum InterviewType {{ TECHNICAL, BEHAVIORAL, MIXED }}"""

files["interview/enums/SessionStatus.java"] = f"""package {package_prefix}.interview.enums;
public enum SessionStatus {{ NOT_STARTED, IN_PROGRESS, COMPLETED, ABANDONED }}"""

# 2. DTOs
files["interview/dto/StartInterviewRequest.java"] = f"""package {package_prefix}.interview.dto;
import {package_prefix}.interview.enums.Difficulty;
import {package_prefix}.interview.enums.InterviewType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data
public class StartInterviewRequest {{
    @NotNull(message = "Resume ID is required")
    private Long resumeId;
    @NotNull(message = "Job Description ID is required")
    private Long jobDescriptionId;
    @NotNull(message = "Match Report ID is required")
    private Long matchReportId;
    @NotBlank(message = "Role is required")
    private String role;
    @NotNull(message = "Difficulty is required")
    private Difficulty difficulty;
    @NotNull(message = "Interview Type is required")
    private InterviewType interviewType;
    @NotNull(message = "Question count is required")
    @Min(value = 5, message = "Minimum 5 questions required")
    @Max(value = 20, message = "Maximum 20 questions allowed")
    private Integer questionCount;
}}"""

files["interview/dto/RubricTopicAIResponse.java"] = f"""package {package_prefix}.interview.dto;
import lombok.Data;
@Data
public class RubricTopicAIResponse {{
    private String topic;
    private int weight;
}}"""

files["interview/dto/FirstQuestionAIResponse.java"] = f"""package {package_prefix}.interview.dto;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;
@Data
public class FirstQuestionAIResponse {{
    private String question;
    @JsonProperty("expected_answer_topics")
    private List<String> expectedAnswerTopics;
}}"""

files["interview/dto/InterviewStrategyAIResponse.java"] = f"""package {package_prefix}.interview.dto;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;
@Data
public class InterviewStrategyAIResponse {{
    private List<RubricTopicAIResponse> rubric;
    @JsonProperty("first_question")
    private FirstQuestionAIResponse firstQuestion;
}}"""

files["interview/dto/StartInterviewResponse.java"] = f"""package {package_prefix}.interview.dto;
import {package_prefix}.interview.enums.Difficulty;
import {package_prefix}.interview.enums.InterviewType;
import {package_prefix}.interview.enums.SessionStatus;
import lombok.Data;
@Data
public class StartInterviewResponse {{
    private Long sessionId;
    private String role;
    private Difficulty difficulty;
    private InterviewType interviewType;
    private Integer questionCount;
    private SessionStatus status;
    private Integer currentTurn;
    private String firstQuestion;
}}"""

files["interview/dto/InterviewSessionResponse.java"] = f"""package {package_prefix}.interview.dto;
import {package_prefix}.interview.enums.Difficulty;
import {package_prefix}.interview.enums.InterviewType;
import {package_prefix}.interview.enums.SessionStatus;
import lombok.Data;
import java.time.LocalDateTime;
@Data
public class InterviewSessionResponse {{
    private Long id;
    private String role;
    private Difficulty difficulty;
    private InterviewType interviewType;
    private Integer questionCount;
    private Integer currentTurn;
    private SessionStatus status;
    private Double overallScore;
    private LocalDateTime startedAt;
}}"""


# 3. Entities
files["interview/entity/RubricTopic.java"] = f"""package {package_prefix}.interview.entity;
import jakarta.persistence.Embeddable;
import lombok.*;
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RubricTopic {{
    private String topic;
    private int weight;
}}"""

files["interview/entity/InterviewSession.java"] = f"""package {package_prefix}.interview.entity;

import {package_prefix}.entity.User;
import {package_prefix}.resume.entity.Resume;
import {package_prefix}.job.entity.JobDescription;
import {package_prefix}.match.entity.MatchReport;
import {package_prefix}.interview.enums.Difficulty;
import {package_prefix}.interview.enums.InterviewType;
import {package_prefix}.interview.enums.SessionStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "interview_sessions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewSession {{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_description_id", nullable = false)
    private JobDescription jobDescription;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_report_id", nullable = false)
    private MatchReport matchReport;

    private String role;

    @Enumerated(EnumType.STRING)
    private Difficulty difficulty;

    @Enumerated(EnumType.STRING)
    private InterviewType interviewType;

    private Integer questionCount;
    
    private Integer currentTurn;

    @Enumerated(EnumType.STRING)
    private SessionStatus status;

    private Double overallScore;

    private LocalDateTime startedAt;
    private LocalDateTime completedAt;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}}
"""

files["interview/entity/InterviewRubric.java"] = f"""package {package_prefix}.interview.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "interview_rubrics")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewRubric {{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private InterviewSession session;

    @ElementCollection
    @CollectionTable(name = "rubric_topics", joinColumns = @JoinColumn(name = "rubric_id"))
    @Builder.Default
    private List<RubricTopic> topics = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}}
"""

files["interview/entity/InterviewTurn.java"] = f"""package {package_prefix}.interview.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "interview_turns")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewTurn {{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private InterviewSession session;

    private Integer turnNumber;

    @Column(columnDefinition = "TEXT")
    private String questionText;

    @ElementCollection
    @CollectionTable(name = "turn_expected_topics", joinColumns = @JoinColumn(name = "turn_id"))
    @Column(name = "topic", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> expectedAnswerTopics = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;
}}
"""


# 4. Repositories
files["interview/repository/InterviewSessionRepository.java"] = f"""package {package_prefix}.interview.repository;

import {package_prefix}.interview.entity.InterviewSession;
import {package_prefix}.interview.enums.SessionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InterviewSessionRepository extends JpaRepository<InterviewSession, Long> {{
    Optional<InterviewSession> findByIdAndUserId(Long id, Long userId);
    boolean existsByUserIdAndStatus(Long userId, SessionStatus status);
}}
"""

files["interview/repository/InterviewRubricRepository.java"] = f"""package {package_prefix}.interview.repository;

import {package_prefix}.interview.entity.InterviewRubric;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterviewRubricRepository extends JpaRepository<InterviewRubric, Long> {{
}}
"""

files["interview/repository/InterviewTurnRepository.java"] = f"""package {package_prefix}.interview.repository;

import {package_prefix}.interview.entity.InterviewTurn;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterviewTurnRepository extends JpaRepository<InterviewTurn, Long> {{
}}
"""

# 5. Services
files["interview/service/InterviewStrategyService.java"] = f"""package {package_prefix}.interview.service;

import {package_prefix}.exception.BadRequestException;
import {package_prefix}.interview.dto.InterviewStrategyAIResponse;
import {package_prefix}.interview.dto.StartInterviewRequest;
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
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewStrategyService {{

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${{ai.gemini.api.key:}}")
    private String geminiApiKey;

    @Value("${{ai.gemini.model:gemini-3.5-flash-lite}}")
    private String geminiModel;

    public InterviewStrategyAIResponse generateStrategy(Resume resume, JobDescription jd, MatchReport matchReport, StartInterviewRequest config) {{
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {{
            throw new BadRequestException("AI configuration is missing");
        }}

        String prompt = buildPrompt(resume, jd, matchReport, config);
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + geminiApiKey;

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
            log.error("AI Strategy Generation failed: ", e);
            throw new RuntimeException("AI processing failed. Please try again later.", e);
        }}
    }}

    private String buildPrompt(Resume resume, JobDescription jd, MatchReport matchReport, StartInterviewRequest config) {{
        String resumeSummary = "Skills: " + String.join(", ", resume.getSkills()) + 
            "\\nExperience: " + resume.getExperience().stream().map(e -> e.getJobTitle()).collect(Collectors.joining(", "));
        
        String jdSummary = "Required: " + String.join(", ", jd.getRequiredSkills());
        
        String matchSummary = "Matching: " + matchReport.getMatchingSkills().stream().map(s -> s.getSkill()).collect(Collectors.joining(", ")) +
            "\\nMissing: " + matchReport.getMissingSkills().stream().map(s -> s.getSkill()).collect(Collectors.joining(", ")) +
            "\\nWeak Areas: " + String.join(", ", matchReport.getWeakAreas());

        return "You are an expert technical interviewer designing an adaptive interview.\\n\\n" +
               "Your job is to create the initial interview strategy and first question.\\n\\n" +
               "Candidate Profile:\\n" + resumeSummary + "\\n\\n" +
               "Job Profile:\\n" + jdSummary + "\\n\\n" +
               "Resume-JD Match:\\n" + matchSummary + "\\n\\n" +
               "Interview Configuration:\\n" +
               "Role: " + config.getRole() + "\\n" +
               "Difficulty: " + config.getDifficulty().name() + "\\n" +
               "Type: " + config.getInterviewType().name() + "\\n" +
               "Questions: " + config.getQuestionCount() + "\\n\\n" +
               "Create:\\n" +
               "1. Interview rubric (weights must sum to exactly 100)\\n" +
               "2. First question\\n" +
               "3. Expected answer topics for the first question\\n\\n" +
               "Rules:\\n" +
               "- Rubric weights must total exactly 100.\\n" +
               "- Questions must be relevant to the selected role, difficulty, and type.\\n" +
               "- Use resume evidence and identified skill gaps.\\n" +
               "- Prefer project-specific contextual questions where relevant.\\n" +
               "- Do not ask generic 'What is X' questions unless difficulty is EASY.\\n" +
               "- Do not invent candidate experience.\\n" +
               "- Return only valid JSON.\\n\\n" +
               "Schema:\\n" +
               "{{\\n" +
               "  \\"rubric\\": [\\n" +
               "    {{ \\"topic\\": \\"str\\", \\"weight\\": \\"int\\" }}\\n" +
               "  ],\\n" +
               "  \\"first_question\\": {{\\n" +
               "    \\"question\\": \\"str\\",\\n" +
               "    \\"expected_answer_topics\\": [\\"str\\"]\\n" +
               "  }}\\n" +
               "}}";
    }}

    private InterviewStrategyAIResponse parseAiResponse(Map<String, Object> response) throws Exception {{
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) throw new Exception("No output from AI");

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();

        InterviewStrategyAIResponse aiResponse = objectMapper.readValue(jsonStr, InterviewStrategyAIResponse.class);
        
        // Validate rubric weight sum
        if (aiResponse.getRubric() != null) {{
            int totalWeight = aiResponse.getRubric().stream().mapToInt(t -> t.getWeight()).sum();
            if (totalWeight != 100) {{
                throw new BadRequestException("AI generated invalid rubric weights (Total: " + totalWeight + "). Please try again.");
            }}
        }}

        if (aiResponse.getFirstQuestion() == null || aiResponse.getFirstQuestion().getQuestion() == null || aiResponse.getFirstQuestion().getQuestion().trim().isEmpty()) {{
            throw new BadRequestException("AI generated an invalid first question. Please try again.");
        }}

        return aiResponse;
    }}
}}
"""

files["interview/service/InterviewInitializationService.java"] = f"""package {package_prefix}.interview.service;

import {package_prefix}.entity.User;
import {package_prefix}.exception.BadRequestException;
import {package_prefix}.exception.ResourceNotFoundException;
import {package_prefix}.interview.dto.InterviewSessionResponse;
import {package_prefix}.interview.dto.InterviewStrategyAIResponse;
import {package_prefix}.interview.dto.StartInterviewRequest;
import {package_prefix}.interview.dto.StartInterviewResponse;
import {package_prefix}.interview.entity.InterviewRubric;
import {package_prefix}.interview.entity.InterviewSession;
import {package_prefix}.interview.entity.InterviewTurn;
import {package_prefix}.interview.entity.RubricTopic;
import {package_prefix}.interview.enums.SessionStatus;
import {package_prefix}.interview.repository.InterviewRubricRepository;
import {package_prefix}.interview.repository.InterviewSessionRepository;
import {package_prefix}.interview.repository.InterviewTurnRepository;
import {package_prefix}.job.entity.JobDescription;
import {package_prefix}.job.repository.JobDescriptionRepository;
import {package_prefix}.match.entity.MatchReport;
import {package_prefix}.match.repository.MatchReportRepository;
import {package_prefix}.repository.UserRepository;
import {package_prefix}.resume.entity.Resume;
import {package_prefix}.resume.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewInitializationService {{

    private final InterviewStrategyService strategyService;
    private final InterviewSessionRepository sessionRepository;
    private final InterviewRubricRepository rubricRepository;
    private final InterviewTurnRepository turnRepository;
    private final ResumeRepository resumeRepository;
    private final JobDescriptionRepository jobRepository;
    private final MatchReportRepository matchRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public StartInterviewResponse startInterview(StartInterviewRequest request, Long userId) {{
        // Prevent multiple active interviews
        if (sessionRepository.existsByUserIdAndStatus(userId, SessionStatus.IN_PROGRESS)) {{
            throw new BadRequestException("An interview session is already in progress.");
        }}

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = resumeRepository.findByIdAndUserId(request.getResumeId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found or unauthorized"));

        JobDescription jd = jobRepository.findByIdAndUserId(request.getJobDescriptionId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job description not found or unauthorized"));

        MatchReport matchReport = matchRepository.findByIdAndUserId(request.getMatchReportId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Match report not found or unauthorized"));

        if (!matchReport.getResume().getId().equals(resume.getId()) || 
            !matchReport.getJobDescription().getId().equals(jd.getId())) {{
            throw new BadRequestException("Invalid resource combination: Match report does not correspond to the provided resume and job description.");
        }}

        log.info("Interview initialization started for user {{}}", userId);

        InterviewStrategyAIResponse strategy = strategyService.generateStrategy(resume, jd, matchReport, request);

        InterviewSession session = InterviewSession.builder()
                .user(user)
                .resume(resume)
                .jobDescription(jd)
                .matchReport(matchReport)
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
        if (strategy.getRubric() != null) {{
            strategy.getRubric().forEach(r -> rubric.getTopics().add(new RubricTopic(r.getTopic(), r.getWeight())));
        }}
        rubricRepository.save(rubric);

        InterviewTurn firstTurn = InterviewTurn.builder()
                .session(session)
                .turnNumber(1)
                .questionText(strategy.getFirstQuestion().getQuestion())
                .build();
        if (strategy.getFirstQuestion().getExpectedAnswerTopics() != null) {{
            firstTurn.getExpectedAnswerTopics().addAll(strategy.getFirstQuestion().getExpectedAnswerTopics());
        }}
        turnRepository.save(firstTurn);

        log.info("Interview initialization completed for session {{}}", session.getId());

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
    }}

    @Transactional(readOnly = true)
    public InterviewSessionResponse getSession(Long id, Long userId) {{
        InterviewSession session = sessionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found or unauthorized"));
        return modelMapper.map(session, InterviewSessionResponse.class);
    }}
}}
"""

# 6. Controller
files["interview/controller/InterviewController.java"] = f"""package {package_prefix}.interview.controller;

import {package_prefix}.exception.ApiResponse;
import {package_prefix}.interview.dto.InterviewSessionResponse;
import {package_prefix}.interview.dto.StartInterviewRequest;
import {package_prefix}.interview.dto.StartInterviewResponse;
import {package_prefix}.interview.service.InterviewInitializationService;
import {package_prefix}.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
public class InterviewController {{

    private final InterviewInitializationService initializationService;

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<StartInterviewResponse>> startInterview(
            @Valid @RequestBody StartInterviewRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        
        StartInterviewResponse response = initializationService.startInterview(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Interview started successfully", response));
    }}

    @GetMapping("/{{id}}")
    public ResponseEntity<ApiResponse<InterviewSessionResponse>> getInterview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        
        InterviewSessionResponse response = initializationService.getSession(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Interview session retrieved successfully", response));
    }}
}}
"""

for path, content in files.items():
    with open(os.path.join(base_dir, path), "w", encoding="utf-8") as f:
        f.write(content)

print("Module 5 Files created successfully.")
