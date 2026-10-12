package com.example.ai_interview_platform.interview.service;

import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.interview.dto.InterviewStrategyAIResponse;
import com.example.ai_interview_platform.interview.dto.StartInterviewRequest;
import com.example.ai_interview_platform.interview.dto.StartProjectDefenseRequest;
import com.example.ai_interview_platform.job.entity.JobDescription;
import com.example.ai_interview_platform.match.entity.MatchReport;
import com.example.ai_interview_platform.resume.entity.Resume;
import com.example.ai_interview_platform.resume.entity.ResumeProject;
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
public class InterviewStrategyService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${ai.gemini.api.key:}")
    private String geminiApiKey;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    public InterviewStrategyAIResponse generateStrategy(Resume resume, JobDescription jd, MatchReport matchReport, StartInterviewRequest config) {
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
            throw new BadRequestException("AI configuration is missing");
        }

        String prompt = buildPrompt(resume, jd, matchReport, config);
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + geminiApiKey;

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
            log.error("AI Strategy Generation failed: ", e);
            throw new RuntimeException("AI processing failed. Please try again later.", e);
        }
    }

    public InterviewStrategyAIResponse generateProjectDefenseStrategy(ResumeProject project, Resume resume, StartProjectDefenseRequest config) {
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
            throw new BadRequestException("AI configuration is missing");
        }

        String prompt = buildProjectDefensePrompt(project, resume, config);
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + geminiApiKey;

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
            log.error("AI Project Defense Strategy Generation failed: ", e);
            throw new RuntimeException("AI processing failed. Please try again later.", e);
        }
    }

    private String buildPrompt(Resume resume, JobDescription jd, MatchReport matchReport, StartInterviewRequest config) {
        String resumeSummary = "Skills: " + String.join(", ", resume.getSkills()) + 
            "\nExperience: " + resume.getExperience().stream().map(e -> e.getJobTitle()).collect(Collectors.joining(", "));
        
        String jdSummary = "Required: " + String.join(", ", jd.getRequiredSkills());
        
        String matchSummary = "Matching: " + matchReport.getMatchingSkills().stream().map(s -> s.getSkill()).collect(Collectors.joining(", ")) +
            "\nMissing: " + matchReport.getMissingSkills().stream().map(s -> s.getSkill()).collect(Collectors.joining(", ")) +
            "\nWeak Areas: " + String.join(", ", matchReport.getWeakAreas());

        return "You are an expert technical interviewer designing an adaptive interview.\n\n" +
               "Your job is to create the initial interview strategy and first question.\n\n" +
               "Candidate Profile:\n" + resumeSummary + "\n\n" +
               "Job Profile:\n" + jdSummary + "\n\n" +
               "Resume-JD Match:\n" + matchSummary + "\n\n" +
               "Interview Configuration:\n" +
               "Role: " + config.getRole() + "\n" +
               "Difficulty: " + config.getDifficulty().name() + "\n" +
               "Type: " + config.getInterviewType().name() + "\n" +
               "Questions: " + config.getQuestionCount() + "\n\n" +
               "Create:\n" +
               "1. Interview rubric (weights must sum to exactly 100)\n" +
               "2. First question\n" +
               "3. Expected answer topics for the first question\n\n" +
               "Rules:\n" +
               "- Rubric weights must total exactly 100.\n" +
               "- Questions must be relevant to the selected role, difficulty, and type.\n" +
               "- Use resume evidence and identified skill gaps.\n" +
               "- Prefer project-specific contextual questions where relevant.\n" +
               "- Do not ask generic 'What is X' questions unless difficulty is EASY.\n" +
               "- Do not invent candidate experience.\n" +
               "- Return only valid JSON.\n\n" +
               "Schema:\n" +
               "{\n" +
               "  \"rubric\": [\n" +
               "    { \"topic\": \"str\", \"weight\": \"int\" }\n" +
               "  ],\n" +
               "  \"first_question\": {\n" +
               "    \"question\": \"str\",\n" +
               "    \"expected_answer_topics\": [\"str\"]\n" +
               "  }\n" +
               "}";
    }

    private String buildProjectDefensePrompt(ResumeProject project, Resume resume, StartProjectDefenseRequest config) {
        String techList = project.getTechnologies() != null && !project.getTechnologies().isEmpty()
                ? String.join(", ", project.getTechnologies())
                : "Not specified";
        String desc = project.getDescription() != null && !project.getDescription().trim().isEmpty()
                ? project.getDescription().trim()
                : "No description provided";
        String resumeSkills = resume != null && resume.getSkills() != null
                ? String.join(", ", resume.getSkills())
                : "";

        int qCount = config.getQuestionCount() != null ? config.getQuestionCount() : 5;

        return "You are an expert technical interviewer designing a rigorous Project Defense interview.\n\n" +
                "The objective is to thoroughly investigate whether the candidate genuinely built and deeply understands their project.\n\n" +
                "Selected Project Details:\n" +
                "Project Name: " + project.getName() + "\n" +
                "Project Description: " + desc + "\n" +
                "Technologies Used: " + techList + "\n" +
                "Candidate Resume Skills: " + resumeSkills + "\n\n" +
                "Interview Configuration:\n" +
                "Mode: PROJECT_DEFENSE\n" +
                "Difficulty: " + config.getDifficulty().name() + "\n" +
                "Total Questions Planned: " + qCount + "\n\n" +
                "Tasks:\n" +
                "1. Create an interview rubric with 4 to 6 topics tailored to this project's technologies and architecture (rubric weights MUST sum to exactly 100).\n" +
                "   Topics should cover areas such as: Architecture & Data Flow, Technical Implementation, Database & Storage, Security & Authentication, Reliability & Error Handling, Concurrency & Performance, Trade-offs & Personal Contribution.\n" +
                "2. Create the first question: A deep, project-specific opening technical question exploring the system's architecture, request lifecycle, or component interaction in '" + project.getName() + "'.\n" +
                "3. Provide expected answer topics for the first question.\n\n" +
                "CRITICAL RULES:\n" +
                "- Weights of rubric topics MUST sum to exactly 100.\n" +
                "- The opening question MUST be grounded in the supplied project information.\n" +
                "- Do NOT hallucinate or assume unstated features. Ask the candidate to clarify unknown implementation details rather than treating assumptions as facts.\n" +
                "- Do NOT ask generic trivia (e.g. 'What is Java?'). Ask about their architectural decisions in this specific project.\n" +
                "- Return ONLY valid JSON matching the schema.\n\n" +
                "Schema:\n" +
                "{\n" +
                "  \"rubric\": [\n" +
                "    { \"topic\": \"Architecture & Data Flow\", \"weight\": 25 },\n" +
                "    { \"topic\": \"Technical Implementation\", \"weight\": 25 },\n" +
                "    { \"topic\": \"Database & Reliability\", \"weight\": 25 },\n" +
                "    { \"topic\": \"Trade-offs & Contribution\", \"weight\": 25 }\n" +
                "  ],\n" +
                "  \"first_question\": {\n" +
                "    \"question\": \"In your " + project.getName() + " project, walk me through the high-level architecture and how data flows through the system when a primary request is processed.\",\n" +
                "    \"expected_answer_topics\": [\"Architecture components\", \"Data flow\", \"Technologies used\"]\n" +
                "  }\n" +
                "}";
    }

    private InterviewStrategyAIResponse parseAiResponse(Map<String, Object> response) throws Exception {
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) throw new Exception("No output from AI");

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();

        InterviewStrategyAIResponse aiResponse = objectMapper.readValue(jsonStr, InterviewStrategyAIResponse.class);
        
        // Validate rubric weight sum
        if (aiResponse.getRubric() != null) {
            int totalWeight = aiResponse.getRubric().stream().mapToInt(t -> t.getWeight()).sum();
            if (totalWeight != 100) {
                throw new BadRequestException("AI generated invalid rubric weights (Total: " + totalWeight + "). Please try again.");
            }
        }

        if (aiResponse.getFirstQuestion() == null || aiResponse.getFirstQuestion().getQuestion() == null || aiResponse.getFirstQuestion().getQuestion().trim().isEmpty()) {
            throw new BadRequestException("AI generated an invalid first question. Please try again.");
        }

        return aiResponse;
    }
}
