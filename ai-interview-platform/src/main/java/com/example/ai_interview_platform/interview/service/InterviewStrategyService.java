package com.example.ai_interview_platform.interview.service;

import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.interview.dto.InterviewStrategyAIResponse;
import com.example.ai_interview_platform.interview.dto.StartInterviewRequest;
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
