package com.example.ai_interview_platform.interview.service;

import com.example.ai_interview_platform.ai.dto.ResolvedGeminiCredentials;
import com.example.ai_interview_platform.ai.service.GeminiKeyResolutionService;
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
    private final GeminiKeyResolutionService keyResolutionService;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    public InterviewStrategyAIResponse generateStrategy(Resume resume, JobDescription jd, MatchReport matchReport, StartInterviewRequest config) {
        return generateStrategy(resume, jd, matchReport, config, null);
    }

    public InterviewStrategyAIResponse generateStrategy(Resume resume, JobDescription jd, MatchReport matchReport, StartInterviewRequest config, Long userId) {
        ResolvedGeminiCredentials credentials = keyResolutionService.resolveForUser(userId);
        if (credentials.getApiKey() == null || credentials.getApiKey().trim().isEmpty()) {
            throw new BadRequestException("AI configuration is missing. API key not set.");
        }

        String prompt = buildPrompt(resume, jd, matchReport, config);
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + credentials.getApiKey();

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
            log.error("AI Strategy Generation failed");
            keyResolutionService.handleAiCallException(credentials, e);
            return null;
        }
    }

    public InterviewStrategyAIResponse generateProjectDefenseStrategy(ResumeProject project, Resume resume, StartProjectDefenseRequest config) {
        return generateProjectDefenseStrategy(project, resume, config, null);
    }

    public InterviewStrategyAIResponse generateProjectDefenseStrategy(ResumeProject project, Resume resume, StartProjectDefenseRequest config, Long userId) {
        ResolvedGeminiCredentials credentials = keyResolutionService.resolveForUser(userId);
        if (credentials.getApiKey() == null || credentials.getApiKey().trim().isEmpty()) {
            throw new BadRequestException("AI configuration is missing. API key not set.");
        }

        String prompt = buildProjectDefensePrompt(project, resume, config);
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + credentials.getApiKey();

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
            log.error("AI Project Defense Strategy Generation failed");
            keyResolutionService.handleAiCallException(credentials, e);
            return null;
        }
    }

    private String buildPrompt(Resume resume, JobDescription jd, MatchReport matchReport, StartInterviewRequest config) {
        String resumeSkills = (resume != null && resume.getSkills() != null && !resume.getSkills().isEmpty())
                ? String.join(", ", resume.getSkills())
                : "General technical background";
        String resumeExp = (resume != null && resume.getExperience() != null && !resume.getExperience().isEmpty())
                ? resume.getExperience().stream().map(e -> e.getJobTitle() + (e.getCompany() != null ? " at " + e.getCompany() : "")).collect(Collectors.joining(", "))
                : "Not specified";
        String resumeSummary = "Skills: " + resumeSkills + "\nExperience: " + resumeExp;

        String jdSummary = (jd != null && jd.getRequiredSkills() != null && !jd.getRequiredSkills().isEmpty())
                ? "Required: " + String.join(", ", jd.getRequiredSkills())
                : "No specific job description provided. Align questions with candidate resume skills and the selected target role (" + config.getRole() + ").";

        String matchSummary;
        if (matchReport != null) {
            String matching = (matchReport.getMatchingSkills() != null)
                    ? matchReport.getMatchingSkills().stream().map(s -> s.getSkill()).collect(Collectors.joining(", "))
                    : "None";
            String missing = (matchReport.getMissingSkills() != null)
                    ? matchReport.getMissingSkills().stream().map(s -> s.getSkill()).collect(Collectors.joining(", "))
                    : "None";
            String weak = (matchReport.getWeakAreas() != null)
                    ? String.join(", ", matchReport.getWeakAreas())
                    : "None";
            matchSummary = "Matching: " + matching + "\nMissing: " + missing + "\nWeak Areas: " + weak;
        } else {
            matchSummary = "No match report provided. Directly assess candidate's stated resume competencies, projects, and real-world experience for the " + config.getRole() + " role.";
        }

        return "You are an expert technical interviewer designing an adaptive interview.\n\n" +
               "Your job is to create the initial interview strategy and first question.\n\n" +
               "Candidate Profile:\n" + resumeSummary + "\n\n" +
               "Job Profile:\n" + jdSummary + "\n\n" +
               "Resume-JD Match:\n" + matchSummary + "\n\n" +
               "Interview Configuration:\n" +
               "Role: " + config.getRole() + "\n" +
               "Difficulty: " + config.getDifficulty().name() + "\n" +
               "Type: " + config.getInterviewType().name() + "\n" +
               "Question Count: " + config.getQuestionCount() + "\n\n" +
               "Requirements:\n" +
               "1. Create a 3-5 topic rubric where total weight sums to EXACTLY 100.\n" +
               "2. Design a warm-up first question aligned with the difficulty.\n" +
               "3. Outline expected answer topics for evaluation.\n" +
               "4. Output MUST be valid JSON adhering strictly to the schema. No markdown formatting.\n\n" +
               "Schema:\n" +
               "{\n" +
               "  \"rubric\": [\n" +
               "    {\"topic\": \"str\", \"weight\": 30, \"description\": \"str\"}\n" +
               "  ],\n" +
               "  \"first_question\": {\n" +
               "    \"question\": \"str\",\n" +
               "    \"expected_answer_topics\": [\"str\"]\n" +
               "  }\n" +
               "}";
    }

    private String buildProjectDefensePrompt(ResumeProject project, Resume resume, StartProjectDefenseRequest config) {
        String techs = project.getTechnologies() != null ? String.join(", ", project.getTechnologies()) : "N/A";
        String projDesc = project.getDescription() != null ? project.getDescription() : "N/A";
        String resumeSkills = resume.getSkills() != null ? String.join(", ", resume.getSkills()) : "N/A";

        return "You are an expert senior engineering interviewer conducting an in-depth Project Defense interview.\n\n" +
                "The candidate is defending their project: \"" + project.getName() + "\".\n\n" +
                "Project Context:\n" +
                "- Name: " + project.getName() + "\n" +
                "- Description: " + projDesc + "\n" +
                "- Technologies Used: " + techs + "\n" +
                "- Candidate Skills: " + resumeSkills + "\n\n" +
                "Interview Configuration:\n" +
                "- Focus: Deep architectural probe, design trade-offs, scaling bottlenecks, reliability, security, ownership verification.\n" +
                "- Difficulty: " + config.getDifficulty().name() + "\n" +
                "- Question Count: " + config.getQuestionCount() + "\n\n" +
                "Rules:\n" +
                "1. Create a 3-5 topic rubric where total weight sums to EXACTLY 100. Topics MUST specifically reflect project defense (e.g., 'System Architecture & Data Flow', 'Concurrency & Scaling Bottlenecks', 'Trade-offs & Technical Decision Making', 'Reliability & Error Handling', 'Deep Technology Justification').\n" +
                "2. Formulate the first question as a probing architectural question about how " + project.getName() + " works end-to-end.\n" +
                "3. Outline specific expected answer topics for evaluation.\n" +
                "4. Output MUST be valid JSON adhering strictly to the schema below. Do not wrap with markdown formatting.\n\n" +
                "Schema:\n" +
                "{\n" +
                "  \"rubric\": [\n" +
                "    {\"topic\": \"System Architecture & Data Flow\", \"weight\": 30, \"description\": \"Evaluation of end-to-end design and system flow\"}\n" +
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
